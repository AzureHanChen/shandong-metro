#!/usr/bin/env python3
"""
Clean fragmented OSM roads and streets in js/geo_<id>.js:
1. Remove completely isolated tiny floating road fragments (< 300m).
2. Remove unnamed short dead-end stubs (< 125m, non-bridge/tunnel).
3. Merge consecutive degree-2 road segments with identical (nameIdx, cls, flags).
4. Remove tiny isolated street specks (< 85m).
"""
import glob
import json
import math
import re
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def dec(s):
    pts = []
    i = 0
    x = 0
    y = 0
    n = len(s)
    while i < n:
        for k in range(2):
            v = 0
            sh = 0
            while True:
                b = ord(s[i]) - 63
                i += 1
                v |= (b & 31) << sh
                sh += 5
                if b < 32:
                    break
            d = ~(v >> 1) if (v & 1) else (v >> 1)
            if k == 0:
                x += d
            else:
                y += d
        pts.append((x / 64.0, y / 64.0))
    return pts


def enc(pts):
    out = []
    px = py = 0
    for x, y in pts:
        ix = int(round(x * 64.0))
        iy = int(round(y * 64.0))
        for d in (ix - px, iy - py):
            u = ~(d << 1) if d < 0 else (d << 1)
            while u >= 32:
                out.append(chr((32 | (u & 31)) + 63))
                u >>= 5
            out.append(chr(u + 63))
        px, py = ix, iy
    return "".join(out)


def poly_len(pts):
    return sum(math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) for i in range(len(pts) - 1))


def q(pt):
    return (round(pt[0] * 32), round(pt[1] * 32))


def q_exact(pt):
    return (int(round(pt[0] * 64)), int(round(pt[1] * 64)))


def clean_city(path: Path):
    txt = path.read_text(encoding="utf-8")
    m = re.search(r"^(.*?=\s*)(\{.*\})(\s*;\s*\}\)\(window\.CM\);\s*)$", txt, re.S)
    assert m, f"Unexpected format in {path}"
    prefix, body, suffix = m.group(1), m.group(2), m.group(3)
    geo = json.loads(body)

    # 1. Decode roads and compute vertex degree across all roads
    roads_raw = geo["roads"]
    decoded = []
    deg = Counter()
    for r in roads_raw:
        pts = dec(r[3])
        if len(pts) < 2:
            continue
        L = poly_len(pts)
        decoded.append([r[0], r[1], r[2], pts, L])
        for p in set(q(p) for p in pts):
            deg[p] += 1

    # 2. Filter isolated floating fragments & unnamed short dead-end stubs
    kept = []
    rm_iso = 0
    rm_stub = 0
    for item in decoded:
        name_i, cls, flags, pts, L = item
        is_bt = (flags & 3) != 0
        max_d = max(deg[q(p)] for p in pts)
        if not is_bt and max_d == 1 and L < 1.2:
            rm_iso += 1
            continue
        d0, d1 = deg[q(pts[0])], deg[q(pts[-1])]
        if not is_bt and name_i == 0 and (d0 == 1 or d1 == 1) and L < 0.5:
            rm_stub += 1
            continue
        kept.append(item)

    # 3. Merge consecutive segments with identical (name_i, cls, flags) at degree-2 exact junctions
    ep_count = Counter()
    for _, _, _, pts, _ in kept:
        ep_count[q_exact(pts[0])] += 1
        ep_count[q_exact(pts[-1])] += 1

    by_attr = defaultdict(list)
    for item in kept:
        by_attr[(item[0], item[1], item[2])].append(item[3])

    merged_roads = []
    for (name_i, cls, flags), segs in by_attr.items():
        oneway = (flags & 8) != 0
        if oneway:
            # Directed merge: tail -> head only when junction degree == 2
            starts = defaultdict(list)
            for idx, pts in enumerate(segs):
                starts[q_exact(pts[0])].append(idx)
            used = [False] * len(segs)
            # Prefer starting from non-degree-2 or dead-end nodes
            order = sorted(range(len(segs)), key=lambda i: ep_count[q_exact(segs[i][0])] == 2)
            for i in order:
                if used[i]:
                    continue
                used[i] = True
                cur = list(segs[i])
                while True:
                    k = q_exact(cur[-1])
                    if ep_count[k] != 2 or q_exact(cur[0]) == k:
                        break
                    nxt = None
                    for j in starts.get(k, []):
                        if not used[j]:
                            nxt = j
                            break
                    if nxt is None:
                        break
                    used[nxt] = True
                    cur.extend(segs[nxt][1:])
                merged_roads.append([name_i, cls, flags, enc(cur)])
        else:
            # Undirected merge at degree-2 junctions
            adj = defaultdict(list)
            for idx, pts in enumerate(segs):
                adj[q_exact(pts[0])].append((idx, 0))
                adj[q_exact(pts[-1])].append((idx, 1))
            used = [False] * len(segs)
            for i in range(len(segs)):
                if used[i]:
                    continue
                used[i] = True
                cur = list(segs[i])
                # Forward
                while True:
                    k = q_exact(cur[-1])
                    if ep_count[k] != 2 or q_exact(cur[0]) == k:
                        break
                    nxt = None
                    for j, side in adj.get(k, []):
                        if not used[j]:
                            nxt = (j, side)
                            break
                    if nxt is None:
                        break
                    j, side = nxt
                    used[j] = True
                    w = segs[j]
                    cur.extend(w[1:] if side == 0 else list(reversed(w[:-1])))
                # Backward
                while True:
                    k = q_exact(cur[0])
                    if ep_count[k] != 2 or q_exact(cur[-1]) == k:
                        break
                    nxt = None
                    for j, side in adj.get(k, []):
                        if not used[j]:
                            nxt = (j, side)
                            break
                    if nxt is None:
                        break
                    j, side = nxt
                    used[j] = True
                    w = segs[j]
                    cur = (list(reversed(w[1:])) if side == 0 else w[:-1]) + cur
                merged_roads.append([name_i, cls, flags, enc(cur)])

    # 4. Clean tiny isolated street specks (< 85m)
    streets_raw = geo.get("streets", "").split("!") if geo.get("streets") else []
    st_decoded = []
    st_deg = Counter(deg)  # include major roads so streets touching roads are kept
    for s in streets_raw:
        if not s:
            continue
        pts = dec(s)
        if len(pts) < 2:
            continue
        L = poly_len(pts)
        st_decoded.append((s, pts, L))
        for p in set(q(p) for p in pts):
            st_deg[p] += 1

    kept_streets = []
    rm_st = 0
    for s, pts, L in st_decoded:
        if L < 0.35 and max(st_deg[q(p)] for p in pts) == 1:
            rm_st += 1
            continue
        kept_streets.append(s)

    geo["roads"] = merged_roads
    geo["streets"] = "!".join(kept_streets)

    new_body = json.dumps(geo, ensure_ascii=False, separators=(",", ":"))
    path.write_text(prefix + new_body + suffix, encoding="utf-8")
    print(
        f"{path.name:12s} roads: {len(roads_raw):5d} -> {len(merged_roads):5d} "
        f"(rm_iso={rm_iso:3d}, rm_stub={rm_stub:3d}) | "
        f"streets: {len(streets_raw):5d} -> {len(kept_streets):5d} (rm={rm_st:3d})"
    )


if __name__ == "__main__":
    for p in sorted(ROOT.glob("js/geo_*.js")):
        clean_city(p)

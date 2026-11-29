#!/usr/bin/env python3
"""
Fetch OpenStreetMap data via Overpass API and generate City & Metro js/geo_<id>.js files
for Shandong cities.

Data © OpenStreetMap contributors (ODbL 1.0).
"""
import json
import math
import os
import re
import sys
import time
from collections import defaultdict
from pathlib import Path
import requests

OVERPASS_URLS = [
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass-api.de/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
]

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / ".osm-cache"
CACHE_DIR.mkdir(exist_ok=True)

# City definitions (v2 expanded metropolitan areas): id, cn_name, lat0 (top), lon0 (left), W, H (250m cells, multiples of 4)
CITIES = {
    "jn":  dict(name="济南", lat0=36.96, lon0=116.75, W=256, H=208, coastal=False),
    "qd":  dict(name="青岛", lat0=36.42, lon0=119.95, W=264, H=240, coastal=True,  sea_corners=[(1, 1), (0, 1)]),
    "yt":  dict(name="烟台", lat0=37.68, lon0=120.92, W=256, H=168, coastal=True,  sea_corners=[(0, 0), (1, 0)]),
    "zb":  dict(name="淄博", lat0=37.00, lon0=117.78, W=232, H=216, coastal=False),
    "ly":  dict(name="临沂", lat0=35.28, lon0=118.12, W=200, H=200, coastal=False),
    "wf":  dict(name="潍坊", lat0=36.90, lon0=118.88, W=208, H=184, coastal=False),
    "jng": dict(name="济宁", lat0=35.64, lon0=116.44, W=240, H=200, coastal=False),
}

MILITARY_RE = re.compile(r"军事|军区|部队|空军|海军|陆军|火箭军|武警|兵营|军营|军用|战区|司令部|警备区|国防|导弹|雷达站", re.I)

def clean_name(tags):
    if not tags:
        return ""
    n = tags.get("name:zh-Hans") or tags.get("name:zh") or tags.get("name") or ""
    n = n.strip()
    if not n or MILITARY_RE.search(n):
        return ""
    return n

def make_proj(cfg):
    lat0, lon0, W, H = cfg["lat0"], cfg["lon0"], cfg["W"], cfg["H"]
    ky = round(111132.0 / 250.0, 1)  # ~444.5
    lat_mid = lat0 - (H / 2.0) / ky
    kx = round(111320.0 * math.cos(math.radians(lat_mid)) / 250.0, 1)
    lat_min = lat0 - H / ky
    lon_max = lon0 + W / kx
    return {"lon0": lon0, "lat0": lat0, "kx": kx, "ky": ky}, (lat_min, lon0, lat0, lon_max)

def encode_polyline(pts):
    """Exact match to js/geo.js Geo.enc (×64 delta zigzag + 63)."""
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

def dp_simplify(pts, tol):
    """Iterative Douglas-Peucker simplification."""
    n = len(pts)
    if n <= 2 or tol <= 0:
        return pts
    keep = bytearray(n)
    keep[0] = keep[n - 1] = 1
    stack = [(0, n - 1)]
    tol2 = tol * tol
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        ax, ay = pts[a]
        bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        l2 = dx * dx + dy * dy
        bi = -1
        bd2 = tol2
        for i in range(a + 1, b):
            px, py = pts[i]
            if l2 > 1e-12:
                t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / l2))
                qx, qy = ax + t * dx - px, ay + t * dy - py
            else:
                qx, qy = ax - px, ay - py
            d2 = qx * qx + qy * qy
            if d2 > bd2:
                bd2 = d2
                bi = i
        if bi >= 0:
            keep[bi] = 1
            stack.append((a, bi))
            stack.append((bi, b))
    return [pts[i] for i in range(n) if keep[i]]

def simplify_ring(pts, tol):
    if len(pts) < 4:
        return pts
    if pts[0] == pts[-1]:
        pts = pts[:-1]
    if len(pts) < 3:
        return pts
    # Split at farthest point from pts[0]
    x0, y0 = pts[0]
    far = max(range(1, len(pts)), key=lambda i: (pts[i][0] - x0) ** 2 + (pts[i][1] - y0) ** 2)
    p1 = dp_simplify(pts[:far + 1], tol)
    p2 = dp_simplify(pts[far:] + [pts[0]], tol)
    res = p1[:-1] + p2[:-1]
    return res if len(res) >= 3 else pts

def ring_area(pts):
    a = 0.0
    n = len(pts)
    for i in range(n):
        x0, y0 = pts[i]
        x1, y1 = pts[(i + 1) % n]
        a += x0 * y1 - x1 * y0
    return a * 0.5

def overpass_query(query, cache_file):
    if cache_file.exists() and cache_file.stat().st_size > 100:
        print(f"  [cache] {cache_file.name} ({cache_file.stat().st_size // 1024} KB)")
        return json.loads(cache_file.read_text(encoding="utf-8"))
    headers = {"User-Agent": "shandong-metro-builder/1.0", "Accept": "application/json"}
    last_err = None
    for attempt in range(4):
        url = OVERPASS_URLS[attempt % len(OVERPASS_URLS)]
        try:
            print(f"  [fetch] {cache_file.name} from {url} (attempt {attempt + 1})...")
            r = requests.post(url, data={"data": query}, headers=headers, timeout=180)
            if r.status_code == 200 and r.text.lstrip().startswith("{"):
                data = r.json()
                cache_file.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
                print(f"  [saved] {cache_file.name} ({len(r.text) // 1024} KB, {len(data.get('elements', []))} elements)")
                return data
            last_err = f"HTTP {r.status_code}: {r.text[:200]}"
            print(f"  [warn] {last_err}")
        except Exception as e:
            last_err = str(e)
            print(f"  [warn] {last_err}")
        time.sleep(3 * (attempt + 1))
    raise RuntimeError(f"Overpass failed for {cache_file.name}: {last_err}")

def stitch_ways(way_lists):
    """Stitch unordered lists of (x,y) coordinate chains into closed rings and open chains."""
    # Remove degenerate ways
    segs = [w for w in way_lists if len(w) >= 2]
    rings = []
    # Map endpoints (rounded to 1e-4) to segment indices
    def key(pt):
        return (round(pt[0], 4), round(pt[1], 4))

    used = [False] * len(segs)
    # First collect already-closed rings
    open_segs = []
    for i, w in enumerate(segs):
        if key(w[0]) == key(w[-1]) and len(w) >= 4:
            rings.append(w[:-1])
        else:
            open_segs.append(w)

    # Build endpoint index
    ep = defaultdict(list)
    for i, w in enumerate(open_segs):
        ep[key(w[0])].append((i, 0))
        ep[key(w[-1])].append((i, 1))

    used = [False] * len(open_segs)
    chains = []
    for i in range(len(open_segs)):
        if used[i]:
            continue
        used[i] = True
        cur = list(open_segs[i])
        # Extend forward
        while True:
            k = key(cur[-1])
            nxt = None
            for idx, side in ep.get(k, []):
                if not used[idx]:
                    nxt = (idx, side)
                    break
            if not nxt:
                break
            idx, side = nxt
            used[idx] = True
            w = open_segs[idx]
            cur.extend(w[1:] if side == 0 else list(reversed(w[:-1])))
            if key(cur[0]) == key(cur[-1]):
                break
        # Extend backward
        while key(cur[0]) != key(cur[-1]):
            k = key(cur[0])
            nxt = None
            for idx, side in ep.get(k, []):
                if not used[idx]:
                    nxt = (idx, side)
                    break
            if not nxt:
                break
            idx, side = nxt
            used[idx] = True
            w = open_segs[idx]
            prefix = list(reversed(w[1:])) if side == 0 else w[:-1]
            cur = prefix + cur
        if key(cur[0]) == key(cur[-1]) and len(cur) >= 4:
            rings.append(cur[:-1])
        else:
            chains.append(cur)
    return rings, chains

def build_sea_polygons(coast_ways, W, H, sea_corners):
    """
    Assemble OSM natural=coastline ways (land on left, sea on right) into sea polygons
    clipped to [-2, W+2] x [-2, H+2].
    In screen coords (x right, y down), OSM land-on-left means walking along the coastline
    has land on the RIGHT in screen coords (Wait: lat goes UP, y goes DOWN!
    Let's verify: North is -y, East is +x. Going North (0, -1): left in geographic is West (-1, 0),
    which is also LEFT of (0, -1) in screen coords? Wait: cross product of (0,-1) and (-1,0) is
    0*0 - (-1)*(-1) = -1. In standard screen coords (x right, y down), left of (dx, dy) is (dy, -dx).
    For North (0, -1): (dy, -dx) = (-1, 0) = West! So geographic LEFT == screen LEFT!
    Therefore, in screen coords, land is on the LEFT of coastline, and SEA is on the RIGHT!)
    """
    # Clip and trace coastline against box [x0, y0, x1, y1]
    x0, y0, x1, y1 = -1.0, -1.0, float(W) + 1.0, float(H) + 1.0

    # Stitch coastline ways respecting direction (head->tail only!)
    def kpt(pt):
        return (round(pt[0], 4), round(pt[1], 4))

    by_start = defaultdict(list)
    for idx, w in enumerate(coast_ways):
        if len(w) >= 2:
            by_start[kpt(w[0])].append(idx)
    used = [False] * len(coast_ways)
    closed_islands = []
    open_chains = []
    for i in range(len(coast_ways)):
        if used[i] or len(coast_ways[i]) < 2:
            continue
        used[i] = True
        cur = list(coast_ways[i])
        while True:
            if kpt(cur[0]) == kpt(cur[-1]) and len(cur) >= 4:
                break
            cands = [j for j in by_start.get(kpt(cur[-1]), []) if not used[j]]
            if not cands:
                break
            j = cands[0]
            used[j] = True
            cur.extend(coast_ways[j][1:])
        if kpt(cur[0]) == kpt(cur[-1]) and len(cur) >= 4:
            closed_islands.append(cur[:-1])
        else:
            open_chains.append(cur)

    # Also stitch backward for remaining open_chains
    if len(open_chains) > 1:
        changed = True
        while changed:
            changed = False
            for a in range(len(open_chains)):
                if open_chains[a] is None:
                    continue
                for b in range(len(open_chains)):
                    if a == b or open_chains[b] is None:
                        continue
                    if kpt(open_chains[a][-1]) == kpt(open_chains[b][0]):
                        open_chains[a].extend(open_chains[b][1:])
                        open_chains[b] = None
                        changed = True
                        break
        merged = []
        for c in open_chains:
            if c is None:
                continue
            if kpt(c[0]) == kpt(c[-1]) and len(c) >= 4:
                closed_islands.append(c[:-1])
            else:
                merged.append(c)
        open_chains = merged

    # Clip open chains to [x0, y0, x1, y1] into segments entering & exiting the box
    def inside(p):
        return x0 <= p[0] <= x1 and y0 <= p[1] <= y1

    def clip_seg_to_box(a, b):
        # Liang-Barsky
        dx, dy = b[0] - a[0], b[1] - a[1]
        t0, t1 = 0.0, 1.0
        for p, q in [(-dx, a[0] - x0), (dx, x1 - a[0]), (-dy, a[1] - y0), (dy, y1 - a[1])]:
            if abs(p) < 1e-12:
                if q < 0:
                    return None
            else:
                r = q / p
                if p < 0:
                    if r > t1:
                        return None
                    if r > t0:
                        t0 = r
                else:
                    if r < t0:
                        return None
                    if r < t1:
                        t1 = r
        return (a[0] + t0 * dx, a[1] + t0 * dy), (a[0] + t1 * dx, a[1] + t1 * dy), t0, t1

    box_chains = []
    # Also treat closed rings that cross outside the box as open chains!
    all_lines = list(open_chains) + [r + [r[0]] for r in closed_islands]
    inner_islands = []
    for r in closed_islands:
        if all(inside(p) for p in r):
            inner_islands.append(r)

    for line in all_lines:
        if line in [r + [r[0]] for r in inner_islands]:
            continue
        cur = []
        for i in range(len(line) - 1):
            res = clip_seg_to_box(line[i], line[i + 1])
            if res is None:
                if len(cur) >= 2:
                    box_chains.append(cur)
                    cur = []
                continue
            p0, p1, t0, t1 = res
            if not cur:
                cur = [p0, p1]
            else:
                if math.hypot(cur[-1][0] - p0[0], cur[-1][1] - p0[1]) > 1e-5:
                    if len(cur) >= 2:
                        box_chains.append(cur)
                    cur = [p0, p1]
                else:
                    cur.append(p1)
            if t1 < 1.0 - 1e-9:
                if len(cur) >= 2:
                    box_chains.append(cur)
                cur = []
        if len(cur) >= 2:
            box_chains.append(cur)

    # Keep only chains whose both endpoints lie on the box boundary
    def on_border(p):
        return (abs(p[0] - x0) < 1e-4 or abs(p[0] - x1) < 1e-4 or
                abs(p[1] - y0) < 1e-4 or abs(p[1] - y1) < 1e-4)

    def border_param(p):
        """Counter-clockwise perimeter parameter around box in screen coords:
        Wait: sea is on the RIGHT of coastline. When a coastline exits the box at E,
        sea is to the RIGHT of the exit direction, so to trace the SEA boundary along the box border,
        we must turn RIGHT -> which is COUNTER-CLOCKWISE in screen coords?
        Let's check: Box corners in screen coords: TL(x0,y0), BL(x0,y1), BR(x1,y1), TR(x1,y0).
        Suppose coastline goes South (0, +1) from top edge to bottom edge at x=50.
        Sea is on the RIGHT of (0,+1) = West (x < 50).
        Exiting at bottom edge (50, y1), to enclose x < 50, we go LEFT along bottom edge -> BL(x0,y1) -> up left edge -> TL(x0,y0) -> right along top edge -> (50, y0)!
        In screen coords, bottom-left -> top-left -> top-right -> bottom-right is CLOCKWISE!
        Yes! Perimeter going CLOCKWISE in screen coords:
        Top edge (left->right): 0 .. (x1-x0)
        Right edge (top->bottom): + (y1-y0)
        Bottom edge (right->left): + (x1-x0)
        Left edge (bottom->top): + (y1-y0)
        """
        bw, bh = x1 - x0, y1 - y0
        if abs(p[1] - y0) < 1e-3:
            return p[0] - x0
        if abs(p[0] - x1) < 1e-3:
            return bw + (p[1] - y0)
        if abs(p[1] - y1) < 1e-3:
            return bw + bh + (x1 - p[0])
        return 2 * bw + bh + (y1 - p[1])

    bw, bh = x1 - x0, y1 - y0
    perim = 2 * (bw + bh)
    corners = [
        (0.0, (x0, y0)),
        (bw, (x1, y0)),
        (bw + bh, (x1, y1)),
        (2 * bw + bh, (x0, y1)),
    ]

    valid_chains = [c for c in box_chains if on_border(c[0]) and on_border(c[-1]) and len(c) >= 2]
    if not valid_chains:
        return []

    # Build events on the perimeter: each chain enters at t_in = border_param(c[0]) and exits at t_out = border_param(c[-1])
    # Wait: to trace a SEA polygon, we follow a chain from start to end (sea on right), then walk CLOCKWISE
    # along the box perimeter from t_out until we hit the next chain's t_in!
    starts = sorted([(border_param(c[0]), idx) for idx, c in enumerate(valid_chains)])

    def next_start_cw(t):
        for ts, idx in starts:
            if ts > t + 1e-6:
                return ts, idx
        return starts[0]

    def walk_border_cw(t_from, t_to):
        pts = []
        if t_to >= t_from:
            for tc, cp in corners:
                if t_from + 1e-6 < tc < t_to - 1e-6:
                    pts.append(cp)
        else:
            for tc, cp in corners:
                if tc > t_from + 1e-6:
                    pts.append(cp)
            for tc, cp in corners:
                if tc < t_to - 1e-6:
                    pts.append(cp)
        return pts

    visited = set()
    sea_outers = []
    for idx in range(len(valid_chains)):
        if idx in visited:
            continue
        poly = []
        cur = idx
        guard = 0
        while cur not in visited and guard < len(valid_chains) + 2:
            visited.add(cur)
            guard += 1
            ch = valid_chains[cur]
            poly.extend(ch)
            t_out = border_param(ch[-1])
            t_in, nxt = next_start_cw(t_out)
            poly.extend(walk_border_cw(t_out, t_in))
            cur = nxt
        if len(poly) >= 3:
            sea_outers.append(poly)

    # Filter islands: in screen coords, coastline has land on LEFT.
    # For a closed island ring, walking with land on LEFT means COUNTER-CLOCKWISE in screen coords (negative signed area, or positive? Let's check:
    # Square (0,0)->(0,1)->(1,1)->(1,0): going down (0,+1) has (1,0) on its LEFT!
    # Signed area = sum(x_i y_{i+1} - x_{i+1} y_i)/2 = (0*1-0*0 + 0*1-1*1 + 1*0-1*1 + 1*0-0*0)/2 = -1 < 0!
    # So islands have negative signed area in screen coords, and lakes/bays inside land would have positive signed area.
    # Any closed coastline ring inside the box is an island (hole in sea).
    return sea_outers, inner_islands

def build_city(city_id):
    cfg = CITIES[city_id]
    proj, (s, w, n, e) = make_proj(cfg)
    W, H = cfg["W"], cfg["H"]
    # Pad bbox slightly for clipping
    pad_lat = 0.025
    pad_lon = 0.03
    bb = f"{s - pad_lat:.4f},{w - pad_lon:.4f},{n + pad_lat:.4f},{e + pad_lon:.4f}"
    print(f"\n=== Building {cfg['name']} ({city_id}) {W}x{H} bbox=({s:.3f},{w:.3f},{n:.3f},{e:.3f}) ===")

    # Query 1: Water, Green, Admin, Places, Rail
    q1 = f"""[out:json][timeout:180];
(
  way["natural"="water"]({bb});
  relation["natural"="water"]({bb});
  way["waterway"="riverbank"]({bb});
  relation["waterway"="riverbank"]({bb});
  way["waterway"~"^(river|canal)$"]({bb});
  way["natural"="coastline"]({bb});
  way["leisure"~"^(park|nature_reserve)$"]({bb});
  relation["leisure"~"^(park|nature_reserve)$"]({bb});
  way["boundary"="national_park"]({bb});
  relation["boundary"="national_park"]({bb});
  way["natural"="wood"]({bb});
  relation["natural"="wood"]({bb});
  way["landuse"="forest"]({bb});
  relation["landuse"="forest"]({bb});
  relation["boundary"="administrative"]["admin_level"~"^(5|6|7|8|9)$"]({bb});
  node["place"~"^(city|town|suburb|quarter|neighbourhood|village)$"]["name"]({bb});
  node["railway"="station"]["name"]({bb});
  way["railway"~"^(rail|light_rail)$"]({bb});
  way["landuse"="military"]({bb});
  relation["landuse"="military"]({bb});
);
out body;
>;
out skel qt;"""

    # Query 2: Major Roads + Minor Streets
    q2 = f"""[out:json][timeout:180];
(
  way["highway"~"^(motorway|motorway_link|trunk|trunk_link|primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|residential|unclassified)$"]({bb});
);
out body;
>;
out skel qt;"""

    d1 = overpass_query(q1, CACHE_DIR / f"{city_id}_base.json")
    d2 = overpass_query(q2, CACHE_DIR / f"{city_id}_roads.json")

    # Index nodes and ways
    nodes = {}
    ways = {}
    rels = []
    place_nodes = []

    for d in (d1, d2):
        for el in d.get("elements", []):
            t = el["type"]
            if t == "node":
                nodes[el["id"]] = (el["lat"], el["lon"])
                if "tags" in el:
                    place_nodes.append(el)
            elif t == "way":
                if el["id"] not in ways or "tags" in el:
                    ways[el["id"]] = el
            elif t == "relation":
                rels.append(el)

    lon0, lat0, kx, ky = proj["lon0"], proj["lat0"], proj["kx"], proj["ky"]
    def to_xy(lat, lon):
        return ((lon - lon0) * kx, (lat0 - lat) * ky)

    def way_pts(way_el):
        pts = []
        for nid in way_el.get("nodes", []):
            if nid in nodes:
                pts.append(to_xy(*nodes[nid]))
        return pts

    def in_bounds_bbox(pts, margin=6.0):
        for x, y in pts:
            if -margin <= x <= W + margin and -margin <= y <= H + margin:
                return True
        return False

    # Name table
    names = [""]
    name_map = {"": 0}
    def name_idx(s):
        if not s:
            return 0
        idx = name_map.get(s)
        if idx is None:
            idx = len(names)
            names.append(s)
            name_map[s] = idx
        return idx

    # Collect military bboxes to exclude names/streets inside
    mil_boxes = []
    for wid, w_el in ways.items():
        tags = w_el.get("tags", {})
        if tags.get("landuse") == "military":
            pts = way_pts(w_el)
            if pts:
                xs = [p[0] for p in pts]
                ys = [p[1] for p in pts]
                mil_boxes.append((min(xs), min(ys), max(xs), max(ys)))

    def in_military(x, y):
        for x0, y0, x1, y1 in mil_boxes:
            if x0 <= x <= x1 and y0 <= y <= y1:
                return True
        return False

    # Helper to encode multipolygon relation
    def encode_rel_poly(rel, tol, min_area=0.01):
        outer_ways, inner_ways = [], []
        for m in rel.get("members", []):
            if m["type"] != "way" or m["ref"] not in ways:
                continue
            pts = way_pts(ways[m["ref"]])
            if len(pts) < 2:
                continue
            if m.get("role") == "inner":
                inner_ways.append(pts)
            else:
                outer_ways.append(pts)
        o_rings, _ = stitch_ways(outer_ways)
        i_rings, _ = stitch_ways(inner_ways)
        out_enc = []
        for r in o_rings:
            if not in_bounds_bbox(r, margin=20.0):
                continue
            sr = simplify_ring(r, tol)
            if len(sr) >= 3 and abs(ring_area(sr)) >= min_area:
                out_enc.append("o" + encode_polyline(sr))
        if not out_enc:
            return None
        for r in i_rings:
            sr = simplify_ring(r, tol)
            if len(sr) >= 3 and abs(ring_area(sr)) >= min_area * 0.5:
                out_enc.append("i" + encode_polyline(sr))
        return out_enc

    water = []
    parks = []
    reserves = []
    woods = []
    admin = []
    rail = []
    roads = []
    streets_list = []
    places = []
    coast_ways = []

    rel_way_ids = set()
    for rel in rels:
        tags = rel.get("tags", {})
        if tags.get("landuse") == "military":
            continue
        nm = clean_name(tags)
        if tags.get("natural") == "water" or tags.get("waterway") == "riverbank":
            rings = encode_rel_poly(rel, 0.03, min_area=0.015)
            if rings:
                water.append([name_idx(nm)] + rings)
                for m in rel.get("members", []):
                    if m["type"] == "way":
                        rel_way_ids.add(m["ref"])
        elif tags.get("boundary") == "national_park" or tags.get("leisure") == "nature_reserve":
            rings = encode_rel_poly(rel, 0.05, min_area=0.1)
            if rings:
                reserves.append([name_idx(nm)] + rings)
                for m in rel.get("members", []):
                    if m["type"] == "way":
                        rel_way_ids.add(m["ref"])
        elif tags.get("leisure") == "park":
            rings = encode_rel_poly(rel, 0.03, min_area=0.02)
            if rings:
                parks.append([name_idx(nm)] + rings)
                for m in rel.get("members", []):
                    if m["type"] == "way":
                        rel_way_ids.add(m["ref"])
        elif tags.get("natural") == "wood" or tags.get("landuse") == "forest":
            rings = encode_rel_poly(rel, 0.06, min_area=0.08)
            if rings:
                woods.append([name_idx(nm)] + rings)
                for m in rel.get("members", []):
                    if m["type"] == "way":
                        rel_way_ids.add(m["ref"])
        elif tags.get("boundary") == "administrative" and tags.get("admin_level") in ("5", "6", "7", "8", "9"):
            lvl = int(tags["admin_level"])
            rings = encode_rel_poly(rel, 0.08, min_area=0.5)
            if rings and nm:
                admin.append([lvl, name_idx(nm)] + rings)

    # Process ways
    ROAD_CLS = {
        "motorway": 4, "motorway_link": 4,
        "trunk": 3, "trunk_link": 3,
        "primary": 3, "primary_link": 3,
        "secondary": 2, "secondary_link": 2,
        "tertiary": 2, "tertiary_link": 2,
    }

    for wid, w_el in ways.items():
        tags = w_el.get("tags", {})
        if not tags or tags.get("landuse") == "military":
            continue
        pts = way_pts(w_el)
        if len(pts) < 2:
            continue

        # Coastline
        if tags.get("natural") == "coastline":
            coast_ways.append(pts)
            continue

        if not in_bounds_bbox(pts, margin=6.0):
            continue

        nm = clean_name(tags)

        # Water polygons & lines
        if wid not in rel_way_ids and (tags.get("natural") == "water" or tags.get("waterway") == "riverbank"):
            if len(pts) >= 4 and pts[0] == pts[-1]:
                sr = simplify_ring(pts, 0.03)
                if len(sr) >= 3 and abs(ring_area(sr)) >= 0.015:
                    water.append([name_idx(nm), "o" + encode_polyline(sr)])
        elif tags.get("waterway") in ("river", "canal"):
            sp = dp_simplify(pts, 0.03)
            if len(sp) >= 2:
                w_m = 25.0 if tags.get("waterway") == "river" else 14.0
                if "width" in tags:
                    try:
                        w_m = max(6.0, min(200.0, float(re.sub(r"[^0-9.]", "", tags["width"]))))
                    except Exception:
                        pass
                water.append([name_idx(nm), round(w_m / 250.0, 2), encode_polyline(sp)])

        # Parks / Reserves / Woods (closed ways)
        if wid not in rel_way_ids and len(pts) >= 4 and pts[0] == pts[-1]:
            if tags.get("boundary") == "national_park" or tags.get("leisure") == "nature_reserve":
                sr = simplify_ring(pts, 0.05)
                if len(sr) >= 3 and abs(ring_area(sr)) >= 0.08:
                    reserves.append([name_idx(nm), "o" + encode_polyline(sr)])
            elif tags.get("leisure") == "park":
                sr = simplify_ring(pts, 0.03)
                if len(sr) >= 3 and abs(ring_area(sr)) >= 0.02:
                    parks.append([name_idx(nm), "o" + encode_polyline(sr)])
            elif tags.get("natural") == "wood" or tags.get("landuse") == "forest":
                sr = simplify_ring(pts, 0.06)
                if len(sr) >= 3 and abs(ring_area(sr)) >= 0.08:
                    woods.append([name_idx(nm), "o" + encode_polyline(sr)])

        # Rail
        rw = tags.get("railway")
        if rw in ("rail", "light_rail"):
            # Skip service/yard/siding tracks to keep rail crisp
            if tags.get("service") in ("yard", "siding", "spur", "crossover"):
                continue
            sp = dp_simplify(pts, 0.025)
            if len(sp) >= 2:
                flags = 0
                if tags.get("bridge") in ("yes", "viaduct", "1", "true"):
                    flags |= 1
                if tags.get("tunnel") in ("yes", "1", "true", "building_passage"):
                    flags |= 2
                if (tags.get("highspeed") == "yes" or
                    "高铁" in nm or "客专" in nm or "城际" in nm or
                    (tags.get("maxspeed", "").isdigit() and int(tags["maxspeed"]) >= 200)):
                    flags |= 16
                rail.append([name_idx(nm), flags, encode_polyline(sp)])

        # Roads & Streets
        hw = tags.get("highway")
        if hw in ROAD_CLS:
            sp = dp_simplify(pts, 0.025)
            if len(sp) >= 2:
                cls = ROAD_CLS[hw]
                flags = 0
                if tags.get("bridge") in ("yes", "viaduct", "1", "true"):
                    flags |= 1
                if tags.get("tunnel") in ("yes", "1", "true", "building_passage"):
                    flags |= 2
                if hw.endswith("_link"):
                    flags |= 4
                if tags.get("oneway") in ("yes", "1", "true"):
                    flags |= 8
                roads.append([name_idx(nm), cls, flags, encode_polyline(sp)])
        elif hw in ("residential", "unclassified"):
            # Skip tiny streets inside military zones
            mx, my = pts[len(pts) // 2]
            if not in_military(mx, my):
                sp = dp_simplify(pts, 0.04)
                if len(sp) >= 2:
                    streets_list.append(encode_polyline(sp))

    # Coastal sea polygons
    if cfg.get("coastal") and coast_ways:
        def pt_in_poly(x, y, poly):
            inside = False
            n = len(poly)
            j = n - 1
            for i in range(n):
                xi, yi = poly[i]
                xj, yj = poly[j]
                if ((yi > y) != (yj > y)) and (x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi):
                    inside = not inside
                j = i
            return inside

        res = build_sea_polygons(coast_ways, W, H, cfg.get("sea_corners", []))
        if res:
            sea_outers, inner_islands = res
            sea_name = "黄海" if city_id == "qd" else "黄海·渤海"
            for sp in sea_outers:
                sr = simplify_ring(sp, 0.03)
                if len(sr) >= 3 and abs(ring_area(sr)) > 1.0:
                    row = [name_idx(sea_name), "o" + encode_polyline(sr)]
                    # Attach only islands actually inside this sea polygon
                    for isl in inner_islands:
                        sisl = simplify_ring(isl, 0.03)
                        if len(sisl) >= 3 and abs(ring_area(sisl)) > 0.04:
                            if pt_in_poly(sisl[0][0], sisl[0][1], sr):
                                row.append("i" + encode_polyline(sisl))
                    water.insert(0, row)
            print(f"  [coast] {len(sea_outers)} sea polygon(s), {len(inner_islands)} island candidate(s)")

    # Places
    PLACE_RANK = {"city": 1, "suburb": 1, "town": 2, "quarter": 2, "neighbourhood": 3, "village": 3}
    seen_places = set()
    for el in place_nodes:
        tags = el.get("tags", {})
        nm = clean_name(tags)
        if not nm:
            continue
        x, y = to_xy(el["lat"], el["lon"])
        if not (0.5 <= x <= W - 0.5 and 0.5 <= y <= H - 0.5):
            continue
        if in_military(x, y):
            continue
        if tags.get("railway") == "station":
            if tags.get("station") in ("subway", "light_rail") or tags.get("subway") == "yes":
                continue
            rank = 0
        elif tags.get("place") in PLACE_RANK:
            rank = PLACE_RANK[tags["place"]]
        else:
            continue
        k = (nm, round(x / 2), round(y / 2))
        if k in seen_places:
            continue
        seen_places.add(k)
        places.append([nm, round(x, 2), round(y, 2), rank])

    geo = {
        "proj": proj,
        "water": water,
        "roads": roads,
        "streets": "!".join(streets_list),
        "rail": rail,
        "parks": parks,
        "reserves": reserves,
        "woods": woods,
        "admin": admin,
        "places": places,
        "names": names,
    }

    out_path = ROOT / "js" / f"geo_{city_id}.js"
    header = (
        "'use strict';\n"
        "// 由 OpenStreetMap 数据生成（© OpenStreetMap 贡献者，ODbL）。坐标为游戏格（250 m），折线为增量编码，1/64 格精度。地名为简体中文。\n"
        f"// {cfg['name']}（{W}×{H} 格，约 {W*0.25:.0f} km × {H*0.25:.0f} km）：范围约北纬 {s:.2f}°–{n:.2f}°、东经 {w:.2f}°–{e:.2f}°。\n"
        "(function (CM) {\n"
        f"  (CM.GEOS = CM.GEOS || {{}}).{city_id} = "
    )
    body = json.dumps(geo, ensure_ascii=False, separators=(",", ":"))
    out_path.write_text(header + body + ";\n})(window.CM);\n", encoding="utf-8")
    sz = out_path.stat().st_size
    print(f"  [done] {out_path.name}: {sz // 1024} KB | water={len(water)} roads={len(roads)} streets={len(streets_list)} rail={len(rail)} parks={len(parks)} woods={len(woods)} admin={len(admin)} places={len(places)}")

if __name__ == "__main__":
    targets = sys.argv[1:] if len(sys.argv) > 1 else list(CITIES.keys())
    for cid in targets:
        build_city(cid)

#!/usr/bin/env node
/**
 * Generate Jinan Metro start-screen background assets:
 *   - img/menu-bg-light.webp (3200x1800)
 *   - img/menu-bg-dark.webp  (3200x1800)
 *   - js/menubg-data.js      (Jinan Metro lines 1/2/3/4/6/7 + Jinan main roads)
 */
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('/usr/lib/node_modules/playwright');

const ROOT = '/root/shandong-metro';
const OUT_LIGHT = path.join(ROOT, 'img', 'menu-bg-light.webp');
const OUT_DARK = path.join(ROOT, 'img', 'menu-bg-dark.webp');
const OUT_DATA = path.join(ROOT, 'js', 'menubg-data.js');

const DATA_ONLY = process.argv.includes('--data-only');

// Load exact OpenStreetMap Jinan Metro 1/2/3/4/6/7/9 + official planned 1N/5/9W/Start-up Area E-W corridor
const JINAN_LINES = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts', 'jinan-metro-osm.json'), 'utf-8'));

// Representative landmark stations to show labels on the menu preview
const FEATURED_LABELS = new Set([
  '济南西站', '济南站', '济南东站', '济泺路', '历山路', '解放桥', '洪家楼', '洪楼广场',
  '八涧堡', '龙奥大厦', '八一立交桥', '转山西路', '软件园', '黄河南岸', '王府庄', '腊山',
  '大明湖', '奥体中心', '山东大学', '中央商务区', '华山', '华山北', '大观园',
  '英雄山', '都市阳台', '鹊山北', '桑梓店', '药山', '美里湖',
]);

function smoothCatmull(pts, subdiv = 4) {
  if (pts.length < 3) return pts;
  const out = [pts[0]];
  const n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    for (let s = 1; s <= subdiv; s++) {
      const t = s / subdiv, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([x, y]);
    }
  }
  return out;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      const full = path.join(ROOT, rel);
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(full);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function pngToWebp(pngBuf, outPath) {
  const tmpPng = outPath + '.tmp.png';
  fs.writeFileSync(tmpPng, pngBuf);
  execFileSync('python3', ['-c', `
from PIL import Image
im = Image.open(${JSON.stringify(tmpPng)}).convert('RGB')
if im.size != (3200, 1800):
    im = im.resize((3200, 1800), Image.Resampling.LANCZOS)
im.save(${JSON.stringify(outPath)}, 'WEBP', quality=88, method=6)
`]);
  fs.unlinkSync(tmpPng);
}

async function main() {
  const server = await startServer();
  const port = server.address().port;
  const url = `http://127.0.0.1:${port}/index.html`;
  console.log('Serving on', url);

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox'],
  });
  const context = await browser.newContext({
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  page.on('pageerror', (e) => console.error('PAGEERROR:', e.message));
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.CM && CM.newGame && CM.R && CM.MAPS && CM.MAPS.jn);

  await page.evaluate((dataOnly) => {
    try { localStorage.setItem('cm1.theme', 'light'); } catch (e) {}
    document.documentElement.dataset.theme = 'light';
    CM.newGame({ map: 'jn', mode: 'free', name: 'menubg', startYear: dataOnly ? 2000 : 2025, unlockAll: true });
  }, DATA_ONLY);
  await page.waitForFunction(() => CM.game && CM.game.city && CM.R && CM.R.game === CM.game && !CM.game.loading, null, { timeout: 180000 });

  const camInfo = await page.evaluate(() => {
    const g = CM.game, r = CM.R;
    g.paused = true;
    g.speed = 0;
    for (const el of document.body.children) {
      if (el.tagName !== 'CANVAS') el.style.display = 'none';
    }
    if (r.labelsOn !== undefined) r.labelsOn = false;
    if (r.mapLabelsOn !== undefined) r.mapLabelsOn = false;
    r.cam.view = 1;
    r.cam.t = 1;
    r.cam.under = 0;
    r.cam.tu = 0;
    r.cam.fly = null;
    r.cam.anchor = null;
    // Place Jinan core (Daming Lake, Quancheng Sq, CBD, Olympic Center, Yellow River) on right 2/3
    r.cam.cx = 88;
    r.cam.cy = 124;
    r.cam.zoom = 16.5;
    r.cam.tz = 16.5;
    r.bFade = 1;
    r.computeTransform();
    return { w: r.w, h: r.h, dpr: r.dpr, cw: r.cv.width, ch: r.cv.height };
  });
  console.log('Camera ready:', camInfo);

  async function pumpUntilSettled(maxIters = 150) {
    for (let i = 0; i < maxIters; i++) {
      const st = await page.evaluate(() => new Promise((resolve) => {
        requestAnimationFrame(() => {
          const r = CM.R;
          r.bFade = 1; r.cam.t = 1; r.cam.view = 1;
          const busy = (r.groundJob ? 1 : 0) + (r.isoJob ? 1 : 0);
          resolve({ busy, gSize: r.ground.size, iSize: r.iso.size });
        });
      }));
      if (i > 30 && st.busy === 0) {
        for (let k = 0; k < 10; k++) {
          await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())));
        }
        console.log('  Settled at iter', i, st);
        return;
      }
    }
    console.log('  Max iters reached');
  }

  if (!DATA_ONLY) {
    console.log('Rendering LIGHT theme...');
    await pumpUntilSettled();
    const pngLight = await page.screenshot({ type: 'png' });
    pngToWebp(pngLight, OUT_LIGHT);
    console.log('Saved', OUT_LIGHT, Math.round(fs.statSync(OUT_LIGHT).size / 1024), 'KB');
  }

  const preparedLines = JINAN_LINES.map((ln) => ({
    c: ln.c,
    loop: !!ln.loop,
    pts: ln.pts,
    stops: ln.stops || [],
  }));

  const projData = await page.evaluate(({ jinanLines, featured }) => {
    const r = CM.R, G = CM.GEOS.jn, P = G.proj, city = CM.game.city;
    const featSet = new Set(featured);
    r.computeTransform();
    const W = r.w, H = r.h;
    const llW = (lat, lon) => [(lon - P.lon0) * P.kx, (P.lat0 - lat) * P.ky];
    const proj = (wx, wy) => {
      const s = r.P(wx, wy, 0);
      return [Math.round((s.x / W) * 10000), Math.round((s.y / H) * 10000)];
    };

    const labels = [];
    const seenLabel = new Set();
    const lineWorldPolys = jinanLines.map((ln) => ln.pts.map(([lat, lon]) => llW(lat, lon)));
    const distPtToPoly = (sx, sy, poly) => {
      let best = Infinity;
      for (let i = 0; i + 1 < poly.length; i++) {
        const [ax, ay] = poly[i], [bx, by] = poly[i + 1];
        const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
        const t = l2 > 1e-9 ? Math.max(0, Math.min(1, ((sx - ax) * dx + (sy - ay) * dy) / l2)) : 0;
        const d = Math.hypot(sx - (ax + t * dx), sy - (ay + t * dy));
        if (d < best) best = d;
      }
      return best;
    };
    const colorsAtWorld = (sx, sy, ownC) => {
      const cs = [ownC];
      for (let li = 0; li < jinanLines.length; li++) {
        const c = jinanLines[li].c;
        if (cs.includes(c)) continue;
        if (distPtToPoly(sx, sy, lineWorldPolys[li]) <= 0.45) cs.push(c);
      }
      return cs;
    };

    const interchanges = [];
    const wetWarn = [];
    const lines = jinanLines.map((ln, lidx) => {
      const p = [], w = [], st = [];
      const wxy = lineWorldPolys[lidx];
      let acc = 0;
      for (let i = 0; i < wxy.length; i++) {
        const [wx, wy] = wxy[i];
        if (lidx === jinanLines.length - 1) {
          const cell = city.cellAt(wx, wy);
          if (cell >= 0 && city.landFrac[cell] < 0.5) wetWarn.push([i, ln.pts[i], +city.landFrac[cell].toFixed(2)]);
        }
        if (i > 0) acc += Math.hypot(wx - wxy[i - 1][0], wy - wxy[i - 1][1]);
        const sp = proj(wx, wy);
        p.push(sp[0], sp[1]);
        w.push(Math.round(acc * 100));
      }
      // Project real OSM stations onto the polyline arc distance
      for (const [nm, lat, lon] of ln.stops) {
        const [sx, sy] = llW(lat, lon);
        let bestD = Infinity, bestW = 0, bestI = 0;
        for (let i = 0; i + 1 < wxy.length; i++) {
          const [ax, ay] = wxy[i], [bx, by] = wxy[i + 1];
          const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
          const t = l2 > 1e-9 ? Math.max(0, Math.min(1, ((sx - ax) * dx + (sy - ay) * dy) / l2)) : 0;
          const d = Math.hypot(sx - (ax + t * dx), sy - (ay + t * dy));
          if (d < bestD) { bestD = d; bestW = w[i] + Math.round(t * (w[i + 1] - w[i])); bestI = i; }
        }
        st.push(bestW);
        const sp = proj(sx, sy);
        const cs = colorsAtWorld(sx, sy, ln.c);
        if (cs.length >= 2 && sp[0] >= -500 && sp[0] <= 10500 && sp[1] >= -500 && sp[1] <= 10500) {
          const existing = interchanges.find((ic) => Math.hypot(ic.x - sp[0], ic.y - sp[1]) < 140);
          if (existing) {
            for (const c of cs) if (!existing.cs.includes(c)) existing.cs.push(c);
          } else {
            const pA = proj(wxy[bestI][0], wxy[bestI][1]);
            const pB = proj(wxy[Math.min(wxy.length - 1, bestI + 1)][0], wxy[Math.min(wxy.length - 1, bestI + 1)][1]);
            const dwSeg = Math.max(1e-4, Math.hypot(wxy[Math.min(wxy.length - 1, bestI + 1)][0] - wxy[bestI][0], wxy[Math.min(wxy.length - 1, bestI + 1)][1] - wxy[bestI][1]));
            const sPix = Math.round(Math.hypot((pB[0] - pA[0]) * 0.32, (pB[1] - pA[1]) * 0.18) / dwSeg);
            interchanges.push({ x: sp[0], y: sp[1], s: Math.max(18, Math.min(90, sPix)), cs });
          }
        }
        if (featSet.has(nm) && !seenLabel.has(nm) && sp[0] >= 2500 && sp[0] <= 9500 && sp[1] >= 700 && sp[1] <= 9300) {
          seenLabel.add(nm);
          labels.push({ n: nm, x: sp[0], y: sp[1], c: ln.c, cs });
        }
      }
      if (!st.length) {
        for (let k = 0; k <= 8; k++) st.push(Math.round((acc * 100 * k) / 8));
      } else {
        st.sort((a, b) => a - b);
      }
      const outLine = { p, w, c: ln.c, st };
      if (ln.loop) outLine.loop = 1;
      return outLine;
    });

    // Directly use decoded CM.Geo.roads (1/64 cell precision) instead of mis-scaled /100 decoder!
    // Also skip non-bridge segments whose midpoint falls in water so vehicles never drive on rivers.
    const roads = [];
    for (const rd of CM.Geo.roads) {
      const k = rd.cls;
      if (k < 3) continue;
      const flat = rd.p;
      if (!flat || flat.length < 4) continue;
      const isBridge = (rd.flags & 1) !== 0;
      let vis = false, wetPts = 0, totPts = 0;
      const spts = [], warr = [];
      let acc = 0;
      for (let i = 0; i < flat.length; i += 2) {
        const wx = flat[i], wy = flat[i + 1];
        if (i > 0) acc += Math.hypot(wx - flat[i - 2], wy - flat[i - 1]);
        if (!isBridge) {
          const c = city.cellAt(wx, wy);
          totPts++;
          if (c >= 0 && city.landFrac[c] < 0.35) wetPts++;
        }
        const sp = proj(wx, wy);
        if (sp[0] >= -1500 && sp[0] <= 11500 && sp[1] >= -1500 && sp[1] <= 11500) vis = true;
        spts.push(sp[0], sp[1]);
        warr.push(Math.round(acc * 100));
      }
      if (!vis || acc < 1.8) continue;
      if (!isBridge && totPts > 0 && wetPts / totPts > 0.25) continue;
      roads.push({ k: k >= 4 ? 4 : 3, p: spts, w: warr });
    }
    return { v: 3, w: 3200, h: 1800, lines, interchanges, labels, roads, _wetWarn: wetWarn };
  }, { jinanLines: preparedLines, featured: Array.from(FEATURED_LABELS) });

  if (projData._wetWarn && projData._wetWarn.length) {
    console.warn('WARNING: Line 12 wet points:', JSON.stringify(projData._wetWarn));
  } else {
    console.log('Line 12 water check: 0 wet points (100% dry land!)');
  }
  delete projData._wetWarn;
  console.log(`Projected ${projData.lines.length} Jinan Metro lines, ${projData.interchanges.length} interchanges, and ${projData.roads.length} roads`);
  projData.roads.sort((a, b) => (b.k - a.k) || (b.w[b.w.length - 1] - a.w[a.w.length - 1]));
  if (projData.roads.length > 520) projData.roads = projData.roads.slice(0, 520);

  const jsOut =
    "'use strict';\n" +
    "// 主菜单背景动画层的轨迹（济南地铁专题版）：由济南 3D 城景同一机位导出。\n" +
    "// lines 为济南地铁 1（含北延）/2/3/4/6（全线）/7/9（含西延）号线及规划 5 号线、起步区黄河大道东西干线，roads 为济南主干道与快速路。\n" +
    "window.CM = window.CM || {};\n" +
    "CM.MENU_BG_DATA = " + JSON.stringify(projData) + ";\n";
  fs.writeFileSync(OUT_DATA, jsOut, 'utf-8');
  console.log('Saved', OUT_DATA, Math.round(fs.statSync(OUT_DATA).size / 1024), 'KB', 'labels:', projData.labels.map(l => l.n).join(', '));

  if (!DATA_ONLY) {
    console.log('Switching to DARK theme...');
    await page.evaluate(() => {
      document.documentElement.dataset.theme = 'dark';
      CM.R.setTheme('dark');
      CM.R.bFade = 1;
      CM.R.cam.t = 1;
      CM.R.cam.view = 1;
      CM.R.computeTransform();
    });
    await pumpUntilSettled();
    const pngDark = await page.screenshot({ type: 'png' });
    pngToWebp(pngDark, OUT_DARK);
    console.log('Saved', OUT_DARK, Math.round(fs.statSync(OUT_DARK).size / 1024), 'KB');
  }

  await browser.close();
  server.close();
  console.log('Done!');
}

main().catch((err) => { console.error(err); process.exit(1); });

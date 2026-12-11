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

// Real Jinan Metro corridors (WGS-84 lat, lon) with official line colors & landmark station names
// Each point: [lat, lon] or [lat, lon, '站名']
const JINAN_LINES = [
  // 1号线 (紫): 创新谷 -> 大学城 -> 玉符河 -> 王府庄 -> 大杨 -> 济南西站 -> 方特
  {
    c: '#8e44ad',
    pts: [
      [36.535, 116.808], [36.558, 116.819], [36.582, 116.836],
      [36.606, 116.858], [36.628, 116.878, '王府庄'], [36.651, 116.889],
      [36.6697, 116.8906, '济南西站'], [36.691, 116.890], [36.712, 116.889],
    ],
  },
  // 2号线 (黄): 王府庄 -> 腊山 -> 济泺路 -> 历山路 -> 七里堡 -> 八涧堡 -> 凤凰路 -> 彭家庄
  {
    c: '#e6a817',
    pts: [
      [36.628, 116.878], [36.649, 116.912], [36.667, 116.935],
      [36.683, 116.960], [36.690, 116.992, '济泺路'], [36.691, 117.015],
      [36.692, 117.037, '历山路'], [36.693, 117.064], [36.695, 117.090],
      [36.697, 117.116, '八涧堡'], [36.697, 117.148], [36.695, 117.195],
      [36.690, 117.245],
    ],
  },
  // 3号线 (蓝): 龙洞 -> 龙奥大厦 -> 奥体中心 -> 礼耕路 -> 八涧堡 -> 王舍人 -> 济南东站 -> 遥墙机场
  {
    c: '#0068b7',
    pts: [
      [36.607, 117.131], [36.624, 117.125], [36.640, 117.120, '龙奥大厦'],
      [36.654, 117.118, '奥体中心'], [36.665, 117.117], [36.682, 117.116],
      [36.697, 117.116], [36.715, 117.131], [36.727, 117.143],
      [36.742, 117.152, '济南东站'], [36.774, 117.176], [36.814, 117.198],
      [36.857, 117.216],
    ],
  },
  // 4号线 (绿，经十路东西大动脉): 小高庄 -> 腊山 -> 市立五院 -> 省体育中心 -> 泉城公园 -> 千佛山 -> 燕山立交 -> 奥体中心 -> 唐冶 -> 彭家庄
  {
    c: '#009a44',
    pts: [
      [36.648, 116.862], [36.649, 116.912, '腊山'], [36.654, 116.952],
      [36.653, 116.985], [36.651, 117.012], [36.650, 117.024, '泉城公园'],
      [36.649, 117.041, '千佛山'], [36.651, 117.064], [36.652, 117.084],
      [36.653, 117.105], [36.654, 117.118], [36.657, 117.148],
      [36.664, 117.180], [36.676, 117.212], [36.690, 117.245],
    ],
  },
  // 6号线 (青，串联济南西站-济南站-大明湖-CBD-软件园-济南东站)
  {
    c: '#00a0a8',
    pts: [
      [36.670, 116.855], [36.6697, 116.8906], [36.670, 116.940],
      [36.6713, 116.9906, '济南站'], [36.678, 117.024, '大明湖'], [36.676, 117.058],
      [36.670, 117.084], [36.664, 117.105, '绸带公园'], [36.665, 117.117],
      [36.669, 117.141], [36.695, 117.152], [36.718, 117.153],
      [36.742, 117.152],
    ],
  },
  // 7号线 (红，南北跨黄河起步区): 凤凰南路 -> 历下广场 -> 绸带公园 -> 洪家楼 -> 历山北路 -> 华山北 -> 起步区
  {
    c: '#d9383a',
    pts: [
      [36.612, 117.105], [36.635, 117.105], [36.653, 117.105],
      [36.664, 117.105], [36.678, 117.086], [36.688, 117.068, '洪家楼'],
      [36.706, 117.054], [36.734, 117.058], [36.762, 117.056],
      [36.795, 117.055],
    ],
  },
];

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

  await page.evaluate(() => {
    try { localStorage.setItem('cm1.theme', 'light'); } catch (e) {}
    document.documentElement.dataset.theme = 'light';
    CM.newGame({ map: 'jn', mode: 'free', name: 'menubg', startYear: 2020, unlockAll: true });
  });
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

  console.log('Rendering LIGHT theme...');
  await pumpUntilSettled();
  const pngLight = await page.screenshot({ type: 'png' });
  pngToWebp(pngLight, OUT_LIGHT);
  console.log('Saved', OUT_LIGHT, Math.round(fs.statSync(OUT_LIGHT).size / 1024), 'KB');

  const preparedLines = JINAN_LINES.map((ln) => ({
    c: ln.c,
    pts: smoothCatmull(ln.pts.map((p) => [p[0], p[1]]), 4),
    stIdx: ln.pts.map((_, idx) => idx * 4),
    labels: ln.pts.map((p, idx) => (p[2] ? [idx * 4, p[2]] : null)).filter(Boolean),
  }));

  const projData = await page.evaluate((jinanLines) => {
    const r = CM.R, G = CM.GEOS.jn, P = G.proj, city = CM.game.city;
    r.computeTransform();
    const W = r.w, H = r.h;
    const llW = (lat, lon) => [(lon - P.lon0) * P.kx, (P.lat0 - lat) * P.ky];
    const proj = (wx, wy) => {
      const s = r.P(wx, wy, 0);
      return [Math.round((s.x / W) * 10000), Math.round((s.y / H) * 10000)];
    };

    const labels = [];
    const lines = jinanLines.map((ln) => {
      const p = [], w = [], st = [];
      const lblMap = new Map(ln.labels);
      let acc = 0;
      for (let i = 0; i < ln.pts.length; i++) {
        const [wx, wy] = llW(ln.pts[i][0], ln.pts[i][1]);
        if (i > 0) {
          const [px, py] = llW(ln.pts[i - 1][0], ln.pts[i - 1][1]);
          acc += Math.hypot(wx - px, wy - py);
        }
        const sp = proj(wx, wy);
        p.push(sp[0], sp[1]);
        w.push(Math.round(acc * 100));
        if (ln.stIdx.includes(i)) st.push(Math.round(acc * 100));
        if (lblMap.has(i) && sp[0] >= 2400 && sp[0] <= 9500 && sp[1] >= 700 && sp[1] <= 9300) {
          labels.push({ n: lblMap.get(i), x: sp[0], y: sp[1], c: ln.c });
        }
      }
      return { p, w, c: ln.c, st };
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
    return { v: 2, w: 3200, h: 1800, lines, labels, roads };
  }, preparedLines);

  console.log(`Projected ${projData.lines.length} Jinan Metro lines and ${projData.roads.length} roads`);
  projData.roads.sort((a, b) => (b.k - a.k) || (b.w[b.w.length - 1] - a.w[a.w.length - 1]));
  if (projData.roads.length > 520) projData.roads = projData.roads.slice(0, 520);

  const jsOut =
    "'use strict';\n" +
    "// 主菜单背景动画层的轨迹（济南地铁专题版）：由济南 3D 城景同一机位导出。\n" +
    "// lines 为济南地铁 1/2/3/4/6/7 号线真实走廊与车站，roads 为济南主干道与快速路。\n" +
    "window.CM = window.CM || {};\n" +
    "CM.MENU_BG_DATA = " + JSON.stringify(projData) + ";\n";
  fs.writeFileSync(OUT_DATA, jsOut, 'utf-8');
  console.log('Saved', OUT_DATA, Math.round(fs.statSync(OUT_DATA).size / 1024), 'KB');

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

  await browser.close();
  server.close();
  console.log('Done!');
}

main().catch((err) => { console.error(err); process.exit(1); });

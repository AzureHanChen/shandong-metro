// Run with Playwright and Chromium when the source geography changes.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'img/map-thumbs');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.CM_PLAYWRIGHT || 'playwright');

function drawMapThumbnail(id, theme) {
  const CM = window.CM, m = CM.MAPS[id];
  const G = m.geo, dec = CM.Geo.dec, Wc = m.cfg.W, Hc = m.cfg.H;
  const S = Math.min(640 / Wc, 400 / Hc), cv = document.createElement('canvas');
  cv.width = Math.round(Wc * S); cv.height = Math.round(Hc * S);
  const c = cv.getContext('2d'), dark = theme === 'dark';
  c.fillStyle = dark ? '#1b2533' : '#eef3f0'; c.fillRect(0, 0, cv.width, cv.height);
  c.setTransform(S, 0, 0, S, 0, 0);
  const poly = function (rows, col) {
    c.fillStyle = col; c.beginPath();
    for (const row of rows) { for (let k = 1; k < row.length; k++) { if (typeof row[k] !== 'string') continue; const p = CM.Geo.orient(dec(row[k], 1), row[k][0] === 'o'); c.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) c.lineTo(p[q], p[q + 1]); } }
    c.fill('nonzero');   // 环方向已统一（geo.js orient），重叠的水面、林地叠加而不抵消
  };
  const line = function (p) { c.beginPath(); c.moveTo(p[0], p[1]); for (let q = 2; q < p.length; q += 2) c.lineTo(p[q], p[q + 1]); c.stroke(); };
  poly(G.woods || [], dark ? '#22362f' : '#dbe9dc');
  poly(G.reserves || [], dark ? '#2a4238' : '#c9dfcc');
  poly(G.parks || [], dark ? '#264034' : '#cfe6cf');
  poly((G.water || []).filter(function (r) { return typeof r[1] !== 'number'; }), dark ? '#2b4f78' : '#a9cdeb');
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const r of G.water || []) if (typeof r[1] === 'number') { c.strokeStyle = dark ? '#2b4f78' : '#a9cdeb'; c.lineWidth = Math.max(r[1], 0.25); line(dec(r[2])); }
  for (const r of G.rail || []) { if (r[1] & 2) continue; c.strokeStyle = dark ? '#5b6676' : '#9aa3ae'; c.lineWidth = 0.18; line(dec(r[2])); }
  for (const cls of [3, 4]) for (const r of G.roads || []) {
    if (r[1] !== cls || (r[2] & 6)) continue;
    c.strokeStyle = dark ? (cls === 4 ? '#b8964a' : '#6f7b8c') : (cls === 4 ? '#f0b54a' : '#c4ccd6'); c.lineWidth = cls === 4 ? 0.45 : 0.3;
    line(dec(r[3]));
  }
  return cv.toDataURL('image/webp', 0.88);
}

const html = await readFile(path.join(root, 'index.html'), 'utf8');
const browser = await chromium.launch({ executablePath: process.env.CM_BROWSER });
try {
  const page = await browser.newPage();
  for (const [, file] of html.matchAll(/<script src="([^"]+)"/g)) {
    if (!/^js\/(?:util|config|geo(?:_\w+|-index)?|data_\w+|traits|maps)\.js$/.test(file)) continue;
    await page.addScriptTag({ content: await readFile(path.join(root, file), 'utf8') });
    if (file === 'js/maps.js') break;
  }
  const ids = await page.evaluate(() => window.CM.MAP_ORDER);
  const assets = [];
  for (const id of ids) {
    for (const theme of ['light', 'dark']) {
      const name = id + '-' + theme + '.webp';
      const url = await page.evaluate('(' + drawMapThumbnail + ')(' + JSON.stringify(id) + ',' + JSON.stringify(theme) + ')');
      if (!url.startsWith('data:image/webp;base64,')) throw Error('无法编码地图缩略图 ' + name);
      assets.push([name, Buffer.from(url.split(',')[1], 'base64')]);
    }
  }
  await mkdir(output, { recursive: true });
  await Promise.all(assets.map(([name, bytes]) => writeFile(path.join(output, name), bytes)));
  console.log('生成 ' + assets.length + ' 张地图缩略图，共 ' + assets.reduce((sum, [, bytes]) => sum + bytes.length, 0) + ' 字节');
} finally {
  await browser.close();
}

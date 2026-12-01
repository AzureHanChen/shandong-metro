// Use generated cities and in-memory snapshots only.
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const scope = { console, performance, atob, btoa, TextEncoder, TextDecoder, setTimeout, clearTimeout };
scope.window = scope;
vm.createContext(scope);
const html = await readFile(new URL('index.html', root), 'utf8');
for (const [, file] of html.matchAll(/<script src="([^"]+)"/g)) {
  vm.runInContext(await readFile(new URL(file, root), 'utf8'), scope, { filename: file });
  if (file === 'js/metro.js') break;
}

const { CM } = scope;
const startYear = 2000;
function generate(map) {
  assert.ok(CM.MAPS[map], 'Unknown test map ' + map);
  CM.useMap(map);
  const city = new CM.City();
  city.generate(20000101, startYear);
  return city;
}
function regionIndex(city, id) {
  const k = city.regions.findIndex(region => region.id === id);
  assert.ok(k >= 0, 'Missing region ' + id);
  return k;
}
function stationCell(city, k, wasLocked) {
  return city.region.findIndex((region, cell) => region === k && city.landFrac[cell] >= 0.5 &&
    (!wasLocked || wasLocked[cell]) && checkSite(city, cell, 'underground').ok);
}
function checkSite(city, cell, type) {
  return CM.Metro.checkSite(city, cell % city.W + 0.5, Math.floor(cell / city.W) + 0.5, type);
}
function openScheduledRegions(city, year) {
  for (const [k, region] of city.regions.entries()) {
    if (region.open === year) city.openRegion(k, year, 1);
  }
}

const jinan = generate('jn');
const early = jinan.lockState();
// Changqing University Town opens for development in 2005 and connects to the buildable area in 2021.
const schedules = [
  ['changqing_uni', 2005, 2021],
  ['tangye', 2010, 2010],
  ['suncun', 2014, 2014],
  ['qibuqu_core', 2019, 2019],
  ['airport_city', 2026, 2026],
];
for (const [id, opens, connects] of schedules) {
  const k = regionIndex(jinan, id);
  assert.equal(jinan.regions[k].open, opens, id + ' development schedule');
  assert.ok(early.info[k].n > 0, id + ' must have locked land at the start');
  assert.equal(early.info[k].year, connects, id + ' construction forecast');
  assert.equal(stationCell(jinan, k), -1, id + ' must reject stations before connection');
  jinan.unlockAll = true;
  assert.ok(stationCell(jinan, k) >= 0, id + ' must allow construction with unlock-all');
  jinan.unlockAll = false;
}

const lastYear = 2026;
for (let year = startYear + 1; year <= lastYear; year++) {
  jinan.applyReclaim(year);
  const before = jinan.lockState().mask;
  jinan.dirty.clear();
  openScheduledRegions(jinan, year);
  for (const [id, opens, connects] of schedules) {
    const k = regionIndex(jinan, id);
    if (year === opens) assert.deepEqual(Array.from(jinan.regionOpenDate[k]), [opens, 1]);
    if (opens <= year && year < connects) assert.equal(stationCell(jinan, k), -1, id + ' must wait for a connection');
    if (year !== connects) continue;
    const cell = stationCell(jinan, k, before);
    assert.ok(cell >= 0, id + ' must accept construction after connection');
    assert.ok(jinan.dirty.has(cell), id + ' must invalidate the painted lock overlay');
  }
}

// The buildability mask is recalculated from the saved region openings.
const saved = JSON.parse(JSON.stringify(jinan.serialize()));
const reopened = generate('jn');
reopened.lockState();
reopened.restore(saved, lastYear);
assert.deepEqual(reopened.lockState().mask, jinan.lockState().mask);
assert.deepEqual(reopened.regionOpen, jinan.regionOpen);
assert.deepEqual(Array.from(reopened.regionOpenDate, date => date && Array.from(date)), saved.regionOpenDate);
console.log('PASS Jinan opening forecasts, phased construction, unlock-all and save restoration');

const airportTransfers = [
  { map: 'qd', old: 'qd_liuting', next: 'qd_jiaodong', hub: 'jiaodong_air', scenic: 'laoshan_mt', year: 2021, month: 8, redevelopment: 2022, connected: 2022 },
  { map: 'yt', old: 'yt_laishan_air', next: 'yt_penglai_air', hub: 'penglai_air', scenic: 'tashan', year: 2015, month: 5, redevelopment: 2016, connected: 2022 },
];
for (const { map, old, next, hub, scenic, year, month, redevelopment, connected } of airportTransfers) {
  const city = generate(map);
  const oldAirport = CM.Fac.byId(old), newAirport = CM.Fac.byId(next);
  assert.ok(oldAirport && newAirport, map + ' must register both airports');
  const beforeTransfer = year + (month - 2) / 12, transfer = year + (month - 1) / 12;
  assert.equal(CM.Fac.active(oldAirport, beforeTransfer, city), true);
  assert.equal(CM.Fac.active(newAirport, beforeTransfer, city), false);
  assert.equal(CM.Fac.active(oldAirport, transfer, city), false);
  assert.equal(CM.Fac.active(newAirport, transfer, city), true);

  const oldRegion = regionIndex(city, 'airport'), hubRegion = regionIndex(city, hub);
  assert.equal(city.regions[oldRegion].open, redevelopment);
  assert.equal(stationCell(city, oldRegion), -1, old + ' must reject stations while operating');
  assert.equal(stationCell(city, hubRegion), -1, next + ' must wait for a connection');
  city.unlockAll = true;
  assert.equal(stationCell(city, regionIndex(city, scenic)), -1, scenic + ' remains protected in unlock-all');
  city.unlockAll = false;

  for (let y = startYear + 1; y <= connected; y++) {
    if (y === year + 1) city.closeAirport();
    city.applyReclaim(y);
    openScheduledRegions(city, y);
  }
  assert.deepEqual(Array.from(city.regionOpenDate[oldRegion]), [redevelopment, 1]);
  assert.ok(stationCell(city, oldRegion) >= 0, old + ' must allow stations after redevelopment');
  const cell = stationCell(city, hubRegion);
  assert.ok(cell >= 0, next + ' must accept an underground station after connecting to the city');
  assert.equal(checkSite(city, cell, 'surface').ok, false);
  assert.equal(checkSite(city, cell, 'elevated').ok, false);
  console.log('PASS ' + map + ' airport transfer, redevelopment and underground-only hub construction');
}

const edge = Object.create(CM.City.prototype);
Object.assign(edge, {
  W: 20, H: 9, N: 180,
  landFrac: new Float32Array(180).fill(1),
  regions: [{ open: 2030 }, { open: null }, { open: 2030, passOnly: true }],
  region: new Uint8Array(180),
  lockRegion(c) { return this.region[c]; },
  shoreOf() { return { lab: new Int32Array(this.N).fill(-1) }; },
});
const mask = new Uint8Array(edge.N);
mask.fill(1, 0, 7); // Seven land cells touching the map edge.
mask.fill(1, 10, 18); // Eight land cells stay locked.
edge.region[0] = 1;
edge.region[1] = 2;
edge.dropLockFragments(mask);
assert.deepEqual([...mask.slice(0, 7)], [1, 1, 0, 0, 0, 0, 0]);
assert.ok(mask.slice(10, 18).every(x => x === 1));
console.log('PASS small edge fragments open without unlocking permanent or pass-through cells');

const coast = Object.create(CM.City.prototype);
Object.assign(coast, {
  W: 32, H: 3, N: 96,
  landFrac: new Float32Array(96),
  regions: [{ open: 1980 }, { open: 1980, island: true }],
  region: new Uint8Array(96),
});
for (let y = 0; y < coast.H; y++) {
  coast.landFrac.fill(1, y * coast.W, y * coast.W + 4);
  coast.landFrac.fill(1, y * coast.W + 24, y * coast.W + 32);
  coast.region.fill(1, y * coast.W + 24, y * coast.W + 32);
}
const first = coast.lockMaskFor(Uint8Array.of(1, 1));
assert.equal(first[0], 0, 'The larger independent island must not lock the original mainland');
assert.equal(first[24], 0, 'The already open island remains independently buildable');
console.log('PASS independent island stays open without replacing the starting mainland');

// Compare the actual four-round opening with and without the early briefing.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const root = new URL('../', import.meta.url);
const scope = vm.createContext({
  console, performance, atob, btoa, TextEncoder, TextDecoder, setTimeout, clearTimeout,
  navigator: { hardwareConcurrency: 2 }, matchMedia: () => ({ matches: false }),
  localStorage: { getItem: () => null },
});
scope.window = scope;
const html = await readFile(new URL('index.html', root), 'utf8');
for (const [, file] of html.matchAll(/<script src="([^"]+)"/g)) {
  vm.runInContext(await readFile(new URL(file, root), 'utf8'), scope, { filename: file });
  if (file === 'js/save.js') break;
}

const { CM } = scope;
const options = { mode: 'challenge', seed: 20000101 };
function drain(job) {
  for (let step = job.next(); ; step = job.next()) {
    if (step.done) return step.value;
    assert.notEqual(step.value, CM.SIM_WAIT, 'The isolated model should compute without workers');
  }
}

CM.useMap('jn');
const baseline = drain(CM.Game.createGen(options));
let briefings = 0;
const staged = drain(CM.Game.createGen(options, false, game => {
  briefings++;
  assert.equal(game.model.cycles, 2);
  assert.equal(game.model.trafficReady(), false);
  assert.equal(game.history.length, 0);
  assert.equal(game.tasks.active.length, 0);
}));
assert.equal(briefings, 1);
assert.equal(staged.model.cycles, 4);
assert.ok(staged.model.trafficReady());
assert.deepEqual(staged.model.dailyWk, baseline.model.dailyWk);
assert.deepEqual(staged.model.dailyWe, baseline.model.dailyWe);
assert.deepEqual(staged.model.results, baseline.model.results);
assert.deepEqual(staged.tasks.serialize(), baseline.tasks.serialize());
assert.deepEqual(staged.history, baseline.history);
drain(staged.settleDay(true));
drain(baseline.settleDay(true));
assert.deepEqual(staged.clock, baseline.clock);
assert.deepEqual(staged.econ.serialize(), baseline.econ.serialize());
console.log('PASS Jinan briefing after two rounds, identical final traffic, initial tasks, history and first-day accounts');

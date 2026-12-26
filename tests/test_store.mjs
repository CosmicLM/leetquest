// Streak, review dates, daily plan and card dealing.   node tests/test_store.mjs
import assert from 'node:assert/strict';
const box = { 'leetquest-progress': JSON.stringify({ window: { done: true } }) };
globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
const s = await import('../src/store.js');
const { cards } = await import('../src/spot.js');

assert.ok(s.stageDone('window', 'learn'), 'a lesson cleared in the old version counts as watched');
assert.equal(s.nextStage('window'), 'build');
assert.equal(s.addDays('2026-12-31', 1), '2027-01-01');
assert.equal(s.addDays('2026-03-08', 1), '2026-03-09', 'clock change does not skip a day');

// 2026-12-20 and 2026-12-27 are Sundays
s.state.finished = ['2026-12-18', '2026-12-19', '2026-12-21'];
assert.equal(s.streak('2026-12-21'), 3, 'a rest Sunday does not break the streak');
assert.equal(s.streak('2026-12-22'), 3, 'today is not over yet');
assert.equal(s.streak('2026-12-23'), 0, 'a missed Tuesday does');
s.state.restSunday = false;
assert.equal(s.streak('2026-12-21'), 1, 'without rest days Sunday counts as missed');
s.state.restSunday = true;

s.reset();
s.finishStage('window', 'learn', {}, '2026-12-01');
assert.equal(s.state.review.window, undefined, 'watching alone gives nothing to review');
assert.equal(s.finishStage('window', 'build', {}, '2026-12-01'), 20);
assert.equal(s.state.review.window.due, '2026-12-02');
s.finishStage('window', 'fill', {}, '2026-12-01');
assert.equal(s.state.review.window.due, '2026-12-02', 'practising early does not push the review away');
s.finishStage('window', 'fill', {}, '2026-12-02');
assert.equal(s.state.review.window.due, '2026-12-05');
s.finishStage('window', 'fill', {}, '2026-12-05');
assert.equal(s.state.review.window.due, '2026-12-12');
assert.equal(s.finishStage('window', 'write', { helped: true }, '2026-12-12'), 25);
assert.equal(s.state.review.window.due, '2026-12-13', 'a hint brings it back tomorrow');

assert.deepEqual(s.daily('2026-12-13').items.map((i) => i.stage), ['basics', 'write', 'learn'], 'start with the basics, no pattern game yet');
s.finishBasics(); s.finishStage('dfs', 'learn', {}, '2026-12-01'); s.finishStage('bfs', 'learn', {}, '2026-12-01');
s.state.daily = null;
let plan = s.daily('2026-12-13');
assert.deepEqual(plan.items.map((i) => [i.id, i.stage]), [['window', 'write'], ['dfs', 'build'], [undefined, 'spot']]);
assert.equal(s.daily('2026-12-13'), plan, 'the plan stays the same all day');
assert.equal(s.finishDaily(0, '2026-12-13'), false); s.finishDaily(1, '2026-12-13');
assert.equal(s.finishDaily(2, '2026-12-13'), true);
s.finishDaily(2, '2026-12-13');
assert.deepEqual(s.state.finished, ['2026-12-13'], 'a day counts once');

// New problems and real LeetCode problems.
s.reset(); s.finishBasics();
assert.equal(s.nextLeet(), null, 'nothing real before a pattern can be written');
for (const stage of ['learn', 'build', 'fill', 'write']) s.finishStage('window', stage, {}, '2026-12-01');
assert.equal(s.freshProblem('window'), 'window~1');
s.finishStage('window~1', 'write', {}, '2026-12-02');
assert.equal(s.state.review.window.due, '2026-12-05', 'a new problem counts as the review');
assert.equal(s.freshProblem('window'), 'window~2');
s.finishStage('window~2', 'write', {}, '2026-12-05'); s.finishStage('window~3', 'write', {}, '2026-12-12');
assert.equal(s.freshProblem('window'), 'window~1', 'when all are solved, start again');
s.finishStage('dfs~1', 'build', {}, '2026-12-12'); assert.equal(s.stageDone('dfs', 'build'), false, 'a new problem does not tick the pattern\'s own stage');
const [first, second] = [s.nextLeet(null, '2026-12-12'), () => s.nextLeet(null, '2026-12-13')]; assert.equal(first.n, 643);
s.recordLeet(first, 'stuck', '2026-12-12'); assert.equal(s.state.review.window.due, '2026-12-13'); assert.equal(second().n, 3);
s.recordLeet(second(), 'alone', '2026-12-13'); assert.equal(s.nextLeet(null, '2026-12-14'), null); assert.equal(s.nextLeet(null, '2026-12-15').n, 643, 'the one you got stuck on returns');
s.recordLeet(first, 'help', '2026-12-15'); assert.equal(s.state.review.window.due, '2026-12-18');
assert.equal(s.nextLeet('dfs', '2027-01-01'), null);

// Practice mode.
s.reset(); assert.equal(s.state.mode, null); s.setMode('practice');
let mix = s.daily('2026-12-01'); assert.equal(mix.items.length, 3); assert.equal(new Set(mix.items.map((i) => i.id)).size, 3); assert.ok(mix.items.every((i) => i.stage === 'practice'));
assert.equal(s.finishPractice('dfs~1', { helped: true }, '2026-12-01'), 25); assert.equal(s.countDone('dfs'), 0, 'with a hint the pattern is not known yet'); assert.equal(s.state.review.dfs.due, '2026-12-02');
assert.equal(s.finishPractice('trie', {}, '2026-12-01'), 50); assert.equal(s.countDone('trie'), 4); assert.equal(s.state.review.trie.due, '2026-12-04');
mix = s.daily('2026-12-02'); assert.equal(mix.items[0].id, 'dfs'); assert.ok(mix.items[0].review && mix.items[0].key !== 'dfs~1', 'the review is another problem'); assert.ok(!mix.items.slice(1).some((i) => ['dfs', 'trie'].includes(i.id)), 'patterns not practised yet come first');
const own = s.openPractice(); assert.equal(s.openPractice(), own, 'stays until solved'); s.finishPractice(own, {}, '2026-12-02'); assert.equal(s.state.place.practice, undefined);
s.setMode('learn'); assert.notEqual(s.daily('2026-12-02').items[0].stage, 'practice'); s.setMode('practice'); mix = s.daily('2026-12-02'); mix.items.forEach((_, i) => s.finishDaily(i, '2026-12-02')); assert.deepEqual(s.state.finished, ['2026-12-02']);
s.setMode('learn'); assert.equal(s.daily('2026-12-02'), mix, 'a finished day stays finished after a switch');
s.setMode('practice'); const met = new Set(); for (let n = 0; n < 400; n++) { const k = s.pickPractice(1)[0]; met.add(k); s.finishPractice(k, {}, '2026-12-03'); } assert.equal(met.size, 79, 'every problem comes up'); s.reset();

for (let n = 0; n < 500; n++) {
  const hand = s.dealCards(cards, 8);
  assert.equal(hand.length, 8); assert.equal(new Set(hand).size, 8);
  hand.forEach((c, i) => i && assert.notEqual(c.id, hand[i - 1].id));
}
for (let n = 0; n < 40; n++) { s.recordSpot('trie', false); s.recordSpot('bits', true); }
let trie = 0, bits = 0;
for (let n = 0; n < 4000; n++) for (const c of s.dealCards(cards, 6)) { if (c.id === 'trie') trie++; if (c.id === 'bits') bits++; }
assert.ok(trie > bits * 2.5, `missed patterns come back more often (${trie} against ${bits})`);
// Every clip sentence has a simple version, and every "Start here" card is right.
const { readFileSync } = await import('node:fs');
const { simple } = await import('../src/simple.js'); const { sceneById } = await import('../src/content.js');
const captions = JSON.parse(readFileSync(new URL('../public/media/captions.json', import.meta.url)));
for (const [id, scene] of Object.entries(sceneById)) for (let n = 1; n <= 4; n++) assert.equal(simple[id][n - 1].length, captions[`${scene}Step${n}`].length, `${id} clip ${n}`);
console.log('Store and text checks pass.');

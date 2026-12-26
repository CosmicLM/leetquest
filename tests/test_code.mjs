// Save codes: node tests/test_code.mjs
import assert from 'node:assert/strict';
globalThis.localStorage = { data: {}, getItem(k) { return this.data[k] ?? null; }, setItem(k, v) { this.data[k] = v; } };
const { makeCode, readCode } = await import('../src/code.js'); const s = await import('../src/store.js'); const { lessons } = await import('../src/content.js');
const ids = lessons.map((l) => l.id), any = (n) => Math.floor(Math.random() * n), SIGNS = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const all = (n) => Object.fromEntries(ids.map((id) => [id, n]));

// This code was handed out in version 1.2 and must mean the same forever.
const fixed = { levels: { ...all(0), 'two-pointers': 4, 'hash-map': 3, window: 1, bits: 2 }, streak: 12, xp: 230 };
assert.equal(makeCode(fixed), 'RWWQ-49KA-JTN5'); assert.deepEqual(readCode('RWWQ-49KA-JTN5'), fixed);

const seen = new Set(); let slips = 0;
for (let n = 0; n < 4000; n++) {
  const levels = Object.fromEntries(ids.map((id) => [id, any(5)])), streak = any(31), code = makeCode({ levels, streak, xp: any(40000) }), back = readCode(code);
  assert.match(code, /^[0-9A-HJ-NP-Z]{4}-[0-9A-HJ-NP-Z]{4}-[0-9A-HJ-NP-Z]{4}$/); assert.deepEqual(back.levels, levels); assert.equal(back.streak, streak); assert.equal(makeCode(back), code, 'a loaded code gives the same code again');
  seen.add(code);
  if (n > 150) continue;
  const c = code.replace(/-/g, '');
  for (let i = 0; i < 12; i++) {
    for (const x of SIGNS) if (x !== c[i]) { slips++; assert.ok(readCode(c.slice(0, i) + x + c.slice(i + 1)).problem, 'one wrong sign is always noticed'); }
    if (i < 11 && c[i] !== c[i + 1]) { slips++; assert.ok(readCode(c.slice(0, i) + c[i + 1] + c[i] + c.slice(i + 2)).problem, 'two swapped signs are always noticed'); }
  }
}
assert.ok(seen.size > 3990);
for (const [n, days, xp] of [[0, 0, 0], [4, 9999, 9e9], [4, 365, 0]]) assert.deepEqual(readCode(makeCode({ levels: all(n), streak: days, xp })).levels, all(n), 'smallest and biggest fit');
assert.equal(readCode(makeCode({ levels: all(0), streak: 34, xp: 0 })).streak, 30); assert.ok(readCode('').problem && readCode('ABC').problem && readCode('0000-0000-0000').problem && readCode('ÄÖÜ!').problem);
const sample = makeCode(fixed); assert.deepEqual(readCode(` ${sample.toLowerCase().replace(/-/g, ' ').replace(/0/g, 'o').replace(/1/g, 'i')} `), fixed, 'small letters, spaces, o and i are fine');

// Moving to a new phone.
const today = '2026-12-23'; // a Wednesday
s.finishBasics(); for (const stage of s.STAGES) s.finishStage('window', stage, {}, '2026-12-10'); s.finishStage('dfs', 'fill', {}, '2026-12-10'); s.finishStage('bfs', 'learn', {}, today); s.finishStage('heap', 'learn'); s.finishStage('heap', 'build');
s.state.finished = ['2026-12-18', '2026-12-19', '2026-12-21', '2026-12-22', '2026-12-23']; assert.equal(s.streak(today), 5);
const code = s.saveCode(today), old = structuredClone(s.state); s.reset();
assert.equal(s.useCode(readCode(code), today), true);
assert.equal(s.countDone('window'), 4); assert.equal(s.countDone('dfs'), 3, 'steps skipped on the way count as done'); assert.equal(s.countDone('bfs'), 1); assert.equal(s.countDone('trie'), 0);
assert.equal(s.streak(today), 5, 'the streak skips the rest Sunday'); assert.ok(s.state.basics && s.state.py.len); assert.ok(s.state.xp <= old.xp + 30 && s.state.xp >= old.xp - 50);
assert.deepEqual(Object.values(s.state.review).map((r) => r.due).sort(), ['2026-12-24', '2026-12-24', '2026-12-25'], 'two reviews a day');
assert.ok(s.state.finished.every((d) => d < today)); assert.equal(s.daily(today).items.some((i) => i.stage === 'basics'), false);
assert.equal(s.saveCode(today), code, 'the new phone shows the same code'); assert.equal(s.useCode(readCode(code), today), false, 'twice changes nothing');
// A weaker code never takes anything away.
const before = structuredClone(s.state); s.useCode(readCode(makeCode({ levels: { trie: 1 }, streak: 0, xp: 0 })), today);
assert.equal(s.countDone('window'), 4); assert.equal(s.countDone('trie'), 1); assert.equal(s.state.xp, before.xp); assert.equal(s.streak(today), 5); assert.deepEqual(s.state.review, before.review);
console.log(`Save codes pass: ${seen.size} saves, ${slips} typing mistakes all noticed.`);

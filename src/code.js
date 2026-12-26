// Save codes: 12 letters and digits that hold your progress. There is no server; the code itself is the save.
// It holds, for each pattern, the furthest stage reached (5 choices, 20 patterns), the streak and the extra XP.
// Never reorder or change these lists: old codes would then mean something else. For a new format, use another MARK.
const SIGNS = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I and no O: they look like 1 and 0
const ORDER = ['two-pointers', 'hash-map', 'window', 'binary-search', 'constraints', 'prefix-sum', 'fast-slow', 'reverse-list', 'monotonic-stack', 'intervals', 'greedy', 'dfs', 'bfs', 'heap', 'dp', 'backtracking', 'trie', 'union-find', 'topological', 'bits'];
const DAYS = [...Array(31).keys(), 35, 40, 45, 50, 60, 75, 100, 150, 200, 300, 365];
const EXTRA = [0, 50, 150, 300, 500, 800, 1200, 1800, 2600, 3700, 5200, 7200, 10000, 14000, 20000, 30000];
const EARNED = [0, 10, 30, 60, 110]; // XP for reaching each stage
// A right code leaves MARK when divided by 37. One wrong sign, or two neighbours swapped, always leaves something else.
const CHECK = 37n, MARK = 1n, BASE = BigInt(SIGNS.length), ROOM = (BASE ** 12n - 1n) / CHECK;
const MIX = 39916921143404183n, UNMIX = 56927845440634259n, SHIFT = 271828182845904n; // makes neighbouring saves look different
const under = (list, n) => list.findLastIndex((x) => x <= Math.max(0, n));
const base = (levels) => levels.reduce((sum, n) => sum + EARNED[n], 20);

/** levels: { pattern: 0 to 4 }. Streaks over 30 days and extra XP are rounded down to the nearest step. */
export function makeCode({ levels, streak, xp }) {
  const list = ORDER.map((id) => levels[id] || 0);
  let n = BigInt(under(DAYS, streak) * EXTRA.length + under(EXTRA, xp - base(list)));
  for (const x of list) n = n * 5n + BigInt(x);
  n = ((n * MIX + SHIFT) % ROOM) * CHECK + MARK;
  let out = '';
  for (let i = 0; i < 12; i++) { out = SIGNS[Number(n % BASE)] + out; n /= BASE; }
  return out.replace(/(.{4})(?=.)/g, '$1-');
}

/** Gives back what the code holds, or { problem } when it cannot be right. */
export function readCode(text) {
  const signs = text.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/I/g, '1').replace(/O/g, '0');
  if (signs.length !== 12) return { problem: `A code has 12 letters and digits. This has ${signs.length}.` };
  let n = 0n;
  for (const s of signs) n = n * BASE + BigInt(SIGNS.indexOf(s));
  const wrong = { problem: 'One of the signs is wrong. Compare it with the code again.' };
  if (n % CHECK !== MARK) return wrong;
  n = ((((n - MARK) / CHECK - SHIFT) % ROOM + ROOM) * UNMIX) % ROOM;
  const levels = {}, list = [];
  for (const id of [...ORDER].reverse()) { levels[id] = Number(n % 5n); list.push(levels[id]); n /= 5n; }
  if (n >= BigInt(DAYS.length * EXTRA.length)) return wrong;
  return { levels, streak: DAYS[Math.floor(Number(n) / EXTRA.length)], xp: base(list) + EXTRA[Number(n) % EXTRA.length] };
}

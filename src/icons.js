// One small picture per pattern, all on a 48 x 48 grid.
const dot = (x, y, r = 4, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" opacity="${o}"/>`;
const box = (x, y, w, h, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="currentColor" opacity="${o}"/>`;
const line = (d, o = 1) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const art = {
  constraints: line('M8 34a16 16 0 0 1 32 0', 0.35) + line('M24 34 33 21') + dot(24, 34, 3.5),
  window: [6, 15, 24, 33].map((x, i) => box(x, 19, 8, 10, i && i < 3 ? 1 : 0.35)).join('') + line('M12 12h23v24H12z'),
  'two-pointers': [6, 15, 24, 33].map((x, i) => box(x, 12, 8, 10, i % 3 ? 0.35 : 1)).join('') + line('M10 34h10m-4-4 4 4-4 4M38 34H28m4-4-4 4 4 4'),
  'binary-search': box(5, 18, 18, 12, 0.3) + box(26, 18, 17, 12) + line('M24.5 9v30'),
  'hash-map': [9, 20, 31].map((y, i) => box(7, y, 11, 8, 0.45) + box(22, y, 19, 8, i === 1 ? 1 : 0.45)).join(''),
  'prefix-sum': [[7, 8], [16, 14], [25, 21], [34, 30]].map(([x, h], i) => box(x, 40 - h, 7, h, 0.35 + i * 0.21)).join(''),
  bfs: dot(24, 24, 5) + '<circle cx="24" cy="24" r="11" fill="none" stroke="currentColor" stroke-width="3" opacity=".6"/><circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="3" opacity=".3"/>',
  dfs: line('M24 9 14 22l8 13', 1) + line('M24 9l11 13', 0.35) + dot(24, 9) + dot(14, 22) + dot(22, 36) + dot(35, 22, 4, 0.4),
  heap: line('M24 11 12 25M24 11l12 14M12 25 7 37M12 25l6 12', 0.4) + dot(24, 11, 6) + dot(12, 25) + dot(36, 25) + dot(7, 37, 3.5) + dot(18, 37, 3.5),
  'monotonic-stack': [[8, 32, 32], [12, 24, 24], [16, 16, 16]].map(([x, y, w], i) => box(x, y, w, 6, 0.4 + i * 0.3)).join('') + line('M24 11V5m-3 3 3-3 3 3'),
  intervals: box(6, 10, 18, 7, 0.45) + box(18, 20, 18, 7, 0.45) + box(6, 32, 30, 7),
  backtracking: line('M10 24h10l8-12h10') + line('M20 24l8 12h10', 0.4) + dot(10, 24) + dot(38, 12) + line('M34 32l8 8m0-8-8 8', 0.7),
  dp: line('M6 39h9v-8h9v-8h9v-8h9') + dot(37, 8, 3.5),
  'fast-slow': '<circle cx="24" cy="24" r="15" fill="none" stroke="currentColor" stroke-width="3" opacity=".35"/>' + dot(24, 9, 5) + dot(37, 31, 5),
  'reverse-list': dot(8, 24) + dot(24, 24) + dot(40, 24) + line('M19 24h-5m3-3-3 3 3 3M35 24h-5m3-3-3 3 3 3') ,
  greedy: box(6, 11, 12, 7) + box(20, 20, 10, 7) + box(32, 29, 10, 7) + box(8, 29, 20, 7, 0.3),
  topological: line('M12 24 24 13M12 24l12 11M24 13l12 11M24 35l12-11', 0.5) + dot(11, 24, 5) + dot(24, 12) + dot(24, 36) + dot(37, 24),
  'union-find': dot(13, 14) + dot(9, 32) + dot(20, 27) + line('M13 14 9 32M13 14l7 13', 0.5) + dot(35, 14) + dot(37, 32) + line('M35 14l2 18', 0.5) + line('M18 14h12', 1),
  trie: line('M24 8v12M24 20 13 34M24 20l11 14', 0.5) + dot(24, 8) + dot(24, 20) + dot(13, 35, 5) + dot(35, 35, 5),
  bits: '<rect x="6" y="11" width="16" height="10" rx="5" fill="currentColor"/><rect x="26" y="11" width="16" height="10" rx="5" fill="currentColor" opacity=".35"/><rect x="6" y="27" width="16" height="10" rx="5" fill="currentColor" opacity=".35"/><rect x="26" y="27" width="16" height="10" rx="5" fill="currentColor"/>',
};
export const icon = (id) => `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${art[id]}</svg>`;

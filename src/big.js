// Practice mode: one big input per problem where a slow plan is tempting. [what it is, the inputs as Python, how many calls]
// The model solution runs on the same input first. Code that needs more than 15 times as long is too slow.
// No entry: the simple way is already fast, or the answer itself is huge.
const N = 20000, UP = `list(range(${N}))`, DOWN = `list(range(${N}, 0, -1))`, MIX = `[i * 7919 % 20011 for i in range(${N})]`;
const FAR = 'list(range(200000))', WEB = 'layers(60, 60)', JOBS = 'layers(400, 10)', PAIRS = '[[i // 2, i] for i in range(1, 8000)]';
const APART = `[[i * 7919 % 20011 * 10, i * 7919 % 20011 * 10 + 5] for i in range(${N})]`;
const numbers = '20,000 numbers', places = '3,600 places', jobs = '4,000 tasks', people = '8,000 people', times = '20,000 meetings';
export const big = {
  'two-pointers': [numbers, [`list(range(0, ${2 * N}, 2))`, '39997']],
  'two-pointers~2': [numbers, [UP]],
  'two-pointers~3': ['20,000 walls', [MIX]],
  'hash-map': [numbers, [`list(range(0, ${2 * N}, 2))`, '39997']],
  'hash-map~1': [numbers, [UP]],
  window: ['a word of 20,000 letters', [`'ab' * ${N / 2}`]],
  'window~1': [numbers, [MIX, `${N / 2}`]],
  'window~2': ['a very long text', ["''.join(chr(1000 + i % 5000) for i in range(20000))"]],
  'window~3': [numbers, [`[1] * ${N}`, `${N / 2}`]],
  'binary-search': ['200,000 numbers and 500 searches', [FAR, '199990'], 500],
  'binary-search~1': ['200,000 numbers and 500 searches', [FAR, '199990'], 500],
  'binary-search~2': ['100 trillion tiles', ['10 ** 14']],
  'binary-search~3': ['200,000 numbers and 500 searches', ['list(range(10, 200000)) + list(range(10))'], 500],
  'constraints~1': ['20,000 things', [`${N}`]],
  'prefix-sum': [numbers, [`[i % 7 - 3 for i in range(${N})]`, '5']],
  'prefix-sum~1': [numbers, [MIX]],
  'prefix-sum~3': [numbers, [`[1] * ${N}`]],
  bfs: [places, [WEB, "'0-0'", "'59-59'"]],
  'bfs~2': [places, [WEB, "'0-0'", "['59-59', '59-58']"]],
  'bfs~3': [places, [WEB, "'0-0'", '100']],
  dfs: [places, [WEB, "'0-0'"]],
  'dfs~2': [places, ["{**layers(60, 60), 'end': []}", "'0-0'", "'end'"]],
  heap: [numbers, [MIX, `${N / 2}`]],
  'heap~1': [numbers, [MIX, `${N / 2}`]],
  'heap~2': ['40,000 ropes', ['[i * 7919 % 40009 + 1 for i in range(40000)]']],
  'monotonic-stack': ['20,000 days', [DOWN]],
  'monotonic-stack~2': [numbers, [DOWN]],
  'monotonic-stack~3': ['20,000 houses', [DOWN]],
  intervals: ['20,000 ranges', [APART]],
  'intervals~1': [times, [APART]],
  'intervals~2': [times, [APART]],
  'intervals~3': ['6,000 long ranges', ['[[i * 7, i * 7 + 20000] for i in range(6000)]']],
  greedy: [times, [APART]],
  'greedy~1': ['20,000 children', [UP, UP]],
  'greedy~2': ['20,000 places', [`[${N}] * ${N}`]],
  dp: ['90 stairs', ['90']],
  'dp~1': ['200 stairs', ['[i * 37 % 101 for i in range(200)]']],
  'dp~2': ['200 houses', ['[i * 37 % 101 for i in range(200)]']],
  'dp~3': ['an amount of 400', ['[7, 8, 9, 11]', '400']],
  'fast-slow': ['20,000 dots', [`chain(range(${N}))`]],
  'fast-slow~3': ['20,000 dots', [`circle(range(${N}), ${N / 2})`]],
  topological: [jobs, [JOBS]],
  'topological~1': [jobs, [JOBS]],
  'topological~2': [jobs, [JOBS]],
  'topological~3': [jobs, [JOBS]],
  'union-find': [people, ['8000', PAIRS]],
  'union-find~1': [people, ['8000', PAIRS, '7998', '7999']],
  'union-find~2': [people, ['8000', PAIRS]],
  'union-find~3': [people, ['8000', PAIRS]],
  bits: [numbers + ' and one more', [`list(range(${N})) * 2 + [77777]`]],
  'bits~3': [numbers, [`[i for i in range(${N + 1}) if i != ${N - 5}]`]],
};

// Some task texts name the trick. In practice mode they say only what is wanted.
export const blind = {
  trie: 'Is target one of these words? The start of a longer word does not count.',
  heap: 'Find the k-th largest number.',
  'prefix-sum~2': 'Add up the numbers from place a to place b. Both ends count.',
  'two-pointers~2': 'The list is sorted. Give back every number just once.',
};

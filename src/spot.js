// Find-the-pattern cards. The words inside «...» are the clue that gives the pattern away;
// they light up after you answer. All prompts are written for this app.
// [pattern, prompt, why, patterns people mix it up with]
const RAW = [
  ['constraints', 'A solution compares every pair of items. There are «up to 1,000,000 items» and «1 second» to finish. What do you check first?', 'A million squared is a trillion steps. The limits rule the idea out before you write any code.', ['two-pointers', 'dp', 'heap']],
  ['constraints', 'You have a plan that tries every subset. The task says «n is at most 18». Is that plan fine?', '2 to the power 18 is about 262,000. Reading the limit tells you the slow idea is fast enough.', ['backtracking', 'greedy', 'bits']],

  ['window', 'Find the «longest part of a word with no repeated letter».', 'One unbroken stretch that must stay valid: grow on the right, shrink on the left.', ['hash-map', 'dp', 'two-pointers']],
  ['window', 'All numbers are positive. Find the «shortest unbroken run» whose sum is «at least 50».', 'Growing only adds and shrinking only removes, so the two edges never move back.', ['prefix-sum', 'binary-search', 'greedy']],
  ['window', 'What is the best average over any «7 days in a row»?', 'A stretch of fixed length slides along: add the new day, drop the old one.', ['prefix-sum', 'heap', 'dp']],

  ['two-pointers', 'A «sorted» list of prices: is there a «pair that costs exactly 100»?', 'Sorted, and looking for a pair: start at both ends and move the side that cannot work.', ['hash-map', 'binary-search', 'window']],
  ['two-pointers', 'Does this word read the same «from both ends»?', 'Compare the two ends and walk inward.', ['reverse-list', 'window', 'monotonic-stack']],
  ['two-pointers', 'Remove repeats from a «sorted» list «without using a second list».', 'One pointer reads, the other marks where to write.', ['hash-map', 'fast-slow', 'window']],

  ['binary-search', 'A «sorted» list has a billion numbers. Find «where 42 belongs».', 'Sorted: each look throws away half.', ['two-pointers', 'hash-map', 'heap']],
  ['binary-search', 'What is the «smallest truck size» that still delivers everything in 5 days? «A bigger truck always works too».', 'The answer switches from no to yes once, so search the answer itself.', ['greedy', 'dp', 'heap']],
  ['binary-search', 'Versions 1 to n: at some point one broke, and «every later one is broken too». Find the first bad one with few tests.', 'Good, good, bad, bad: one switch point, so halve.', ['fast-slow', 'greedy', 'prefix-sum']],

  ['hash-map', 'An «unsorted» list: do any two numbers «add up to 10»?', 'For each number, ask a table whether its partner was already seen.', ['two-pointers', 'binary-search', 'window']],
  ['hash-map', 'Which is the «first letter that appears only once»?', 'Count every letter in a table, then look again.', ['window', 'bits', 'monotonic-stack']],
  ['hash-map', 'Group words that use the «same letters» in a different order.', 'Give each word a key, such as its sorted letters, and group by key.', ['trie', 'union-find', 'backtracking']],

  ['prefix-sum', '«Thousands of questions» like: what is the «sum from day 12 to day 90»?', 'Store running totals once. Each range is then one subtraction.', ['window', 'dp', 'binary-search']],
  ['prefix-sum', 'Numbers «can be negative». How many unbroken runs «add up to exactly 8»?', 'Negatives break a sliding window. Look for an earlier running total that is 8 less.', ['window', 'two-pointers', 'dp']],
  ['prefix-sum', 'Find a position where the «sum on the left equals the sum on the right».', 'With running totals, both sides are known at every position.', ['two-pointers', 'binary-search', 'greedy']],

  ['bfs', 'What is the «fewest moves» for a knight to reach a square?', 'Fewest moves where each move costs the same: explore in waves.', ['dfs', 'dp', 'greedy']],
  ['bfs', 'Rot spreads to touching oranges «every minute». «How many minutes» until all are rotten?', 'It spreads in waves from many starts at once: one layer per minute.', ['dfs', 'union-find', 'heap']],
  ['bfs', 'Print a tree «level by level».', 'A queue gives you one whole level before the next.', ['dfs', 'heap', 'topological']],

  ['dfs', '«Count the islands» on a map of land and water.', 'Start on land, walk everything connected, and count the starts.', ['dp', 'backtracking', 'prefix-sum']],
  ['dfs', 'How «deep» is this tree?', 'Follow each branch to the bottom, then compare on the way back.', ['fast-slow', 'heap', 'trie']],
  ['dfs', 'Click a pixel and «fill the whole connected area» with a new colour.', 'Go to each neighbour of the same colour until none is left.', ['window', 'greedy', 'dp']],

  ['heap', 'Numbers «keep arriving». At any moment, show the «10 largest».', 'Hold just 10. A small heap always knows which one to throw out.', ['monotonic-stack', 'binary-search', 'window']],
  ['heap', 'Join «50 sorted lists» into one.', 'Again and again you need the smallest of 50 front items.', ['two-pointers', 'intervals', 'topological']],
  ['heap', 'Always run the «most urgent job next», while new jobs keep coming.', 'Repeatedly taking the top item from a changing group is what a heap does.', ['greedy', 'bfs', 'topological']],

  ['monotonic-stack', 'For each day, how long «until a warmer day»?', 'The next bigger value answers all the smaller ones still waiting.', ['window', 'heap', 'dp']],
  ['monotonic-stack', 'For each building, find the «next taller building to its right».', 'Keep the ones without an answer on a pile. A taller one clears them.', ['two-pointers', 'prefix-sum', 'greedy']],
  ['monotonic-stack', 'What is the biggest rectangle inside a bar chart? Each bar stretches «until a shorter bar».', 'The next smaller bar on each side sets how wide it can go.', ['dp', 'window', 'intervals']],

  ['intervals', 'Bookings run «from one time to another». «Join the ones that overlap».', 'Sort by start, then compare each one with the last joined range.', ['union-find', 'greedy', 'heap']],
  ['intervals', 'Add a new «time slot» to a calendar and «merge what it touches».', 'Ranges with a start and an end: keep, merge or pass.', ['binary-search', 'window', 'union-find']],
  ['intervals', 'Two people share their busy «time ranges». When are «both free»?', 'Put all the ranges in order, join them, and read the gaps.', ['two-pointers', 'prefix-sum', 'union-find']],

  ['backtracking', 'Print «every way» to arrange the letters of a word.', 'Every way means trying each choice, going deeper, and undoing it.', ['dp', 'trie', 'greedy']],
  ['backtracking', 'Place 8 queens so that none attack each other. «Show all the boards».', 'Place one, continue, and take it back when you get stuck.', ['bfs', 'greedy', 'dp']],
  ['backtracking', 'Solve a sudoku: «try a digit, and go back» if it fails.', 'Choose, explore, undo.', ['dfs', 'hash-map', 'greedy']],

  ['dp', 'Coins of 1, 3 and 4. What is the «fewest coins» for 6? Taking the biggest first gives 3 coins, but «2 is possible».', 'Greedy fails here. Build each amount from smaller amounts.', ['greedy', 'backtracking', 'heap']],
  ['dp', '«How many ways» are there to walk from one corner of a grid to the other, moving right or down?', 'Each square adds the ways from the squares before it.', ['bfs', 'backtracking', 'prefix-sum']],
  ['dp', 'Rob houses for the most money, but «never two neighbours».', 'At each house keep the better of two earlier answers: skip it or take it.', ['greedy', 'window', 'two-pointers']],

  ['fast-slow', 'Does this «linked list» ever end, or does it «run in a circle»? Use almost no memory.', 'One pointer moves twice as fast. In a circle it must catch the slow one.', ['reverse-list', 'hash-map', 'dfs']],
  ['fast-slow', 'Find the «middle of a linked list» in «one pass».', 'When fast reaches the end, slow is halfway.', ['two-pointers', 'binary-search', 'reverse-list']],

  ['reverse-list', '«Turn a linked list around» without making a new one.', 'Save the next node, flip the arrow, step forward.', ['fast-slow', 'monotonic-stack', 'two-pointers']],
  ['reverse-list', 'In a linked list, «flip only nodes 2 to 4».', 'The same three moves, on just one part of the list.', ['window', 'fast-slow', 'intervals']],

  ['greedy', 'One room, many meetings. «Fit in as many as possible».', 'Taking the one that ends first always leaves the most room, and you can prove it.', ['dp', 'intervals', 'heap']],
  ['greedy', 'Each number says how far you may jump. «Can you reach the end»? Only the «farthest spot so far» matters.', 'One value, the farthest reach, replaces trying every path.', ['bfs', 'dp', 'backtracking']],
  ['greedy', 'Give each child one cookie that is big enough. «Make as many happy as you can».', 'The smallest cookie that works for the least hungry child never wastes anything.', ['two-pointers', 'dp', 'binary-search']],

  ['topological', 'Some courses must come «before others». Give «an order that works».', 'Take what needs nothing, cross it off, and repeat.', ['greedy', 'dfs', 'heap']],
  ['topological', 'Files must be built «after the files they depend on». Is there a «valid build order»?', 'Dependencies are arrows. If a circle remains, no order exists.', ['union-find', 'bfs', 'dp']],

  ['union-find', 'Friendships arrive «one at a time». After each, «how many groups» are there?', 'Groups only ever join: find both bosses and connect them.', ['dfs', 'hash-map', 'intervals']],
  ['union-find', 'Cables are added one by one. Which is the «first cable that was not needed», because both sides were «already connected»?', 'If both ends already have the same boss, the cable closes a loop.', ['bfs', 'topological', 'greedy']],

  ['trie', 'Suggest words while someone types the «first few letters».', 'Words that start the same share the same path.', ['hash-map', 'binary-search', 'backtracking']],
  ['trie', 'Many words are stored. Does «any word start with» "pre"?', 'Walk three letters down the tree. If the path exists, yes.', ['window', 'hash-map', 'dfs']],

  ['bits', 'Every number appears «twice, except one». Find it with «no extra memory».', 'XOR makes equal pairs cancel out.', ['hash-map', 'two-pointers', 'prefix-sum']],
  ['bits', 'Is this number a «power of two»? Do it without a loop.', 'A power of two has exactly one bit switched on.', ['binary-search', 'dp', 'constraints']],
];
export const cards = RAW.map(([id, prompt, why, rivals], n) => ({ n, id, prompt, why, rivals }));

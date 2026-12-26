import { more } from './more.js';

// One small coding problem per lesson. The same solution drives all three stages:
//   Build: each block shows its plain words and its code
//   Fill:  the parts inside «...» are typed
//   Write: empty editor
// Line format:  code ## plain words      a line starting with "+" joins the block above it
// trap: a tempting wrong block, and the start of the line it wrongly replaces.
const P = (id, fn, args, ask, source, trap, tests, view = {}) => {
  const n = args.split(',').length;
  return { id, fn, args, ask, view, tests: tests.map((t) => ({ args: t.slice(0, n), want: t[n], check: t[n + 1] })), ...parse(source, trap) };
};

function parseBlocks(source) {
  const blocks = [];
  for (const raw of source.trim().split('\n')) {
    const joined = raw.startsWith('+');
    const [code, words] = (joined ? raw.slice(1) : raw).split(' ## ');
    const line = { indent: code.match(/^ */)[0].length / 4, code: code.trim() };
    if (joined) blocks.at(-1).lines.push(line);
    else blocks.push({ id: blocks.length, words: words.trim(), indent: line.indent, lines: [line] });
  }
  return blocks;
}
function parse(source, trap) {
  const blocks = parseBlocks(source);
  const [bad] = parseBlocks(trap[0]);
  bad.lines.forEach((l, i) => { l.indent = i ? 1 : 0; });
  return { blocks, trap: { ...bad, id: 'trap', replaces: trap[1] } };
}

export const plain = (code) => code.replace(/[«»]/g, '');

// Turn placed blocks ({block, indent}) into Python under the fixed def line.
export function toPython(problem, placed) {
  const body = placed.flatMap(({ block, indent }) => block.lines.map((l) => '    '.repeat(1 + indent + l.indent - block.indent) + plain(l.code)));
  return [`def ${problem.fn}(${problem.args}):`, ...(body.length ? body : ['    pass'])].join('\n') + '\n';
}
export const solution = (problem) => toPython(problem, problem.blocks.map((block) => ({ block, indent: block.indent })));

export const problems = [
  P('constraints', 'checks_needed', 'n', 'Halve n again and again until nothing is left. How many checks does it take?', `
checks = 0 ## start counting at zero
while «n > 0»: ## while something is left
    n = «n // 2» ## throw away half
    checks «+= 1» ## count one check
return checks ## give back the count`,
  ['n = n - 1 ## throw away just one', 'n = '],
  [['8', '4'], ['1', '1'], ['0', '0'], ['1000000000', '30']], { bar: 'n' }),

  P('window', 'longest', 's', 'Find the length of the longest stretch that uses at most 2 different letters.', `
count = {} ## an empty tally of letters
left = best = 0 ## the window starts at the far left
for right, ch in enumerate(s): ## move the right edge one letter at a time
    count[ch] = «count.get(ch, 0) + 1» ## add the new letter to the tally
    while «len(count) > 2»: ## while there are too many kinds
        count[s[left]] -= 1 ## drop the letter on the left edge
+        if count[s[left]] == 0:
+            del count[s[left]]
        «left += 1» ## move the left edge right
    best = max(best, «right - left + 1») ## remember the longest window
return best ## give back the best length`,
  ['left = right ## jump the left edge to the right edge', 'left += 1'],
  [["'abaccc'", '4'], ["'eceba'", '3'], ["'aa'", '2'], ["''", '0']], { band: true }),

  P('two-pointers', 'pair_sum', 'nums, target', 'The list is sorted. Find the positions of two numbers that add up to target.', `
left, right = 0, «len(nums) - 1» ## start at both ends
while «left < right»: ## while the pointers have not met
    total = nums[left] + nums[right] ## add the two numbers
    if total == target: ## if that is the target, give back both positions
+        return [left, right]
    if «total < target»: ## if the sum is too small
        «left += 1» ## move left up to a bigger number
    else: ## otherwise the sum is too big
        «right -= 1» ## move right down to a smaller number
return [] ## they met: no such pair`,
  ['while left <= right: ## while left has not passed right', 'while left'],
  [['[1, 3, 4, 8]', '7', '[1, 2]'], ['[2, 5, 9, 12]', '14', '[0, 3]'], ['[1, 3, 4, 8]', '8', '[]'], ['[]', '5', '[]']], { band: true }),

  P('binary-search', 'first_at_least', 'nums, target', 'The list is sorted. Find the first position whose number is at least target.', `
lo, hi = 0, «len(nums)» ## the answer is somewhere from lo to hi
while «lo < hi»: ## while more than one spot is possible
    mid = «(lo + hi) // 2» ## look in the middle
    if nums[mid] < target: ## if the middle is too small
        «lo = mid + 1» ## the answer is to the right
    else: ## otherwise the middle could be the answer
        «hi = mid» ## keep the middle, drop everything after it
return lo ## one spot is left`,
  ['hi = mid - 1 ## drop the middle too', 'hi = mid'],
  [['[1, 3, 5, 7, 9]', '5', '2'], ['[1, 3, 5, 7, 9]', '6', '3'], ['[1, 3, 5]', '10', '3'], ['[]', '1', '0']], { band: true }),

  P('hash-map', 'two_sum', 'nums, target', 'Find the positions of two numbers that add up to target. The list is not sorted.', `
seen = «{}» ## an empty table of numbers seen so far
for i, x in enumerate(nums): ## go through the numbers once
    need = «target - x» ## which number would complete x?
    if «need in seen»: ## if we already saw it
        return [seen[need], i] ## give back both positions
    «seen[x] = i» ## remember x and where it was
return [] ## no such pair`,
  ['seen[i] = x ## remember the position, then the number', 'seen[x]'],
  [['[4, 7, 2, 6]', '10', '[0, 3]'], ['[3, 3]', '6', '[0, 1]'], ['[5, 1]', '10', '[]']]),

  P('prefix-sum', 'count_ranges', 'nums, k', 'How many stretches of the list add up to exactly k?', `
seen = «{0: 1}» ## before any number, the total 0 was seen once
total = found = 0 ## nothing added, nothing found
for x in nums: ## go through the numbers once
    total «+= x» ## add x to the running total
    found += «seen.get(total - k, 0)» ## count earlier totals that are exactly k less
    seen[total] = seen.get(total, 0) + 1 ## remember this total
return found ## give back the count`,
  ['seen = {} ## start with nothing seen', 'seen = '],
  [['[2, -1, 3]', '2', '2'], ['[1, 1, 1]', '2', '2'], ['[1]', '0', '0'], ['[]', '0', '0']]),

  P('bfs', 'steps_to', 'graph, start, goal', 'What is the fewest moves from start to goal? Give -1 if you cannot get there.', `
dist = {start: 0} ## start is 0 moves away
queue = deque([start]) ## a waiting line with start in it
while «queue»: ## while someone is waiting
    node = «queue.popleft()» ## take the first one in line
    if node == goal: ## if it is the goal, give back its distance
+        return dist[node]
    for nxt in graph[node]: ## look at each neighbour
        if «nxt not in dist»: ## if we have not met it yet
            dist[nxt] = «dist[node] + 1» ## it is one move farther
            «queue.append(nxt)» ## put it at the back of the line
return -1 ## the goal was never reached`,
  ['node = queue.pop() ## take the newest one in line', 'node = '],
  [["{'S': ['B', 'A'], 'A': ['C'], 'B': ['G'], 'C': ['G'], 'G': []}", "'S'", "'G'", '2'], ["{'S': ['A', 'G'], 'A': ['G'], 'G': []}", "'S'", "'G'", '1'], ["{'S': ['A'], 'A': [], 'G': []}", "'S'", "'G'", '-1'], ["{'S': []}", "'S'", "'S'", '0']],
  { graph: { S: [10, 50], A: [36, 20], B: [50, 80], C: [64, 20], G: [90, 50] } }),

  P('dfs', 'reach', 'graph, start', 'List everything you can reach from start.', `
seen = set() ## nothing visited yet
def visit(node): ## how to visit one node
    «seen.add(node)» ## mark it straight away
    for nxt in graph[node]: ## look at each neighbour
        if «nxt not in seen»: ## if it is not marked
            «visit(nxt)» ## go there, all the way down
visit(start) ## begin at start
return sorted(seen) ## give back everything marked`,
  ['visit(node) ## visit the same node again', 'visit(nxt)'],
  [["{'A': ['B', 'E'], 'B': ['C', 'D'], 'C': ['A'], 'D': [], 'E': []}", "'A'", "['A', 'B', 'C', 'D', 'E']"], ["{'A': ['B'], 'B': [], 'C': ['A']}", "'A'", "['A', 'B']"], ["{'D': []}", "'D'", "['D']"]],
  { graph: { A: [35, 18], B: [70, 18], C: [52, 75], D: [90, 75], E: [12, 75] } }),

  P('heap', 'kth_largest', 'nums, k', 'Find the k-th largest number, holding only k numbers at a time.', `
heap = [] ## an empty heap: the smallest is always on top
for x in nums: ## go through the numbers once
    «heappush(heap, x)» ## put x in
    if «len(heap) > k»: ## if we hold one too many
        «heappop(heap)» ## throw out the smallest
return «heap[0]» ## the top is the k-th largest`,
  ['return heap[-1] ## give back the last one', 'return'],
  [['[5, 2, 9, 7, 8]', '3', '7'], ['[4]', '1', '4'], ['[3, 1, 2]', '2', '2']]),

  P('monotonic-stack', 'days_to_warmer', 'temps', 'For each day, how many days until a warmer one? Use 0 if it never comes.', `
wait = [0] * len(temps) ## every answer starts at 0
stack = [] ## a pile of days still waiting
for day, temp in enumerate(temps): ## go through the days once
    while «stack and temps[stack[-1]] < temp»: ## while today beats the top of the pile
        old = «stack.pop()» ## take that day off
        wait[old] = «day - old» ## it waited this many days
    «stack.append(day)» ## today now waits too
return wait ## give back all the answers`,
  ['if stack and temps[stack[-1]] < temp: ## if today beats the top, check once', 'while'],
  [['[60, 62, 58, 71]', '[1, 2, 1, 0]'], ['[5, 4, 3]', '[0, 0, 0]'], ['[70, 70]', '[0, 0]'], ['[]', '[]']], { bars: 'temps' }),

  P('intervals', 'merge', 'ranges', 'Join all ranges that overlap. Ranges that touch count as overlapping.', `
ranges = sorted(ranges) ## sort by where they start
result = [] ## no joined ranges yet
for start, end in ranges: ## go through them left to right
    if result and «start <= result[-1][1]»: ## if it overlaps the last joined range
        result[-1][1] = «max(result[-1][1], end)» ## stretch that one if needed
    else: ## otherwise there is a gap
        result.append(«[start, end]») ## start a new range
return result ## give back the joined ranges`,
  ['result[-1][1] = end ## move its end to the new end', 'result[-1][1]'],
  [['[[5, 8], [1, 3], [10, 12], [2, 6]]', '[[1, 8], [10, 12]]'], ['[[1, 10], [2, 3]]', '[[1, 10]]'], ['[[1, 3], [3, 5]]', '[[1, 5]]'], ['[]', '[]']], { timeline: true }),

  P('backtracking', 'subsets', 'nums', 'List every way to pick numbers, including picking none.', `
result, path = [], [] ## nothing saved, nothing picked
def explore(start): ## how to explore from one position
    result.append(«path[:]») ## save a copy of the picks
    for i in range(start, len(nums)): ## try each number that is left
        «path.append(nums[i])» ## pick it
        explore(«i + 1») ## explore with it picked
        «path.pop()» ## undo the pick
explore(0) ## begin with everything available
return result ## give back every saved list`,
  ['result.append(path) ## save path itself, not a copy', 'result.append'],
  [['[1, 2, 3]', '[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]', 'same_items(got, want)'], ['[]', '[[]]'], ['[7]', '[[], [7]]', 'same_items(got, want)']]),

  P('dp', 'ways', 'n', 'You climb 1 or 2 stairs at a time. How many ways are there to reach stair n?', `
dp = «[1, 1]» ## one way to reach stair 0, one way to reach stair 1
for i in range(2, «n + 1»): ## fill in each stair up to n
    dp.append(«dp[i - 1] + dp[i - 2]») ## add the two stairs you can come from
return «dp[n]» ## give back the ways for stair n`,
  ['dp = [0, 1] ## say stair 0 has no ways', 'dp = '],
  [['4', '5'], ['1', '1'], ['0', '1'], ['10', '89']]),

  P('fast-slow', 'has_cycle', 'head', 'Does this linked list run in a circle?', `
slow = fast = head ## both start at the first node
while «fast and fast.next»: ## while fast can take two steps
    slow = «slow.next» ## slow takes one step
    fast = «fast.next.next» ## fast takes two steps
    if «slow is fast»: ## if they stand on the same node
        return True ## it is a circle
return False ## fast fell off the end: no circle`,
  ['while fast: ## while fast is on a node', 'while'],
  [['circle([1, 2, 3, 4, 5, 6], 2)', 'True'], ['chain([1, 2, 3])', 'False'], ['chain([1])', 'False'], ['chain([])', 'False']], { nodes: true }),

  P('reverse-list', 'reverse', 'head', 'Turn the arrows of a linked list around. Give back the new first node.', `
prev, curr = None, head ## nothing reversed yet; start at the first node
while «curr»: ## while there is a node to work on
    nxt = «curr.next» ## save the rest of the list
    curr.next = «prev» ## flip the arrow back
    prev = curr ## the reversed part grew by one
    curr = «nxt» ## move on to the saved rest
return «prev» ## the last node is the new first`,
  ['curr = curr.next ## follow the arrow of curr', 'curr = '],
  [['chain([1, 2, 3])', '[3, 2, 1]', 'values(got) == want'], ['chain([1])', '[1]', 'values(got) == want'], ['chain([])', '[]', 'values(got) == want']], { nodes: true }),

  P('greedy', 'max_meetings', 'meetings', 'One room. What is the most meetings you can hold? One may start right when another ends.', `
meetings = sorted(meetings, key=«lambda m: m[1]») ## sort by when they end
count = free = 0 ## none held; the room is free from 0
for start, end in meetings: ## look at each meeting
    if «start >= free»: ## if the room is free by then
        count += 1 ## hold it
        free = «end» ## the room is free again when it ends
return count ## give back how many we held`,
  ['meetings = sorted(meetings) ## sort by when they start', 'meetings ='],
  [['[[1, 10], [2, 3], [4, 6], [5, 8], [7, 9]]', '3'], ['[[1, 10], [2, 3], [4, 5]]', '2'], ['[[1, 3], [3, 5]]', '2'], ['[]', '0']], { timeline: true }),

  P('topological', 'course_order', 'graph', 'An arrow from A to B means A comes first. Give a valid order, or [] if there is none.', `
need = {c: 0 for c in graph} ## count the arrows coming into each course
+for c in graph:
+    for nxt in graph[c]:
+        need[nxt] += 1
ready = deque(c for c in need if «need[c] == 0») ## courses that need nothing are ready
order = [] ## nothing taken yet
while «ready»: ## while something is ready
    c = ready.popleft() ## take one
    «order.append(c)» ## add it to the order
    for nxt in graph[c]: ## look at the courses it opens up
        need[nxt] «-= 1» ## they need one thing less
        if «need[nxt] == 0»: ## if one needs nothing now, it is ready
+            ready.append(nxt)
return order if «len(order) == len(graph)» else [] ## all taken? if not, there is a circle`,
  ['return order ## give back the order as it is', 'return order'],
  [["{'A': ['B', 'C'], 'B': ['D'], 'C': ['D'], 'D': []}", "['A', 'B', 'C', 'D']", 'valid_order(got, args[0])'], ["{'A': ['B', 'C'], 'B': ['D'], 'C': ['D'], 'D': ['B']}", '[]'], ["{'A': []}", "['A']"]],
  { graph: { A: [12, 50], B: [50, 18], C: [50, 82], D: [88, 50] }, arrows: true }),

  P('union-find', 'count_groups', 'n, links', 'People 0 to n-1 get linked in pairs. How many separate groups are left?', `
parent = «list(range(n))» ## everyone is their own boss
def find(x): ## how to find the top boss of x
    while «parent[x] != x»: ## while x has a boss above it
        x = «parent[x]» ## step up to that boss
    return x ## this one is the top
groups = n ## everyone starts alone
for a, b in links: ## go through the links
    top_a, top_b = find(a), find(b) ## find both top bosses
    if «top_a != top_b»: ## if they are different groups
        parent[top_b] = «top_a» ## put one boss under the other
        groups -= 1 ## two groups became one
return groups ## give back the number of groups`,
  ['parent[b] = top_a ## put b itself under the other boss', 'parent[top_b]'],
  [['5', '[[0, 1], [2, 3], [1, 3], [0, 2]]', '2'], ['3', '[]', '3'], ['2', '[[0, 1], [1, 0]]', '1']], { forest: 'parent' }),

  P('trie', 'has_word', 'words, target', 'Store the words in a tree of letters. Is target one of the whole words?', `
root = {} ## one empty node
for word in words: ## store each word
    node = root ## every word starts at the root
    for ch in word: ## walk down letter by letter
        node = «node.setdefault(ch, {})» ## step to that letter, creating it if missing
    «node['end'] = True» ## mark that a word ends here
node = root ## now search, again from the root
for ch in target: ## walk down the target
    if «ch not in node»: ## if the path stops, it is not there
+        return False
    node = «node[ch]» ## step to that letter
return «'end' in node» ## a word only if the end is marked`,
  ['return True ## the path exists, so yes', "return «'end'"],
  [["['code', 'coda']", "'cod'", 'False'], ["['code', 'coda']", "'coda'", 'True'], ["['code', 'coda']", "'cat'", 'False']], { trie: 'root' }),

  P('bits', 'lonely', 'nums', 'Every number appears twice, except one. Find the one without a partner.', `
answer = «0» ## start with all bits off
for x in nums: ## go through the numbers once
    answer «^= x» ## XOR it in: pairs cancel out
return answer ## what is left had no partner`,
  ['answer += x ## add it in', 'answer «^='],
  [['[4, 1, 4]', '1'], ['[7]', '7'], ['[2, 3, 2, 5, 3]', '5']], { bits: true }),
];
problems.forEach((p) => { p.key = p.id; });
// Extra problems are called "window~1", "window~2" and so on.
const seen = {};
export const extras = more.map(([id, ...rest]) => { seen[id] = (seen[id] || 0) + 1; return { ...P(id, ...rest), key: `${id}~${seen[id]}` }; });
export const problemById = Object.fromEntries([...problems, ...extras].map((p) => [p.key, p]));
export const extrasOf = (id) => extras.filter((p) => p.id === id);

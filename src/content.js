// "moves" is only given by some lessons, so take the drawing name from the end.
const item = (id, title, family, clue, idea, example, guided, questions, ...rest) => ({ id, title, family, clue, idea, example, guided, questions, visual: rest.at(-1) });

export const lessons = [
  item('constraints', 'Read the constraints first', 'Quest zero', 'The input bound is huge, or the prompt asks for a strict runtime.', 'Constraints narrow the search. Estimate the work before choosing an algorithm: a billion steps is not rescued by a clever constant.', 'If n is 10⁹, scan-all is usually out. Look for structure that supports logarithmic search, a formula, or a smaller input hidden in the prompt.', 'A sorted range has 10⁹ values. Which approach can locate a boundary without visiting each value?', ['Binary search over the monotone condition', 'Nested loops over every pair', 'A sliding window over every element'], 'binary'),
  item('window', 'Sliding window', 'Contiguous ranges', '“Contiguous”, “substring”, “longest/shortest”, or “at most k”.', 'Keep a contiguous band. Move the right edge to include new data; move the left edge until the window is valid again. This works when validity can be maintained while expanding and shrinking.', 'For the longest substring with at most 2 distinct letters, count letters in the window. Expand right; while there are 3 kinds, remove from the left.', 'For at most 2 distinct values, what should happen when a third value enters?', ['Shrink from the left until only 2 remain', 'Restart the whole scan', 'Move both pointers to the right edge'], ['A contiguous window expands', 'The left edge shrinks when invalid', 'A valid window is recorded'], 'window'),
  item('two-pointers', 'Two pointers', 'Ordered scans', 'Sorted data, pair sums, palindrome checks, or in-place deduplication.', 'Use two indices to coordinate one pass. On sorted data, moving the smaller side raises a sum; moving the larger side lowers it.', 'In sorted [1, 3, 4, 8], target 7: compare 1+8, then move the right pointer; 1+4 is small, so move left; 3+4 matches.', 'Sorted [2, 5, 9, 12], target 11. The first pair, 2 + 12, is too large. Which pointer moves?', ['The right pointer moves left', 'The left pointer moves right', 'Both pointers move inward'], ['left', 'right', 'meet'], 'pointers'),
  item('binary-search', 'Binary search', 'Halve the search space', 'Sorted values or a yes/no condition that changes only once.', 'Check the midpoint and discard the half that cannot contain the answer. For “search on answer”, binary search is valid only when feasibility is monotone.', 'Find the first day a machine can finish a job: “can finish by day d” changes from false to true as d grows. Search for that boundary.', 'If feasible(mid) is true and you want the minimum feasible value, which half contains the answer?', ['mid or the left half', 'Only the right half', 'Neither; restart linearly'], ['check the middle', 'discard half', 'keep the boundary'], 'binary'),
  item('hash-map', 'Hash map lookup', 'Remember what you saw', 'Pair lookup, counts, duplicates, or fast membership tests.', 'Store a value’s useful history in a dictionary so each new item can query it quickly.', 'Two sum: at x, look for target − x among earlier values; if absent, remember x and its index.', 'For pair sum 10, you see 4 first. What complement should the map let you find later?', ['6', '10', '14'], ['query complement', 'store current value', 'one pass'], 'hash'),
  item('prefix-sum', 'Prefix sums', 'Range totals', 'Many range-sum queries or “subarray sum equals k”.', 'Prefix[i] stores the sum before index i. A range sum is a difference of two prefixes. For target-sum counts, remember how often each earlier prefix occurred.', 'For [2, -1, 3], prefixes are [0, 2, 1, 4]. Sum from index 1 through 2 is prefix[3] − prefix[1] = 2.', 'Prefixes seen are 0, 3, 1. Current prefix is 6 and target k is 5. Which earlier prefix completes a subarray?', ['1', '5', '11'], ['prefix[right + 1] - prefix[left]', 'store frequency', 'look for current - k'], 'prefix'),
  item('bfs', 'Breadth-first search', 'Explore by distance', 'Unweighted shortest path, levels in a tree, or nearest reachable state.', 'A queue explores every node at distance d before distance d+1. Mark nodes when enqueued. The shortest-path guarantee depends on equal edge costs.', 'In an unweighted maze, enqueue the start. Each wave reaches cells one move farther away; the first time you reach the goal is shortest.', 'A queue contains nodes at distance 3. What distance do newly discovered neighbors have?', ['4', '3', 'It depends on their label'], ['queue', 'mark on enqueue', 'distance layers'], 'bfs'),
  item('dfs', 'Depth-first search', 'Follow a path', 'Connected components, reachability, tree traversal, or exploring all paths.', 'Follow one branch until it ends, then backtrack. Use a visited set in cyclic graphs; recursion depth can be a limit on large inputs.', 'To count islands, start DFS at each unseen land cell and mark all connected land. Each new start is one island.', 'Why mark a graph node visited before exploring its neighbors?', ['To avoid revisiting it through a cycle', 'To sort its neighbors', 'To make the queue FIFO'], ['go deep', 'mark visited', 'backtrack'], 'dfs'),
  item('heap', 'Heap / priority queue', 'Keep the best k', 'Top k, kth item, repeated min/max, or merging sorted streams.', 'A heap exposes one extreme efficiently. A min-heap of size k keeps the k largest values; its root is the kth largest.', 'For k=3, push each score into a min-heap and pop when size exceeds 3. The root is the smallest among the three winners.', 'A size-k min-heap receives a new value and grows to k+1. Which item is discarded?', ['The smallest heap item', 'The newest item always', 'The largest heap item'], ['push new value', 'pop if size > k', 'root is kth largest'], 'heap'),
  item('monotonic-stack', 'Monotonic stack', 'Wait for a bigger value', 'Next greater/smaller element, warmer day, or histogram spans.', 'Keep unresolved indices in order. When a new value beats the top, it answers that index; pop until order is restored.', 'Temperatures [60, 62, 58]: 62 resolves 60 after one day. The 58 remains waiting for a warmer future day.', 'The stack holds 9, with 4 on top. A new value 6 arrives. Which values are popped?', ['Only 4', 'Both 4 and 9', 'None'], ['save indices', 'pop resolved items', 'push current'], 'stack'),
  item('intervals', 'Intervals', 'Merge overlapping ranges', 'Overlapping ranges, meeting schedules, or coverage spans.', 'Sort by start. The current merged range absorbs the next interval when they overlap; otherwise, start a new range.', 'Sort [5,8], [1,3], [2,6]. After sorting, [1,3] overlaps [2,6], producing [1,6].', 'Current range ends at 8. The next starts at 8. Under the common closed-interval convention, do they overlap?', ['Yes; start ≤ current end', 'No; equality is separate', 'Only if their lengths match'], ['sort by start', 'merge if start <= end', 'extend the right edge'], 'intervals'),
  item('backtracking', 'Backtracking', 'Choose, explore, undo', 'All subsets, combinations, permutations, or constraint search.', 'Try a choice, recurse, then undo that choice so the next branch starts clean. Prune branches only when you can prove they cannot work.', 'Build subsets by choosing each next index. Append it, explore deeper, then pop it before trying its sibling.', 'After a recursive call returns, why pop the last choice from path?', ['Restore the state for the next branch', 'Sort the result', 'Mark the choice as globally visited'], ['choose', 'recurse', 'undo'], 'backtrack'),
  item('dp', 'Dynamic programming', 'Reuse subproblem answers', 'Overlapping subproblems with a state that supports a recurrence.', 'Define what each state means, derive transitions, set base cases, then compute in dependency order. Memoization and tabulation are two execution styles.', 'Ways to climb n stairs by 1 or 2: ways[n] = ways[n−1] + ways[n−2], with ways[0]=1 and ways[1]=1.', 'If dp[i] counts ways to reach step i using 1 or 2 steps, which earlier states feed dp[i]?', ['dp[i−1] and dp[i−2]', 'dp[i+1] and dp[i+2]', 'Only dp[0]'], ['state meaning', 'base cases', 'transition'], 'dp'),
  item('fast-slow', 'Fast & slow pointers', 'Detect cycles in a linked list', 'Cycle detection, cycle entry, or the middle node.', 'Move one pointer one step and another two. In a cycle, their relative speed makes them meet; for a finite list, the slow pointer reaches the middle.', 'A fast pointer laps a slow pointer in a cycle. To find the entry, reset one pointer to head and advance both one step at a time.', 'On a list of odd length, where does slow land when fast reaches the end?', ['The middle node', 'The final node', 'The node before the middle'], ['slow: 1 step', 'fast: 2 steps', 'meeting reveals cycle'], 'race'),
  item('reverse-list', 'Linked list reversal', 'Flip links in place', 'Reverse a list in O(1) extra space or reverse a segment.', 'Save the next node before redirecting the current link. Keep a reversed prefix and an untouched suffix.', 'For A→B→C, save B, point A to None; then save C and point B to A. Continue until curr is empty.', 'Why save curr.next before assigning curr.next = prev?', ['The remaining list would otherwise be lost', 'To keep nodes sorted', 'To find the list length'], ['save next', 'reverse link', 'advance pair'], 'reverse'),
  item('greedy', 'Greedy choice', 'Take a local step with proof', 'A local choice seems to improve a global objective, often after sorting.', 'Greedy is not “pick what looks best.” Give an exchange argument or invariant showing an optimal solution can include the choice.', 'For selecting the most non-overlapping meetings, sort by end time and repeatedly choose the next meeting that starts after the last chosen one.', 'Why does choosing the earliest finishing compatible meeting help?', ['It leaves the most room for future meetings', 'It has the shortest name', 'It guarantees every input is sorted by start'], ['state local choice', 'prove exchange', 'maintain invariant'], 'greedy'),
  item('topological', 'Topological sort', 'Order prerequisites first', 'Course prerequisites, build dependencies, or a directed acyclic graph.', 'In a DAG, repeatedly take a zero-indegree node and remove its outgoing edges. If fewer than n nodes are processed, a cycle blocks a full order.', 'Kahn’s algorithm starts with courses having no prerequisites. Completing one can make dependent courses ready.', 'Kahn’s algorithm processed fewer than n nodes. What does that prove?', ['The graph contains a directed cycle', 'The graph is disconnected', 'The queue used a stack'], ['zero indegree first', 'remove outgoing edges', 'cycle if count < n'], 'topological'),
  item('union-find', 'Union-Find', 'Track connected groups', 'Dynamic connectivity, component counts, or grouping undirected edges.', 'Find follows parent links to a representative. Union joins two representatives. Path compression and union by size keep operations near constant amortized time.', 'For each undirected edge (u,v), union their groups. If roots match already, that edge closes a cycle.', 'What does find(u) == find(v) tell you before union?', ['They are already connected', 'They have equal values', 'They are adjacent in the input'], ['find roots', 'union roots', 'compress paths'], 'union'),
  item('trie', 'Trie / prefix tree', 'Share paths for shared prefixes', 'Prefix lookup, autocomplete, or many dictionary searches.', 'Each edge stores a character. Words with the same prefix share nodes; mark word endings explicitly.', 'Insert “code” and “coda”: the path c→o→d is shared, then splits into e and a.', 'After inserting “cat”, should “ca” count as a complete word?', ['Only if its node is marked as an ending', 'Always; every prefix is a word', 'Only if it has no children'], ['walk characters', 'create missing edge', 'mark word end'], 'trie'),
  item('bits', 'Bit manipulation', 'Use binary switches', 'Parity, bitmasks, powers of two, or values that cancel in pairs.', 'Reason about individual bits. XOR cancels equal bits: a ^ a = 0 and a ^ 0 = a. Signed shifts and language integer rules deserve care.', 'In [4, 1, 4], XORing all values cancels the two 4s and leaves 1.', 'What is x ^ x?', ['0', 'x', '1'], ['XOR pair cancellation', 'mask selected bits', 'check language rules'], 'bits'),
];

export const familyOrder = ['Quest zero', 'Contiguous ranges', 'Ordered scans', 'Halve the search space', 'Remember what you saw', 'Range totals', 'Explore by distance', 'Follow a path', 'Keep the best k', 'Wait for a bigger value', 'Merge overlapping ranges', 'Choose, explore, undo', 'Reuse subproblem answers', 'Detect cycles in a linked list', 'Flip links in place', 'Take a local step with proof', 'Order prerequisites first', 'Track connected groups', 'Share paths for shared prefixes', 'Use binary switches'];

export const movesById = {
  constraints: ['Read the input bound', 'Estimate candidate work', 'Choose an approach that fits'],
  window: ['Add the right item', 'Shrink while invalid', 'Record the valid window'],
  'two-pointers': ['Compare the endpoint values', 'Move the side proved safe', 'Stop when the pointers meet'],
  'binary-search': ['Check the midpoint', 'Discard the impossible half', 'Keep searching the boundary range'],
  'hash-map': ['Query the needed value', 'Return a match if found', 'Store the current value'],
  'prefix-sum': ['Build prefix values', 'Subtract prefix endpoints', 'Track frequencies for target sums'],
  bfs: ['Enqueue and mark the start', 'Pop the next frontier node', 'Add unseen neighbors'],
  dfs: ['Mark the current node', 'Explore an unseen neighbor', 'Return and backtrack'],
  heap: ['Push the new item', 'Pop when size exceeds k', 'Read the root'],
  'monotonic-stack': ['Keep unresolved indices', 'Pop and answer resolved items', 'Push the current index'],
  intervals: ['Sort by start', 'Merge when ranges overlap', 'Append a disjoint range'],
  backtracking: ['Make a choice', 'Recurse into the next state', 'Undo the choice'],
  dp: ['Define state and base cases', 'Derive the transition', 'Fill in dependency order'],
  'fast-slow': ['Advance slow once and fast twice', 'Check whether they meet', 'Stop safely at the list end'],
  'reverse-list': ['Save the next node', 'Redirect the current link', 'Advance the pointer pair'],
  greedy: ['Sort by the proven key', 'Take a choice that keeps the invariant', 'Maintain the proof as you continue'],
  topological: ['Enqueue zero-indegree nodes', 'Remove edges from the next node', 'Check that every node was processed'],
  'union-find': ['Find both representatives', 'Compare the roots', 'Union different groups'],
  trie: ['Walk the next character edge', 'Create a missing node', 'Mark the word ending'],
  bits: ['Initialize an accumulator', 'Combine each value with XOR', 'Return the remaining bits'],
};

export const tutorialStepsById = {
  constraints: [
    ['Read the bound', 'Find the largest n, value range, and required runtime. A maximum bound is a clue about scale, not a proof that one complexity is impossible.'],
    ['Estimate candidate work', 'Translate each candidate into operations: n, n log n, n², 2ⁿ. Compare that estimate with the time limit and language.'],
    ['Look for exploitable structure', 'Sorted order suggests binary search or two pointers; repeated range queries suggest prefix sums; a monotone feasibility rule may support binary search on the answer.'],
    ['Check assumptions', 'Confirm the input really has the property your method needs, and account for memory, duplicates, and boundary values.'],
  ],
  window: [
    ['Spot a contiguous range', 'The answer is a substring or subarray, and the prompt asks for a longest, shortest, or bounded window.'],
    ['Choose window state', 'Track the left boundary and only the counts or totals needed to decide whether the current range is valid.'],
    ['Expand, then repair', 'For each right index, add its value. While the window is invalid, remove the left value and advance left.'],
    ['Record at the right time', 'Record after repairing when seeking the longest valid window. For shortest valid windows, record while valid before shrinking. Verify validity is maintainable as edges move.'],
  ],
  'two-pointers': [
    ['Find the ordering invariant', 'Opposite-end pointers usually need sorted order. Same-direction pointers often maintain a read/write boundary or compare a pair of sequences.'],
    ['Place the pointers', 'For pair sum, begin at the smallest and largest values. For a palindrome, compare the first and last characters.'],
    ['Move only a proven side', 'For a sorted pair sum, if the sum is too small, move left upward; if too large, move right downward. The ordering proves the discarded pairs cannot work.'],
    ['Stop and handle duplicates', 'Stop when the pointers meet or the task is complete. Skip equal values when the prompt asks for unique pairs.'],
  ],
  'binary-search': [
    ['Prove monotonicity', 'For a sorted array, values are ordered. For answer search, feasibility must switch only once from false to true or true to false.'],
    ['Define the boundary', 'Write down whether you need an exact match, first true, or last true. Choose inclusive or half-open bounds to match that goal.'],
    ['Test the midpoint', 'Compute mid without losing the invariant. Compare the value or call the feasibility predicate.'],
    ['Keep the answer side', 'Update bounds so the target boundary remains inside. Make progress every iteration, then check empty ranges and off-by-one cases.'],
  ],
  'hash-map': [
    ['Name the lookup', 'Ask what earlier fact would complete the current value: a complement, a count, or whether the value was seen.'],
    ['Choose stored information', 'Store the index for pair recovery, a frequency for counting, or a boolean for membership. State whether the current item may match itself.'],
    ['Query before updating', 'For two sum, look for target − x before storing x. This prevents using the same array position twice.'],
    ['Handle repeats and cost', 'Update counts or overwrite indices according to the task. Hash operations are expected O(1); account for O(n) extra space.'],
  ],
  'prefix-sum': [
    ['Define the prefix', 'Use prefix[i] for the sum before index i. A leading zero makes ranges starting at index 0 work without a special subtraction.'],
    ['Build or update it', 'For static data, build the cumulative array. For one pass, maintain the current cumulative sum.'],
    ['Subtract for a range', 'Sum from l through r is prefix[r + 1] − prefix[l]. Check that the endpoint convention matches the code.'],
    ['Count target sums', 'For current prefix p and target k, prior prefix p − k completes a subarray. Add its frequency, then record p.'],
  ],
  bfs: [
    ['Check edge costs', 'BFS gives shortest paths when every edge has equal cost. Weighted edges need a shortest-path algorithm that handles weights.'],
    ['Initialize the frontier', 'Put the start in a queue and mark it visited immediately, so multiple parents cannot enqueue it twice.'],
    ['Explore one layer', 'Pop from the front. Enqueue each unseen neighbor and assign distance parent + 1. All nodes in a layer precede the next layer.'],
    ['Stop or finish the search', 'The first discovery of a target is shortest in an unweighted graph. For full traversal, continue until the queue is empty.'],
  ],
  dfs: [
    ['Choose the traversal goal', 'DFS is useful for reachability, components, tree walks, and exploring paths. Decide whether visited state is global or path-local.'],
    ['Mark before exploring', 'On entry, mark the node visited. This prevents cycles from sending the search back into the same node.'],
    ['Recurse through neighbors', 'For each unseen neighbor, explore it fully before returning to the current node. An explicit stack can replace recursion.'],
    ['Finish and backtrack', 'When no neighbors remain, return to the caller. For all paths, undo path-local choices; for components, keep global visited marks.'],
  ],
  heap: [
    ['Identify the repeated extreme', 'Use a heap when you repeatedly need the smallest or largest item, or must keep only the best k candidates.'],
    ['Pick the heap direction', 'A min-heap of size k keeps the k largest values: the smallest winner sits at the root and is the kth largest.'],
    ['Maintain the size', 'Push each value. If the heap grows beyond k, pop its smallest value. Each update costs O(log k).'],
    ['Read the result safely', 'The root is the kth largest only when k is valid and the heap contains k values. Define behavior for empty input or k > n.'],
  ],
  'monotonic-stack': [
    ['Keep unresolved indices', 'Store indices whose next greater value has not appeared. Indices let you compute distances as well as values.'],
    ['Compare the new value', 'When a new value arrives, compare it with the top unresolved value. Decide whether the task requires strictly greater or greater-or-equal.'],
    ['Resolve and pop', 'While the new value answers the top, pop that index and write the answer for it. Each index is pushed and popped once.'],
    ['Push what remains', 'Push the new index. Any indices left at the end have no qualifying next value and need the problem’s default result.'],
  ],
  intervals: [
    ['Read endpoint semantics', 'Determine whether intervals are closed or half-open. Touching endpoints overlap only under the convention specified by the problem.'],
    ['Sort by start', 'Sorting lets you process intervals from left to right. Return an empty result before indexing the first interval.'],
    ['Compare with the last merge', 'If the next start overlaps the last merged end, extend that end to the larger endpoint.'],
    ['Append disjoint ranges', 'If there is no overlap, start a new merged interval. Keep the merged list sorted and non-overlapping.'],
  ],
  backtracking: [
    ['Define the state', 'Choose what path or partial solution is being built and what choices are legal at each depth.'],
    ['Try one choice', 'Append a candidate and move to the next state. For combinations, advance the start index to avoid duplicate orderings.'],
    ['Recurse, then undo', 'Explore the branch, then remove exactly the choice you added. This restores the state for the next sibling branch.'],
    ['Record and prune carefully', 'Copy completed paths into results. Prune only when a constraint proves no completion can work; worst-case search may be exponential.'],
  ],
  dp: [
    ['Define what dp means', 'Write one sentence for dp[i] or dp[state]. A vague state makes the recurrence impossible to verify.'],
    ['Derive transitions', 'List the last move or predecessor states that can produce the current state. Ensure each valid solution is counted once.'],
    ['Set base cases first', 'Handle the smallest states explicitly, including n = 0. Then choose memoization or a tabulation order that computes dependencies first.'],
    ['Check complexity and storage', 'Count states times transitions. Keep only older rows when dependencies allow it, and test unreachable or impossible states.'],
  ],
  'fast-slow': [
    ['Pick pointer speeds', 'For a cycle check, start both at head; move slow one link and fast two. Guard fast and fast.next before advancing.'],
    ['Detect a meeting', 'If fast reaches the end, the list is acyclic. If slow and fast meet, the list has a cycle.'],
    ['Find the middle or entry', 'For the middle, slow lands near the center when fast ends. For cycle entry, reset one pointer to head and advance both one step.'],
    ['Check list length cases', 'Test empty, one-node, and two-node lists. Decide whether an even-length middle means the first or second middle.'],
  ],
  'reverse-list': [
    ['Initialize the reversed prefix', 'Set prev to None and curr to head. This makes the new tail point to None, including for an empty list.'],
    ['Save the suffix', 'Before changing a link, store curr.next in nxt. Otherwise the unprocessed suffix becomes unreachable.'],
    ['Flip and advance', 'Point curr.next to prev, then move prev to curr and curr to nxt. The reversed prefix grows by one node.'],
    ['Return the new head', 'When curr is None, prev is the new head. Check empty and single-node inputs, and keep extra space O(1).'],
  ],
  greedy: [
    ['State a candidate choice', 'Describe the local choice precisely, often after sorting by an endpoint, cost, or deadline.'],
    ['Maintain an invariant', 'Explain what the chosen prefix guarantees and why every later choice keeps that guarantee.'],
    ['Prove the choice is safe', 'Use an exchange argument: show an optimal solution can be changed to include your choice without getting worse.'],
    ['Test a counterexample', 'Try ties and adversarial input. If you cannot prove the choice safe, greedy may not solve the problem.'],
  ],
  topological: [
    ['Model dependencies as directed edges', 'An edge u → v means u must happen before v. A valid topological ordering exists only for a DAG.'],
    ['Count incoming edges', 'Compute indegree for every node and enqueue all nodes with indegree zero.'],
    ['Remove ready nodes', 'Pop a ready node into the order. Decrease indegree of each outgoing neighbor and enqueue neighbors that reach zero.'],
    ['Detect a cycle', 'If fewer than n nodes enter the order, a cycle blocks completion. Otherwise the order respects every prerequisite.'],
  ],
  'union-find': [
    ['Initialize representatives', 'Make every node its own parent. Track component sizes or ranks if you want balanced unions.'],
    ['Find roots', 'Follow parent links to a representative. Compress the path while returning so later finds are faster.'],
    ['Union different roots', 'If representatives differ, attach the smaller tree under the larger and update component size. Equal roots means already connected.'],
    ['Use the connectivity result', 'For each edge, test whether roots already match before union. This detects cycle-closing edges in an undirected graph.'],
  ],
  trie: [
    ['Start at the root', 'Represent each character as an outgoing edge. Shared prefixes reuse the same initial path.'],
    ['Walk or create edges', 'For each character, follow its child. During insertion, create a child when it is missing.'],
    ['Mark complete words', 'After the final character, set an end-of-word marker. A path can be a prefix without being a stored word.'],
    ['Search with the right condition', 'Prefix search succeeds if the path exists. Whole-word search also requires the terminal marker.'],
  ],
  bits: [
    ['Write the bit property', 'Identify whether the task uses parity, a mask, a power of two, or a cancellation identity before manipulating bits.'],
    ['Apply the operation', 'For paired duplicates, XOR all values: x XOR x is zero and x XOR zero is x.'],
    ['Build masks deliberately', 'Use shifts and AND/OR to inspect or set selected bits. Keep the intended bit width clear.'],
    ['Check language boundaries', 'Test negative values and shift behavior in the target language; signed integer rules differ across languages.'],
  ],
};


// Easiest pictures first. The size-limit lesson needs a few patterns to compare, so it comes fifth.
const path = ['two-pointers', 'hash-map', 'window', 'binary-search', 'constraints', 'prefix-sum', 'fast-slow', 'reverse-list', 'monotonic-stack', 'intervals', 'greedy', 'dfs', 'bfs', 'heap', 'dp', 'backtracking', 'trie', 'union-find', 'topological', 'bits'];
lessons.sort((a, b) => path.indexOf(a.id) - path.indexOf(b.id));

// One thing to keep in mind, by drawing name.
export const pitfalls = {window:'This technique needs a validity rule with the right monotonic behavior as boundaries move; negatives can break common sum-window logic.',pointers:'Usually sorted order or another invariant that proves which pointer can move without skipping an answer.',binary:'Feasibility must be monotone across the search range.',hash:'Decide whether to keep one index or a frequency/count; duplicates change the required state.',prefix:'Use a leading zero prefix so a range beginning at zero is a simple subtraction.',bfs:'Ordinary BFS is shortest only for equal-cost edges; use a weighted shortest-path method when costs differ.',dfs:'Recursion depth may overflow; an explicit stack can be safer.',heap:'For a min-heap of the largest k, the root is the kth largest.',stack:'Match the strictness to the question: next strictly greater usually pops only smaller values.',intervals:'Choose closed or half-open semantics from the prompt; equality depends on that contract.',backtrack:'Prune only when a proven bound or violated constraint rules out every completion.',dp:'Define dp[0] and smallest cases explicitly before using transitions.',race:'Guard empty input; check whether slow/fast initialization supports a one-node list.',reverse:'Save curr.next before overwriting it, or the rest of the list becomes unreachable.',greedy:'Use an exchange argument or invariant, not intuition alone.',topological:'If processed node count is less than n, a directed cycle remains.',union:'Only join different representatives; already-connected roots indicate cycle closure.',trie:'Mark end-of-word explicitly; a prefix is not automatically a complete word.',bits:'Rely on defined integer and shift semantics; test sign and width boundaries.'};
export const sceneById = {constraints:'ConstraintsScene',window:'SlidingWindowScene','two-pointers':'TwoPointersScene','binary-search':'BinarySearchScene','hash-map':'HashMapScene','prefix-sum':'PrefixSumScene',bfs:'BreadthFirstScene',dfs:'DepthFirstScene',heap:'HeapScene','monotonic-stack':'MonotonicStackScene',intervals:'IntervalsScene',backtracking:'BacktrackingScene',dp:'DynamicProgrammingScene','fast-slow':'FastSlowScene','reverse-list':'ListReversalScene',greedy:'GreedyScene',topological:'TopologicalScene','union-find':'UnionFindScene',trie:'TrieScene',bits:'BitManipulationScene'};

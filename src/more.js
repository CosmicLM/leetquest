// New problems for each pattern: the same idea in a different story. Same line format as problems.js.
// [pattern, function, inputs, question, code, [wrong block, start of the line it wrongly replaces], tests, drawing]
export const more = [
  ['two-pointers', 'same_both_ways', 's', 'Does this word read the same from the left and from the right?', `
left, right = 0, «len(s) - 1» ## start at both ends
while «left < right»: ## while the fingers have not met
    if «s[left] != s[right]»: ## if the two letters are different, say no
+        return False
    left «+= 1» ## move the left finger inward
    right «-= 1» ## move the right finger inward
return True ## every pair was the same`,
  ['right += 1 ## move the right finger outward', 'right «-='],
  [["'level'", 'True'], ["'abca'", 'False'], ["'abba'", 'True'], ["''", 'True']], { band: true }],
  ['two-pointers', 'no_repeats', 'nums', 'The list is sorted. Move every number that is new to the front, and give back that front part.', `
write = 0 ## the next free spot at the front
for read in range(len(nums)): ## look at every place
    if read == 0 or «nums[read] != nums[read - 1]»: ## if this number is new
        «nums[write] = nums[read]» ## put it in the free spot
        write «+= 1» ## the next spot is free now
return «nums[:write]» ## give back the front part`,
  ['return nums ## give back the whole list', 'return'],
  [['[1, 1, 2, 5, 5]', '[1, 2, 5]'], ['[3]', '[3]'], ['[]', '[]'], ['[4, 4, 4]', '[4]']]],
  ['two-pointers', 'most_water', 'walls', 'Pick two walls and fill the space between them with water. How much fits at most?', `
left, right = 0, len(walls) - 1 ## start with the two outer walls
best = 0 ## nothing found yet
while «left < right»: ## while there are two walls
    low = «min(walls[left], walls[right])» ## water only reaches the lower wall
    best = max(best, low * «(right - left)») ## remember the most water
    if «walls[left] < walls[right]»: ## if the left wall is lower
        «left += 1» ## try another left wall
    else: ## otherwise
        «right -= 1» ## try another right wall
return best ## give back the most water`,
  ['if walls[left] > walls[right]: ## if the left wall is higher', 'if «walls'],
  [['[1, 8, 6, 2, 5, 4, 8, 3, 7]', '49'], ['[1, 1]', '1'], ['[5]', '0'], ['[2, 9, 9, 1]', '9']], { band: true, bars: 'walls' }],

  ['hash-map', 'has_repeat', 'nums', 'Is there a number that appears more than once?', `
seen = «set()» ## nothing seen yet
for x in nums: ## go through the numbers once
    if «x in seen»: ## if we saw it before, say yes
+        return True
    «seen.add(x)» ## remember it
return False ## no number came twice`,
  ['if x not in seen: ## if it is new, say yes\n+        return True', 'if «x in'],
  [['[3, 1, 3]', 'True'], ['[1, 2, 3]', 'False'], ['[]', 'False']]],
  ['hash-map', 'first_single', 's', 'Find the place of the first letter that appears only once. Give -1 if there is none.', `
count = {} ## an empty tally
for ch in s: ## go through the letters
    count[ch] = «count.get(ch, 0) + 1» ## one more of this letter
for i, ch in enumerate(s): ## go through them again
    if «count[ch] == 1»: ## if it came only once, give back its place
+        return i
return -1 ## every letter came more than once`,
  ['count[ch] = 1 ## write down a 1', 'count[ch] ='],
  [["'abacb'", '3'], ["'aab'", '2'], ["'aa'", '-1']]],
  ['hash-map', 'same_letters', 'a, b', 'Can you make word b by moving the letters of word a around?', `
count = {} ## an empty tally
for ch in a: ## count the letters of a
    count[ch] = «count.get(ch, 0) + 1» ## one more of this letter
for ch in b: ## now use them up for b
    if «count.get(ch, 0) == 0»: ## if none is left, say no
+        return False
    count[ch] «-= 1» ## one is used up
return «len(a) == len(b)» ## yes, if nothing is left over`,
  ['return True ## no letter was missing', 'return «len'],
  [["'tea'", "'eat'", 'True'], ["'aab'", "'abb'", 'False'], ["'abc'", "'ab'", 'False']]],

  ['window', 'best_days', 'nums, k', 'What is the biggest sum of k numbers in a row?', `
total = «sum(nums[:k])» ## add up the first k numbers
best = total ## the best so far
for right in range(k, len(nums)): ## slide to the right, one at a time
    total += «nums[right] - nums[right - k]» ## add the new one, take away the one that left
    best = «max(best, total)» ## remember the best
return best ## give back the best sum`,
  ['total += nums[right] ## add the new one', 'total +='],
  [['[2, 1, 5, 1, 3, 2]', '3', '9'], ['[4]', '1', '4'], ['[-1, -2, -3]', '1', '-1']]],
  ['window', 'no_twice', 's', 'How long is the longest part of the word where no letter comes twice?', `
seen = set() ## letters inside the frame
left = best = 0 ## the frame starts at the far left
for right, ch in enumerate(s): ## move the right edge one letter at a time
    while «ch in seen»: ## while this letter is already inside
        «seen.remove(s[left])» ## the letter on the left leaves
        left «+= 1» ## move the left edge
    «seen.add(ch)» ## now the new letter comes in
    best = max(best, «right - left + 1») ## remember the longest frame
return best ## give back the best length`,
  ['if ch in seen: ## if this letter is already inside, check once', 'while'],
  [["'abcbde'", '4'], ["'aaa'", '1'], ["''", '0']], { band: true }],
  ['window', 'shortest_run', 'nums, goal', 'How short can a part of the row be, if its sum must be at least goal? Give 0 if it never is.', `
left = total = 0 ## an empty frame
best = len(nums) + 1 ## longer than possible: nothing found yet
for right, x in enumerate(nums): ## move the right edge
    total «+= x» ## the new number comes in
    while «total >= goal»: ## while the sum is big enough
        best = min(best, «right - left + 1») ## remember the shortest frame
        total «-= nums[left]» ## the number on the left leaves
        left += 1 ## move the left edge
return best if best <= len(nums) else 0 ## nothing found? then 0`,
  ['if total >= goal: ## if the sum is big enough, check once', 'while'],
  [['[2, 3, 1, 2, 4, 3]', '7', '2'], ['[1, 1]', '5', '0'], ['[9]', '4', '1']], { band: true }],

  ['binary-search', 'find', 'nums, target', 'The list is sorted. At which place is target? Give -1 if it is not there.', `
lo, hi = 0, «len(nums) - 1» ## the first and the last place
while «lo <= hi»: ## while there is a place left to check
    mid = «(lo + hi) // 2» ## look in the middle
    if nums[mid] == target: ## found it: give back the place
+        return mid
    if «nums[mid] < target»: ## if the middle is too small
        lo = «mid + 1» ## go on with the right half
    else: ## otherwise it is too big
        hi = «mid - 1» ## go on with the left half
return -1 ## it is not in the list`,
  ['while lo < hi: ## while there is more than one place left', 'while'],
  [['[1, 3, 5, 7, 9]', '7', '3'], ['[5]', '5', '0'], ['[1, 3]', '4', '-1'], ['[]', '1', '-1']], { band: true }],
  ['binary-search', 'side', 'n', 'You have n tiles. How long is the side of the biggest full square you can lay?', `
lo, hi = 0, n ## the side is somewhere from 0 to n
while «lo < hi»: ## while more than one length is possible
    mid = «(lo + hi + 1) // 2» ## take the middle, rounded up
    if «mid * mid <= n»: ## if we have enough tiles for it
        «lo = mid» ## it works: keep it, look for bigger
    else: ## otherwise it is too big
        «hi = mid - 1» ## look for smaller
return lo ## one length is left`,
  ['mid = (lo + hi) // 2 ## take the middle, rounded down', 'mid ='],
  [['10', '3'], ['16', '4'], ['1', '1'], ['0', '0']]],
  ['binary-search', 'smallest', 'nums', 'A sorted list was cut in two, and the parts were swapped. Find the smallest number.', `
lo, hi = 0, len(nums) - 1 ## the first and the last place
while «lo < hi»: ## while more than one place is possible
    mid = «(lo + hi) // 2» ## look in the middle
    if «nums[mid] > nums[hi]»: ## if the middle is bigger than the end
        «lo = mid + 1» ## the smallest is to the right
    else: ## otherwise it could be the middle itself
        «hi = mid» ## keep the middle, drop everything after it
return «nums[lo]» ## one place is left`,
  ['hi = mid - 1 ## drop the middle too', '«hi = mid»'],
  [['[4, 5, 1, 2, 3]', '1'], ['[1, 2, 3]', '1'], ['[2, 1]', '1'], ['[7]', '7']], { band: true }],

  ['constraints', 'pairs', 'n', 'If you compare every one of n things with every other one, how many checks is that?', `
total = 0 ## no checks yet
for i in range(n): ## take the things one by one
    total += «i» ## compare it with all the ones before it
return total ## give back the number of checks`,
  ['total += 1 ## count one check', 'total +='],
  [['4', '6'], ['1', '0'], ['100', '4950']]],
  ['constraints', 'pick_plan', 'n', 'A computer does 100 million steps in a second. Which plan is fast enough for n things?', `
limit = 100000000 ## the steps we can do in one second
if «n * n <= limit»: ## comparing every pair is fast enough
+    return 'every pair'
if «n <= limit»: ## looking at each one once is fast enough
+    return 'look once'
return 'halve it' ## only throwing away half is fast enough`,
  ["if n + n <= limit: ## twice n is fast enough\n+    return 'every pair'", 'if «n * n'],
  [['1000', "'every pair'"], ['1000000', "'look once'"], ['1000000000', "'halve it'"], ['10000', "'every pair'"]]],
  ['constraints', 'folds', 'n', 'Every fold makes paper twice as thick. How many folds until it is at least n sheets thick?', `
folds = 0 ## not folded yet
thick = 1 ## one sheet
while «thick < n»: ## while it is too thin
    thick «*= 2» ## fold it: twice as thick
    folds «+= 1» ## count the fold
return folds ## give back the number of folds`,
  ['thick += 2 ## two sheets more', 'thick «*='],
  [['8', '3'], ['1', '0'], ['1000', '10']]],

  ['prefix-sum', 'totals', 'nums', 'You save some money every day. Make a list of how much you have after each day.', `
total = 0 ## nothing saved yet
result = [] ## an empty list for the totals
for x in nums: ## go through the days
    total «+= x» ## add what came in
    result.append(«total») ## write down the total so far
return result ## give back all the totals`,
  ['result.append(x) ## write down what came in', 'result.append'],
  [['[2, 3, 5]', '[2, 5, 10]'], ['[4, -1]', '[4, 3]'], ['[]', '[]']]],
  ['prefix-sum', 'part_sum', 'nums, a, b', 'Add up the numbers from place a to place b. Use running totals.', `
p = «[0]» ## before any number, the total is 0
for x in nums: ## go through the numbers once
    p.append(«p[-1] + x») ## the last total plus this number
return «p[b + 1] - p[a]» ## total at the end, minus what came before`,
  ['return p[b] - p[a] ## total at b, minus what came before', 'return'],
  [['[2, -1, 3]', '1', '2', '2'], ['[5]', '0', '0', '5'], ['[1, 2, 3, 4]', '0', '3', '10']]],
  ['prefix-sum', 'balance', 'nums', 'At which place is the sum on the left the same as the sum on the right? Give -1 if there is none.', `
total = «sum(nums)» ## the sum of everything
left = 0 ## the sum on the left side
for i, x in enumerate(nums): ## go through the places
    if left == «total - left - x»: ## if both sides are the same, give back this place
+        return i
    left «+= x» ## this number is on the left side now
return -1 ## no such place`,
  ['if left == total - left: ## if left is half of everything\n+        return i', 'if left'],
  [['[1, 7, 3, 6, 5, 6]', '3'], ['[1, 2]', '-1'], ['[5]', '0']]],

  ['fast-slow', 'middle', 'head', 'What is the value in the middle of the list? With two middles, take the second.', `
slow = fast = head ## both start at the first dot
while «fast and fast.next»: ## while fast can take two steps
    slow = «slow.next» ## slow takes one step
    fast = «fast.next.next» ## fast takes two steps
return «slow.val» ## slow is in the middle`,
  ['fast = fast.next ## fast takes one step', 'fast ='],
  [['chain([1, 2, 3, 4, 5])', '3'], ['chain([1, 2, 3, 4])', '3'], ['chain([7])', '7']], { nodes: true }],
  ['fast-slow', 'from_the_end', 'head, k', 'What is the k-th value, counted from the end?', `
slow = fast = head ## both start at the first dot
for _ in range(«k»): ## give fast a lead of k steps
+    fast = fast.next
while «fast»: ## until fast runs off the end
    slow = «slow.next» ## both take
    fast = «fast.next» ## one step
return slow.val ## slow is k steps behind`,
  ['while fast.next: ## until fast is on the last dot', 'while'],
  [['chain([1, 2, 3, 4, 5])', '2', '4'], ['chain([1, 2, 3])', '3', '1'], ['chain([9])', '1', '9']], { nodes: true }],
  ['fast-slow', 'circle_start', 'head', 'This list runs in a circle. At which value does the circle begin?', `
slow = fast = head ## both start at the first dot
while True: ## until they meet
    slow = slow.next ## slow takes one step
    fast = «fast.next.next» ## fast takes two steps
    if «slow is fast»: ## they met: stop this loop
+        break
slow = «head» ## slow goes back to the start
while «slow is not fast»: ## until they meet again
    slow, fast = slow.next, «fast.next» ## now both take one step
return slow.val ## they meet where the circle begins`,
  ['slow = fast ## slow stays where fast is', 'slow = «head»'],
  [['circle([1, 2, 3, 4, 5, 6], 2)', '3'], ['circle([1, 2], 0)', '1'], ['circle([1, 2, 3, 4], 3)', '4']], { nodes: true }],

  ['reverse-list', 'turn_first', 'head, k', 'Turn around only the first k dots. The rest stays as it is.', `
prev, curr = None, head ## nothing turned yet
for _ in range(«k»): ## do this k times
    nxt = «curr.next» ## remember the rest
    curr.next = «prev» ## turn the arrow around
    prev, curr = curr, «nxt» ## move on by one
head.next = «curr» ## the old first dot now points at the rest
return «prev» ## the k-th dot is the new first`,
  ['head.next = None ## the old first dot points at nothing', 'head.next'],
  [['chain([1, 2, 3, 4, 5])', '3', '[3, 2, 1, 4, 5]', 'values(got) == want'], ['chain([1, 2])', '1', '[1, 2]', 'values(got) == want'], ['chain([1, 2])', '2', '[2, 1]', 'values(got) == want']], { nodes: true }],
  ['reverse-list', 'take_out', 'head, x', 'Take every dot with the value x out of the list.', `
start = Node(0, head) ## an extra dot in front, so the first can go too
curr = start ## stand on the extra dot
while «curr.next»: ## while there is a next dot
    if «curr.next.val == x»: ## if the next dot has to go
        curr.next = «curr.next.next» ## let the arrow jump over it
    else: ## otherwise
        curr = «curr.next» ## step forward
return «start.next» ## the list without the extra dot`,
  ['return head ## the old first dot', 'return'],
  [['chain([6, 1, 6, 2])', '6', '[1, 2]', 'values(got) == want'], ['chain([1, 2])', '9', '[1, 2]', 'values(got) == want'], ['chain([5, 5])', '5', '[]', 'values(got) == want']], { nodes: true }],
  ['reverse-list', 'zip_up', 'a, b', 'Two sorted lists. Join them into one sorted list by changing arrows.', `
start = tail = Node(0) ## an extra dot to hang things on
while «a and b»: ## while both lists have a dot
    if «a.val <= b.val»: ## if the one from a is smaller
        tail.next, a = a, «a.next» ## hang it on, and move on in a
    else: ## otherwise
        tail.next, b = b, «b.next» ## hang on the one from b
    tail = «tail.next» ## the end is one dot farther
tail.next = «a or b» ## hang on whatever is left
return start.next ## the list without the extra dot`,
  ['tail.next = None ## nothing comes after the end', 'tail.next = «a or'],
  [['chain([1, 4])', 'chain([2, 3, 5])', '[1, 2, 3, 4, 5]', 'values(got) == want'], ['chain([])', 'chain([7])', '[7]', 'values(got) == want'], ['chain([1, 1])', 'chain([1])', '[1, 1, 1]', 'values(got) == want']], { nodes: true }],

  ['monotonic-stack', 'brackets_ok', 's', 'Does every open bracket get closed, and in the right order?', `
partner = {')': '(', ']': '[', '}': '{'} ## which open bracket belongs to which closing one
stack = [] ## a pile of brackets that are still open
for ch in s: ## go through the brackets
    if «ch in partner»: ## if it closes, the top must be its partner
+        if not stack or stack.pop() != partner[ch]:
+            return False
    else: ## otherwise it opens
        «stack.append(ch)» ## put it on the pile
return «not stack» ## fine, if nothing is still open`,
  ['return True ## no bracket was wrong', 'return «not'],
  [["'([])'", 'True'], ["'(]'", 'False'], ["'(('", 'False'], ["')'", 'False'], ["''", 'True']]],
  ['monotonic-stack', 'next_bigger', 'nums', 'For each number, what is the next bigger number to its right? Use -1 if there is none.', `
result = «[-1] * len(nums)» ## no answers yet
stack = [] ## places that are still waiting
for i, x in enumerate(nums): ## go through the numbers once
    while «stack and nums[stack[-1]] < x»: ## while x is bigger than the one on top
        result[«stack.pop()»] = «x» ## that one leaves, x is its answer
    stack.append(«i») ## this place now waits too
return result ## give back all the answers`,
  ['while stack and nums[stack[-1]] > x: ## while x is smaller than the one on top', 'while'],
  [['[2, 1, 5, 3]', '[5, 5, -1, -1]'], ['[3, 2, 1]', '[-1, -1, -1]'], ['[]', '[]']], { bars: 'nums' }],
  ['monotonic-stack', 'sea_view', 'heights', 'The sea is on the right. Which houses see it? A house of the same height or taller blocks the view.', `
stack = [] ## houses that can see the sea so far
for i, h in enumerate(heights): ## go from left to right
    while stack and «heights[stack[-1]] <= h»: ## while the new house blocks the one on top
        «stack.pop()» ## that one cannot see the sea any more
    «stack.append(i)» ## the new house can see it for now
return stack ## the places of the houses with a view`,
  ['while stack and heights[stack[-1]] < h: ## while the new house is taller', 'while'],
  [['[4, 2, 2, 1]', '[0, 2, 3]'], ['[1, 2, 3]', '[2]'], ['[]', '[]']], { bars: 'heights' }],

  ['intervals', 'can_go', 'meetings', 'Can you go to every meeting? One may start right when another ends.', `
meetings = «sorted(meetings)» ## put them in order of when they start
for i in range(«1», len(meetings)): ## look at each one after the first
    if meetings[i][0] «<» meetings[i - 1][1]: ## starts before the last one ends: say no
+        return False
return True ## no two overlap`,
  ['if meetings[i][0] <= meetings[i - 1][1]: ## starts before or when the last one ends: say no\n+        return False', 'if meetings'],
  [['[[5, 8], [1, 3], [3, 5]]', 'True'], ['[[1, 4], [3, 6]]', 'False'], ['[[4, 9], [1, 5]]', 'False'], ['[]', 'True']], { timeline: true }],
  ['intervals', 'free_time', 'busy', 'These are the times you are busy. When are you free in between?', `
busy = «sorted(busy)» ## put them in order of when they start
free = [] ## no free time found yet
end = «busy[0][1]» ## you are busy until here
for start, stop in busy: ## go through them
    if «start > end»: ## if the next one starts later, there is a gap
+        free.append([end, start])
    end = «max(end, stop)» ## busy until the later of the two
return free ## give back the gaps`,
  ['end = stop ## busy until this one ends', 'end = «max'],
  [['[[8, 9], [1, 3], [2, 6]]', '[[6, 8]]'], ['[[1, 10], [2, 3], [12, 13]]', '[[10, 12]]'], ['[[1, 2]]', '[]']], { timeline: true }],
  ['intervals', 'time_covered', 'ranges', 'The light goes on and off several times. For how long was it on? Overlapping times count once.', `
ranges = «sorted(ranges)» ## put them in order of when they start
total = end = 0 ## nothing counted yet
for start, stop in ranges: ## go through them
    start = «max(start, end)» ## skip the part we counted already
    if «stop > start»: ## if there is something new
        total += «stop - start» ## count the new part
        end = «stop» ## counted up to here
return total ## give back the whole time`,
  ['start = end ## begin where we stopped counting', 'start ='],
  [['[[3, 6], [1, 4]]', '5'], ['[[1, 2], [4, 5]]', '2'], ['[[1, 10], [2, 3]]', '9']], { timeline: true }],

  ['greedy', 'happy_kids', 'kids, cookies', 'Each child wants a cookie of at least some size. How many children can you make happy?', `
kids = sorted(kids) ## the least hungry child first
cookies = sorted(cookies) ## the smallest cookie first
happy = 0 ## nobody is happy yet
for size in cookies: ## go through the cookies
    if happy < len(kids) and «kids[happy] <= size»: ## if it is big enough for the next child
        happy «+= 1» ## that child is happy
return happy ## give back how many`,
  ['if happy < len(kids) and kids[happy] >= size: ## if the next child wants more than that', 'if happy'],
  [['[2, 1]', '[1, 3]', '2'], ['[1, 2]', '[3, 1]', '2'], ['[1, 2, 3]', '[1, 1]', '1'], ['[1]', '[2, 3]', '1']]],
  ['greedy', 'can_jump', 'jumps', 'Each number says how far you may jump from there. Can you reach the last place?', `
far = 0 ## the farthest place we can reach
for i, jump in enumerate(jumps): ## go through the places
    if «i > far»: ## we cannot even get here: say no
+        return False
    far = «max(far, i + jump)» ## maybe we get farther from here
return True ## we got to the end`,
  ['far = i + jump ## we get this far from here', 'far = «max'],
  [['[2, 3, 1, 1, 4]', 'True'], ['[3, 2, 1, 0, 4]', 'False'], ['[3, 0, 0, 1]', 'True'], ['[0]', 'True']]],
  ['greedy', 'profit', 'prices', 'You see the price for each day. Buy and sell as often as you like, one at a time. How much can you earn?', `
total = 0 ## nothing earned yet
for i in range(«1», len(prices)): ## look at each day after the first
    if «prices[i] > prices[i - 1]»: ## if the price went up since yesterday
        total += «prices[i] - prices[i - 1]» ## take that gain
return total ## give back what you earned`,
  ['total += prices[i] ## take the price of today', 'total +='],
  [['[7, 1, 5, 3, 6, 4]', '7'], ['[5, 4, 3]', '0'], ['[1, 2, 3]', '2'], ['[]', '0']], { bars: 'prices' }],

  ['dfs', 'depth', 'graph, node', 'This tree grows from left to right. How many dots are on its longest path?', `
best = 0 ## the longest path below this dot
for child in graph[node]: ## look at each dot below it
    best = max(best, «depth(graph, child)») ## ask how long the path is from there
return «best + 1» ## that path, plus this dot`,
  ['return best ## just that path', 'return'],
  [["{'A': ['B', 'C'], 'B': ['D'], 'C': [], 'D': []}", "'A'", '3'], ["{'A': []}", "'A'", '1']], { graph: true }],
  ['dfs', 'can_reach', 'graph, start, goal', 'Can you get from start to goal?', `
seen = {start} ## start is marked
todo = [start] ## a pile of places to visit
while «todo»: ## while the pile is not empty
    node = «todo.pop()» ## take the one on top
    if node == goal: ## we are there: say yes
+        return True
    for nxt in graph[node]: ## look at each neighbour
        if «nxt not in seen»: ## if it is not marked
            «seen.add(nxt)» ## mark it
            «todo.append(nxt)» ## put it on the pile
return False ## we never got there`,
  ['if nxt in seen: ## if it is marked', 'if «nxt'],
  [["{'A': ['B', 'C'], 'B': ['A'], 'C': ['D'], 'D': []}", "'A'", "'D'", 'True'], ["{'A': ['B'], 'B': ['C'], 'C': ['B'], 'D': []}", "'A'", "'D'", 'False'], ["{'A': []}", "'A'", "'A'", 'True']], { graph: true }],
  ['dfs', 'islands', 'grid', 'A map: 1 is land, 0 is water. Land that touches belongs together. How many islands are there?', `
count = 0 ## no island yet
def sink(r, c): ## how to sink a whole island
    if 0 <= r < len(grid) and 0 <= c < len(grid[0]) and «grid[r][c] == 1»: ## if this is on the map and is land
        grid[r][c] = «0» ## turn it into water
        for a, b in [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]: ## go to all four sides
            «sink(a, b)» ## sink that one too
for r in range(len(grid)): ## go through every square
+    for c in range(len(grid[0])):
        if «grid[r][c] == 1»: ## if there is land
            count «+= 1» ## it is a new island
            «sink(r, c)» ## sink all of it, so we count it once
return count ## give back how many`,
  ['grid[r][c] = 1 ## leave it as land', 'grid[r][c] ='],
  [['[[1, 1, 0], [0, 0, 0], [1, 0, 1]]', '3'], ['[[1, 1], [1, 1]]', '1'], ['[[0]]', '0']], { grid: 'grid' }],

  ['bfs', 'levels', 'graph, root', 'This tree grows from left to right. List its dots one level at a time.', `
result = [] ## no levels yet
level = «[root]» ## the first level is just the root
while «level»: ## while this level has dots
    result.append(«level») ## write the level down
    below = [] ## the next level starts empty
    for node in level: ## go through this level
        for child in graph[node]: ## and collect what is below
+            below.append(child)
    level = «below» ## go on with the next level
return result ## give back all the levels`,
  ['level = graph[root] ## go back to what is below the root', 'level = «below'],
  [["{'A': ['B', 'C'], 'B': ['D'], 'C': [], 'D': []}", "'A'", "[['A'], ['B', 'C'], ['D']]"], ["{'A': []}", "'A'", "[['A']]"]], { graph: true }],
  ['bfs', 'nearest_shop', 'graph, start, shops', 'How many moves is it to the nearest shop? Give -1 if you cannot reach one.', `
dist = {start: 0} ## start is 0 moves away
queue = deque([start]) ## a waiting line with start in it
while queue: ## while someone is waiting
    node = «queue.popleft()» ## take the first one in line
    if «node in shops»: ## it is a shop: give back its distance
+        return dist[node]
    for nxt in graph[node]: ## look at each neighbour
        if «nxt not in dist»: ## if we have not met it yet
            dist[nxt] = «dist[node] + 1» ## it is one move farther
            «queue.append(nxt)» ## it gets in line
return -1 ## no shop was reached`,
  ['node = queue.pop() ## take the last one in line', 'node ='],
  [["{'S': ['B', 'A'], 'A': ['C'], 'B': ['D'], 'C': ['D'], 'D': []}", "'S'", "['C', 'D']", '2'], ["{'S': ['B', 'A'], 'A': ['C'], 'B': [], 'C': []}", "'S'", "['B', 'C']", '1'], ["{'S': ['A'], 'A': ['S']}", "'S'", "['Z']", '-1']], { graph: true }],
  ['bfs', 'friends_near', 'graph, start, k', 'How many people can you reach in at most k steps? Do not count yourself.', `
dist = {start: 0} ## you are 0 steps away
queue = deque([start]) ## a waiting line with you in it
while «queue»: ## while someone is waiting
    node = «queue.popleft()» ## take the first one in line
    for nxt in graph[node]: ## look at their friends
        if nxt not in dist and «dist[node] < k»: ## if new, and not too far away
            dist[nxt] = «dist[node] + 1» ## one step farther
            «queue.append(nxt)» ## they get in line
return «len(dist) - 1» ## everyone we met, without you`,
  ['return len(dist) ## everyone we met', 'return'],
  [["{'A': ['B'], 'B': ['A', 'C'], 'C': ['B', 'D'], 'D': ['C']}", "'A'", '2', '2'], ["{'A': ['B'], 'B': []}", "'A'", '0', '0'], ["{'A': ['B'], 'B': []}", "'A'", '5', '1']], { graph: true }],

  ['heap', 'k_smallest', 'nums, k', 'Give back the k smallest numbers, smallest first.', `
heap = [] ## an empty heap
for x in nums: ## put every number in
    «heappush(heap, x)» ## the smallest moves to the top
result = [] ## nothing taken out yet
for _ in range(«k»): ## do this k times
    result.append(«heappop(heap)») ## take the smallest out
return result ## give back what we took`,
  ['result.append(heap[0]) ## look at the smallest', 'result.append'],
  [['[5, 2, 9, 1]', '2', '[1, 2]'], ['[3]', '1', '[3]'], ['[4, 4, 1]', '3', '[1, 4, 4]']]],
  ['heap', 'tie_ropes', 'ropes', 'Tying two ropes together costs as much as they are long. What is the lowest cost to make one rope?', `
heap = [] ## an empty heap
for r in ropes: ## put every rope in
    «heappush(heap, r)» ## the shortest moves to the top
cost = 0 ## nothing paid yet
while «len(heap) > 1»: ## while there are two ropes or more
    both = «heappop(heap) + heappop(heap)» ## tie the two shortest together
    cost «+= both» ## pay for it
    heappush(heap, «both») ## the new rope goes back in
return cost ## give back what we paid`,
  ['heappush(heap, cost) ## put the cost in', 'heappush(heap, «both»)'],
  [['[4, 3, 2, 6]', '29'], ['[5]', '0'], ['[1, 1]', '2']]],
  ['heap', 'last_stone', 'stones', 'Smash the two heaviest stones. If one is heavier, the difference stays. What is left at the end?', `
heap = [] ## an empty heap
for s in stones: ## put every stone in
    heappush(heap, «-s») ## with a minus, so the heaviest is on top
while «len(heap) > 1»: ## while there are two stones or more
    a, b = «heappop(heap)», heappop(heap) ## take the two heaviest
    if «a != b»: ## if they are different
        heappush(heap, «a - b») ## the difference goes back in
return -heap[0] if heap else 0 ## the last stone, or 0`,
  ['heappush(heap, s) ## as it is, so the lightest is on top', 'heappush(heap, «-s'],
  [['[2, 7, 4, 1, 8, 1]', '1'], ['[3, 3]', '0'], ['[5]', '5']]],

  ['dp', 'cheapest_climb', 'cost', 'Each stair costs something to step on. You climb 1 or 2 at a time, and may start on stair 0 or 1. What is the cheapest way to the top?', `
a, b = 0, 0 ## the first two stairs are free to reach
for i in range(2, «len(cost) + 1»): ## work out each stair up to the top
    a, b = b, «min(a + cost[i - 2], b + cost[i - 1])» ## come from the cheaper one of the two before
return «b» ## the price of reaching the top`,
  ['a, b = b, a + cost[i - 2] ## always come from two stairs back', 'a, b = b'],
  [['[10, 15, 20]', '15'], ['[1, 100, 1, 1]', '2'], ['[5, 3]', '3'], ['[9, 1, 1]', '1']]],
  ['dp', 'best_houses', 'gifts', 'Each house gives you some sweets, but you may never visit two neighbours. How many can you get at most?', `
before, last = 0, 0 ## the best without any houses
for g in gifts: ## go along the street
    before, last = last, «max(last, before + g)» ## skip this house, or take it with the best from before
return «last» ## the best for the whole street`,
  ['before, last = last, last + g ## take every house', 'before, last = last'],
  [['[2, 7, 9, 3, 1]', '12'], ['[5]', '5'], ['[]', '0'], ['[4, 1, 1, 4]', '8']]],
  ['dp', 'fewest_coins', 'coins, amount', 'What is the smallest number of coins that adds up to amount? Give -1 if it is not possible.', `
dp = «[0]» ## for 0 you need 0 coins
for a in range(1, amount + 1): ## work out every amount up to the last
    best = amount + 1 ## more than possible: nothing found yet
    for c in coins: ## try each coin
        if «c <= a»: ## if it is not too big
            best = min(best, «dp[a - c] + 1») ## this coin, plus the best for the rest
    dp.append(«best») ## write down the best for this amount
return dp[amount] if dp[amount] <= amount else -1 ## never found? then -1`,
  ['best = dp[a - c] + 1 ## take this coin in any case', 'best = min'],
  [['[1, 3, 4]', '6', '2'], ['[2]', '3', '-1'], ['[1]', '0', '0']]],

  ['backtracking', 'all_orders', 'nums', 'In how many orders can these stand? List all of them.', `
result, path = [], [] ## nothing saved, nobody placed
def place(): ## how to fill the next spot
    if «len(path) == len(nums)»: ## if everyone is placed, save a copy
+        result.append(path[:])
    for x in nums: ## try each one
        if «x not in path»: ## if it is not placed yet
            «path.append(x)» ## place it
            «place()» ## fill the next spot
            «path.pop()» ## take it away again
place() ## begin with an empty row
return result ## give back all the orders`,
  ['if x in path: ## if it is placed already', 'if «x'],
  [['[1, 2, 3]', '[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]', 'same_items(got, want)'], ['[5]', '[[5]]']]],
  ['backtracking', 'reach_sum', 'nums, target', 'List every way to pick numbers that add up to target. Use each number at most once.', `
result, path = [], [] ## nothing saved, nothing picked
def pick(start, left): ## left is what is still missing
    if «left == 0»: ## nothing is missing: save a copy
+        result.append(path[:])
    for i in range(start, len(nums)): ## try each number that is left
        «path.append(nums[i])» ## pick it
        pick(«i + 1», «left - nums[i]») ## go on with what is still missing
        «path.pop()» ## undo the pick
pick(0, target) ## begin with everything missing
return result ## give back every way`,
  ['pick(i, left - nums[i]) ## go on, and allow the same number again', 'pick(«i'],
  [['[2, 3, 5]', '5', '[[2, 3], [5]]', 'same_items(got, want)'], ['[1, 2, 4]', '4', '[[4]]'], ['[7]', '3', '[]']]],
  ['backtracking', 'brackets', 'n', 'List every correct way to write n pairs of brackets.', `
result = [] ## nothing saved yet
def add(text, opened, closed): ## how to add the next bracket
    if «len(text) == 2 * n»: ## if it is long enough, save it
+        result.append(text)
    if «opened < n»: ## if we may still open one
        add(text + '(', «opened + 1», closed) ## open one and go on
    if «closed < opened»: ## if there is one to close
        add(text + ')', opened, «closed + 1») ## close one and go on
add('', 0, 0) ## begin with an empty text
return result ## give back all of them`,
  ['if closed < n: ## if we may still close one', 'if «closed'],
  [['2', "['(())', '()()']", 'same_items(got, want)'], ['1', "['()']"], ['3', "['((()))', '(()())', '(())()', '()(())', '()()()']", 'same_items(got, want)']]],

  ['trie', 'any_starts', 'words, start', 'Is there a word that begins with these letters?', `
root = {} ## one empty dot
for word in words: ## store each word
    node = root ## every word begins at the root
    for ch in word: ## walk letter by letter
        node = «node.setdefault(ch, {})» ## go to that letter, make it if it is missing
node = «root» ## now search, again from the root
for ch in start: ## walk letter by letter
    if «ch not in node»: ## the way stops: say no
+        return False
    node = «node[ch]» ## go to that letter
return True ## the way is there`,
  ["return 'end' in node ## yes, if a word ends here", 'return True'],
  [["['code', 'coda']", "'co'", 'True'], ["['code', 'coda']", "'ca'", 'False'], ["['hi']", "'hit'", 'False']], { trie: 'root' }],
  ['trie', 'how_many_start', 'words, start', 'How many words begin with these letters?', `
root = {} ## one empty dot
for word in words: ## store each word
    node = root ## every word begins at the root
    for ch in word: ## walk letter by letter
        node = node.setdefault(ch, {}) ## go to that letter, make it if it is missing
        node['n'] = «node.get('n', 0) + 1» ## one more word came through here
node = root ## now search, again from the root
for ch in start: ## walk letter by letter
    if «ch not in node»: ## the way stops: no words
+        return 0
    node = «node[ch]» ## go to that letter
return «node['n']» ## how many words came through here`,
  ["node['n'] = 1 ## write down a 1", "node['n'] ="],
  [["['code', 'coda', 'cat']", "'co'", '2'], ["['code', 'coda', 'cat']", "'c'", '3'], ["['hi']", "'x'", '0']], { trie: 'root' }],
  ['trie', 'same_start', 'words', 'Which letters do all the words begin with?', `
start = «words[0]» ## begin with the whole first word
for word in words: ## compare it with each word
    while not «word.startswith(start)»: ## while this word begins differently
        start = «start[:-1]» ## cut off the last letter
return start ## this is what they share`,
  ['if not word.startswith(start): ## if this word begins differently, cut once', 'while'],
  [["['flower', 'flow', 'flight']", "'fl'"], ["['dog', 'car']", "''"], ["['one']", "'one'"]]],

  ['union-find', 'together', 'n, links, a, b', 'People 0 to n-1 become friends in pairs. Are a and b in the same group?', `
parent = «list(range(n))» ## everyone is their own boss
def find(x): ## how to find the top boss of x
    while «parent[x] != x»: ## while someone is above x
        x = «parent[x]» ## go up
    return x ## this one is the top
for p, q in links: ## go through the friendships
    parent[«find(q)»] = «find(p)» ## the boss of q follows the boss of p
return «find(a) == find(b)» ## same boss, same group`,
  ['parent[q] = p ## q follows p', 'parent[«find'],
  [['4', '[[0, 1], [2, 3], [1, 3]]', '0', '2', 'True'], ['3', '[[0, 1]]', '0', '2', 'False'], ['1', '[]', '0', '0', 'True']], { forest: 'parent' }],
  ['union-find', 'extra_link', 'n, links', 'Cables connect computers. Which is the first cable that was not needed?', `
parent = list(range(n)) ## everyone is their own boss
def find(x): ## how to find the top boss of x
    while «parent[x] != x»: ## while someone is above x
        x = «parent[x]» ## go up
    return x ## this one is the top
for a, b in links: ## go through the cables
    if «find(a) == find(b)»: ## already connected: this one was not needed
+        return [a, b]
    parent[«find(b)»] = «find(a)» ## connect the two groups
return [] ## every cable was needed`,
  ['parent[b] = a ## b follows a', 'parent[«find'],
  [['4', '[[0, 1], [2, 3], [1, 3], [0, 2]]', '[0, 2]'], ['3', '[[0, 1], [1, 2]]', '[]'], ['3', '[[0, 1], [1, 2], [0, 2]]', '[0, 2]']], { forest: 'parent' }],
  ['union-find', 'biggest_group', 'n, links', 'People 0 to n-1 become friends in pairs. How big is the biggest group?', `
parent = list(range(n)) ## everyone is their own boss
size = «[1] * n» ## every group has one person
def find(x): ## how to find the top boss of x
    while parent[x] != x: ## while someone is above x
        x = parent[x] ## go up
    return x ## this one is the top
for a, b in links: ## go through the friendships
    top_a, top_b = «find(a)», find(b) ## find both top bosses
    if «top_a != top_b»: ## if they are different groups
        parent[«top_b»] = top_a ## one boss follows the other
        size[top_a] «+= size[top_b]» ## the group grows by all of them
return «max(size)» ## the biggest group`,
  ['size[top_a] += 1 ## the group grows by one', 'size[top_a]'],
  [['5', '[[0, 1], [2, 3], [0, 2], [1, 3]]', '4'], ['5', '[[0, 1], [1, 2], [3, 4]]', '3'], ['3', '[]', '1'], ['2', '[[1, 0]]', '2']], { forest: 'parent' }],

  ['topological', 'start_now', 'graph', 'An arrow from A to B means A comes first. Which ones can you start with right now?', `
need = «{c: 0 for c in graph}» ## nobody needs anything yet
for c in graph: ## go through the arrows
+    for nxt in graph[c]:
        «need[nxt] += 1» ## this one needs one more thing
return sorted(c for c in need if «need[c] == 0») ## the ones that need nothing`,
  ['return sorted(c for c in need if need[c] == 1) ## the ones that need one thing', 'return'],
  [["{'A': ['C'], 'B': ['C'], 'C': ['D'], 'D': []}", "['A', 'B']"], ["{'A': ['B'], 'B': ['A']}", '[]'], ["{'A': []}", "['A']"]], { graph: true, arrows: true }],
  ['topological', 'can_finish', 'graph', 'An arrow from A to B means A comes first. Can you do all of them?', `
need = {c: 0 for c in graph} ## count the arrows coming into each one
+for c in graph:
+    for nxt in graph[c]:
+        need[nxt] += 1
ready = [c for c in need if «need[c] == 0»] ## the ones that need nothing
done = 0 ## nothing done yet
while «ready»: ## while something is ready
    c = «ready.pop()» ## take one
    done «+= 1» ## it is done
    for nxt in graph[c]: ## look at what comes after it
        need[nxt] «-= 1» ## it needs one thing less
        if «need[nxt] == 0»: ## if it needs nothing now, it is ready
+            ready.append(nxt)
return «done == len(graph)» ## yes, if everything got done`,
  ['return done > 0 ## yes, if something got done', 'return'],
  [["{'A': ['B', 'C'], 'B': ['D'], 'C': ['D'], 'D': []}", 'True'], ["{'A': ['B'], 'B': ['C'], 'C': ['B']}", 'False'], ["{'A': []}", 'True']], { graph: true, arrows: true }],
  ['topological', 'rounds', 'graph', 'An arrow from A to B means A comes first. In each round you do everything that is ready. How many rounds?', `
need = {c: 0 for c in graph} ## count the arrows coming into each one
+for c in graph:
+    for nxt in graph[c]:
+        need[nxt] += 1
ready = [c for c in need if «need[c] == 0»] ## the ones that need nothing
count = 0 ## no rounds yet
while «ready»: ## while something is ready
    count «+= 1» ## one more round
    later = [] ## what will be ready next time
    for c in ready: ## do everything that is ready
+        for nxt in graph[c]:
            need[nxt] «-= 1» ## the ones after it need one thing less
            if «need[nxt] == 0»: ## if it needs nothing now, it is for the next round
+                later.append(nxt)
    ready = «later» ## go on with the next round
return count ## give back the number of rounds`,
  ['count += len(ready) ## count each thing we do', 'count «+='],
  [["{'A': ['C'], 'B': ['C'], 'C': ['D'], 'D': []}", '3'], ["{'A': [], 'B': []}", '1'], ['{}', '0']], { graph: true, arrows: true }],

  ['bits', 'switches_on', 'n', 'How many switches of this number are on?', `
count = 0 ## none counted yet
while «n > 0»: ## while some switch is on
    count += «n & 1» ## count the last switch, if it is on
    n «>>= 1» ## move all switches to the right by one
return count ## give back how many`,
  ['count += 1 ## count the last switch in any case', 'count +='],
  [['5', '2'], ['8', '1'], ['0', '0'], ['7', '3']], { bits: true }],
  ['bits', 'one_switch', 'n', 'Is exactly one switch of this number on? Then it is 1, 2, 4, 8, 16 and so on.', `
if n <= 0: ## no switch is on: say no
+    return False
rest = «n & (n - 1)» ## switch off the last one that is on
return «rest == 0» ## yes, if nothing is left`,
  ['rest = n & 1 ## look at the last switch', 'rest ='],
  [['8', 'True'], ['6', 'False'], ['0', 'False'], ['1', 'True']], { bits: true }],
  ['bits', 'who_is_missing', 'nums', 'The numbers from 0 up to the length of the list should be here, but one is missing. Which one?', `
answer = «len(nums)» ## start with the last number
for i, x in enumerate(nums): ## go through the places and numbers
    answer «^= i ^ x» ## XOR both in: pairs cancel out
return answer ## the one without a partner`,
  ['answer ^= x ## XOR the number in', 'answer «^='],
  [['[3, 0, 1]', '2'], ['[0]', '1'], ['[1]', '0'], ['[0, 1, 3, 4]', '2']], { bits: true }],
];

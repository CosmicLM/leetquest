"""Practice mode's big inputs: the model passes, a different good solution passes, a slow one is caught.

    python3 tests/test_speed.py
"""
import json
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / "src"))
import runner

# Right answers, but slow. A body for the problem's own def line.
FIRST = "for i in range(len(nums)):\n    for j in range(i + 1, len(nums)):\n        if nums[i] + nums[j] == target:\n            return [i, j]\nreturn []"
LIST_WALK = "seen = [start]\nfor node in seen:\n    for nxt in graph[node]:\n        if nxt not in seen:\n            seen.append(nxt)\n"
NO_MEMORY = "def go(node):\n    if node == goal:\n        return 0\n    return min([go(x) for x in graph[node]], default=10**9) + 1\nd = go(start)\nreturn d if d < 10**9 else -1"
SCAN = "need = {c: 0 for c in graph}\nfor c in graph:\n    for x in graph[c]:\n        need[x] += 1\norder = []\nwhile True:\n    now = [c for c in graph if need[c] == 0 and c not in order]\n    if not now:\n        break\n    order.append(now[0])\n    for x in graph[now[0]]:\n        need[x] -= 1\n"
RELABEL = "group = list(range(n))\nfor {0}, {1} in links:\n    old, new = group[{1}], group[{0}]\n    group = [new if g == old else g for g in group]\n"
SLOW = {
    "two-pointers": FIRST, "hash-map": FIRST,
    "two-pointers~2": "out = []\nfor x in nums:\n    if x not in out:\n        out.append(x)\nreturn out",
    "two-pointers~3": "best = 0\nfor i in range(len(walls)):\n    for j in range(i, len(walls)):\n        best = max(best, (j - i) * min(walls[i], walls[j]))\nreturn best",
    "hash-map~1": "for i, x in enumerate(nums):\n    if x in nums[:i]:\n        return True\nreturn False",
    "window": "best = 0\nfor i in range(len(s)):\n    kinds = set()\n    for j in range(i, len(s)):\n        kinds.add(s[j])\n        if len(kinds) > 2:\n            break\n        best = max(best, j - i + 1)\nreturn best",
    "window~1": "return max(sum(nums[i:i + k]) for i in range(len(nums) - k + 1))",
    "window~2": "best = 0\nfor i in range(len(s)):\n    seen = set()\n    for ch in s[i:]:\n        if ch in seen:\n            break\n        seen.add(ch)\n    best = max(best, len(seen))\nreturn best",
    "window~3": "best = 0\nfor i in range(len(nums)):\n    total = 0\n    for j in range(i, len(nums)):\n        total += nums[j]\n        if total >= goal:\n            if best == 0 or j - i + 1 < best:\n                best = j - i + 1\n            break\nreturn best",
    "binary-search": "for i, x in enumerate(nums):\n    if x >= target:\n        return i\nreturn len(nums)",
    "binary-search~1": "return nums.index(target) if target in nums else -1",
    "binary-search~2": "i = 0\nwhile (i + 1) * (i + 1) <= n:\n    i += 1\nreturn i",
    "binary-search~3": "return min(nums)",
    "constraints~1": "total = 0\nfor i in range(n):\n    for j in range(i):\n        total += 1\nreturn total",
    "prefix-sum": "found = 0\nfor i in range(len(nums)):\n    total = 0\n    for j in range(i, len(nums)):\n        total += nums[j]\n        if total == k:\n            found += 1\nreturn found",
    "prefix-sum~1": "return [sum(nums[:i + 1]) for i in range(len(nums))]",
    "prefix-sum~3": "for i in range(len(nums)):\n    if sum(nums[:i]) == sum(nums[i + 1:]):\n        return i\nreturn -1",
    "bfs": NO_MEMORY,
    "bfs~2": "def go(node, path):\n    if node in shops:\n        return 0\n    return min([go(x, path + [x]) for x in graph[node] if x not in path], default=10**9) + 1\nd = go(start, [start])\nreturn d if d < 10**9 else -1",
    "bfs~3": "found = set()\ndef go(node, left):\n    found.add(node)\n    if left:\n        for x in graph[node]:\n            go(x, left - 1)\ngo(start, k)\nreturn len(found) - 1",
    "dfs": "found = set()\ndef go(node, path):\n    found.add(node)\n    for x in graph[node]:\n        if x not in path:\n            go(x, path + [x])\ngo(start, [start])\nreturn sorted(found)",
    "dfs~2": "def go(node, path):\n    if node == goal:\n        return True\n    return any(go(x, path + [x]) for x in graph[node] if x not in path)\nreturn go(start, [start])",
    "heap": "nums = nums[:]\nfor _ in range(k - 1):\n    nums.remove(max(nums))\nreturn max(nums)",
    "heap~1": "nums, out = nums[:], []\nfor _ in range(k):\n    out.append(min(nums))\n    nums.remove(out[-1])\nreturn out",
    "heap~2": "ropes, cost = ropes[:], 0\nwhile len(ropes) > 1:\n    ropes = sorted(ropes)\n    both = ropes[0] + ropes[1]\n    cost += both\n    ropes = ropes[2:] + [both]\nreturn cost",
    "monotonic-stack": "out = []\nfor i in range(len(temps)):\n    days = 0\n    for j in range(i + 1, len(temps)):\n        if temps[j] > temps[i]:\n            days = j - i\n            break\n    out.append(days)\nreturn out",
    "monotonic-stack~2": "out = []\nfor i, x in enumerate(nums):\n    out.append(next((y for y in nums[i + 1:] if y > x), -1))\nreturn out",
    "monotonic-stack~3": "return [i for i, h in enumerate(heights) if h > max(heights[i + 1:], default=-1)]",
    "intervals": "ranges = [r[:] for r in ranges]\nout = []\nfor r in ranges:\n    hit = [o for o in out if o[0] <= r[1] and r[0] <= o[1]]\n    out = [o for o in out if o not in hit]\n    out.append([min([r[0]] + [o[0] for o in hit]), max([r[1]] + [o[1] for o in hit])])\nreturn sorted(out)",
    "intervals~1": "for i, a in enumerate(meetings):\n    for b in meetings[i + 1:]:\n        if a[0] < b[1] and b[0] < a[1]:\n            return False\nreturn True",
    "intervals~2": "out = []\nfor a in busy:\n    later = [b[0] for b in busy if b[0] > a[1]]\n    if later and not any(b[0] <= a[1] < b[1] for b in busy):\n        gap = [a[1], min(later)]\n        if gap not in out:\n            out.append(gap)\nreturn sorted(out)",
    "intervals~3": "on = set()\nfor a, b in ranges:\n    for t in range(a, b):\n        on.add(t)\nreturn len(on)",
    "greedy": "left, count, free = meetings[:], 0, 0\nwhile True:\n    left = [m for m in left if m[0] >= free]\n    if not left:\n        return count\n    free = min(m[1] for m in left)\n    count += 1",
    "greedy~1": "left, happy = cookies[:], 0\nfor k in sorted(kids):\n    fits = [c for c in left if c >= k]\n    if fits:\n        left.remove(min(fits))\n        happy += 1\nreturn happy",
    "greedy~2": "ok = [False] * len(jumps)\nok[0] = True\nfor i in range(len(jumps)):\n    if ok[i]:\n        for j in range(i, min(len(jumps), i + jumps[i] + 1)):\n            ok[j] = True\nreturn ok[-1]",
    "dp": "return 1 if n < 2 else ways(n - 1) + ways(n - 2)",
    "dp~1": "def go(i):\n    return 0 if i >= len(cost) else cost[i] + min(go(i + 1), go(i + 2))\nreturn min(go(0), go(1))",
    "dp~2": "def go(i):\n    return 0 if i >= len(gifts) else max(go(i + 1), gifts[i] + go(i + 2))\nreturn go(0)",
    "dp~3": "def go(a):\n    if a == 0:\n        return 0\n    return min([go(a - c) for c in coins if c <= a], default=10**9) + 1\nd = go(amount)\nreturn d if d < 10**9 else -1",
    "fast-slow": "seen = []\nwhile head:\n    if head in seen:\n        return True\n    seen.append(head)\n    head = head.next\nreturn False",
    "fast-slow~3": "seen = []\nwhile head not in seen:\n    seen.append(head)\n    head = head.next\nreturn head.val",
    "topological": SCAN + "return order if len(order) == len(graph) else []",
    "topological~1": "return sorted(c for c in graph if not any(c in graph[x] for x in graph))",
    "topological~2": SCAN + "return len(order) == len(graph)",
    "topological~3": "left, count = list(graph), 0\nwhile left:\n    ready = [c for c in left if not any(c in graph[x] for x in left)]\n    left = [c for c in left if c not in ready]\n    count += 1\nreturn count",
    "union-find": RELABEL.format("a", "b") + "return len(set(group))",
    "union-find~1": RELABEL.format("p", "q") + "return group[a] == group[b]",
    "union-find~2": RELABEL.format("a", "b").replace("    old", "    if group[a] == group[b]:\n        return [a, b]\n    old") + "return []",
    "union-find~3": RELABEL.format("a", "b") + "return max(group.count(g) for g in set(group))",
    "bits": "for x in nums:\n    if nums.count(x) == 1:\n        return x",
    "bits~3": "for i in range(len(nums) + 1):\n    if i not in nums:\n        return i",
}
# Good solutions that look nothing like the model. These must never be called slow.
OTHER = {
    "two-pointers": "seen = {}\nfor i, x in enumerate(nums):\n    if target - x in seen:\n        return [seen[target - x], i]\n    seen[x] = i\nreturn []",
    "two-pointers~2": "return sorted(set(nums))",
    "hash-map": "order = sorted(range(len(nums)), key=lambda i: nums[i])\na, b = 0, len(nums) - 1\nwhile a < b:\n    t = nums[order[a]] + nums[order[b]]\n    if t == target:\n        return sorted([order[a], order[b]])\n    if t < target:\n        a += 1\n    else:\n        b -= 1\nreturn []",
    "hash-map~1": "return len(set(nums)) < len(nums)",
    "window~2": "last, left, best = {}, 0, 0\nfor i, ch in enumerate(s):\n    left = max(left, last.get(ch, -1) + 1)\n    last[ch] = i\n    best = max(best, i - left + 1)\nreturn best",
    "binary-search": "import bisect\nreturn bisect.bisect_left(nums, target)",
    "binary-search~2": "import math\nreturn math.isqrt(n)",
    "constraints~1": "return n * (n - 1) // 2",
    "bfs": "level, seen, moves = [start], {start}, 0\nwhile level:\n    if goal in level:\n        return moves\n    level = list({x for n in level for x in graph[n]} - seen)\n    seen |= set(level)\n    moves += 1\nreturn -1",
    "bfs~2": "level, seen, moves = [start], {start}, 0\nwhile level:\n    if any(n in shops for n in level):\n        return moves\n    level = list({x for n in level for x in graph[n]} - seen)\n    seen |= set(level)\n    moves += 1\nreturn -1",
    "dfs": "seen, todo = {start}, [start]\nwhile todo:\n    for x in graph[todo.pop()]:\n        if x not in seen:\n            seen.add(x)\n            todo.append(x)\nreturn sorted(seen)",
    "heap": "return sorted(nums)[-k]", "heap~1": "return sorted(nums)[:k]",
    "heap~2": "ropes, cost = ropes[:], 0\nheapify(ropes)\nwhile len(ropes) > 1:\n    a = heappop(ropes) + heappop(ropes)\n    cost += a\n    heappush(ropes, a)\nreturn cost",
    "monotonic-stack": "n = len(temps)\nout = [0] * n\nfor i in range(n - 1, -1, -1):\n    j = i + 1\n    while j < n and temps[j] <= temps[i]:\n        j = j + out[j] if out[j] else n\n    if j < n:\n        out[i] = j - i\nreturn out",
    "monotonic-stack~3": "out, top = [], 0\nfor i in range(len(heights) - 1, -1, -1):\n    if heights[i] > top:\n        out.append(i)\n        top = heights[i]\nreturn out[::-1]",
    "greedy~2": "goal = len(jumps) - 1\nfor i in range(len(jumps) - 1, -1, -1):\n    if i + jumps[i] >= goal:\n        goal = i\nreturn goal == 0",
    "dp": "memo = {}\ndef go(k):\n    if k < 2:\n        return 1\n    if k not in memo:\n        memo[k] = go(k - 1) + go(k - 2)\n    return memo[k]\nreturn go(n)",
    "dp~1": "from functools import cache\n@cache\ndef go(i):\n    return 0 if i >= len(cost) else cost[i] + min(go(i + 1), go(i + 2))\nreturn min(go(0), go(1))",
    "dp~3": "level, seen, n = {amount}, set(), 0\nwhile level:\n    if 0 in level:\n        return n\n    level = {a - c for a in level for c in coins if a >= c} - seen\n    seen |= level\n    n += 1\nreturn -1",
    "fast-slow": "seen = set()\nwhile head:\n    if head in seen:\n        return True\n    seen.add(head)\n    head = head.next\nreturn False",
    "fast-slow~3": "seen = set()\nwhile head not in seen:\n    seen.add(head)\n    head = head.next\nreturn head.val",
    "topological": "state, out = {}, []\ndef go(c):\n    if state.get(c) == 1:\n        return False\n    if c not in state:\n        state[c] = 1\n        if not all([go(x) for x in graph[c]]):\n            return False\n        state[c] = 2\n        out.append(c)\n    return True\nreturn out[::-1] if all([go(c) for c in graph]) else []",
    "union-find": "near = {i: [] for i in range(n)}\nfor a, b in links:\n    near[a].append(b)\n    near[b].append(a)\nseen, groups = set(), 0\nfor i in range(n):\n    if i not in seen:\n        groups += 1\n        todo = [i]\n        seen.add(i)\n        while todo:\n            for x in near[todo.pop()]:\n                if x not in seen:\n                    seen.add(x)\n                    todo.append(x)\nreturn groups",
    "bits": "seen = set()\nfor x in nums:\n    seen ^= {x}\nreturn seen.pop()",
    "bits~3": "return len(nums) * (len(nums) + 1) // 2 - sum(nums)",
}


def check(job):
    kind, p, body = job
    code = p["code"] if body is None else f"def {p['fn']}({p['args']}):\n" + "".join(f"    {l}\n" for l in body.split("\n"))
    r = runner.run(code, p["fn"], p["tests"], {**p["big"], "model": p["code"]})
    e = r["error"]
    if kind == "slow":
        return None if e and e["kind"] == "slow" and 1 < e["line"] <= code.count("\n") else f"{p['key']}: the slow way was not caught: {e or 'passed'} {[t for t in r['tests'] if not t['ok']][:1]}"
    return None if r["ok"] else f"{p['key']}: {kind} solution fails: {e} {[t for t in r['tests'] if not t['ok']][:1]}"


if __name__ == "__main__":
    data = json.loads(subprocess.run(["node", "--input-type=module", "--no-warnings", "-e", """
import { problemById, solution } from './src/problems.js'; import { big } from './src/big.js';
console.log(JSON.stringify(Object.entries(big).map(([key, [what, args, times = 1]]) => { const p = problemById[key]; return { key, fn: p.fn, args: p.args, tests: p.tests, code: solution(p), big: { what, args, times, check: p.tests[0].check } }; })));
"""], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    by = {p["key"]: p for p in data}
    bad = [f"{k}: no slow solution to test with" for k in by.keys() - SLOW.keys()] + [f"{k}: no big input" for k in (SLOW.keys() | OTHER.keys()) - by.keys()]
    jobs = [("model", p, None) for p in data] + [("slow", by[k], b) for k, b in SLOW.items() if k in by] + [("other", by[k], b) for k, b in OTHER.items() if k in by]
    with ProcessPoolExecutor(4) as pool:
        bad += filter(None, pool.map(check, jobs))
    print("\n".join(["PROBLEMS:", *bad]) if bad else f"Big inputs pass: {len(data)} models and {len(OTHER)} other good solutions are fast enough, {len(SLOW)} slow ones are caught.")
    sys.exit(bool(bad))

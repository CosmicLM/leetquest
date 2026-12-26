"""The Python cards are right and complete, and every "what happens next?" question has the right answer.

    python3 tests/test_teaching.py
"""
import ast
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
import runner

node = lambda code, data="": json.loads(subprocess.run(["node", "--input-type=module", "--no-warnings", "-e", code], cwd=ROOT, input=data, capture_output=True, text=True, check=True).stdout)
bad = []

data = node("""
import { problems, extras, solution } from './src/problems.js'; import { pieces, piecesIn } from './src/py.js'; import { basics } from './src/basics.js'; import { leet } from './src/leet.js'; import { lessons } from './src/content.js';
console.log(JSON.stringify({ pieces, basics: basics.map((b) => b.code), leet: lessons.map((l) => [l.id, leet[l.id]?.length]),
  problems: [...problems, ...extras].map((p) => ({ key: p.key, fn: p.fn, tests: p.tests, code: solution(p), pieces: piecesIn(solution(p)).map((x) => x.id) })) }));
""")

# 1. every card: the first option is what Python really says, and options differ
for c in data["pieces"]:
    space = dict(runner.HELPERS)
    try:
        exec("\n".join(c["code"]), space)
        got = str(eval(c["run"], space))
    except Exception as e:
        got = repr(e)
    if got != c["options"][0] or len(set(c["options"])) != len(c["options"]):
        bad.append(f"card {c['id']}: Python says {got}, the card says {c['options']}")
    if not any(c["id"] in p["pieces"] for p in data["problems"]):
        bad.append(f"card {c['id']} is never needed")

# 2. every call, method and symbol in the problems is taught by the basics or by a card shown for that problem
TAUGHT = {"len": "len", "max": "minmax", "min": "minmax", "range": "range", "enumerate": "enumerate", "sum": "sum", "sorted": "sorted", "list": "range", "set": "set", "deque": "deque", "heappush": "heap", "heappop": "heap", "Node": "node",
          ".append": "append", ".pop": "pop", ".get": "get", ".add": "set", ".remove": "set", ".popleft": "deque", ".setdefault": "setdefault", ".startswith": "starts", ".val": "node", ".next": "node",
          "FloorDiv": "floor", "BitXor": "xor", "BitAnd": "mask", "RShift": "mask", "Sub=": "minus", "Mult=": "times", "Eq": "equal", "NotEq": "equal", "LtE": "atleast", "GtE": "atleast", "In": "in", "NotIn": "in", "Is": "is", "IsNot": "is",
          "And": "and", "Or": "and", "Not": "and", "Slice": "slice", "Lambda": "lambda", "Delete": "del", "Break": "break", "IfExp": "oneline", "ListComp": "comp", "GeneratorExp": "comp", "DictComp": "comp", "Dict": "dict", "Set": "set"}
for p in data["problems"]:
    tree, own = ast.parse(p["code"]), set()
    own = {n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}
    used = set()
    for n in ast.walk(tree):
        if isinstance(n, ast.Call) and isinstance(n.func, ast.Name) and n.func.id not in own: used.add(n.func.id)
        if isinstance(n, ast.Attribute): used.add("." + n.attr)
        if isinstance(n, ast.BinOp): used.add(type(n.op).__name__)
        if isinstance(n, ast.AugAssign): used.add(type(n.op).__name__ + "=")
        if isinstance(n, ast.Compare): used |= {type(o).__name__ for o in n.ops}
        if isinstance(n, ast.BoolOp): used.add(type(n.op).__name__)
        if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.Not): used.add("Not")
        if isinstance(n, (ast.Slice, ast.Lambda, ast.Delete, ast.Break, ast.IfExp, ast.ListComp, ast.GeneratorExp, ast.DictComp, ast.Dict, ast.Set)): used.add(type(n).__name__)
    for u in used - {"Add", "Sub", "Mult", "Add=", "Gt", "Lt"}:
        if u in ("BitXor=", "RShift="): u = u[:-1]
        if TAUGHT.get(u) not in p["pieces"] and not (u == "In" and " in " in p["code"] and "in" in p["pieces"]):
            bad.append(f"{p['key']}: {u} is used but no card explains it")

# 3. guesses: check each answer against the recorded values, with the condition worked out again by Python
runs = [{"key": p["key"], "code": p["code"], **runner.run(p["code"], p["fn"], p["tests"])} for p in data["problems"]]
quiz = node("""
import { readFileSync } from 'node:fs'; import { problemById } from './src/problems.js'; import { moments, questions } from './src/guess.js'; import { draw } from './src/draw.js';
const runs = JSON.parse(readFileSync(0)); console.log(JSON.stringify(runs.map((r) => { const p = problemById[r.key], lines = r.code.split('\\n'), study = { ...r, first: r.steps[0] };
  r.steps.forEach((s, i) => { const h = draw(s, r.steps[i - 1], p, study); if (/undefined|NaN|\\[object/.test(h)) throw new Error(r.key + ' drawing ' + i + h.match(/.{40}(undefined|NaN|\\[object).{20}/)); });
  return { key: r.key, all: moments(r.steps, lines, p, study), few: Math.min(...Array.from({ length: 20 }, () => questions(r.steps, lines, p, study).length)) }; })));
""", json.dumps(runs))


def unpack(v):
    if v["k"] == "n": return v["v"]
    if v["k"] == "v": return ast.literal_eval(v["v"])
    if v["k"] in ("list", "deque"): return [unpack(x) for x in v["items"]]
    if v["k"] == "dict": return {unpack(a): unpack(b) for a, b in v["items"]}
    if v["k"] == "set": return {unpack(x) for x in v["items"]}
    raise ValueError


checked = 0
for r, q in zip(runs, quiz):
    if q["few"] < 1: bad.append(f"{q['key']}: nothing to guess")
    for m in q["all"]:
        if m["type"] == "yes":
            try:
                space = {k: unpack(v) for k, v in r["steps"][m["at"]]["vars"].items()}
                truth = "Yes" if eval(m["code"], space) else "No"
            except (ValueError, NameError, TypeError):
                continue
            checked += 1
            if truth != m["answer"]: bad.append(f"{q['key']}: '{m['code']}' is {truth}, the question says {m['answer']}")
        if m["type"] == "value" and (len(set(m["options"])) < 2 or m["answer"] not in m["options"]): bad.append(f"{q['key']}: options {m['options']}")

bad += [f"{i}: no LeetCode problems" for i, n in data["leet"] if n != 2]
print("\n".join(["PROBLEMS:", *bad]) if bad else f"{len(data['pieces'])} Python cards, {sum(len(q['all']) for q in quiz)} guess moments ({checked} conditions worked out again) and all drawings are right. Fewest guesses in a problem: {min(q['few'] for q in quiz)}.")
sys.exit(bool(bad))

"""Runs a learner's function against tests and records each step so it can be drawn.

Used unchanged inside the app (Pyodide) and by tests/ on ordinary Python.
"""
import ast
import copy
import io
import json
import sys
from time import perf_counter
from collections import Counter, defaultdict, deque
from contextlib import redirect_stdout
from heapq import heapify, heappop, heappush

FILE = "<you>"
MAX_EVENTS = 40_000   # beyond this we call it an endless loop
MAX_STEPS = 260       # steps kept for drawing
TOO_SLOW = 15         # times as long as the model solution, on the same device


class Endless(BaseException):
    """BaseException, so a learner's bare ``except`` cannot swallow it."""


class Node:
    made = []

    def __init__(self, val, next=None):
        self.val, self.next = val, next
        Node.made.append(self)


def forget():
    """Take old chains apart before dropping them. Freeing 20,000 linked nodes at once overflows the browser's stack."""
    for n in Node.made:
        n.next = None
    Node.made = []


def chain(vals):
    nodes = [Node(v) for v in vals]
    for a, b in zip(nodes, nodes[1:]):
        a.next = b
    return nodes[0] if nodes else None


def circle(vals, back_to):
    head = chain(vals)
    Node.made[-1].next = Node.made[back_to]
    return head


def layers(depth, width):
    """Rows of places. Each one leads to three in the next row, so the number of paths explodes."""
    return {f"{r}-{c}": [f"{r + 1}-{(c + k) % width}" for k in range(3)] if r + 1 < depth else [] for r in range(depth) for c in range(width)}


def values(node):
    out = []
    while isinstance(node, Node) and len(out) < 50:
        out.append(node.val)
        node = node.next
    return out


def same_items(got, want):
    return isinstance(got, list) and sorted(map(repr, got)) == sorted(map(repr, want))


def valid_order(got, graph):
    if not isinstance(got, list) or sorted(got) != sorted(graph):
        return False
    return all(got.index(a) < got.index(b) for a in graph for b in graph[a])


HELPERS = {"Node": Node, "deque": deque, "Counter": Counter, "defaultdict": defaultdict,
           "heappush": heappush, "heappop": heappop, "heapify": heapify}
CHECKS = {"layers": layers, "chain": chain, "circle": circle, "values": values, "same_items": same_items, "valid_order": valid_order}


def pack(v, depth=0):
    """Describe a value for drawing. Containers carry an id so aliases can be spotted."""
    if v is None or isinstance(v, (bool, str)):
        return {"k": "v", "v": repr(v)}
    if isinstance(v, (int, float)):
        return {"k": "n", "v": v if abs(v) < 2**53 else str(v)}
    if isinstance(v, Node):
        return {"k": "node", "id": id(v)}
    if depth > 6:
        return {"k": "v", "v": "..."}
    if isinstance(v, (list, tuple, deque)):
        return {"k": "deque" if isinstance(v, deque) else "list", "id": id(v), "items": [pack(x, depth + 1) for x in list(v)[:30]], "len": len(v)}
    if isinstance(v, dict):
        return {"k": "dict", "id": id(v), "items": [[pack(a, depth + 1), pack(b, depth + 1)] for a, b in list(v.items())[:30]]}
    if isinstance(v, (set, frozenset)):
        return {"k": "set", "items": [pack(x, depth + 1) for x in sorted(v, key=repr)[:30]]}
    return None


def show(v):
    return "a list of nodes: " + " → ".join(map(str, values(v))) if isinstance(v, Node) else repr(v)


def study(tree):
    """Which names index which lists, and which lists are used as heaps."""
    index, heaps = defaultdict(list), set()

    def link(arr, name):
        if name not in index[arr]:
            index[arr].append(name)

    for n in ast.walk(tree):
        if isinstance(n, ast.Subscript) and isinstance(n.value, ast.Name) and isinstance(n.slice, ast.Name):
            link(n.value.id, n.slice.id)
        if isinstance(n, ast.For) and isinstance(n.iter, ast.Call) and getattr(n.iter.func, "id", "") == "enumerate":
            if n.iter.args and isinstance(n.iter.args[0], ast.Name) and isinstance(n.target, ast.Tuple) and isinstance(n.target.elts[0], ast.Name):
                link(n.iter.args[0].id, n.target.elts[0].id)
        if isinstance(n, ast.Call) and getattr(n.func, "id", "") in ("heappush", "heappop", "heapify") and n.args and isinstance(n.args[0], ast.Name):
            heaps.add(n.args[0].id)
    return {"index": dict(index), "heaps": sorted(heaps)}


FRIENDLY = {
    "NameError": "Python does not know this name yet. Check the spelling, or create it on an earlier line.",
    "UnboundLocalError": "This name is used before it gets a value. Create it on an earlier line.",
    "IndexError": "That position does not exist in the list. It is past the end, or the list is empty.",
    "KeyError": "That key is not in the table yet.",
    "TypeError": "Two things do not fit together here, for example a number and a list.",
    "AttributeError": "This value does not have that. Often it is None where you expected a node.",
    "ZeroDivisionError": "You cannot divide by zero.",
    "RecursionError": "The function keeps calling itself and never stops.",
    "RuntimeError": "The table or set changed while the loop was walking through it.",
}


def syntax_problem(e):
    if isinstance(e, IndentationError):
        plain = "The spaces at the start of this line do not fit. Lines inside a loop or an if go one step to the right."
    elif "':'" in (e.msg or ""):
        plain = "This line needs a colon : at the end."
    else:
        plain = "Python cannot read this line. Look for a missing bracket, colon or symbol."
    return {"kind": "syntax", "line": e.lineno or 1, "plain": plain, "python": f"{type(e).__name__}: {e.msg}"}


def call(func, args):
    """Run once with tracing. Returns result, error and the recorded steps."""
    steps, state = [], {"events": 0, "last": 1}

    def snapshot(frame, extra=None):
        if len(steps) >= MAX_STEPS:
            return
        frames, f = [], frame
        while f is not None:
            if f.f_code.co_filename == FILE and f.f_code.co_name != "<module>":
                frames.append(f)
            f = f.f_back
        merged = {}
        for f in reversed(frames):
            merged.update(f.f_locals)
        packed = {k: p for k, v in merged.items() if not k.startswith(".") and (p := pack(v))}
        step = {"line": frame.f_lineno, "fn": frame.f_code.co_name, "depth": len(frames), "vars": packed}
        if Node.made:
            step["nodes"] = [{"id": id(n), "val": str(n.val), "next": id(n.next) if isinstance(n.next, Node) else None} for n in Node.made[:20]]
        steps.append({**step, **(extra or {})})

    def trace(frame, event, arg):
        if frame.f_code.co_filename != FILE or frame.f_code.co_name.startswith("<"):
            return None
        if event == "line":
            state["events"] += 1
            state["last"] = frame.f_lineno
            if state["events"] > MAX_EVENTS:
                raise Endless
            snapshot(frame)
        elif event == "return" and arg is not None:
            snapshot(frame, {"ret": show(arg)})
        return trace

    result = error = None
    sys.settrace(trace)
    try:
        result = func(*args)
    except Endless:
        error = {"kind": "endless", "line": state["last"], "plain": "This never stops. Something inside the loop has to bring it closer to its end.", "python": "stopped after many steps"}
    except Exception as e:
        sys.settrace(None)
        line, tb = state["last"], e.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == FILE:
                line = tb.tb_lineno
            tb = tb.tb_next
        name = type(e).__name__
        error = {"kind": "crash", "line": line, "plain": FRIENDLY.get(name, "Python stopped on this line."), "python": f"{name}: {e}"}
    finally:
        sys.settrace(None)
    return result, error, steps


def timed(func, args, times, limit):
    """Run without recording. Returns the result, the seconds it took (None if stopped), and the seconds per line."""
    spent, last = defaultdict(float), [None, 0.0]
    end = perf_counter() + limit

    def trace(frame, event, arg):
        if frame.f_code.co_filename != FILE:
            return None
        if event == "line":
            now = perf_counter()
            if last[0] is not None:
                spent[last[0]] += now - last[1]
            last[0], last[1] = frame.f_lineno, now
            if now > end:
                raise Endless
        return trace

    start, result = perf_counter(), None
    sys.settrace(trace)
    try:
        for _ in range(times):
            result = func(*args)
        took = perf_counter() - start
    except Endless:
        took = None
    finally:
        sys.settrace(None)
    if last[0] is not None:
        spent[last[0]] += perf_counter() - last[1]
    if took is not None and took > limit:
        took = None
    return result, took, spent


def try_big(func, fn, big):
    """The small tests pass. Does it also manage a big input? Gives back a problem, or None."""
    model = dict(HELPERS)
    exec(compile(big["model"], FILE, "exec"), model)

    def make():
        forget()
        return [eval(a, {**HELPERS, **CHECKS}) for a in big["args"]]

    want, base, _ = timed(model[fn], make(), big["times"], 60)
    limit = max(0.3, min(base * TOO_SLOW, 5), base * 5)
    args = make()
    try:
        got, took, spent = timed(func, args, big["times"], limit)
    except Exception as e:
        line, tb = 1, e.__traceback__
        while tb:
            if tb.tb_frame.f_code.co_filename == FILE:
                line = tb.tb_lineno
            tb = tb.tb_next
        name = type(e).__name__
        plain = "The function calls itself too many times inside itself. Python allows about 1,000." if name == "RecursionError" else FRIENDLY.get(name, "Python stopped on this line.")
        return {"kind": "big", "line": line, "plain": f"The small tests pass, but not {big['what']}. {plain}", "python": f"{name}: {str(e)[:200]}"}
    if took is None:
        line = max(spent, key=spent.get, default=1)
        return {"kind": "slow", "line": line, "plain": f"The answers are right, but {big['what']} take too long. Most of the time goes into line {line}. Can you do that work less often?", "python": ""}
    good = eval(big["check"], {**CHECKS, "got": got, "want": want, "args": make()}) if big.get("check") else type(got) is type(want) and got == want
    return None if good else {"kind": "big", "line": 0, "plain": f"The small tests pass, but with {big['what']} the answer is wrong.", "python": ""}


def run(source, fn, tests, big=None):
    """tests: [arg, ..., want] or [arg, ..., want, check] as Python text."""
    try:
        tree = ast.parse(source, FILE)
        code = compile(tree, FILE, "exec")
    except SyntaxError as e:
        return {"ok": False, "error": syntax_problem(e), "tests": [], "steps": []}
    space = dict(HELPERS)
    printed = io.StringIO()
    out = {"ok": True, "error": None, "tests": [], "steps": [], "shown": 0, **study(tree)}
    with redirect_stdout(printed):
        try:
            exec(code, space)
        except Exception as e:
            return {"ok": False, "tests": [], "steps": [], "error": {"kind": "crash", "line": getattr(e.__traceback__.tb_next, "tb_lineno", 1), "plain": FRIENDLY.get(type(e).__name__, "Python stopped on this line."), "python": f"{type(e).__name__}: {e}"}}
        func = space.get(fn)
        if not callable(func):
            return {"ok": False, "tests": [], "steps": [], "error": {"kind": "missing", "line": 1, "plain": f"Keep the first line: def {fn}(...). The tests look for that name.", "python": f"{fn} is not defined"}}
        for i, test in enumerate(tests):
            n = func.__code__.co_argcount if hasattr(func, "__code__") else 0
            exprs, rest = test["args"], test
            forget()
            args = [eval(a, {**HELPERS, **CHECKS}) for a in exprs]
            before = [a for a in exprs]
            keep = copy.deepcopy(args) if not Node.made else args
            want = eval(rest["want"], {**HELPERS, **CHECKS})
            if n != len(args):
                return {"ok": False, "tests": [], "steps": [], "error": {"kind": "missing", "line": 1, "plain": f"The function should take {len(args)} input(s). Yours takes {n}.", "python": ""}}
            result, error, steps = call(func, args)
            try:
                good = error is None and bool(eval(rest["check"], {**CHECKS, "got": result, "want": want, "args": keep}) if rest.get("check") else type(result) is type(want) and result == want)
            except Exception:
                good = False
            out["tests"].append({"input": ", ".join(before), "want": show(want) if not rest.get("check", "").startswith("values") else " → ".join(map(str, want)) or "None",
                                 "got": None if error else (" → ".join(map(str, values(result))) or "None") if rest.get("check", "").startswith("values") else show(result), "ok": good})
            if i == 0 or (not good and out["ok"]):   # draw the first failing test, else the first test
                out["steps"], out["shown"], out["error"] = steps, i, error
            out["ok"] = out["ok"] and good
            if error and error["kind"] == "endless":
                break
    if out["ok"] and big:
        with redirect_stdout(io.StringIO()):
            out["error"] = try_big(func, fn, big)
            forget()
        out["ok"] = out["error"] is None
    out["printed"] = printed.getvalue()[:2000]
    return out


def run_json(request):
    r = json.loads(request)
    return json.dumps(run(r["source"], r["fn"], r["tests"], r.get("big")))

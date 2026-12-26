"""Every reference solution must pass, every blank must matter, every trap must fail.

    python3 tests/test_problems.py
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from runner import run

DUMP = """
import { problems as main, extras, solution, toPython, plain } from './src/problems.js';
const problems = [...main, ...extras];
console.log(JSON.stringify(problems.map((p) => {
  const placed = p.blocks.map((block) => ({ block, indent: block.indent }));
  const at = p.blocks.findIndex((b) => b.lines[0].code.startsWith(p.trap.replaces) || plain(b.lines[0].code).startsWith(p.trap.replaces));
  const swap = (i, block) => toPython(p, placed.map((x, j) => j === i ? { block, indent: x.indent } : x));
  return { id: p.key, fn: p.fn, tests: p.tests, good: solution(p), at, trap: swap(at, p.trap),
    drops: placed.map((x, i) => [plain(x.block.lines[0].code), toPython(p, placed.filter((_, j) => j !== i))]),
    blanks: p.blocks.flatMap((b) => b.lines).join('') && p.blocks.flatMap((b) => b.lines.flatMap((l) => [...l.code.matchAll(/«(.+?)»/g)])).length };
})));
"""


def main():
    items = json.loads(subprocess.run(["node", "--input-type=module", "--no-warnings", "-e", DUMP], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    bad = []
    for p in items:
        good = run(p["good"], p["fn"], p["tests"])
        if not good["ok"]:
            bad.append(f"{p['id']}: reference fails {good['error']} {good['tests']}\n{p['good']}")
        if not good["steps"]:
            bad.append(f"{p['id']}: nothing to draw")
        if p["at"] < 0:
            bad.append(f"{p['id']}: the trap replaces no block")
        elif run(p["trap"], p["fn"], p["tests"])["ok"]:
            bad.append(f"{p['id']}: the trap passes all tests")
        if not 1 <= p["blanks"] <= 8:
            bad.append(f"{p['id']}: {p['blanks']} blanks")
        for name, source in p["drops"]:
            if run(source, p["fn"], p["tests"])["ok"]:
                bad.append(f"{p['id']}: still passes without the block '{name}'")
        if "-v" in sys.argv: print(f"{p['id']:16} {len(p['drops']):2} blocks {p['blanks']} blanks {len(good['steps']):3} steps")
    # the runner itself
    loop = run("def f(n):\n    while n:\n        pass\n", "f", [{"args": ["1"], "want": "1"}])
    colon = run("def f(n)\n    return n\n", "f", [{"args": ["1"], "want": "1"}])
    swallow = run("def f(n):\n    while True:\n        try:\n            n += 1\n        except:\n            pass\n", "f", [{"args": ["1"], "want": "1"}])
    checks = {"endless loop": loop["error"]["kind"] == "endless", "missing colon": colon["error"]["kind"] == "syntax" and colon["error"]["line"] == 1,
              "bare except cannot hide an endless loop": swallow["error"]["kind"] == "endless",
              "True is not 1": not run("def f(n):\n    return True\n", "f", [{"args": ["1"], "want": "1"}])["ok"]}
    bad += [f"runner: {k}" for k, ok in checks.items() if not ok]
    print("\n".join(["", "PROBLEMS:", *bad]) if bad else f"\nAll {len(items)} problems and {len(checks)} runner checks pass.")
    sys.exit(bool(bad))


if __name__ == "__main__":
    main()

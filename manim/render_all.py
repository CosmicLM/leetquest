"""Render the step clips in parallel, check them, then publish to public/media.

    .venv/bin/python manim/render_all.py                 # all 20 lessons
    .venv/bin/python manim/render_all.py HeapScene ...   # only these lessons
    add --draft for a fast low-quality pass that is checked but NOT published
"""
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
import json
import os
import shutil
import subprocess
import sys

from check_clips import check_lesson
import crops
from scenes import STEP_SCENES

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "media"
CACHE = ROOT / ".manim-cache"


def render(lesson, draft):
    # One media folder per lesson keeps parallel runs out of each other's files.
    media = CACHE / ("draft" if draft else "final") / lesson
    shutil.rmtree(media, ignore_errors=True)
    media.mkdir(parents=True)
    run = subprocess.run([sys.executable, "-m", "manim", "-ql" if draft else "-qm", "--disable_caching",
                          "--progress_bar", "none", "-v", "WARNING", "--media_dir", str(media),
                          str(Path(__file__).with_name("scenes.py")), *STEP_SCENES[lesson]],
                         cwd=ROOT, capture_output=True, text=True, env={**os.environ, "OMP_NUM_THREADS": "1", "LEETQUEST_CAPTIONS": str(media)})
    if run.returncode:
        return [], [f"{lesson}: render failed\n{(run.stdout + run.stderr)[-2500:]}"]
    clips = [next(iter(media.glob(f"videos/scenes/*/{name}.mp4")), None) for name in STEP_SCENES[lesson]]
    if None in clips:
        return [], [f"{lesson}: Manim did not produce every step clip"]
    return clips, check_lesson(lesson, clips)


def main():
    draft = "--draft" in sys.argv
    lessons = [a for a in sys.argv[1:] if not a.startswith("--")] or list(STEP_SCENES)
    ready, problems = [], []
    with ThreadPoolExecutor(max(1, (os.cpu_count() or 2) - 2)) as pool:
        jobs = {pool.submit(render, lesson, draft): lesson for lesson in lessons}
        for job in as_completed(jobs):
            clips, errors = job.result()
            print(("FAIL " if errors else "ok   ") + jobs[job], flush=True)
            ready += clips
            problems += errors
    if problems:
        sys.exit("\n".join(["Nothing was published:", *problems]))
    if draft:
        return print(f"Draft of {len(ready)} clips passed; nothing published.")
    OUT.mkdir(parents=True, exist_ok=True)
    captions_file = OUT / "captions.json"
    captions = json.loads(captions_file.read_text()) if captions_file.exists() else {}
    for clip in ready:
        shutil.copy2(clip, OUT / clip.name)
        # clip is <lesson>/videos/scenes/<quality>/<name>.mp4; its captions sit in <lesson>/
        captions[clip.stem] = json.loads((clip.parents[3] / f"{clip.stem}.json").read_text())["captions"]
    captions_file.write_text(json.dumps(dict(sorted(captions.items())), ensure_ascii=False) + "\n")
    (OUT / "manifest.json").write_text(json.dumps(sorted(p.stem for p in OUT.glob("*.mp4")), indent=2) + "\n")
    crops.main()
    print(f"Published {len(ready)} clips to {OUT}")


if __name__ == "__main__":
    main()

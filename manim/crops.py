"""Find where each clip really draws, so phones can zoom in on that part.

Writes public/media/crops.json: clip name -> [left, top, width, height] as shares of the frame.
The heading and caption are left out on purpose: the app shows both as real text.
"""
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import json

import av
import numpy as np

OUT = Path(__file__).resolve().parents[1] / "public" / "media"
TOP, BOTTOM, PAD = 0.205, 0.80, 0.02


def crop(clip):
    seen = None
    with av.open(str(OUT / f"{clip}.mp4")) as video:
        for i, frame in enumerate(video.decode(video=0)):
            if i % 10 == 0:
                lit = frame.to_ndarray(format="gray") > 45
                seen = lit if seen is None else seen | lit
    h, w = seen.shape
    seen[: int(h * TOP)] = seen[int(h * BOTTOM):] = False
    ys, xs = np.where(seen.any(1))[0], np.where(seen.any(0))[0]
    left, right = max(0, xs[0] / w - PAD), min(1, xs[-1] / w + PAD)
    top, bottom = max(TOP, ys[0] / h - PAD), min(BOTTOM, ys[-1] / h + PAD)
    return clip, [round(float(v), 4) for v in (left, top, right - left, bottom - top)]


def main():
    clips = sorted(p.stem for p in OUT.glob("*Step[1-4].mp4"))
    with ProcessPoolExecutor(6) as pool:
        crops = dict(pool.map(crop, clips))
    (OUT / "crops.json").write_text(json.dumps(crops) + "\n")
    return crops


if __name__ == "__main__":
    for name, box in main().items():
        print(f"{name:26} {box}")

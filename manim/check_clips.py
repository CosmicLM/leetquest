"""Catch clips that teach nothing: blank, frozen, repeated, or out of sequence.

Only the drawing area is compared. The step label and caption are cropped away,
because clips that differed only in their label are the bug this guards against.
"""
import av
import numpy as np


def stage(frame):
    grey = frame.to_ndarray(format="gray").astype(np.int16)
    h = grey.shape[0]
    return grey[int(h * 0.215):int(h * 0.81)]


def changed(a, b):
    """Share of drawing pixels that clearly differ."""
    return float((np.abs(a - b) > 30).mean())


def check_lesson(lesson, clips):
    problems, firsts, lasts = [], [], []
    for n, clip in enumerate(clips, 1):
        frames = []
        with av.open(str(clip)) as video:
            for i, frame in enumerate(video.decode(video=0)):
                if i % 5 == 0:
                    frames.append(stage(frame))
        frames.append(stage(frame))  # always include the very last picture
        firsts.append(frames[0])
        lasts.append(frames[-1])
        if (frames[-1] > 70).mean() < 0.004:
            problems.append(f"{lesson} step {n}: the drawing area is blank")
        if max(changed(frames[0], f) for f in frames[1:]) < 0.001:
            problems.append(f"{lesson} step {n}: nothing moves")
    for n in range(1, len(clips)):
        if changed(lasts[n - 1], firsts[n]) > 0.002:
            problems.append(f"{lesson} step {n + 1}: does not start where step {n} ended")
        for m in range(n):
            if changed(lasts[m], lasts[n]) < 0.001:
                problems.append(f"{lesson}: steps {m + 1} and {n + 1} end on the same picture")
    return problems

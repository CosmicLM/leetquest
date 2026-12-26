"""Manim Community Edition scenes used by LeetQuest.

Every lesson is ONE worked example told in four steps. ``<Lesson>Step<N>`` runs
steps 1..N-1 with rendering skipped and then records step N, so each clip opens
on the exact picture the previous clip ended with.

Step headings are read from src/content.js, so clip and page cannot disagree.

Render everything:  .venv/bin/python manim/render_all.py
Render one lesson:  .venv/bin/python manim/render_all.py TwoPointersScene
"""
from pathlib import Path
import json
import os
import re
import textwrap

from manim import *

BG = "#0b1118"
INK = "#e8eff5"
MINT = "#78f0c2"
BLUE = "#75a7ff"
RED_ = "#ff8c8c"
GOLD_ = "#ffd27a"
MUTED = "#93a3af"
LINE = "#42525e"
PANEL = "#14212b"
FONT = "Noto Sans"


def load_headings():
    source = (Path(__file__).resolve().parents[1] / "src" / "content.js").read_text()
    block = source[source.index("export const tutorialStepsById"):]
    found, current = {}, None
    for line in block.splitlines():
        if m := re.match(r"  '?([\w-]+)'?: \[$", line):
            current = found.setdefault(m[1], [])
        elif m := re.match(r"    \['([^']+)', '", line):
            current.append(m[1])
    return found


HEADINGS = load_headings()


def T(text, size=30, color=INK, bold=False):
    # Rendering large and scaling down avoids Pango's uneven spacing at small sizes.
    return Text(text, font=FONT, font_size=size * 3, color=color, weight=BOLD if bold else NORMAL).scale(1 / 3)


def cell(value, w=0.95, h=None, size=32):
    box = RoundedRectangle(width=w, height=h or w, corner_radius=0.09, color=LINE, stroke_width=3,
                           fill_color=PANEL, fill_opacity=1)
    text = T(str(value), size)
    group = VGroup(box, text)
    group.box, group.text = box, text
    return group


def row(values, w=0.95, gap=0.14, size=32):
    return VGroup(*[cell(v, w, size=size) for v in values]).arrange(RIGHT, buff=gap)


def node(label, pos, r=0.4, size=28):
    ring = Circle(r, color=LINE, stroke_width=3, fill_color=PANEL, fill_opacity=1)
    group = VGroup(ring, T(label, size)).move_to(pos)
    group.box = ring
    return group.set_z_index(2)


def tint(color):
    return interpolate_color(ManimColor(PANEL), ManimColor(color), 0.25)


def pulse(item, color=MINT, scale_factor=1.2):
    """Draw the eye without hiding the label (Indicate paints boxed items solid)."""
    if hasattr(item, "box"):
        return item.animate(rate_func=there_and_back).scale(1.25)
    return Indicate(item, color=color, scale_factor=scale_factor)


def split_caption(text, limit=62):
    """One line if it fits, otherwise two lines of similar length."""
    if len(text) <= limit:
        return [text]
    for width in range(len(text) // 2, limit + 1):
        lines = textwrap.wrap(text, width)
        if len(lines) == 2:
            return lines
    raise ValueError(f"Caption too long: {text}")


def mark(item, color=MINT):
    # Opaque tint: a see-through fill would let link lines cross the label.
    return item.box.animate.set_stroke(color, width=6).set_fill(tint(color), opacity=1)


def unmark(item):
    return item.box.animate.set_stroke(LINE, width=3).set_fill(PANEL, opacity=1)


def dim(item, opacity=0.22):
    return item.animate.set_opacity(opacity)


def arrow(start, end, color=LINE, buff=0.45, width=4):
    return Arrow(start, end, color=color, buff=buff, stroke_width=width, tip_length=0.2,
                 max_stroke_width_to_length_ratio=20, max_tip_length_to_length_ratio=0.4)


def tag(label, color, up=True):
    """Pointer label. ``up`` = the triangle points up, so the tag sits below its target."""
    tip = Triangle(color=color, fill_opacity=1, stroke_width=0).scale(0.13)
    if not up:
        tip.rotate(PI)
    text = T(label, 27, color, bold=True)
    text.next_to(tip, DOWN if up else UP, buff=0.07)
    group = VGroup(tip, text).set_z_index(3)
    group.side = DOWN if up else UP
    return group


def at(pointer, target):
    return pointer.animate.next_to(target, pointer.side, buff=0.12)


class Lesson(Scene):
    lesson_id = ""
    title = ""
    live_step = 0  # 0 = the whole lesson in one video

    def construct(self):
        self.camera.background_color = BG
        self.slots = {}
        self.captions = []
        self.add(T(self.title, 34, INK, bold=True).move_to(UP * 3.55))
        for n in range(1, 5):
            if self.live_step and n > self.live_step:
                break
            self.next_section(f"step{n}", skip_animations=self.live_step not in (0, n))
            if n == self.live_step:
                self.captions, self.live_from = [], self.renderer.time
            self.start_step(n)
            getattr(self, f"step{n}")()
            self.check_labels(n)
            self.wait(1.0)
        self.save_captions()

    def save_captions(self):
        """Caption times for the app, which shows them as real text under the clip."""
        folder = os.environ.get("LEETQUEST_CAPTIONS")
        if folder and self.live_step:
            data = {"length": round(self.renderer.time - self.live_from, 2), "captions": self.captions}
            (Path(folder) / f"{type(self).__name__}.json").write_text(json.dumps(data, ensure_ascii=False))

    def check_labels(self, n):
        """Every box must still sit on its own label once the step is over."""
        for item in {id(m): m for top in self.mobjects for m in top.get_family() if hasattr(m, "box")}.values():
            if item[1].width < 0.01:  # an empty box has no label to lose
                continue
            gap = np.linalg.norm(item.box.get_center() - item[1].get_center())
            if gap > 0.05:
                raise ValueError(f"{type(self).__name__} step {n}: a shape came off its label by {gap:.2f}")

    def start_step(self, n):
        for key in ("step", "caption"):
            if key in self.slots:
                self.remove(self.slots.pop(key))
        bars = VGroup(*[Line(LEFT * 0.4, RIGHT * 0.4, stroke_width=6, color=MINT if i < n else "#2b3942") for i in range(4)])
        bars.arrange(RIGHT, buff=0.12).move_to(UP * 2.5)
        label = T(f"Step {n} of 4: {HEADINGS[self.lesson_id][n - 1]}", 28, MINT).move_to(UP * 2.92)
        self.slots["step"] = VGroup(bars, label)
        self.add(self.slots["step"])
        self.wait(0.5)

    def play(self, *anims, **kwargs):
        """Refuse to animate one shape twice at once: Manim would pull it apart."""
        busy = set()
        for anim in anims:
            family = {id(m) for m in anim.mobject.get_family()} if getattr(anim, "mobject", None) else set()
            if busy & family:
                raise ValueError(f"{type(self).__name__}: two animations change the same {anim.mobject}")
            busy |= family
        super().play(*anims, **kwargs)

    def say(self, text, *anims, then=None, run_time=0.8):
        """Show one sentence, play the move (and its follow-up), then leave time to read.

        ``then`` is a function because Manim fixes an animation's end position when the
        animation is created. Built too early, it would drag moved shapes back.
        """
        caption = VGroup(*[T(line, 31) for line in split_caption(text)]).arrange(DOWN, buff=0.13).move_to(DOWN * 3.2)
        self.captions.append([round(self.renderer.time - getattr(self, "live_from", 0), 2), text])
        old = self.slots.get("caption")
        if old:
            self.play(FadeOut(old), run_time=0.15)
        self.slots["caption"] = caption
        self.play(FadeIn(caption), run_time=0.25)
        if anims:
            self.wait(0.5)
            self.play(*anims, run_time=run_time)
        if then:
            self.play(*then(), run_time=0.7)
        self.wait(0.7 + len(text) * 0.035)

    def put(self, key, mob):
        """Animations that replace the mobject held in a named slot."""
        old = self.slots.get(key)
        self.slots[key] = mob
        return [FadeIn(mob)] + ([FadeOut(old)] if old else [])

    def note(self, key, text, pos, color=INK, size=30):
        return self.put(key, T(text, size, color).move_to(pos))

    def drop(self, *keys):
        return [FadeOut(self.slots.pop(k)) for k in keys if k in self.slots]


class Constraints(Lesson):
    def step1(self):
        chips = [("sorted list", BLUE), ("n up to 10⁹", GOLD_), ("limit: 1 second", INK)]
        self.chips = VGroup()
        for text, color in chips:
            label = T(text, 29, color)
            box = SurroundingRectangle(label, color=LINE, buff=0.2, corner_radius=0.1, stroke_width=3)
            chip = VGroup(box, label)
            chip.box = box
            self.chips.add(chip)
        self.chips.arrange(RIGHT, buff=0.4).move_to(UP * 1.6)
        self.say("Task: find a value in a list. First read the limits, not the story.", FadeIn(self.chips))
        self.big = T("10⁹ = 1,000,000,000 values", 40, GOLD_, bold=True)
        self.say("The size limit says how big it gets: a billion values.", self.chips[1].box.animate.set_stroke(GOLD_, width=6), FadeIn(self.big))
        self.say("Rule of thumb: about 100 million simple steps run in one second.")

    def step2(self):
        data = [("n²", "10¹⁸ steps", "about 300 years", RED_), ("n log n", "3 × 10¹⁰ steps", "about 5 minutes", RED_),
                ("n", "10⁹ steps", "about 10 seconds", RED_), ("log n", "30 steps", "instant", MINT)]
        self.rows = VGroup()
        for i, (name, steps, time, color) in enumerate(data):
            y = 0.55 - i * 0.78
            self.rows.add(VGroup(T(name, 31, INK, True).move_to([-4.6, y, 0]), T(steps, 31).move_to([-0.6, y, 0]), T(time, 31, color).move_to([4, y, 0])))
        self.say("Turn each idea into a number of steps. Checking every pair is n².", FadeOut(self.big), FadeIn(self.rows[0]))
        self.say("Sorting is n log n. Better, but still minutes.", FadeIn(self.rows[1]))
        self.say("Even looking at each value once takes about 10 seconds.", FadeIn(self.rows[2]))
        self.say("Halving the list each time takes only 30 steps. That fits.", FadeIn(self.rows[3]))

    def step3(self):
        self.say("Now find a fact in the task that makes the fast row possible.", *[dim(r) for r in self.rows[:3]])
        self.say("The list is sorted.", self.chips[0].box.animate.set_stroke(BLUE, width=6), pulse(self.chips[0][1], color=BLUE))
        ring = SurroundingRectangle(self.rows[3], color=MINT, buff=0.16, corner_radius=0.1)
        self.ring = ring
        self.say("Sorted means one look can rule out half the list: binary search.", Create(ring))

    def step4(self):
        checks = ["Is it really sorted? Sorting it yourself takes minutes.", "Can values repeat? Then ask: first match, or any?",
                  "Does it fit in memory? 10⁹ × 8 bytes is about 8 GB."]
        lines = VGroup(*[VGroup(T(f"{i + 1}", 32, MINT, True), T(c, 29)).arrange(RIGHT, buff=0.35) for i, c in enumerate(checks)])
        lines.arrange(DOWN, buff=0.5, aligned_edge=LEFT).move_to(DOWN * 0.6)
        self.say("Before coding, test what you assumed.", FadeOut(self.rows), FadeOut(self.ring))
        self.say("If the list is not sorted, binary search gives wrong answers.", FadeIn(lines[0]))
        self.say("Repeats change what 'found it' means.", FadeIn(lines[1]))
        self.say("Speed is not the only limit.", FadeIn(lines[2]))


class SlidingWindow(Lesson):
    letters = "abaccc"

    def band_to(self, left, right, color=MINT):
        target = SurroundingRectangle(VGroup(*self.cells[left:right + 1]), color=color, buff=0.1, corner_radius=0.12, stroke_width=6)
        return Transform(self.band, target)

    def panel(self, left, right, best):
        window = self.letters[left:right + 1]
        kinds = sorted(set(window))
        counts = "   ".join(f"{k}: {window.count(k)}" for k in kinds)
        return (self.note("counts", counts, [-4, -1.75, 0], BLUE) +
                self.note("kinds", f"{len(kinds)} of 2 kinds", [0, -1.75, 0], RED_ if len(kinds) > 2 else INK) +
                self.note("best", f"best: {best}", [4, -1.75, 0], GOLD_))

    def step1(self):
        self.cells = row(self.letters, 1.05).move_to(UP * 0.9)
        self.say("Find the longest stretch that uses at most 2 different letters.", FadeIn(self.cells))
        self.band = SurroundingRectangle(VGroup(*self.cells[0:3]), color=MINT, buff=0.1, corner_radius=0.12, stroke_width=6)
        self.say("'Stretch' means neighbours in a row, like a b a.", Create(self.band))
        self.say("No skipping letters. That is the clue for a sliding window.")

    def step2(self):
        self.L, self.R = tag("L", MINT), tag("R", BLUE)
        self.L.next_to(self.cells[0], DOWN, buff=0.2).shift(LEFT * 0.22)
        self.R.next_to(self.cells[0], DOWN, buff=0.2).shift(RIGHT * 0.22)
        self.say("Start small: L and R mark the two ends of the window.", self.band_to(0, 0), FadeIn(self.L), FadeIn(self.R))
        self.say("Remember only what the rule needs: how many of each letter.", *self.panel(0, 0, 1))

    def move(self, left, right, best, color=MINT):
        self.lr = (left, right)
        return [self.band_to(left, right, color),
                self.L.animate.next_to(self.cells[left], DOWN, buff=0.2).shift(LEFT * 0.22),
                self.R.animate.next_to(self.cells[right], DOWN, buff=0.2).shift(RIGHT * 0.22), *self.panel(left, right, best)]

    def step3(self):
        self.say("Move R to take in b. Two kinds: allowed.", *self.move(0, 1, 2))
        self.say("Move R to take in a. Still two kinds.", *self.move(0, 2, 3))
        self.say("Move R to take in c. Three kinds: rule broken!", *self.move(0, 3, 3, RED_))
        self.say("Repair it from the left. Drop a: another a is still inside.", *self.move(1, 3, 3, RED_), dim(self.cells[0]))
        self.say("Still broken, so drop b. Two kinds again: repaired.", *self.move(2, 3, 3), dim(self.cells[1]))

    def step4(self):
        self.say("Measure only when the rule holds. Length 2 does not beat 3.", pulse(self.slots["best"], color=GOLD_))
        self.say("Take in c. Length 3 ties the best.", *self.move(2, 4, 3))
        self.say("Take in c. Length 4 is a new best.", *self.move(2, 5, 4))
        self.say("Done: a c c c, length 4. L and R only ever moved right.", *[mark(c, GOLD_) for c in self.cells[2:]])


class TwoPointers(Lesson):
    values = [1, 3, 4, 8]

    def total(self, a, b, verdict, color):
        return self.note("sum", f"{a} + {b} = {a + b}   {verdict}", DOWN * 1.6, color, 36)

    def step1(self):
        self.cells = row(self.values, 1.15, 0.2, 38).move_to(UP * 0.9)
        self.say("Find two numbers that add up to 7.", FadeIn(self.cells), *self.note("target", "target: 7", UP * 1.95, GOLD_))
        self.grow = arrow(self.cells[0].get_bottom() + DOWN * 0.4, self.cells[3].get_bottom() + DOWN * 0.4, BLUE, 0)
        self.say("The clue: the list is sorted. Going right, numbers only grow.", GrowArrow(self.grow))

    def step2(self):
        self.L, self.R = tag("L", MINT), tag("R", BLUE)
        self.L.next_to(self.cells[0], DOWN, buff=0.12)
        self.R.next_to(self.cells[3], DOWN, buff=0.12)
        self.say("Put L on the smallest number.", FadeOut(self.grow), FadeIn(self.L), mark(self.cells[0], MINT))
        self.say("Put R on the largest number.", FadeIn(self.R), mark(self.cells[3], BLUE))

    def step3(self):
        self.say("Add them: 9. Too big, we want 7.", *self.total(1, 8, "too big", RED_))
        self.say("8 is too big even with the smallest number. So 8 is out: move R left.",
                 at(self.R, self.cells[2]), unmark(self.cells[3]), mark(self.cells[2], BLUE), *self.drop("sum"),
                 then=lambda: [dim(self.cells[3])])
        self.say("Add again: 5. Too small.", *self.total(1, 4, "too small", RED_))
        self.say("1 is too small even with the largest one left. So 1 is out: move L right.",
                 at(self.L, self.cells[1]), unmark(self.cells[0]), mark(self.cells[1], MINT), *self.drop("sum"),
                 then=lambda: [dim(self.cells[0])])

    def step4(self):
        self.say("Add again: 7. That is the target, so stop.", *self.total(3, 4, "found it", MINT), mark(self.cells[1], GOLD_), mark(self.cells[2], GOLD_))
        self.say("If L and R had met first, there would be no such pair.")
        self.say("If you need every different pair, skip over equal neighbours.")


class BinarySearch(Lesson):
    answers = [False] * 5 + [True] * 3

    def reveal(self, i):
        yes = self.answers[i]
        new = T("yes" if yes else "no", 27, MINT if yes else RED_, True).move_to(self.marks[i])
        old, self.marks[i] = self.marks[i], new
        return [FadeOut(old), FadeIn(new), mark(self.cells[i], MINT if yes else RED_)]

    def bound(self, which, i):
        pointer, side = (self.lo, LEFT) if which == "lo" else (self.hi, RIGHT)
        return pointer.animate.next_to(self.marks[i], DOWN, buff=0.2).shift(side * 0.3)

    def step1(self):
        self.cells = row(range(1, 9), 1.05, 0.2).move_to(UP * 0.75)
        self.marks = [T("yes" if a else "no", 27, MINT if a else RED_, True).next_to(c, DOWN, buff=0.2) for a, c in zip(self.answers, self.cells)]
        self.say("What is the first day a machine can finish the job?", FadeIn(self.cells))
        self.say("Too early: no. Late enough: yes.", *[FadeIn(m) for m in self.marks])
        self.cut = DashedLine(UP * 1.6, DOWN * 0.6, color=GOLD_, stroke_width=5).move_to((self.cells[4].get_center() + self.cells[5].get_center()) / 2 + DOWN * 0.3)
        self.say("It switches from no to yes once, and never back. That is the clue.", Create(self.cut))

    def step2(self):
        hidden = [T("?", 27, MUTED, True).move_to(m) for m in self.marks]
        self.say("In real life the answers are hidden, and each check costs time.", FadeOut(self.cut), *[FadeOut(m) for m in self.marks], *[FadeIn(h) for h in hidden])
        self.marks = hidden
        self.lo, self.hi = tag("lo", MINT), tag("hi", BLUE)
        self.lo.next_to(self.marks[0], DOWN, buff=0.2).shift(LEFT * 0.3)
        self.hi.next_to(self.marks[7], DOWN, buff=0.2).shift(RIGHT * 0.3)
        self.say("Goal: the first yes. It is always somewhere from lo to hi.", FadeIn(self.lo), FadeIn(self.hi))

    def step3(self):
        self.mid = tag("mid", GOLD_, up=False).next_to(self.cells[3], UP, buff=0.12)
        self.say("Look in the middle: (1 + 8) / 2, rounded down, is day 4.", FadeIn(self.mid))
        self.say("Can it finish by day 4? No.", *self.reveal(3))

    def step4(self):
        self.say("Day 4 is a no, so days 1 to 4 are all no. Move lo to 5.", self.bound("lo", 4), *[dim(c) for c in self.cells[:4]], *[FadeOut(m) for m in self.marks[:4]])
        self.say("New middle: day 6. Yes!", at(self.mid, self.cells[5]), then=lambda: self.reveal(5))
        self.say("Day 6 might be the first yes, so keep it. Move hi to 6.", self.bound("hi", 5), *[dim(c) for c in self.cells[6:]], *[FadeOut(m) for m in self.marks[6:]])
        self.say("New middle: day 5. No, so move lo to 6.", at(self.mid, self.cells[4]), then=lambda: self.reveal(4))
        self.play(self.bound("lo", 5), dim(self.cells[4]), FadeOut(self.marks[4]), run_time=0.7)
        self.say("lo and hi meet: day 6. Three checks instead of eight.", FadeOut(self.mid), mark(self.cells[5], GOLD_))


class HashMap(Lesson):
    nums = [4, 7, 2, 6]

    def entry(self, i):
        text = T(f"{self.nums[i]}  →  position {i}", 30).move_to([3.9, 0.65 - len(self.entries) * 0.62, 0])
        self.entries.append(text)
        return ReplacementTransform(self.cells[i].text.copy(), text)

    def need(self, x, color=INK):
        return self.note("need", f"10 − {x} = {10 - x}   need {10 - x}", [-3.4, -1.4, 0], color, 34)

    def here(self, i):
        return [at(self.x, self.cells[i])] + ([unmark(self.cells[i - 1])] if i else []) + [mark(self.cells[i], BLUE)]

    def step1(self):
        self.entries = []
        self.cells = row(self.nums, 1.1, 0.16, 36).move_to([-3.4, 0.9, 0])
        self.say("Find two numbers that add up to 10.", FadeIn(self.cells), *self.note("target", "target: 10", [-3.4, 1.95, 0], GOLD_))
        self.x = tag("x", BLUE).next_to(self.cells[0], DOWN, buff=0.12)
        self.say("Standing on 4, only one number would help: 6.", FadeIn(self.x), mark(self.cells[0], BLUE), *self.need(4))
        self.say("So at each number ask: have I already seen the one I need?")

    def step2(self):
        frame = RoundedRectangle(width=4.8, height=3.7, corner_radius=0.15, color=LINE, stroke_width=3).move_to([3.9, 0.1, 0])
        title = T("seen", 30, MINT, True).move_to([3.9, 1.45, 0])
        self.say("Keep a table called 'seen'. Looking something up is one quick step.", Create(frame), FadeIn(title))
        self.say("Store the number and its position, because the answer is two positions.")

    def step3(self):
        self.say("Need 6. The table is empty, so no.", pulse(self.slots["need"], color=GOLD_))
        self.say("Only now store 4. Asking first stops a number pairing with itself.", self.entry(0))
        self.say("Next is 7. Need 3. Not in the table, so store 7.", *self.here(1), *self.need(7), then=lambda: [self.entry(1)])
        self.say("Next is 2. Need 8. Not in the table, so store 2.", *self.here(2), *self.need(2), then=lambda: [self.entry(2)])

    def step4(self):
        self.say("Next is 6. Need 4.", *self.here(3), *self.need(6))
        self.say("4 is in the table, at position 0. Found it!", self.entries[0].animate.set_color(GOLD_), mark(self.cells[0], GOLD_), mark(self.cells[3], GOLD_))
        self.say("The answer is positions 0 and 3.", *self.note("need", "answer: 0 and 3", [-3.4, -1.4, 0], GOLD_, 34))
        self.say("One pass over the list. The price is memory for the table.")


class PrefixSum(Lesson):
    nums = [2, -1, 3]

    def step1(self):
        self.cells = VGroup(*[cell(str(v).replace("-", "−"), 1.1, size=36).move_to([-3 + i * 1.5, 1.4, 0]) for i, v in enumerate(self.nums)])
        self.slotsp = VGroup(*[cell("", 1.1).move_to([-3.75 + i * 1.5, -0.7, 0]) for i in range(4)])
        self.names = VGroup(*[T(f"p[{i}]", 25, MUTED).next_to(c, DOWN, buff=0.14) for i, c in enumerate(self.slotsp)])
        self.say("We want the sum of any stretch without adding it up each time.", FadeIn(self.cells))
        self.say("p[i] is the sum of everything before position i.", FadeIn(self.slotsp), FadeIn(self.names))
        self.p = [T("0", 36, MINT, True).move_to(self.slotsp[0])]
        self.say("Before the first number there is nothing, so p[0] is 0.", FadeIn(self.p[0]))

    def step2(self):
        total = 0
        lines = ["Start at 0, add 2: p[1] is 2.", "From 2, add −1: p[2] is 1.", "From 1, add 3: p[3] is 4."]
        for i, v in enumerate(self.nums):
            total += v
            a = arrow(self.slotsp[i].get_top(), self.slotsp[i + 1].get_top() + LEFT * 0.15, BLUE, 0.02)
            a.put_start_and_end_on(self.cells[i].get_bottom() + DOWN * 0.05, self.slotsp[i + 1].get_top() + UP * 0.05)
            value = T(str(total), 36, MINT, True).move_to(self.slotsp[i + 1])
            self.p.append(value)
            self.say(lines[i], mark(self.cells[i], BLUE), GrowArrow(a), FadeIn(value))
            self.play(unmark(self.cells[i]), FadeOut(a), run_time=0.3)

    def step3(self):
        self.say("Sum of the last two numbers, positions 1 to 2?", mark(self.cells[1], GOLD_), mark(self.cells[2], GOLD_))
        self.say("Take the sum up to the end: p[3] is 4.", mark(self.slotsp[3], MINT), *self.note("calc", "4", [4.4, 0.4, 0], INK, 40))
        self.say("Take away what came before: p[1] is 2.", mark(self.slotsp[1], RED_), *self.note("calc", "4 − 2 = 2", [4.4, 0.4, 0], INK, 40))
        self.say("Check: −1 + 3 = 2. One subtraction, however long the stretch.", pulse(self.cells[1]), pulse(self.cells[2]))

    def step4(self):
        clear = [unmark(c) for c in (*self.cells, *self.slotsp)]
        found = lambda n: self.note("found", f"found: {n}", [4.4, -0.6, 0], GOLD_, 36)
        calc = lambda s: self.note("calc", s, [4.4, 0.4, 0], INK, 34)
        self.say("New question: how many stretches add up to 2?", *clear, *self.note("calc", "target: 2", [4.4, 0.4, 0], INK, 34), *found(0))
        self.say("At each p, look back for an earlier p that is exactly 2 less.")
        self.say("p[1] is 2. Is there an earlier 0? Yes, p[0]. That stretch is just 2.", mark(self.slotsp[1], BLUE), mark(self.slotsp[0], GOLD_), *calc("2 − 2 = 0"), *found(1))
        self.say("p[2] is 1. Is there an earlier −1? No.", unmark(self.slotsp[1]), unmark(self.slotsp[0]), mark(self.slotsp[2], BLUE), *calc("1 − 2 = −1"))
        self.say("p[3] is 4. Is there an earlier 2? Yes, p[1]. That stretch is −1, 3.", unmark(self.slotsp[2]), mark(self.slotsp[3], BLUE), mark(self.slotsp[1], GOLD_), *calc("4 − 2 = 2"), *found(2))
        self.say("Two stretches. Keep a count of each earlier p so looking back is quick.")


class GraphLesson(Lesson):
    points, edges = {}, []

    def build(self):
        self.nodes = {k: node(k, [*p, 0]) for k, p in self.points.items()}
        self.lines = {e: Line(self.nodes[e[0]].get_center(), self.nodes[e[1]].get_center(), color=LINE, stroke_width=4) for e in self.edges}
        return [*[Create(l) for l in self.lines.values()], *[FadeIn(n) for n in self.nodes.values()]]

    def line(self, a, b, color):
        key = (a, b) if (a, b) in self.lines else (b, a)
        return self.lines[key].animate.set_stroke(color, width=8)

    def side(self, key, title, value, y, color=INK):
        anims = []
        if f"{key}_title" not in self.slots:
            anims += self.note(f"{key}_title", title, [4.4, y + 0.5, 0], MUTED, 27)
        return anims + self.note(key, value, [4.4, y, 0], color, 34)


class BreadthFirst(GraphLesson):
    points = {"S": (-6, .2), "1": (-4, 1.4), "2": (-4, -1), "3": (-1.6, 1.4), "4": (-1.6, -1), "G": (.4, .2)}
    edges = [("S", "1"), ("S", "2"), ("1", "3"), ("2", "4"), ("3", "G"), ("4", "G")]

    def waiting(self, *items):
        return self.side("queue", "queue (front first)", "   ".join(items) or "empty", 0.9, BLUE)

    def dist(self, name, d):
        label = T(str(d), 28, GOLD_, True).next_to(self.nodes[name], DOWN if self.points[name][1] < 0 else UP, buff=0.1)
        if name == "S":
            label.next_to(self.nodes[name], UP, buff=0.1)
        return [FadeIn(label), mark(self.nodes[name], MINT)]

    def step1(self):
        self.say("What is the shortest way from S to G?", *self.build())
        self.say("Every link costs the same: one move. BFS needs exactly that.", *[ShowPassingFlash(l.copy().set_color(GOLD_).set_stroke(width=9), time_width=0.6) for l in self.lines.values()], run_time=1.2)

    def step2(self):
        self.say("A queue is a waiting line: first in, first out. Put S in it.", *self.waiting("S"))
        self.say("Mark S now, so it can never join twice. S is 0 moves away.", *self.dist("S", 0))

    def step3(self):
        self.say("Take S out. Its neighbours 1 and 2 are new: 1 move away.", *self.waiting("1", "2"), *self.dist("1", 1), *self.dist("2", 1), self.line("S", "1", MINT), self.line("S", "2", MINT))
        self.say("Take 1 out. Its new neighbour 3 is 2 moves away.", *self.waiting("2", "3"), *self.dist("3", 2), self.line("1", "3", MINT))
        self.say("Take 2 out. Its new neighbour 4 is 2 moves away.", *self.waiting("3", "4"), *self.dist("4", 2), self.line("2", "4", MINT))
        self.say("Everything 1 move away was handled before anything 2 moves away.")

    def step4(self):
        self.say("Take 3 out. It reaches G: 3 moves away.", *self.waiting("4", "G"), *self.dist("G", 3), self.line("3", "G", MINT))
        self.say("The first time you reach G is the shortest way, so you can stop.", *[self.line(a, b, GOLD_) for a, b in [("S", "1"), ("1", "3"), ("3", "G")]], *[mark(self.nodes[n], GOLD_) for n in "S13G"])
        self.say("To visit everything instead, continue until the queue is empty.")


class DepthFirst(GraphLesson):
    points = {"A": (-4.6, 1.5), "B": (-1.8, 1.5), "C": (-3.2, -.4), "D": (.2, -.4), "E": (-6, -.4)}
    edges = [("A", "B"), ("B", "C"), ("C", "A"), ("B", "D"), ("A", "E")]

    def path(self, names):
        return self.side("path", "path I am on", " → ".join(names) or "finished", 1.1, BLUE)

    def visited(self, names):
        return self.side("visited", "visited", "  ".join(names), -0.6, MINT)

    def step1(self):
        self.say("Goal: visit everything you can reach from A.", *self.build())
        self.say("DFS follows one road to its end before it tries another.")
        self.say("A, B and C form a loop. Without care we would circle forever.", *[pulse(self.nodes[n], color=RED_) for n in "ABC"])

    def step2(self):
        self.say("Arrive at A and mark it straight away, before going anywhere.", mark(self.nodes["A"]), *self.path("A"), *self.visited("A"))
        self.say("The mark means: been here, do not come back.")

    def step3(self):
        self.say("A's first unvisited neighbour is B. Go there and mark it.", self.line("A", "B", MINT), mark(self.nodes["B"]), *self.path("AB"), *self.visited("AB"))
        self.say("Go deeper straight away: from B to C.", self.line("B", "C", MINT), mark(self.nodes["C"]), *self.path("ABC"), *self.visited("ABC"))
        self.say("C also touches A, but A is marked. Skip it. The loop is broken.", self.line("C", "A", RED_))

    def step4(self):
        self.say("C has nothing new, so step back to B.", self.line("C", "A", LINE), *self.path("AB"), pulse(self.nodes["B"], color=BLUE))
        self.say("B still has D. Visit it. D is a dead end.", self.line("B", "D", MINT), mark(self.nodes["D"]), *self.path("ABD"), *self.visited("ABCD"))
        self.say("Step back to B, then to A.", *self.path("A"), pulse(self.nodes["A"], color=BLUE))
        self.say("A still has E. Visit it.", self.line("A", "E", MINT), mark(self.nodes["E"]), *self.path("AE"), *self.visited("ABCDE"))
        self.say("Step back again. Nothing is left, so we are done.", *self.path(""))


class Heap(Lesson):
    scores = [5, 2, 9, 7, 8]
    spots = [(3.2, 1.5), (1.7, 0), (4.7, 0), (0.6, -1.5)]

    def settle(self, order, extra=()):
        """Move every ball to its place in the heap and match the links to the size."""
        self.order = order
        anims = [self.balls[v].animate.move_to([*self.spots[i], 0]) for i, v in enumerate(order)]
        for i, link in self.links.items():
            shown = i < len(order)
            if shown != self.link_on[i]:
                self.link_on[i] = shown
                anims.append(link.animate.set_stroke(opacity=1 if shown else 0))
        return [*anims, *extra]

    def push(self, value):
        i = self.scores.index(value)
        ball = node(str(value), self.cells[i].get_center(), 0.45, 32)
        self.balls[value] = ball
        self.add(ball)
        return dim(self.cells[i])

    def drop_ball(self, value):
        self.dropped += 1
        return self.balls[value].animate.move_to([-5.2 + (self.dropped - 1) * 1.1, -1.35, 0]).set_opacity(0.45)

    def step1(self):
        self.balls, self.dropped = {}, 0
        self.cells = row(self.scores, 0.9, 0.12, 32).move_to([-3.7, 1.2, 0])
        self.say("Scores arrive one at a time. What is the 3rd largest?", FadeIn(self.cells))
        self.say("Idea: keep only the best 3. When a 4th comes, throw out the smallest.")
        self.say("So we keep asking one thing: which is the smallest I hold?")

    def step2(self):
        self.links = {i: Line([*self.spots[(i - 1) // 2], 0], [*self.spots[i], 0], color=LINE, stroke_width=4).set_stroke(opacity=0) for i in (1, 2, 3)}
        self.link_on = {1: False, 2: False, 3: False}
        self.add(*self.links.values())
        fade = self.push(5)
        self.say("A min-heap answers that: the smallest is always on top. Put in 5.", fade, *self.settle([5]))
        fade = self.push(2)
        self.say("Put in 2 below it.", fade, *self.settle([5, 2]))
        self.say("2 is smaller than 5, so they swap.", *self.settle([2, 5]))
        fade = self.push(9)
        self.say("Put in 9. The top is 2, the smallest of the three.", fade, *self.settle([2, 5, 9]), then=lambda: [mark(self.balls[2], GOLD_)])

    def step3(self):
        dropped = T("thrown out", 27, MUTED).move_to([-4.65, -0.55, 0])
        fade = self.push(7)
        self.say("Put in 7. Now there are four: one too many.", fade, *self.settle([2, 5, 9, 7]))
        self.say("Throw out the top, 2. The last one, 7, fills the gap.", unmark(self.balls[2]), FadeIn(dropped), then=lambda: [self.drop_ball(2), *self.settle([7, 5, 9])])
        self.say("7 is bigger than 5, so they swap. 5 is on top.", *self.settle([5, 7, 9]), then=lambda: [mark(self.balls[5], GOLD_)])
        fade = self.push(8)
        self.say("Put in 8. Four again.", fade, *self.settle([5, 7, 9, 8]))
        self.say("Throw out the top, 5. The last one, 8, fills the gap.", unmark(self.balls[5]), then=lambda: [self.drop_ball(5), *self.settle([8, 7, 9])])
        self.say("8 is bigger than 7, so they swap. 7 is on top.", *self.settle([7, 8, 9]), then=lambda: [mark(self.balls[7], GOLD_)])

    def step4(self):
        self.say("All scores are in. The heap holds the best three: 7, 8 and 9.", *[pulse(self.balls[v], color=MINT) for v in (7, 8, 9)])
        ring = Circle(0.62, color=GOLD_, stroke_width=6).move_to(self.balls[7])
        self.say("The smallest of the best three is the 3rd largest: 7.", Create(ring), *self.note("ans", "3rd largest = 7", [-3.7, 0.25, 0], GOLD_, 34))
        self.say("With fewer than 3 scores there is no 3rd largest. Check for that.")


class MonotonicStack(Lesson):
    temps = [60, 62, 58, 71]

    def push(self, day):
        plate = cell(f"{self.temps[day]}  (day {day})", 3.0, 0.7, 29).move_to(self.cells[day])
        self.add(plate)
        spot = [4.1, -1.55 + len(self.stack) * 0.82, 0]
        self.stack.append((day, plate))
        return plate.animate.move_to(spot)

    def pop(self, now):
        day, plate = self.stack.pop()
        wait = T(str(now - day), 34, GOLD_, True).move_to(self.answers[day])
        old, self.answers[day] = self.answers[day], wait
        return [FadeOut(plate, shift=RIGHT * 0.6), FadeOut(old), FadeIn(wait)]

    def step1(self):
        self.stack = []
        xs = [-5.6 + i * 1.6 for i in range(4)]
        self.cells = VGroup(*[cell(t, 1.15, size=34).move_to([x, 1.0, 0]) for t, x in zip(self.temps, xs)])
        days = VGroup(*[T(f"day {i}", 25, MUTED).move_to([x, 1.85, 0]) for i, x in enumerate(xs)])
        label = T("days until warmer", 27, MUTED).move_to([-3.2, -0.85, 0])
        self.answers = [T("?", 34, MUTED, True).move_to([x, -1.5, 0]) for x in xs]
        self.say("For each day: how many days until a warmer one?", FadeIn(self.cells), FadeIn(days), FadeIn(label), *[FadeIn(a) for a in self.answers])
        base = Line([2.3, -2.0, 0], [5.9, -2.0, 0], color=MINT, stroke_width=6)
        title = T("still waiting", 29, MINT, True).move_to([4.1, 1.85, 0])
        self.say("Keep a stack: a pile of days still waiting for an answer.", Create(base), FadeIn(title))
        self.say("Day 0 is 60. Nothing warmer yet, so it waits.", self.push(0))

    def step2(self):
        self.now = tag("today", BLUE).next_to(self.cells[1], DOWN, buff=0.12)
        self.say("Day 1 arrives: 62.", FadeIn(self.now), mark(self.cells[1], BLUE))
        self.say("Compare it with the top of the pile. Is 62 warmer than 60? Yes.", mark(self.stack[-1][1], GOLD_))

    def step3(self):
        self.say("So day 0 has its answer: 1 day. Take it off the pile.", *self.pop(1))
        self.say("Day 1 now waits too.", self.push(1), unmark(self.cells[1]))
        self.say("Day 2 is 58. Not warmer than 62, so nothing comes off. It waits on top.", at(self.now, self.cells[2]), mark(self.cells[2], BLUE))
        self.play(self.push(2), unmark(self.cells[2]), run_time=0.7)
        self.wait(0.4)
        self.say("Day 3 is 71. Warmer than 58, so day 2 waited 1 day.", at(self.now, self.cells[3]), mark(self.cells[3], BLUE), then=lambda: self.pop(3))
        self.say("Keep checking: 71 also beats 62, so day 1 waited 2 days.", *self.pop(3))

    def step4(self):
        self.say("The pile is empty, so day 3 joins it.", self.push(3), unmark(self.cells[3]))
        zero = T("0", 34, GOLD_, True).move_to(self.answers[3])
        self.say("No days are left. Day 3 never got a warmer day, so it gets 0.", FadeOut(self.now), FadeOut(self.answers[3]), FadeIn(zero))
        self.say("Each day goes on the pile once and off at most once. That is why it is fast.")


class SpanLesson(Lesson):
    """Shared drawing for lessons on a number line."""
    top = 12

    def x(self, v):
        return -5.6 + v * 11.2 / self.top

    def span(self, a, b, y, label=None, color=BLUE):
        box = RoundedRectangle(width=self.x(b) - self.x(a), height=0.46, corner_radius=0.08, color=color, stroke_width=3, fill_color=color, fill_opacity=0.28)
        text = T(label or f"{a} to {b}", 25)
        group = VGroup(box, text).move_to([(self.x(a) + self.x(b)) / 2, y, 0])
        group.box = box
        return group

    def axis(self, y):
        return VGroup(Line([self.x(0), y, 0], [self.x(self.top), y, 0], color=LINE, stroke_width=3),
                      *[T(str(v), 23, MUTED).move_to([self.x(v), y - 0.28, 0]) for v in range(self.top + 1)])


class Intervals(SpanLesson):
    data = [(5, 8), (1, 3), (10, 12), (2, 6)]
    ys = [1.95, 1.35, 0.75, 0.15]

    def step1(self):
        self.bars = {d: self.span(*d, y) for d, y in zip(self.data, self.ys)}
        self.say("Join the ranges that overlap.", FadeIn(self.axis(-1.85)), *[FadeIn(b) for b in self.bars.values()])
        a, b = self.span(1, 3, -1.2, color=GOLD_), self.span(3, 5, -1.2, color=GOLD_)
        self.say("First ask: if one ends at 3 and another starts at 3, do they overlap?", FadeIn(a), FadeIn(b))
        self.say("In this task both ends count, so touching means overlapping.", pulse(VGroup(a, b), color=GOLD_))
        self.play(FadeOut(a), FadeOut(b), run_time=0.4)

    def step2(self):
        self.say("Sort by where each range starts.", *[self.bars[d].animate.set_y(y) for d, y in zip(sorted(self.data), self.ys)], run_time=1.4)
        self.say("Now a range can only overlap the one we are building right now.")

    def step3(self):
        self.cur = self.span(1, 3, -1.0, color=MINT)
        label = T("result", 25, MINT, True).move_to([-6.45, -1.0, 0])
        self.say("Start the result with the first range, 1 to 3.", TransformFromCopy(self.bars[(1, 3)], self.cur), FadeIn(label), dim(self.bars[(1, 3)]))
        self.say("Next starts at 2. That is before 3, so they overlap. Stretch to 6.", mark(self.bars[(2, 6)], GOLD_),
                 then=lambda: [Transform(self.cur, self.span(1, 6, -1.0, color=MINT)), dim(self.bars[(2, 6)])])
        self.say("Next starts at 5. That is before 6, so stretch to 8.", mark(self.bars[(5, 8)], GOLD_),
                 then=lambda: [Transform(self.cur, self.span(1, 8, -1.0, color=MINT)), dim(self.bars[(5, 8)])])

    def step4(self):
        self.say("Next starts at 10. That is after 8, so there is a gap.", mark(self.bars[(10, 12)], GOLD_))
        new = self.span(10, 12, -1.0, color=MINT)
        self.say("Leave 1 to 8 as it is and start a new range.", TransformFromCopy(self.bars[(10, 12)], new), dim(self.bars[(10, 12)]))
        self.say("Result: 1 to 8, and 10 to 12.", pulse(VGroup(self.cur, new), color=MINT, scale_factor=1.05))


class Backtracking(Lesson):
    spots = {(): (-1.6, 1.95), (1,): (-4.6, 0.75), (2,): (-1.2, 0.75), (3,): (1.2, 0.75), (1, 2): (-5.7, -0.5),
             (1, 3): (-3.6, -0.5), (2, 3): (-1.2, -0.5), (1, 2, 3): (-5.7, -1.75)}

    @staticmethod
    def show(path):
        return "[" + ", ".join(map(str, path)) + "]"

    def visit(self, path):
        """Go down into a new node: add the last choice."""
        self.saved.append(path)
        box = cell(self.show(path), 1.65 if len(path) > 2 else 1.3, 0.62, 28).move_to([*self.spots[path], 0]).set_z_index(2)
        self.boxes[path] = box
        box.box.set_stroke(MINT, width=6).set_fill(tint(MINT), opacity=1)
        anims = [FadeIn(box), *self.state(path)]
        if path:
            parent = path[:-1]
            line = Line([*self.spots[parent], 0], [*self.spots[path], 0], color=LINE, stroke_width=4)
            anims += [Create(line), unmark(self.boxes[parent])]
        return anims

    def back(self, path):
        """Undo the last choice of ``path`` and return to its parent."""
        return [unmark(self.boxes[path]), mark(self.boxes[path[:-1]], GOLD_), *self.state(path[:-1])]

    def state(self, path):
        return self.note("path", self.show(path), [4.6, 0.95, 0], BLUE, 38)

    def step1(self):
        self.boxes, self.saved = {}, []
        self.say("Pick any of 1, 2, 3, or nothing at all. List every way.")
        title = T("path (picked so far)", 27, MUTED).move_to([4.6, 1.55, 0])
        self.say("The state is one list, path. It starts empty.", FadeIn(title), *self.visit(()))
        self.say("The choices are the numbers after the last one picked.")

    def step2(self):
        self.say("Choose 1: add it to path and move down.", *self.visit((1,)))
        self.say("From here only 2 or 3 may follow. That avoids both 1, 2 and 2, 1.")

    def step3(self):
        self.say("Go deeper: choose 2.", *self.visit((1, 2)))
        self.say("Go deeper: choose 3. Nothing is left to add.", *self.visit((1, 2, 3)))
        self.say("Undo: remove 3 and go back up.", *self.back((1, 2, 3)))
        self.say("No choices left here either. Undo 2.", *self.back((1, 2)))
        self.say("path is clean again, so choosing 3 next gives 1, 3 and not 1, 2, 3.", *self.visit((1, 3)))
        self.say("Undo 3, then undo 1. We are back at the start.", *self.back((1, 3)))
        self.play(*self.back((1,)), run_time=0.8)

    def step4(self):
        self.say("The same moves cover the rest: 2, then 2, 3, then 3.", *self.visit((2,)))
        self.play(*self.visit((2, 3)), run_time=0.7)
        self.play(*self.back((2, 3)), run_time=0.6)
        self.play(*self.back((2,)), run_time=0.6)
        self.play(*self.visit((3,)), run_time=0.7)
        self.play(*self.back((3,)), run_time=0.6)
        saved = VGroup(T(f"saved: {len(self.saved)} lists", 30, GOLD_, True), *[T("  ".join(self.show(p) for p in part), 25) for part in (self.saved[:3], self.saved[3:5], self.saved[5:7], self.saved[7:])])
        saved.arrange(DOWN, buff=0.17).move_to([4.6, -0.85, 0])
        self.say("Save a copy of path at every stop: 8 lists in all.", FadeIn(saved))
        self.say("A copy matters: path keeps changing after you save it.")
        cross = Cross(self.boxes[(1, 2, 3)], stroke_color=RED_, stroke_width=6).set_z_index(4)
        self.say("Suppose the sum may not pass 3. Then stop at 1, 2: adding 3 can only break the limit.", mark(self.boxes[(1, 2)], RED_), Create(cross))


class DynamicProgramming(Lesson):
    def fill(self, i, value):
        text = T(str(value), 36, MINT, True).move_to(self.steps[i])
        self.values[i] = text
        return [FadeIn(text), mark(self.steps[i], MINT)]

    def hop(self, a, b, color):
        curve = CurvedArrow(self.steps[a].get_top() + UP * 0.06, self.steps[b].get_top() + UP * 0.06 + LEFT * (0.2 if b - a == 1 else -0.1), angle=-TAU / 5 if b - a == 2 else -TAU / 6, color=color, stroke_width=5, tip_length=0.2)
        return curve

    def step1(self):
        self.values = {}
        self.steps = VGroup(*[cell("", 1.15).move_to([-4.6 + i * 1.75, -1.1 + i * 0.42, 0]) for i in range(5)])
        names = VGroup(*[T(f"dp[{i}]", 26, MUTED).next_to(s, DOWN, buff=0.13) for i, s in enumerate(self.steps)])
        self.say("You climb 1 or 2 stairs at a time. How many ways to reach stair 4?", FadeIn(self.steps))
        self.say("dp[i] means: the number of ways to reach stair i.", FadeIn(names))
        self.say("Say that sentence out loud first. Everything else depends on it.")

    def step2(self):
        self.say("Think about the last move onto stair 4.", mark(self.steps[4], GOLD_))
        self.one, self.two = self.hop(3, 4, BLUE), self.hop(2, 4, MINT)
        self.say("It was either 1 stair, from stair 3...", Create(self.one), mark(self.steps[3], BLUE))
        self.say("...or 2 stairs, from stair 2. There is no other way.", Create(self.two), mark(self.steps[2], MINT))
        self.say("So add the two: dp[i] = dp[i−1] + dp[i−2].", *self.note("rule", "dp[i] = dp[i−1] + dp[i−2]", [-3.4, 1.7, 0], GOLD_, 34))

    def step3(self):
        self.say("The rule looks back, so the first two must be given.", FadeOut(self.one), FadeOut(self.two), *[unmark(s) for s in self.steps[2:]])
        self.say("Stair 0: 1 way, stay where you are. Stair 1: 1 way, one small step.", *self.fill(0, 1), *self.fill(1, 1))
        ways = [1, 1]
        for i in (2, 3, 4):
            ways.append(ways[i - 1] + ways[i - 2])
            a, b = self.hop(i - 1, i, BLUE), self.hop(i - 2, i, BLUE)
            self.say(f"Stair {i}: {ways[i - 1]} + {ways[i - 2]} = {ways[i]}.", Create(a), Create(b))
            self.play(*self.fill(i, ways[i]), FadeOut(a), FadeOut(b), run_time=0.5)

    def step4(self):
        self.say("Answer: 5 ways to reach stair 4.", mark(self.steps[4], GOLD_), self.values[4].animate.set_color(GOLD_))
        self.say("Each stair took one addition, so the work grows in step with n.")
        old = [a for i in range(3) for a in (dim(self.steps[i]), dim(self.values[i]))]
        self.say("Only the last two values are ever needed. You can forget the rest.", *old)


class FastSlow(Lesson):
    spots = {"A": (-5.4, .2), "B": (-3.4, .2), "C": (-1.4, .2), "D": (1, 1.0), "E": (3.4, .2), "F": (1, -.75)}
    order = "ABCDEF"

    def link(self, a, b):
        return arrow(self.nodes[a].get_center(), self.nodes[b].get_center(), LINE)

    def step1(self):
        self.nodes = {k: node(k, [*p, 0]) for k, p in self.spots.items()}
        self.links = VGroup(*[self.link(a, b) for a, b in ["AB", "BC", "CD", "DE", "EF", "FC"]])
        self.say("Does this list ever end, or does it run in a circle?", *[FadeIn(n) for n in self.nodes.values()], FadeIn(self.links))
        self.slow, self.fast = tag("slow", MINT, up=False), tag("fast", BLUE)
        self.slow.next_to(self.nodes["A"], UP, buff=0.12)
        self.fast.next_to(self.nodes["A"], DOWN, buff=0.12)
        self.say("Start two pointers at the first node.", FadeIn(self.slow), FadeIn(self.fast))
        self.say("Each turn, slow moves 1 and fast moves 2.", at(self.slow, self.nodes["B"]), Succession(at(self.fast, self.nodes["B"]), self.fast.animate.next_to(self.nodes["C"], DOWN, buff=0.12)), run_time=1.2)

    def jump(self, pointer, *names):
        return Succession(*[pointer.animate.next_to(self.nodes[n], pointer.side, buff=0.12) for n in names])

    def step2(self):
        self.say("Turn 2: slow to C, fast to E.", self.jump(self.slow, "C"), self.jump(self.fast, "D", "E"), run_time=1.2)
        self.say("Turn 3: slow to D. Fast goes round to C.", self.jump(self.slow, "D"), self.jump(self.fast, "F", "C"), run_time=1.2)
        self.say("Turn 4: slow to E, fast to E. They meet!", self.jump(self.slow, "E"), self.jump(self.fast, "D", "E"), run_time=1.2)
        self.say("Inside the circle fast gains 1 node per turn, so it must catch slow.", mark(self.nodes["E"], GOLD_))
        self.say("If there were no circle, fast would simply reach the end.")

    def step3(self):
        self.say("Where does the circle begin? Send slow back to the start.", at(self.slow, self.nodes["A"]), unmark(self.nodes["E"]))
        self.say("Now both move 1 at a time.", self.jump(self.slow, "B"), self.jump(self.fast, "F"))
        self.say("They meet at C, where the circle begins.", self.jump(self.slow, "C"), self.jump(self.fast, "C"))
        self.play(mark(self.nodes["C"], GOLD_), run_time=0.4)
        self.say("Finding a middle is different: stop when fast hits the end, and read slow.")

    def step4(self):
        old = VGroup(*self.nodes.values(), self.links, self.slow, self.fast)
        self.say("Now try the smallest lists, where fast can fall off the end.", FadeOut(old))
        def line(y, names, text):
            items = VGroup(*[node(n, ORIGIN, 0.36) for n in names], T("end", 27, MUTED)).arrange(RIGHT, buff=0.75)
            items.move_to([-3.6, y, 0], aligned_edge=ORIGIN).align_to([-5.8, 0, 0], LEFT)
            links = VGroup(*[arrow(a.get_right(), b.get_left(), LINE, 0.08) for a, b in zip(items, items[1:])])
            return VGroup(items, links, T(text, 28).align_to([-0.4, 0, 0], LEFT).set_y(y))
        self.say("Empty list: fast is already at the end. No circle.", FadeIn(line(1.5, "", "stop at once")))
        self.say("One node: there is no second step for fast to take. Stop.", FadeIn(line(0.2, "A", "fast.next is missing: stop")))
        self.say("Two nodes: fast lands on the end, slow on B, the second middle.", FadeIn(line(-1.1, "AB", "1 turn, then stop")))
        self.say("So check both fast and fast.next before every move.")


class ListReversal(Lesson):
    def link(self, a, b, color=BLUE):
        return arrow(a, b, color, 0.08)

    def step1(self):
        self.end = T("None", 29, MUTED).move_to([-5.4, 0.2, 0])
        self.nodes = [node(n, [-2.7 + i * 2.7, 0.2, 0], 0.5, 34) for i, n in enumerate("ABC")]
        self.tail = T("None", 29, MUTED).move_to([5.4, 0.2, 0])
        stops = [*self.nodes, self.tail]
        self.links = [self.link(a.get_right(), b.get_left()) for a, b in zip(stops, stops[1:])]
        self.say("Turn A → B → C into C → B → A.", *[FadeIn(n) for n in stops], *[GrowArrow(l) for l in self.links])
        self.prev, self.curr = tag("prev", MINT, up=False), tag("curr", BLUE)
        self.prev.next_to(self.end, UP, buff=0.3)
        self.curr.next_to(self.nodes[0], DOWN, buff=0.12)
        self.say("curr is the node we work on. It starts at A.", FadeIn(self.curr))
        self.say("prev is the part already reversed. So far: nothing.", FadeIn(self.end), FadeIn(self.prev))

    def step2(self):
        self.next = tag("next", GOLD_, up=False).next_to(self.nodes[1], UP, buff=0.12)
        self.say("A's arrow is the only way to reach B.", pulse(self.links[0], color=RED_))
        self.say("So save B first, under the name next.", FadeIn(self.next), mark(self.nodes[1], GOLD_))

    def flip(self, i):
        left = self.nodes[i - 1] if i else self.end
        return Transform(self.links[i], self.link(self.nodes[i].get_left(), left.get_right(), MINT))

    def step3(self):
        self.say("Flip A's arrow so it points back to prev.", self.flip(0), run_time=1)
        self.say("Step forward: prev to A, curr to B.", at(self.prev, self.nodes[0]), at(self.curr, self.nodes[1]), FadeOut(self.next), unmark(self.nodes[1]))
        self.next.next_to(self.nodes[2], UP, buff=0.12)
        self.say("Same again: save C, flip B's arrow, step forward.", FadeIn(self.next))
        self.play(self.flip(1), run_time=0.9)
        self.play(at(self.prev, self.nodes[1]), at(self.curr, self.nodes[2]), FadeOut(self.next), run_time=0.8)
        self.next.next_to(self.tail, UP, buff=0.3)
        self.say("Once more: save None, flip C's arrow, step forward.", FadeIn(self.next))
        self.play(self.flip(2), run_time=0.9)
        self.play(at(self.prev, self.nodes[2]), self.curr.animate.next_to(self.tail, DOWN, buff=0.3), FadeOut(self.next), run_time=0.8)

    def step4(self):
        self.say("curr is None: no nodes are left, so stop.", pulse(self.curr, color=RED_))
        self.say("prev is on C. Return prev: it is the new first node.", mark(self.nodes[2], GOLD_), pulse(self.prev, color=GOLD_))
        self.say("Follow the arrows: C, B, A, None.", LaggedStart(*[pulse(n, color=MINT) for n in (*self.nodes[::-1], self.end)], lag_ratio=0.6), run_time=2.4)
        self.say("Empty list: curr starts as None, so prev, also None, is returned. Correct.")


class Greedy(SpanLesson):
    top = 10
    data = {"A": (1, 3), "B": (2, 5), "C": (4, 6), "D": (5, 8), "E": (7, 9)}

    def step1(self):
        self.bars = {k: self.span(*v, 1.95 - i * 0.62, k) for i, (k, v) in enumerate(self.data.items())}
        self.line = self.axis(-1.6)
        self.say("One room, five meetings. Hold as many as possible, with no overlaps.", FadeIn(self.line), *[FadeIn(b) for b in self.bars.values()])
        self.say("The rule to test: always take the meeting that ends first.", *[pulse(b[1], color=GOLD_) for b in self.bars.values()])
        self.say("They are sorted by end time. A ends first, so take A.", mark(self.bars["A"], MINT))

    def wall_to(self, v):
        return self.wall.animate.set_x(self.x(v))

    def step2(self):
        self.wall = DashedLine([self.x(3), 2.2, 0], [self.x(3), -1.6, 0], color=GOLD_, stroke_width=5)
        self.say("The room is free from 3. This line is all we must remember.", Create(self.wall))
        self.say("B starts at 2, before the line. Skip it.", dim(self.bars["B"]))
        self.say("C starts at 4, after the line. Take it. The line moves to 6.", mark(self.bars["C"], MINT), self.wall_to(6))
        self.say("D starts at 5. Skip it.", dim(self.bars["D"]))
        self.say("E starts at 7. Take it. Three meetings.", mark(self.bars["E"], MINT), self.wall_to(9))

    def step3(self):
        self.say("Why is this safe? Imagine someone has a different plan: B, then E.", FadeOut(self.wall), *[FadeOut(b) for b in self.bars.values()])
        b, e = self.span(2, 5, 0.2, "B"), self.span(7, 9, 0.2, "E")
        plan = T("their plan", 27, MUTED).move_to([-5.2, 0.85, 0])
        self.play(FadeIn(b), FadeIn(e), FadeIn(plan), run_time=0.6)
        a = self.span(1, 3, 1.5, "A", MINT)
        self.say("Swap their first meeting for A.", FadeIn(a))
        self.play(b.animate.shift(DOWN * 1.1).set_opacity(0.25), a.animate.set_y(0.2), run_time=0.9)
        self.say("A ends no later than any other first meeting, so E still fits.", pulse(e, color=MINT))
        self.say("The plan never gets worse. So starting with A is always safe.")
        self.old = VGroup(a, b, e, plan)

    def step4(self):
        self.say("Now test a rule that only sounds good: take the shortest first.", FadeOut(self.old))
        x, y, z = self.span(1, 5, 1.4, "X  4 hours"), self.span(4, 7, 0.6, "Y  3 hours"), self.span(6, 10, -0.2, "Z  4 hours")
        self.play(FadeIn(x), FadeIn(y), FadeIn(z), run_time=0.6)
        self.say("Shortest is Y. It blocks both X and Z: only 1 meeting.", mark(y, RED_), dim(x), dim(z))
        self.say("Taking X and Z gives 2. One example breaks the rule.", dim(y), x.animate.set_opacity(1), z.animate.set_opacity(1))
        self.play(mark(x, MINT), mark(z, MINT), run_time=0.5)
        self.say("If you cannot prove a greedy rule, try to break it like this.")


class Topological(Lesson):
    spots = {"A": (-5.4, .3), "B": (-2.4, 1.4), "C": (-2.4, -.9), "D": (.6, .3)}
    edges = ["AB", "AC", "BD", "CD"]

    def degree(self, name, value):
        pos = self.nodes[name].get_center() + (DOWN if name == "C" else UP) * 0.68
        return self.note(f"in{name}", f"needs {value}", pos, MINT if value == 0 else GOLD_, 26)

    def lists(self, ready, order):
        return self.note("ready", ready or "none", [4.6, 0.95, 0], BLUE, 34) + self.note("order", order or "none", [4.6, -0.75, 0], MINT, 34)

    def take(self, name, targets, ready, order):
        anims = [mark(self.nodes[name], MINT), *self.lists(ready, order)]
        for other, value in targets.items():
            anims += [self.links[name + other].animate.set_opacity(0.15), *self.degree(other, value)]
        return anims

    def step1(self):
        self.nodes = {k: node(k, [*p, 0], 0.42, 30) for k, p in self.spots.items()}
        self.links = {e: arrow(self.nodes[e[0]].get_center(), self.nodes[e[1]].get_center(), BLUE, 0.48) for e in self.edges}
        self.say("Four courses. In what order can you take them?", *[FadeIn(n) for n in self.nodes.values()])
        self.say("An arrow from A to B means: A must come before B.", GrowArrow(self.links["AB"]))
        self.say("Draw every rule. D needs both B and C.", *[GrowArrow(self.links[e]) for e in self.edges[1:]])

    def step2(self):
        self.say("Count the arrows coming into each course.", *self.degree("A", 0), *self.degree("B", 1), *self.degree("C", 1), *self.degree("D", 2))
        titles = VGroup(T("ready now", 27, MUTED).move_to([4.6, 1.5, 0]), T("order", 27, MUTED).move_to([4.6, -0.2, 0]))
        self.say("A needs nothing, so A is ready.", FadeIn(titles), *self.lists("A", ""))

    def step3(self):
        self.say("Take A. Its arrows are done, so B and C now need nothing.", *self.take("A", {"B": 0, "C": 0}, "B   C", "A"))
        self.say("Take B. D still needs one more.", *self.take("B", {"D": 1}, "C", "A  B"))
        self.say("Take C. Now D needs nothing.", *self.take("C", {"D": 0}, "D", "A  B  C"))
        self.say("Take D.", *self.take("D", {}, "", "A  B  C  D"))

    def step4(self):
        self.say("4 courses, 4 taken. Every rule was respected.", pulse(self.slots["order"], color=MINT))
        self.back = CurvedArrow(self.nodes["D"].get_top() + UP * 0.04, self.nodes["B"].get_right() + RIGHT * 0.05 + UP * 0.1, angle=TAU / 6, color=RED_, stroke_width=5, tip_length=0.2)
        self.play(*self.drop("inD"), run_time=0.2)
        self.say("Now add a bad rule: D before B. Start again.", Create(self.back), *[l.animate.set_opacity(1) for l in self.links.values()], *[unmark(n) for n in self.nodes.values()], *self.degree("A", 0), *self.degree("B", 2), *self.degree("C", 1), *self.lists("A", ""))
        self.say("Take A, then C.", *self.take("A", {"B": 1, "C": 0}, "C", "A"))
        self.play(*self.take("C", {}, "", "A  C"), self.links["CD"].animate.set_opacity(0.15), run_time=0.8)
        self.say("Stuck. B waits for D, and D waits for B.", mark(self.nodes["B"], RED_), mark(self.nodes["D"], RED_))
        self.say("Only 2 of 4 were taken. Fewer than all of them means there is a circle.")


class UnionFind(Lesson):
    def place(self, **spots):
        return [self.nodes[k].animate.move_to([*p, 0]) for k, p in spots.items()]

    def attach(self, child, parent):
        a, b = self.nodes[child], self.nodes[parent]
        line = always_redraw(lambda: arrow(a.get_center(), b.get_center(), BLUE, 0.46))
        self.parents[child] = line
        return line

    def edge(self, a, b):
        return self.note("edge", f"link:  {a} – {b}", [4.4, -1.2, 0], GOLD_, 34)

    def size(self, name, value, pos):
        return self.note(f"size{name}", f"size {value}", [pos[0], pos[1] + 0.68, 0], MUTED, 25)

    def step1(self):
        self.parents = {}
        self.nodes = {k: node(k, [-5 + i * 2.2, 1.0, 0], 0.42, 30) for i, k in enumerate("ABCDE")}
        self.say("Links arrive one by one. Who is connected to whom?", *[FadeIn(n) for n in self.nodes.values()])
        self.say("At first everyone is a group of one, and the boss of that group.", *[a for i, k in enumerate("ABCDE") for a in self.size(k, 1, (-5 + i * 2.2, 1.0))])

    def step2(self):
        self.say("The first link is A – B. Ask each one: who is your boss?", *self.edge("A", "B"))
        self.say("A has no one above it, so A is its own boss.", mark(self.nodes["A"], GOLD_))
        self.say("B is its own boss too. Two bosses means two separate groups.", mark(self.nodes["B"], GOLD_))

    def step3(self):
        self.play(*self.drop("sizeB"), run_time=0.2)
        self.add(self.attach("B", "A"))
        self.say("Join them: B now points to A. The group has size 2.", *self.place(B=(-5, -0.4)), *self.size("A", 2, (-5, 1.0)), then=lambda: [unmark(self.nodes["A"]), unmark(self.nodes["B"])])
        self.play(*self.drop("sizeD"), run_time=0.2)
        self.add(self.attach("D", "C"))
        self.say("Link C – D: different bosses, so D points to C.", *self.edge("C", "D"), *self.place(D=(-0.6, -0.4)), *self.size("C", 2, (-0.6, 1.0)))
        self.say("Link B – D. Follow the arrows up: B leads to A, D leads to C.", *self.edge("B", "D"), mark(self.nodes["A"], GOLD_), mark(self.nodes["C"], GOLD_))
        self.play(*self.drop("sizeC"), run_time=0.2)
        self.add(self.attach("C", "A"))
        self.say("Different, so join the bosses: C points to A.", *self.place(C=(-3, -0.4), D=(-3, -1.8)), *self.size("A", 4, (-5, 1.0)), then=lambda: [unmark(self.nodes["A"]), unmark(self.nodes["C"])], run_time=1.1)
        self.say("With unequal sizes, hang the small group under the big one. Paths stay short.")

    def step4(self):
        self.say("Link A – D. Follow D up: D, then C, then A.", *self.edge("A", "D"), LaggedStart(*[pulse(self.nodes[n], color=GOLD_) for n in "DCA"], lag_ratio=0.7), run_time=2)
        self.remove(self.parents["D"])
        self.add(self.attach("D", "A"))
        self.say("Shortcut for next time: point D straight at A.", *self.place(D=(-1, -0.4)))
        self.say("A and D have the same boss: they were already connected.", mark(self.nodes["A"], RED_), mark(self.nodes["D"], RED_))
        self.say("So this link would close a circle. E is still alone: 2 groups.", pulse(self.nodes["E"], color=MINT))


class TrieLesson(Lesson):
    spots = {"": (0, 1.95), "c": (0, 0.95), "co": (0, -0.05), "cod": (0, -1.05), "code": (-1.3, -2.0), "coda": (1.3, -2.0)}

    def grow(self, prefix):
        self.nodes[prefix] = node(prefix[-1], [*self.spots[prefix], 0], 0.36, 30)
        line = Line([*self.spots[prefix[:-1]], 0], [*self.spots[prefix], 0], color=LINE, stroke_width=4)
        return [Create(line), FadeIn(self.nodes[prefix])]

    def step1(self):
        self.nodes = {"": node("", [*self.spots[""], 0], 0.36)}
        self.words = VGroup(T("words", 27, MUTED), T("code", 36, BLUE, True), T("coda", 36, BLUE, True)).arrange(DOWN, buff=0.25).move_to([-4.8, 0.7, 0])
        self.say("Store the words code and coda so that looking up is quick.", FadeIn(self.words))
        self.say("Start with one empty node, the root. Every word begins here.", FadeIn(self.nodes[""]), *self.note("root", "root", [1.0, 1.95, 0], MUTED, 27))

    def step2(self):
        self.say("Add code. There is no c yet, so create it.", *self.grow("c"), pulse(self.words[1], color=BLUE))
        self.say("Then o, then d, then e.", *self.grow("co"))
        self.play(*self.grow("cod"), run_time=0.6)
        self.play(*self.grow("code"), run_time=0.6)
        self.say("Add coda. c, o and d already exist, so just walk along them.", LaggedStart(*[pulse(self.nodes[p], color=MINT) for p in ("c", "co", "cod")], lag_ratio=0.6), pulse(self.words[2], color=BLUE), run_time=1.8)
        self.say("Only a is missing. Create just that one.", *self.grow("coda"))

    def step3(self):
        self.say("Mark the node where each word ends.", mark(self.nodes["code"], GOLD_), mark(self.nodes["coda"], GOLD_), *self.note("legend", "gold = a word ends here", [4.3, 1.5, 0], GOLD_, 27))
        self.say("d has no mark, so cod is only a beginning, not a stored word.", pulse(self.nodes["cod"], color=RED_))

    def result(self, word, text, color):
        old = VGroup(T(f"search: {word}", 32, INK, True), T(text, 28, color)).arrange(DOWN, buff=0.25).move_to([4.4, 0, 0])
        return self.put("search", old)

    def step4(self):
        self.say("Search for cod. Walk c, o, d. The path exists.", *[mark(self.nodes[p], BLUE) for p in ("c", "co", "cod")], *self.result("cod", "beginning: yes", MINT))
        self.say("As a beginning: yes. As a whole word: no, because d has no mark.", *self.result("cod", "whole word: no", RED_))
        self.say("Search for coda. The path exists and it ends on a mark: yes.", mark(self.nodes["coda"], MINT), *self.result("coda", "whole word: yes", MINT))
        self.say("Search for cat. After c there is no a, so stop at once: no.", *[unmark(self.nodes[p]) for p in ("co", "cod")], mark(self.nodes["coda"], GOLD_), mark(self.nodes["c"], RED_), *self.result("cat", "not here: no", RED_))


class BitManipulation(Lesson):
    def bits(self, text, y, label, color=INK):
        cells = row(text, 0.8, 0.12, 34).move_to([0.6, y, 0])
        name = T(label, 32, color, True).move_to([-3.2, y, 0])
        group = VGroup(cells, name)
        group.cells = cells
        return group

    def step1(self):
        a, b = self.bits("100", 1.6, "4"), self.bits("100", 0.6, "4")
        self.say("XOR compares two numbers bit by bit. Same gives 0, different gives 1.", FadeIn(a), FadeIn(b))
        rule = Line([-4, -0.1, 0], [2.3, -0.1, 0], color=LINE, stroke_width=4)
        r = self.bits("000", -0.8, "4 XOR 4", GOLD_)
        self.say("A number with itself: every bit is the same, so the result is 0.", Create(rule), FadeIn(r))
        zero, four = self.bits("000", 0.6, "0"), self.bits("100", -0.8, "4 XOR 0", GOLD_)
        self.say("A number with 0: nothing changes.", FadeOut(b), FadeIn(zero), FadeOut(r), FadeIn(four))
        self.say("So pairs cancel out, and a lone number survives.")
        self.old = VGroup(a, zero, rule, four)

    def step2(self):
        values = [("100", "4"), ("001", "1"), ("100", "4")]
        rows = [self.bits(v, 1.85 - i * 0.92, n) for i, (v, n) in enumerate(values)]
        self.say("In the list 4, 1, 4, which number has no partner?", FadeOut(self.old), *[FadeIn(r) for r in rows])
        total = 0
        acc = self.bits("000", -1.55, "result: 0", GOLD_)
        self.say("Start the result at 0.", FadeIn(acc))
        lines = ["XOR with 4: 000 becomes 100.", "XOR with 1: 100 becomes 101.", "XOR with 4: the two 4s cancel. 101 becomes 001."]
        for r, (bits, _), line in zip(rows, values, lines):
            total ^= int(bits, 2)
            new = self.bits(f"{total:03b}", -1.55, f"result: {total}", GOLD_)
            self.say(line, *[mark(c, BLUE) for c in r.cells], FadeOut(acc), FadeIn(new))
            self.play(*[unmark(c) for c in r.cells], run_time=0.2)
            self.play(dim(r), run_time=0.2)
            acc = new
        self.say("What is left is 1, the number with no partner.", *[mark(c, GOLD_) for c in acc.cells])
        self.old = VGroup(*rows, acc)

    def step3(self):
        five = self.bits("101", 1.3, "5")
        places = VGroup(*[T(f"bit {2 - i}", 23, MUTED).next_to(c, UP, buff=0.1) for i, c in enumerate(five.cells)])
        self.say("Another tool: is bit 2 of the number 5 switched on?", FadeOut(self.old), FadeIn(five), FadeIn(places))
        one = self.bits("001", 0.3, "1")
        self.say("Build a mask. Take 1 and shift it left 2 places: 100.", FadeIn(one))
        mask = self.bits("100", 0.3, "1 << 2", BLUE)
        self.play(FadeOut(one), FadeIn(mask), run_time=0.7)
        rule = Line([-4, -0.35, 0], [2.3, -0.35, 0], color=LINE, stroke_width=4)
        result = self.bits("100", -1.0, "5 AND mask", GOLD_)
        self.say("AND keeps a bit only where both have 1. The mask hides the rest.", Create(rule), FadeIn(result), mark(five.cells[0], GOLD_), mark(mask.cells[0], GOLD_))
        self.say("The result is not 0, so bit 2 is on.", mark(result.cells[0], GOLD_))
        self.old = VGroup(five, places, mask, rule, result)

    def step4(self):
        def line(y, items, colors, size=30):
            return VGroup(*[T(t, size, c, True).move_to([x, y, 0]) for t, c, x in zip(items, colors, (-4.6, 0, 4.4))])
        head = line(1.6, ["", "Python", "Java (32-bit int)"], [MUTED] * 3, 28)
        self.say("The same line can give different answers in different languages.", FadeOut(self.old), FadeIn(head))
        self.say("Shifting −8 right by 1 agrees: −4 in both.", FadeIn(line(0.7, ["−8 >> 1", "−4", "−4"], [BLUE, INK, INK])))
        self.say("Python numbers keep growing. A Java int runs out of room and turns negative.", FadeIn(line(-0.3, ["1 << 31", "2147483648", "−2147483648"], [BLUE, INK, RED_])))
        self.say("Java's >>> fills with zeros. Python does not have it.", FadeIn(line(-1.3, ["−8 >>> 1", "does not exist", "2147483644"], [BLUE, RED_, INK])))
        self.say("Always test a negative number in the language you use.")


LESSON_SCENES = [
    ("ConstraintsScene", "constraints", "Read constraints first", Constraints),
    ("SlidingWindowScene", "window", "Sliding window", SlidingWindow),
    ("TwoPointersScene", "two-pointers", "Two pointers", TwoPointers),
    ("BinarySearchScene", "binary-search", "Binary search", BinarySearch),
    ("HashMapScene", "hash-map", "Hash map lookup", HashMap),
    ("PrefixSumScene", "prefix-sum", "Prefix sums", PrefixSum),
    ("BreadthFirstScene", "bfs", "Breadth-first search", BreadthFirst),
    ("DepthFirstScene", "dfs", "Depth-first search", DepthFirst),
    ("HeapScene", "heap", "Heap", Heap),
    ("MonotonicStackScene", "monotonic-stack", "Monotonic stack", MonotonicStack),
    ("IntervalsScene", "intervals", "Intervals", Intervals),
    ("BacktrackingScene", "backtracking", "Backtracking", Backtracking),
    ("DynamicProgrammingScene", "dp", "Dynamic programming", DynamicProgramming),
    ("FastSlowScene", "fast-slow", "Fast and slow pointers", FastSlow),
    ("ListReversalScene", "reverse-list", "Linked list reversal", ListReversal),
    ("GreedyScene", "greedy", "Greedy choice", Greedy),
    ("TopologicalScene", "topological", "Topological sort", Topological),
    ("UnionFindScene", "union-find", "Union-Find", UnionFind),
    ("TrieScene", "trie", "Trie", TrieLesson),
    ("BitManipulationScene", "bits", "Bit manipulation", BitManipulation),
]

STEP_SCENES = {}
for _name, _id, _title, _base in LESSON_SCENES:
    assert len(HEADINGS[_id]) == 4, f"{_id} needs four steps in src/content.js"
    for _n in (1, 2, 3, 4):
        _step = f"{_name}Step{_n}"
        globals()[_step] = type(_step, (_base,), {"lesson_id": _id, "title": _title, "live_step": _n, "__module__": __name__})
        STEP_SCENES.setdefault(_name, []).append(_step)

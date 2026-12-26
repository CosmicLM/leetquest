# LeetQuest

**Play it: <https://cosmiclm.github.io/leetquest/>**

![Three screens of the app: today's plan, a clip about the sliding window, and building code from blocks](docs/screens.jpg)

> LeetQuest is an independent learning project. It is **not affiliated with, endorsed by, or connected to LeetCode**. "LeetCode" is a trademark of its owner. The app only names some LeetCode problems and links to them.

A phone-first app for learning coding patterns a few minutes a day. It assumes no computer science knowledge. **Start here** teaches how to read code in seven cards. Then come 20 patterns, each in four stages:

1. **Watch**: an everyday picture, four short clips, then two tap questions. Dotted words can be tapped for their meaning.
2. **Build**: put code blocks in order and at the right depth. One block is a tempting mistake.
3. **Fill**: the same code with the key pieces missing.
4. **Write**: an empty editor.

Before you code, short cards explain just the Python that problem needs. When your code passes, the replay stops up to three times and asks **what happens next**.

On first open you choose **Teach me** (all of the above) or **Only practice**: three mixed problems a day, straight to an empty editor, without the pattern's name. The first hint names it. Code must also manage a big input: more than 15 times as long as the model solution on the same device is too slow. You can switch in Settings at any time.

Each pattern has three more **new problems** with the same idea in a different story, and reviews use those first. Once you can write a pattern, the app suggests a **real LeetCode problem** for it. You say how it went, and that decides when the pattern comes back.

Build, Fill and Write run as real Python, so any correct solution passes. Every run is replayed step by step with the values drawn.

"Today" holds up to two reviews, the next new stage, and, once you have watched three patterns, a short round of **Find the pattern**: read a problem, name the pattern, see which words gave it away.

## Run the game

There is no build step and nothing to install. Python in the browser comes from Pyodide, included in `vendor/pyodide/`. Run this in the project folder:

```sh
python -m http.server 4173
```

Open <http://localhost:4173>. Progress is stored in this browser only. A 12-character **save code** (Settings) carries it to another device: the code holds the progress itself, so there is no account and no server.

The app can be installed and works offline after the first visit. Clips are saved as you watch them, or all at once in Settings. Browsers allow installing and offline use only on `localhost` or over HTTPS.

## On an iPhone or iPad

You need iOS 16.4 or newer. Open the link above in Safari, tap Share, then **Add to Home Screen**, and open the app from there before you start. In plain Safari, iOS can delete saved progress after a week without a visit.

## Android app

`android/` wraps the same files in an app that needs no internet. Everything is inside the APK.

```sh
cd android && ./gradlew --offline assembleRelease
cp app/build/outputs/apk/release/app-release.apk ../dist/LeetQuest-1.3.apk
```

Raise `versionCode` and `versionName` in `android/app/build.gradle.kts` for each new version. It is signed with this computer's debug key (`~/.android/debug.keystore`). Updates must use the same key, or Android asks you to uninstall first, which deletes your progress.

## Check it

```sh
python3 tests/test_problems.py   # every solution passes, every wrong block fails
python3 tests/test_teaching.py   # Python cards and "what happens next?" answers are right
python3 tests/test_speed.py      # big inputs: good code passes, slow code is caught
node tests/test_store.mjs        # streak, review dates, daily plan
node tests/test_code.mjs         # save codes survive a round trip and catch typos
```

## Where things are

- `src/problems.js`: the coding problems, blocks, blanks and tests
- `src/more.js`: three more problems per pattern
- `src/py.js`: the Python cards; `src/guess.js`: the "what happens next?" questions
- `src/leet.js`: the LeetCode problems the app links to
- `src/big.js`: the big inputs for Only practice
- `src/spot.js`: the Find the pattern cards
- `src/basics.js`: the Start here cards
- `src/stories.js`, `src/simple.js`: everyday pictures, word meanings, and the sentence under each clip (one per caption in `public/media/captions.json`)
- `src/checks.js`, `src/words.js`: tap questions, headings and clues
- `src/runner.py`: runs and records Python; `src/draw.js` draws the recording
- `src/code.js`: the save codes
- `src/store.js`: XP, streak and reviews; `src/app.js`: the screens
- `sw.js`: offline use. Add new files to its list.

## Render the Manim lessons

Manim Community Edition scenes live in `manim/scenes.py`. Each lesson is one worked example split into four clips, one per walkthrough step, and each clip opens where the previous one ended. Step headings come from `src/content.js`. Rendering also writes the caption times and the zoom area for each clip, which the app uses on small screens.

```sh
uv venv .venv --python 3.14
uv pip install --python .venv/bin/python 'manim==0.22.1'
.venv/bin/python manim/render_all.py
```

Name lessons to render only those (`render_all.py HeapScene`), or add `--draft` for a fast pass that publishes nothing. Before publishing to `public/media/`, `manim/check_clips.py` rejects clips that are blank, frozen, the same as another step, or out of sequence. It cannot judge whether the explanation is right, so watch new clips yourself. After re-rendering, raise `MEDIA` in `src/app.js` so browsers drop their cached copies. Manim requires its native system dependencies; see the [Manim Community installation guide](https://docs.manim.community/en/stable/installation.html).

## Lesson content notes

- The original 15 families are expanded into 19 distinct algorithm lessons because Hash Map/Prefix Sum, BFS/DFS, Fast/Slow/Reversal, and Topological Sort/Union-Find need different decision rules and skeletons.
- Constraint bounds guide complexity estimates; a bound alone does not prove which algorithm fits a particular time limit.
- BFS gives shortest paths only with equal edge costs. Sliding windows need a validity rule that remains maintainable as boundaries move. Interval equality follows the problem's open/closed endpoint convention.
- Interview coverage percentages are omitted because the source gives no dataset or scope for them.

## License

[MIT](LICENSE). Python in the browser is [Pyodide](https://github.com/pyodide/pyodide), included unmodified in `vendor/pyodide/` under the Mozilla Public License 2.0; see [`NOTICE`](vendor/pyodide/NOTICE).

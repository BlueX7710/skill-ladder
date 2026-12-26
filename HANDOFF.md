# Skill Ladder: handoff

Calisthenics skill-tree web app. Repo: github.com/BlueX7710/skill-ladder, branch `main`.
The look is called the Yard: an outdoor training park, sunny in the light theme and at night in the dark one. Its rules are in `source/yard/DESIGN.md`.

## Where to edit

- `source/yard/`: the screens. `kit` (colours, buttons, the athlete), `main` (Today), `skills` (the tree, a ladder, a step), `session` (guided sets, warm-up, level check, the lock), `pages` (Plan, Log, arcade, camera), each a `.js` and a `.css`, plus `body.html` and `meta.json`.
- `source/shared/engine.js`: data and logic. Ladders: `TRACKS`, stick figures: `SP`, difficulty: `LEVEL`, plan links: `GOAL_SUPPORT`, equipment: `NEEDS`. XP: `xpState()`. Trophies and challenge: `funState()`. Mascot: `repSvg()`. Games: `arcOpen()`. The drawing functions in it that a file in `yard/` also has (`renderToday`, `renderTree` and so on) are the first design's and never run.
- `source/shared/vm.js`: what a screen needs to know, worked out from the engine (`ladders()`, `sessionToday()`, `pose()`). `live.js`: layers, toasts, celebrations and live numbers. `boot.js`: what happens on opening. `preview.js`: example progress, only in the version that is checked.
- `source/app-src/`: only for the installable app: `app-shell.html` (Install button, update notice, keeping the fonts), `sw.js` (offline), the manifest and the icons. Raise `CACHE` in `sw.js` when the manifest or an icon changes.
- Generated, never edit: `source/skill-ladder.html` (the whole app in one file, for the Claude artifact), `source/app/`, and `index.html`, `sw.js`, the manifest and the icons at the root.

## How it works

- **No-excuses mode:** `lockDue()`, `renderLock()`, settings in `state.train`, skipped days in `state.skips`, and an Add to Google Calendar link (`calendarUrl()`). The lock applies only to planned days, from the training time on, and one logged set lifts it. Sick or hurt must always let the user out.
- **Passes and off hours:** live-camera passes (`openCam()`, `usePass()`; gym twice a week, out once a day for 2 hours), off hours (`inOff()`, 21:00 to 04:00).
- **Food scanner:** `foodInfo()`; needs the `sample` capability, elsewhere it links to Calorie Ledger. The user chose Claude scanning over an on-device model. No body-fat, weight or calorie numbers: keep it that way.
- **The tree:** a skill's height is its difficulty, harder is higher, and that must stay true when things are moved. `k_park` in `yard/skills.js` holds the numbers.
- **The footer** (`#app-foot`, `#sync` in `yard/body.html`) is one element that moves between Today and Log. Don't draw it again: the app writes its text once, and the Install button lives in it.
- **`android/`:** blocker app, a WebView of the live site plus an accessibility service. `nativeSync()` sends it the schedule; `Rules.java` mirrors `lockDue()`. Never run on a phone yet. Build from a short path: Gradle 8.14.3, `assembleRelease --offline`, JDK and SDK in `%LOCALAPPDATA%\SubXBuild`.

## Checking

- `node source/tools/check.mjs yard` builds the version with example progress, presses every control and photographs every screen in light and dark into `source/shots/yard`. It must end with ALL GOOD. Needs Chrome.
- After the build (see below): `node source/tools/app.mjs .` tries the installable app from a server: a first visit, offline, the Install button and the update notice. It takes under a minute. With `--from <folder>` it first opens the version people have now and updates it, which is how you know that saved progress comes through; `git worktree add ../old HEAD` makes such a folder. The full check can't see any of this.
- Then look at the pictures of what you changed. They are in `source/shots/`.
- The games' loops were stepped by hand in testing. Only the user can play them for real.

## How to publish

1. From the repo root in PowerShell:
   `powershell -ExecutionPolicy Bypass -File source/build-github.ps1`
   Don't pipe it through `Select-Object -First`, which stops the script before it copies the site.
2. Publish `source/skill-ladder.html` to the main artifact, passing its `url` explicitly. It declares `camera`, `sample` (with images), `db` and `user`; leave the declaration alone, because a new one replaces the whole set.
3. Commit and push to `main`. Pages takes about a minute; check that the `app-version` meta tag on https://bluex7710.github.io/skill-ladder/ changed.

The user approves every release: build, put it on the preview, ask, and publish only after they say so.

- Main artifact: https://claude.ai/artifact/451vnBYdQJVh2MRFVyBKQQ
- Preview artifact: https://claude.ai/artifact/1XaRVbbFZEYbrhFCyYsugV (no sync, starts empty)
- Live app: https://bluex7710.github.io/skill-ladder/

## Rules

- Do not deploy to Netlify (user's instruction).
- Always pass `url` when publishing: re-publishing by file path goes to whichever artifact that path last went to. This once put work on the main artifact by mistake.
- `basic: true` and `mob: true` ladders earn XP but stay out of rank, so adding ladders never lowers a rank.
- XP is derived from `levels`, `logs` and `done`, with no ledger. Don't add per-set or daily XP: critics rejected it as gameable and a push toward overtraining.
- Saved progress is in localStorage under `skill-ladder-v1` (a guided session under `skill-ladder-session`). Old saves must keep loading.

## History

- `8f6d2b0` is the last commit with the first design (one file, `source/skill-ladder.html`). To go back to it, restore that commit's files and raise `CACHE` in `sw.js`.
- A longer guide to the first design is in `git show 7d800da:HANDOFF.md`. What it says about training, ladders and figures still holds; its file layout does not.

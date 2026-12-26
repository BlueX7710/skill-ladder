# Skill Ladder

A calisthenics skill tree with guided workouts, mastery tracking and a weekly training plan.

**Open the app:** https://bluex7710.github.io/skill-ladder/

On Android, open the link in Chrome, scroll to the end of **Today** and tap **Install app** (or use Chrome's own menu). Progress is saved on your phone. To move it between devices, use **Log → Backup and restore**.

## Repository layout

- The **root** of this repository is the published app that GitHub Pages serves: `index.html`, `sw.js`, `manifest.webmanifest` and the icons. These files are generated, so don't edit them by hand.
- **`source/`** holds the files to edit:
  - `yard/`: the screens, how they look and how they are drawn.
  - `shared/`: the exercises, the logic and saving.
  - `app-src/`: install, offline and update support plus the icons.
  - `tools/`: the build and the checks. They need [Node](https://nodejs.org).
  - `skill-ladder.html`: the whole app in one file, generated.
- **`HANDOFF.md`** explains how everything fits together and how to publish an update. Start there when continuing work with Claude.

## Updating

```powershell
powershell -ExecutionPolicy Bypass -File source/build-github.ps1
git add -A
git commit -m "Describe the change"
git push
```

GitHub Pages redeploys in about a minute, and the installed app picks up the new version the next time it opens.

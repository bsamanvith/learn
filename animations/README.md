# Animations: videos made with code

This folder makes **videos** (MP4 files) by writing code, the way 3Blue1Brown makes his maths videos.
It's separate from the site's interactive widgets (`subjects/*/widgets/`, reviewed on `/animations/`):
a widget is something you play with in the browser, a video here is something you watch.

```
animations/
  setup.sh          installs everything (safe to run again)
  doctor.sh         says what's installed and what's missing
  scripts/manim.sh  renders a Manim scene from any folder
  manim/            Python videos (Manim Community Edition)
    scenes/         one .py file per video idea; palette.py has the site's colours
    media/          rendered videos land here (not committed)
  remotion/         React videos (Remotion)
    src/Root.tsx    the list of videos; each one is a React component
    out/            rendered videos land here (not committed)
```

## First time on a Mac

```bash
animations/setup.sh
```

```bash
animations/doctor.sh
```

That installs Manim and Remotion. Equations in Manim look best with LaTeX (a typesetting program).
Scenes still render without it, with formulas as plain text. To add it (about 300 MB, no password needed):

```bash
animations/setup.sh --latex
```

## Make a video

**Manim** (Python, best for maths):

```bash
animations/scripts/manim.sh scenes/gradient_descent.py GradientDescent -ql
```

`-ql` is a quick low-quality draft (480p). Use `-qh` for 1080p, or `-s` to save just the last frame as a PNG.
The video lands in `animations/manim/media/videos/gradient_descent/480p15/GradientDescent.mp4`.

**Remotion** (React, best for titles, captions and polished motion graphics):

```bash
cd animations/remotion && npx remotion studio
```

That opens a preview in the browser with a timeline you can scrub. To make the MP4:

```bash
cd animations/remotion && npx remotion render LossCurve out/loss-curve.mp4
```

## Which tool for what

| Tool | Language | Good at | In this repo |
|---|---|---|---|
| **Manim Community Edition** | Python | Maths: equations morphing, graphs, geometry, vectors, 3D surfaces | installed, `manim/` |
| **ManimGL** | Python | The same, with a live interactive window. It's Grant Sanderson's (3Blue1Brown's) own version, which he changes for his videos | not installed, see below |
| **Remotion** | React + TypeScript | Title cards, captions, charts, anything you'd build as a web page, data-driven videos | installed, `remotion/` |
| **Motion Canvas** | TypeScript | Code-driven explainers with a live editor, timed to a voiceover | not installed |

Start with **Manim CE** for anything mathematical. It has the documentation, a stable API and a big community,
and it's what most "3Blue1Brown-style" tutorials use. Reach for **Remotion** when the video is more design than
maths, or when you want to reuse web skills (CSS, SVG, React components). The two combine well: render a maths
scene in Manim, then drop the MP4 into a Remotion video with `<OffthreadVideo>` for titles and captions.

### About ManimGL

3Blue1Brown's videos are made with [ManimGL](https://github.com/3b1b/manim) (`pip install manimgl`, command
`manimgl`). Manim Community Edition began as a fork of it in 2020. The two look alike but aren't compatible:
imports differ (`from manimlib import *` vs `from manim import *`), and so do some class names and the CLI.
Code you find online works in only one of them, so check the import line first. We use CE because it's documented,
versioned and doesn't need OpenGL. If you ever want ManimGL, install it in its own environment so it can't clash:

```bash
uv venv /tmp/manimgl-env && uv pip install --python /tmp/manimgl-env/bin/python manimgl
```

### About Remotion's licence

Remotion is free for individuals and for companies of up to three people; bigger companies need a paid licence.
Personal learning videos are covered. Details: https://www.remotion.dev/license

## How it fits the repo

- Remotion has its **own** `package.json` and `package-lock.json`, installed with npm. It is deliberately not in
  `pnpm-workspace.yaml`, so the site's install and CI never download Remotion or its browser.
- Manim lives in its own `.venv` made with `uv`. Nothing here touches the site build.
- Rendered videos are gitignored. To put one on the site, render it with `-qh`, copy the MP4 next to the chapter
  that uses it, and keep it small (a few MB).
- Both tools use the site's dark-theme colours: `manim/scenes/palette.py` and `remotion/src/palette.ts`.

## For Claude

Two project skills teach agents how to work here: `.claude/skills/manim-video/` and `.claude/skills/remotion-video/`.

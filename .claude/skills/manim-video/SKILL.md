---
name: manim-video
description: Make or edit a 3Blue1Brown-style maths video (MP4) in Python with Manim Community Edition, in animations/manim/. Use when asked to render, animate or make a video of an equation, graph, proof, geometry or algorithm with Manim. Not for the site's interactive HTML widgets or the /animations/ widget review page (that's learn-and-create), and not for React videos (that's remotion-video).
---

# Making videos with Manim

The owner is learning web and animation tooling as they go. Explain commands in plain words and give the
exact command to run. Read `animations/README.md` once for the layout.

## Setup and check

```bash
animations/doctor.sh                 # what's installed
animations/setup.sh --manim          # installs Manim CE into animations/manim/.venv (idempotent)
animations/setup.sh --latex          # optional: TinyTeX, so tex() renders real LaTeX
```

Never `pip install` into the system Python. The pinned version is in `animations/manim/requirements.txt`.

## The loop

1. **Write** a scene in `animations/manim/scenes/<topic>.py`. One file per idea; a file may hold several `Scene` classes.
2. **Draft** at low quality, from any folder:
   ```bash
   animations/scripts/manim.sh scenes/<topic>.py <SceneClass> -ql
   ```
3. **Look at it.** Save the last frame with `-s` and open the PNG with the Read tool, or pull frames out of the MP4:
   ```bash
   animations/scripts/manim.sh scenes/<topic>.py <SceneClass> -s -ql
   ffmpeg -v error -y -ss 3 -i animations/manim/media/videos/<topic>/480p15/<SceneClass>.mp4 -frames:v 1 /tmp/frame.png
   ```
   Check for overlapping labels, text off the edge, and colours that vanish on the dark background.
   `ffprobe -v error -show_entries format=duration -of csv=p=0 <file>.mp4` gives the length.
4. **Final** render with `-qh` (1080p) only when the draft is right. Output is in `animations/manim/media/` (gitignored).
5. Add the scene to the table in `animations/manim/scenes/README.md`.

## House style

- Colours come from `scenes/palette.py` (the site's dark theme): `INK` text and curves, `MUTED` axes and guides,
  `DATA` data, `ACCENT` the one thing to look at, `GOOD`/`BAD` for right/wrong. Don't use Manim's `BLUE`, `YELLOW`.
  The background is set in `animations/manim/manim.cfg`.
- Equations go through `tex(latex, plain)` from `palette.py`, not `MathTex` directly. It uses LaTeX when installed and
  falls back to `Text(plain)` otherwise, so scenes render on any machine. Give a readable `plain` with Unicode (`η`, `′`, `←`).
- Intuition first: show the picture, then the formula. Keep about one idea per 5–10 seconds, and `self.wait()` after a reveal.
- Check every number you show against Python (`.venv/bin/python -c ...`), as the rest of the repo does.

## Manim CE essentials

```python
from manim import *                       # CE. `from manimlib import *` is ManimGL: different library
from palette import INK, MUTED, ACCENT, tex

class Example(Scene):                     # ThreeDScene for 3D, MovingCameraScene to zoom/pan
    def construct(self):
        ax = Axes(x_range=[-3, 3, 1], y_range=[0, 9, 3], x_length=8, y_length=5,
                  axis_config={"color": MUTED, "include_tip": False})
        f = ax.plot(lambda x: x**2, color=INK)
        self.play(Create(ax), Create(f))  # Create/Write/FadeIn bring things in
        k = ValueTracker(-2)              # a number you can animate
        dot = always_redraw(lambda: Dot(ax.c2p(k.get_value(), k.get_value()**2), color=ACCENT))
        self.add(dot)
        self.play(k.animate.set_value(2), run_time=2)   # .animate animates any method call
        eq = tex(r"y = x^2", "y = x²").to_corner(UR)
        self.play(Write(eq))
        self.play(TransformMatchingShapes(eq, tex(r"y' = 2x", "y′ = 2x").to_corner(UR)))
        self.wait()
```

- Placement: `.to_edge(UP)`, `.to_corner(UL)`, `.next_to(obj, DOWN)`, `.shift(RIGHT*2)`, `VGroup(a, b).arrange(DOWN)`.
- `ax.c2p(x, y)` turns graph coordinates into screen points. The screen is about 14.2 × 8 units, centred on 0.
- `Transform(a, b)` morphs a into b (a keeps its name); `ReplacementTransform` swaps them. To morph one equation into
  another, use `TransformMatchingShapes`: it works on both LaTeX and the plain-text fallback. `TransformMatchingTex`
  fails with an `AssertionError` when `tex()` has fallen back to `Text`.
- `always_redraw(lambda: ...)` rebuilds an object every frame, for labels and dots that follow a `ValueTracker`.
- Text: `Text("...", font_size=36)`. Text with inline maths: `Tex(r"slope $m$")` (LaTeX only).

## Gotchas

- **Code online is often ManimGL** (3Blue1Brown's own version). Signs: `from manimlib import *`, `ShowCreation`,
  `self.embed()`, `manimgl` command. Port it (`ShowCreation` → `Create`, `TexText` → `Tex`) instead of installing ManimGL.
- `LaTeX error converting to dvi` means LaTeX is missing or lacks a package: use `tex()` with a plain fallback, or ask the
  owner to run `animations/setup.sh --latex`. Installing it is their call (about 300 MB).
- Renders are cached in `media/`. If an edit doesn't show up, add `--disable_caching`.
- Don't commit anything under `media/`. To use a video on the site, render `-qh`, keep it to a few MB, and place it
  beside the chapter that uses it.
- Run from the repo through `animations/scripts/manim.sh`; it picks up `manim.cfg` and the `.venv`.

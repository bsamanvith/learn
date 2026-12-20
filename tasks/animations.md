# Animations: code-driven videos

Videos (MP4) made with code, in `animations/`: Manim Community Edition for maths scenes, Remotion for React motion
graphics. Separate from the site's interactive widgets. Agent skills: `.claude/skills/manim-video/`,
`.claude/skills/remotion-video/`.

## ANIM-1 Set up Manim and Remotion with setup scripts, examples and skills
- status: done
- owner: Set up local animation tools
- files: animations/, .claude/skills/manim-video/, .claude/skills/remotion-video/
- next: none
- updated: 2026-12-20

`animations/setup.sh` installs both (idempotent), `animations/doctor.sh` checks them. Example scenes render:
Manim `Hello` and `GradientDescent`, Remotion `TitleCard` and `LossCurve`.

## ANIM-2 Install LaTeX so Manim renders real equations
- status: done
- owner: Set up local animation tools
- files: animations/setup.sh
- next: none
- updated: 2026-12-20

Installed with `animations/setup.sh --latex` (TinyTeX in ~/Library/TinyTeX, TeX Live 2026). `doctor.sh` shows latex
and dvisvgm ok, and `GradientDescent` renders with real MathTex.

## ANIM-3 Use rendered videos in chapters
- status: open
- owner: none
- next: Pick a first chapter (gradient descent is a good fit), render its scene at -qh, decide how the site embeds MP4s (file size, light/dark theme), and add it.
- updated: 2026-12-20

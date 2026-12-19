---
name: remotion-video
description: Make or edit a video (MP4 or PNG still) written in React and TypeScript with Remotion, in animations/remotion/. Use for title cards, captions, intros, data-driven charts and motion graphics, or for wrapping a Manim render with titles. Not for the site's interactive widgets or the /animations/ widget review page (that's learn-and-create), and not for equation-heavy maths scenes (that's manim-video).
---

# Making videos with Remotion

Remotion turns React components into video: each frame is a web page drawn at frame number N, screenshotted by a
headless browser, then encoded with ffmpeg. The owner is new to web tooling, so explain in plain words and give exact
commands. Read `animations/README.md` once for the layout.

## Setup and check

```bash
animations/doctor.sh
animations/setup.sh --remotion       # npm ci in animations/remotion (idempotent)
```

Remotion has its **own** `package.json` and `package-lock.json` and uses **npm**. Don't add it to `pnpm-workspace.yaml`
and don't run pnpm there. All `remotion` and `@remotion/*` packages must be the **same exact version** (no `^`).
Upgrade with `npx remotion upgrade`, then `npx remotion versions` to confirm they match.

## The loop

All commands run from `animations/remotion/`.

1. **Write** a component in `src/<Name>.tsx`, and register it in `src/Root.tsx` as a `<Composition id="Name" ...>`
   with `durationInFrames`, `fps` (30), `width`/`height` (1920 × 1080) and `defaultProps` if it takes props.
2. **Typecheck:** `npx tsc`.
3. **Look at it.** Render single frames as PNGs and open them with the Read tool:
   ```bash
   npx remotion still <Id> out/check.png --frame=45
   ```
   Try the start, the middle and the last frame. The owner can scrub the timeline themselves with `npx remotion studio`.
4. **Render:**
   ```bash
   npx remotion render <Id> out/<name>.mp4
   npx remotion render TitleCard out/t.mp4 --props='{"title":"Bayes","subtitle":"Updating beliefs"}'
   ```
   `out/` is gitignored. Check the result with `ffprobe -v error -show_entries format=duration:stream=width,height -of csv=p=0 out/<name>.mp4`.

## The one rule: frames are pure

What's drawn must depend only on `useCurrentFrame()` and props, because frames render out of order and in parallel.

- No `useState` timers, `setTimeout`, CSS `transition`/`animation`, or `Math.random()`. Use `random("seed")` from `remotion`.
- Animate with `interpolate` and `spring`:
  ```tsx
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const opacity = interpolate(frame, [0, 20], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pop = spring({frame: frame - 10, fps, config: {damping: 200}});   // 0 → 1, starts at frame 10
  ```
  Always clamp `interpolate`, or values run past their ends. `Easing.inOut(Easing.cubic)` smooths it.
- Layout: `<AbsoluteFill>` is a full-frame layer; stack them. `<Sequence from={30} durationInFrames={60}>` shows a child
  for a time window, and inside it `useCurrentFrame()` restarts at 0. `<Series>` plays children back to back.
- Assets go in `animations/remotion/public/` and load with `staticFile('name.png')`. Use `<Img>`, `<OffthreadVideo>` and
  `<Audio>` from `remotion` (not raw `<img>`/`<video>`), so the renderer waits for them to load.
- Drawing: plain SVG works well (see `src/LossCurve.tsx`, which draws a path with `pathLength` + `strokeDashoffset`).
  Precompute data outside the component; inside, only map frame → picture.

## House style

- Colours and fonts from `src/palette.ts` (the site's dark theme). `accent` is for the one thing to look at.
- Keep text large (body ≥ 40 px at 1080p) and on screen long enough to read twice.
- Numbers shown must be computed, not typed in by hand.

## Combining with Manim

Render the maths in Manim (`manim-video` skill), copy the MP4 into `animations/remotion/public/`, and play it inside a
composition with `<OffthreadVideo src={staticFile('scene.mp4')} />` under a `<TitleCard>` sequence.

## More help

- Docs: https://www.remotion.dev/docs (or query Context7 for `/websites/remotion_dev`).
- Remotion publishes its own agent skills. If the owner wants them: `npx remotion skills add` in `animations/remotion/`
  (it adds files under `.claude/skills/`; review before committing).
- Licence: free for individuals and companies of up to three people (https://www.remotion.dev/license).

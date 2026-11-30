# UI verifier

Keeping every page visibly right: the visual check in CI (`site/visual/check.mjs` + `pages.json`,
run by `.github/workflows/pages.yml`), the screenshot judge loop, and the checklist in
`principles/page-anatomy.md`. Owning thread: "Fix the Atlas and review the site's UI".

## UI-1 Finish and merge the display-maths fixes
- status: open
- owner: none
- files: branch claude/project-thread-wrua3w (commit 58e2f7a "WIP (paused): display-maths fixes and checks"), pnpm-workspace.yaml
- next: Merge main into the branch, run `pnpm build` and the visual check, look at the screenshots, open a PR and merge it.
- updated: 2026-11-30

rehype-katex used KaTeX 0.16 (class `sizing`) while the site loads 0.19 CSS (`katex-sizing`), so
superscripts and fractions in markdown text rendered full size. The fix is `overrides: katex: 0.19.0`
in pnpm-workspace.yaml, plus checks; paused before the full visual check.

## UI-2 Add the chapter page types to the visual check
- status: open
- owner: none
- files: site/visual/pages.json
- next: Make sure pages.json has at least one chapter of each kind (text-only, with tour, with exam bank, paper) at desktop and phone, so a broken layout on any of them fails CI.
- updated: 2026-11-30

## UI-3 Plan the Map for 3000+ chapters
- status: open
- owner: none
- files: site/src/lib/atlas.ts, site/src/scripts/atlas.ts
- next: The judge expects the Map's per-lane card grid to break first near 3000 chapters. Sketch sub-areas or an overview level, run it past the judge loop, then build.
- updated: 2026-11-30

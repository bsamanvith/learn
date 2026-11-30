# Site UI/UX: open and next tasks

Workstream: the site's look and layout, the Atlas, chapter pages and the visual check (`site/visual/`).
Owner thread: "Fix the Atlas and review the site's UI". How pages are verified: `principles/page-anatomy.md`
("UI/UX checklist"). Run `pnpm -C site build && node site/visual/check.mjs --shots /tmp/shots` before
and after any page change.

**How to use this file.** Pick an `open` task, set it to `in-progress` with the date in your first commit for it,
and set it to `done` with the PR link when that PR merges. Add new rows at the end with the next free id.

| id | status | files / pages | next step | updated | owner | pr |
|---|---|---|---|---|---|---|
| ui-01 | done | `site/visual/check.mjs`, `pnpm-workspace.yaml` | Display maths: KaTeX pinned to 0.19 for build-time rendering (0.16 markup + 0.19 CSS drew superscripts and fractions full size); wide equations fit or scroll with a hint; raw-TeX, broken-inline, squeezed and overflow checks. Also renders maths on the problem book index (it showed raw TeX) and fits it on problem pages, via the shared `site/src/scripts/fit-math.ts`. Landed with this file. | 2026-11-30 | none | #120 |
| ui-02 | in-progress | `site/src/lib/atlas.ts`, `site/src/scripts/atlas.ts` | The Atlas Map's per-lane grid of area cards breaks first as the library grows (~3000 chapters). Add an overview level above areas or split big areas into sub-areas; rerun the judge loop. | 2026-11-30 | Site UI ledger | |
| ui-03 | in-progress | `site/src/scripts/atlas.ts` (All chapters) | On desktop the area groups move between columns from step to step. Consider a fixed column order per area, or a "by area" toggle. Judge marked it non-blocking. | 2026-11-30 | Site UI ledger | |
| ui-04 | in-progress | Map cards in `site/src/pages/atlas.astro` | Cards with one-line titles leave ~60px of blank space above the bar. Size rows to content, or show a one-line area description there. | 2026-11-30 | Site UI ledger | |
| ui-05 | in-progress | `site/src/scripts/atlas.ts` (All chapters, desktop) | Highlight the current step in the sticky jump bar while scrolling. | 2026-11-30 | Site UI ledger | |
| ui-06 | in-progress | `site/src/components/ChapterPage.astro`, `site/src/styles/learn.css` | Inline formulas on desktop may still break after = or + (KaTeX's normal behaviour); the check only flags breaks on phones. Decide whether desktop should keep short formulas on one line too. | 2026-11-30 | Site UI ledger | |
| ui-07 | in-progress | `curriculum/chapters/**/*.html` | A `<` followed by a letter inside $…$ in hand-written HTML is read as a tag. Five cases were fixed with `\lt`; add a validator rule in `tools/` so new ones fail at build. | 2026-11-30 | Site UI ledger | |
| ui-08 | in-progress | `site/visual/pages.json` | Every new page type gets an entry; new interactive controls get a `steps` entry (`click`/`visible`/`clear`). | 2026-11-30 | Site UI ledger | |

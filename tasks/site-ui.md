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
| ui-02 | done | `site/src/lib/atlas.ts`, `site/src/scripts/atlas.ts` | none | 2026-11-30 | Site UI ledger | #128 |
| ui-03 | done | `site/src/scripts/atlas.ts` (All chapters) | none | 2026-11-30 | Site UI ledger | #128 |
| ui-04 | done | Map cards in `site/src/pages/atlas.astro` | none | 2026-11-30 | Site UI ledger | #128 |
| ui-05 | done | `site/src/scripts/atlas.ts` (All chapters, desktop) | none | 2026-11-30 | Site UI ledger | #128 |
| ui-06 | done | `site/src/components/ChapterPage.astro`, `site/src/styles/learn.css` | none | 2026-12-02 | Site UI ledger | #170 |
| ui-07 | done | `curriculum/chapters/**/*.html` | none | 2026-12-02 | Site UI ledger | #170 |
| ui-08 | open | `site/visual/pages.json` | For each new page type, add a representative route. Script each new control and assert its visible result. | 2026-12-02 | none | #170 |

### Atlas verification · [#128](https://github.com/bsamanvith/learn/pull/128)

Subjects open into six-area pages. Cards fit their contents. The chapter index filters by area while retaining global prerequisite steps, and the sticky jump bar follows the visible step. The Atlas matrix passed all 32 desktop/phone and light/dark views. A separate rendered fixture with 3,000 chapters across 60 areas passed the overview and pagination in all eight views. The independent screenshot review scored legibility 8, hierarchy 9, next action 9, polish 8 and phone use 8 out of 10. The follow-up widens filtered titles and keeps jumped-to steps expanded.

### Maths and visual coverage · [#170](https://github.com/bsamanvith/learn/pull/170)

Short inline formulae stay together on desktop and phone. Long formulae can wrap at KaTeX breakpoints. The validator reports the file and line for a raw less-than followed by a letter in chapter HTML maths. It caught the unescaped index comparison in the Bonferroni inequality.

The visual manifest covers the playground filter, standalone lab, problem-book directory, chapter and book simulation pages, and expired sign-in callback. The published-course case follows the bundled Moon course from the catalog, opens an answer and advances its phase animation. The runner checks HTTP status and exercises the Atlas filters, pager and sticky step jump. Keep ui-08 open for future page types and controls.

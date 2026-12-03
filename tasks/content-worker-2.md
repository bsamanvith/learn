# Content worker 2: probability and information theory

Owner: content worker 2, branch `claude/project-thread-mcp377`. Scope: `math/probability/**`, `math/information/**`, and the
exam banks `curriculum/exams/{probability,statistics,information}.yaml`. Statistics chapters belong to the stats/causal writer.

Status is `open`, `in-progress` or `done`. To take a task, set it to `in-progress` with your name and the date. When you finish, set
it to `done` with the PR number.

Every chapter in `math/probability` and `math/information` now has status `written` (checked 2026-11-30).

## Done

| id | status | chapters / files | result | updated |
|---|---|---|---|---|
| CW2-01 | done | Eight early probability chapters and their exercise sheets | Replaced old book references with chapter and practice links. Local exercise numbers retain their solution links, and legacy fragments still resolve. PR #130. | 2026-11-30 |
| CW2-02 | done | History and intuition exercise sheets | Each now has 13 exercises, including a new core and stretch problem. Verified the answers by exact enumeration in Python. PR #130. | 2026-11-30 |
| CW2-03 | done | Opening probability tours in `beginnings.js` | Reviewed all eight modes in Chrome at 390 px in dark mode. Shortened pane labels to fit. PR #130. | 2026-11-30 |
| CW2-04 | done | Seven standalone probability widgets | Recorded seven keep decisions with individual notes after exercising their controls. Corrected prediction locking, biased-round probabilities, area-estimate wording and grid contrast. PR #130. | 2026-11-30 |
| CW2-10 | done | counting, inclusion-exclusion, story-proofs, sample-spaces | Brought up to the written standard: tour, scene (`basics.js`: ctplay, ieplay, spplay, ssplay), 6 checks, references and fun facts. PR #107. | 2026-11-30 |
| CW2-11 | done | meanings, history, intuition | Same upgrade, with scenes in `beginnings.js` (mnplay, hsplay, inplay). PR #107. | 2026-11-30 |
| CW2-12 | done | `curriculum/exams/{probability,statistics,information}.yaml` | Exam banks. PR #105. | 2026-11-29 |
| CW2-13 | done | probability and information chapters, batches 1–8 | 38 chapters written (PRs #24, #30, #35, #80, #91, #99, #101, #104). | 2026-11-29 |

## Conventions for whoever picks this up

- Scene files are found by the regex `register("name"`. A local helper must therefore be called `register`, not something else.
- Every `requires` edge needs a `<Ref to="…">` in the tour or text. Use plain links for chapters further on.
- Write `-((x - m) ** 2)`, not `-(x - m) ** 2`. Run `node --check` on every scene file.
- After changing remark plugins, delete `site/node_modules/.astro/data-store.json` before building.
- Don't use `$` for money in tours or checks, because KaTeX reads it as math. Use £.

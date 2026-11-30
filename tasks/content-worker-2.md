# Content worker 2: probability and information theory

Owner: content worker 2, branch `claude/project-thread-mcp377`. Scope: `math/probability/**`, `math/information/**`, and the
exam banks `curriculum/exams/{probability,statistics,information}.yaml`. Statistics chapters belong to the stats/causal writer.

Status is `open`, `in-progress` or `done`. To take a task, set it to `in-progress` with your name and the date. When you finish, set
it to `done` with the PR number.

Every chapter in `math/probability` and `math/information` now has status `written` (checked 2026-11-30).

## Open

CW2-01 through CW2-03 are claimed by the probability-ledger worker on 2026-11-30.

| id | status | chapters / files | next step | updated |
|---|---|---|---|---|
| CW2-01 | in-progress | `math/probability/{meanings,history,intuition,sample-spaces,counting,inclusion-exclusion,story-proofs,axioms}/text.md` and their `problems/exercises.md` | Replace the old book numbering ("Chapter 1.3", "Exercise 0.2.9", "Part 6", headings such as "Exercises 0.2") with links to chapter ids, e.g. `[counting](/math/probability/counting/)`. Then run `pnpm validate` and `python3 tools/check_links.py site/dist /learn`. | 2026-11-30 |
| CW2-02 | in-progress | `math/probability/history/problems/exercises.md`, `math/probability/intuition/problems/exercises.md` | Each has 11 exercises. Add 1–4 more, aiming for 12–15, mixing 🟡 core and 🔴 stretch. Ideas: the general problem of points with $p \ne 1/2$; the expected longest run of heads; Monty Hall with four doors. Compute every answer in Python. | 2026-11-30 |
| CW2-03 | in-progress | `curriculum/shared/scenes/math/beginnings.js` (mnplay, hsplay, inplay) | Do a visual pass at 390 px in the dark theme for every mode. Desktop in the light theme is already checked. Keep pane titles under about 40 characters. | 2026-11-30 |
| CW2-04 | open | `math/probability/{meanings,history,intuition}/scenes/index.yaml` and the other upgraded drafts | The standalone widgets (coin-convergence, problem-of-points, predict-then-simulate, birthday, hat-check, venn-area, menage) still say `status: new`. Samanvith curates these on `/animations/`, so record verdicts only when they give them. | 2026-11-30 |

## Done

| id | status | chapters / files | result | updated |
|---|---|---|---|---|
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

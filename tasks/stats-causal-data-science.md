# Workstream: statistics, causal inference and data science

Owner thread: "Write statistics and causal inference" (branch `claude/project-thread-ogyhu6`). Updated 2026-11-30.

**Scope.** This workstream turns the stub chapters from PR #40 into full chapters with seven parts each:
- a tour with two live figures;
- text;
- checks;
- 13 exercises with solutions;
- a simulation script;
- references;
- fun facts.

The areas are `math/statistics` (new stubs only), `math/causal` and `computing/data-science`.

**Done.** Batches 1–9 are merged (#47 … #106). The last merged batch is #106: copulas, empirical-processes, gaussian-graphical-models, bayesian-nonparametrics, survey-sampling.

## How to pick up a task

1. Read `curriculum/README.md` and `principles/page-anatomy.md`, and copy the layout of a finished chapter such as `math/statistics/survey-sampling`.
2. Put scenes in `curriculum/shared/scenes/math/stat-<topic>.js`. A page loads only its own scene files, so define helpers such as `erf` and `Phi` locally.
3. Compute every number in `sims/`, using numpy or scipy only.
4. In `tour.html`, write `&lt;` inside math, never a raw `<`. Split `gathered` equations into short lines so they fit on phones.
5. Use `<Ref to>` only for declared edges, and make sure every requires and applies_in edge is referenced.
6. Add new keys to `curriculum/references.yaml`, then check for duplicates with `grep -oE '^  [a-z0-9-]+:' curriculum/references.yaml | sort | uniq -d`.
7. Before opening a PR:
   - `pnpm -s validate` reports 0 errors;
   - `pnpm -s build` shows no `katex-error` in `site/dist/<id>/index.html`;
   - screenshots of every tour slide at desktop and phone width, light and dark, have been checked.
8. Mark the task done here, with its PR number.

## Tasks

| id | chapter | status | next step | date | owner | pr |
|---|---|---|---|---|---|---|
| SCD-01 | math/statistics/probabilistic-programming | done | none | 2026-11-30 | Statistics and causal inference | #132 |
| SCD-02 | math/statistics/statistics-and-ml | open | write the whole chapter; requires model-selection, helps ml/classical/generalisation; cite breiman-two-cultures | 2026-11-30 | none | — |
| SCD-03 | math/causal/causal-graphs | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-04 | math/causal/experimental-design | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-05 | math/causal/observational-methods | open | write the whole chapter; survey-sampling links here (Horvitz–Thompson = IPW) | 2026-11-30 | none | — |
| SCD-06 | math/causal/ab-testing | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-07 | math/causal/causal-discovery | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-08 | math/causal/causal-ml | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-09 | computing/data-science/big-data-processing | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-10 | computing/data-science/data-ethics-and-privacy | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-11 | computing/data-science/data-pipelines | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-12 | computing/data-science/data-visualisation | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-13 | computing/data-science/data-wrangling | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-14 | computing/data-science/exploratory-data-analysis | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-15 | computing/data-science/feature-engineering | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-16 | computing/data-science/mlops | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-17 | computing/data-science/reproducibility | open | write the whole chapter | 2026-11-30 | none | — |
| SCD-18 | computing/data-science/sql-for-analysis | open | write the whole chapter | 2026-11-30 | none | — |

Plan: write SCD-01 to SCD-05 as batch 10, then the rest in batches of about five. Drafts for SCD-02 through SCD-05 are on [the inference and design branch](https://github.com/bsamanvith/learn/tree/codex/scd-inference-design). Verify the latest build and rendered figures before opening the PR.

### SCD-01 simulation results (`sims/ppl.py`, already run)

**Coin model** (7 heads in 10, Beta(2, 2) prior; exact posterior mean 0.643, sd 0.124):

| inference engine | result |
|---|---|
| likelihood weighting | 0.6436 (ESS 11,402 of 20,000) |
| random-walk Metropolis | 0.6405 |
| variational | Beta(9, 5), which is exact |

**Eight schools with HMC** (step 0.25, 10–30 leapfrog steps):

| parameterisation | divergent transitions | ESS of log τ | acceptance |
|---|---|---|---|
| centred | 51 | 160 | 0.77 |
| non-centred | 0 | 2,064 | 0.98 |

**Logistic-regression prior predictive check** (5 predictors): the share of prior predictive probabilities below 0.01 or above 0.99 is 0.84 with prior sd 10, 0.41 with sd 2.5 and 0.05 with sd 1.

SCD-01 verification ([PR #132](https://github.com/bsamanvith/learn/pull/132), [chapter commit](https://github.com/bsamanvith/learn/commit/51bc784)). The simulation, validator, unit tests, type checks and build passed. All seven slides were rendered at 390 and 1440 pixels in both themes and both figure controls changed their readouts. The centred school fit on this Mac produced 62 divergences and approximate log-scale ESS 128. The earlier run above used the same model and yielded different numerical trajectories.

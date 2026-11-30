# Content worker 3: optimisation, ODEs, functional analysis, discrete maths

Workstream owned by the thread "Write math: optimisation and beyond". It covers the chapters under `curriculum/chapters/math/{optimisation,ode,functional,discrete}`.

**Status:** work resumed on 2026-11-30. Claims and completion records appear below.

**Done so far (merged):** batches 1–4, 18 chapters (PRs #25, #33, #83, #93), including gd-rates, lagrange-and-kkt, momentum-and-adam, second-order-methods, duality, stochastic-approximation, odes-and-flows, sdes-and-ito, fokker-planck, stability-and-phase-portraits, pde-basics, hilbert-spaces, kernels-and-rkhs, manifolds, information-geometry, generating-functions and spectral-graph-theory.

## Tasks

| id | status | chapter | next step | updated | owner | pr |
|---|---|---|---|---|---|---|
| cw3-01 | done | math/discrete/probabilistic-method | none | 2026-11-30 | Content worker 3 | #133 |
| cw3-02 | done | math/discrete/expanders | none | 2026-11-30 | Content worker 3 | #140 |
| cw3-03 | done | math/discrete/graph-theory | none | 2026-11-30 | Content worker 3 | #140 |
| cw3-04 | done | math/discrete/ramsey-and-extremal | none | 2026-11-30 | Content worker 3 | #133 |
| cw3-05 | done | math/discrete/matchings-and-flows | none | 2026-11-30 | Content worker 3 | #140 |
| cw3-06 | done | math/discrete/boolean-functions | none | 2026-11-30 | Content worker 3 | #140 |
| cw3-07 | done | math/functional/banach-spaces | none | 2026-11-30 | Content worker 3 | #143 |
| cw3-08 | done | math/functional/operators-and-spectra | none | 2026-11-30 | Content worker 3 | #143 |
| cw3-09 | done | math/functional/distributions-and-sobolev | none | 2026-11-30 | Content worker 3 | #143 |
| cw3-10 | done | math/functional/optimal-transport | none | 2026-11-30 | Content worker 3 | #143 |
| cw3-11 | done | math/optimisation/convex-analysis | none | 2026-11-30 | Content worker 3 | #146 |
| cw3-12 | done | math/optimisation/proximal-methods | none | 2026-11-30 | Content worker 3 | #146 |
| cw3-13 | done | math/optimisation/mirror-descent | none | 2026-11-30 | Content worker 3 | #146 |
| cw3-14 | done | math/optimisation/online-convex-optimisation | none | 2026-11-30 | Content worker 3 | #146 |
| cw3-15 | done | math/optimisation/nonconvex-optimisation | none | 2026-11-30 | Content worker 3 | #146 |
| cw3-16 | done | math/optimisation/minimax-and-games | none | 2026-11-30 | Content worker 3 | #146 |
| cw3-17 | open | math/optimisation/linear-programming | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-18 | open | math/optimisation/integer-programming | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-19 | open | math/optimisation/semidefinite-programming | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-20 | open | math/optimisation/black-box-optimisation | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-21 | open | math/optimisation/optimal-control | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-22 | done | math/ode/linear-odes | none | 2026-11-30 | Content worker 3 | #152 |
| cw3-23 | done | math/ode/bifurcations-and-chaos | none | 2026-11-30 | Content worker 3 | #152 |
| cw3-24 | done | math/ode/sturm-liouville | none | 2026-11-30 | Content worker 3 | #152 |
| cw3-25 | done | math/ode/characteristics-and-conservation-laws | none | 2026-11-30 | Content worker 3 | #152 |
| cw3-26 | done | math/ode/elliptic-pdes | none | 2026-11-30 | Content worker 3 | #152 |
| cw3-27 | done | math/ode/nonlinear-pdes | none | 2026-11-30 | Content worker 3 | #152 |
| cw3-28 | done | math/ode/ergodic-theory | none | 2026-11-30 | Content worker 3 | #152 |

## Publication and verification

Each batch ran its Python experiments and the curriculum validator. The labs were exercised in Chromium at 390 px and 1,200 px in light and dark themes.

| Ledger IDs | Chapter content commit | Pull request |
|---|---|---|
| cw3-01, cw3-04 | [20e9654](https://github.com/bsamanvith/learn/commit/20e9654) | [#133](https://github.com/bsamanvith/learn/pull/133) |
| cw3-02, cw3-03, cw3-05, cw3-06 | [96afa5a](https://github.com/bsamanvith/learn/commit/96afa5a) | [#140](https://github.com/bsamanvith/learn/pull/140) |
| cw3-07–cw3-10 | [7e4e91a](https://github.com/bsamanvith/learn/commit/7e4e91a) | [#143](https://github.com/bsamanvith/learn/pull/143) |
| cw3-11–cw3-16 | [4052e87](https://github.com/bsamanvith/learn/commit/4052e87) | [#146](https://github.com/bsamanvith/learn/pull/146) |
| cw3-17–cw3-21 | [8f4251a](https://github.com/bsamanvith/learn/commit/8f4251a) | [#148](https://github.com/bsamanvith/learn/pull/148) |
| cw3-22–cw3-28 | [d8e5960](https://github.com/bsamanvith/learn/commit/d8e5960) | [#152](https://github.com/bsamanvith/learn/pull/152) |

## What "written" means for a chapter here

- `tour.html`: a slide deck with one slide per topic anchor (slide ids = anchors), a puzzle opener, a lab slide and a check slide.
- `text.md`: derivations and proofs, worked examples, a faded example, quick checks, theory, pitfalls, simulation and connections.
- `sims/*.py`: real simulation output. Every number in the tour and text comes from it.
- `checks.yaml`: 12+ retrieval questions. `problems/exercises.md`: 12–15 exercises with solutions, at least 2 proofs and 1 code exercise.
- `chapter.yaml`: status `written`, topic statements with LaTeX (`\\` in YAML double quotes), references with where and why, and 1–3 sourced fun facts.
- A `<Ref to=...>` for every requires and applies_in edge, in the tour or the text.
- Labs are scenes in `curriculum/shared/scenes/math/{optimisation,ode,functional,discrete}.js`, registered with `L.register(name, root => ({el, tick}))`.
- Checks: `pnpm -s validate` in `curriculum/` (0 errors), and screenshots of each lab, desktop and phone width.

# Content worker 3: optimisation, ODEs, functional analysis, discrete maths

Workstream owned by the thread "Write math: optimisation and beyond". It covers the chapters under `curriculum/chapters/math/{optimisation,ode,functional,discrete}`.

**Status:** work resumed on 2026-11-30. Claims and completion records appear below.

**Done so far (merged):** batches 1–4, 18 chapters (PRs #25, #33, #83, #93), including gd-rates, lagrange-and-kkt, momentum-and-adam, second-order-methods, duality, stochastic-approximation, odes-and-flows, sdes-and-ito, fokker-planck, stability-and-phase-portraits, pde-basics, hilbert-spaces, kernels-and-rkhs, manifolds, information-geometry, generating-functions and spectral-graph-theory.

## Tasks

| id | status | chapter | next step | updated | owner | pr |
|---|---|---|---|---|---|---|
| cw3-01 | in-progress | math/discrete/probabilistic-method | Done: `sims/probmethod.py`, `tour.html`, `chapter.yaml` (status `draft`), `threshold-lab` scene in `curriculum/shared/scenes/math/discrete.js`. Next: write `text.md` from the sim output, `checks.yaml` (12+ items), `problems/exercises.md` (14 items, at least 2 proofs and 1 code exercise), then set status `written` and screenshot the lab. | 2026-11-30 | Content worker 3 |  |
| cw3-02 | in-progress | math/discrete/expanders | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | Content worker 3 |  |
| cw3-03 | in-progress | math/discrete/graph-theory | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | Content worker 3 |  |
| cw3-04 | in-progress | math/discrete/ramsey-and-extremal | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | Content worker 3 |  |
| cw3-05 | in-progress | math/discrete/matchings-and-flows | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | Content worker 3 |  |
| cw3-06 | in-progress | math/discrete/boolean-functions | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | Content worker 3 |  |
| cw3-07 | open | math/functional/banach-spaces | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-08 | open | math/functional/operators-and-spectra | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-09 | open | math/functional/distributions-and-sobolev | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-10 | open | math/functional/optimal-transport | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-11 | open | math/optimisation/convex-analysis | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-12 | open | math/optimisation/proximal-methods | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-13 | open | math/optimisation/mirror-descent | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-14 | open | math/optimisation/online-convex-optimisation | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-15 | open | math/optimisation/nonconvex-optimisation | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-16 | open | math/optimisation/minimax-and-games | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-17 | open | math/optimisation/linear-programming | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-18 | open | math/optimisation/integer-programming | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-19 | open | math/optimisation/semidefinite-programming | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-20 | open | math/optimisation/black-box-optimisation | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-21 | open | math/optimisation/optimal-control | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-22 | open | math/ode/linear-odes | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-23 | open | math/ode/bifurcations-and-chaos | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-24 | open | math/ode/sturm-liouville | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-25 | open | math/ode/characteristics-and-conservation-laws | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-26 | open | math/ode/elliptic-pdes | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-27 | open | math/ode/nonlinear-pdes | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |
| cw3-28 | open | math/ode/ergodic-theory | Write the full chapter from its stub; see the conventions below. | 2026-11-30 | none |  |

Suggested order: finish cw3-01, then the rest of math/discrete (cw3-02 to cw3-06), then math/functional, then optimisation and ODEs. Do ramsey-and-extremal before or with the probabilistic method's final pass, because the probabilistic method requires it.

## What "written" means for a chapter here

- `tour.html`: a slide deck with one slide per topic anchor (slide ids = anchors), a puzzle opener, a lab slide and a check slide.
- `text.md`: derivations and proofs, worked examples, a faded example, quick checks, theory, pitfalls, simulation and connections.
- `sims/*.py`: real simulation output. Every number in the tour and text comes from it.
- `checks.yaml`: 12+ retrieval questions. `problems/exercises.md`: 12–15 exercises with solutions, at least 2 proofs and 1 code exercise.
- `chapter.yaml`: status `written`, topic statements with LaTeX (`\\` in YAML double quotes), references with where and why, and 1–3 sourced fun facts.
- A `<Ref to=...>` for every requires and applies_in edge, in the tour or the text.
- Labs are scenes in `curriculum/shared/scenes/math/{optimisation,ode,functional,discrete}.js`, registered with `L.register(name, root => ({el, tick}))`.
- Checks: `pnpm -s validate` in `curriculum/` (0 errors), and screenshots of each lab, desktop and phone width.

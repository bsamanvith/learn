# Tasks: school maths and olympiad geometry

Workstream: school maths writer (group 1 of `/mnt/project-files/platform/map-ids-2.md`) plus the olympiad geometry chapters.
Owner thread: "school maths writer" project thread. Last updated: 2026-11-30.

Scope: `math/precalculus/*` (number-systems, algebra-and-equations, functions-and-graphs, polynomials, exponentials-and-logarithms, sequences-and-sums) and `math/geometry/*` (euclidean-geometry, circles, trigonometry, coordinate-geometry, conic-sections, solid-geometry, triangle-centres, ceva-and-menelaus, cyclic-quadrilaterals, power-of-a-point-and-radical-axes, inversion, projective-techniques). Course: `curriculum/courses/olympiad-geometry.yaml`.

Scenes: `curriculum/shared/scenes/math/precalculus.js` (prefix `pc-`) and `curriculum/shared/scenes/math/geometry.js` (prefix `geo-`; the olympiad scenes are appended at the end).

## Done

| id | task | where | merged |
|----|------|-------|--------|
| SMG-1 | Precalculus batch 1: five chapters | `math/precalculus/*` | #45, 2026-11-29 |
| SMG-2 | Batch 2: sequences-and-sums, euclidean-geometry, circles, trigonometry, coordinate-geometry | `math/precalculus/sequences-and-sums`, `math/geometry/*` | #56 |
| SMG-3 | Batch 3: conic-sections, solid-geometry | `math/geometry/*` | #59 |
| SMG-4 | Olympiad batch 4: triangle-centres, ceva-and-menelaus, cyclic-quadrilaterals, power-of-a-point-and-radical-axes | `math/geometry/*`, `courses/olympiad-geometry.yaml` | #78 |
| SMG-5 | Olympiad batch 5: inversion, projective-techniques | `math/geometry/inversion`, `math/geometry/projective-techniques` | #85 (reverted by #94, see SMG-6) |

## Tasks

| id | status | task | files / chapter ids | next step | date | owner | pr |
|----|--------|------|---------------------|-----------|------|-------|----|
| SMG-6 | done | Restore the two geometry chapters removed by #94. | `math/geometry/inversion`, `math/geometry/projective-techniques`, `shared/scenes/math/geometry.js`, `courses/olympiad-geometry.yaml`, `math/geometry/triangle-centres/tour.html` | none | 2026-11-30 | none | #98 |
| SMG-7 | done | Cover the six original olympiad geometry chapters on desktop and phone in both themes. All 24 page checks passed. | `site/visual/pages.json` | none | 2026-11-30 | Geometry ledger | #126 |
| SMG-8 | done | Fill simple Pascal hexagons, omit the fill on crossed hexagons, and fix the polar readout. All 720 vertex orders matched a segment-intersection check. | `curriculum/shared/scenes/math/geometry.js` | none | 2026-11-30 | Geometry ledger | #126 |
| SMG-9 | done | Add complex and barycentric coordinates to the olympiad course with prerequisites triangle-centres and ceva-and-menelaus. The chapter includes a signed-area lab, retrieval checks, solved problems and a numerical simulation. | `math/geometry/complex-and-barycentric-coordinates`, `courses/olympiad-geometry.yaml` | none | 2026-11-30 | Geometry ledger | #126 |

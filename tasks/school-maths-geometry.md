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

## Open and in progress

| id | status | task | files / chapter ids | next step | date |
|----|--------|------|---------------------|-----------|------|
| SMG-6 | in-progress | Get the batch 5 work back on main. #94 was merged from a stale branch and deleted it. | `math/geometry/inversion/**`, `math/geometry/projective-techniques/**`, `shared/scenes/math/geometry.js` (geo-inversion, geo-projective), `courses/olympiad-geometry.yaml` (last two milestones), `math/geometry/triangle-centres/tour.html` (inversion link) | Merge PR #98, which restores exactly these 15 files. Then check `git diff 75fc6ec origin/main -- <those paths>` is empty, both sims pass (`python3 curriculum/chapters/math/geometry/{inversion/sims/inversion.py,projective-techniques/sims/projective.py}`) and `pnpm validate` has 0 errors. | 2026-11-30 |
| SMG-7 | open | Add the six olympiad chapters to the CI visual check. | `site/visual/pages.json` | Add the six `/math/geometry/<id>/` pages, run the visual check locally, and fix anything it flags. This can only start after SMG-6. | 2026-11-30 |
| SMG-8 | open | Small figure polish in geo-projective. | `shared/scenes/math/geometry.js` (geo-projective) | Pascal mode: the fill of a crossed hexagon looks odd, so drop the fill when the sides cross. Polar mode: the readout says "the blue line" in lower case mid-sentence. Cosmetic only. | 2026-11-30 |
| SMG-9 | open | Possible next olympiad chapter: complex numbers and barycentric coordinates in geometry. | new id under `math/geometry/` (needs a map entry first) | Propose the id and edges to the "Design the full learning platform" thread before writing. Requires triangle-centres and ceva-and-menelaus. | 2026-11-30 |

No uncommitted or partial chapter work exists for this workstream. Everything written is in the merged PRs above or in PR #98.

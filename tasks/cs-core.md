# CS core chapters: task ledger

Workstream: turn every stub in `computing/programming`, `computing/data-structures`, `computing/algorithms` and `computing/theory` into a full seven-part chapter (tour, text, checks, exercises, sim, playground, references). One batch of about five chapters per PR. Branch used so far: `claude/project-thread-osqcs5`.

Status: 20 of 37 chapters written (batches 1–4, PRs #46, #55, #62, #82). Paused on 2026-11-30 by the owner.

## How a chapter is done

- Model chapters: any `computing/algorithms/*` chapter with `status: written`, e.g. `network-flow`, `string-algorithms`.
- Set `status: written` and `courses: [cs-core]` in `chapter.yaml`; replace placeholder references (clrs / kleinberg-tardos with "| Cormen…" text) with real ones; add new keys to `curriculum/references.yaml` under a "# CS core batch N" block, checking for duplicate keys first.
- Every requires/applies_in edge in the chapter's own record needs a `<Ref to="...">` in its tour or text.
- Display math in `text.md` must be fenced (`$$` on its own lines), otherwise it renders inline and overflows on phones.
- Scenes go in `curriculum/shared/scenes/cs/batchN.js`; playgrounds in the chapter's `scenes/` with `scenes/index.yaml`.
- Done means: `pnpm validate` 0 errors, sims run, `pnpm graph && pnpm -C site build` with no `katex-error`, `site/visual/check.mjs` passes on the new pages, PR merged.

## Tasks

| id | status | chapters / files | next step | updated | owner |
|---|---|---|---|---|---|
| cs-core-b5-scenes | in-progress | `curriculum/shared/scenes/cs/batch5.js` (scenes `cs-bloom`, `cs-sketch`, `cs-suffix`, `cs-scan`) | Code drafted and passes `node --check`, but not yet tested in a browser or used by any chapter. Embed in the four batch 5 chapters below, then screenshot desktop/phone, light/dark. | 2026-11-30 | CS core and ML computing |
| cs-core-b5-probabilistic | in-progress | `computing/data-structures/probabilistic-data-structures` | Write the chapter (Bloom filters, count–min, HyperLogLog, MinHash/LSH). Needs `<Ref>` to `computing/databases/vector-databases`. Uses `cs-bloom`. Do this first: streaming requires it. | 2026-11-30 | CS core and ML computing |
| cs-core-b5-streaming | in-progress | `computing/algorithms/streaming-algorithms` | Write the chapter (streaming model, reservoir sampling, heavy hitters, sublinear algorithms). Uses `cs-sketch`. | 2026-11-30 | CS core and ML computing |
| cs-core-b5-strings | in-progress | `computing/data-structures/strings-and-tries` | Write the chapter (tries, suffix arrays, suffix trees/automata, applications). Needs `<Ref>` to `ml/llm/language-modelling`. Uses `cs-suffix`. | 2026-11-30 | CS core and ML computing |
| cs-core-b5-parallel | in-progress | `computing/algorithms/parallel-algorithms` | Write the chapter (work and span, reduction and prefix sums, parallel sorting, parallel graph algorithms). Needs `<Ref>` to `computing/systems/gpus-and-memory` and `ml/arch/state-space-models`. Uses `cs-scan`. | 2026-11-30 | CS core and ML computing |
| cs-core-b6-theory-1 | open | `computing/theory/`: `automata-and-regular-languages`, `context-free-grammars`, `computability`, `np-completeness` | Write as batch 6. | 2026-11-30 | none |
| cs-core-b7-theory-2 | open | `computing/theory/`: `complexity-classes`, `pseudorandomness`, `interactive-proofs-and-pcp`, `circuit-and-communication-complexity` | Write as batch 7. | 2026-11-30 | none |
| cs-core-b8-programming | open | `computing/programming/`: `functional-programming`, `object-oriented-programming`, `testing-and-debugging`, `unix-and-shell`, `version-control` | Write as batch 8. | 2026-11-30 | none |
| cs-core-b1-b4 | done | 20 chapters in programming, data structures and algorithms | Merged in PRs #46, #55, #62, #82. | 2026-11-29 | none |

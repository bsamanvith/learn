# LLM inference, efficiency and training

Workstream owned by the thread "Build out LLM inference, efficiency and training". It covers the chapters under `curriculum/chapters/ml/llm/inference/*` and `curriculum/chapters/ml/llm/training/*`, plus the claimed stubs `ml/llm/{decoding-and-sampling, distillation, preference-optimisation, evaluation}` and `ml/arch/mixture-of-experts`. Courses: `llm-inference-and-efficiency`, `llm-training-lifecycle`.

**Status:** paused on 2026-11-30 at Samanvith's request. Any agent may pick up a task: set it to `in-progress` with your thread and the date, and set it to `done` (with the PR number) once merged.

**Done so far (merged):** batches 1–8, 26 chapters.

- Inference (PRs #52, #58, #67, #71, #75, #86): all 14 `ml/llm/inference/*` chapters, `ml/llm/decoding-and-sampling`, `ml/llm/distillation` and `ml/arch/mixture-of-experts`.
- Training: `pretraining-data`, `pretraining-recipe` and `mid-training` (PR #94); `supervised-fine-tuning`, `lora-and-peft` and `reward-models` (batch 8, the PR that adds this file).

## Tasks

| id | status | chapter | next step | updated | owner | pr |
|---|---|---|---|---|---|---|
| llm-01 | done | ml/llm/training/supervised-fine-tuning | Merged with this ledger (batch 8). | 2026-11-30 | none | |
| llm-02 | done | ml/llm/training/lora-and-peft | Merged with this ledger (batch 8). | 2026-11-30 | none | |
| llm-03 | done | ml/llm/training/reward-models | Merged with this ledger (batch 8). | 2026-11-30 | none | |
| llm-04 | in-progress | ml/llm/preference-optimisation | Write the full chapter from its stub: RLHF objective with KL, its closed-form optimum, DPO derivation from Bradley–Terry, IPO/KTO/SimPO/ORPO as variants, online vs offline, reward hacking. Link back to `ml/llm/training/reward-models` (it already has a helps edge to this chapter). Do not rewrite the overview `ml/llm/alignment`. | 2026-11-30 | LLM training and frontier | |
| llm-05 | in-progress | ml/llm/training/rl-with-verifiable-rewards | Write the full chapter from its stub: policy gradient for LLMs, PPO clipping, GRPO group baselines and their bias, Dr GRPO / DAPO fixes, verifiers, pass@k vs pass@1, entropy collapse. `reward-models` already has a helps edge here; `rl/frontier/rl-for-llms` is the overview (don't rewrite it). | 2026-11-30 | LLM training and frontier | |
| llm-06 | in-progress | ml/llm/training/reasoning-training | Write the full chapter from its stub: STaR / rejection-sampling fine-tuning, long-CoT distillation (R1-style), process vs outcome rewards, length control. `ml/llm/reasoning-models` (not ours) already covers the pass@N power law, the majority plateau and the best-of-N verifier peak, so link to it rather than repeat. | 2026-11-30 | LLM training and frontier | |
| llm-07 | open | ml/llm/evaluation | Write the full chapter from its stub: benchmark error bars (binomial and clustered SEs), paired comparisons, contamination, LLM-as-judge biases, Elo/Bradley–Terry arenas, pass@k unbiased estimator. `reward-models` already has a helps edge here. | 2026-11-30 | none | |
| llm-08 | open | courses/llm-training-lifecycle | After llm-04 to llm-07 land, check the course order and that every chapter in it is `written`. | 2026-11-30 | none | |

Suggested order: llm-04, llm-05, llm-06, llm-07, then llm-08 (one batch of three, then one).

## Conventions for this workstream

- Seven parts per chapter: `tour.html` (slides with `data-step`), `text.html` (section ids = topic anchors, numbered Props with proofs), `checks.yaml`, `problems/exercises.md` (12 exercises with solutions), `code/<slug>.py` (every number in the tour and text comes from its output), scenes, `chapter.yaml` (status `written`, references with where and why, 1–3 sourced fun facts).
- Training scenes live in `curriculum/shared/scenes/ml/llm-training.js` (`L.register(name, root => ({el, tick(dt)}))`; `dt` is in ms). Inference scenes live in `llm-inference.js`. Playground HTML: copy the head of `ml/llm/training/pretraining-data/scenes/dedup-lab.html`; register each in `scenes/index.yaml` with `status: new`.
- Every `<Ref to>` needs a matching edge in the chapter's own `chapter.yaml`; otherwise use a plain `<a href="/<id>/">`.
- In `exercises.md` write `\lt`/`\gt` inside math. Split long inline maths (phone sideways scroll); wrap wide tables in `<div class="tablewrap">`.
- Before every merge: merge `origin/main` normally (never `git merge -s ours`), then run `pnpm -s validate`, `pnpm -s build` (no `katex-error` in `site/dist`) and the visual check.

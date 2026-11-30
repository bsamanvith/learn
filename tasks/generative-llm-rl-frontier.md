# Workstream: generative models, LLMs, interpretability, RL and frontier threads

Owner thread: "Write generative models, LLMs, RL and frontier" (content worker 6). Last updated 2026-11-30.

Scope: curriculum/chapters/ml/generative, ml/llm (except decoding-and-sampling, distillation, preference-optimisation, evaluation, inference/*, training/*, which the LLM inference thread owns), ml/interp, rl/** except the eight rl/frontier stubs below, frontier/threads/*, frontier/reading/*, curriculum/papers.
Not in scope: frontier/open-problems/* and rl/frontier/{meta-rl, imperfect-information-games, robot-learning, hierarchical-rl, goal-conditioned-rl, safe-rl, rl-theory, sequence-models-for-rl}, which belong to the "Write ML trust, theory, open problems and RL frontier" thread.

How to pick up a task: set its status to in-progress with the date and your thread name, write the chapter, run `pnpm -s validate`, `pnpm -s test`, `pnpm -s typecheck`, `pnpm -C site build`, check for katex-error in site/dist and run `python3 tools/check_links.py site/dist /learn`, then do a visual pass of new scenes, merge, and mark the task done with the PR number.

## Done (for reference)

- RL batches 4 to 6 (PRs #31, #76, #90): bandits, MDPs, DP, MC/TD, SARSA/Q-learning, DQN, policy gradients, PPO, MCTS, AlphaZero, SAC, offline RL, imitation and inverse RL, exploration, multi-agent RL.
- Generative and LLM batches 1 to 3 (PRs #15, #21, #29), and interp probing, superposition and circuits.

## Tasks

| id | status | chapter or files | next step | updated | owner | pr |
|---|---|---|---|---| --- | --- |
| gen6-001 | in-progress | `frontier/threads/state-space-and-hybrids (code/, text.html, scene recall-capacity in curriculum/shared/scenes/ml/frontier-threads.js)` | Text, code and playground are done and verified; status is still stub. Next: write tour.html, checks.yaml and chapter.yaml (topics, references, video, fun facts, status written). Add these references to curriculum/references.yaml, all verified on arXiv: arora2024-zoology 2312.04927, yang2024-deltanet 2406.06484, jelassi2024-repeat 2402.01032, waleffe2024-mamba-study 2406.07887, de2024-griffin 2402.19427, peng2023-rwkv 2305.13048, sun2023-retnet 2307.08621, schlag2021-fast-weights 2102.11174, yang2024-gla 2312.06635. Then do a visual pass of recall-capacity at 390 and 1100 px in light and dark. | 2026-11-30 | Write generative models, LLMs, RL and frontier |  |
| gen6-002 | open | `frontier/threads/mixture-of-experts` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts). Reading line; ml/arch/mixture-of-experts is already written, so use a different experiment (routing capacity/token dropping, expert-parallel all-to-all cost). | 2026-11-30 | none |  |
| gen6-003 | open | `frontier/threads/reasoning-and-test-time` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts). Reading line from CoT to RL-trained reasoners; experiment on best-of-n / majority vote scaling. | 2026-11-30 | none |  |
| gen6-004 | in-progress | `frontier/threads/long-context-and-memory` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts). Reading line; experiment on RoPE extrapolation or lost-in-the-middle. | 2026-11-30 | Write generative models, LLMs, RL and frontier |  |
| gen6-005 | in-progress | `frontier/threads/efficient-inference` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts). Reading line; link to the LLM inference thread's ml/llm/inference/* chapters, don't duplicate them. | 2026-11-30 | Write generative models, LLMs, RL and frontier |  |
| gen6-006 | open | `frontier/threads/world-models` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts).  | 2026-11-30 | none |  |
| gen6-007 | open | `frontier/threads/agents` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts).  | 2026-11-30 | none |  |
| gen6-008 | open | `frontier/threads/alignment-and-safety` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts).  | 2026-11-30 | none |  |
| gen6-009 | open | `frontier/threads/scaling-and-data` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts).  | 2026-11-30 | none |  |
| gen6-010 | open | `frontier/threads/ai-for-science` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts).  | 2026-11-30 | none |  |
| gen6-011 | open | `frontier/threads/ai-for-mathematics` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts).  | 2026-11-30 | none |  |
| gen6-012 | open | `frontier/threads/diffusion-beyond-images` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts).  | 2026-11-30 | none |  |
| gen6-013 | open | `frontier/threads/embodied-ai` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts).  | 2026-11-30 | none |  |
| gen6-014 | open | `frontier/threads/multimodal-foundation-models` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts).  | 2026-11-30 | none |  |
| gen6-015 | open | `frontier/threads/interpretability` | Write the full chapter from the stub (tour, text with real code output, playground, checks, exercises, verified references/videos/fun facts).  | 2026-11-30 | none |  |
| gen6-016 | open | `frontier/reading/how-to-read-a-paper` | Write the full chapter from the stub. | 2026-11-30 | none |  |
| gen6-017 | open | `rl/value/rainbow-and-distributional` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-018 | open | `rl/value/eligibility-traces` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-019 | open | `rl/value/function-approximation-theory` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-020 | open | `rl/planning/world-models` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-021 | open | `rl/planning/model-predictive-control` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-022 | open | `rl/policy/natural-policy-gradient` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-023 | open | `rl/policy/deterministic-policy-gradients` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-024 | open | `rl/foundations/reward-design` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-025 | open | `rl/foundations/pomdps` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-026 | open | `ml/generative/autoregressive-models` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-027 | open | `ml/generative/normalising-flows` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-028 | open | `ml/generative/energy-based-models` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-029 | open | `ml/generative/latent-and-video-diffusion` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-030 | open | `ml/generative/consistency-and-distillation` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-031 | open | `ml/generative/discrete-diffusion` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-032 | open | `ml/generative/evaluating-generative-models` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-033 | open | `ml/llm/retrieval` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-034 | open | `ml/llm/long-context` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-035 | open | `ml/llm/agents-and-tools` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-036 | open | `ml/llm/multimodal` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-037 | open | `ml/llm/code-and-math-models` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-038 | open | `ml/llm/hallucination-and-factuality` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-039 | open | `ml/llm/synthetic-data` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-040 | open | `ml/interp/attribution-methods` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-041 | open | `ml/interp/causal-interventions` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-042 | open | `ml/interp/steering` | Write the full chapter from the stub (same finish standard as the written RL chapters, e.g. rl/frontier/exploration). | 2026-11-30 | none |  |
| gen6-043 | open | `ml/generative/{diffusion,vaes,score-and-guidance,gans}, ml/llm/{in-context-learning-and-reasoning,alignment,pretraining-and-scaling,efficiency} text.html` | Migrated texts still say 'Lesson NN' / 'M4' in places. Replace those mentions with links to the matching chapters (skip <pre> blocks). There was a helper script, delesson.py, but it lived in scratch space and is gone, so redo it. | 2026-11-30 | none |  |
| gen6-044 | open | `exam banks for ml/generative, ml/llm, ml/interp, rl/**` | Not started; follow principles/problem-books.md. | 2026-11-30 | none |  |

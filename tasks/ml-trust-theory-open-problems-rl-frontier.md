# Workstream: ML trust, theory, open problems and RL frontier

Owner thread: "Write ML trust, theory, open problems and RL frontier" (group 7 of /mnt/project-files/platform/map-ids-2.md).
Last updated: 2026-11-30. Paused by Samanvith on 2026-11-29; pick up from the first open task.

Each task turns one map stub into a full seven-part chapter: chapter.yaml (status written, topics with anchors and a "Rigour:" topic, references, fun facts), tour.html with one live figure, text.html, checks.yaml (10+), problems/exercises.md (14 with solutions; raw < and > in maths), scenes/ (index.yaml and one playground), and code/<slug>.py whose numbers the text quotes. Scenes for theory and open problems go in curriculum/shared/scenes/ml/learning-theory.js. Run `pnpm validate`, `pnpm build`, grep for katex-error, and `node site/visual/check.mjs` before opening a PR. About five chapters per PR.

| id | status | chapter | next step | date | owner | pr |
|---|---|---|---|---|---|---|
| g7-01 | done | ml/trust: adversarial-robustness, distribution-shift, uncertainty-quantification, differential-privacy, fairness | merged in PR #49 | 2026-11-29 | none |  |
| g7-02 | done | ml/trust: poisoning-and-backdoors, federated-learning; ml/theory: implicit-bias, loss-landscapes, pac-bayes | merged in PR #61 | 2026-11-29 | none |  |
| g7-03 | done | ml/theory: grokking-and-emergence, infinite-width-and-mup, scaling-law-theory, transformer-expressivity; frontier/open-problems/why-deep-learning-generalises | merged in PR #87 | 2026-11-29 | none |  |
| g7-04 | in-progress | frontier/open-problems/open-problems-in-complexity | code/open-problems-in-complexity.py is written and run (3-SAT threshold with DPLL, Strassen, Schwartz–Zippel, Pollard rho). Write chapter.yaml, text, tour (planned figure: the history of bounds on ω, values verified from arXiv 2010.05846, 2210.10173, 2307.07970, 2404.16349 and Le Gall 1401.7714), playground (random 3-SAT live), checks and exercises. DOIs for Baker–Gill–Solovay, Razborov–Rudich, Aaronson–Wigderson, Impagliazzo–Wigderson, AKS, Kabanets–Impagliazzo, Impagliazzo's five worlds, Cook 1971, Williams ACC, Coppersmith–Winograd, AlphaTensor and Schwartz were checked against Crossref but are not yet in references.yaml. | 2026-11-30 | LLM training and frontier |  |
| g7-05 | in-progress | frontier/open-problems/interpretability-at-scale | write the chapter | 2026-11-30 | LLM training and frontier |  |
| g7-06 | in-progress | frontier/open-problems/evaluation-crisis | write the chapter | 2026-11-30 | LLM training and frontier |  |
| g7-07 | in-progress | frontier/open-problems/reliability-and-hallucination | write the chapter | 2026-11-30 | LLM training and frontier |  |
| g7-08 | in-progress | frontier/open-problems/data-and-compute-limits | write the chapter | 2026-11-30 | LLM training and frontier |  |
| g7-09 | open | frontier/open-problems/millennium-problems | write the chapter |  | none |  |
| g7-10 | open | frontier/open-problems/alignment | write the chapter |  | none |  |
| g7-11 | open | frontier/open-problems/open-problems-in-rl | write the chapter |  | none |  |
| g7-12 | open | frontier/open-problems/continual-learning | write the chapter |  | none |  |
| g7-13 | open | rl/frontier: meta-rl, imperfect-information-games (builds on the CFR in rl/frontier/multi-agent), robot-learning, hierarchical-rl | write the chapters |  | none |  |
| g7-14 | open | rl/frontier: goal-conditioned-rl, safe-rl, rl-theory, sequence-models-for-rl | write the chapters |  | none |  |

Not in this workstream: rl/frontier offline-rl, imitation-and-inverse-rl, exploration, multi-agent (written in PR #90), and the rl/foundations, value, planning and policy stubs, which belong to the "Write generative models, LLMs, RL and frontier" thread.

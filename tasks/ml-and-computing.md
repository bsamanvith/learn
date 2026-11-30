# Task ledger: ML and computing workstream

Owner thread: "Upgrade ML and computing". Areas: ml/classical, ml/theory, ml/nn, computing/autodiff, computing/numerical and computing/systems.
Moved to other threads (not listed here): ml/arch/{cnns, resnets, vit-and-clip, rnns, embeddings} went to "Write computer vision, NLP and audio"; ml/arch/mixture-of-experts went to "Build out LLM inference, efficiency and training"; computing/{programming, data-structures, algorithms, theory} went to "Write CS core".

How to pick up a task:
1. Set its status to `in-progress` and write your thread name in the row.
2. Write the chapter to the repo's standard (curriculum/README.md, principles/), and keep the batch conventions below.
3. Merge it, then set the status to `done` with the PR number.

Statuses: `open`, `in-progress`, `done`. Dates are UTC.

## Conventions used by batches 1–8

- Each chapter folder holds these files:
  - `chapter.yaml`, with status `written`, depths, references (each with a depth), verified videos and sourced fun facts;
  - `tour.html`, a deck with one live figure;
  - `text.html`, with no figures; the code block is `<pre><code>@@CODE@@</code></pre>`, filled by `python3 tools/inject_code.py`;
  - `checks.yaml`, with at least 5 checks;
  - `scenes/`, holding a playground shell and `index.yaml`, with titles quoted;
  - `code/<slug>.py`.
- Scenes live in `curriculum/shared/scenes/ml/batchN.js`. Pick colours from `C`, and draw a separate narrow layout for screens under 600 px.
- Text writing rules:
  - Never use a bare dollar sign; the KaTeX raw-tex check flags it.
  - Write a long equation as display maths, not inline.
  - Keep display equations out of `<li>`, because lesson lists are CSS grids.
- Before opening a PR, run these and fix anything they report:
  - `pnpm -s validate`, `pnpm -s test` and `pnpm -s graph`;
  - `pnpm -C site build`, then confirm there is no katex-error;
  - `python3 tools/check_links.py site/dist /learn`;
  - `python3 tools/lesson_code.py <area>`.
- Then check the screenshots of the tour figures and playgrounds: light at 1200 px and dark at 390 px.

## Done

| id | chapters | PR | date |
|---|---|---|---|
| mlc-b1 | ml/classical/{linear-regression, gradient-descent, logistic-regression, softmax-regression}, ml/nn/mlp | #14 | 2026-11-29 |
| mlc-b2 | ml/nn/{backpropagation, stochastic-optimisation, training-deep-networks}, ml/arch/{attention, transformer} | #20 | 2026-11-29 |
| mlc-b3 | computing/autodiff/{computational-graphs, forward-and-reverse-mode, tiny-autograd}, ml/arch/{gnns, state-space-models} | #27 | 2026-11-29 |
| mlc-b4 | ml/classical/{generative-classifiers, knn-and-kernels, svms, gaussian-processes, clustering-and-em} | #36 | 2026-11-29 |
| mlc-b5 | ml/theory/{pac-and-vc, rademacher, double-descent, neural-tangent-kernel} | #39 | 2026-11-29 |
| mlc-b6 | ml/classical/pca-in-practice, computing/numerical/{floating-point, linear-solvers, iterative-solvers, eigen-algorithms} | #51 | 2026-11-29 |
| mlc-b7 | computing/systems/{gpus-and-memory, roofline, gpu-kernels, ml-hardware, parallelism} | #81 | 2026-11-29 |
| mlc-b8 | computing/systems/{mixed-precision, sharded-training, io-aware-attention, serving} | #89 | 2026-11-29 |

## Open

No partial work is uncommitted: every batch above is merged, and nothing in the rows below has been started.

| id | status | chapter ids | next step | date |
|---|---|---|---|---|
| mlc-classical-drafts | open | ml/classical/{evaluating-classifiers, generalisation, regularisation} | These are `draft` from the map. Bring each to `written`: add a tour, a playground, code and checks, and add D3 proofs where they fit. | 2026-11-30 |
| mlc-classical-stubs | open | ml/classical/{anomaly-detection, manifold-learning, matrix-factorisation, online-learning-and-perceptron, recommender-systems, semi-supervised-and-active-learning} | Write them as one or two batches. Check the ids against stats and causal (computing/data-science) first, to avoid overlap. | 2026-11-30 |
| mlc-nn-stubs | open | ml/nn/{universal-approximation, transfer-learning, self-supervised-learning, meta-learning, continual-learning} | Write them as one batch. self-supervised-learning may overlap with the vision/NLP thread's contrastive chapters, so ask that thread first. | 2026-11-30 |
| mlc-autodiff-stubs | open | computing/autodiff/{implicit-differentiation, jax-and-transformations} | Write them as a pair. Implicit differentiation should link to optimisation (KKT) and to deep equilibrium models. | 2026-11-30 |
| mlc-numerical-stubs | open | computing/numerical/{root-finding, interpolation-and-approximation, numerical-integration, random-numbers, sparse-matrices, randomised-linear-algebra, numerical-pdes} | Write them as two batches. randomised-linear-algebra should build on the rsvd code in pca-in-practice (batch 6). | 2026-11-30 |
| mlc-systems-followups | open | computing/systems/* | Optional. ml/llm/inference/moe-inference requires computing/systems/parallelism; once the LLM thread writes it, check that the parallelism chapter's expert-parallel section links forward to it. | 2026-11-30 |

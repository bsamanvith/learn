# Practice · Training a model on worked solutions

### 1. 🟢 Accepted mass

Half the traces count with success 0.8 and half guess with success 0.2. Out of 100 proposals what counts do you expect?

### 2. 🟡 One more round

A student exactly copies the survivor strategy mixture. What is its success rate under the same conditional skill levels?

### 3. 🟣 Odds update

Show how acceptance changes the odds of two proposal strategies.

### 4. 🟡 Source of diversity

Can repeating the same filter discover a strategy of zero proposal mass?

### 5. 🟡 Hard tasks disappear

Two prompts are proposed equally often but have pass rates 0.1 and 0.9. What fraction of accepted traces come from the hard one?

### 6. 🔴 Lucky derivation

Construct an arithmetic explanation with a false step and a correct final answer. Which checker catches it?

### 7. 🟡 Answer leakage

What two inputs would you keep apart when training on answer-conditioned rationalisations?

### 8. 🟡 Compare training stages

What ablation separates the effect of trace quality from student size?

### 9. 🔴 Process-label noise

Give a case in which scoring every step by a learned judge could reduce diversity.

### 10. 🟣 Token decision

An extra 30 tokens buys expected correctness gain 0.04. At a utility price of 0.001 per token, should the writer continue?

### 11. 🔴 Fair budgeting

One model hits a cap before writing its final answer. How should a benchmark handle it?

### 12. 💻 Simulate the filter

Generate independent proposals and accept with strategy-dependent probability. Compare the fraction of counters among survivors to the analytic result.

## Solutions

<details><summary>1. 🟢 Accepted mass</summary>

About 40 accepted counting traces and 10 accepted guesses, so 50 survivors.

</details>

<details><summary>2. 🟡 One more round</summary>

It counts with probability 0.8. The mixture success is $0.8^2+0.2^2=0.68$.

</details>

<details><summary>3. 🟣 Odds update</summary>

Take the ratio of their conditional masses. The normaliser cancels and the new odds are the old odds multiplied by the ratio of pass probabilities.

</details>

<details><summary>4. 🟡 Source of diversity</summary>

Its joint mass with acceptance remains zero. A different generator, prompt, demonstration or exploration mechanism must supply it.

</details>

<details><summary>5. 🟡 Hard tasks disappear</summary>

One tenth. Sampling equally many accepted traces per prompt would target a different prompt distribution and require more attempts on hard prompts.

</details>

<details><summary>6. 🔴 Lucky derivation</summary>

For 6+4, claim 6+4=9 and then state 10. A final-answer comparison passes; a checker for each asserted equality catches the false first step.

</details>

<details><summary>7. 🟡 Answer leakage</summary>

The teacher may receive the target answer to propose a trace. The student and evaluation model should receive only inputs available at deployment.

</details>

<details><summary>8. 🟡 Compare training stages</summary>

Fix the student and optimiser, then vary trace selection with matched tokens and prompts. Measure held-out correctness and intermediate validity.

</details>

<details><summary>9. 🔴 Process-label noise</summary>

A judge trained on algebraic derivations may mark a valid geometric proof poorly, removing a family of useful demonstrations. Audit rejected traces across methods.

</details>

<details><summary>10. 🟣 Token decision</summary>

The cost is 0.03 in the same units, leaving positive expected value of 0.01 under the one-step assumptions.

</details>

<details><summary>11. 🔴 Fair budgeting</summary>

Count it according to a prespecified completion rule, include spent tokens, and report truncation separately. Silently removing truncated runs inflates accuracy.

</details>

<details><summary>12. 💻 Simulate the filter</summary>

Use a fixed random seed and keep both the count of accepted proposals and the number of accepted counters. The supplied simulation approaches the conditional probability; a small accepted sample can fluctuate substantially.

</details>

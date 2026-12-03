# Practice · How preferences change a language model

### 1. 🟢 From votes to reward

A wins 60 of 80 comparisons. Find the maximum-likelihood reward difference.

### 2. 🟢 Reference odds

With reference mass 0.25 on A, convert its probability to odds.

### 3. 🟡 Change the penalty

At a fixed reward gap of $\log 3$, find the policy probability of A for penalties 1 and 0.5 using the preceding reference.

### 4. 🟣 Shift invariance

Show that adding $c$ to every reward changes neither votes nor the optimal policy.

### 5. 🟣 Objective gap

Express the cost of deploying an approximate policy in units of regularised objective.

### 6. 🟡 Easy and hard pairs

Differentiate the loss with respect to the scaled margin $m$. Compare a strongly negative and a strongly positive margin.

### 7. 🟡 Deterministic labels

What finite DPO gap minimises empirical loss if the same A always wins? Compare IPO.

### 8. 🟡 Score masking

One completion has three padding tokens after its end. What happens if those tokens enter the score?

### 9. 🔴 A third answer

Construct two policies with the same DPO pair logit on A versus B and different mass on C.

### 10. 🟡 Unpaired feedback

A user rates a single answer per prompt. Explain why random cross-prompt pairing is unsuitable and name an alternative.

### 11. 🔴 Diagnose verbosity

Design a held-out comparison to distinguish factual improvement from preference for verbosity.

### 12. 💻 Recover the optimum

Enumerate a grid of binary policies and maximise the penalised reward numerically. What check validates the result?

## Solutions

<details><summary>1. 🟢 From votes to reward</summary>

The fitted win fraction is 0.75. Taking its log odds gives $\log 3$.

</details>

<details><summary>2. 🟢 Reference odds</summary>

Divide 0.25 by 0.75 to get one to three.

</details>

<details><summary>3. 🟡 Change the penalty</summary>

Multiply the odds by 3 or 9. Converting odds of 1 and 3 to probabilities gives 0.5 and 0.75.

</details>

<details><summary>4. 🟣 Shift invariance</summary>

Differences remove the constant from the vote logit. The factor $e^{c/\beta}$ multiplying every unnormalised policy weight cancels in normalisation.

</details>

<details><summary>5. 🟣 Objective gap</summary>

Subtract its objective from the optimum $\beta\log Z$ to obtain $\beta D_{\rm KL}(\pi\Vert\pi^*)$.

</details>

<details><summary>6. 🟡 Easy and hard pairs</summary>

The derivative is $-\sigma(-m)$. Its magnitude approaches one for a confidently wrong prediction and zero for a confidently correct one.

</details>

<details><summary>7. 🟡 Deterministic labels</summary>

DPO loss falls monotonically as the gap grows and has only a limiting infimum. IPO’s squared-error target gives a finite minimiser for this pair.

</details>

<details><summary>8. 🟡 Score masking</summary>

Extra log probabilities enter its sequence sum, changing the pair margin for a property of batching. Mask them for both models.

</details>

<details><summary>9. 🔴 A third answer</summary>

Use (0.4, 0.4, 0.2) and (0.1, 0.1, 0.8) with a fixed positive reference. Both have unit A-to-B odds.

</details>

<details><summary>10. 🟡 Unpaired feedback</summary>

Cross-prompt differences retain two unknown normalisers and conflate task difficulty with preference. KTO can use the individual labels directly.

</details>

<details><summary>11. 🔴 Diagnose verbosity</summary>

Blind model identity, randomise answer order, ask for factual correctness, and report paired wins on length-matched pairs alongside the unrestricted sample. Hold prompts out by group.

</details>

<details><summary>12. 💻 Recover the optimum</summary>

Score each grid point with expected reward minus the binary KL penalty, handling zero-mass terms by continuity. Compare the maximiser to the analytic tilt; increasing resolution shrinks the discretisation error. The supplied script checks this.

</details>

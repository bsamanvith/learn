# Practice — Causal graphs and the do-calculus

### CAGR.1 🟢 Path

Classify the centre in X ← Z → Y.

### CAGR.2 🟢 Chain

Which path is lost when adjusting for a mediator on the only causal chain?

### CAGR.3 🟢 Descendant

In X → S ← Y and S → R, what happens on conditioning on R?

### CAGR.4 🟡 Risk

Compute the target untreated risk if 75% are well prepared.

### CAGR.5 🟡 Overlap

All well-prepared students receive the guide. Which quantity is missing?

### CAGR.6 🟡 Action

How is do(A=a) represented in a causal DAG?

### CAGR.7 🟡 Front door

Write the binary mediator formula using sums.

### CAGR.8 🔴 Hidden cause

Add an unobserved common cause of M and Y to the front-door graph. Which step fails?

### CAGR.9 🔴 Faithfulness

Does an open path force dependence for every parameter choice?

### CAGR.10 🟣 Selection

Prove the invitees have negative covariance for two fair independent qualifications.

### CAGR.11 🟣 Mixtures

Prove that a constant stratum risk difference survives standardisation.

### CAGR.12 🔁 Outcome notation

Convert the guide effect to a potential-outcome estimand.

### CAGR.13 💻 Enumerate

Modify the invitation simulation so that both qualifications are required. What happens?

## Solutions

<details><summary>CAGR.1</summary>

Both arrow tails meet at Z. It is a noncollider and conditioning there blocks the fork.

</details>

<details><summary>CAGR.2</summary>

The directed path X → M → Y closes. Conditioning on M removes the mediated portion of a total effect.

</details>

<details><summary>CAGR.3</summary>

R is a descendant of the collider, so the path through S is opened.

</details>

<details><summary>CAGR.4</summary>

Mix 0.25·0.3 and 0.75·0.7 to obtain 0.60.

</details>

<details><summary>CAGR.5</summary>

The untreated outcome regression for the well-prepared stratum has no direct observations. Standardisation there requires extrapolation.

</details>

<details><summary>CAGR.6</summary>

Replace the mechanism generating A by a constant. Delete arrows into A while retaining its downstream mechanisms.

</details>

<details><summary>CAGR.7</summary>

Sum over m of P(m given a) times the sum over b of E[Y given m,b]P(b). The inner distribution averages over treatment in the target population.

</details>

<details><summary>CAGR.8</summary>

Conditioning on A leaves M ← U → Y open, so the inner observational regression cannot identify the mediator intervention by that adjustment.

</details>

<details><summary>CAGR.9</summary>

No. Effects can cancel or a conditional mechanism can be constant. The Markov property gives the implication from d-separation to independence.

</details>

<details><summary>CAGR.10</summary>

Among the three equally likely accepted cells the joint mean of AB is 1/3, and both marginal means are 2/3. Subtract their product to get −1/9.

</details>

<details><summary>CAGR.11</summary>

Write the average difference as the sum of the stratum differences times the target weights. Pull the constant outside and use that weights sum to one.

</details>

<details><summary>CAGR.12</summary>

E[Y(1)−Y(0)] compares both guide assignments over the same target students. The crude contrast conditions on the assignments students actually chose.

</details>

<details><summary>CAGR.13</summary>

Only (1,1) is retained. Both variables are constant, leaving no within-invitee variation for a comparison.

</details>

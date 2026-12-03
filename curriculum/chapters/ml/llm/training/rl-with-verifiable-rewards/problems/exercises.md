# Practice · Learning from a checker

### 1. 🟢 A verifier contract

Give one acceptable alternate spelling and one unacceptable equivalent answer for a lowest-terms task.

### 2. 🟡 Credit assignment

Factorise a two-token sequence and derive its score gradient.

### 3. 🟡 Centre a group

Find centred and population-standardised coefficients for (1,0,0,0).

### 4. 🟣 Correct the baseline

Express the leave-one-out advantage through the group-centred advantage.

### 5. 🟡 Both clip directions

Calculate the surrogate for ratios 1.4 and 0.6 with unit positive and negative advantages and clip width 0.2.

### 6. 🟡 Length weighting

With identical advantage, compare a token in a ten-token answer to one in a forty-token answer under sequence averaging.

### 7. 🟣 Useful groups

Derive the probability of a mixed group and evaluate four draws at success probability one half.

### 8. 🔴 Dependent siblings

All siblings copy one random draw. How does the mixed-group formula change?

### 9. 🟡 A filtering cost

At mixed-group probability 0.25, how many groups on average must dynamic sampling generate per retained group?

### 10. 🔴 Entropy proxy

Can high token entropy coexist with a single mathematical strategy?

### 11. 🟡 Budget reversal

Reproduce the two-task pass@4 comparison in the text.

### 12. 💻 Enumerate the estimator

Enumerate every binary group of four. Compare the expected centred gradient for a Bernoulli logit to its analytic gradient.

## Solutions

<details><summary>1. 🟢 A verifier contract</summary>

Whitespace around 1/2 can be harmless. The value 2/4 is equivalent but violates lowest terms. Test both cases.

</details>

<details><summary>2. 🟡 Credit assignment</summary>

Write the probability as a product of first-token and conditional second-token probabilities. The gradient of its logarithm adds the two log gradients.

</details>

<details><summary>3. 🟡 Centre a group</summary>

Mean 0.25, deviation about 0.433. The centred values are 0.75 and −0.25; dividing gives about 1.732 and −0.577.

</details>

<details><summary>4. 🟣 Correct the baseline</summary>

Removing the self reward gives $R_i-(G\bar R-R_i)/(G-1)=G(R_i-\bar R)/(G-1)$.

</details>

<details><summary>5. 🟡 Both clip directions</summary>

For positive advantage take minima of raw and clipped ratios, yielding 1.2 and 0.6. For negative advantage the minima are −1.4 and −0.8.

</details>

<details><summary>6. 🟡 Length weighting</summary>

Its coefficient is four times as large in the short answer. A common denominator removes this particular ratio.

</details>

<details><summary>7. 🟣 Useful groups</summary>

Exclude two disjoint constant groups. Each has mass 1/16, leaving 14/16.

</details>

<details><summary>8. 🔴 Dependent siblings</summary>

The marginal success rate can be interior while the group is constant with probability one. Independence was essential.

</details>

<details><summary>9. 🟡 A filtering cost</summary>

Under independent repeated trials the waiting time is geometric with mean four.

</details>

<details><summary>10. 🔴 Entropy proxy</summary>

A writer can vary word choice widely while following the same proof. Cluster solutions by strategy or intermediate states to measure diversity at that level.

</details>

<details><summary>11. 🟡 Budget reversal</summary>

Average the two per-task probabilities of at least one success. The original mixture gives 0.9375 and the updated one about 0.6719.

</details>

<details><summary>12. 💻 Enumerate the estimator</summary>

Weight each bit pattern by its Bernoulli probability and average $(R_i-\bar R)(R_i-p)$ within it. The result is three quarters of $p(1-p)$; the supplied code verifies this.

</details>

# Practice — Design of experiments

### EXDE.1 🟢 Units

A teacher gives each whole room one sheet. What is the assignment unit?

### EXDE.2 🟢 Target

Distinguish an enrolled-student effect from a population effect.

### EXDE.3 🟢 Replication

Does photocopying a scored answer supply another replicate?

### EXDE.4 🟡 Weight

Rooms of 10 and 30 have effects 4 and 2. Compute the student-average effect.

### EXDE.5 🟡 Interaction

Means are 10, 13, 12, 15 for neither, A, B and both. Compute interaction.

### EXDE.6 🟡 Half fraction

For signs ±1 and C=AB, compute AC.

### EXDE.7 🟡 Power

What happens to required sample size if the target effect halves?

### EXDE.8 🔴 Placebo

A designer blocks on final score. Explain the problem.

### EXDE.9 🔴 Sharp null

How does a permutation test exploit a sharp no-effect null?

### EXDE.10 🟣 Block proof

Prove that the weighted block estimate is unbiased.

### EXDE.11 🟣 Alias proof

Why can no regression distinguish AB and C on a fraction with C=AB?

### EXDE.12 🔁 ANOVA

When does the fitted coefficient on A equal the simple effect without B?

### EXDE.13 💻 Enumerate

Enumerate all ways to treat two of four units and compare the mean estimated effect with the known effect.

## Solutions

<details><summary>EXDE.1</summary>

The classroom. Variation between rooms, including any teacher differences, enters the treatment comparison.

</details>

<details><summary>EXDE.2</summary>

The first averages the enrolled students’ potential-outcome differences. The second averages over a specified wider population and requires a transport assumption.

</details>

<details><summary>EXDE.3</summary>

No new unit or assignment is introduced. It duplicates a measurement.

</details>

<details><summary>EXDE.4</summary>

Weight by 1/4 and 3/4 to get 2.5. Equal room weighting would give 3.

</details>

<details><summary>EXDE.5</summary>

The A differences are 3 and 3. Their difference is zero on this scale.

</details>

<details><summary>EXDE.6</summary>

AC=A²B=B. The AC interaction and B main effect share the same design column.

</details>

<details><summary>EXDE.7</summary>

The squared effect is in the denominator. Holding other inputs fixed multiplies the approximate requirement by four.

</details>

<details><summary>EXDE.8</summary>

Final score is downstream of assignment. Such a rule cannot define pre-assignment randomisation blocks and conditioning on it can distort comparisons.

</details>

<details><summary>EXDE.9</summary>

Under this null every missing potential outcome equals the observed one. Reassign labels using the actual block and arm constraints and compare the observed statistic with its randomisation distribution.

</details>

<details><summary>EXDE.10</summary>

Each within-block difference is unbiased under that block’s randomisation. Linearity and fixed block weights give the target weighted average.

</details>

<details><summary>EXDE.11</summary>

Their columns are identical on every observed run. Adding t to one coefficient and subtracting t from the other leaves every fitted value unchanged.

</details>

<details><summary>EXDE.12</summary>

With an intercept, 0/1 coding and A, B, AB in the model, evaluating the fitted difference at B=0 removes the interaction term.

</details>

<details><summary>EXDE.13</summary>

Hold the four baseline scores fixed, add two only to treated outcomes, evaluate each assignment and average. Each unit appears in three of six treated sets, so the average difference is two.

</details>

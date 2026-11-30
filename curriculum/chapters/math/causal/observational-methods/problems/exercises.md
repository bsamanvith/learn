# Practice — Causal effects from observational data

### OBME.1 🟢 Estimand

Name the target of a two-period DiD in this library example.

### OBME.2 🟢 Weights

A unit has propensity 0.25. Give its treated and control weights.

### OBME.3 🟢 Support

At one branch everyone gets reminders. Can its control mean be recovered by IPW alone?

### OBME.4 🟡 Wald

Outcome and uptake differences are 0.04 and 0.2. Compute the ratio.

### OBME.5 🟡 Trend

Suppose treated returns would have risen by eight points without reminders. Quantify bias in the worked DiD.

### OBME.6 🟡 Sharp cutoff

A late-return count of four triggers reminders. Can data with only integer counts identify a continuity limit nonparametrically?

### OBME.7 🟡 Balance

A weighted comparison balances all recorded covariates. Does that establish exchangeability?

### OBME.8 🔴 Weak IV

Why can a tiny first stage make an apparently precise outcome contrast uninformative?

### OBME.9 🔴 Target change

What changes when matching drops treated units outside common support?

### OBME.10 🟣 Weight proof

Show that inverse weighting recovers a treatment-specific conditional mean.

### OBME.11 🟣 IV proof

Derive the first stage as the complier fraction under monotonicity.

### OBME.12 🔁 Survey link

How do inverse survey and treatment weights differ in meaning?

### OBME.13 💻 Sensitivity

Add a direct encouragement effect of 0.03 to the worked example and recompute the ratio.

## Solutions

<details><summary>OBME.1</summary>

The post-period mean effect for the treated branch population under the specified parallel-trends and composition assumptions.

</details>

<details><summary>OBME.2</summary>

A treated unit would receive 4. A control unit would receive 1/0.75 = 4/3.

</details>

<details><summary>OBME.3</summary>

No control outcomes exist there. An infinite or undefined weight cannot create the missing support.

</details>

<details><summary>OBME.4</summary>

0.04/0.2 = 0.2 outcome units per induced uptake, with a complier-effect interpretation under the IV assumptions.

</details>

<details><summary>OBME.5</summary>

The true effect is 12−8=4, and the DiD is 7. The bias of three equals the untreated trend difference 8−5.

</details>

<details><summary>OBME.6</summary>

A fixed integer grid has no sequence approaching the cutoff from both sides. Estimation needs extra assumptions such as local randomisation or a specified extrapolation.

</details>

<details><summary>OBME.7</summary>

Unrecorded causes can still differ. Balance diagnoses measured variables and overlap only.

</details>

<details><summary>OBME.8</summary>

Dividing by a small noisy number magnifies uncertainty. Ratio confidence procedures must account for uncertainty in the first stage.

</details>

<details><summary>OBME.9</summary>

The retained treated population may differ from all treated units. Report the retained population and avoid generalising without extra assumptions.

</details>

<details><summary>OBME.10</summary>

Given X, the expectation of I(A=a)Y is P(A=a given X) times E[Y given A=a,X]. Dividing by the positive propensity cancels the first factor.

</details>

<details><summary>OBME.11</summary>

Each potential uptake difference is either zero or one. Its mean is the fraction equal to one. Independence and consistency identify that mean by the encouragement-group difference.

</details>

<details><summary>OBME.12</summary>

One inverts inclusion in a sample. The other inverts receipt of a particular treatment conditional on baseline covariates. Both reconstruct a target average by representing under-observed units.

</details>

<details><summary>OBME.13</summary>

The numerator becomes 0.09. Dividing by 0.30 yields 0.30, exceeding the actual complier effect by 0.10.

</details>

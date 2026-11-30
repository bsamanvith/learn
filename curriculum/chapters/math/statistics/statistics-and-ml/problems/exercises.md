# Practice — Statistics versus machine learning: two cultures

### STANML.1 🟢 Target

For hourly bike counts, specify a predictive question and a parameter question.

### STANML.2 🟢 Loss

When would absolute error make more sense than squared error?

### STANML.3 🟢 Split

Repeated records come from one station. What split tests a new station?

### STANML.4 🟡 Null direction

Give a coefficient change invisible on duplicate inputs.

### STANML.5 🟡 Extrapolate

For slopes (0,3) and (3,0), compare forecasts at (2,1).

### STANML.6 🟡 Shrinkage

Find the least-penalised pair among slopes summing to three.

### STANML.7 🟡 Validation

Why is the smallest validation loss among many candidates optimistic?

### STANML.8 🔴 Different claim

Can swapping the two thermometer coefficients prove a causal effect?

### STANML.9 🔴 Biased labels

Suppose only large residuals are labelled. What happens to the correction?

### STANML.10 🟣 Unbiasedness

Prove the corrected estimator targets the mean for independent representative samples and a fixed predictor.

### STANML.11 🟣 Precision

Derive a condition for improvement over the labelled mean.

### STANML.12 🔁 Model selection

You tuned on shuffled dates but must forecast next winter. What evidence is missing?

### STANML.13 💻 Run a shift

Modify the simulation so the second sensor is always one lower at deployment. Which slopes fail if Y remains three times the first?

## Solutions

<details><summary>STANML.1</summary>

Next-hour squared error targets future counts. A mean weekday–weekend difference targets a population contrast and needs a specified date range.

</details>

<details><summary>STANML.2</summary>

When each unit of error has roughly constant cost. The population minimiser of absolute loss is a conditional median.

</details>

<details><summary>STANML.3</summary>

Hold out whole stations so station-specific information cannot leak from their test records into training.

</details>

<details><summary>STANML.4</summary>

Adding t to one slope and subtracting t from the other changes a prediction by t(X₁−X₂), zero on these inputs.

</details>

<details><summary>STANML.5</summary>

The two dot products are 3 and 6. Agreement on the training support provides no evidence between them here.

</details>

<details><summary>STANML.6</summary>

Writing b for the first slope gives b²+(3−b)² = 2(b−1.5)²+4.5, minimised at (1.5,1.5).

</details>

<details><summary>STANML.7</summary>

Random validation noise sometimes favours each candidate. Picking the minimum preferentially retains a favourable error realisation.

</details>

<details><summary>STANML.8</summary>

No intervention on a temperature measurement is specified. Causal interpretation needs a treatment and assumptions identifying its effect.

</details>

<details><summary>STANML.9</summary>

Their average exceeds the target residual mean, so adding it overcorrects on average.

</details>

<details><summary>STANML.10</summary>

The two expectations are E[f(X)] and E[Y−f(X)]. Their sum is E[Y] by linearity.

</details>

<details><summary>STANML.11</summary>

With independent samples compare Var(f)/N + Var(Y−f)/n to Var(Y)/n. Improvement requires n Var(f)/N + Var(Y−f) < Var(Y).

</details>

<details><summary>STANML.12</summary>

A later holdout with winter coverage tests time shift. Refit preprocessing using only information available at each forecast origin.

</details>

<details><summary>STANML.13</summary>

A forecast with second slope b falls short by b on every row, so mean squared error is b². Training error stays zero.

</details>

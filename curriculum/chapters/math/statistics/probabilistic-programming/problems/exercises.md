# Practice — Probabilistic programming

### PRPR.1 🟢 Read the trace

Write the joint density of a proposed p and an ordered record of seven heads and three tails.

### PRPR.2 🟢 Counts or sequences

If you record only the head count, which factor enters the likelihood?

### PRPR.3 🟢 Predict once

Compute the probability that the next toss is heads.

### PRPR.4 🟡 Predict twice

Compute the probability of two more heads. Why does squaring the posterior mean fail?

### PRPR.5 🟡 Count effective draws

Weights normalise to 0.5, 0.25, 0.25. Compute weight ESS.

### PRPR.6 🟡 Change proposal

A colleague proposes biases from a uniform distribution. Which weights should they use?

### PRPR.7 🟡 Follow the gradient

For the coin posterior find the stationary point of the log density.

### PRPR.8 🔴 Change units

Set η = log τ for a positive scale. What happens to its density?

### PRPR.9 🔴 Diagnose a funnel

A chain visits large scales often and reports divergences near zero. Can dropping the divergent samples repair it?

### PRPR.10 🟣 An exact variational family

Prove the exact posterior maximises the ELBO when it is available.

### PRPR.11 🟣 Same hierarchy

Prove that drawing z from a standard normal and defining θ = μ + τz preserves the centred conditional law for τ positive.

### PRPR.12 🔁 Particle update

A batch of particles approximates yesterday’s posterior. A new independent observation arrives. Give the sequential importance update.

### PRPR.13 💻 Compare inference engines

Run ppl.py. Compare the two effective sample sizes it reports and explain why their definitions differ.

## Solutions

<details><summary>PRPR.1</summary>

The prior density is 6p(1−p). Independence conditional on p gives likelihood p⁷(1−p)³, so the joint density is 6p⁸(1−p)⁴.

</details>

<details><summary>PRPR.2</summary>

There are 120 sequences with seven heads. The factor 120 cancels on normalising the posterior but matters for the marginal probability of the count.

</details>

<details><summary>PRPR.3</summary>

Integrating the conditional probability p against Beta(9,5) gives its mean 9/14.

</details>

<details><summary>PRPR.4</summary>

Both tosses share p. Integrate p² to get 9·10/(14·15) = 3/7. Squaring the mean would discard posterior uncertainty in p.

</details>

<details><summary>PRPR.5</summary>

The sum of squares is 3/8, so the reciprocal is 8/3. Unequal weights concentrate the contribution of the three draws.

</details>

<details><summary>PRPR.6</summary>

Use likelihood times prior density divided by proposal density. The uniform density on (0,1) equals one, leaving the joint score.

</details>

<details><summary>PRPR.7</summary>

Differentiate 8 log p + 4 log(1−p) to get 8/p − 4/(1−p). It vanishes at 2/3. The second derivative is negative throughout the open interval.

</details>

<details><summary>PRPR.8</summary>

The probability of a tiny interval is preserved. Its width in τ is exp(η) times its width in η, so add η to the old log density evaluated at exp(η).

</details>

<details><summary>PRPR.9</summary>

Deleting draws cannot reconstruct unexplored mass. Inspect the location of divergences, reparameterise or tune, then rerun and compare independent chains and scale summaries.

</details>

<details><summary>PRPR.10</summary>

Subtract the ELBO from log evidence. The difference is the expectation under q of log(q/posterior), a nonnegative KL divergence. It vanishes when q equals the posterior almost everywhere.

</details>

<details><summary>PRPR.11</summary>

The inverse map has derivative 1/τ. Multiplying the standard normal density at (θ−μ)/τ by 1/τ gives the normal density with mean μ and variance τ².

</details>

<details><summary>PRPR.12</summary>

Multiply each old weight by the conditional likelihood of the new observation, then normalise. If the mass concentrates on very few particles, resampling can help, but duplicated particles may need rejuvenation.

</details>

<details><summary>PRPR.13</summary>

The weighting section takes the reciprocal sum of squared normalised weights. The school chain estimates serial correlation in log scale and discounts repeated information. The latter depends on the particular summary and the truncation rule.

</details>

# Exercises · Waves in random media

### RM.1 Zero mean field

Rotate every phasor by a common arbitrary angle. What follows about the ensemble mean?

<details>
<summary>Solution</summary>

Its law is unchanged, so the mean must equal every rotation of itself. Only zero satisfies that relation.

</details>

### RM.2 Positive intensity

Compute the mean intensity of the normalized phasor sum.

<details>
<summary>Solution</summary>

The diagonal terms sum to one and independent phases cancel all other terms after averaging.

</details>

### RM.3 Draw a grain

If $U$ is uniform on $(0,1)$, show that $-\ln U$ has unit exponential intensity.

<details>
<summary>Solution</summary>

For $s\ge0$, the probability of exceeding $s$ is the probability that $U<e^{-s}$, equal to $e^{-s}$.

</details>

### RM.4 Weak and bright pixels

What fraction of fully developed grains exceed twice their mean?

<details>
<summary>Solution</summary>

Integrate the normalized density from two to infinity to get $e^{-2}$.

</details>

### RM.5 One path

Evaluate contrast at $N=1$.

<details>
<summary>Solution</summary>

The field phase is random but the magnitude is fixed, giving zero contrast.

</details>

### RM.6 Two paths

Use the fourth moment to find the contrast for two equal independent phasors.

<details>
<summary>Solution</summary>

The variance is $1-1/2$ at unit mean, giving $1/\sqrt2$.

</details>

### RM.7 Four images

Average four independent exponential images. Find the variance and contrast.

<details>
<summary>Solution</summary>

At unit mean the variance is $1/4$ and contrast $1/2$.

</details>

### RM.8 Correlated exposures

For two unit-variance exposures with covariance $q$, find the variance of their average.

<details>
<summary>Solution</summary>

Expanding the variance of the sum gives $(1+q)/2$.

</details>

### RM.9 Detector bins

Why might averaging neighbouring pixels reduce contrast less than predicted by independence?

<details>
<summary>Solution</summary>

Pixels within one grain sample correlated fields and intensities.

</details>

### RM.10 Diffusion width

With significant boundaries nearby, why can a measured mean-square radius depart from $2dDt$?

<details>
<summary>Solution</summary>

The integration-by-parts derivation has surface terms that can be appreciable near a wall or open boundary.

</details>

### RM.11 Uniform state

Find participation for equal probability on $K$ sites.

<details>
<summary>Solution</summary>

Fourth powers sum to $K/K^2$, so participation is $K$.

</details>

### RM.12 Single-site state

Find participation if one probability is one and all others zero.

<details>
<summary>Solution</summary>

The squared probabilities sum to one, giving participation one.

</details>

### RM.13 Normalization

Why normalize eigenvectors before computing the participation formula used here?

<details>
<summary>Solution</summary>

Rescaling amplitudes changes their fourth-power sum. Normalization lets the squared amplitudes serve as probabilities.

</details>

### RM.14 Finite sample

Suggest a stronger localization test than a single small-chain participation value.

<details>
<summary>Solution</summary>

Compare many disorder realizations over growing lengths at comparable energies and inspect spatial decay as well.

</details>

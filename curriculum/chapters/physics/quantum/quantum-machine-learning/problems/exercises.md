# Exercises · Quantum machine learning

### QM.1 Compose rotations

Find the prediction after two y rotations on zero.

<details>
<summary>Solution</summary>

Their angles add and the Z expectation is $\cos(x+\theta)$.

</details>

### QM.2 Parameter shift

Subtract the two shifted expectations.

<details>
<summary>Solution</summary>

Cosine addition gives $-2\sin(x+\theta)$ before division by two.

</details>

### QM.3 Gradient at zero

Evaluate the derivative at $x=\theta=0$.

<details>
<summary>Solution</summary>

It vanishes at this extremum, though it is nonzero at other angles.

</details>

### QM.4 Cost gradient

Differentiate a squared loss for one label.

<details>
<summary>Solution</summary>

Multiply $2(f-y)$ by the derivative of $f$.

</details>

### QM.5 Compute overlap

Evaluate $\langle\phi(x)|\phi(z)\rangle$.

<details>
<summary>Solution</summary>

The cosine difference identity gives $\cos[(x-z)/2]$.

</details>

### QM.6 Opposite inputs

Find the kernel when angles differ by $\pi$.

<details>
<summary>Solution</summary>

Their states are orthogonal and the kernel is zero.

</details>

### QM.7 Periodicity

Why can you shift one input by $2\pi$?

<details>
<summary>Solution</summary>

The state changes sign, leaving the squared overlap invariant.

</details>

### QM.8 Feature map

Reconstruct the kernel by a real dot product.

<details>
<summary>Solution</summary>

Dot $(1,\cos x,\sin x)/\sqrt2$ with its counterpart at $z$ and apply the cosine difference formula.

</details>

### QM.9 Rank bound

A training set has twenty distinct angles. Bound the rank of its Gram matrix.

<details>
<summary>Solution</summary>

Write it as $\Phi\Phi^T$ with three columns in $\Phi$. Rank is at most three.

</details>

### QM.10 Shot variance

What upper bound holds for the independent two-shift gradient variance with $S$ shots per shift?

<details>
<summary>Solution</summary>

Each Pauli variance is at most one, giving total at most $1/(2S)$.

</details>

### QM.11 Shared parameters

Why does the simple shift rule need care if the parameter controls two gates?

<details>
<summary>Solution</summary>

The chain rule adds partial derivatives for both occurrences and higher parameter frequencies can appear.

</details>

### QM.12 Reference access

What circuit estimates overlap with a state prepared by $U(z)$?

<details>
<summary>Solution</summary>

Apply $U(z)^\dagger U(x)$ to zero and measure the all-zero probability.

</details>

### QM.13 Holdout

Why reserve labels during model selection?

<details>
<summary>Solution</summary>

Evaluation on unseen data tests generalization and avoids measuring fit to labels used for tuning.

</details>

### QM.14 Scaling claim

An experiment uses fewer training iterations. Does that by itself show computational advantage?

<details>
<summary>Solution</summary>

Total time, preparation, measurement, precision and classical baselines at matched predictive quality also enter.

</details>

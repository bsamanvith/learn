# Exercises · Statistical mechanics of learning

### SL.1 One input

Count homogeneous dichotomies of one nonzero input.

<details>
<summary>Solution</summary>

A weight can point along it or against it, giving two signs.

</details>

### SL.2 One dimension

How many dichotomies can a homogeneous separator realise in one dimension for nonzero patterns?

<details>
<summary>Solution</summary>

Two, from the two possible signs of the weight.

</details>

### SL.3 Shattering

Show all labels fit when $P\le d$ in general position.

<details>
<summary>Solution</summary>

The binomial sum includes every term in the expansion of $2^{P-1}$, so $C(P,d)=2^P$.

</details>

### SL.4 Boundary load

Derive the separation probability at $P=2d$.

<details>
<summary>Solution</summary>

The binomial has $2d-1$ trials, so complementary outcomes pair across the cut at $d-1$ with equal mass.

</details>

### SL.5 Finite exception

May a sequence of inputs with $P>2d$ have a separable labeling?

<details>
<summary>Solution</summary>

Yes. Any fixed nonorthogonal direction supplies one realizable labeling. Capacity is a typical statement about random signs.

</details>

### SL.6 Margin

If weights can be rescaled freely, why must one normalise them to define a meaningful positive margin?

<details>
<summary>Solution</summary>

Rescaling preserves signs while multiplying every signed field. Fixing the norm or defining geometric distance removes that freedom.

</details>

### SL.7 Opposite teacher

Evaluate test error for student direction opposite to the teacher.

<details>
<summary>Solution</summary>

The angle is $\pi$, and the predictors disagree almost surely under continuous isotropic inputs.

</details>

### SL.8 Overlap

Find the expected sign error at normalised overlap $1/2$.

<details>
<summary>Solution</summary>

The angle is $\pi/3$, giving error $1/3$.

</details>

### SL.9 Teacher labels

Does the random-label capacity threshold make a noiseless teacher-labeled dataset inseparable at high load?

<details>
<summary>Solution</summary>

No. The teacher itself is a separator almost surely for continuous inputs.

</details>

### SL.10 Noise amplification

In one sampled singular direction with singular value $s$, how does coefficient variance scale?

<details>
<summary>Solution</summary>

Projected noise of variance $\sigma^2$ is divided by $s$, giving variance $\sigma^2/s^2$.

</details>

### SL.11 Residual rank

For a tall Gaussian design, what dimension remains after projecting one column off the other $d-1$ columns?

<details>
<summary>Solution</summary>

Their span has dimension $d-1$ almost surely, leaving $n-d+1$ dimensions.

</details>

### SL.12 Square matrices

Why can expected inverse risk diverge even if a square Gaussian matrix is invertible almost surely?

<details>
<summary>Solution</summary>

Rare nearly singular matrices can make the positive inverse moments nonintegrable.

</details>

### SL.13 Signal bias

In noiseless underdetermined regression, what teacher component does the minimum-norm solution omit?

<details>
<summary>Solution</summary>

It returns the projection onto the row space, omitting the orthogonal null-space component.

</details>

### SL.14 Check the axes

A classification graph uses $P/d$ and a regression graph uses $d/n$. Can their critical loads be compared without further assumptions?

<details>
<summary>Solution</summary>

Specify both ratios and both tasks. Classification concerns random dichotomy feasibility, whereas regression concerns squared prediction error and a singular-value threshold.

</details>

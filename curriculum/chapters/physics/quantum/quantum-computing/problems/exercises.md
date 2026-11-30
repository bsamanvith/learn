# Exercises · Quantum computing

### QC.1 Normalize the start

Show the Hadamard product state has unit norm.

<details>
<summary>Solution</summary>

There are $N$ amplitudes of size $1/\sqrt N$, giving unit squared norm.

</details>

### QC.2 Two axes

Show the marked and unmarked group vectors are orthogonal.

<details>
<summary>Solution</summary>

They have disjoint support on an orthonormal basis.

</details>

### QC.3 Phase oracle

Prove the phase oracle is unitary.

<details>
<summary>Solution</summary>

It is diagonal with real entries of magnitude one and squares to identity.

</details>

### QC.4 Diffusion

Verify $(2|s\rangle\langle s|-I)^2=I$.

<details>
<summary>Solution</summary>

Expand and use idempotence of the rank-one projector.

</details>

### QC.5 Rotation rule

Compose the two angle reflections.

<details>
<summary>Solution</summary>

First $\alpha\mapsto-\alpha$, then $-\alpha\mapsto2\theta+\alpha$.

</details>

### QC.6 One call

With one marked item of four, find $\theta$ and the one-call probability.

<details>
<summary>Solution</summary>

$\theta=\pi/6$ and $\sin^2(3\theta)=1$.

</details>

### QC.7 Overshoot

For the same catalog, find success after two iterations.

<details>
<summary>Solution</summary>

$\sin^2(5\pi/6)=1/4$.

</details>

### QC.8 Mean reflection

How does diffusion change amplitude $a_j$?

<details>
<summary>Solution</summary>

Its component becomes $2\bar a-a_j$, where $\bar a$ is the arithmetic mean of amplitudes.

</details>

### QC.9 Change scale

At fixed small marked count, how does quadrupling the catalog affect query cost?

<details>
<summary>Solution</summary>

The leading square-root cost doubles.

</details>

### QC.10 Frequency ambiguity

Why might a measured multiple of $1/r$ have a smaller reduced denominator?

<details>
<summary>Solution</summary>

The numerator and $r$ may share a common factor.

</details>

### QC.11 Validate a period

What property must a candidate order satisfy?

<details>
<summary>Solution</summary>

The corresponding modular power returns one. Minimality can require further checks.

</details>

### QC.12 Approximate gates

Why state an accuracy in a finite gate alphabet?

<details>
<summary>Solution</summary>

Countably many exact circuits approximate a continuum of rotations.

</details>

### QC.13 Sampling cost

What happens to independent sampling error if shots quadruple?

<details>
<summary>Solution</summary>

Standard error falls by a factor of two at fixed outcome distribution.

</details>

### QC.14 A fair timing

List additional costs beyond oracle calls in an end-to-end search.

<details>
<summary>Solution</summary>

Include predicate evaluation and uncomputation, initialization, compilation, readout, and candidate verification.

</details>

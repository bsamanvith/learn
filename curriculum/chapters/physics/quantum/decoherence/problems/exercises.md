# Exercises · Open quantum systems and decoherence

### DQ.1 Trace a record

Compute the reduced term from $|0,e_0\rangle\langle1,e_1|$.

<details>
<summary>Solution</summary>

Partial tracing gives $\langle e_1|e_0\rangle |0\rangle\langle1|$.

</details>

### DQ.2 Identical records

Let $e_1=e_0$. What is the balanced output purity?

<details>
<summary>Solution</summary>

The overlap has magnitude one, leaving a pure state.

</details>

### DQ.3 Orthogonal records

Find the reduced matrix for orthogonal records and equal input amplitudes.

<details>
<summary>Solution</summary>

It is the identity divided by two.

</details>

### DQ.4 Minus overlap

Set $\eta=-1$. Find visibility and fixed-phase plus probability.

<details>
<summary>Solution</summary>

Visibility is one but the state is minus, giving zero plus probability.

</details>

### DQ.5 Phase scan

Derive visibility from the given extrema.

<details>
<summary>Solution</summary>

Their difference is $|\eta|$ and their sum one.

</details>

### DQ.6 Kraus normalization

Verify trace preservation for the phase-flip representation.

<details>
<summary>Solution</summary>

The two products $K_j^\dagger K_j$ sum to $(1+\eta)I/2+(1-\eta)I/2=I$.

</details>

### DQ.7 Z action

What does conjugation by Z do to a matrix in the z basis?

<details>
<summary>Solution</summary>

Its off-diagonal entries change sign, while its diagonal entries are unchanged.

</details>

### DQ.8 Semigroup

Compose two dephasing factors $e^{-\gamma s}$ and $e^{-\gamma t}$.

<details>
<summary>Solution</summary>

Multiplication yields $e^{-\gamma(s+t)}$.

</details>

### DQ.9 Half visibility

At what time has exponential visibility fallen to one half?

<details>
<summary>Solution</summary>

$t=\ln2/\gamma$.

</details>

### DQ.10 Purity floor

For an initially balanced state with no relaxation, what limiting purity occurs under full dephasing?

<details>
<summary>Solution</summary>

The equal diagonal mixture gives purity one half.

</details>

### DQ.11 Trace derivative

Why does a commutator have zero trace?

<details>
<summary>Solution</summary>

The two products have equal traces by cyclicity.

</details>

### DQ.12 Population eigenstate

Start from $|0\rangle$. Does pure z dephasing reduce purity here?

<details>
<summary>Solution</summary>

No. The state is invariant under Z conjugation.

</details>

### DQ.13 Finite-environment example

When is the first zero of $\cos(gt)$ for positive g?

<details>
<summary>Solution</summary>

At $t=\pi/(2g)$.

</details>

### DQ.14 Local versus joint

Can one infer destruction of the full joint-state coherence just from local zero visibility?

<details>
<summary>Solution</summary>

No. It may reside in correlations with distinguishable records.

</details>

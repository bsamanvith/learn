# Exercises · The quantum harmonic oscillator

### QH.1 Scale coordinates

Verify that $q,p$ are dimensionless conjugates.

<details>
<summary>Solution</summary>

Their commutator is $[x,p_x]/\hbar=i$ and the length factors cancel.

</details>

### QH.2 Multiply operators

Compute $a^\dagger a$.

<details>
<summary>Solution</summary>

The product is $(q^2+p^2+i[q,p])/2=(q^2+p^2-1)/2$.

</details>

### QH.3 Raise a rung

Compute $\|a^\dagger|n\rangle\|^2$.

<details>
<summary>Solution</summary>

The expectation of $aa^\dagger=N+1$ gives $n+1$.

</details>

### QH.4 Why integers?

Show a noninteger number eigenvalue leads to a contradiction.

<details>
<summary>Solution</summary>

Repeated lowering crosses zero while every preceding positive eigenvalue gives a nonzero vector, violating positivity of $N$.

</details>

### QH.5 Gaussian normalization

Find the vacuum normalization constant in the $q$ coordinate.

<details>
<summary>Solution</summary>

The integral of $e^{-q^2}$ is $\sqrt\pi$, so the wavefunction prefactor is $\pi^{-1/4}$.

</details>

### QH.6 Potential energy

Find the vacuum potential contribution.

<details>
<summary>Solution</summary>

It is $\hbar\omega\langle q^2\rangle/2=\hbar\omega/4$.

</details>

### QH.7 First excited state

Give its position parity.

<details>
<summary>Solution</summary>

One creation operation on an even Gaussian yields an odd function.

</details>

### QH.8 Poisson ratio

Find $P(n+1)/P(n)$ for nonzero amplitude.

<details>
<summary>Solution</summary>

The coefficient recursion gives $|\alpha|^2/(n+1)$.

</details>

### QH.9 Zero occupation

Find $P(0)$ for $\alpha=1$.

<details>
<summary>Solution</summary>

It is $e^{-1}$.

</details>

### QH.10 Quarter turn

For real positive initial amplitude, where is the packet after a quarter period?

<details>
<summary>Solution</summary>

Its mean position is zero and its dimensionless mean momentum is $-\sqrt2|\alpha|$.

</details>

### QH.11 Half turn

Does the occupation distribution distinguish opposite amplitudes?

<details>
<summary>Solution</summary>

No. Both have the same modulus, hence the same occupation probabilities.

</details>

### QH.12 Energy variance

Find the coherent-state energy variance.

<details>
<summary>Solution</summary>

Multiply the Poisson number variance by $(\hbar\omega)^2$, giving $(\hbar\omega)^2|\alpha|^2$.

</details>

### QH.13 Trace check

Why can no finite matrices satisfy $[a,a^\dagger]=I$?

<details>
<summary>Solution</summary>

A commutator has zero trace whereas a finite identity has positive trace.

</details>

### QH.14 Model boundary

Which physical effect makes a large-amplitude trapped packet depart from this solution?

<details>
<summary>Solution</summary>

Anharmonic terms make spacings unequal and can distort or dephase the packet.

</details>

# Exercises · Operators, observables and measurement

### OM.1 Orthogonality

Prove orthogonality for eigenvalues $a\ne b$.

<details>
<summary>Solution</summary>

Compute the same inner product using Hermiticity to get $(a-b)\langle u,v\rangle=0$.

</details>

### OM.2 Completeness

How does induction terminate in the spectral proof?

<details>
<summary>Solution</summary>

Restrict to the invariant orthogonal complement, reducing the dimension by one each time.

</details>

### OM.3 Projector test

Verify $P=(I+A)/2$ is a projector when $A^2=I$ and $A$ is Hermitian.

<details>
<summary>Solution</summary>

Expansion yields $(I+2A+A^2)/4=P$ and $P^\dagger=P$.

</details>

### OM.4 Mean reading

With bright weight 0.6, find the mean.

<details>
<summary>Solution</summary>

$0.6-0.4=0.2$.

</details>

### OM.5 Variance

Find the variance at the same weight.

<details>
<summary>Solution</summary>

The second moment is one, giving $1-0.2^2=0.96$.

</details>

### OM.6 Bright filter

Normalize the bright component of the explorer state.

<details>
<summary>Solution</summary>

Divide by $\sqrt p$ to obtain $(|0\rangle+e^{i\phi}|1\rangle)/\sqrt2$.

</details>

### OM.7 Repeatability

Why is a repeated ideal bright test certain after selection?

<details>
<summary>Solution</summary>

The state lies entirely in the range of the bright projector.

</details>

### OM.8 Rotate the phase

Predict the coarse conditional bright-superposition probability at a half turn.

<details>
<summary>Solution</summary>

The selected state is orthogonal to the in-phase test state, giving zero.

</details>

### OM.9 Unconditional pair

Find the probability of a bright record followed by a passing in-phase test.

<details>
<summary>Solution</summary>

Multiply the first probability by the conditional one, giving $p(1+\cos\phi)/2$ for the coarse instrument.

</details>

### OM.10 Discard sublevel

Compute the refined density operator conditional on bright.

<details>
<summary>Solution</summary>

The two sublevels each have conditional probability one half. Sum their diagonal projectors with those weights.

</details>

### OM.11 Saturate a bound

Evaluate the uncertainty bound for $X,Y$ on spin up along $Z$.

<details>
<summary>Solution</summary>

Both spreads equal one, while half the magnitude of the commutator expectation is one.

</details>

### OM.12 Shared state

Construct noncommuting observables with a common zero eigenvector.

<details>
<summary>Solution</summary>

Use block diagonal matrices with Pauli $X,Y$ on a two-dimensional block and zero on the remaining dimension.

</details>

### OM.13 Common basis

Prove simultaneous diagonalisation for two commuting Hermitian matrices.

<details>
<summary>Solution</summary>

Commutation makes each eigenspace of the first invariant under the second. Diagonalise its Hermitian restriction in each space.

</details>

### OM.14 Canonical pair

Compute $[x,p]f$ on a rapidly decaying smooth function.

<details>
<summary>Solution</summary>

Expand $-i\hbar xf'+i\hbar(xf)'=i\hbar f$.

</details>

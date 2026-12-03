# Exercises · Quantum information theory

### QI.1 Inner product test

Choose two states of overlap magnitude $1/\sqrt2$. Compare ideal output overlap magnitude.

<details>
<summary>Solution</summary>

Two copies would give $1/2$, contradicting isometric preservation.

</details>

### QI.2 Copy an alphabet

Describe the result of CNOT on $|j,0\rangle$.

<details>
<summary>Solution</summary>

It maps to $|j,j\rangle$ for each computational basis label.

</details>

### QI.3 Kraus construction

Construct an isometry from a trace-preserving Kraus list.

<details>
<summary>Solution</summary>

Set $V=\sum_j K_j\otimes|j\rangle$. Environment orthogonality gives $V^\dagger V=I$.

</details>

### QI.4 Partial transpose

Find a negative eigenvector of the partially transposed Bell density.

<details>
<summary>Solution</summary>

For the usual equal 00 and 11 Bell state, the antisymmetric 01/10 combination has eigenvalue $-1/2$.

</details>

### QI.5 Trace a branch

Why do the erasure dilation’s cross terms vanish when tracing the environment?

<details>
<summary>Solution</summary>

The flag has zero overlap with either qubit basis state.

</details>

### QI.6 Flag entropy

List receiver eigenvalues for source weights $p,1-p$.

<details>
<summary>Solution</summary>

They are $(1-\epsilon)p,(1-\epsilon)(1-p),\epsilon$.

</details>

### QI.7 Difference

Subtract the receiver and environment block-entropy formulas.

<details>
<summary>Solution</summary>

Their binary flag terms cancel, leaving $(1-2\epsilon)S(\rho)$.

</details>

### QI.8 Pure source

Predict coherent information for a source fixed to one known state.

<details>
<summary>Solution</summary>

Its entropy is zero, so the difference is zero at every erasure probability.

</details>

### QI.9 Two rates

At one-quarter erasure, compare unassisted classical and quantum capacities.

<details>
<summary>Solution</summary>

Classical capacity is $3/4$ bit and quantum capacity is $1/2$ qubit per use.

</details>

### QI.10 Further erasures

For $\epsilon<1/2$, which fraction of delivered qubits should be retained to simulate the environment?

<details>
<summary>Solution</summary>

Retain $\epsilon/(1-\epsilon)$ of delivered qubits, giving overall success probability $\epsilon$.

</details>

### QI.11 Mixed counterexample

Give a separable state with local entropy one bit.

<details>
<summary>Solution</summary>

An equal mixture of 00 and 11 has maximally mixed marginals but is a mixture of product states.

</details>

### QI.12 Schmidt entropy

Find the entanglement of $\sqrt p|00\rangle+\sqrt{1-p}|11\rangle$.

<details>
<summary>Solution</summary>

It is the binary entropy $h_2(p)$ because the reduced eigenvalues are $p,1-p$.

</details>

### QI.13 Units

Why describe a quantum capacity in qubits per use?

<details>
<summary>Solution</summary>

The operational task preserves an arbitrary register whose dimension grows exponentially with the number of transmitted qubits.

</details>

### QI.14 Assistance

Why state the availability of a backward channel?

<details>
<summary>Solution</summary>

Feedback or two-way classical communication changes which coding and entanglement-distillation protocols are permitted.

</details>

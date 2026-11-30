# Exercises · Density matrices and mixed states

### DM.1 Trace

Show that a mixture of normalized projectors has unit trace.

<details>
<summary>Solution</summary>

Each projector has trace one and its weights sum to one.

</details>

### DM.2 Positivity

Evaluate $\langle v|\rho|v\rangle$ for an ensemble mixture.

<details>
<summary>Solution</summary>

It is the sum of nonnegative weighted squared overlaps.

</details>

### DM.3 Equal z mixture

Mix equal up and down z states.

<details>
<summary>Solution</summary>

Their projectors sum to identity, so the density matrix is $I/2$.

</details>

### DM.4 Equal x mixture

Repeat for plus and minus x states.

<details>
<summary>Solution</summary>

They also resolve the identity and give $I/2$, with identical local measurement statistics.

</details>

### DM.5 Purity bound

Derive the lower bound $1/d$ from the eigenvalues.

<details>
<summary>Solution</summary>

$(\sum_i\lambda_i)^2\le d\sum_i\lambda_i^2$ gives the result.

</details>

### DM.6 Coincident preparations

Mix two identical pure states with arbitrary weights.

<details>
<summary>Solution</summary>

Their projectors coincide, leaving that same pure projector.

</details>

### DM.7 Orthogonal mixture

Take equal weights and Bloch separation $\pi$. What is the Bloch vector?

<details>
<summary>Solution</summary>

The vectors cancel, giving zero.

</details>

### DM.8 Qubit spectrum

Give the eigenvalues of a state with Bloch length $r$.

<details>
<summary>Solution</summary>

They are $(1\pm r)/2$.

</details>

### DM.9 Expectation direction

Which Bloch vector component is $\langle Z\rangle$?

<details>
<summary>Solution</summary>

The z component by the Pauli trace identities.

</details>

### DM.10 Bell reduction

Trace the second qubit out of $(|00\rangle+|11\rangle)/\sqrt2$.

<details>
<summary>Solution</summary>

Orthogonal partner labels remove the cross terms, leaving $I/2$.

</details>

### DM.11 Product reduction

Trace B from $\rho_A\otimes\rho_B$.

<details>
<summary>Solution</summary>

The second trace is one, leaving $\rho_A$.

</details>

### DM.12 Pure entropy

Evaluate entropy for eigenvalues $(1,0)$.

<details>
<summary>Solution</summary>

Both terms contribute zero by $\log 1=0$ and the zero-weight convention.

</details>

### DM.13 Independent mixture

Can a product of maximally mixed qubits have high local entropy?

<details>
<summary>Solution</summary>

Yes. It has one bit per qubit but is a product state, demonstrating the limitation of local entropy as an entanglement test.

</details>

### DM.14 Discarded unitary

Apply a unitary on the environment of a purification. Why do local predictions stay fixed?

<details>
<summary>Solution</summary>

The environmental labels are unitarily rotated and their inner products are preserved in the partial trace.

</details>

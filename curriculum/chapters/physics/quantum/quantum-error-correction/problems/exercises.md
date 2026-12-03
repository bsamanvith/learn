# Exercises · Quantum error correction

### QE.1 Encode a plus state

Write the encoded result.

<details>
<summary>Solution</summary>

It is $(|000\rangle+|111\rangle)/\sqrt2$, obtained by linear extension of the encoding.

</details>

### QE.2 Middle flip

Find the syndrome of mask 010.

<details>
<summary>Solution</summary>

Both neighboring parities are odd, giving 11.

</details>

### QE.3 Complement

What syndrome does 101 have?

<details>
<summary>Solution</summary>

It also gives 11, since all bits are complemented relative to 010.

</details>

### QE.4 Apply recovery

Decode 101 with a minimum-weight rule.

<details>
<summary>Solution</summary>

The decoder flips the middle bit, leaving 111 as the residual error mask, a logical bit flip.

</details>

### QE.5 Disagreeing checks

What syndrome does 100 produce?

<details>
<summary>Solution</summary>

The first adjacent parity is odd and the second even, giving 10.

</details>

### QE.6 Logical rate

Derive the probability for exactly two flips.

<details>
<summary>Solution</summary>

There are three choices for the undamaged qubit, each with probability $p^2(1-p)$.

</details>

### QE.7 Crossover

Solve $p_L=p$.

<details>
<summary>Solution</summary>

Factoring gives $p(1-p)(2p-1)=0$. The interior crossover is one half.

</details>

### QE.8 Hidden phase

Evaluate $Z_2$ on an encoded superposition.

<details>
<summary>Solution</summary>

The all-zero component remains and the all-one component acquires a minus sign, implementing logical $Z$.

</details>

### QE.9 Conjugation

Why does a Hadamard basis change help with phase noise?

<details>
<summary>Solution</summary>

$HZH=X$ converts a phase flip into a bit flip in the transformed basis.

</details>

### QE.10 Dimension

A five-qubit stabilizer code has four independent checks. How many logical qubits?

<details>
<summary>Solution</summary>

The code dimension is $2^{5-4}=2$, hence one logical qubit.

</details>

### QE.11 Distance

How many arbitrary qubit errors can distance five correct?

<details>
<summary>Solution</summary>

Two, because products of two such errors have weight at most four and cannot be a nontrivial logical Pauli.

</details>

### QE.12 Equivalent paths

Two error chains differ by a stabilizer loop. Do they differ on the code?

<details>
<summary>Solution</summary>

Their actions on a valid code state agree up to a physically irrelevant phase.

</details>

### QE.13 A bad model

Suppose all qubits flip together with probability $p$. Find the logical flip probability.

<details>
<summary>Solution</summary>

The syndrome stays trivial and every collective flip is logical, giving $p$.

</details>

### QE.14 Recovery criterion

Explain why distinct logical states must have orthogonal images for a fixed correctable isometry.

<details>
<summary>Solution</summary>

Recovery preserves their distinguishability. The projected error-product condition gives the original inner product times a common scalar.

</details>

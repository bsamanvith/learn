# Exercises · Entropy and the arrow of time

### AR.1 One label matters

For four labelled particles list the multiplicities for all right counts.

<details>
<summary>Solution</summary>

The binomial row is 1, 4, 6, 4, 1. It sums to 16 complete strings.

</details>

### AR.2 A one-particle move

Derive the entropy increment when the right count changes from $n$ to $n+1$.

<details>
<summary>Solution</summary>

The ratio of counts is $(N-n)/(n+1)$. Take $k_B$ times its logarithm. The increment changes sign across the midpoint.

</details>

### AR.3 Additivity

Two independent constrained boxes have multiplicities 12 and 20. Find the joint entropy.

<details>
<summary>Solution</summary>

The joint multiplicity is 240, so $S=k_B\log240=k_B(\log12+\log20)$.

</details>

### AR.4 Probability of an empty side

Find the equilibrium probability that either compartment is empty for positive N.

<details>
<summary>Solution</summary>

There are two such strings out of $2^N$, giving $2^{1-N}$.

</details>

### AR.5 A lazy step

Why does keeping the current string with probability one half matter for convergence?

<details>
<summary>Solution</summary>

A chain that must flip changes parity on every step. Staying put breaks this periodicity while preserving the eventual uniform distribution.

</details>

### AR.6 Stationary measure

Prove detailed balance directly between counts $n$ and $n+1$.

<details>
<summary>Solution</summary>

Use $\binom Nn(N-n)=\binom N{n+1}(n+1)$. Multiplying each side by $2^{-N}/(2N)$ equates the equilibrium flows.

</details>

### AR.7 Mean relaxation

Solve the mean-count recurrence from a general initial mean m.

<details>
<summary>Solution</summary>

Subtract $N/2$ from both sides. The difference multiplies by $1-1/N$ at each step, yielding $N/2+(m-N/2)(1-1/N)^t$.

</details>

### AR.8 A single trajectory

Does the increasing mean from an all-left preparation imply a nondecreasing count in each realisation?

<details>
<summary>Solution</summary>

Once the right count is positive the transition rule allows a downward step. A monotone expectation imposes no monotonicity on individual paths.

</details>

### AR.9 Entropy of a known count

All strings with exactly n right particles are equiprobable. Compute count entropy and string entropy.

<details>
<summary>Solution</summary>

The count is certain, so its Shannon entropy is zero. The conditional string entropy is $\log\binom Nn$, producing Gibbs entropy $k_B\log\binom Nn$.

</details>

### AR.10 Uniform equilibrium

For a uniform law on all strings, recover the entropy per particle.

<details>
<summary>Solution</summary>

There are $2^N$ equiprobable states, hence $S_G/N=k_B\log2$.

</details>

### AR.11 A biased memory

Under the ideal assumptions of the text, what entropy is removed by resetting a bit with one-probability $p$?

<details>
<summary>Solution</summary>

$-k_B[p\log p+(1-p)\log(1-p)]$. It is maximal at one half, as differentiation shows.

</details>

### AR.12 Reversible copying

Explain why copying a classical bit into a known blank memory does not establish an erasure heat cost for the copying step.

<details>
<summary>Solution</summary>

The joint mapping on the intended inputs preserves distinguishability. One can implement it with a reversible controlled flip. Reuse of the record later requires including the whole cycle.

</details>

### AR.13 Coarse cells

A deterministic permutation rearranges a distribution among fine cells. What happens to the fine entropy?

<details>
<summary>Solution</summary>

The probabilities are permuted so their entropy sum is unchanged. Grouping fine cells into larger ones can change the grouped probabilities.

</details>

### AR.14 Compare two diagnostics

What would a correct mean but substantially wrong total-variation distance to the stationary law imply?

<details>
<summary>Solution</summary>

The mean tests only the first moment. Different distributions can share that value. Inspect normalisation, higher moments and individual count probabilities before claiming equilibration.

</details>

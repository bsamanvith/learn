# Exercises · The Ising model and phase transitions

### IS.1 One bond

Compute the energy gap between antiparallel and parallel neighbours.

<details>
<summary>Solution</summary>

The energies are $+J$ and $-J$, so the gap is $2J$.

</details>

### IS.2 Uniform grid

Find the ground-state energy per site on a large periodic square lattice at zero field.

<details>
<summary>Solution</summary>

Four bonds touch each site but each is shared. Two bonds per site give $-2J$.

</details>

### IS.3 Flip at a boundary

A plus spin has three plus neighbours and one minus neighbour at zero field. What is its flip cost?

<details>
<summary>Solution</summary>

The neighbour sum is two, so $\Delta E=4J$.

</details>

### IS.4 Ring parity

Can a periodic one-dimensional spin configuration have exactly one domain wall?

<details>
<summary>Solution</summary>

Traversing the ring must return to the original sign, so the number of sign changes is even.

</details>

### IS.5 Transfer eigenvectors

Diagonalise the zero-field chain transfer matrix.

<details>
<summary>Solution</summary>

The even vector has eigenvalue $e^K+e^{-K}$ and the odd vector $e^K-e^{-K}$.

</details>

### IS.6 Thermal energy in a chain

Derive the thermodynamic-limit mean bond energy.

<details>
<summary>Solution</summary>

Differentiate $\log(2\cosh(\beta J))$ with respect to $\beta$ and negate to get $-J\tanh(\beta J)$.

</details>

### IS.7 Infinite chain

What happens to correlations as $T\to\infty$ at fixed positive separation?

<details>
<summary>Solution</summary>

$\tanh(\beta J)$ tends to zero, so every nonzero-distance correlation vanishes.

</details>

### IS.8 Ordered limits

Explain why a finite source-free system cannot have a nonzero equilibrium mean signed spin.

<details>
<summary>Solution</summary>

Pair each configuration with its global inverse. Their weights coincide and magnetisations cancel.

</details>

### IS.9 Contour weight

A square reversed droplet has side $a$ sites inside a plus region. Find its energy cost.

<details>
<summary>Solution</summary>

Its perimeter has $4a$ broken bonds with cost $2J$ each, giving $8Ja$.

</details>

### IS.10 Critical equation

Solve $\sinh(2K_c)=1$ for $K_c>0$.

<details>
<summary>Solution</summary>

Set $y=e^{2K_c}$. Then $y^2-2y-1=0$, so $K_c=\log(1+\sqrt2)/2$.

</details>

### IS.11 Gibbs odds

Derive the conditional odds of a plus spin.

<details>
<summary>Solution</summary>

The local energies are $-H_i$ and $+H_i$, so the plus-to-minus odds are $e^{2\beta H_i}$.

</details>

### IS.12 Metropolis ratio

For an uphill move, compare its acceptance with the downhill reverse.

<details>
<summary>Solution</summary>

The uphill acceptance is $e^{-\beta\Delta E}$ and the reverse acceptance is one, yielding the Boltzmann weight ratio.

</details>

### IS.13 Learning a coupling

Differentiate $\log Z$ with respect to one edge coupling at fixed temperature.

<details>
<summary>Solution</summary>

Differentiating the sum gives $\beta\langle s_i s_j\rangle$, connecting a learned pair weight to a correlation.

</details>

### IS.14 Time-series audit

Two equal-length runs give opposite signed means below the bulk critical temperature. What should be checked?

<details>
<summary>Solution</summary>

Examine sign reversals, absolute magnetisation, energy and autocorrelation times, repeat from different starts and use an exact small-grid benchmark. Opposite signs alone can reflect slow mixing.

</details>

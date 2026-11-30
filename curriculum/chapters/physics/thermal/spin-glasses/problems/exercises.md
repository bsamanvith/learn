# Exercises · Spin glasses and disordered systems

### SG.1 Parity proof

Prove an odd number of negative bonds on a loop forbids simultaneous satisfaction.

<details>
<summary>Solution</summary>

Multiplying proposed edge constraints gives one on the spin side and minus one on the bond side, a contradiction.

</details>

### SG.2 Tree gauge

Can random signs alone frustrate an open chain?

<details>
<summary>Solution</summary>

No. Choose one end and assign the other signs successively. There is no closing constraint.

</details>

### SG.3 Negative loop count

Count one-unsatisfied-bond states on a triangle.

<details>
<summary>Solution</summary>

Choose one of three edges and either value for the first spin. The other spins are fixed, giving six states.

</details>

### SG.4 Positive loop sum

Write $Z_+$ for a positive loop.

<details>
<summary>Solution</summary>

Two states cost $-3J$ and six cost $J$, giving $2e^{3\beta J}+6e^{-\beta J}$.

</details>

### SG.5 Negative loop sum

Write $Z_-$ for a negative loop.

<details>
<summary>Solution</summary>

Six states cost $-J$ and two cost $3J$, giving $6e^{\beta J}+2e^{-3\beta J}$.

</details>

### SG.6 High-temperature check

What do both partition sums approach as $\beta$ tends to zero?

<details>
<summary>Solution</summary>

Each of eight configurations has unit weight, so both approach eight.

</details>

### SG.7 The Jensen gap

Show when the triangle's quenched and annealed free energies coincide for two equally probable fluxes.

<details>
<summary>Solution</summary>

Strict concavity of log gives equality if and only if $Z_+=Z_-$ at finite positive temperature.

</details>

### SG.8 Replica limit

Derive $\partial_n Z^n$ at zero.

<details>
<summary>Solution</summary>

Differentiate $e^{n\log Z}$ to get $Z^n\log Z$ and substitute zero.

</details>

### SG.9 Coupled copies

Expand $(X_1+X_2)^2$ in a Gaussian bond average. Which term couples replicas?

<details>
<summary>Solution</summary>

The cross term $2X_1X_2$ links the first and second copies.

</details>

### SG.10 Overlap

If two spin patterns differ at one quarter of their sites, what is their overlap?

<details>
<summary>Solution</summary>

Equal sites contribute $+1$ and unequal sites $-1$, giving $1-2(1/4)=1/2$.

</details>

### SG.11 Pattern energy

For one stored pattern show that its negative has equal energy.

<details>
<summary>Solution</summary>

The overlap changes sign, leaving its square and thus the zero-field energy fixed.

</details>

### SG.12 Flip formula

Derive the energy change for reversing spin $s_i$.

<details>
<summary>Solution</summary>

Only incident bonds change, giving $\Delta E=2s_i h_i$ for symmetric weights.

</details>

### SG.13 Parallel counterexample

Start two ferromagnetically coupled spins in opposite states. Update both at once by copying their neighbour. What happens?

<details>
<summary>Solution</summary>

The signs exchange at each step, producing a cycle. A single-site update instead aligns the pair.

</details>

### SG.14 Small-loop inference

A short simulation repeatedly returns one low-energy pattern. What else must be checked before inferring a glass phase?

<details>
<summary>Solution</summary>

Test equilibration from independent starts, disorder averages, overlap distributions and scaling with system size.

</details>

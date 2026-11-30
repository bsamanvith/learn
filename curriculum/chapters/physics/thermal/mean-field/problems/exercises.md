# Exercises · Mean-field theory

### MF.1 Two weights

Derive single-spin magnetisation from its two Boltzmann weights.

<details>
<summary>Solution</summary>

Divide $e^{\beta H}-e^{-\beta H}$ by their sum to obtain $\tanh(\beta H)$.

</details>

### MF.2 Bond count

Count bonds in a periodic nearest-neighbour square lattice with N sites.

<details>
<summary>Solution</summary>

Each site has four neighbours. Dividing the sum of degrees by two gives $2N$ bonds.

</details>

### MF.3 Self-interaction

Why does product factorisation give $\langle s_i s_j\rangle=m^2$ for neighbours but not $\langle s_i^2\rangle=m^2$?

<details>
<summary>Solution</summary>

Distinct sites are independent in the trial law. Every individual spin instead satisfies $s_i^2=1$.

</details>

### MF.4 Trial derivative

Differentiate $-k_BT\mathcal H((1+m)/2)$ with respect to m.

<details>
<summary>Solution</summary>

The result is $(k_BT/2)\log[(1+m)/(1-m)]=k_BT\,\mathrm{artanh}(m)$.

</details>

### MF.5 Curvature

Find the second derivative of f at arbitrary interior m.

<details>
<summary>Solution</summary>

It is $k_BT/(1-m^2)-zJ$. Its sign tests local curvature at stationary points.

</details>

### MF.6 No ordered root

Prove there is no positive fixed point for $K\le1$ at zero field.

<details>
<summary>Solution</summary>

For $m>0$, $\tanh(Km)<Km\le m$, so equality is impossible.

</details>

### MF.7 Low-temperature pair

Explain why the two ordered solutions at zero field have equal free energy.

<details>
<summary>Solution</summary>

Both the quadratic energy and binary entropy are even in m. The external field term vanishes.

</details>

### MF.8 Susceptibility

At $k_BT=2zJ$, compute small-field susceptibility.

<details>
<summary>Solution</summary>

The linear equation gives $1/(k_BT-zJ)=1/(zJ)$.

</details>

### MF.9 Critical field response

At the mean-field critical point, predict how m varies with small h.

<details>
<summary>Solution</summary>

The quadratic term disappears. Stationarity gives $k_BTm^3/3\simeq h$, so m scales as the cube root of h.

</details>

### MF.10 Reverse a bound

If $F_q\ge F$, why does this imply a lower bound on log Z?

<details>
<summary>Solution</summary>

Since $\beta>0$, multiplying by $-\beta$ reverses the inequality and $-\beta F=\log Z$.

</details>

### MF.11 A better family

Add a variational family allowing nearest-neighbour correlations while retaining every old product distribution. What happens to the optimal objective?

<details>
<summary>Solution</summary>

The minimum trial free energy can decrease or stay fixed, because the feasible set expands.

</details>

### MF.12 Independent spins

When is a product optimum exact for a lattice in a uniform external field?

<details>
<summary>Solution</summary>

With zero coupling the true law factorises. The trial family contains it, so the KL gap vanishes.

</details>

### MF.13 Numerical minimum

A grid search returns a small nonzero fixed-point residual at its minimum. How do you test whether this is just discretisation?

<details>
<summary>Solution</summary>

Refine the grid or solve the scalar stationary equation directly, then compare the objective values at all competing extrema.

</details>

### MF.14 Finite chain

Does a product upper bound above the exact value establish a real ordering transition in a finite ring?

<details>
<summary>Solution</summary>

No. A finite ring has a finite analytic partition sum at positive T. The product optimum can change shape despite this.

</details>

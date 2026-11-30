# Exercises · Non-equilibrium thermodynamics

### NW.1 Constant shift

Set $H_B=H_A+c$. Find the work and free-energy change.

<details>
<summary>Solution</summary>

Each trial has $W=c$. Factoring $e^{-\beta c}$ out of the partition sum gives $\Delta F=c$.

</details>

### NW.2 Jensen bound

Prove the mean-work inequality.

<details>
<summary>Solution</summary>

Convexity gives $e^{-\beta\langle W\rangle}\le\langle e^{-\beta W}\rangle=e^{-\beta\Delta F}$. Taking logs and dividing by a negative number gives the result.

</details>

### NW.3 Reverse heat

A bead absorbs heat $q$ during a thermal transition. Write the bath entropy change.

<details>
<summary>Solution</summary>

The bath loses heat $q$, so $\Delta S_{\rm bath}=-q/T$.

</details>

### NW.4 Endpoint ratio

Express $\log(p_A(x_0)/p_B(x_f))$ in terms of energies and free energies.

<details>
<summary>Solution</summary>

Expanding the Boltzmann laws gives $\beta(\Delta H-\Delta F)$.

</details>

### NW.5 Reflection

Why is $P_R(w)$ generally the wrong denominator in Crooks' relation?

<details>
<summary>Solution</summary>

The reverse path paired with forward work $w$ has work $-w$ under the reverse protocol.

</details>

### NW.6 Trap work

Subtract the trap Hamiltonians at the same position.

<details>
<summary>Solution</summary>

Expanding the squares gives $W_F=c+a^2/2-ax$.

</details>

### NW.7 Trap width

Compute forward work variance at unit temperature and stiffness.

<details>
<summary>Solution</summary>

The sole random term is $-ax$ with unit position variance, giving variance $a^2$.

</details>

### NW.8 Reflected mean

Calculate the mean of reflected reverse work.

<details>
<summary>Solution</summary>

Evaluate $H_B-H_A$ at $x$ drawn from $N(a,1)$. The result is $c-a^2/2$.

</details>

### NW.9 Gaussian identity

Derive the exponential average for the translating trap.

<details>
<summary>Solution</summary>

For Gaussian $W$ use $\log\langle e^{-W}\rangle=-\langle W\rangle+\mathrm{Var}(W)/2$. Substitution gives $-c$.

</details>

### NW.10 Tail shift

Complete the square for $e^{-w}P_F(w)$ in the trap.

<details>
<summary>Solution</summary>

The linear term shifts the mean by minus the variance, from $c+a^2/2$ to $c-a^2/2$. The remaining normalisation is $e^{-c}$.

</details>

### NW.11 One measurement

A forward trajectory produces negative dissipated work. Does it violate microscopic reversibility?

<details>
<summary>Solution</summary>

Its reversed partner is more likely. The fluctuation relation allows both signs on individual runs.

</details>

### NW.12 Estimator bias

What direction of bias follows from taking minus the log of an unbiased positive weight mean?

<details>
<summary>Solution</summary>

Convexity of minus log implies an upward expectation bias in estimated free energy.

</details>

### NW.13 Protocol timing

Must the driven system equilibrate at the end before work is measured?

<details>
<summary>Solution</summary>

No. Endpoint equilibrium is needed to prepare the reverse experiment. The work identity tolerates an out-of-equilibrium final forward distribution.

</details>

### NW.14 Numerical diagnostic

Which graph should be linear even when individual work densities are curved?

<details>
<summary>Solution</summary>

Plot the log ratio of forward and reflected reverse densities against work on their common sampled range. Its predicted slope is $\beta$.

</details>

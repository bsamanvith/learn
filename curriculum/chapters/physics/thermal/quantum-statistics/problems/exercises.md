# Exercises · Quantum statistics: Fermi–Dirac and Bose–Einstein

### QS.1 One fermionic state

Evaluate the state sum and differentiate its logarithm with respect to $\log u$.

<details>
<summary>Solution</summary>

$\Xi_j=1+u$ gives $\langle n\rangle=u/(1+u)$.

</details>

### QS.2 One bosonic state

Perform the same calculation with all nonnegative occupations.

<details>
<summary>Solution</summary>

For $u<1$, $\Xi_j=(1-u)^{-1}$ gives $\langle n\rangle=u/(1-u)$.

</details>

### QS.3 First correction

Expand both means through order $u^2$.

<details>
<summary>Solution</summary>

Fermions give $u-u^2+O(u^3)$ and bosons $u+u^2+O(u^3)$.

</details>

### QS.4 Number fluctuations

Derive the variance of a fermionic occupation by using $n^2=n$.

<details>
<summary>Solution</summary>

With mean $p$, variance is $\langle n^2\rangle-p^2=p(1-p)$.

</details>

### QS.5 Fermi volume

Derive $n=gk_F^3/(6\pi^2)$.

<details>
<summary>Solution</summary>

Multiply the sphere volume $4\pi k_F^3/3$ by $g/(2\pi)^3$, the state density per physical volume.

</details>

### QS.6 Compression

At fixed particle count halve the volume. By what factor does nonrelativistic Fermi energy rise?

<details>
<summary>Solution</summary>

Density doubles, giving the factor $2^{2/3}$.

</details>

### QS.7 Cold pressure

Derive pressure from $U=3NE_F/5$ at fixed particle count.

<details>
<summary>Solution</summary>

Because $E_F\propto V^{-2/3}$, differentiation yields $P=2U/(3V)=2nE_F/5$.

</details>

### QS.8 Saturation integral

Why does each term in the Bose activity expansion produce a factor $\ell^{-3/2}$ in a 3D box?

<details>
<summary>Solution</summary>

Rescale each wave-vector component by $\sqrt{\ell}$ in its Gaussian integral.

</details>

### QS.9 Ground fraction

For a uniform ideal 3D gas at $T/T_c=1/4$, compute the ground fraction.

<details>
<summary>Solution</summary>

The excited fraction is $(1/4)^{3/2}=1/8$, leaving $7/8$ condensed.

</details>

### QS.10 Infrared test

Assess the excited density near zero wave number in two dimensions.

<details>
<summary>Solution</summary>

The measure contributes $k\,dk$ and the Bose factor scales as $k^{-2}$, so the integral diverges logarithmically.

</details>

### QS.11 Trap degeneracy

Count the orbitals in shell $n=2$ of a 3D oscillator.

<details>
<summary>Solution</summary>

The permutations of $(2,0,0)$ and $(1,1,0)$ each give three states, for six total.

</details>

### QS.12 Shell versus orbital

A shell of degeneracy ten has a fermionic bar height of six. What is each orbital's mean occupancy in equilibrium?

<details>
<summary>Solution</summary>

Equal energies share equal occupation, so each orbital has mean $6/10$.

</details>

### QS.13 Bisection

Why can one solve the finite grand number equation with a bracket in $\mu$?

<details>
<summary>Solution</summary>

Each allowed mode mean increases continuously with chemical potential, and so does their sum.

</details>

### QS.14 Truncation check

How would you check that a high-temperature result is insensitive to the cutoff?

<details>
<summary>Solution</summary>

Increase the maximum shell, re-solve the same mean-number constraint, and compare the chemical potential and occupation profile.

</details>

# Exercises · Kinetic theory and the Boltzmann equation

### KT.1 Normalisation

Derive particle conservation by integrating the kinetic equation over velocity for a force-free gas.

<details>
<summary>Solution</summary>

The collision integral vanishes by pair symmetry, leaving $\partial_t n+\nabla\cdot\int v f\,dv=0$.

</details>

### KT.2 Streaming

Solve the collisionless force-free equation from initial data $f_0$.

<details>
<summary>Solution</summary>

Along straight paths velocity stays fixed, so $f(x,v,t)=f_0(x-vt,v)$.

</details>

### KT.3 One elastic channel

Verify that the four-direction rule conserves momentum and kinetic energy.

<details>
<summary>Solution</summary>

Each pair has zero total momentum and both particles retain their common speed.

</details>

### KT.4 Net rate

Starting with east and west fractions 0.4 each, find the initial net horizontal-to-vertical event rate.

<details>
<summary>Solution</summary>

Both vertical fractions are 0.1, giving $0.4^2-0.1^2=0.15$ in the model units.

</details>

### KT.5 Time dependence

Derive the relaxation law for a horizontal fraction $q_0$.

<details>
<summary>Solution</summary>

With $a(0)=q_0/2$, the horizontal fraction is $1/2+(q_0-1/2)e^{-t}$.

</details>

### KT.6 H sign

Show the discrete change in H has the same sign for a vertical or horizontal excess.

<details>
<summary>Solution</summary>

Its derivative is $-(a^2-b^2)\log(a^2/b^2)\le0$ for positive populations, irrespective of the ordering.

</details>

### KT.7 An equilibrium count

Compute H at equal weights for four directions.

<details>
<summary>Solution</summary>

$4(1/4)\log(1/4)=-\log4$.

</details>

### KT.8 Invariant function

Check that a drifted Maxwellian satisfies the detailed balance condition.

<details>
<summary>Solution</summary>

Its logarithm is a constant plus terms linear and quadratic in velocity. The sums of those terms agree before and after an elastic collision.

</details>

### KT.9 Dimensions

Verify that $\rho v\ell$ has units of shear viscosity.

<details>
<summary>Solution</summary>

The units are mass per length per time, equivalently pressure times time.

</details>

### KT.10 Density scaling

At fixed molecular speed and collision cross section, double number density. Predict changes in the dilute estimates for D and viscosity.

<details>
<summary>Solution</summary>

The mean free path halves, so D roughly halves. The density increase compensates in dynamic viscosity.

</details>

### KT.11 Exponential flights

Why does replacing a random length by its mean change the diffusivity prefactor?

<details>
<summary>Solution</summary>

The squared displacement involves the second moment. Exponential lengths have $\langle L^2\rangle=2\langle L\rangle^2$, whereas fixed lengths give only $\langle L\rangle^2$.

</details>

### KT.12 A thermal gradient

If molecular speed and free path stay fixed but volumetric heat capacity doubles, what happens to the kinetic conductivity estimate?

<details>
<summary>Solution</summary>

The energy carried per unit temperature difference doubles, so the estimate doubles.

</details>

### KT.13 Beyond hydrodynamics

A channel is narrower than the mean free path. Which assumption behind the local-gradient transport estimates fails?

<details>
<summary>Solution</summary>

A molecule can reach a wall before sampling locally equilibrated neighbouring layers. Boundary scattering and nonlocal transport matter.

</details>

### KT.14 Closure test

Does monotone H in the four-velocity rate equation establish monotone fine-grained entropy for every microscopic gas trajectory?

<details>
<summary>Solution</summary>

It establishes a property of the factorised population dynamics. A Hamiltonian microstate and its time reversal retain correlations beyond this description.

</details>

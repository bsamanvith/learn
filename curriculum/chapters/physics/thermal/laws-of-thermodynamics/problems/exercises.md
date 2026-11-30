# Exercises · The laws of thermodynamics

### TD.1 Energy signs

A sample receives 40 J of heat and does 15 J of work. What is its energy change?

<details>
<summary>Solution</summary>

The first law gives $40-15=25$ J.

</details>

### TD.2 Cyclic bookkeeping

A device returns to its starting state while absorbing net heat Q. What is the net work?

<details>
<summary>Solution</summary>

$\Delta U=0$ gives $W=Q$ over the full cycle.

</details>

### TD.3 Equal blocks

Equal-capacity blocks start at 400 K and 280 K. Find the final equilibrium temperature.

<details>
<summary>Solution</summary>

The arithmetic mean is 340 K because the capacities are equal.

</details>

### TD.4 Unequal blocks

Double the capacity of the hotter block in the previous example. Find the new final temperature.

<details>
<summary>Solution</summary>

The energy-weighted mean is $(2\cdot400+280)/3=360$ K.

</details>

### TD.5 Contact rate

Derive the time to halve the temperature difference in the linear conductance model.

<details>
<summary>Solution</summary>

From $\Delta T(t)=\Delta T(0)e^{-t/\tau}$, set the ratio to one half to obtain $\tau\log2$.

</details>

### TD.6 Proof by concavity

Show that the final block entropy gain is nonnegative using concavity of the logarithm.

<details>
<summary>Solution</summary>

Weight $\log T_{h0}$ and $\log T_{c0}$ by their capacity fractions. Concavity places their weighted sum below $\log T_f$. Multiply by total capacity.

</details>

### TD.7 A thermal bath

In the limit where the hot block has infinite capacity, what is the final temperature and time constant?

<details>
<summary>Solution</summary>

$T_f\to T_{h0}$ and $\tau\to C_c/K$. The reservoir temperature barely moves.

</details>

### TD.8 Free expansion

Derive entropy change for reversible isothermal expansion between the same ideal-gas endpoints as a free expansion.

<details>
<summary>Solution</summary>

Integrate $dS=p\,dV/T=Nk_B\,dV/V$. Thus $\Delta S=Nk_B\log(V_f/V_i)$ for either path.

</details>

### TD.9 Distinguish paths

Can the work delivered in a cyclic piston process be positive when the final volume equals the initial volume?

<details>
<summary>Solution</summary>

Yes. The pressures on the expansion and compression paths can differ, so the closed integral of pressure against volume can be positive.

</details>

### TD.10 Available work

For fixed-volume isothermal endpoints with general output work, derive a work bound.

<details>
<summary>Solution</summary>

$Q\le T\Delta S$ from the bath entropy balance. Thus $W=Q-\Delta U\le-\Delta F$.

</details>

### TD.11 Gibbs potential

Starting from Helmholtz free energy, derive the extra term for a constant-pressure boundary.

<details>
<summary>Solution</summary>

Pressure work contributes $p\Delta V$ at constant external pressure. For equilibrium endpoints this groups into $\Delta(F+pV)=\Delta G$.

</details>

### TD.12 Carnot sign

Show why an engine cannot reject zero heat to a bath at positive temperature while taking heat from another bath.

<details>
<summary>Solution</summary>

The reservoir entropy change would be $-Q_h/T_h<0$ for a cycle, violating the second law.

</details>

### TD.13 Ground-state degeneracy

What canonical entropy arises in the zero-temperature limit for g equally probable ground states?

<details>
<summary>Solution</summary>

It tends to $k_B\log g$ when the ensemble samples all those states and higher levels are unoccupied.

</details>

### TD.14 State measurement

Which two model predictions can be tested independently in the block experiment?

<details>
<summary>Solution</summary>

Compare the measured final temperature to the energy balance, then fit the gap versus time to test exponential relaxation and conductance. Matching the endpoint alone does not verify the rate law.

</details>

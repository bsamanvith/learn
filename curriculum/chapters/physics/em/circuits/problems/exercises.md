# Exercises · Circuits

### CI.1 Reverse a direction

If a branch voltage sign is reversed together with the current sign, does its power change?

<details>
<summary>Solution</summary>

The two minus signs cancel in $vi$.

</details>

### CI.2 One floating component

Show that a vector constant on all nodes lies in the nullspace.

<details>
<summary>Solution</summary>

Every edge difference is zero, hence each node has zero net current.

</details>

### CI.3 Reference uniqueness

With a reference pinned at zero, when can the conductance quadratic form vanish?

<details>
<summary>Solution</summary>

Every edge drop must vanish. Connectivity then makes every node zero.

</details>

### CI.4 Equal arms

Solve the bridge for $g=1$.

<details>
<summary>Solution</summary>

Symmetry gives $a=b$ and the first balance gives $a=b=s/2$.

</details>

### CI.5 Reverse the bridge current

How does decreasing the upper-right resistance below the other arm values affect its sign?

<details>
<summary>Solution</summary>

Then $g>1$, and $a-b=s(1-g)/(5+3g)<0$ for positive supply.

</details>

### CI.6 Supply scaling

What happens to the five resistor powers if the supply doubles?

<details>
<summary>Solution</summary>

Node voltages and currents double, so all powers quadruple.

</details>

### CI.7 Disconnected edge

If the bridge resistor is removed, how do the two midpoints behave?

<details>
<summary>Solution</summary>

Each becomes an independent divider output determined by its own two arms.

</details>

### CI.8 Charging rate

Find the initial slope of an uncharged capacitor connected through $R$ to $s$.

<details>
<summary>Solution</summary>

Insert $V_C=0$ to obtain $\dot V_C=s/(RC)$.

</details>

### CI.9 Half voltage

When does a zero-start RC charge reach half its final voltage?

<details>
<summary>Solution</summary>

Solve $e^{-t/(RC)}=1/2$ to get $t=RC\ln2$.

</details>

### CI.10 RL transient

Switch a series RL loop from a constant source to zero source. What follows?

<details>
<summary>Solution</summary>

The initial current decays as $i(0)e^{-Rt/L}$.

</details>

### CI.11 Energy in a capacitor

Double the voltage on the same capacitance. How does energy change?

<details>
<summary>Solution</summary>

$CV^2/2$ increases by a factor of four.

</details>

### CI.12 Capacitive phase

For a sinusoidal voltage, does ideal capacitor current lead or lag?

<details>
<summary>Solution</summary>

It leads by a quarter cycle because $i=C\dot v$.

</details>

### CI.13 Resonance

Derive the series frequency of reactance cancellation.

<details>
<summary>Solution</summary>

Set $\omega L-1/(\omega C)=0$ and take the positive root.

</details>

### CI.14 Model limit

Why can a board trace fail to be a single ideal node at very high frequency?

<details>
<summary>Solution</summary>

Propagation delay along it can be comparable with the signal timescale, so its voltage varies along its length.

</details>

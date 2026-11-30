# Exercises · Reflection, transmission and impedance

### RI.1 Impedance units

Check the units of $T/c$ for a string.

<details>
<summary>Solution</summary>

Force divided by length per time gives mass per time, the units of force per transverse velocity.

</details>

### RI.2 Continuity

Why does $1+r=t$ describe a massless string junction?

<details>
<summary>Solution</summary>

The displacement on the incident side is the sum of its forward and returned components and must equal the displacement on the outgoing side.

</details>

### RI.3 Force equation

Derive the sign of $r$ in $Z_1(1-r)$.

<details>
<summary>Solution</summary>

A left-moving harmonic wave reverses the sign of its spatial derivative relative to a right-moving wave at the same frequency.

</details>

### RI.4 Heavy end

Take $Z_2/Z_1\to\infty$ in the amplitude formula.

<details>
<summary>Solution</summary>

Reflection tends to minus one and transmitted displacement tends to zero, reproducing a fixed-end limit.

</details>

### RI.5 Light end

Take $Z_2/Z_1\to0$.

<details>
<summary>Solution</summary>

Reflection tends to plus one and junction displacement approaches twice the incident amplitude.

</details>

### RI.6 Power factors

Why can a displacement transmission coefficient greater than one coexist with energy conservation?

<details>
<summary>Solution</summary>

The transmitted flux includes the receiving impedance, which can be smaller than the incident impedance.

</details>

### RI.7 Numerical string

For an impedance ratio four find the energy fractions.

<details>
<summary>Solution</summary>

$r=-3/5,t=2/5$ give $R=9/25$ and $\mathcal T=4(2/5)^2=16/25$.

</details>

### RI.8 Pressure sign

Write the velocity continuity equation for unit incident pressure.

<details>
<summary>Solution</summary>

With reflected pressure amplitude $r$ and transmitted $t$, it is $(1-r)/Z_1=t/Z_2$.

</details>

### RI.9 Bare dielectric

Compute the bare reflectance for $n_0=1,n_s=2.25$.

<details>
<summary>Solution</summary>

Square $(1-2.25)/(1+2.25)$ to obtain about $0.147929$.

</details>

### RI.10 Quarter-wave phase

Why does a single-pass phase of $\pi/2$ matter to interference?

<details>
<summary>Solution</summary>

A round trip adds twice that phase, reversing the sign of the returning field factor.

</details>

### RI.11 Geometric index

Derive the matching index from $r_{0f}=r_{fs}$.

<details>
<summary>Solution</summary>

Expand the two interface ratios and cancel common terms to obtain $n_f^2=n_0n_s$.

</details>

### RI.12 Quarter-wave admittance

Evaluate the film matrix at $\delta=\pi/2$.

<details>
<summary>Solution</summary>

Acting on $(1,n_s)$ gives $(i n_s/n_f,i n_f)$, so the input admittance is $n_f^2/n_s$.

</details>

### RI.13 Missing interface

If $n_f=n_0$, how does changing film thickness affect reflected power?

<details>
<summary>Solution</summary>

The first coefficient vanishes. The remaining reflection gains only propagation phase, so its magnitude stays fixed.

</details>

### RI.14 Incomplete embedding

A measured film returns less power than the bare interface. Is the missing power necessarily transmitted?

<details>
<summary>Solution</summary>

Only for a lossless model with no other channels. Absorption or scattering into unmeasured directions can also reduce measured reflection.

</details>

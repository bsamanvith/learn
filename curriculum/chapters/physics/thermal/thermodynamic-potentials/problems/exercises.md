# Exercises · Thermodynamic potentials and Maxwell relations

### TP.1 Differentiate H

Starting with $H=U+pV$, derive its differential at fixed composition.

<details>
<summary>Solution</summary>

The two volume terms cancel after substituting $dU=T\,dS-p\,dV$, leaving $T\,dS+V\,dp$.

</details>

### TP.2 Differentiate G

Derive $dG$ using the differential of $H$.

<details>
<summary>Solution</summary>

Subtracting $d(TS)$ leaves $-S\,dT+V\,dp$.

</details>

### TP.3 Thermal bath

Why does a fixed-volume system minimise $F$ when it can exchange energy with a large thermal bath?

<details>
<summary>Solution</summary>

The bath entropy change is $-\Delta U/T$, so maximising total entropy minimises $U-TS$ at fixed bath temperature.

</details>

### TP.4 Pressure sign

A trial gas pressure exceeds imposed pressure. How does a small expansion affect $F+p_{\rm ext}V$?

<details>
<summary>Solution</summary>

Its slope is $p_{\rm ext}-p_{\rm int}<0$, so the expansion lowers the trial potential.

</details>

### TP.5 Helmholtz identity

Derive the relation involving $(\partial S/\partial V)_T$.

<details>
<summary>Solution</summary>

Differentiate $F_T=-S$ by volume and $F_V=-p$ by temperature, then equate the results.

</details>

### TP.6 Gibbs identity

Obtain the sign of $(\partial S/\partial p)_T$.

<details>
<summary>Solution</summary>

Since $G_T=-S$ and $G_p=V$, equality gives $S_p=-V_T$ under the natural constraints.

</details>

### TP.7 Isothermal entropy

For the reduced ideal gas, integrate the Helmholtz relation along an isothermal expansion.

<details>
<summary>Solution</summary>

Since $p_T=1/V$, the entropy rise is $\log(V_f/V_i)$.

</details>

### TP.8 Curvature

Show $F_{VV}=1/(V\kappa_T)$ for locally invertible pressure–volume response.

<details>
<summary>Solution</summary>

Use $F_{VV}=-(\partial p/\partial V)_T$ and invert $(\partial V/\partial p)_T=-V\kappa_T$.

</details>

### TP.9 Reference entropy

Add a constant $S_0$ to the entropy convention. What term must be added to $F$ at fixed $U$?

<details>
<summary>Solution</summary>

Add $-TS_0$. Its volume derivative vanishes, so pressure is unchanged.

</details>

### TP.10 Piston optimum

Show $x=1$ is the unique positive minimiser of $x-1-\log x$.

<details>
<summary>Solution</summary>

The first derivative vanishes only at one, and the second derivative $1/x^2$ is positive throughout.

</details>

### TP.11 Ideal gas responses

Find $\alpha$ and $\kappa_T$ for $V=T/p$.

<details>
<summary>Solution</summary>

Logarithmic differentiation gives $\alpha=1/T$ and $\kappa_T=1/p$.

</details>

### TP.12 Heat-capacity difference

Substitute the reduced ideal-gas coefficients in the general difference formula.

<details>
<summary>Solution</summary>

$TV\alpha^2/\kappa_T=TVp/T^2=1$, using $pV=T$.

</details>

### TP.13 Coexistence slope

Two phases share $G$ along a coexistence line for a fixed particle count. Derive its slope.

<details>
<summary>Solution</summary>

Equate their $-S\,dT+V\,dp$ values to obtain $dp/dT=\Delta S/\Delta V$ when the volume difference is nonzero.

</details>

### TP.14 Numerical derivative

Why vary temperature while holding pressure fixed when estimating $(\partial V/\partial T)_p$?

<details>
<summary>Solution</summary>

The state must follow the constant-pressure equation of state. Holding volume fixed would probe a different derivative.

</details>

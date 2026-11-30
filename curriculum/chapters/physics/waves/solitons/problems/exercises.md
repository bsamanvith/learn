# Exercises · Nonlinear waves and solitons

### SO.1 Linear branch

Substitute a plane wave into $u_t+u_{xxx}=0$ to obtain $\omega(k)$.

<details>
<summary>Solution</summary>

With $e^{i(kx-\omega t)}$, the terms are $-i\omega$ and $-ik^3$, giving $\omega=-k^3$.

</details>

### SO.2 Travelling reduction

Integrate $-cU'+6UU'+U'''=0$ for a decaying pulse.

<details>
<summary>Solution</summary>

One integral is $-cU+3U^2+U''=0$ with zero integration constant.

</details>

### SO.3 Peak

Relate a nonzero turning point of the decaying orbit to $c$.

<details>
<summary>Solution</summary>

At $U'=0$, $U^2(c-2U)=0$, so $U=c/2$.

</details>

### SO.4 Width

Double $\kappa$ in the one-soliton family. How do width, height and speed change?

<details>
<summary>Solution</summary>

Width halves while height and speed each quadruple.

</details>

### SO.5 Area

Integrate $2\kappa^2\mathrm{sech}^2(\kappa x)$ over the line.

<details>
<summary>Solution</summary>

Substituting $y=\kappa x$ gives $2\kappa[\tanh y]_{-\infty}^{\infty}=4\kappa$.

</details>

### SO.6 Conservation form

Identify the flux in the KdV area balance.

<details>
<summary>Solution</summary>

It is $3u^2+u_{xx}$ because its derivative produces $6uu_x+u_{xxx}$.

</details>

### SO.7 Linear sum

Why does $u_1+u_2$ generally fail the nonlinear equation when both summands solve it?

<details>
<summary>Solution</summary>

The product term generates the additional contribution $6(u_1u_{2x}+u_2u_{1x})$.

</details>

### SO.8 Position shift

With $0<A<1$, determine the sign of the fast-pulse shift $-\log A/(2\kappa_1)$.

<details>
<summary>Solution</summary>

The logarithm is negative and the denominator positive, so the shift is forwards.

</details>

### SO.9 Log weights

Why may a common positive exponential with log linear in position be factored from the tau function?

<details>
<summary>Solution</summary>

Its logarithm has zero second derivative and therefore does not change the KdV field.

</details>

### SO.10 Stable evaluation

For a sum of exponentials of linear functions, why is the second derivative of its logarithm a variance?

<details>
<summary>Solution</summary>

The first derivative is the normalised weighted mean slope; differentiating weights subtracts the mean slope, producing the central second moment.

</details>

### SO.11 NLS check

What time derivative contributes for $\psi=Ue^{ia^2t/2}$?

<details>
<summary>Solution</summary>

$i\psi_t=-a^2\psi/2$, balancing the spatial and cubic terms for the stated sech profile.

</details>

### SO.12 Time dependence

Does a stationary envelope mean the complex field is static?

<details>
<summary>Solution</summary>

No. A fixed intensity profile can have an evolving phase.

</details>

### SO.13 Mechanism

Why is an isolated KdV pulse an incomplete model of a statistical ocean extreme?

<details>
<summary>Solution</summary>

It lacks the irregular random background and directional evolution against which an extreme is defined.

</details>

### SO.14 Residual study

How would you distinguish spatial differencing error from a wrong exact field formula?

<details>
<summary>Solution</summary>

Refine spacing and time increment while controlling truncation and rounding. A consistent finite-difference residual should decrease toward zero for the exact field.

</details>

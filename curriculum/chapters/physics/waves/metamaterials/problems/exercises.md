# Exercises · Plasmonics and metamaterials

### PM.1 Parallel mixture

Average displacement at fixed tangential electric field.

<details>
<summary>Solution</summary>

Pull the common field out of the average, giving $\epsilon_\parallel=f\epsilon_A+(1-f)\epsilon_B$.

</details>

### PM.2 Normal mixture

Average field at fixed normal displacement.

<details>
<summary>Solution</summary>

The field in each layer is proportional to inverse permittivity. Invert the average of those inverses to obtain $\epsilon_\perp$.

</details>

### PM.3 Pure limits

Evaluate both components at $f=0$ and $f=1$.

<details>
<summary>Solution</summary>

They coincide at $\epsilon_B$ and $\epsilon_A$, respectively.

</details>

### PM.4 Half mixture

With relative permittivities eight and two, calculate the two components at equal fractions.

<details>
<summary>Solution</summary>

Arithmetic averaging gives five. The inverse average is $1/(1/16+1/4)=3.2$.

</details>

### PM.5 Ordering

Prove equality of parallel and normal components is impossible for two distinct positive constituents at an interior fraction.

<details>
<summary>Solution</summary>

Their ratio exceeds one by $f(1-f)(\epsilon_A-\epsilon_B)^2/(\epsilon_A\epsilon_B)$.

</details>

### PM.6 One sign

If $\epsilon_r<0$ and $\mu_r>0$ are real, what does the homogeneous bulk dispersion predict?

<details>
<summary>Solution</summary>

$k^2<0$, giving evanescence rather than an ordinary bulk propagating plane wave.

</details>

### PM.7 Double negative

Why can $k^2$ alone not identify energy direction?

<details>
<summary>Solution</summary>

Squaring loses the sign of the wave vector and contains no outgoing-wave boundary condition. Compute the flux and impose the physical branch.

</details>

### PM.8 Phase matching

Why must transmitted tangential phase match incident tangential phase?

<details>
<summary>Solution</summary>

The tangential boundary fields must agree at every point along the stationary uniform interface.

</details>

### PM.9 Decay sign

For $z>0$ what sign of exponent gives a bound field?

<details>
<summary>Solution</summary>

A factor $e^{-\kappa z}$ with positive real part of $\kappa$ decays away from the interface.

</details>

### PM.10 TM matching

Why does the usual planar condition need opposite signs of the two permittivities in the real lossless case?

<details>
<summary>Solution</summary>

Positive decay constants cannot cancel in $\kappa_d/\epsilon_d+\kappa_m/\epsilon_m=0$ if both denominators have the same sign.

</details>

### PM.11 Light line

Show that the bound mode lies beyond the dielectric light line.

<details>
<summary>Solution</summary>

Since $\kappa_d^2=\beta^2-\epsilon_d k_0^2>0$, its in-plane squared wave number exceeds the dielectric propagating value.

</details>

### PM.12 Numerical interface

Let $\epsilon_m=-4,\epsilon_d=1$. Compute $\beta^2/k_0^2$.

<details>
<summary>Solution</summary>

Substitution gives $(-4)/(-3)=4/3$. Both signs of $\beta$ represent opposite propagation directions along the interface.

</details>

### PM.13 Loss

If a mode varies along $x$ as $e^{i(\beta'+i\beta'')x}$ with $\beta''>0$, how does intensity decay?

<details>
<summary>Solution</summary>

Field magnitude decays as $e^{-\beta''x}$, so intensity decays as $e^{-2\beta''x}$.

</details>

### PM.14 Domain of validity

A layered sample agrees with a local effective index at one wavelength. What further comparison tests that description?

<details>
<summary>Solution</summary>

Compare angle, polarisation and frequency dependence of propagation and boundary response, checking for nonlocality or cell-scale scattering.

</details>

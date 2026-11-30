# Exercises · Blackbody radiation

### BB.1 One mode

Derive the probabilities for occupations $n=0,1,\ldots$ at frequency $\nu$.

<details>
<summary>Solution</summary>

With $q=e^{-h\nu/(k_BT)}$, geometric normalisation gives $P(n)=(1-q)q^n$.

</details>

### BB.2 Mean occupation

Find $\langle n\rangle$ from the preceding distribution.

<details>
<summary>Solution</summary>

Differentiate $\sum q^n=(1-q)^{-1}$ and multiply by $q(1-q)$ to obtain $q/(1-q)$.

</details>

### BB.3 Classical limit

Expand the occupation for $x=h\nu/(k_BT)\ll1$ and obtain the leading mode energy.

<details>
<summary>Solution</summary>

$1/(e^x-1)\sim 1/x$. Multiplication by $h\nu$ gives $k_BT$.

</details>

### BB.4 High-frequency tail

Why does Planck’s integral converge at high frequency?

<details>
<summary>Solution</summary>

The integrand behaves as $\nu^3e^{-h\nu/(k_BT)}$. The exponential dominates any polynomial.

</details>

### BB.5 Density of modes

Count plane waves in a periodic box of volume $V$, including both polarisations.

<details>
<summary>Solution</summary>

The shell contains $2V(4\pi k^2dk)/(2\pi)^3$ modes. Substituting $k=2\pi\nu/c$ gives $8\pi V\nu^2d\nu/c^3$.

</details>

### BB.6 Spectral coordinates

Convert $B_\nu$ to $B_\lambda$ and identify the power of wavelength in the numerator or denominator.

<details>
<summary>Solution</summary>

Use the Jacobian $c/\lambda^2$. This yields $2hc^2/\{\lambda^5[\exp(hc/\lambda k_BT)-1]\}$.

</details>

### BB.7 Stationary point

Show that the positive interior maximum of $x^m/(e^x-1)$ satisfies $x=m(1-e^{-x})$.

<details>
<summary>Solution</summary>

The logarithmic derivative is $m/x-e^x/(e^x-1)$. Set it to zero and rearrange. Ignore the endpoint introduced by multiplying through.

</details>

### BB.8 A warm enclosure

Estimate the wavelength of peak radiance for a 300 K cavity.

<details>
<summary>Solution</summary>

$\lambda_{\rm max}=hc/(4.965114\,k_BT)$ gives about $9.66$ µm, in the infrared.

</details>

### BB.9 Coordinate trap

At 3000 K the frequency peak is about 176 THz. Compare its wavelength coordinate with the actual wavelength maximum.

<details>
<summary>Solution</summary>

$c/\nu$ is about $1.70$ µm, while the wavelength density peaks near $0.966$ µm. The Jacobian reweights the bins.

</details>

### BB.10 Integration over angle

For constant outgoing radiance B, evaluate the flux through a surface.

<details>
<summary>Solution</summary>

Integrate $B\cos\theta\,d\Omega$ over the outward hemisphere. The azimuth integral is $2\pi$ and $\int_0^{\pi/2}\cos\theta\sin\theta\,d\theta=1/2$, giving $\pi B$.

</details>

### BB.11 A shrinking luminous sphere

A sphere doubles its temperature and halves its radius. Find the bolometric luminosity ratio.

<details>
<summary>Solution</summary>

$L=4\pi R^2\sigma T^4$, giving $(1/2)^2 2^4=4$.

</details>

### BB.12 A cavity in a room

What is the net heat flux from a black surface facing an isothermal black enclosure?

<details>
<summary>Solution</summary>

Subtract absorbed thermal flux from emitted flux to obtain $\sigma(T_s^4-T_{\rm room}^4)$ for a full view of the enclosure.

</details>

### BB.13 Redshifted photons

If free expansion stretches wavelengths by $a$ and preserves each mode’s occupation, what happens to a thermal spectrum?

<details>
<summary>Solution</summary>

$h\nu/(k_BT)$ must remain the same for the occupation to be preserved. Frequencies fall by $a$, so the new temperature is $T/a$.

</details>

### BB.14 Bolometric versus a band

A camera sees a narrow optical band. Can its measured brightness ratio alone establish a fourth-power law?

<details>
<summary>Solution</summary>

The fourth-power law integrates the entire spectrum. A fixed narrow band samples a changing part of the curve as temperature varies. Integrate the model times the detector response to predict its signal.

</details>

# Exercises · Fourier analysis of waves

### FW.1 Shift

Transform $u(t-t_0)$ by substitution.

<details>
<summary>Solution</summary>

Put $v=t-t_0$ in the integral to get $e^{-i\omega t_0}U(\omega)$.

</details>

### FW.2 Frequency translation

Find the spectrum of $e^{i\omega_0 t}u(t)$.

<details>
<summary>Solution</summary>

Combining the exponentials gives $U(\omega-\omega_0)$.

</details>

### FW.3 Dilation

If duration doubles at fixed pulse shape, what happens to RMS bandwidth?

<details>
<summary>Solution</summary>

From $V(\omega)=2U(2\omega)$ the frequency distribution contracts by two.

</details>

### FW.4 Energy convention

Why does $\int |U|^2d\omega$ differ from temporal energy under the convention here?

<details>
<summary>Solution</summary>

The inverse transform contains $1/(2\pi)$, which Parseval places in the spectral integral.

</details>

### FW.5 Conjugation

Show $U(-\omega)=U(\omega)^*$ for a real signal.

<details>
<summary>Solution</summary>

Conjugating the transform reverses the exponential sign and leaves the integrand's real signal unchanged.

</details>

### FW.6 Travel

Evaluate a packet integral with $\omega=ck$ and arbitrary initial amplitude.

<details>
<summary>Solution</summary>

Its phase is $ik(x-ct)$, so the integral is the initial spatial profile at $x-ct$.

</details>

### FW.7 Derivative

Derive the Fourier derivative rule for a decaying pulse.

<details>
<summary>Solution</summary>

Integrate by parts, discard the boundary term, and obtain $i\omega U(\omega)$.

</details>

### FW.8 Bound units

Express the RMS bound using ordinary frequency $f$.

<details>
<summary>Solution</summary>

Since $\sigma_\omega=2\pi\sigma_f$, the product $\sigma_t\sigma_f$ is at least $1/(4\pi)$.

</details>

### FW.9 Gaussian equality

Check the temporal width for the unchirped model.

<details>
<summary>Solution</summary>

Squaring the modulus gives $\exp[-t^2/(2s^2)]$, a Gaussian of variance $s^2$.

</details>

### FW.10 Phase sweep

Compute the instantaneous angular-frequency offset of the model pulse.

<details>
<summary>Solution</summary>

Differentiating its phase $bt^2/(4s^2)$ gives $bt/(2s^2)$.

</details>

### FW.11 Chirp sign

Can the two displayed intensity curves tell $b$ from $-b$?

<details>
<summary>Solution</summary>

No. They depend on zero or two powers of $b$. A phase-sensitive measurement is needed.

</details>

### FW.12 Shorten by two

At fixed chirp, halve $s$. How do the two widths change?

<details>
<summary>Solution</summary>

The duration halves and bandwidth doubles, leaving the product fixed.

</details>

### FW.13 FFT bins

At fixed sample interval double the actual observation duration. What happens to bin spacing and Nyquist frequency?

<details>
<summary>Solution</summary>

Bin spacing halves. Nyquist frequency depends on sample interval and stays fixed.

</details>

### FW.14 Discontinuous window

Why can a rectangular pulse have ill-behaved RMS spectral width?

<details>
<summary>Solution</summary>

Its Fourier amplitude has a sinc tail of order $1/\omega$, so the second energy moment does not converge.

</details>

# Exercises · Dispersion, group velocity and wave packets

### DG.1 String branch

Derive both frequency signs for a Fourier mode on an ideal string.

<details>
<summary>Solution</summary>

Substitution gives $-\omega^2=-c^2k^2$, yielding $\omega=\pm c|k|$ for each $k$.

</details>

### DG.2 Crest speed

Differentiate $kx-\omega t=\phi_0$ at fixed $k$ and $\omega$.

<details>
<summary>Solution</summary>

This gives $k\dot x-\omega=0$ and thus $\dot x=\omega/k$.

</details>

### DG.3 Beat identity

Factor $\cos(k_1x-\omega_1t)+\cos(k_2x-\omega_2t)$.

<details>
<summary>Solution</summary>

Apply the sum-to-product identity. The difference-phase cosine sets the slow envelope and the mean-phase cosine sets the carrier.

</details>

### DG.4 Affine dispersion

For $\omega=a+bk$, find phase and group speeds.

<details>
<summary>Solution</summary>

The phase speed is $b+a/k$, while the group speed is $b$. Every packet translates without envelope spreading on this branch.

</details>

### DG.5 Deep water

Find group speed from $\omega=\sqrt{gk}$ for $k>0$.

<details>
<summary>Solution</summary>

The derivative is $\sqrt{g/k}/2$ and phase speed is $\sqrt{g/k}$.

</details>

### DG.6 Free particle

Differentiate $\omega=\hbar k^2/(2m)$.

<details>
<summary>Solution</summary>

The derivative is $\hbar k/m$, twice $\omega/k$ at nonzero wave number.

</details>

### DG.7 Expansion validity

Estimate the largest quadratic phase neglected in a band with $|q|\le B$.

<details>
<summary>Solution</summary>

Its magnitude is bounded by $|D|tB^2/2$ for constant curvature.

</details>

### DG.8 Initial spectrum

What spectrum corresponds to the envelope $\exp[-x^2/(4s^2)]$?

<details>
<summary>Solution</summary>

Up to a constant its Fourier transform is $\exp[-s^2q^2]$, a Gaussian in wave-number offset.

</details>

### DG.9 Spread factor

Find the width when $|D|t=2s^2$.

<details>
<summary>Solution</summary>

Then $|u|=1$ and the intensity width is $s\sqrt2$.

</details>

### DG.10 Late-time rate

Approximate the width for $|D|t\gg2s^2$.

<details>
<summary>Solution</summary>

The leading rate is $\sigma_x(t)\simeq |D|t/(2s)$ for an initially unchirped Gaussian.

</details>

### DG.11 Energy norm

Why does multiplying by the dispersive phase preserve integrated squared magnitude?

<details>
<summary>Solution</summary>

Its spectral modulus is one at every wave number, and Parseval relates spatial and spectral norms.

</details>

### DG.12 Peak or crest

How does the experiment identify the envelope centre independently of the carrier phase?

<details>
<summary>Solution</summary>

Take the magnitude of the complex envelope. Its peak is at $x=v_gt$, even if the real carrier vanishes there.

</details>

### DG.13 Third order

Could a packet spread at a point where $D=0$?

<details>
<summary>Solution</summary>

Yes if higher derivatives are nonzero and the bandwidth and propagation time make those phase terms significant.

</details>

### DG.14 Boundary check

A numerical packet appears at both ends of the plot late in an FFT evolution. What should be tested?

<details>
<summary>Solution</summary>

Increase the physical grid length at fixed spatial resolution and check whether the split disappears, indicating periodic wraparound.

</details>

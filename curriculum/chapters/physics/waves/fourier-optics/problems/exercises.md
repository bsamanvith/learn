# Exercises · Fourier optics

### FO.1 Far-field coordinate

Identify the spatial frequency represented at $X$ on a distant paraxial observation screen.

<details>
<summary>Solution</summary>

The mixed phase is $-ikXx/z=-2\pi i[X/(\lambda z)]x$, giving $\nu=X/(\lambda z)$.

</details>

### FO.2 First slit zero

Where is the first positive far-field slit zero on that screen?

<details>
<summary>Solution</summary>

Set $a\nu=1$ to obtain $X=\lambda z/a$ in the paraxial limit.

</details>

### FO.3 Translation

Translate an isolated slit laterally. What happens to its far-field intensity?

<details>
<summary>Solution</summary>

The transform gains a linear phase, whose squared magnitude is one. The ideal intensity profile is unchanged.

</details>

### FO.4 Lens phase

Multiply the lens phase by the input quadratic term for propagation to the back focal plane.

<details>
<summary>Solution</summary>

The phases $-ikx^2/(2f)$ and $+ikx^2/(2f)$ cancel.

</details>

### FO.5 Focal scale

For a fixed grating frequency, double focal length. Where does the corresponding focal-plane component move?

<details>
<summary>Solution</summary>

Position is $\lambda f\nu$, so its distance from the axis doubles.

</details>

### FO.6 Coherent filter

Write the coherent output if $M=1$ for every populated frequency.

<details>
<summary>Solution</summary>

Apart from system magnification, parity and global factors, inverse transformation recovers the incident field.

</details>

### FO.7 DC suppression

A coherent Fourier mask transmits no zero frequency. What happens to a perfectly uniform infinite field?

<details>
<summary>Solution</summary>

Its only spectral component is removed, giving zero transmitted field in the ideal model.

</details>

### FO.8 Incoherent sum

Why may intensities of independent point emitters be added after propagation?

<details>
<summary>Solution</summary>

Time or ensemble averaging makes their mutual field correlations zero, so squared-field cross terms vanish.

</details>

### FO.9 Overlap at zero

Prove the normalised pupil autocorrelation equals one at zero lag.

<details>
<summary>Solution</summary>

Its numerator then equals $\int |P|^2du$, the denominator.

</details>

### FO.10 Half cutoff

For a rectangular pupil find the transfer at $\nu=q_c$.

<details>
<summary>Solution</summary>

The overlap length is $q_c$ out of $2q_c$, giving one half.

</details>

### FO.11 Chart contrast

An input chart has contrast $0.8$ at $\nu=1.5 q_c$. Predict its output.

<details>
<summary>Solution</summary>

The triangular transfer is one quarter, giving output contrast $0.2$.

</details>

### FO.12 Frequency beyond support

Why is the chart still visible as mean brightness when its modulation is removed?

<details>
<summary>Solution</summary>

DC passes with unit gain even when the two nonzero chart harmonics fall outside support.

</details>

### FO.13 Asymmetric point response

What effect can the phase of an optical transfer function have on a sinusoidal chart?

<details>
<summary>Solution</summary>

It shifts the phase of the transmitted modulation while the magnitude sets contrast.

</details>

### FO.14 Local imaging

A chart has different contrast in the corner and centre at the same frequency. Which modelling assumption merits checking?

<details>
<summary>Solution</summary>

Shift invariance across the full field. A position-dependent point response can change local transfer without changing the chart.

</details>

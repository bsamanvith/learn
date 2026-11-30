# Exercises · Sound and acoustics

### SA.1 Wave equation

Eliminate $v$ and $\rho'$ from the one-dimensional linear equations.

<details>
<summary>Solution</summary>

Differentiate continuity in time, substitute the spatial derivative of Euler's equation, then use $p'=c^2\rho'$ to get $p'_{tt}=c^2p'_{xx}$.

</details>

### SA.2 Temperature trend

With fixed gas composition how does ideal-gas sound speed scale with absolute temperature?

<details>
<summary>Solution</summary>

Since $c^2=\gamma R_{\rm specific}T$, it scales as $\sqrt T$ when $\gamma$ is fixed.

</details>

### SA.3 Energy check

What are the units of $p'v$?

<details>
<summary>Solution</summary>

Pressure times velocity is force per area times length per time, or power per area.

</details>

### SA.4 Intensity doubling

Compute the decibel change for twice the intensity.

<details>
<summary>Solution</summary>

$10\log_{10}2\simeq3.01$ dB.

</details>

### SA.5 Pressure doubling

Repeat for twice the RMS pressure of a progressive wave in the same medium.

<details>
<summary>Solution</summary>

Intensity quadruples, giving $10\log_{10}4\simeq6.02$ dB.

</details>

### SA.6 Independent sources

Two uncorrelated equal contributions reach one receiver. What happens to mean intensity?

<details>
<summary>Solution</summary>

Their cross term averages to zero, so intensities add to twice one contribution.

</details>

### SA.7 Open–open fundamental

Fit the simplest pressure sine between two pressure nodes a distance $L$ apart.

<details>
<summary>Solution</summary>

The distance is half a wavelength, hence $f=c/(2L)$.

</details>

### SA.8 Closed–open fundamental

Replace one end with a rigid wall. What fraction of a wavelength now fits?

<details>
<summary>Solution</summary>

A pressure antinode to its nearest node spans a quarter wavelength, so $f=c/(4L)$.

</details>

### SA.9 First overtone

What is the first overtone of the ideal closed–open pipe relative to its fundamental?

<details>
<summary>Solution</summary>

The next allowed odd harmonic is three times the fundamental.

</details>

### SA.10 Node placement

If $P(x)=\sin(\pi x/L)$, where does the velocity shape vanish?

<details>
<summary>Solution</summary>

It is proportional to the derivative, hence zero at the middle of the pipe.

</details>

### SA.11 Size scaling

Double pipe length while holding temperature and end conditions fixed. How do eigenfrequencies change?

<details>
<summary>Solution</summary>

All wave numbers halve and every mode frequency halves.

</details>

### SA.12 Room absorption

Double $A$ at fixed volume in the Sabine model. What happens to $T_{60}$?

<details>
<summary>Solution</summary>

The energy loss rate doubles, so the decay time halves.

</details>

### SA.13 Decay convention

Why is the energy ratio for a 60 dB drop $10^{-6}$?

<details>
<summary>Solution</summary>

Inverting $-60=10\log_{10}(I_f/I_i)$ yields $10^{-6}$.

</details>

### SA.14 Limits of cancellation

Why can a secondary field suppress a tone at one point while increasing it at another?

<details>
<summary>Solution</summary>

Relative propagation phase changes with position, so cancellation and reinforcement occur at different points.

</details>

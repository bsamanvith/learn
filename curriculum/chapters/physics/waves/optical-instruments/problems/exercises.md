# Exercises · Optical instruments

### OI.1 Focus plane

At fixed $f$, a distant real object moves closer while staying beyond $f$. How does the required image distance change?

<details>
<summary>Solution</summary>

The reciprocal object distance grows, so $1/v=1/f-1/u$ decreases and $v$ increases.

</details>

### OI.2 Defocus triangle

Derive the blur estimate for a sensor displaced from a geometric focus.

<details>
<summary>Solution</summary>

Diameter scales linearly to zero over distance $v$, giving approximately $D|\Delta v|/v$ for a small displacement.

</details>

### OI.3 F-number trade

At fixed $f$ halve the aperture diameter. Compare geometric defocus blur and diffraction spot size.

<details>
<summary>Solution</summary>

The geometric defocus blur halves, while the diffraction spot size doubles under the respective models.

</details>

### OI.4 Telescope spacing

Why separate two converging elements by $f_o+f_e$ in a relaxed-eye astronomical telescope?

<details>
<summary>Solution</summary>

The objective's rear focal plane then coincides with the eyepiece's front focal plane, producing a collimated output.

</details>

### OI.5 Angular gain

For $f_o=10 f_e$, find simple Keplerian angular magnification.

<details>
<summary>Solution</summary>

It is $-10$, the negative sign indicating inversion.

</details>

### OI.6 Microscope gain

In a finite-conjugate model an objective has $m_o=-20$ and the eyepiece has angular factor five. Find the total.

<details>
<summary>Solution</summary>

Multiplication gives $-100$ relative to the chosen reference viewing condition.

</details>

### OI.7 Point intensity

Why square $2J_1(z)/z$ to get the image of one star?

<details>
<summary>Solution</summary>

That function is a normalised field amplitude, while detection measures intensity.

</details>

### OI.8 Origin limit

Show the circular-pupil amplitude tends to one at the centre.

<details>
<summary>Solution</summary>

$J_1(z)=z/2+O(z^3)$, so $2J_1(z)/z$ tends to one.

</details>

### OI.9 Larger pupil

At fixed wavelength, how does doubling $D$ affect angular Rayleigh spacing?

<details>
<summary>Solution</summary>

It halves it. The diameter enters inversely in the angular scale.

</details>

### OI.10 Focal-plane units

Convert a small sky separation $\delta$ to the linear distance between point-image centres at a focal plane.

<details>
<summary>Solution</summary>

Use $x\simeq f_o\delta$, with $\delta$ in radians.

</details>

### OI.11 NA comparison

What happens to ideal lateral Rayleigh separation if NA doubles at fixed vacuum wavelength?

<details>
<summary>Solution</summary>

It halves within the scalar circular-pupil approximation.

</details>

### OI.12 Unequal stars

Why could a faint companion be difficult to see at the equal-source Rayleigh separation?

<details>
<summary>Solution</summary>

The brighter source's point-response tails and noise can mask the faint signal, altering practical detectability.

</details>

### OI.13 Undersampling

Can a large-aperture image still lose fine detail on a coarse detector?

<details>
<summary>Solution</summary>

Yes. Pixels average and sample the focal intensity, potentially attenuating or aliasing optical frequencies that physically reached the detector.

</details>

### OI.14 Single-emitter precision

Why can a fit localise one isolated emitter to much less than an Airy width?

<details>
<summary>Solution</summary>

Many detections constrain the position parameter of a known profile. That estimation problem assumes an isolated source and differs from resolving an unknown pair.

</details>

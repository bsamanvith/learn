# Exercises · Geometric optics

### GO.1 Stationary reflection

Vary the point where a broken ray touches a planar mirror. What condition follows?

<details>
<summary>Solution</summary>

Differentiating the two path lengths along the mirror gives equal tangential projections of the incident and reflected unit directions, hence equal angles to the normal.

</details>

### GO.2 Normal incidence

Apply Snell's law to a normally incident ray entering a different transparent index.

<details>
<summary>Solution</summary>

The incident sine vanishes, so the transmitted ray also lies along the normal.

</details>

### GO.3 Higher index

For oblique incidence from a lower index into a higher one, does the transmitted angle grow?

<details>
<summary>Solution</summary>

Snell's law gives a smaller sine and angle, bending towards the normal.

</details>

### GO.4 Equal conjugates

Solve for $v,m$ when $u=2f$.

<details>
<summary>Solution</summary>

The reciprocal equation gives $v=2f$ and $m=-1$.

</details>

### GO.5 Virtual conjugate

Let $u=0.6f$. Find the image.

<details>
<summary>Solution</summary>

Solving gives $v=-1.5f$ and $m=2.5$, upright and on the incident side.

</details>

### GO.6 Distant object

What is the real image distance as $u$ tends to infinity for $f>0$?

<details>
<summary>Solution</summary>

The object vergence vanishes and $v$ tends to $f$.

</details>

### GO.7 Diverging element

For $f<0$ and a real object, what sign does $v$ have?

<details>
<summary>Solution</summary>

$1/v=1/f-1/u$ is negative, giving a virtual image.

</details>

### GO.8 Mirror normal

Why does the small-angle reflected deflection double the normal tilt?

<details>
<summary>Solution</summary>

Reflection is symmetric around the normal, so moving the normal changes both incident-to-normal and normal-to-reflected angles.

</details>

### GO.9 Drifts

Multiply $P(a)P(b)$.

<details>
<summary>Solution</summary>

The upper-right entries add and the diagonal remains one, giving $P(a+b)$.

</details>

### GO.10 Lens order

Do a drift and a lens commute?

<details>
<summary>Solution</summary>

Generally no. The height at which the lens acts depends on whether the drift preceded it, changing output slope.

</details>

### GO.11 Imaging element

Derive the upper-right element of $P(v)L(f)P(u)$.

<details>
<summary>Solution</summary>

Matrix multiplication gives $B=u+v-vu/f$, which vanishes at conjugacy.

</details>

### GO.12 Magnification

At $B=0$ explain the physical meaning of the upper-left entry.

<details>
<summary>Solution</summary>

Output height then equals that entry times object height for every launch angle, making it the transverse magnification.

</details>

### GO.13 Focal-plane limit

Explain why reporting a huge signed image distance can be misleading exactly at $u=f$.

<details>
<summary>Solution</summary>

The two output slopes are equal there. A finite numerical distance can arise from rounding a denominator that should vanish.

</details>

### GO.14 Aperture test

A computed ideal image location is correct but the measured spot is broad. Name two effects the first-order matrix omits.

<details>
<summary>Solution</summary>

Finite-pupil diffraction and aberrations can broaden the spot while the paraxial conjugate plane remains a useful estimate.

</details>

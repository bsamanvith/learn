# Trigonometry: sine, cosine and solving triangles

The tour measured a tower from two sightings, defined sine, cosine and tangent as ratios in a right triangle, extended them to all angles on the unit circle, read the addition formulas off one picture, solved triangles with the sine and cosine rules (including the ambiguous case), and inverted the functions on restricted ranges. This text proves those results: well-definedness of the ratios, the unit-circle definition and its symmetries, the addition formulas for all angles, the derived identities, the sine and cosine rules with the area formula, the number of solutions in the SSA case, and the properties of the inverse functions and $\operatorname{atan2}$.

Notation: angles in radians unless marked with $°$. In $\triangle ABC$, $a = BC$, $b = CA$, $c = AB$, the angles are $A, B, C$, and $R$ is the circumradius.

## 1. Hook: angles to lengths and back

Trigonometry converts between angles and lengths. Astronomers needed it first: Hipparchus and Ptolemy built tables of chords to predict planetary positions. Surveyors, navigators and engineers followed. Today it sits under every rotation in computer graphics, every wave in physics, every phase in signal processing, and the positional encodings in transformers, which feed a network $\sin$ and $\cos$ of a token's position at many frequencies.

The idea that powers all of it is small: for a fixed angle, right triangles are similar, so side ratios are functions of the angle alone. The unit circle then turns those functions into periodic functions of any real number, and the addition formulas give them an algebra.

## 2. Intuition: coordinates of a turning point

**A point going round a circle.** As $\theta$ increases, the point $(\cos\theta, \sin\theta)$ goes anticlockwise round the unit circle at unit speed. Cosine is its shadow on the $x$-axis, sine its shadow on the $y$-axis. Both swing between $-1$ and $1$ and repeat every $2\pi$; sine lags cosine by a quarter turn: $\sin\theta = \cos(\theta - \frac\pi2)$.

**Rotations compose by adding angles.** Turning by $\alpha$ and then by $\beta$ is turning by $\alpha + \beta$. Write the rotation as a matrix, multiply the matrices, and the entries of the product are the addition formulas.

**Triangles are determined by enough data.** SSS, SAS and ASA fix a triangle up to congruence (<a href="/math/geometry/euclidean-geometry/">Euclidean geometry</a>), so the remaining sides and angles must be computable from them. The sine and cosine rules are those computations.

## 3. Definition

**Right-triangle ratios.** For $0 < \theta < \frac\pi2$, in any right triangle with an acute angle $\theta$: $\sin\theta = \frac{\text{opp}}{\text{hyp}}$, $\cos\theta = \frac{\text{adj}}{\text{hyp}}$, $\tan\theta = \frac{\text{opp}}{\text{adj}}$. Also $\sec = \frac1\cos$, $\csc = \frac1\sin$, $\cot = \frac1\tan$.

**Unit-circle definition.** For any real $\theta$, let $P(\theta)$ be the point reached by travelling a distance $|\theta|$ round the unit circle from $(1, 0)$, anticlockwise if $\theta > 0$ and clockwise if $\theta < 0$. Then $\cos\theta$ and $\sin\theta$ are the coordinates of $P(\theta)$, and $\tan\theta = \frac{\sin\theta}{\cos\theta}$ wherever $\cos\theta \ne 0$.

**Inverse functions.** $\arcsin : [-1, 1] \to [-\frac\pi2, \frac\pi2]$, $\arccos : [-1, 1] \to [0, \pi]$ and $\arctan : \mathbb R \to (-\frac\pi2, \frac\pi2)$ are the inverses of the restrictions of $\sin$, $\cos$, $\tan$ to those intervals.

**atan2.** For $(x, y) \ne (0, 0)$, $\operatorname{atan2}(y, x)$ is the unique $\theta \in (-\pi, \pi]$ with $(x, y) = r(\cos\theta, \sin\theta)$, $r = \sqrt{x^2 + y^2}$.

## 4. Worked examples

### (a) Heights and distances

The tower: at $30°$ the distance is $h\cot30° = \sqrt3h$, at $45°$ it is $h$, so $(\sqrt3 - 1)h = 50$ and $h = 68.30$ m. A ladder of 6 m at $70°$ reaches $6\sin70° = 5.64$ m. A road rising 1 in 8 climbs at $\arctan\frac18 = 7.13°$.

### (b) Exact values

| $\theta$ | $0$ | $\frac\pi6$ | $\frac\pi4$ | $\frac\pi3$ | $\frac\pi2$ |
|---|---|---|---|---|---|
| $\sin$ | $0$ | $\frac12$ | $\frac{\sqrt2}2$ | $\frac{\sqrt3}2$ | $1$ |
| $\cos$ | $1$ | $\frac{\sqrt3}2$ | $\frac{\sqrt2}2$ | $\frac12$ | $0$ |
| $\tan$ | $0$ | $\frac1{\sqrt3}$ | $1$ | $\sqrt3$ | undefined |

From the addition formula: $\sin75° = \frac{\sqrt6 + \sqrt2}4 = 0.9659$, $\cos15° = $ the same, $\tan15° = 2 - \sqrt3 = 0.2679$.

### (c) Solving triangles

*ASA.* $A = 40°$, $B = 60°$, $a = 10$: $C = 80°$, $b = \frac{10\sin60°}{\sin40°} = 13.47$, $c = \frac{10\sin80°}{\sin40°} = 15.32$.

*SAS.* $b = 7$, $c = 9$, $A = 50°$: $a = 7.00$ (cosine rule), then $B = 50.0°$ and $C = 80.0°$: it's isosceles to three figures.

*SSS.* $7, 8, 9$: $\cos A = \frac{64 + 81 - 49}{144} = \frac23$, so $A = 48.19°$; $B = 58.41°$; $C = 73.40°$.

*SSA.* $b = 5$, $a = 4$, $A = 40°$: $\sin B = \frac{5\sin40°}4 = 0.8035$, $B = 53.46°$ or $126.54°$, two triangles with $c = 6.21$ or $1.45$.

### (d) Inverse functions

$\arcsin\frac12 = \frac\pi6$, $\arccos(-\frac12) = \frac{2\pi}3$, $\arctan(-1) = -\frac\pi4$. All solutions of $\sin\theta = \frac12$: $\theta = \frac\pi6 + 2k\pi$ or $\frac{5\pi}6 + 2k\pi$. For $(-1, -1)$: $\arctan\frac{-1}{-1} = \frac\pi4$, but $\operatorname{atan2}(-1, -1) = -\frac{3\pi}4$.

## 5. Faded example

Find $\cos3\theta$ in terms of $\cos\theta$.

1. $\cos3\theta = \cos(2\theta + \theta) = \cos2\theta\cos\theta - \underline{\quad}$.
2. Substitute $\cos2\theta = 2\cos^2\theta - 1$ and $\sin2\theta = \underline{\quad}$.
3. Replace $\sin^2\theta$ by $1 - \cos^2\theta$ and simplify.

<details><summary>Check</summary>

1. $\sin2\theta\sin\theta$.
2. $2\sin\theta\cos\theta$, so $\cos3\theta = (2\cos^2\theta - 1)\cos\theta - 2\sin^2\theta\cos\theta$.
3. $(2c^2 - 1)c - 2(1 - c^2)c = 4c^3 - 3c$ with $c = \cos\theta$. (With $\theta = 20°$: $4c^3 - 3c = \cos60° = \frac12$, the cubic behind the impossibility of trisecting $60°$.)
</details>

## 6. Quick checks

1. In which quadrants is $\tan\theta > 0$?
2. Simplify $\sin(\pi + \theta)$ and $\cos(\frac\pi2 + \theta)$.
3. What is the area of a triangle with sides $5$ and $8$ and included angle $30°$?
4. What is $\arcsin(\sin\frac{5\pi}6)$?

<details><summary>Answers</summary>

1. I and III (sine and cosine have the same sign).
2. $-\sin\theta$; $-\sin\theta$.
3. $\frac12\cdot5\cdot8\cdot\sin30° = 10$.
4. $\frac\pi6$, not $\frac{5\pi}6$: arcsin returns an angle in $[-\frac\pi2, \frac\pi2]$.
</details>

## 7. Theory

**Theorem 1 (the ratios are well defined).** For $0 < \theta < \frac\pi2$, the ratios $\frac{\text{opp}}{\text{hyp}}$, $\frac{\text{adj}}{\text{hyp}}$, $\frac{\text{opp}}{\text{adj}}$ are the same in every right triangle with an angle $\theta$, and they agree with the unit-circle definition.

*Proof.* Two right triangles with an acute angle $\theta$ have two equal angles, so they are similar (AA), and corresponding sides are proportional. Scale one to have hypotenuse $1$ and place it with the angle $\theta$ at the origin and the adjacent side along the $x$-axis: its far vertex is on the unit circle at arc length $\theta$ (the definition of radian measure), so its coordinates are $(\cos\theta, \sin\theta)$ by either definition. $\square$

**Theorem 2 (basic properties).** For all real $\theta$:
1. $\cos^2\theta + \sin^2\theta = 1$;
2. $\sin(\theta + 2\pi) = \sin\theta$ and $\cos(\theta + 2\pi) = \cos\theta$;
3. $\sin(-\theta) = -\sin\theta$, $\cos(-\theta) = \cos\theta$;
4. $\sin(\pi - \theta) = \sin\theta$, $\cos(\pi - \theta) = -\cos\theta$, $\sin(\frac\pi2 - \theta) = \cos\theta$.

*Proof.* (1) $P(\theta)$ lies on $x^2 + y^2 = 1$. (2) One full turn is $2\pi$. (3) Reflection in the $x$-axis maps $P(\theta)$ to $P(-\theta)$ (it preserves arc length and reverses direction) and sends $(x, y) \mapsto (x, -y)$. (4) Reflection in the $y$-axis sends $P(\theta) \mapsto P(\pi - \theta)$ and $(x, y) \mapsto (-x, y)$; reflection in the line $y = x$ sends $P(\theta) \mapsto P(\frac\pi2 - \theta)$ and swaps coordinates. $\square$

**Theorem 3 (addition formulas).** For all real $\alpha, \beta$,
$$\cos(\alpha - \beta) = \cos\alpha\cos\beta + \sin\alpha\sin\beta,$$
and hence $\cos(\alpha + \beta) = \cos\alpha\cos\beta - \sin\alpha\sin\beta$, $\sin(\alpha \pm \beta) = \sin\alpha\cos\beta \pm \cos\alpha\sin\beta$.

*Proof.* The chord from $P(\alpha)$ to $P(\beta)$ subtends the angle $\alpha - \beta$ at the centre, so it has the same length as the chord from $P(\alpha - \beta)$ to $P(0) = (1, 0)$ (a rotation carries one to the other, and rotations preserve distance). Square both lengths with the distance formula:
$$(\cos\alpha - \cos\beta)^2 + (\sin\alpha - \sin\beta)^2 = (\cos(\alpha - \beta) - 1)^2 + \sin^2(\alpha - \beta).$$
Expanding with Theorem 2(1), the left side is $2 - 2(\cos\alpha\cos\beta + \sin\alpha\sin\beta)$ and the right side is $2 - 2\cos(\alpha - \beta)$. Replace $\beta$ by $-\beta$ for $\cos(\alpha + \beta)$ (Theorem 2(3)). For sine, $\sin(\alpha + \beta) = \cos(\frac\pi2 - \alpha - \beta) = \cos((\frac\pi2 - \alpha) - \beta)$, and expand with Theorem 2(4). $\square$

The tour's picture proves the same formulas for $\alpha, \beta > 0$ with $\alpha + \beta < \frac\pi2$; this proof needs no restriction. In matrix form: the rotation $R_\theta = \begin{pmatrix}\cos\theta & -\sin\theta\\ \sin\theta & \cos\theta\end{pmatrix}$ satisfies $R_\alpha R_\beta = R_{\alpha + \beta}$.

**Corollary 4 (derived identities).**
- Double angle: $\sin2\theta = 2\sin\theta\cos\theta$, $\cos2\theta = \cos^2\theta - \sin^2\theta = 2\cos^2\theta - 1 = 1 - 2\sin^2\theta$.
- Half angle (power reduction): $\cos^2\theta = \frac{1 + \cos2\theta}2$, $\sin^2\theta = \frac{1 - \cos2\theta}2$.
- Tangent: $\tan(\alpha + \beta) = \frac{\tan\alpha + \tan\beta}{1 - \tan\alpha\tan\beta}$.
- Product to sum: $2\sin\alpha\cos\beta = \sin(\alpha + \beta) + \sin(\alpha - \beta)$, and similarly for $\cos\cos$ and $\sin\sin$.
- Harmonic addition: $a\cos\theta + b\sin\theta = r\cos(\theta - \varphi)$ with $r = \sqrt{a^2 + b^2}$, $\varphi = \operatorname{atan2}(b, a)$.

*Proof.* Set $\beta = \alpha$; rearrange using $\sin^2 + \cos^2 = 1$; divide $\sin(\alpha + \beta)$ by $\cos(\alpha + \beta)$ and then top and bottom by $\cos\alpha\cos\beta$; add the formulas for $\alpha \pm \beta$; expand $r\cos(\theta - \varphi)$ and match coefficients with $r\cos\varphi = a$, $r\sin\varphi = b$. $\square$

The last identity says any sum of a sine and a cosine of the same frequency is a single shifted wave, which is why a signal's phase and amplitude are enough to describe it.

**Theorem 5 (area and the sine rule).** $[ABC] = \frac12bc\sin A$, and
$$\frac a{\sin A} = \frac b{\sin B} = \frac c{\sin C} = 2R.$$

*Proof.* The height from $C$ onto line $AB$ is $b\sin A$ (if $A$ is obtuse, it is $b\sin(\pi - A) = b\sin A$), so the area is $\frac12c\cdot b\sin A$. By symmetry $\frac12bc\sin A = \frac12ca\sin B = \frac12ab\sin C$; divide by $\frac12abc$ to get $\frac{\sin A}a = \frac{\sin B}b = \frac{\sin C}c$. For $2R$: draw the diameter $BD$ of the circumcircle. Then $\angle BCD = \frac\pi2$ (Thales, <Ref to="math/geometry/circles">circles</Ref>) and $\angle BDC = A$ or $\pi - A$ (inscribed angles on the arc $BC$), so $a = BC = 2R\sin A$. $\square$

**Theorem 6 (cosine rule).** $a^2 = b^2 + c^2 - 2bc\cos A$.

*Proof.* Put $A$ at the origin, $B = (c, 0)$ and $C = (b\cos A, b\sin A)$ (the unit-circle definition, scaled by $b$). Then $a^2 = (b\cos A - c)^2 + b^2\sin^2A = b^2 - 2bc\cos A + c^2$. $\square$

With $A = \frac\pi2$ it is Pythagoras. It also gives the dot product formula: for vectors $u, v$ with angle $\theta$, $|u - v|^2 = |u|^2 + |v|^2 - 2|u||v|\cos\theta$, and comparing with $|u - v|^2 = |u|^2 + |v|^2 - 2u\cdot v$ gives $u\cdot v = |u||v|\cos\theta$.

**Theorem 7 (the SSA case).** Given $a$, $b$ and the angle $A$ (with $a$ opposite $A$), let $h = b\sin A$. If $A \ge \frac\pi2$: one triangle when $a > b$, none otherwise. If $A < \frac\pi2$: none when $a < h$; one (right-angled) when $a = h$; two when $h < a < b$; one when $a \ge b$.

*Proof.* Place $A$ at the origin, the side $b$ along the ray at angle $A$ to $C = (b\cos A, b\sin A)$, and look for $B = (x, 0)$ with $x > 0$ and $BC = a$: $(x - b\cos A)^2 + h^2 = a^2$, so $x = b\cos A \pm\sqrt{a^2 - h^2}$. There are no real solutions if $a < h$. Otherwise count the positive roots: the larger is positive iff $b\cos A + \sqrt{a^2 - h^2} > 0$, and the smaller iff $b\cos A > \sqrt{a^2 - h^2}$, i.e. $\cos A > 0$ and $b^2\cos^2A > a^2 - h^2$, i.e. $A < \frac\pi2$ and $a < b$. Working through the cases gives the list. $\square$

**Theorem 8 (inverse functions).** $\sin$ is strictly increasing on $[-\frac\pi2, \frac\pi2]$ with image $[-1, 1]$, so $\arcsin$ exists, is continuous and increasing. All solutions of $\sin\theta = s$ ($|s| \le 1$) are $\theta = \arcsin s + 2k\pi$ and $\theta = \pi - \arcsin s + 2k\pi$. Similarly $\cos\theta = c$ iff $\theta = \pm\arccos c + 2k\pi$, and $\tan\theta = t$ iff $\theta = \arctan t + k\pi$.

*Proof.* On $[-\frac\pi2, \frac\pi2]$ the point $P(\theta)$ moves up the right half of the circle, so its height increases strictly from $-1$ to $1$; continuity and the intermediate value theorem give every value in between (see <Ref to="math/precalculus/functions-and-graphs">functions and inverses</Ref>). For the general solution, two points of the circle have height $s$, at $\arcsin s$ and its mirror image $\pi - \arcsin s$, and periodicity adds $2k\pi$. Tangent has period $\pi$ because $P(\theta + \pi) = -P(\theta)$. $\square$

$\operatorname{atan2}(y, x)$ equals $\arctan\frac yx$ for $x > 0$, $\arctan\frac yx \pm \pi$ for $x < 0$ (sign matching $y$, with $+\pi$ when $y = 0$), and $\pm\frac\pi2$ for $x = 0$.

### Going deeper

**Defining sine without geometry.** "Arc length round the circle" needs a definition of length for curves, which is calculus. The rigorous route (Spivak, ch. 15) defines $\pi$ and the angle via an integral, $\theta(x) = \int_x^1\frac{dt}{\sqrt{1 - t^2}}$, or defines $\sin$ and $\cos$ as the solutions of $y'' = -y$ with given initial values, or by power series $\sin x = x - \frac{x^3}{3!} + \cdots$. All agree with the geometry, and the addition formulas become theorems about those definitions.

**Euler's formula.** $e^{i\theta} = \cos\theta + i\sin\theta$ packs both functions into one complex exponential. Then $e^{i(\alpha + \beta)} = e^{i\alpha}e^{i\beta}$ *is* the pair of addition formulas (real and imaginary parts), and de Moivre's formula $(\cos\theta + i\sin\theta)^n = \cos n\theta + i\sin n\theta$ gives every multiple-angle formula at once. See <Ref to="math/complex/complex-numbers">complex numbers</Ref>.

**Waves and Fourier.** Every reasonable periodic function is a sum of sines and cosines of whole-number multiples of a base frequency (<Ref to="math/fourier/fourier-series">Fourier series</Ref>). The orthogonality behind it, $\int_0^{2\pi}\sin m\theta\sin n\theta\,d\theta = 0$ for $m \ne n$, is a product-to-sum identity integrated.

## 8. Pitfalls

- **Degree mode.** Most software uses radians: `sin(30)` is $\sin(30\text{ rad}) = -0.988$, not $\frac12$.
- **Lost solutions.** $\sin\theta = \frac12$ has two solutions per turn. $\arcsin$ returns one.
- **$\sin^{-1}$ is not $\frac1\sin$.** $\sin^{-1}x$ means $\arcsin x$, but $\sin^2x$ means $(\sin x)^2$. Write $\arcsin$ to avoid the clash.
- **The ambiguous case.** Given SSA with $A$ acute and $h < a < b$, the sine rule's $\arcsin$ gives only the acute $B$; the obtuse one $\pi - B$ is just as valid.
- **Quadrants for angles of points.** $\arctan\frac yx$ can't tell $(1, 1)$ from $(-1, -1)$. Use $\operatorname{atan2}(y, x)$.

## 9. Simulation

[`sims/trig.py`](sims/trig.py) checks the tower, ladder and road; the exact-value table; the symmetries and the addition, double-angle, half-angle, tangent and harmonic-addition identities at random angles; the ASA, SAS, SSS and SSA examples; the SSA case count against a direct search over triangles; the area formula and $2R$ against coordinates; $\cos3\theta = 4\cos^3\theta - 3\cos\theta$; and $\operatorname{atan2}$ against $\arctan$ in all four quadrants.

## 12. Connections

- **← <Ref to="math/geometry/circles">circles</Ref>:** radians, the unit circle and the inscribed angle (used in the sine rule).
- **← <Ref to="math/precalculus/functions-and-graphs">functions</Ref>:** periodic graphs, transformations $a\sin(b(x - h)) + k$ and inverses on restricted domains.
- **→ <a href="/math/geometry/coordinate-geometry/">coordinate geometry</a> and <a href="/math/linalg/vectors-and-dot-product/">vectors</a>:** the cosine rule is the dot product's angle formula.
- **→ <Ref to="math/complex/complex-numbers">complex numbers</Ref>:** polar form and Euler's formula.
- **→ <Ref to="math/fourier/fourier-series">Fourier series</Ref>:** signals as sums of sines and cosines.

## Further reading

- **Gelfand and Saul, *Trigonometry*.** The best short book: careful, problem-driven, from triangles to the unit circle to identities.
- **Jacobs, *Geometry*, ch. 11.** Right-triangle trigonometry in its geometric home.
- **Kiselev, *Planimetry*.** The sine and cosine rules proved tersely.
- **Spivak, *Calculus*, ch. 15.** How to define sine and cosine rigorously.

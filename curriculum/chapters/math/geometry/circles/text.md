# Circles: arcs, angles and tangents

The tour lifted a rope round the Earth, measured arcs, sectors and chords, dragged a point round a circle to see the inscribed angle stay fixed, turned a line through a point to see $PA\cdot PB$ stay fixed, and squeezed $\pi$ between polygons. This text proves the inscribed angle theorem and its consequences (equal angles in a segment, Thales, cyclic quadrilaterals and their converse), the tangent theorems, the power of a point, the alternate segment theorem, and the facts about $\pi$, radians, arc length and sector area, including Archimedes' doubling formulas.

Notation: a circle $\omega$ has centre $O$ and radius $r$. Angles are in degrees in the synthetic theorems and in radians wherever lengths are computed.

## 1. Hook: why circles

Wheels, orbits (nearly), lenses, gears and every rotating thing make circles. In mathematics the circle is where angle and length meet: the length of an arc *is* the angle it subtends, once you measure angles in radians. That makes the circle the starting point for <Ref to="math/geometry/trigonometry">trigonometry</Ref>, for complex numbers in polar form, and for Fourier analysis, which writes signals as sums of rotations.

Its theorems are also the best short exercises in proof there are. Almost every one comes from a single observation: two radii make an isosceles triangle.

## 2. Intuition: radii make isosceles triangles

**The inscribed angle is half the central angle.** Join $P$ on the circle to the centre. The radii $OA$, $OP$, $OB$ are equal, so the triangles $OAP$ and $OBP$ are isosceles, and the exterior angle at $O$ of each is twice its base angle at $P$. Add (or subtract) the two halves.

**A tangent is perpendicular to the radius.** The point of contact $T$ is the point of the tangent line nearest to $O$ (every other point of the line is outside the circle). The shortest segment from a point to a line is the perpendicular.

**Lines through a point cut the circle in a fixed product.** Turning the line through $P$ swaps one pair of intersection points for another, but the two triangles formed are similar, and similarity turns into $PA\cdot PB = PC\cdot PD$.

**Radians measure angles by length.** On a circle of radius 1, the arc cut off by an angle *is* a length. Scaling the circle by $r$ scales the arc by $r$, so arc length is $r\theta$.

## 3. Definition

**Circle.** $\omega = \{X : OX = r\}$. A *chord* joins two points of $\omega$; a *diameter* is a chord through $O$; an *arc* is one of the two pieces of $\omega$ cut off by a chord. A *sector* is the region between two radii and an arc; a *segment* is the region between a chord and an arc.

**Central and inscribed angles.** For points $A, B, P$ on $\omega$, $\angle AOB$ is a *central angle* and $\angle APB$ an *inscribed angle*. The inscribed angle *subtends* the arc $AB$ not containing $P$; the central angle on that arc is $\angle AOB$, taken reflex (more than $180°$) if that arc is the larger one.

**Cyclic quadrilateral.** One whose four vertices lie on a circle.

**Tangent.** A line meeting $\omega$ in exactly one point. A *secant* meets it in two.

**Power of a point.** $\operatorname{pow}(P) = OP^2 - r^2$: positive outside $\omega$, zero on it, negative inside.

**$\pi$ and radians.** $\pi$ is the ratio of a circle's circumference to its diameter. An angle has size $\theta$ *radians* if it cuts off an arc of length $\theta$ on a circle of radius 1 centred at its vertex. So $360° = 2\pi$ rad and $1$ rad $= \frac{180°}\pi \approx 57.30°$.

## 4. Worked examples

### (a) Arcs, sectors, chords

$r = 5$, $\theta = 1.2$: arc $6$, sector $\frac12\cdot25\cdot1.2 = 15$, chord $10\sin0.6 = 5.65$. A $45°$ arc on radius $8$: $8\cdot\frac\pi4 = 2\pi$. A pizza of radius 18 cm cut into 8 slices: each slice is $\frac12\cdot18^2\cdot\frac{2\pi}8 = 127.2$ cm². The segment cut off by a chord with central angle $\theta$ has area $\frac12r^2(\theta - \sin\theta)$: for $\theta = \frac\pi2$, $r = 1$ that's $0.285$.

### (b) Angle chasing

Central angle $100°$: inscribed angle $50°$ on the minor arc side, $130°$ on the other. A cyclic quadrilateral with angles $A = 70°$, $B = 95°$ has $C = 110°$, $D = 85°$. The triangle with vertices on a circle and one side a diameter has a right angle opposite it, so a triangle with sides $6, 8, 10$ has circumradius $5$.

### (c) Power of a point

$OP = 13$, $r = 5$: tangent length $\sqrt{169 - 25} = 12$. Chords crossing at $P$ split as $3 \cdot 8 = 4\cdot x$, $x = 6$. A secant from an outside point $P$ meets the circle at distances $4$ and $9$; the tangent from $P$ has length $\sqrt{36} = 6$.

How far can you see from a height $h$ above a sphere of radius $R$? The line of sight is tangent: $d = \sqrt{(R + h)^2 - R^2} = \sqrt{2Rh + h^2}$. From 1.7 m on Earth ($R = 6371$ km), $d \approx 4.65$ km; from 100 m, $35.7$ km.

### (d) Archimedes

| sides $n$ | $n\sin\frac\pi n$ (inscribed) | $n\tan\frac\pi n$ (circumscribed) |
|---|---|---|
| 6 | 3.000000 | 3.464102 |
| 12 | 3.105829 | 3.215390 |
| 24 | 3.132629 | 3.159660 |
| 48 | 3.139350 | 3.146086 |
| 96 | 3.141032 | 3.142715 |

## 5. Faded example

Prove that the angle between a tangent and a chord through the point of contact equals the inscribed angle on the other side of the chord (the *alternate segment theorem*).

1. Let the tangent at $A$ make angle $\theta$ with the chord $AB$. The radius $OA$ is $\perp$ to the tangent, so $\angle OAB = \underline{\quad}$.
2. $\triangle OAB$ is isosceles, so $\angle AOB = 180° - 2\angle OAB = \underline{\quad}$.
3. By the inscribed angle theorem, an inscribed angle $\angle APB$ on the far arc equals $\underline{\quad}$.

<details><summary>Check</summary>

1. $90° - \theta$.
2. $180° - 2(90° - \theta) = 2\theta$.
3. $\frac12\angle AOB = \theta$, the tangent–chord angle.
</details>

## 6. Quick checks

1. How many radians in $150°$? How many degrees in $\frac{5\pi}{12}$?
2. A sector has radius 6 and area $12\pi$. What's its angle?
3. Can a rectangle always be inscribed in a circle? A rhombus?
4. Two tangents from $P$ touch a circle at $S$ and $T$, with $\angle SPT = 50°$. What is $\angle SOT$?

<details><summary>Answers</summary>

1. $\frac{5\pi}6$; $75°$.
2. $\frac12\cdot36\cdot\theta = 12\pi$, $\theta = \frac{2\pi}3$ ($120°$).
3. A rectangle yes (opposite angles $90° + 90°$); a rhombus only if it's a square.
4. $130°$: quadrilateral $OSPT$ has right angles at $S$ and $T$.
</details>

## 7. Theory

**Theorem 1 (inscribed angle).** If $A, B, P$ lie on a circle with centre $O$, then $\angle APB = \frac12\angle AOB$, where $\angle AOB$ is the central angle on the arc $AB$ not containing $P$.

*Proof.* Case 1: $O$ lies on $PB$. Triangle $OPA$ is isosceles ($OP = OA$), so $\angle OAP = \angle OPA = x$, and the exterior angle at $O$ is $\angle AOB = 2x$ (angle sum). Case 2: $O$ inside $\angle APB$. Draw the diameter $PD$; it splits $\angle APB$ into $x + y$ and $\angle AOB$ into $\angle AOD + \angle DOB = 2x + 2y$ by Case 1 twice. Case 3: $O$ outside $\angle APB$. Again draw $PD$; now $\angle APB = \angle APD - \angle BPD$ (or the other way round), and $\angle AOB = \angle AOD - \angle BOD$, so the factor $2$ survives the subtraction. $\square$

**Corollary 2.**
1. Inscribed angles on the same arc are equal.
2. (Thales) An angle inscribed in a semicircle is a right angle.
3. Opposite angles of a cyclic quadrilateral add to $180°$.

*Proof.* (1) Each is half the same central angle. (2) The central angle is a straight angle, $180°$. (3) In cyclic $APBQ$, the angles at $P$ and $Q$ subtend the two arcs $AB$, whose central angles add to $360°$. $\square$

**Theorem 3 (converse).** If $P$ and $Q$ lie on the same side of line $AB$ and $\angle APB = \angle AQB$, then $A, B, P, Q$ lie on a circle. A convex quadrilateral whose opposite angles add to $180°$ is cyclic.

*Proof.* Let $\omega$ be the circle through $A, B, P$ (it exists: the perpendicular bisectors of $AB$ and $BP$ meet at its centre). Suppose $Q$ is not on $\omega$; say $Q$ is outside, and let ray $AQ$ meet $\omega$ at $Q'$ between $A$ and $Q$. Then $\angle AQ'B = \angle APB = \angle AQB$ by Corollary 2(1). But $\angle AQ'B$ is an exterior angle of $\triangle Q'QB$, so $\angle AQ'B > \angle AQB$, a contradiction. The case $Q$ inside is the same with the roles swapped. For the second statement apply the first with the angle at $Q$ replaced by its supplement on the far arc. $\square$

So "four points are concyclic" can be checked by angle chasing, which is the engine of most olympiad geometry.

**Theorem 4 (tangents).**
1. A line through a point $T$ of $\omega$ is tangent if and only if it is perpendicular to $OT$.
2. The two tangents from an outside point $P$ have equal lengths $PS = PT$, and $OP$ bisects $\angle SPT$.

*Proof.* (1) If $\ell \perp OT$ at $T$, any other point $X$ of $\ell$ has $OX^2 = OT^2 + TX^2 > r^2$ (Pythagoras), so $X$ is outside: $\ell$ meets $\omega$ only at $T$. If $\ell$ is not perpendicular, drop the perpendicular from $O$ to $\ell$ at $F \ne T$; the reflection of $T$ in $F$ is a second point of $\ell$ at distance $r$ from $O$, so $\ell$ is a secant. (2) Right triangles $OSP$ and $OTP$ share the hypotenuse $OP$ and have $OS = OT$; by Pythagoras $PS = PT$, and they're congruent (SSS). $\square$

**Theorem 5 (power of a point).** If a line through $P$ meets $\omega$ at $A$ and $B$, then $PA\cdot PB = |OP^2 - r^2|$. For a tangent from $P$ touching at $T$, $PT^2 = OP^2 - r^2$.

*Proof.* Let $M$ be the foot of the perpendicular from $O$ to the line; it is the midpoint of $AB$ (the triangle $OAB$ is isosceles). With signed distances along the line, $PA = PM - MA$ and $PB = PM + MA$ (for a suitable orientation), so $PA\cdot PB = |PM^2 - MA^2|$. By Pythagoras, $PM^2 = OP^2 - OM^2$ and $MA^2 = r^2 - OM^2$. Subtracting, $PM^2 - MA^2 = OP^2 - r^2$. The tangent case is Theorem 4 and Pythagoras in $\triangle OTP$. $\square$

In coordinates with $O$ at the origin: the points $P + tu$ ($|u| = 1$) on the circle solve $t^2 + 2(P\cdot u)t + |P|^2 - r^2 = 0$, and the product of the roots is $|P|^2 - r^2$ by Vieta. That is the whole theorem in one line, and it's how the tour's figure computes it.

**Theorem 6 ($\pi$ is well defined).** The ratio of circumference to diameter is the same for all circles.

*Proof sketch.* Define the circumference as the limit of the perimeters of inscribed regular $n$-gons as $n$ doubles (they increase, and are bounded above by any circumscribed polygon's perimeter, so the limit exists by completeness of $\mathbb R$; see <a href="/math/precalculus/number-systems/">number systems</a>). Scaling a circle by $k$ scales each inscribed polygon by $k$ (similar triangles), hence its perimeter, hence the limit. So circumference $\propto$ diameter. $\square$

**Theorem 7 (arc length and sector area).** An arc subtending $\theta$ radians at the centre of a circle of radius $r$ has length $r\theta$; the sector has area $\frac12r^2\theta$. The whole circle has circumference $2\pi r$ and area $\pi r^2$.

*Proof.* Arc length is proportional to the angle (equal angles give congruent arcs; add them up and take limits), and on the unit circle it is $\theta$ by definition; scaling by $r$ multiplies lengths by $r$. For area: the sector is squeezed between the polygonal regions made of $n$ thin isosceles triangles inscribed and circumscribed. The inscribed ones have total area $\frac12r^2\cdot n\sin\frac\theta n$ and the circumscribed ones (with sides tangent at the midpoints of the arcs) $\frac12r^2\cdot2n\tan\frac\theta{2n}$; both tend to $\frac12r^2\theta$ because $\frac{\sin x}x \to 1$ and $\frac{\tan x}x \to 1$ (proved from the same polygon inequalities: $\sin x < x < \tan x$ for $0 < x < \frac\pi2$). $\square$

**Theorem 8 (Archimedes' doubling).** Let $p_n = n\sin\frac\pi n$ and $P_n = n\tan\frac\pi n$ be the half-perimeters of the inscribed and circumscribed regular $n$-gons of the unit circle. Then
$$P_{2n} = \frac{2p_nP_n}{p_n + P_n}, \qquad p_{2n} = \sqrt{p_nP_{2n}},$$
and $p_n < \pi < P_n$ with $P_n - p_n \le \frac{\pi^3}{\sqrt3\,n^2}$ for $n \ge 6$.

*Proof.* With $x = \frac\pi{2n}$, $\frac1{P_{2n}} = \frac{\cos x}{2n\sin x}$ and $\frac12\left(\frac1{p_n} + \frac1{P_n}\right) = \frac{1 + \cos2x}{2n\sin2x} = \frac{2\cos^2x}{4n\sin x\cos x}$, which is the same. So $P_{2n}$ is the harmonic mean of $p_n$ and $P_n$. Then $p_nP_{2n} = n\sin2x\cdot2n\tan x = 4n^2\sin^2x = p_{2n}^2$, a geometric mean. The inequalities are $\sin y < y < \tan y$ with $y = \frac\pi n$. For the gap, $P_n - p_n = n\tan y\,(1 - \cos y)$. Since $\sin y \le y$ and $\cos y \ge \frac{\sqrt3}2$ for $y \le \frac\pi6$, $\tan y \le \frac{2y}{\sqrt3}$; and $1 - \cos y = 2\sin^2\frac y2 \le \frac{y^2}2$. So $P_n - p_n \le n\cdot\frac{2y}{\sqrt3}\cdot\frac{y^2}2 = \frac{ny^3}{\sqrt3} = \frac{\pi^3}{\sqrt3\,n^2}$. $\square$

Starting from the hexagons ($p_6 = 3$, $P_6 = 2\sqrt3$) four doublings reach $n = 96$: $3.14103 < \pi < 3.14271$. Archimedes bounded each square root by a fraction to get $3\frac{10}{71} < \pi < 3\frac17$.

### Going deeper

**Ptolemy's theorem.** In a cyclic quadrilateral $ABCD$, $AC\cdot BD = AB\cdot CD + AD\cdot BC$. Applied to a rectangle it is Pythagoras; applied to other quadrilaterals it gives the addition formulas for sine, which is how Ptolemy built his table of chords (the ancestor of the sine table) around 150 AD.

**Inversion.** The map sending $P$ to the point $P'$ on ray $OP$ with $OP\cdot OP' = r^2$ swaps the inside and outside of $\omega$ and turns circles through $O$ into lines. The power of a point is its basic invariant. Many hard circle problems become easy after inverting.

**$\pi$ is irrational and transcendental.** Lambert proved irrationality in 1761, Lindemann transcendence in 1882, which settled squaring the circle (see <Ref to="math/geometry/euclidean-geometry">Euclidean geometry</Ref>). Modern computations use series that converge far faster than Archimedes' polygons, whose error shrinks only by a factor of about 4 per doubling.

## 8. Pitfalls

- **Degrees in calculus formulas.** $s = r\theta$ and $A = \frac12r^2\theta$ need $\theta$ in radians. With $\theta = 60$ (degrees) you'd get an arc 60 times the radius.
- **Which arc?** An inscribed angle subtends the arc *not* containing its vertex. On the other arc you get the supplement.
- **Cyclic needs the vertices on a circle.** Opposite angles of an arbitrary quadrilateral don't add to $180°$; a rhombus that isn't a square is a counterexample.
- **Power of a point is unsigned in lengths.** $PA\cdot PB = |OP^2 - r^2|$; the sign of $OP^2 - r^2$ tells you inside or outside.
- **Sector versus segment.** The sector includes the triangle $OAB$; the segment between the chord and the arc doesn't: subtract $\frac12r^2\sin\theta$.

## 9. Simulation

[`sims/circles.py`](sims/circles.py) checks the rope gap, the arc, sector, chord and segment examples, the inscribed angle theorem for random points (including the reflex case), cyclic quadrilateral angles, the power of a point for random points and lines, the tangent lengths and horizon distances, Archimedes' table and his doubling recurrences, and the fractions $3\frac{10}{71}$ and $3\frac17$.

## 12. Connections

- **← <Ref to="math/geometry/euclidean-geometry">Euclidean geometry</Ref>:** isosceles triangles, the angle sum, similarity and Pythagoras do all the work.
- **→ <Ref to="math/geometry/trigonometry">trigonometry</Ref>:** the unit circle defines $\sin$ and $\cos$ for every angle, in radians.
- **→ <a href="/math/geometry/coordinate-geometry/">coordinate geometry</a>:** a circle is the equation $(x - a)^2 + (y - b)^2 = r^2$, and the power of a point is that expression evaluated at $P$.
- **→ <a href="/math/geometry/conic-sections/">conic sections</a>:** circles are the conics with eccentricity $0$.

## Further reading

- **Jacobs, *Geometry*, ch. 12–13.** Circle theorems at school level, proved.
- **Kiselev, *Planimetry*, ch. 2 and the section on the length of the circle.** Concise and rigorous, including the limit argument.
- **Euclid, *Elements*, Book III.** The original theorems: III.20, III.21, III.22, III.31, III.35–37.
- **Coxeter and Greitzer, *Geometry Revisited*, ch. 2.** Power of a point, radical axes, and beyond.

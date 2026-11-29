# Power of a point and radical axes

The tour measured the distance to the horizon with a tangent, defined the power of a point, found that points of equal power to two circles form a line, made three such lines meet, and met two families of circles crossing at right angles. This text proves everything with signed lengths, adds the converses that make the power of a point a concyclicity test, and works through the olympiad uses, ending with IMO 1985 Problem 5 and IMO 1995 Problem 1.

Notation: a circle $\omega$ has centre $O$ and radius $r$; $\operatorname{pow}(P, \omega) = OP^2 - r^2$. Lengths along a line are signed: for $X$, $Y$ on a line through $P$, $\vec{PX}\cdot\vec{PY}$ is positive when $X$, $Y$ are on the same side of $P$ and negative otherwise.

## 1. Hook: from lengths to a line

Many configurations contain products of lengths that are "obviously" equal once you see the right circle: two chords through a point, a secant and a tangent, the segments cut on a line by two circles. The power of a point makes these equalities a single fact. The second idea is better still: the difference of the powers to two circles is a *linear* function of the point, because the quadratic terms cancel. Linear functions vanish on lines, so a statement about two circles becomes a statement about a line, and three circles give three lines through one point.

That is the source of some of the cleanest olympiad solutions. To prove that three lines are concurrent, find three circles whose pairwise radical axes are those lines.

## 2. Intuition: power as a "squared distance" to a circle

For a point outside, the power is the squared tangent length, the natural squared distance from a point to a circle "along a tangent". On the circle it's zero; inside, it's negative, and $-\operatorname{pow}(P)$ is the square of half the shortest chord through $P$.

A circle of radius $0$ is a point, and the power to it is the squared distance. So the radical axis of two points is their perpendicular bisector, and the radical axis of a point and a circle is a line of points whose distance to the point equals their tangent length to the circle. Radical axes generalize perpendicular bisectors, and the radical centre generalizes the circumcentre.

## 3. Definition

**Power.** $\operatorname{pow}(P, \omega) = OP^2 - r^2$. With $\omega$ written as $f(x, y) = x^2 + y^2 + Dx + Ey + F = 0$, the power of $P = (x_0, y_0)$ is $f(x_0, y_0)$.

**Radical axis.** For non-concentric circles $\omega_1, \omega_2$, the set $\{X : \operatorname{pow}(X, \omega_1) = \operatorname{pow}(X, \omega_2)\}$.

**Radical centre.** The common point of the three radical axes of three circles with non-collinear centres.

**Orthogonal circles.** Two intersecting circles whose tangents at a common point are perpendicular.

**Coaxal family.** A set of circles any two of which have the same radical axis.

**Inverse points.** $U$ and $V$ are inverse in $\omega$ if they lie on a ray from $O$ with $OU\cdot OV = r^2$.

## 4. Worked examples

### (a) The horizon

From height $h$ above a ball of radius $R$, the power of the eye is $(R + h)^2 - R^2 = h(2R + h)$, so the horizon is $\sqrt{h(2R + h)} \approx \sqrt{2Rh}$ away. At $h = 0.1$ km and $R = 6371$ km, $\sqrt{0.1\cdot12742.1} \approx 35.7$ km; from the top of Everest ($h = 8.849$ km), about $336$ km.

### (b) A radical axis in coordinates

$\omega_1: x^2 + y^2 - 25 = 0$ and $\omega_2: x^2 + y^2 - 12x + 23 = 0$. Subtracting, $12x - 48 = 0$, so the radical axis is $x = 4$. It meets $\omega_1$ at $(4, \pm3)$, which are on $\omega_2$ too: the common chord. The point $(4, 5)$ has power $16$ to both, so its tangents to both circles have length $4$.

### (c) A radical centre

$\omega_1: x^2 + y^2 = 1$, $\omega_2: (x - 4)^2 + y^2 = 4$, $\omega_3: x^2 + (y - 4)^2 = 9$. The axes are $8x - 13 = 0$ (from $\omega_1 - \omega_2$) and $8y - 8 = 0$ (from $\omega_1 - \omega_3$), meeting at $Z = (\frac{13}8, 1)$, whose power to all three is $\frac{169}{64}$. The circle with centre $Z$ and radius $\frac{13}8$ is orthogonal to all three.

### (d) The orthocentre's equal products

In triangle $ABC$, the points $A$, $B$, $H_a$, $H_b$ lie on the circle with diameter $AB$, and $H$ is on chords $AH_a$ and $BH_b$ of it. So $\vec{HA}\cdot\vec{HH_a} = \vec{HB}\cdot\vec{HH_b}$, and similarly for $C$: the orthocentre has equal "power products" along all three altitudes. Consequently $H$ has the same power to every circle whose diameter is a cevian (exercise PR.7).

## 5. Faded example

Prove the converse of the power of a point: if lines $AB$ and $CD$ meet at $P$ and $\vec{PA}\cdot\vec{PB} = \vec{PC}\cdot\vec{PD}$ (all four points distinct from $P$, not all on one line), then $A, B, C, D$ are concyclic.

1. Let $\omega$ be the circle through $A$, $B$, $C$ (they're not collinear, because $C$ is not on line $AB$).
2. Line $PC$ meets $\omega$ at $C$ and a second point $D'$ (possibly $D' = C$ if tangent), and $\vec{PC}\cdot\vec{PD'} = \underline{\quad} = \vec{PA}\cdot\vec{PB}$.
3. So $\vec{PD'} = \vec{PD}$ as signed lengths on the same line, hence $\underline{\quad}$.

<details><summary>Check</summary>

2. $\operatorname{pow}(P, \omega)$.
3. $D' = D$, so $D$ is on $\omega$.
</details>

## 6. Quick checks

1. What is the power of the centre of a circle of radius $r$?
2. Two circles meet at $X$ and $Y$. Which line is their radical axis?
3. Three circles have collinear centres. What can their radical axes do?
4. A point has power $-9$ with respect to a circle. What is the shortest chord through it?

<details><summary>Answers</summary>

1. $-r^2$.
2. Line $XY$.
3. They're parallel (all perpendicular to the line of centres), or they coincide (a coaxal family).
4. $6$: the chord perpendicular to $OP$ has halves $\sqrt{9} = 3$.
</details>

## 7. Theory

**Theorem 1 (power of a point).** If a line through $P$ meets $\omega$ at $X$ and $Y$ (with $X = Y$ for a tangent), then $\vec{PX}\cdot\vec{PY} = \operatorname{pow}(P, \omega)$.

*Proof.* Write the line as $P + tu$ with $|u| = 1$. The intersections satisfy $|P - O + tu|^2 = r^2$, i.e. $t^2 + 2t\,u\cdot(P - O) + (OP^2 - r^2) = 0$. Its roots are the signed lengths $t_X$, $t_Y$, and by Vieta $t_Xt_Y = OP^2 - r^2$. A tangent is a double root. $\square$

**Theorem 2 (converse).** If lines $AB$ and $CD$ meet at $P$ and $\vec{PA}\cdot\vec{PB} = \vec{PC}\cdot\vec{PD}$ with $A, B, C, D$ not collinear, then $A, B, C, D$ are concyclic. Similarly, if $C$ is not on line $AB$ and $\vec{PA}\cdot\vec{PB} = PC^2$, then $PC$ is tangent to circle $ABC$.

*Proof.* The faded example. For the tangent version, line $PC$ meets circle $ABC$ at $C$ and $D'$ with $\vec{PC}\cdot\vec{PD'} = PC^2$, so $D' = C$: the line is tangent. $\square$

**Theorem 3 (radical axis).** For non-concentric circles, $\operatorname{pow}(X, \omega_1) - \operatorname{pow}(X, \omega_2) = 2X\cdot(O_2 - O_1) + |O_1|^2 - |O_2|^2 - r_1^2 + r_2^2$, so the radical axis is a line perpendicular to $O_1O_2$. It contains every common point of the circles, and the midpoint of every common tangent segment.

*Proof.* Expand $|X - O_i|^2 = |X|^2 - 2X\cdot O_i + |O_i|^2$; the $|X|^2$ terms cancel. The result is an affine function of $X$ with gradient $2(O_2 - O_1) \ne 0$, whose zero set is a line perpendicular to $O_1O_2$. A common point has power $0$ to both. If $T_1T_2$ is a common tangent segment with midpoint $M$, then $\operatorname{pow}(M, \omega_i) = MT_i^2$ and $MT_1 = MT_2$. $\square$

**Theorem 4 (radical centre).** The radical axes of three circles with non-collinear centres meet at one point. If the centres are collinear and the circles are distinct, the axes are parallel or all equal.

*Proof.* The axes $\ell_{12}$ and $\ell_{23}$ are perpendicular to the non-parallel lines $O_1O_2$ and $O_2O_3$, so they meet at a point $Z$. Then $\operatorname{pow}(Z, \omega_1) = \operatorname{pow}(Z, \omega_2) = \operatorname{pow}(Z, \omega_3)$, so $Z \in \ell_{13}$. If the centres are collinear, all three axes are perpendicular to the same line. $\square$

**Theorem 5 (orthogonality).** Intersecting circles are orthogonal iff $O_1O_2^2 = r_1^2 + r_2^2$, iff $\operatorname{pow}(O_1, \omega_2) = r_1^2$. A circle centred at $Z$ is orthogonal to $\omega$ iff its radius squared is $\operatorname{pow}(Z, \omega)$. Hence the circles orthogonal to two given circles are exactly the circles centred on their radical axis (outside both) with radius the tangent length.

*Proof.* At a common point $X$, the tangent to $\omega_1$ is perpendicular to $O_1X$. The circles are orthogonal iff the tangents are perpendicular, iff the radii $O_1X$ and $O_2X$ are perpendicular, iff (Pythagoras and its converse in triangle $O_1XO_2$) $O_1O_2^2 = r_1^2 + r_2^2$. Then $\operatorname{pow}(O_1, \omega_2) = O_1O_2^2 - r_2^2 = r_1^2$. The last claim: a circle centred at $Z$ with radius $\rho$ is orthogonal to both iff $\rho^2 = \operatorname{pow}(Z, \omega_1) = \operatorname{pow}(Z, \omega_2)$, i.e. $Z$ is on the radical axis with positive power. $\square$

**Theorem 6 (coaxal families).** Let $U = (-c, 0)$, $V = (c, 0)$. The circles through $U$ and $V$ have centres $(0, m)$ and radii $\sqrt{c^2 + m^2}$; they form a coaxal family whose radical axis is the line $UV$. For $k > 0$, $k \ne 1$, the Apollonian set $\{X : XU = k\,XV\}$ is a circle with centre $(h, 0)$, $h = c\,\frac{k^2 + 1}{k^2 - 1}$, and radius $\rho$ with $\rho^2 = h^2 - c^2$; these circles form a coaxal family whose radical axis is the perpendicular bisector $x = 0$ of $UV$. Each family's centres lie on the other family's radical axis, every circle of one family is orthogonal to every circle of the other, and $U$, $V$ are inverse points in every Apollonian circle.

*Proof.* A circle through $U$ and $V$ has its centre on their perpendicular bisector, at some $(0, m)$, with radius$^2$ $= c^2 + m^2$; any two of them meet at $U$ and $V$, so their radical axis is line $UV$. For the Apollonian set, $XU^2 = k^2XV^2$ reads $(x + c)^2 + y^2 = k^2\left((x - c)^2 + y^2\right)$, i.e. $(k^2 - 1)(x^2 + y^2) - 2c(k^2 + 1)x + (k^2 - 1)c^2 = 0$. Dividing by $k^2 - 1$ gives $x^2 + y^2 - 2hx + c^2 = 0$: centre $(h, 0)$, $\rho^2 = h^2 - c^2$. The power of $(x, y)$ to it is $x^2 + y^2 - 2hx + c^2$, and for two values of $h$ the powers differ by a multiple of $x$, so the radical axis is $x = 0$. Orthogonality: the squared distance between $(0, m)$ and $(h, 0)$ is $m^2 + h^2 = (c^2 + m^2) + (h^2 - c^2)$, the sum of the squared radii (Theorem 5). Inverse points: $U$ and $V$ are on the same side of $(h, 0)$, at distances $|h + c|$ and $|h - c|$, whose product is $h^2 - c^2 = \rho^2$. $\square$

### Going deeper

**The Gauss–Bodenmiller theorem.** For four lines in general position, the three circles whose diameters are the diagonals of the complete quadrilateral are coaxal, and the orthocentres of the four triangles all lie on their common radical axis. The proof is example (d): each orthocentre has equal power to all three circles.

**Pencils of circles.** In coordinates, the circles $f_1 + \lambda(f_1 - f_2) = 0$ for real $\lambda$ are exactly the circles coaxal with $f_1 = 0$ and $f_2 = 0$. There are three kinds: intersecting (all through two points), tangent (all touching at one point) and non-intersecting (the Apollonian kind, with two limiting point-circles $U$, $V$). Inversion centred at $U$ turns a non-intersecting family into concentric circles, which is why coaxal families are the natural setting for inversion.

**Power in barycentrics.** The power of a point is a quadratic function, and the difference of two such functions is linear: this is exactly what makes "radical axis" computations easy in barycentric and Cartesian coordinates alike.

## 8. Pitfalls

- **Signs.** The power is negative inside the circle. In $\vec{PX}\cdot\vec{PY}$ the lengths are signed; with unsigned lengths, "$PA\cdot PB = PC\cdot PD$" doesn't distinguish a point inside from one outside.
- **The converse needs the points not collinear,** and the lines must pass through $P$; equal products along two lines through *different* points prove nothing.
- **Concentric circles have no radical axis,** and three circles with collinear centres have no radical centre.
- **A radical centre inside the circles** has negative power, and then there's no orthogonal circle centred there.
- **Not every concurrence is a radical centre.** Before claiming a line is a radical axis, check that it is the locus of equal power (for example, that it passes through two points of equal power), not just that it looks perpendicular to the line of centres.

## 9. Simulation

[`sims/radical.py`](sims/radical.py) checks the power of a point along random lines, the converse, the radical axis as the difference of circle equations, the radical centre and the orthogonal circle through it, the two coaxal families and their orthogonality, the worked examples, and both IMO problems on random configurations.

## 12. Connections

- **← <Ref to="math/geometry/circles">circles</Ref>:** tangents, intersecting chords and the inscribed-angle theorem.
- **← <Ref to="math/geometry/coordinate-geometry">coordinate geometry</Ref>:** the circle equation; the power is its left-hand side.
- **← <Ref to="math/geometry/cyclic-quadrilaterals">cyclic quadrilaterals</Ref>:** the product criterion for concyclicity and the Miquel point.
- **→ <a href="/math/geometry/triangle-centres/">triangle centres</a>:** Euler's formula $OI^2 = R^2 - 2Rr$ is the power of $I$.

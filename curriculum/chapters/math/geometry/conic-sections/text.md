# Conic sections

The tour found where a dish's receiver goes, sliced a double cone at different tilts, drew ellipses and hyperbolas from two foci, saw parabolas reflect parallel rays into a focus, met the single focus–directrix definition and its polar form, and turned the axes to read off any equation of degree two. This text proves the two-focus equations, the focus–directrix property and polar form, the reflection properties, the classification of the general quadratic, and (with Dandelin's spheres) that slicing a cone really gives these curves.

Notation: foci $F_1 = (-c, 0)$, $F_2 = (c, 0)$ with $c \ge 0$; for a point $P = (x, y)$ the *focal distances* are $r_1 = PF_1$, $r_2 = PF_2$; $e$ is the eccentricity.

## 1. Hook: the oldest curves after the circle

Greek geometers studied the conics around 350–200 BC for their own sake, as slices of a cone. Eighteen centuries later Kepler found that Mars moves on one, and Newton explained why: an inverse-square force produces exactly these curves. Today they are also the shapes of reflectors, the paths of thrown objects, the level sets of a quadratic loss near its minimum, and the contours of a Gaussian distribution.

Three facts make them the right next step after lines and circles. Lines are the curves of degree one; conics are exactly the curves of degree two. Each conic has a description by distances (to foci and a directrix) that explains its optics and its orbits. And the way to understand a tilted conic, turning the axes until the cross term disappears, is the first appearance of eigenvectors.

## 2. Intuition: distances to special points

**The string construction.** An ellipse is what a pencil draws when held taut by a string pinned at two points. The total length $r_1 + r_2$ never changes. When the pins coincide it's a circle; as they move apart the ellipse gets flatter.

**Difference instead of sum.** If the foci are further apart than $2a$, no point has $r_1 + r_2 = 2a$, but plenty have $r_1 - r_2 = \pm2a$. Those form a hyperbola, one branch for each sign. Far from the foci, $r_1 - r_2$ is nearly the projection of $F_2 - F_1$ onto the direction of $P$, so the branches flatten into straight lines: the asymptotes.

**The in-between case.** Send one focus of an ellipse off to infinity while keeping the near end fixed, and the ellipse opens into a parabola. The far focus becomes a direction, which is why parallel rays focus at the near one.

**Eccentricity measures the departure from a circle.** $e = 0$ is a circle, $0 < e < 1$ an ellipse, $e = 1$ a parabola, $e > 1$ a hyperbola. For the cone in the tour, $e$ grows with the tilt of the cutting plane.

**Quadratic equations are conics with turned and shifted axes.** Completing the square removes the linear terms (a shift), and a rotation removes the $xy$ term. What remains is $\lambda_1X^2 + \lambda_2Y^2 = $ constant, and the signs of $\lambda_1, \lambda_2$ say which conic you have.

## 3. Definition

**Ellipse.** Given foci $F_1 \ne F_2$ with $F_1F_2 = 2c$ and a number $a > c$: the set of points with $r_1 + r_2 = 2a$. (If $F_1 = F_2$, it's the circle of radius $a$.) The *eccentricity* is $e = \frac ca \in [0, 1)$; $a$ is the *semi-major axis* and $b = \sqrt{a^2 - c^2}$ the *semi-minor axis*.

**Hyperbola.** Given foci with $F_1F_2 = 2c$ and $0 < a < c$: the set of points with $|r_1 - r_2| = 2a$. Here $e = \frac ca > 1$ and $b = \sqrt{c^2 - a^2}$.

**Parabola.** Given a point $F$ and a line $D$ not through it: the set of points with $PF = \operatorname{dist}(P, D)$. The distance from $F$ to the vertex (the point of the parabola nearest $D$) is the *focal length* $f$.

**Conic section.** The intersection of a double cone with a plane not through its apex. (Planes through the apex give the *degenerate* conics: a point, a line, or two crossing lines.)

**Quadratic curve.** The solution set of $Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0$ with $A, B, C$ not all zero. Its *discriminant* is $B^2 - 4AC$.

## 4. Worked examples

### (a) An ellipse from its foci

Foci $(\pm3, 0)$ and $r_1 + r_2 = 10$: $a = 5$, $c = 3$, $b = 4$, so $\frac{x^2}{25} + \frac{y^2}{16} = 1$ with $e = 0.6$. Its directrices are $x = \pm\frac ae = \pm\frac{25}3$, and its area is $\pi ab = 20\pi$.

### (b) Completing squares

$4x^2 + 9y^2 - 16x + 18y - 11 = 0$ becomes $4(x - 2)^2 - 16 + 9(y + 1)^2 - 9 - 11 = 0$, i.e. $\frac{(x - 2)^2}9 + \frac{(y + 1)^2}4 = 1$: an ellipse with centre $(2, -1)$, $a = 3$, $b = 2$, $c = \sqrt5$, foci $(2 \pm \sqrt5, -1)$, $e = \frac{\sqrt5}3 \approx 0.745$.

### (c) A hyperbola

Vertices $(\pm3, 0)$ and foci $(\pm5, 0)$: $a = 3$, $c = 5$, $b = 4$, so $\frac{x^2}9 - \frac{y^2}{16} = 1$ with asymptotes $y = \pm\frac43x$ and $e = \frac53$. The point $(5, \frac{16}3)$ is on it, with $r_2 = \frac{16}3$ (straight up from $F_2$) and $r_1 = \sqrt{100 + \frac{256}9} = \frac{34}3$, difference $6 = 2a$.

### (d) The dish

A parabolic dish of width $w$ and depth $d$ has rim at $(\frac w2, d)$ on $y = \frac{x^2}{4f}$, so $f = \frac{w^2}{16d}$. For $w = 1.2$ m and $d = 0.2$ m, $f = \frac{1.44}{3.2} = 0.45$ m.

### (e) Turning the axes

$5x^2 - 6xy + 5y^2 = 8$. The matrix $\begin{pmatrix}5 & -3\\ -3 & 5\end{pmatrix}$ has eigenvalue $8$ along $(1, -1)$ and $2$ along $(1, 1)$. In coordinates $X, Y$ along the unit vectors $\frac1{\sqrt2}(1, -1)$ and $\frac1{\sqrt2}(1, 1)$ the equation is $8X^2 + 2Y^2 = 8$, i.e. $X^2 + \frac{Y^2}4 = 1$: an ellipse with semi-axes $1$ and $2$, the long one along $y = x$. Check: $(\sqrt2, \sqrt2)$ is at distance $2$ along $y = x$, and $5\cdot2 - 6\cdot2 + 5\cdot2 = 8$.

### (f) Earth's orbit

With $a = 1$ AU and $e = 0.0167$: perihelion $a(1 - e) = 0.9833$ AU, aphelion $a(1 + e) = 1.0167$ AU, and $b = a\sqrt{1 - e^2} = 0.99986$ AU. The orbit's width and length differ by about 1 part in 7000; the Sun sits $0.0167$ AU from the centre.

## 5. Faded example

Find the conic with focus at the origin, directrix $x = 4$ and $e = \frac12$.

1. For $P = (x, y)$ left of the directrix, $PF = e\cdot\operatorname{dist}(P, D)$ reads $\sqrt{x^2 + y^2} = \underline{\quad}$.
2. Squaring and collecting: $\frac34x^2 + \underline{\quad}\,x + y^2 = 4$.
3. Completing the square in $x$: $\frac34\left(x + \frac43\right)^2 + y^2 = \underline{\quad}$, an ellipse with centre $(-\frac43, 0)$ and $a = \underline{\quad}$.

<details><summary>Check</summary>

1. $\frac12(4 - x)$.
2. $x^2 + y^2 = \frac14(16 - 8x + x^2)$, so $\frac34x^2 + 2x + y^2 = 4$.
3. $\frac34(x + \frac43)^2 = \frac34x^2 + 2x + \frac43$, so the right side is $4 + \frac43 = \frac{16}3$. Then $\frac{(x + 4/3)^2}{64/9} + \frac{y^2}{16/3} = 1$: $a = \frac83$, $b = \frac4{\sqrt3}$, and $c = ae = \frac43$, so the focus at the origin is indeed $c$ from the centre.
</details>

## 6. Quick checks

1. An ellipse has $a = 13$, $b = 5$. How far apart are its foci?
2. Which has the bigger eccentricity: $\frac{x^2}4 - y^2 = 1$ or $x^2 - \frac{y^2}4 = 1$?
3. What is the focus of $y = 2x^2$?
4. Without rotating, what kind of curve is $3x^2 - 2xy + 3y^2 + x = 7$?

<details><summary>Answers</summary>

1. $c = \sqrt{169 - 25} = 12$, so $24$.
2. $e^2 = 1 + \frac{b^2}{a^2}$: $1 + \frac14$ versus $1 + 4$. The second, $e = \sqrt5$ (its branches open wider).
3. $x^2 = \frac12y$, so $4f = \frac12$: $(0, \frac18)$.
4. $B^2 - 4AC = 4 - 36 < 0$: an ellipse (it isn't empty: on the $x$-axis, $3x^2 + x = 7$ has real roots).
</details>

## 7. Theory

**Theorem 1 (the two-focus equations).** Let $a > 0$, $c \ge 0$, $c \ne a$, and $b^2 = |a^2 - c^2|$. For an ellipse ($c < a$), $r_1 + r_2 = 2a$ iff $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$; for a hyperbola ($c > a$), $|r_1 - r_2| = 2a$ iff $\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1$. On these curves the focal distances are $r_1 = |a + ex|$ and $r_2 = |a - ex|$ with $e = \frac ca$.

*Proof.* Two identities do all the work. First, $r_1^2 - r_2^2 = (x + c)^2 - (x - c)^2 = 4cx$. Second, on either curve $y^2 = (a^2 - c^2)\left(1 - \frac{x^2}{a^2}\right) = a^2 - c^2 - x^2 + e^2x^2$ (for the hyperbola, $-b^2 = a^2 - c^2$). Then, using $2cx = 2aex$,
$$r_1^2 = (x + c)^2 + y^2 = x^2 + 2cx + c^2 + a^2 - c^2 - x^2 + e^2x^2 = a^2 + 2aex + e^2x^2 = (a + ex)^2,$$
and likewise $r_2^2 = (a - ex)^2$. So on the curve, $r_1 = |a + ex|$ and $r_2 = |a - ex|$.

Ellipse, $\Leftarrow$: $|x| \le a$ and $e < 1$ give $|ex| < a$, so $r_1 + r_2 = (a + ex) + (a - ex) = 2a$. Hyperbola, $\Leftarrow$: $|x| \ge a$ and $e > 1$ give $|ex| > a$, so $r_1, r_2$ are $|ex| \pm a$ in some order and $|r_1 - r_2| = 2a$.

$\Rightarrow$, both cases: suppose $r_1 + r_2 = 2a$ (or $r_1 - r_2 = \pm2a$). Dividing $r_1^2 - r_2^2 = 4cx$ by it gives $r_1 - r_2 = 2ex$ (or $r_1 + r_2 = \pm2ex$). Adding, $r_1 = a + ex$ (or $\pm(a + ex)$), so $(x + c)^2 + y^2 = (a + ex)^2$, i.e. $x^2 + 2cx + c^2 + y^2 = a^2 + 2cx + e^2x^2$, i.e. $x^2(1 - e^2) + y^2 = a^2 - c^2$. Dividing by $a^2 - c^2 = a^2(1 - e^2)$ gives $\frac{x^2}{a^2} + \frac{y^2}{a^2 - c^2} = 1$, which is the ellipse when $c < a$ and the hyperbola when $c > a$ (then $a^2 - c^2 = -b^2$). $\square$

**Theorem 2 (focus and directrix).** Let $F$ be a point, $D$ a line at distance $d > 0$ from $F$, and $e > 0$. The set $\{P : PF = e\cdot\operatorname{dist}(P, D)\}$ is a parabola if $e = 1$, an ellipse with $c = ae$ and focus $F$ if $e < 1$, and a hyperbola with focus $F$ if $e > 1$. With $F$ at the origin and $D$ the line $x = d$, its points with $x < d$ are exactly $r = \frac\ell{1 + e\cos\theta}$ with $\ell = ed$.

*Proof.* For $x < d$ the condition is $r = e(d - r\cos\theta)$, i.e. $r(1 + e\cos\theta) = ed$: the polar form. In Cartesian terms, $x^2 + y^2 = (\ell - ex)^2$, i.e. $(1 - e^2)x^2 + 2e\ell x + y^2 = \ell^2$ (points with $x > d$ satisfy the same squared equation; for $e > 1$ they form the other branch). If $e = 1$: $y^2 = \ell^2 - 2\ell x$, a parabola with focal length $\frac\ell2 = \frac d2$, so the vertex is halfway between focus and directrix, as it must be. If $e \ne 1$, complete the square:
$$(1 - e^2)\left(x + \frac{e\ell}{1 - e^2}\right)^2 + y^2 = \ell^2 + \frac{e^2\ell^2}{1 - e^2} = \frac{\ell^2}{1 - e^2}.$$
Set $a = \frac\ell{|1 - e^2|}$. For $e < 1$ this is $\frac{(x - x_0)^2}{a^2} + \frac{y^2}{a^2(1 - e^2)} = 1$ with centre $x_0 = -\frac{e\ell}{1 - e^2} = -ae$: an ellipse whose focus is at distance $c = ae$ from the centre, which is $F$. For $e > 1$ it is $\frac{(x - x_0)^2}{a^2} - \frac{y^2}{a^2(e^2 - 1)} = 1$ with $x_0 = ae$, again with a focus at $F$. $\square$

So every ellipse and hyperbola (Theorem 1) has a directrix for each focus, at distance $\frac ae$ from the centre: from the proof of Theorem 1, $r_2 = a - ex = e\left(\frac ae - x\right)$, $e$ times the distance to the line $x = \frac ae$. And $\ell = a(1 - e^2) = \frac{b^2}a$, the half-width of the ellipse measured through a focus.

**Theorem 3 (reflection).** (i) The tangent to an ellipse at $P$ makes equal angles with $PF_1$ and $PF_2$, so a ray from $F_1$ reflects to $F_2$. (ii) The tangent to a hyperbola at $P$ bisects the angle $F_1PF_2$. (iii) The tangent to a parabola at $P$ makes equal angles with $PF$ and with the line through $P$ parallel to the axis, so rays parallel to the axis reflect through $F$.

*Proof.* (i) Points inside the ellipse have $r_1 + r_2 < 2a$ and points outside have $r_1 + r_2 > 2a$. (If $Q$ is outside, the segment $F_1Q$ crosses the ellipse at some $R$, and $QF_1 + QF_2 = RF_1 + RQ + QF_2 \ge RF_1 + RF_2 = 2a$ by the triangle inequality, with equality only if $Q$ lies on the segment $RF_2$, which is inside the ellipse by convexity; the inside case is similar.) The ellipse is convex, so its tangent at $P$ has every other point outside: among points of the tangent line, $P$ minimises $QF_1 + QF_2$. By Heron's reflection argument (the river puzzle in <a href="/math/geometry/coordinate-geometry/">coordinate geometry</a>), the minimiser of $QF_1 + QF_2$ over a line, with $F_1, F_2$ on the same side, is where $QF_1$ and $QF_2$ make equal angles with the line. (ii) Take $P$ on the right branch, so $r_1 - r_2 = 2a$, and let $\ell$ be the bisector of $\angle F_1PF_2$. Reflecting in $\ell$ swaps the rays $PF_1$ and $PF_2$, so it sends $F_2$ to the point $F_2'$ on segment $PF_1$ with $PF_2' = r_2$, and $F_1F_2' = r_1 - r_2 = 2a$. For any other $Q$ on $\ell$, $QF_2 = QF_2'$ and $Q$ is not on the line $PF_1$, so the strict triangle inequality gives $|QF_1 - QF_2| = |QF_1 - QF_2'| < F_1F_2' = 2a$. So $\ell$ lies in the region between the branches and touches the branch only at $P$; as the region inside a branch is convex, a line through $P$ that never enters it is the tangent. (iii) Let $D'$ be the foot of $P$ on the directrix. Since $PF = PD'$, the triangle $FPD'$ is isosceles and the bisector of $\angle FPD'$ is the perpendicular bisector of $FD'$. Every other point $Q$ of that line has $QF = QD' > \operatorname{dist}(Q, D)$, so $Q$ is outside the parabola: the line meets the parabola only at $P$ and is the tangent there. It bisects $\angle FPD'$, and $PD'$ is parallel to the axis. $\square$

**Theorem 4 (the general quadratic).** Let $M = \begin{pmatrix}A & B/2\\ B/2 & C\end{pmatrix} \ne 0$. Rotating the axes by $\theta$ with $\tan2\theta = \frac B{A - C}$ (or $\theta = 45°$ if $A = C$) turns $Ax^2 + Bxy + Cy^2$ into $\lambda_1X^2 + \lambda_2Y^2$, where $\lambda_1, \lambda_2$ are the eigenvalues of $M$ and $\lambda_1\lambda_2 = \det M = -\frac14(B^2 - 4AC)$. Hence the curve $Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0$ is, if not degenerate, an ellipse when $B^2 - 4AC < 0$, a parabola when $B^2 - 4AC = 0$, and a hyperbola when $B^2 - 4AC > 0$.

*Proof.* With $x = X\cos\theta - Y\sin\theta$, $y = X\sin\theta + Y\cos\theta$, the coefficient of $XY$ becomes $B' = B\cos2\theta - (A - C)\sin2\theta$, which vanishes for the stated $\theta$. In matrix form the substitution is $\mathbf x = R\mathbf X$ with $R$ a rotation, and the quadratic part becomes $\mathbf X^\top R^\top MR\,\mathbf X$; as $R^\top = R^{-1}$, $R^\top MR$ is diagonal with the eigenvalues of $M$ on the diagonal, and $\det(R^\top MR) = \det M$. Now complete the square in $X$ and $Y$. If $\lambda_1\lambda_2 > 0$, we get $\lambda_1(X - X_0)^2 + \lambda_2(Y - Y_0)^2 = K$: an ellipse when $K$ has the sign of the $\lambda$s, a point when $K = 0$, nothing otherwise. If $\lambda_1\lambda_2 < 0$: a hyperbola when $K \ne 0$, two crossing lines when $K = 0$. If $\lambda_2 = 0 \ne \lambda_1$: $\lambda_1(X - X_0)^2 + E'Y + F' = 0$, a parabola if $E' \ne 0$ and otherwise two parallel lines, one line, or nothing. $\square$

**Theorem 5 (Dandelin spheres).** A plane that cuts only one nappe of a right circular cone, and not through the apex, meets it in an ellipse.

*Proof.* Two spheres fit inside the cone, touching it along circles $K_1$, $K_2$ and touching the plane at points $F_1$, $F_2$, one on each side of the plane. For a point $P$ of the section, the line from $P$ through the apex (a generator) meets $K_1$ at $Q_1$ and $K_2$ at $Q_2$. Two tangent segments from one point to a sphere have equal lengths, so $PF_1 = PQ_1$ and $PF_2 = PQ_2$. Hence $PF_1 + PF_2 = PQ_1 + PQ_2 = Q_1Q_2$, the distance between the parallel circles $K_1$ and $K_2$ along a generator, which is the same for every $P$. By the definition the section is an ellipse with foci $F_1$, $F_2$. $\square$

The same spheres give the parabola and hyperbola cases, and the plane of each circle $K_i$ meets the cutting plane in the directrix belonging to $F_i$, which is how the cone explains Theorem 2.

### Going deeper

**Projective geometry.** In the projective plane, with points at infinity added, all non-degenerate conics are the same: a parabola is an ellipse tangent to the line at infinity, a hyperbola one that crosses it at the two asymptote directions. Pascal's theorem (the three intersection points of opposite sides of a hexagon inscribed in a conic are collinear) is a projective statement that needs no distinction between the types.

**Quadrics in $n$ dimensions.** $\mathbf x^\top M\mathbf x = 1$ with $M$ symmetric positive definite is an ellipsoid whose semi-axes are $\lambda_i^{-1/2}$ along the eigenvectors. The level sets of the Gaussian density $\propto e^{-\frac12(\mathbf x - \mu)^\top\Sigma^{-1}(\mathbf x - \mu)}$ are such ellipsoids (Mahalanobis distance), and near a minimum every smooth loss looks like a quadratic whose Hessian sets the ellipse; gradient descent zigzags when $\frac{\lambda_{\max}}{\lambda_{\min}}$ is large.

**Orbits.** For a body under gravity $\frac{GMm}{r^2}$, energy and angular momentum $h$ are conserved, and $u = \frac1r$ satisfies $u'' + u = \frac{GM}{h^2}$, whose solution is $u = \frac{GM}{h^2}(1 + e\cos\theta)$: Theorem 2's polar form with $\ell = \frac{h^2}{GM}$. The eccentricity is set by the energy: negative energy gives $e < 1$.

## 8. Pitfalls

- **Which axis is major?** In $\frac{x^2}{p} + \frac{y^2}{q} = 1$ the larger denominator is $a^2$, so for $\frac{x^2}9 + \frac{y^2}{25} = 1$ the foci are on the $y$-axis at $(0, \pm4)$.
- **$c^2 = a^2 - b^2$ for ellipses, $c^2 = a^2 + b^2$ for hyperbolas.** Mixing them up puts the foci inside the hyperbola's box.
- **The focal length of $y = ax^2$ is $\frac1{4a}$, not $a$.**
- **The discriminant ignores degenerate cases.** $x^2 + y^2 + 1 = 0$ has $B^2 - 4AC < 0$ but no points; $x^2 - y^2 = 0$ has $B^2 - 4AC > 0$ and is two lines.
- **Asymptotes aren't part of the hyperbola**, and the hyperbola doesn't cross them; the vertical gap shrinks like $\frac{ab}{2x}$ but never reaches $0$.
- **A parabola isn't half a hyperbola or a stretched ellipse.** Its arms get steeper without bound but never approach a line.

## 9. Simulation

[`sims/conics.py`](sims/conics.py) checks the worked examples and quick checks, samples points on random ellipses and hyperbolas to confirm $r_1 \pm r_2 = 2a$ and $r_{1,2} = |a \pm ex|$, checks the focus–directrix ratio and the polar form, the reflection properties (equal angles at random points), the rotation that removes the $xy$ term against `numpy.linalg.eigh`, the cone slice (points on the cone and the plane have $e = \sqrt2\sin\varphi$), Dandelin's constant $PQ_1 + PQ_2$, and Kepler's second law by integrating an orbit numerically.

## 12. Connections

- **← <Ref to="math/geometry/coordinate-geometry">coordinate geometry</Ref>:** distances, completing the square, and Heron's reflection trick.
- **→ <Ref to="physics/mechanics/orbits">orbits</Ref>:** inverse-square forces produce conics with the attracting body at a focus.
- **→ <Ref to="math/linalg/positive-definite-matrices">positive definite matrices</Ref>:** the ellipse $\mathbf x^\top M\mathbf x = 1$ and its eigenvector axes, in any dimension.
- **→ <a href="/math/calculus/derivatives/">derivatives</a>:** tangent lines to conics without the geometric arguments used here.

## Further reading

- **Stewart, Redlin and Watson, *Precalculus*, the chapter on conic sections.** Standard forms, shifted and rotated conics, polar equations, with practice.
- **Hilbert and Cohn-Vossen, *Geometry and the Imagination*, ch. 1.** Dandelin spheres and the geometry of conics, with wonderful pictures.
- **Kleppner and Kolenkow, *An Introduction to Mechanics*, the chapter on central forces.** Orbits as conics from Newton's laws.
- **Strang, *Introduction to Linear Algebra*, the section on positive definite matrices.** Ellipses as quadratic forms and their principal axes.

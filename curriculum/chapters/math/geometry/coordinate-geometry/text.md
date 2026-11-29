# Coordinate geometry: lines and circles as equations

The tour found the shortest route via a river by reflecting a point, measured distances and midpoints, read slopes and equations off draggable lines, met the perpendicular-slope rule and the point-to-line distance, fitted a circle through three points, and proved two theorems by calculation. This text proves the distance and section formulas, that a line is exactly the solution set of a linear equation, the slope criteria for parallel and perpendicular lines, the point-to-line distance formula, when a quadratic equation is a circle and that three non-collinear points determine one, and the coordinate proofs, including the shoelace formula.

Notation: points $P = (x_1, y_1)$, $Q = (x_2, y_2)$; $\Delta x = x_2 - x_1$, $\Delta y = y_2 - y_1$. We add and scale points coordinate-wise: $P + Q = (x_1 + x_2, y_1 + y_2)$, $tP = (tx_1, ty_1)$.

## 1. Hook: algebra meets geometry

Before Descartes, geometry and algebra were separate subjects: one about figures, the other about solving equations. Coordinates merged them. A curve became an equation, an intersection became a system of equations, and a geometric question became a computation that anyone could carry out without a flash of insight.

The payoff is enormous. Calculus needed coordinates to talk about slopes of curves. Linear algebra is coordinate geometry in $n$ dimensions. And machine learning treats every data point as a point in a coordinate space, so a linear classifier is literally a line (or hyperplane) $ax + by + c = 0$, and its confidence is the distance formula from this chapter.

## 2. Intuition: two numbers per point

**Distance is Pythagoras.** The segment $PQ$ is the hypotenuse of a right triangle with horizontal leg $|\Delta x|$ and vertical leg $|\Delta y|$.

**Slope is well defined.** Any two pairs of points on the same line give similar slope triangles, so $\frac{\Delta y}{\Delta x}$ doesn't depend on which two points you take. A line is the set of points whose slope from a fixed point is $m$.

**Perpendicular means turning by $90°$.** Turning a direction $(u, v)$ by a right angle gives $(-v, u)$. Slope $\frac vu$ becomes $-\frac uv$: the negative reciprocal.

**A circle is a distance condition.** "Distance $r$ from the centre" squared is $(x - p)^2 + (y - q)^2 = r^2$, a single quadratic equation.

**Choose coordinates to make the algebra easy.** Put a vertex at the origin, a side along an axis, use symmetry. The theorem doesn't care where the axes are.

## 3. Definition

**Cartesian coordinates.** Two perpendicular number lines (axes) meeting at the origin $O$, with the same unit. Each point $P$ corresponds to the pair $(x, y)$ of its signed distances from the $y$-axis and the $x$-axis.

**Slope.** For a non-vertical line through distinct points $P$, $Q$: $m = \frac{\Delta y}{\Delta x}$.

**Equation of a set.** A curve *has equation* $f(x, y) = 0$ if its points are exactly the solutions.

**Collinear.** Three points are collinear if one line contains all three.

**Normal vector.** For the line $ax + by + c = 0$, the vector $(a, b)$.

## 4. Worked examples

### (a) Distance, midpoint, section

$|(1, 2)(4, 6)| = \sqrt{9 + 16} = 5$; midpoint $(2.5, 4)$. The point dividing $(1, 2)$–$(6, 12)$ in the ratio $2 : 3$ is $\frac{3(1, 2) + 2(6, 12)}5 = (3, 6)$. The triangle $(0, 0), (4, 0), (1, 3)$ has sides $4$, $\sqrt{10}$, $\sqrt{18}$; since $10 + 18 \ne 16$ and $10 + 16 \ne 18$ and $16 + 18 \ne 10$, no angle is right.

### (b) Lines

Through $(1, 2)$ and $(3, 8)$: $m = 3$, $y = 3x - 1$. Through $(2, 5)$ perpendicular to $y = \frac23x - 1$: $y = -\frac32x + 8$. The lines $2x + 3y = 12$ and $x - y = 1$ meet at $(3, 2)$ (solve the system). The intercept form $\frac xa + \frac yb = 1$ crosses the axes at $(a, 0)$ and $(0, b)$.

### (c) Distances to lines

$(1, -3)$ to $3x - 4y + 5 = 0$: $4$. Between the parallel lines $3x - 4y + 5 = 0$ and $3x - 4y - 10 = 0$: $\frac{|5 - (-10)|}5 = 3$. The river problem: the reflection of $(x, y)$ in the $x$-axis is $(x, -y)$; in the line $y = x$ it is $(y, x)$.

### (d) Circles

$x^2 + y^2 - 6x + 4y - 12 = 0 \iff (x - 3)^2 + (y + 2)^2 = 25$. The circle through $(-3, 0), (1, 3), (3, -2)$ (the tour's starting position): subtracting the conditions pairwise gives the linear system $8x + 6y = 1$, $12x - 4y = 4$ for the centre, so the centre is $\left(\frac7{26}, -\frac5{26}\right)$ and $r^2 = \frac{3625}{338}$, $r = 3.27$. The line $y = x + 1$ meets $x^2 + y^2 = 25$ where $x^2 + (x + 1)^2 = 25$, i.e. $x = 3$ or $x = -4$: the points $(3, 4)$ and $(-4, -3)$.

### (e) Areas

Shoelace for $(0, 0), (4, 0), (5, 3), (2, 5), (-1, 2)$: the products $x_iy_{i+1} - x_{i+1}y_i$ are $0, 12, 19, 9, 0$, total $40$, area $20$.

## 5. Faded example

Prove that the diagonals of a rhombus are perpendicular.

1. Put the rhombus at $O = (0, 0)$, $A = (a, 0)$, $C = (u, v)$ and $B = A + C = (a + u, v)$, with all sides equal: $u^2 + v^2 = \underline{\quad}$.
2. The diagonals are $OB$ with direction $(a + u, v)$ and $AC$ with direction $\underline{\quad}$.
3. Their dot product is $(a + u)(u - a) + v^2 = \underline{\quad}$, which is $0$.

<details><summary>Check</summary>

1. $a^2$ ($|OC| = |OA|$).
2. $C - A = (u - a, v)$.
3. $u^2 - a^2 + v^2 = 0$ by step 1. Directions with zero dot product are perpendicular (Theorem 4), so the diagonals are perpendicular.
</details>

## 6. Quick checks

1. What is the slope of $4x - 2y + 7 = 0$?
2. Find the midpoint of $(-3, 8)$ and $(5, -2)$.
3. Is $(2, 2)$ inside, on or outside $x^2 + y^2 - 4x - 2y = 4$?
4. Which line through the origin is perpendicular to $y = -\frac14x$?

<details><summary>Answers</summary>

1. $2$.
2. $(1, 3)$.
3. $4 + 4 - 8 - 4 = -4 < 4$, so inside. (In the form $(x - 2)^2 + (y - 1)^2 = 9$, $(2, 2)$ is at distance $1 < 3$.)
4. $y = 4x$.
</details>

## 7. Theory

**Theorem 1 (distance and section).** $|PQ| = \sqrt{\Delta x^2 + \Delta y^2}$. For $t \in [0, 1]$ the point $(1 - t)P + tQ$ lies on segment $PQ$ at distance $t|PQ|$ from $P$; with $t = \frac m{m + n}$ it divides $PQ$ in the ratio $m : n$.

*Proof.* If $\Delta x, \Delta y \ne 0$, the point $(x_2, y_1)$ makes a right angle with $P$ and $Q$, with legs $|\Delta x|$, $|\Delta y|$; apply Pythagoras. (If one is $0$ the segment is along a grid line.) For the section point $X = P + t(Q - P)$: $|PX| = \sqrt{t^2\Delta x^2 + t^2\Delta y^2} = t|PQ|$ and $|XQ| = (1 - t)|PQ|$, which add to $|PQ|$, so $X$ is on the segment (equality in the triangle inequality). $\square$

**Theorem 2 (lines are linear equations).** Every line is the solution set of an equation $ax + by + c = 0$ with $(a, b) \ne (0, 0)$, and every such equation's solution set is a line. A non-vertical line has a slope $m$, the same for every pair of its points, and equation $y = mx + c$.

*Proof.* A vertical line is $x = k$. For a non-vertical line, take $P \ne Q$ on it and any third point $X$ of it. The slope triangles for $PQ$ and $PX$ have equal angles (corresponding angles between the line and horizontals, which are parallel), so they are similar and $\frac{y - y_1}{x - x_1} = \frac{\Delta y}{\Delta x} = m$. So every point satisfies $y - y_1 = m(x - x_1)$. Conversely, a point satisfying it, with the right slope from $P$, lies on the unique line through $P$ at that angle. Finally, $ax + by + c = 0$ with $b \ne 0$ is $y = -\frac abx - \frac cb$, and with $b = 0$ is the vertical line $x = -\frac ca$. $\square$

**Theorem 3 (collinearity).** $P$, $Q$, $R$ are collinear if and only if $(x_2 - x_1)(y_3 - y_1) - (x_3 - x_1)(y_2 - y_1) = 0$.

*Proof.* The expression is twice the signed area of $\triangle PQR$ (the shoelace formula, Theorem 8, for three points), which is zero exactly when the triangle is flat. Without area: if $x_2 \ne x_1$ it says $R$ satisfies the equation of line $PQ$; the vertical case is similar. $\square$

**Theorem 4 (parallel and perpendicular).** Non-vertical lines with slopes $m_1, m_2$ are parallel (or equal) iff $m_1 = m_2$, and perpendicular iff $m_1m_2 = -1$. In general form, $a_1x + b_1y + c_1 = 0$ and $a_2x + b_2y + c_2 = 0$ are perpendicular iff $a_1a_2 + b_1b_2 = 0$.

*Proof.* Two lines are parallel iff they make the same angle with the $x$-axis (corresponding angles), iff they have the same slope $\tan\theta$. For perpendicularity, translate both through the origin; they have directions $(1, m_1)$ and $(1, m_2)$. By the converse of Pythagoras, the triangle with vertices $O$, $(1, m_1)$, $(1, m_2)$ has a right angle at $O$ iff $(1 + m_1^2) + (1 + m_2^2) = (m_1 - m_2)^2$, iff $2 + 2m_1m_2 = 0$. The general form: the line's direction is $(-b, a)$, and the same computation gives $a_1a_2 + b_1b_2 = 0$. $\square$

The quantity $a_1a_2 + b_1b_2$ is the <Ref to="math/linalg/vectors-and-dot-product">dot product</Ref> of the normals. "Perpendicular iff the dot product is zero" is the definition of orthogonality in every inner-product space.

**Theorem 5 (distance from a point to a line).** The distance from $X_0 = (x_0, y_0)$ to the line $\ell : ax + by + c = 0$ is $\frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}$, attained at the foot $F = X_0 - \frac{ax_0 + by_0 + c}{a^2 + b^2}(a, b)$.

*Proof.* $F$ lies on $\ell$: $a(x_0 - ka) + b(y_0 - kb) + c = (ax_0 + by_0 + c) - k(a^2 + b^2) = 0$ with $k = \frac{ax_0 + by_0 + c}{a^2 + b^2}$. And $X_0 - F = k(a, b)$ is along the normal, so perpendicular to $\ell$ (Theorem 4). For any other $Y \in \ell$, the triangle $X_0FY$ has a right angle at $F$, so $|X_0Y| > |X_0F|$. Finally $|X_0F| = |k|\sqrt{a^2 + b^2}$. $\square$

The sign of $ax_0 + by_0 + c$ tells which side of $\ell$ the point is on. A linear classifier predicts with that sign; the *margin* of a point is its distance from the boundary.

**Theorem 6 (circles).** The circle with centre $(p, q)$ and radius $r > 0$ has equation $(x - p)^2 + (y - q)^2 = r^2$. An equation $x^2 + y^2 + Dx + Ey + F = 0$ describes a circle iff $\frac{D^2 + E^2}4 - F > 0$, with centre $\left(-\frac D2, -\frac E2\right)$ and $r^2 = \frac{D^2 + E^2}4 - F$; if the quantity is $0$ it's a single point, and if negative, no points.

*Proof.* The first statement is Theorem 1. Completing the square: $x^2 + Dx = \left(x + \frac D2\right)^2 - \frac{D^2}4$, likewise for $y$, so the equation is $\left(x + \frac D2\right)^2 + \left(y + \frac E2\right)^2 = \frac{D^2 + E^2}4 - F$. A sum of squares equals a positive, zero or negative number on a circle, a point, or nothing. $\square$

**Theorem 7 (three points determine a circle).** Through three non-collinear points passes exactly one circle; through three collinear points, none.

*Proof.* A circle $x^2 + y^2 + Dx + Ey + F = 0$ passes through $(x_i, y_i)$ iff $x_iD + y_iE + F = -(x_i^2 + y_i^2)$. Three such linear equations in $D, E, F$ have determinant $\det\begin{pmatrix}x_1 & y_1 & 1\\ x_2 & y_2 & 1\\ x_3 & y_3 & 1\end{pmatrix}$, which is twice the signed area of the triangle (Theorem 3). It's nonzero iff the points aren't collinear, and then there's exactly one solution. It's a genuine circle because it contains three distinct points (Theorem 6 rules out the point and empty cases). Geometrically, the centre is the common point of the perpendicular bisectors. $\square$

**Theorem 8 (coordinate proofs).**
1. (Varignon) The midpoints of the sides of any quadrilateral form a parallelogram.
2. (Centroid) The medians of a triangle meet at $G = \frac{A + B + C}3$, which divides each median in the ratio $2 : 1$.
3. (Shoelace) A simple polygon with vertices $(x_1, y_1), \ldots, (x_n, y_n)$ in order has area $\frac12\left|\sum_{i=1}^n(x_iy_{i+1} - x_{i+1}y_i)\right|$ (indices mod $n$).

*Proof.* (1) With midpoints $M_i = \frac{V_i + V_{i+1}}2$, $M_1 - M_0 = \frac{V_2 - V_0}2 = M_2 - M_3$, so opposite sides of $M_0M_1M_2M_3$ are equal and parallel. (2) The point $\frac23$ of the way from $A$ to the midpoint $\frac{B + C}2$ is $\frac13A + \frac23\cdot\frac{B + C}2 = \frac{A + B + C}3$ (Theorem 1), and this expression is symmetric, so it's on all three medians. (3) For a triangle with a vertex at the origin, $O, P, Q$, the area is $\frac12|x_1y_2 - x_2y_1|$: it's $\frac12|OP||OQ|\sin\theta$, and $|OP||OQ|\sin\theta = |x_1y_2 - x_2y_1|$ by the addition formula for $\sin(\theta_Q - \theta_P)$ (see <a href="/math/geometry/trigonometry/">trigonometry</a>). With signs, $\frac12(x_1y_2 - x_2y_1)$ is positive when $O \to P \to Q$ turns anticlockwise. Fan the polygon from the origin into the triangles $OV_iV_{i+1}$: the signed areas of the parts outside the polygon cancel, leaving its area. $\square$

### Going deeper

**Vectors.** Writing points as vectors makes most of this chapter one-line algebra: the line through $P$ in direction $d$ is $\{P + td\}$, perpendicularity is $u\cdot v = 0$, the distance formula is $|Q - P|$, the projection of $X_0$ onto a line gives the foot in Theorem 5. In $n$ dimensions, "line" generalises to "hyperplane" $a\cdot x + c = 0$, and Theorem 5 becomes $\frac{|a\cdot x_0 + c|}{|a|}$, the margin of a support vector machine.

**Other coordinate systems.** Polar coordinates $(r, \theta)$ with $x = r\cos\theta$, $y = r\sin\theta$ make circles centred at the origin into $r = $ constant, and the conic sections into $r = \frac\ell{1 + e\cos\theta}$. Homogeneous coordinates $(x : y : z)$ add points at infinity where parallel lines meet, and underlie projective geometry and every 3D graphics pipeline.

**The determinant as signed area.** The shoelace term $x_1y_2 - x_2y_1 = \det\begin{pmatrix}x_1 & x_2\\ y_1 & y_2\end{pmatrix}$ is the signed area of the parallelogram on $P$ and $Q$. That is the geometric meaning of the <a href="/math/linalg/determinants/">determinant</a>.

## 8. Pitfalls

- **Slope of a vertical line.** It's undefined, not $0$ and not $\infty$; use $x = k$ or the general form.
- **$m_1m_2 = -1$ fails for axis-parallel lines.** A horizontal and a vertical line are perpendicular, but slope $0$ times "undefined" isn't $-1$. The general-form test $a_1a_2 + b_1b_2 = 0$ always works.
- **Forgetting to normalise.** In the distance formula, divide by $\sqrt{a^2 + b^2}$; $|ax_0 + by_0 + c|$ alone changes if you multiply the equation by 2.
- **Not every $x^2 + y^2 + \cdots$ is a circle.** $x^2 + y^2 + 2x + 5 = 0$ is $(x + 1)^2 + y^2 = -4$: no points.
- **Unequal axis scales.** On a plot with different scales on the axes, perpendicular lines don't look perpendicular and circles look like ellipses.

## 9. Simulation

[`sims/coords.py`](sims/coords.py) checks the river walk (and that $(5.5, 0)$ beats every other crossing point on a fine grid), the distance, midpoint and section examples, the line equations and intersection, the perpendicular-slope rule and the point-to-line distance against a brute-force minimum, the circle through three points (exactly, with fractions) and the completing-the-square examples, the line–circle intersection, Varignon and the centroid for random shapes, and the shoelace formula against triangulation.

## 12. Connections

- **← <Ref to="math/geometry/euclidean-geometry">Euclidean geometry</Ref>:** Pythagoras is the distance formula; similar triangles make slope well defined.
- **← <Ref to="math/precalculus/algebra-and-equations">algebra</Ref>:** intersections are simultaneous equations; circles need completing the square.
- **→ <Ref to="math/linalg/vectors-and-dot-product">vectors and the dot product</Ref>:** perpendicular slopes become a zero dot product; lines become hyperplanes.
- **→ <a href="/math/geometry/conic-sections/">conic sections</a>:** the general equation of degree two.
- **→ <a href="/math/linalg/determinants/">determinants</a>:** the shoelace term is a $2 \times 2$ determinant, a signed area.

## Further reading

- **Stewart, Redlin and Watson, *Precalculus*, ch. 1.** Coordinates, lines and circles with plenty of drill.
- **Gelfand, Glagoleva and Shnol, *Functions and Graphs*.** Linear functions and their graphs, thoughtfully.
- **Jacobs, *Geometry*, ch. 15.** Classical theorems proved with coordinates.

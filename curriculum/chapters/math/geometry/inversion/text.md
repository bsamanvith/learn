# Inversion in a circle

The tour solved Pappus's chain of circles in one move, defined inversion, derived the distance formula, found the images of lines and circles, showed that inversion keeps angles and fixes orthogonal circles, and used it to prove Ptolemy's inequality and Steiner's porism. This text proves each statement carefully, explains how to choose the centre and radius of an inversion, and works through the classical applications.

Notation: $\omega$ is the circle of inversion with centre $O$ and radius $r$, and $P^*$ is the inverse of $P$. For a circle $\gamma$, $\operatorname{pow}(O, \gamma)$ is the power of $O$. Angles between curves are angles between their tangent lines.

## 1. Hook: straightening circles

Many olympiad problems are about circles touching circles. Such configurations are hard to see and harder to compute. Inversion centred at a well-chosen point sends every circle through that point to a straight line while keeping every tangency a tangency. Two circles tangent at the centre become parallel lines; a chain of circles tangent to both becomes a row of equal circles between them. What was a curved puzzle becomes a picture you could draw with a ruler.

Inversion is also the first transformation of the plane beyond the similarities. It doesn't preserve distances, lines or centres of circles, but it preserves the set of "circles and lines" and every angle between them. That makes it the basic example of a Möbius transformation and of a conformal map, both of which return in complex analysis.

## 2. Intuition: reflection in a circle

Reflection in a line $\ell$ is characterized by two facts: points of $\ell$ stay fixed, and every circle orthogonal to $\ell$ (centred on it) is mapped to itself. Inversion is the same thing with a circle in place of a line: points of $\omega$ stay fixed, and every circle orthogonal to $\omega$ is mapped to itself. A point near $\omega$ moves to a point on the other side at about the same distance; a point near $O$ is sent far away; and $O$ itself is sent to "the point at infinity", which is where all lines meet. With that point added, lines are just circles through infinity, and "circles through $O$ become lines" says only that circles through $O$ become circles through $O^* = \infty$.

## 3. Definition

**Inversion.** For $P \ne O$, $P^*$ is the point of ray $OP$ with $OP\cdot OP^* = r^2$. In coordinates centred at $O$, $P^* = \frac{r^2}{|P|^2}P$; in the complex plane, $p^* = \frac{r^2}{\bar p}$.

**Inverse points.** $P$ and $P^*$ are inverse with respect to $\omega$.

**Orthogonal circles.** Two circles meeting at right angles; for radii $r_1$, $r_2$ and centre distance $d$, iff $d^2 = r_1^2 + r_2^2$.

**Angle between curves.** At a common point, the angle between the tangent lines (between $0°$ and $90°$ when unoriented).

## 4. Worked examples

### (a) Points

In the circle of radius $2$ at the origin, $(1, 1) \mapsto (2, 2)$, $(4, 0) \mapsto (1, 0)$ and $(0, -\frac12) \mapsto (0, -8)$.

### (b) A line

Under inversion in the unit circle, the line $x = 1$ (distance $h = 1$ from $O$) becomes the circle through $O$ with diameter $\frac{r^2}h = 1$ along the $x$-axis: centre $(\frac12, 0)$, radius $\frac12$. Check with a point: $(1, 1) \mapsto (\frac12, \frac12)$, at distance $\frac12$ from $(\frac12, 0)$.

### (c) A circle

The circle with centre $(3, 0)$ and radius $1$ has $\operatorname{pow}(O) = 9 - 1 = 8$, so under inversion in the unit circle its image is the circle scaled from $O$ by $\frac18$: centre $(\frac38, 0)$, radius $\frac18$. Its points $(2, 0)$ and $(4, 0)$ go to $(\frac12, 0)$ and $(\frac14, 0)$, the ends of that diameter. The old centre goes to $(\frac13, 0)$, which is not the new centre.

### (d) Pappus's chain

Let the big circles have diameters $AB = 1$ and $AC = c$ along the $x$-axis, with $A$ at the origin. Invert in the unit circle at $A$: they become the lines $x = 1$ and $x = \frac1c$, a strip of width $w = \frac1c - 1$, and the chain becomes circles of radius $\frac w2$ centred at $(x_0, nw)$, $x_0 = \frac{1 + 1/c}2$. Inverting back with the power $x_0^2 + n^2w^2 - \frac{w^2}4 = \frac{c + n^2(1 - c)^2}{c^2}$ gives the $n$-th circle's diameter
$$d_n = \frac{c(1 - c)}{c + n^2(1 - c)^2},$$
and its centre's height is $nw$ divided by that power, which is $n\,d_n$. For $n = 0$ this is the circle on $CB$, of diameter $1 - c$.

## 5. Faded example

Prove that the image of a circle $\gamma$ through $O$ is a line perpendicular to the line joining $O$ to the centre of $\gamma$.

1. Let $OF$ be the diameter of $\gamma$ through $O$, and $X$ any other point of $\gamma$. By Thales, $\angle OXF = \underline{\quad}$.
2. Since $OX\cdot OX^* = OF\cdot OF^* = r^2$, triangles $OXF$ and $OF^*X^*$ are $\underline{\quad}$, so $\angle OF^*X^* = \angle OXF$.
3. So $X^*$ lies on the line through $F^*$ perpendicular to $\underline{\quad}$, which is fixed: the image is that line.

<details><summary>Check</summary>

1. $90°$.
2. Similar (common angle at $O$ and $\frac{OX}{OF} = \frac{OF^*}{OX^*}$).
3. $OF$.
</details>

## 6. Quick checks

1. Where do the points inside $\omega$ go?
2. Is the image of a circle's centre the centre of the image?
3. Two circles cross at $O$ at an angle of $40°$. What are their images?
4. Which lines are mapped to themselves?

<details><summary>Answers</summary>

1. Outside $\omega$ (and $O$ goes to infinity).
2. Not in general; it is when the circle is centred at $O$.
3. Two lines crossing at $40°$ (at the image of their second common point).
4. The lines through $O$ (each as a set; only their points on $\omega$ stay fixed).
</details>

## 7. Theory

**Theorem 1 (basic properties).** Inversion is a bijection of the plane minus $O$ onto itself, with $(P^*)^* = P$; it fixes exactly the points of $\omega$ and swaps the inside (minus $O$) with the outside.

*Proof.* $P \mapsto \frac{r^2}{|P|^2}P$ in coordinates at $O$; applying it twice multiplies by $\frac{r^2}{|P|^2}\cdot\frac{r^2}{|P^*|^2} = 1$. $|P^*| = \frac{r^2}{|P|}$ equals $|P|$ iff $|P| = r$, and is less than $r$ iff $|P| > r$. $\square$

**Theorem 2 (distance formula).** $P^*Q^* = \frac{r^2\,PQ}{OP\cdot OQ}$.

*Proof.* If $O, P, Q$ are collinear this is a computation with signed distances along the line: $\left|\frac{r^2}{p} - \frac{r^2}{q}\right| = \frac{r^2|q - p|}{|p||q|}$. Otherwise $OP\cdot OP^* = OQ\cdot OQ^*$ gives $\frac{OP}{OQ} = \frac{OQ^*}{OP^*}$, and with the common angle at $O$, triangles $OPQ$ and $OQ^*P^*$ are similar (SAS). So $\frac{P^*Q^*}{PQ} = \frac{OQ^*}{OP} = \frac{r^2}{OP\cdot OQ}$. $\square$

**Theorem 3 (images).** (a) A line through $O$ (minus $O$) maps to itself. (b) A line not through $O$ maps to a circle through $O$ (minus $O$), and conversely. (c) A circle not through $O$ maps to a circle not through $O$: namely its image under the homothety at $O$ with ratio $\frac{r^2}{\operatorname{pow}(O, \gamma)}$.

*Proof.* (a) Inversion preserves rays from $O$. (b) Let $F$ be the foot of the perpendicular from $O$ to the line $\ell$. For $X$ on $\ell$, $X \ne F$, triangles $OFX$ and $OX^*F^*$ are similar as in Theorem 2, so $\angle OX^*F^* = \angle OFX = 90°$ and $X^*$ lies on the circle with diameter $OF^*$. Conversely every point $Y \ne O$ of that circle is $X^*$ for $X = Y^*$, by the same argument run backwards (the faded example); and inversion is an involution. (c) Let $p = \operatorname{pow}(O, \gamma) \ne 0$. For $X$ on $\gamma$, line $OX$ meets $\gamma$ again at $Y$ (with $Y = X$ for a tangent), and $\vec{OX}\cdot\vec{OY} = p$ with signed lengths. Then $\vec{OX^*} = \frac{r^2}{\vec{OX}} = \frac{r^2}p\vec{OY}$. As $X$ runs over $\gamma$, so does $Y$, so $\gamma^*$ is the image of $\gamma$ under the homothety at $O$ with ratio $\frac{r^2}p$. $\square$

In (b) the circle has diameter $\frac{r^2}h$, where $h$ is the distance from $O$ to $\ell$, and its tangent at $O$ is parallel to $\ell$. In (c) the centre of $\gamma^*$ is $O + \frac{r^2}p(K - O)$, where $K$ is the centre of $\gamma$, and its radius is $\frac{r^2}{|p|}$ times that of $\gamma$.

**Theorem 4 (angles).** If two curves meet at $P \ne O$ at an angle $\theta$, their images meet at $P^*$ at the angle $\theta$, with the opposite orientation. In particular, tangent curves have tangent images.

*Proof.* It's enough to treat lines, since a smooth curve and its tangent line at $P$ have images tangent at $P^*$ (inversion is a smooth map with nonzero derivative away from $O$). Let $\ell$ be a line through $P$ not through $O$. By Theorem 3(b) its image is a circle $\gamma$ through $O$ and $P^*$, whose tangent at $O$ is parallel to $\ell$. The chord $OP^*$ of $\gamma$ makes equal angles with the tangents at its two ends, with opposite orientations (the circle is symmetric in the perpendicular bisector of the chord). So the angle from line $OP$ to $\ell$ equals minus the angle from line $OP^*$ (the same line) to the tangent of $\gamma$ at $P^*$. For two lines $\ell_1$, $\ell_2$ through $P$ the angles from $OP$ are both negated, so the angle between them is negated: its size is preserved. A line through $O$ is its own image and the formula still holds. $\square$

**Theorem 5 (fixed circles).** For a circle $\gamma \ne \omega$ not through $O$, the following are equivalent: (i) $\gamma^* = \gamma$; (ii) $\gamma$ is orthogonal to $\omega$; (iii) $\gamma$ passes through some pair of inverse points $P \ne P^*$.

*Proof.* By Theorem 3(c), $\gamma^*$ is the image of $\gamma$ under the homothety at $O$ with ratio $k = \frac{r^2}{\operatorname{pow}(O, \gamma)}$, which sends the centre $K$ of $\gamma$ to $O + k(K - O)$. If $\gamma^* = \gamma$, the centre is fixed, so $k = 1$ or $K = O$. If $K = O$, then $\gamma$ has radius $\rho \ne r$ and $\gamma^*$ is the circle about $O$ of radius $\frac{r^2}\rho \ne \rho$, so this case doesn't occur. Hence (i) $\iff$ $k = 1$ $\iff$ $\operatorname{pow}(O, \gamma) = r^2$. Next, (ii) $\iff$ $OK^2 = r^2 + \rho^2$ $\iff$ $\operatorname{pow}(O, \gamma) = OK^2 - \rho^2 = r^2$. (iii) $\Rightarrow$ (ii): line $OP$ meets $\gamma$ at $P$ and $P^*$, on the same side of $O$, so $\operatorname{pow}(O, \gamma) = OP\cdot OP^* = r^2$. (i) $\Rightarrow$ (iii): $\gamma \ne \omega$ has a point $P$ off $\omega$, and $P^* \in \gamma^* = \gamma$. $\square$

**Theorem 6 (Ptolemy's inequality).** For any four points, $AC\cdot BD \le AB\cdot CD + AD\cdot BC$, with equality iff $A, B, C, D$ lie in this order on a circle or line.

*Proof.* Invert in the unit circle at $A$. By Theorem 2, $B^*C^* = \frac{BC}{AB\cdot AC}$, $C^*D^* = \frac{CD}{AC\cdot AD}$, $B^*D^* = \frac{BD}{AB\cdot AD}$. The triangle inequality $B^*D^* \le B^*C^* + C^*D^*$, multiplied by $AB\cdot AC\cdot AD$, is the claim. Equality holds iff $C^*$ is on segment $B^*D^*$, iff $B^*, C^*, D^*$ are on a line in this order; by Theorem 3 that line is the image of a circle through $A$ (or a line through $A$) containing $B$, $C$, $D$, and the order of $B^*, C^*, D^*$ along the line is the order of $B, C, D$ on the arc not containing $A$. $\square$

**Theorem 7 (concentric reduction).** Two circles, one strictly inside the other, can be mapped by an inversion to two concentric circles.

*Proof.* The circles have a radical axis (they're not concentric, or we're done), and their coaxal family is of the non-intersecting kind, with two limiting points $U$, $V$ that are inverse in both circles (the radical axes chapter, Theorem 6). Invert in any circle centred at $U$. Every circle through $U$ and $V$ is orthogonal to both given circles (Theorem 5) and becomes a line through $V^*$; by Theorem 4 those lines are orthogonal to both images. A circle orthogonal to every line through $V^*$ is centred at $V^*$, so both images are centred at $V^*$. $\square$

**Theorem 8 (Steiner's porism).** Let $\alpha$ lie inside $\beta$. If some chain of $n$ circles, each tangent to $\alpha$ and $\beta$ and to its two neighbours, closes up (the $n$-th touches the first), then every chain built the same way from any starting circle closes up after $n$ steps.

*Proof.* By Theorem 7 and Theorem 4, invert so that $\alpha$, $\beta$ become concentric circles of radii $a < b$, and chains become chains. Between concentric circles every circle tangent to both has radius $\frac{b - a}2$ and centre at distance $\frac{a + b}2$ from the common centre, and consecutive tangent ones subtend the angle $2\arcsin\frac{b - a}{b + a}$ there. So the chain closes iff $n$ times this angle is a multiple of $360°$, a condition that doesn't depend on the starting circle; rotating a closed chain gives all the others. Inverting back gives the theorem. $\square$

### Going deeper

**Choosing the inversion.** The art is in choosing the centre: a point where many circles meet (they all become lines), a point of tangency (two circles become parallel lines), or a vertex $A$ of a triangle with radius $\sqrt{AB\cdot AC}$, composed with the reflection in the bisector of angle $A$. This "$\sqrt{bc}$ inversion" swaps $B$ and $C$ and swaps line $BC$ with the circumcircle (exercise IV.10), so it trades statements about the circumcircle for statements about a side. Choose the radius to make a key circle fixed (orthogonal to $\omega$) or a key length nice.

**Feuerbach's theorem by inversion.** Let the incircle and the $A$-excircle touch $BC$ at $X$ and $Y$, and invert in the circle with diameter $XY$, centred at the midpoint $M_a$ of $BC$ ($M_a$ is also the midpoint of $XY$, exercise TC.3). This circle is orthogonal to both the incircle and the excircle, which are therefore fixed. The nine-point circle passes through $M_a$, so it becomes a line, and a computation identifies that line as the reflection of $BC$ in the bisector of angle $A$, which is a common tangent of the incircle and excircle. Tangency is preserved, so the nine-point circle touches both.

**Möbius transformations.** In the complex plane, inversion in the unit circle is $z \mapsto \frac1{\bar z}$. Composing an even number of inversions gives the maps $z \mapsto \frac{az + b}{cz + d}$, which form the group of orientation-preserving transformations of the Riemann sphere preserving "circles". Inversion in a sphere does the same in space, and stereographic projection is the restriction of a spatial inversion to a sphere.

**Steiner's formula.** For circles of radii $R > r$ with centres $d$ apart, a Steiner chain of $n$ circles closes iff $(R - r)^2 - 4Rr\tan^2\frac\pi n = d^2$. For $d = 0$ this is $\frac{R - r}{R + r} = \sin\frac\pi n$ (exercise IV.9).

## 8. Pitfalls

- **Centres don't map to centres.** The image of a circle's centre is generally not the centre of the image circle (example (c)).
- **$O$ has no image.** Statements about all points need "except $O$", and the image of a line through $O$ is the line minus $O$.
- **Orientation reverses.** Inversion preserves the size of angles but reverses their sense, like a reflection; directed-angle arguments must flip signs.
- **Distances change nonlinearly.** Only the distance formula relates lengths; ratios are preserved only in special combinations (cross-ratios of absolute values).
- **Choose the radius last.** Any radius gives the same picture up to a homothety at $O$; pick it to make the computation clean or a circle fixed.

## 9. Simulation

[`sims/inversion.py`](sims/inversion.py) checks the involution and the distance formula, the images of random lines and circles (sampling points and testing that the images lie on the predicted line or circle), the preservation of angles between random circles, the fixed orthogonal circles, Ptolemy's inequality, the concentric reduction, Steiner chains and Steiner's formula, and Pappus's chain.

## 12. Connections

- **← <Ref to="math/geometry/circles">circles</Ref>:** tangents, Thales and inscribed angles.
- **← <Ref to="math/geometry/power-of-a-point-and-radical-axes">power of a point and radical axes</Ref>:** the power of $O$ sets the scale of an image, and inverse points come from the Apollonian circles.
- **← <Ref to="math/geometry/cyclic-quadrilaterals">cyclic quadrilaterals</Ref>:** concyclic points become collinear points, which is how inversion proves Ptolemy.
- **→ <a href="/math/geometry/projective-techniques/">projective techniques</a>:** the polar of a point is the line through its inverse perpendicular to $OP$.
- **→ <a href="/math/geometry/triangle-centres/">triangle centres</a>:** Feuerbach's theorem, proved by inversion above.

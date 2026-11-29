# Projective techniques: cross-ratio, polars and Pascal

The tour proved the butterfly theorem with a cross-ratio, showed that cross-ratios survive projection, introduced harmonic ranges, poles and polars, and stated Desargues' and Pascal's theorems. This text proves everything with signed lengths, adds Brocard's theorem and the degenerate forms of Pascal, and shows how olympiad solutions use these tools.

Notation: lengths along a line are signed, and for collinear points $\frac{CA}{CB}$ means $\frac{A - C}{B - C}$ measured along the line. A *pencil* is a family of lines through one point $V$. $\omega$ is a circle with centre $O$ and radius $r$, and $P^*$ the inverse of $P$ in $\omega$.

## 1. Hook: what survives a projection

Projective geometry is the geometry of drawing in perspective. A central projection from a point $V$ maps one line to another (or one plane to another) by sending $X$ to where line $VX$ meets the target. It keeps lines straight and incidences intact, but distorts lengths, ratios, angles and parallelism. The question "what survives?" has a beautiful answer: the cross-ratio of four collinear points, and everything built from it.

For olympiad geometry this matters because many problems are secretly projective. A statement about collinearity, concurrency or tangency that never mentions a length can be moved by a projection (or by a polar map) to a simpler configuration, or proved by tracking cross-ratios that are invariant. The workhorse is the harmonic range, which shows up in angle bisectors, complete quadrilaterals, poles and polars, and the incircle.

## 2. Intuition: ratios of ratios

Projection doesn't preserve $\frac{CA}{CB}$, because the two segments are foreshortened differently. But the distortion at $C$ is shared by $\frac{CA}{CB}$ and $\frac{DA}{DB}$ in a way that cancels in their quotient. The clean way to see it: by the area formula, $\frac{CA}{CB}$ equals $\frac{VA\sin\angle CVA}{VB\sin\angle CVB}$, and in the cross-ratio the lengths $VA$, $VB$ cancel. What remains depends only on the four lines through $V$.

Harmonic ranges are cross-ratio $-1$. Swapping $C$ and $D$ inverts a cross-ratio, and $-1$ is the only value (apart from the degenerate $1$) equal to its own inverse; so harmonic is the one symmetric configuration of a pair of points with respect to another pair.

## 3. Definition

**Cross-ratio.** For distinct collinear $A, B, C, D$, $(A, B; C, D) = \frac{CA}{CB}\Big/\frac{DA}{DB}$. If one point is at infinity, the corresponding ratio is $1$ (e.g. $(A, B; C, \infty) = \frac{CA}{CB}$).

**Cross-ratio of a pencil.** For four lines $a, b, c, d$ through $V$, the cross-ratio of their intersections with any line not through $V$ (well defined by Theorem 1).

**Harmonic range.** Four collinear points with $(A, B; C, D) = -1$; $D$ is the harmonic conjugate of $C$ with respect to $A, B$.

**Polar.** For $P \ne O$, the line through $P^*$ perpendicular to $OP$; with $O$ the origin, $\{X : X\cdot P = r^2\}$. $P$ is the *pole* of that line.

**Perspective triangles.** $ABC$ and $A'B'C'$ are perspective from a point if $AA'$, $BB'$, $CC'$ concur, and from a line if $AB \cap A'B'$, $BC \cap B'C'$, $CA \cap C'A'$ are collinear.

## 4. Worked examples

### (a) Numbers

For $A, B, C, D = 0, 1, 3, 4$: $\frac{CA}{CB} = \frac{-3}{-2} = \frac32$, $\frac{DA}{DB} = \frac{-4}{-3} = \frac43$, cross-ratio $\frac98$. The harmonic conjugate of $3$ with respect to $0, 1$ is $\frac35$: $\frac{DA}{DB} = \frac{-3/5}{2/5} = -\frac32$.

### (b) Angle bisectors

Let $P$ see $A = (0, 0)$ and $B = (9, 0)$ with $PA : PB = 1 : 2$. The internal bisector meets $AB$ at $C = (3, 0)$ and the external at $D = (-9, 0)$, and $(A, B; C, D) = \frac{-3}{6}\Big/\frac{9}{18} = -1$.

### (c) A polar

The polar of $(2, 1)$ with respect to the unit circle is $2x + y = 1$. It meets the circle where $x^2 + (1 - 2x)^2 = 1$, i.e. at $(0, 1)$ and $(\frac45, -\frac35)$, the points of contact of the tangents from $(2, 1)$: the radius to $(0, 1)$ is perpendicular to the horizontal tangent $y = 1$.

### (d) The butterfly

The tour's argument: with $M = 0$, $P = -1$, $Q = 1$ on the chord, $(P, Q; X, M) = \frac{1 + x}{1 - x}$ and $(P, Q; M, Y) = \frac{1 - y}{1 + y}$; these are equal by Theorem 2, so $x = -y$.

## 5. Faded example

Prove the converse in Theorem 3(a): if $(A, B; C, D) = -1$ and $PC \perp PD$ for a point $P$ off the line, then $PC$ and $PD$ are the bisectors of the angles between $PA$ and $PB$.

1. Measure directions of lines through $P$ as angles mod $180°$: $PA$ at $a$, $PB$ at $b$, $PC$ at $c$, $PD$ at $c + 90°$. By the formula in the proof of Theorem 1, $(A, B; C, D) = \frac{\sin(a - c)}{\sin(b - c)}\Big/\frac{\sin(a - c - 90°)}{\sin(b - c - 90°)} = \underline{\quad}$.
2. Setting this equal to $-1$ gives $\tan(a - c) = \underline{\quad}$, so $a - c \equiv \underline{\quad} \pmod{180°}$.
3. Hence $c \equiv \frac{a + b}2 \pmod{90°}$, so $PC$ and $PD$ are the two $\underline{\quad}$.

<details><summary>Check</summary>

1. $\frac{\tan(a - c)}{\tan(b - c)}$, since $\sin(x - 90°) = -\cos x$ and the two minus signs cancel.
2. $\tan(c - b)$; $c - b$.
3. Angle bisectors: the directions $\frac{a + b}2$ and $\frac{a + b}2 + 90°$ are exactly the lines making equal angles with $PA$ and $PB$.
</details>

## 6. Quick checks

1. What is $(A, B; C, D)$ if $C = D$? If $C$ is the midpoint of $AB$, what is its harmonic conjugate?
2. How does the cross-ratio change if $A$ and $B$ are swapped?
3. Where is the polar of a point inside the circle?
4. What does Pascal's theorem say for a regular hexagon?

<details><summary>Answers</summary>

1. $1$; the point at infinity of line $AB$.
2. It is inverted: $(B, A; C, D) = \frac1{(A, B; C, D)}$.
3. Outside the circle (it doesn't meet the circle), perpendicular to $OP$, on the same side of $O$ as $P$, at distance $\frac{r^2}{OP} > r$ from $O$.
4. Opposite sides are parallel, so the three points are at infinity, on the line at infinity.
</details>

## 7. Theory

**Theorem 1 (invariance of the cross-ratio).** If lines $VA$, $VB$, $VC$, $VD$ meet another line at $A'$, $B'$, $C'$, $D'$, then $(A, B; C, D) = (A', B'; C', D')$.

*Proof.* With signed areas, $\frac{CA}{CB} = \frac{[VCA]}{[VCB]}$, since the triangles share the apex $V$ and their bases lie on one line. Writing $[VXY] = \frac12VX\cdot VY\sin\angle XVY$ with signed angles, $\frac{CA}{CB} = \frac{VA\sin\angle CVA}{VB\sin\angle CVB}$ and $\frac{DA}{DB} = \frac{VA\sin\angle DVA}{VB\sin\angle DVB}$. Dividing, $(A, B; C, D) = \frac{\sin\angle CVA}{\sin\angle CVB}\Big/\frac{\sin\angle DVA}{\sin\angle DVB}$, which depends only on the four lines. The same expression holds for $A', B', C', D'$. $\square$

**Theorem 2 (points on a circle).** For $A, B, C, D$ on a circle, the cross-ratio of the pencil $V(A, B; C, D)$ is the same for every point $V$ of the circle other than the four.

*Proof.* By Theorem 1 it's the sine expression, and the angles $\angle CVA$ etc. are inscribed angles on fixed arcs, constant mod $180°$ as $V$ moves (directed angles). Sines of angles that agree mod $180°$ agree up to a common sign, and the signs cancel in the ratio of ratios. $\square$

**Theorem 3 (harmonic ranges).** (a) If $C$, $D$ are the feet on $AB$ of the internal and external bisectors of angle $APB$, then $(A, B; C, D) = -1$. Conversely, if $(A, B; C, D) = -1$ and $PC \perp PD$, then $PC$, $PD$ are the bisectors of angle $APB$. (b) If cevians $AD$, $BE$, $CF$ of triangle $ABC$ concur and $EF$ meets $BC$ at $D'$, then $(B, C; D, D') = -1$.

*Proof.* (a) The bisector theorem gives $\frac{CA}{CB} = -\frac{PA}{PB}$ ($C$ divides $AB$ internally) and $\frac{DA}{DB} = \frac{PA}{PB}$ (externally), so the quotient is $-1$. The converse is the faded example: with directions $a, b, c, c + 90°$ for $PA, PB, PC, PD$, Theorem 1's formula gives $(A, B; C, D) = \frac{\tan(a - c)}{\tan(b - c)}$, and this is $-1$ iff $a - c \equiv c - b \pmod{180°}$, i.e. iff $PC$ (and so $PD$) bisects an angle between $PA$ and $PB$. (b) Ceva gives $\frac{BD}{DC}\cdot\frac{CE}{EA}\cdot\frac{AF}{FB} = 1$, and Menelaus for the collinear points $D'$, $E$, $F$ gives $\frac{BD'}{D'C}\cdot\frac{CE}{EA}\cdot\frac{AF}{FB} = -1$. Dividing, $\frac{BD'}{D'C} = -\frac{BD}{DC}$. Since $\frac{DB}{DC} = -\frac{BD}{DC}$ and $\frac{D'B}{D'C} = -\frac{BD'}{D'C}$, we get $(B, C; D, D') = \frac{BD}{DC}\Big/\frac{BD'}{D'C} = -1$. $\square$

**Theorem 4 (La Hire).** $Q$ lies on the polar of $P$ iff $P$ lies on the polar of $Q$. The polar of a point outside $\omega$ is the line through the points of contact of the two tangents from it; the polar of a point on $\omega$ is the tangent there.

*Proof.* With $O = 0$, both statements read $P\cdot Q = r^2$. If $P$ is outside and $T$ is a point of contact, $OT \perp PT$, so $T\cdot(P - T) = 0$, i.e. $T\cdot P = |T|^2 = r^2$: $T$ is on the polar. For $P$ on $\omega$ the polar $X\cdot P = r^2$ passes through $P$ perpendicular to $OP$: the tangent. $\square$

**Theorem 5 (harmonic property of the polar).** If a line through $P$ (not on $\omega$) meets $\omega$ at $X$, $Y$ and the polar of $P$ at $Z$, then $(X, Y; P, Z) = -1$. Conversely, the harmonic conjugate of $P$ with respect to $X$, $Y$ lies on the polar.

*Proof.* Parametrize the line as $P + tv$ with $|v| = 1$, so $P$ is $t = 0$. Then $X$, $Y$ are the roots $t_X$, $t_Y$ of $t^2 + 2t\,P\cdot v + |P|^2 - r^2 = 0$, so $\frac1{t_X} + \frac1{t_Y} = \frac{-2P\cdot v}{|P|^2 - r^2}$. The polar condition $(P + tv)\cdot P = r^2$ gives $t_Z = \frac{r^2 - |P|^2}{P\cdot v}$, so $\frac2{t_Z} = \frac1{t_X} + \frac1{t_Y}$. Finally, for points at $0$ (that's $P$), $x$, $y$, $z$ on a line, $(X, Y; P, Z) = \frac{x(y - z)}{y(x - z)}$, which is $-1$ iff $2xy = z(x + y)$, i.e. $\frac2z = \frac1x + \frac1y$. $\square$

**Theorem 6 (Brocard).** Let $ABCD$ be inscribed in $\omega$, with $P = AC \cap BD$, $Q = AB \cap CD$, $R = AD \cap BC$ (all finite). Then $QR$, $RP$, $PQ$ are the polars of $P$, $Q$, $R$, and $O$ is the orthocentre of triangle $PQR$.

*Proof.* Let $QR$ meet $AC$ at $S$. In triangle $ACQ$, the cevians $AD$ (with $D$ on $QC$), $CB$ (with $B$ on $QA$) and $QS$ all pass through $R$, and line $DB$ meets $AC$ at $P$. By Theorem 3(b), $(A, C; S, P) = -1$, so by Theorem 5, $S$ is on the polar of $P$. In the same way $QR$ meets $BD$ at a point $T$ with $(B, D; T, P) = -1$, also on the polar of $P$. So the polar of $P$ is $ST = QR$. The other two are the same argument. A polar is perpendicular to the line from $O$ to its pole, so $OP \perp QR$, $OQ \perp RP$, $OR \perp PQ$: $O$ is the orthocentre. $\square$

**Theorem 7 (Desargues).** Two triangles perspective from a point are perspective from a line.

*Proof.* Exercise CM.14 in <a href="/math/geometry/ceva-and-menelaus/">Ceva and Menelaus</a>: apply Menelaus to triangles $OAB$, $OBC$, $OCA$ with the transversals $A'B'$, $B'C'$, $C'A'$ and multiply; the ratios along $OA$, $OB$, $OC$ cancel, leaving Menelaus for the three intersection points in triangle $ABC$. Conversely, suppose $X = BC \cap B'C'$, $Y = CA \cap C'A'$, $Z = AB \cap A'B'$ are collinear, and let $O = AA' \cap BB'$. Triangles $BB'X$ and $AA'Y$ are perspective from $Z$, because lines $BA$, $B'A'$ and $XY$ all pass through $Z$. By the direct statement their corresponding sides meet in three collinear points: $BB' \cap AA' = O$, $B'X \cap A'Y = B'C' \cap A'C' = C'$ and $XB \cap YA = BC \cap AC = C$. So $CC'$ passes through $O$. $\square$

**Theorem 8 (Pascal).** If $A, B, C, D, E, F$ lie on a circle, then $X = AB \cap DE$, $Y = BC \cap EF$ and $Z = CD \cap FA$ are collinear (when they exist).

*Proof.* Let $U = EF \cap AB$, $V = AB \cap CD$, $W = CD \cap EF$, the triangle formed by alternate sides (assume these exist). Apply Menelaus to triangle $UVW$ with three transversals: line $BCY$ (with $B$ on $UV$, $C$ on $VW$, $Y$ on $WU$), line $XDE$ ($X$ on $UV$, $D$ on $VW$, $E$ on $WU$) and line $AZF$ ($A$ on $UV$, $Z$ on $VW$, $F$ on $WU$):
$$\frac{UB}{BV}\cdot\frac{VC}{CW}\cdot\frac{WY}{YU} = -1,\qquad \frac{UX}{XV}\cdot\frac{VD}{DW}\cdot\frac{WE}{EU} = -1,\qquad \frac{UA}{AV}\cdot\frac{VZ}{ZW}\cdot\frac{WF}{FU} = -1.$$
Multiply the three. Group the factors not involving $X$, $Y$, $Z$: $\frac{UA\cdot UB}{AV\cdot BV}\cdot\frac{VC\cdot VD}{CW\cdot DW}\cdot\frac{WE\cdot WF}{EU\cdot FU}$. By power of a point (signed), $UA\cdot UB = UE\cdot UF$, $VA\cdot VB = VC\cdot VD$, $WC\cdot WD = WE\cdot WF$, and $AV\cdot BV = VA\cdot VB$ etc. (two sign changes), so this group equals $\frac{UA\cdot UB}{UE\cdot UF}\cdot\frac{VC\cdot VD}{VA\cdot VB}\cdot\frac{WE\cdot WF}{WC\cdot WD} = 1$. What's left is $\frac{UX}{XV}\cdot\frac{VZ}{ZW}\cdot\frac{WY}{YU} = -1$, Menelaus for $X$, $Z$, $Y$ on the sides $UV$, $VW$, $WU$. So they're collinear. $\square$

### Going deeper

**Projective transformations.** A projection from a point between two planes extends, once points at infinity are added, to a bijection of the projective plane that maps lines to lines and preserves cross-ratios. Any four points in general position can be sent to any other four, so in a projective statement you may assume a quadrilateral is a square, or (with a conic) that a conic is a circle and a chosen line is the line at infinity. Many olympiad solutions start "apply a projective transformation sending ... to ...".

**Duality.** The polar map swaps points and lines and preserves incidence (La Hire). It turns Pascal's theorem for a hexagon inscribed in a circle into **Brianchon's theorem**: the three main diagonals of a hexagon circumscribed about a circle are concurrent.

**Degenerate Pascal.** Letting two adjacent vertices merge turns their side into a tangent. For a cyclic quadrilateral $ABCD$, the hexagon $AABCCD$ gives: the tangents at $A$ and $C$ meet on the line through $AB \cap CD$ and $AD \cap BC$ (exercise PT.9). The pentagon and triangle cases give similar statements.

**Pappus's theorem.** If $A, C, E$ are on one line and $B, D, F$ on another, then $AB \cap DE$, $BC \cap EF$, $CD \cap FA$ are collinear: Pascal for a degenerate conic (a pair of lines), provable by the same Menelaus computation.

## 8. Pitfalls

- **Conventions differ.** Some books define $(A, B; C, D) = \frac{AC\cdot BD}{BC\cdot AD}$, which is the same number; others use $(A, C; B, D)$ orders. Always check which pair is "base".
- **Cross-ratio is only invariant under central projection and its relatives,** not under arbitrary maps; and parallel projection preserves it too (projection from a point at infinity).
- **Polars depend on the circle.** The same point has different polars for different circles; when two circles are around, say which.
- **Pascal needs the hexagon order.** The opposite sides are $AB$ and $DE$, $BC$ and $EF$, $CD$ and $FA$; relabelling gives a different (but also valid) Pascal line. Six points give 60 Pascal lines.
- **Intersections may be at infinity.** Parallel opposite sides are allowed; the "line" may be the line at infinity (regular hexagon).

## 9. Simulation

[`sims/projective.py`](sims/projective.py) checks the invariance of the cross-ratio under random projections and from random points of a circle, the harmonic properties of bisectors and of the complete quadrilateral, La Hire and the harmonic property of polars, Brocard's theorem, Desargues, Pascal (including crossed and degenerate hexagons), Brianchon, Pappus, the butterfly, and the numbers in the exercises.

## 12. Connections

- **← <Ref to="math/geometry/ceva-and-menelaus">Ceva and Menelaus</Ref>:** Menelaus proves Desargues and Pascal; Ceva and Menelaus together give the harmonic range of a complete quadrilateral.
- **← <Ref to="math/geometry/inversion">inversion</Ref>:** the polar of $P$ is built from the inverse $P^*$.
- **← <Ref to="math/geometry/cyclic-quadrilaterals">cyclic quadrilaterals</Ref>:** inscribed angles make the cross-ratio of four concyclic points well defined.
- **→ <a href="/math/geometry/projective-geometry/">projective geometry</a>:** the university treatment, with homogeneous coordinates and the projective plane.
- **↔ <a href="/math/geometry/conic-sections/">conic sections</a>:** every conic is a projection of a circle, so Pascal, poles and polars work for all of them.

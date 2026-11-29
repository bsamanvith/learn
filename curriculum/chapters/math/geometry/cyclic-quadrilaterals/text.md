# Cyclic quadrilaterals: Ptolemy, Simson and Miquel

The tour found the golden ratio in a pentagon with Ptolemy's theorem, listed the tests for four points to be concyclic, proved Ptolemy's theorem and inequality, Brahmagupta's area formula, the Simson line and Miquel's theorem. This text introduces directed angles, which make the proofs independent of the picture, proves every theorem with its converse where there is one, and adds the classical consequences.

Notation: for lines $\ell, m$, $\measuredangle(\ell, m)$ is the angle through which $\ell$ must be rotated counterclockwise to become parallel to $m$, taken mod $180°$. For points, $\measuredangle ABC = \measuredangle(BA, BC)$. A quadrilateral $ABCD$ has sides $a = AB$, $b = BC$, $c = CD$, $d = DA$ and semiperimeter $s$. $O$, $R$ are the circumcentre and circumradius.

## 1. Hook: the hidden circle

A typical olympiad solution reads "since $\angle XAY = \angle XBY$, the points $X, Y, A, B$ are concyclic, so ...". The circle was not in the problem; it was found. Once it's there, the inscribed-angle theorem moves angles around it, the intersecting-chords theorem relates lengths, and the theorems of this chapter supply identities that no triangle alone has.

Cyclic quadrilaterals are also where geometry meets algebra. Ptolemy's theorem is a one-line identity for complex numbers; Brahmagupta's formula is Heron's formula with an extra side; Ptolemy himself used his theorem to tabulate chords, which is to say sines, and it contains the addition formulas of trigonometry.

## 2. Intuition: angles see arcs

An inscribed angle measures half the arc it cuts off, wherever its vertex is on the rest of the circle. So all points from which a segment $AB$ is seen under a fixed angle lie on two arcs through $A$ and $B$, symmetric in $AB$. A point inside the circle sees $AB$ at a larger angle and a point outside at a smaller one. That is the converse: equal angles force the vertex onto the circle.

Right angles are the special case: the points seeing $AB$ at $90°$ form the circle with diameter $AB$. Whenever a problem has two right angles on a common hypotenuse, there's a circle.

**Why directed angles.** Whether two inscribed angles on $AB$ are equal or supplementary depends on whether the vertices are on the same side of $AB$. Measuring angles between lines mod $180°$ makes $180° - \theta \equiv -\theta$, and the single statement "$\measuredangle ACB = \measuredangle ADB$" covers both cases. Proofs written this way work in every configuration.

## 3. Definition

**Concyclic points.** Points lying on one circle. A **cyclic quadrilateral** is a quadrilateral whose vertices are concyclic.

**Directed angle.** $\measuredangle(\ell, m) \in \mathbb R/180°$ as above. Rules: $\measuredangle(\ell, m) = -\measuredangle(m, \ell)$; $\measuredangle(\ell, m) + \measuredangle(m, n) = \measuredangle(\ell, n)$; $\measuredangle(\ell, m) = 0$ iff $\ell \parallel m$.

**Pedal triangle.** For a point $P$ and triangle $ABC$, the triangle formed by the feet of the perpendiculars from $P$ to the side lines. When it degenerates to a line, that line is the **Simson line** of $P$.

**Miquel point.** The common point of the circles in Miquel's theorem.

## 4. Worked examples

### (a) The 25–39–52–60 quadrilateral

$AB = 25$, $BC = 39$, $CD = 52$, $DA = 60$. Since $25^2 + 60^2 = 39^2 + 52^2 = 65^2$, a circle of diameter $BD = 65$ carries $A$ and $C$ on opposite sides. Area: $\frac12\cdot25\cdot60 + \frac12\cdot39\cdot52 = 750 + 1014 = 1764$, and Brahmagupta with $s = 88$: $\sqrt{63\cdot49\cdot36\cdot28} = \sqrt{3111696} = 1764$. Ptolemy: $AC\cdot65 = 25\cdot52 + 60\cdot39 = 3640$, so $AC = 56$.

### (b) Ptolemy gives the addition formula

Let $AC = 1$ be a diameter, with $B$ and $D$ on opposite sides, $\angle BAC = \alpha$, $\angle CAD = \beta$. Then $AB = \cos\alpha$, $BC = \sin\alpha$, $AD = \cos\beta$, $CD = \sin\beta$, and the chord $BD$ subtends the inscribed angle $\alpha + \beta$, so $BD = \sin(\alpha + \beta)$ (a chord of a circle of diameter $1$ is the sine of its inscribed angle). Ptolemy: $\sin(\alpha + \beta) = \cos\alpha\sin\beta + \sin\alpha\cos\beta$.

### (c) Six circles from the altitudes

In triangle $ABC$ with feet $H_a, H_b, H_c$ and orthocentre $H$: $B, C, H_b, H_c$ lie on the circle with diameter $BC$, and $A, H_b, H, H_c$ on the circle with diameter $AH$; cycling gives six circles. The first gives $\angle AH_cH_b = \angle ACB$: the line $H_bH_c$ is *antiparallel* to $BC$, and triangle $AH_cH_b$ is similar to $ACB$.

### (d) An equilateral triangle

If $P$ is on arc $BC$ of the circumcircle of an equilateral triangle $ABC$ of side $t$, Ptolemy for $ABPC$ gives $PA\cdot t = PB\cdot t + PC\cdot t$, so $PA = PB + PC$ (van Schooten's theorem).

## 5. Faded example

Prove the converse of the opposite-angles test: if $\angle A + \angle C = 180°$ in a convex quadrilateral $ABCD$, then it's cyclic.

1. Draw the circle through $A$, $B$, $D$. Suppose $C$ is inside it, and extend $BC$ to meet the circle at $C'$.
2. $ABC'D$ is cyclic, so $\angle A + \angle BC'D = \underline{\quad}$, hence $\angle BC'D = \angle BCD$.
3. But $\angle BCD$ is an exterior angle of triangle $CC'D$, so $\angle BCD = \angle BC'D + \underline{\quad} > \angle BC'D$, a contradiction. $C$ outside is similar, so $C$ is on the circle.

<details><summary>Check</summary>

2. $180°$.
3. $\angle CDC'$.
</details>

## 6. Quick checks

1. $\angle ABD = 40°$ and $\angle ACD = 40°$, with $B$ and $C$ on the same side of $AD$. What can you conclude?
2. Find $\measuredangle(\ell, m) + \measuredangle(m, \ell)$.
3. Show that every triangle's pedal triangle for $P = O$ is its medial triangle.
4. Two chords $AC$ and $BD$ meet at $P$ with $PA = 2$, $PC = 6$, $PB = 3$. Find $PD$.

<details><summary>Answers</summary>

1. $A, B, C, D$ are concyclic.
2. $0$.
3. The perpendicular from $O$ to a side meets it at the midpoint.
4. $PA\cdot PC = PB\cdot PD$: $PD = 4$.
</details>

## 7. Theory

**Theorem 1 (concyclicity).** Let $A, B, C, D$ be distinct points, no three collinear. They are concyclic iff $\measuredangle ACB = \measuredangle ADB$. For a convex quadrilateral $ABCD$ this says $\angle ACB = \angle ADB$, or equivalently $\angle A + \angle C = 180°$. If $AC$ and $BD$ (or their extensions) meet at $P$, they are also concyclic iff $PA\cdot PC = PB\cdot PD$ as signed products along each line.

*Proof.* By the inscribed-angle theorem, points $C$ and $D$ on the same arc $AB$ of a circle see $AB$ at equal angles, and points on opposite arcs at supplementary angles; with directed angles both cases read $\measuredangle ACB = \measuredangle ADB$. Conversely, let $\omega$ be the circle $ABC$ and let line $BD$ meet $\omega$ again at $D'$. Then $\measuredangle AD'B = \measuredangle ACB = \measuredangle ADB$, so lines $AD$ and $AD'$ make the same angle with line $BD$; they are parallel and share $A$, so $D = D'$. The product criterion is the intersecting chords (or secants) theorem and its converse: if $PA\cdot PC = PB\cdot PD$, then $\frac{PA}{PB} = \frac{PD}{PC}$, the triangles $PAD$ and $PBC$ are similar (common angle at $P$), and so $\measuredangle ADB = \measuredangle ACB$. $\square$

**Theorem 2 (Ptolemy's inequality).** For any four points in the plane, $AC\cdot BD \le AB\cdot CD + AD\cdot BC$, with equality iff $A, B, C, D$ lie in this order on a circle or a line.

*Proof.* As complex numbers, $(a - b)(c - d) + (a - d)(b - c) = (a - c)(b - d)$ (expand both sides). The triangle inequality gives the result, with equality iff $(a - b)(c - d)$ and $(a - d)(b - c)$ are positive multiples of each other, i.e. the cross-ratio $\frac{(a - b)(c - d)}{(a - d)(c - b)}$ is a negative real number. A cross-ratio is real iff the four points are concyclic or collinear, and negative iff $A$, $C$ separate $B$, $D$ on that circle or line, i.e. iff the order is $A, B, C, D$. $\square$

The synthetic proof of the equality case is the one in the tour: with $K$ on $AC$ and $\angle ABK = \angle DBC$, the two pairs of similar triangles give $AK\cdot BD = AB\cdot CD$ and $KC\cdot BD = AD\cdot BC$.

**Theorem 3 (Brahmagupta).** A cyclic quadrilateral has area $\sqrt{(s - a)(s - b)(s - c)(s - d)}$.

*Proof.* Let $\theta = \angle B$, so $\angle D = 180° - \theta$. The area is $K = \frac12ab\sin\theta + \frac12cd\sin\theta$. The cosine rule for $AC$ in triangles $ABC$ and $ACD$ gives $a^2 + b^2 - 2ab\cos\theta = c^2 + d^2 + 2cd\cos\theta$, so $2(ab + cd)\cos\theta = a^2 + b^2 - c^2 - d^2$. Then
$$16K^2 = 4(ab + cd)^2(1 - \cos^2\theta) = (2ab + 2cd)^2 - (a^2 + b^2 - c^2 - d^2)^2.$$
Factor as a difference of squares: $\left[(c + d)^2 - (a - b)^2\right]\left[(a + b)^2 - (c - d)^2\right]$, and again: $(c + d - a + b)(c + d + a - b)(a + b - c + d)(a + b + c - d) = 2(s - a)\cdot2(s - b)\cdot2(s - c)\cdot2(s - d)$. $\square$

For a general quadrilateral the same computation gives Bretschneider's formula $K^2 = (s - a)(s - b)(s - c)(s - d) - abcd\cos^2\frac{B + D}2$, so among quadrilaterals with given sides the cyclic one has the largest area.

**Theorem 4 (Simson line).** Let $D$, $E$, $F$ be the feet of the perpendiculars from $P$ to $BC$, $CA$, $AB$. Then $D$, $E$, $F$ are collinear iff $P$ is on the circumcircle of $ABC$.

*Proof.* $\angle PDC = \angle PEC = 90°$, so $P, D, C, E$ lie on the circle with diameter $PC$, and $\measuredangle(ED, EP) = \measuredangle(CD, CP) = \measuredangle(CB, CP)$. Similarly $P, E, A, F$ lie on the circle with diameter $PA$, and $\measuredangle(EF, EP) = \measuredangle(AB, AP)$. So $D, E, F$ are collinear $\iff \measuredangle(ED, EP) = \measuredangle(EF, EP) \iff \measuredangle(CB, CP) = \measuredangle(AB, AP) \iff A, B, C, P$ concyclic (Theorem 1). (If $P = E$ or $P$ is a vertex, the statement is checked directly.) $\square$

**Theorem 5 (Euler's pedal area).** The pedal triangle of $P$ has area $\frac{|R^2 - OP^2|}{4R^2}[ABC]$.

*Proof* (for $P$ inside the triangle; the general case is the same computation with directed angles). $P, D, C, E$ lie on the circle with diameter $PC$, in which the chord $DE$ is seen from $C$ at angle $C$, so $DE = PC\sin C$; likewise $DF = PB\sin B$. The same two circles give $\angle EDP = \angle ECP$ and $\angle PDF = \angle PBF$, so $\angle EDF = \angle ACP + \angle PBA = \angle BPC - A$ (the angles of the concave quadrilateral $ABPC$ add up to $360°$, with the reflex angle at $P$). Hence
$$[DEF] = \tfrac12\,PB\cdot PC\sin B\sin C\sin(\angle BPC - A).$$
Let $BP$ meet the circumcircle again at $B'$. In triangle $PCB'$, $\angle PB'C = \angle BB'C = A$, and the exterior angle at $P$ is $\angle BPC$, so $\angle PCB' = \angle BPC - A$. The sine rule there gives $PC\sin(\angle BPC - A) = PB'\sin A$. So $[DEF] = \frac12\,PB\cdot PB'\sin A\sin B\sin C$, where $PB\cdot PB' = R^2 - OP^2$ is the power of $P$, and $[ABC] = 2R^2\sin A\sin B\sin C$. Dividing gives the formula. $\square$

**Theorem 6 (Miquel).** If $E$, $F$, $G$ lie on lines $BC$, $CA$, $AB$ (distinct from the vertices), the circles $AFG$, $BGE$, $CEF$ share a point.

*Proof.* Let $M$ be the second intersection of circles $AFG$ and $BGE$ (or $M = G$ if they are tangent there). By Theorem 1, $\measuredangle(MG, MF) = \measuredangle(AG, AF) = \measuredangle(AB, AC)$ and $\measuredangle(ME, MG) = \measuredangle(BE, BG) = \measuredangle(BC, BA)$. Adding, $\measuredangle(ME, MF) = \measuredangle(BC, AC) = \measuredangle(CE, CF)$, so $M$, $C$, $E$, $F$ are concyclic. $\square$

**Corollary (Miquel point of four lines).** Four lines in general position form four triangles (omit one line at a time). Their circumcircles pass through one point.

*Proof.* Let the lines be $BC$, $CA$, $AB$ and a fourth line meeting them at $E$, $F$, $G$; the four triangles are $ABC$, $AFG$, $BGE$, $CEF$. Theorem 6 for triangle $ABC$ and the points $E$, $F$, $G$ shows that circles $AFG$, $BGE$, $CEF$ share a point $M$. Now apply Theorem 6 to triangle $AFG$ with the points $C$ on line $AF$, $B$ on line $AG$ and $E$ on line $FG$: the circles $ACB$, $FCE$, $GBE$ share a point. Circles $FCE$ and $GBE$ meet only at $E$ and $M$, and $E$ is not on circle $ABC$ (that circle meets line $BC$ only at $B$ and $C$). So the common point is $M$, and $M$ lies on circle $ABC$. $\square$

### Going deeper

**Simson lines and the orthocentre.** The Simson line of $P$ bisects the segment $PH$ (Steiner), so its midpoint lies on the nine-point circle (CQ.14). The Simson lines of two diametrically opposite points are perpendicular and meet on the nine-point circle.

**Spiral similarity.** The Miquel point $M$ of four lines is the centre of the spiral similarity sending $B \mapsto C$ and $G \mapsto F$ (and of three more such pairs). Spiral similarities centred at Miquel points are a standard olympiad tool: if $AB$ and $CD$ meet at $X$, the centre of the spiral similarity taking $A \mapsto C$, $B \mapsto D$ is the second intersection of circles $XAC$ and $XBD$.

**The Japanese theorem.** In a cyclic quadrilateral, the incentres of the four triangles cut off by the diagonals form a rectangle, and the inradii satisfy $r_{ABC} + r_{CDA} = r_{BCD} + r_{DAB}$.

**Casey's theorem.** Ptolemy's theorem holds with four circles tangent to a fifth in place of four points, with lengths of common tangents in place of distances. The proof uses inversion.

## 8. Pitfalls

- **Configuration dependence.** "$\angle A + \angle C = 180°$" is for a convex quadrilateral with vertices in that order. For a crossed quadrilateral the right test is equal angles. Directed angles settle it.
- **Order matters in Ptolemy.** $AC\cdot BD = AB\cdot CD + AD\cdot BC$ needs $A, B, C, D$ in this order around the circle; with another order the diagonals are different segments.
- **Brahmagupta is only for cyclic quadrilaterals.** Four side lengths don't determine a quadrilateral; the formula gives the maximum area.
- **Simson needs the side lines,** not the segments: for most $P$ on the circle, one foot is on an extension.
- **Directed angles are mod $180°$, not $360°$.** You can't halve a directed angle: "$2\measuredangle X = 2\measuredangle Y$" does not give "$\measuredangle X = \measuredangle Y$".

## 9. Simulation

[`sims/cyclic.py`](sims/cyclic.py) generates random cyclic quadrilaterals and checks the three cyclic criteria, Ptolemy's equality and (for random non-cyclic quadrilaterals) the strict inequality, Brahmagupta's formula against the shoelace area and Bretschneider's formula for general quadrilaterals. It checks Simson collinearity and the pedal-area formula for random $P$, Miquel's theorem and the four-line Miquel point, and the numbers in the tour and exercises.

## 12. Connections

- **← <Ref to="math/geometry/circles">circles</Ref>:** the inscribed-angle theorem, Thales and intersecting chords.
- **← <Ref to="math/geometry/trigonometry">trigonometry</Ref>:** the cosine rule and the area formula, and Ptolemy's theorem as the addition formula.
- **← <Ref to="math/geometry/triangle-centres">triangle centres</Ref>:** the circumcircle, the orthocentre's six circles and the nine-point circle.
- **→ <a href="/math/geometry/power-of-a-point-and-radical-axes/">power of a point and radical axes</a>:** the product criterion grows into the power of a point.
- **↔ <a href="/math/geometry/ceva-and-menelaus/">Ceva and Menelaus</a>:** ratio methods for the same configurations.

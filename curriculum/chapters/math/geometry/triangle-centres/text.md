# Triangle centres: the Euler line and the nine-point circle

The tour measured the distance between the incentre and circumcentre of the $13$–$14$–$15$ triangle, found the four classical centres, put three of them on the Euler line, drew the nine-point circle, reflected the orthocentre onto the circumcircle, and derived Euler's formula $OI^2 = R^2 - 2Rr$. This text proves all of it, with the vector method for the Euler line and nine-point circle and synthetic arguments for the rest. It also collects the standard lemmas that olympiad problems assume.

Notation: triangle $ABC$ with sides $a = BC$, $b = CA$, $c = AB$, angles $A, B, C$, semiperimeter $s$ and area $K$. $O, R$ are the circumcentre and circumradius; $I, r$ the incentre and inradius; $I_A, r_a$ the excentre and exradius opposite $A$; $G$ the centroid; $H$ the orthocentre with feet of altitudes $H_a, H_b, H_c$; $M_a, M_b, M_c$ the side midpoints; $N$ the nine-point centre. In vector arguments a point is its position vector.

## 1. Hook: a triangle is richer than it looks

A triangle is the simplest polygon, yet it has thousands of catalogued "centres" (Kimberling's Encyclopedia of Triangle Centers lists tens of thousands). The four classical ones, and the line and circle that connect them, account for a surprising share of competition problems. Recognising that a point is "the reflection of $H$ over $BC$" or "the midpoint of arc $BC$" often turns a hard problem into a known configuration.

The proofs are also a showcase of method. The Euler line and nine-point circle are one line of algebra once the circumcentre is the origin; Euler's formula is a power-of-a-point computation; the incentre–excentre lemma is a two-line angle chase. Choosing the right tool is the real skill being trained.

## 2. Intuition: loci, homotheties and a good origin

**Loci give concurrency.** "Equidistant from $B$ and $C$" is a line. A point on two such lines is equidistant from all three vertices, so it's on the third line too. The same argument with "equidistant from two sides" gives the incentre (and the excentres, using external bisectors).

**Homotheties move centres along lines.** The homothety with centre $G$ and ratio $-\frac12$ sends $A, B, C$ to $M_a, M_b, M_c$, so it sends the circumcircle to the circle through the midpoints, and $O$ to that circle's centre. Since the altitudes of the medial triangle are the perpendicular bisectors of $ABC$, it also sends $H$ to $O$. So $O$, $G$, $H$ are collinear with $GH = 2\,GO$.

**Put $O$ at the origin.** Then every vertex has length $R$ and dot products of differences become differences of squares, which vanish: $(B + C)\cdot(B - C) = 0$. This one identity proves the Euler line.

**Angles live on the circumcircle.** The inscribed-angle theorem turns statements about angles at the vertices into statements about arcs, which is why so many lemmas involve points on the circumcircle.

## 3. Definition

**Cevian.** A segment from a vertex to a point of the opposite side line.

**The centres.** $O$: the common point of the perpendicular bisectors of the sides. $I$: the common point of the internal angle bisectors. $I_A$: the common point of the internal bisector from $A$ and the external bisectors at $B$ and $C$. $G$: the common point of the medians. $H$: the common point of the altitudes (lines through each vertex perpendicular to the opposite side).

**Medial and orthic triangles.** $M_aM_bM_c$ and $H_aH_bH_c$.

**Euler line.** The line through $O$ and $H$ (for a non-equilateral triangle, where $O \ne H$).

**Nine-point circle.** The circle through $M_a, M_b, M_c$ (Theorem 4 shows it passes through six more points).

## 4. Worked examples

### (a) The 13–14–15 triangle in coordinates

$B = (0, 0)$, $C = (14, 0)$, $A = (5, 12)$: $a = 14$, $b = 15$, $c = 13$, $s = 21$, $K = \frac12\cdot14\cdot12 = 84$. Then $r = 4$, $R = \frac{abc}{4K} = \frac{2730}{336} = 8.125$. The circumcentre is on $x = 7$, with $OA = OB$ giving $O = (7, \frac{33}8)$. $G = (\frac{19}3, 4)$, $H = A + B + C - 2O = (5, \frac{15}4)$, which is on the altitude $x = 5$ from $A$. The incentre is $I = \frac{aA + bB + cC}{a + b + c} = (6, 4)$. And $N = \frac{O + H}2 = (6, \frac{63}{16})$.

### (b) Checking the theorems on it

$OH^2 = 4 + \frac9{64} = 4.140625$ and $9R^2 - (a^2 + b^2 + c^2) = 594.140625 - 590$: equal. $OI^2 = 1 + \frac1{64} = 1.015625 = R^2 - 2Rr$. $NI = \frac1{16} = \frac R2 - r$, so the nine-point circle is internally tangent to the incircle (Feuerbach). Exradii: $r_a = \frac{84}7 = 12$, $r_b = \frac{84}6 = 14$, $r_c = \frac{84}8 = 10.5$, and $r_a + r_b + r_c = 36.5 = 4R + r$.

### (c) A right triangle

With the right angle at $C$, the altitudes from $A$ and $B$ are the legs, so $H = C$; $O$ is the midpoint of $AB$ (Thales). The nine-point circle has radius $\frac c4$ and passes through $C$'s foot on $AB$, the midpoints of the legs, and the midpoint of the hypotenuse.

### (d) An equilateral triangle

Every centre coincides, the Euler line is undefined, $R = 2r$, and the nine-point circle is the incircle.

## 5. Faded example

Prove that $AH = 2\,OM_a$ and that $AH = 2R|\cos A|$.

1. With $O$ at the origin, $H = A + B + C$, so $H - A = \underline{\quad}$, which is $2M_a$.
2. Hence $AH = |H - A| = 2|M_a| = 2\,OM_a$.
3. In the right triangle $OM_aB$, the angle at $O$ is $\underline{\quad}$ (half the central angle $\angle BOC = 2A$), so $OM_a = R|\cos A|$.

<details><summary>Check</summary>

1. $B + C$.
3. $A$ (or $180° - A$ if $A$ is obtuse). So $AH = 2R|\cos A|$: for example, in the $13$–$14$–$15$ triangle $\cos A = \frac{b^2 + c^2 - a^2}{2bc} = \frac{198}{390}$, and $2R\cos A = 8.25 = 12 - 3.75$, the distance from $A = (5, 12)$ to $H = (5, 3.75)$.
</details>

## 6. Quick checks

1. Which centres always lie inside the triangle?
2. If $H$ coincides with a vertex, what kind of triangle is it?
3. Express the distance from $O$ to $N$ in terms of $OH$.
4. True or false: the incentre lies on the Euler line.

<details><summary>Answers</summary>

1. $G$ and $I$ always; $O$ and $H$ only for acute triangles.
2. Right-angled at that vertex.
3. $ON = \frac12OH$ (and $OG = \frac13OH$).
4. False in general; true only for isosceles triangles, where everything lies on the axis of symmetry.
</details>

## 7. Theory

**Theorem 1 (concurrence).** The perpendicular bisectors, the internal angle bisectors, the medians and the altitudes of a triangle are each concurrent.

*Proof.* Bisectors: as in §2, by loci. Medians: the point $\frac{A + B + C}3$ is $\frac23$ of the way from $A$ to $M_a = \frac{B + C}2$, and the expression is symmetric. Altitudes: through each vertex draw the parallel to the opposite side. These form a triangle $A'B'C'$ in which $A$ is the midpoint of $B'C'$ (since $ABCB'$ and $ACBC'$ are parallelograms, $AB' = BC = AC'$). The altitude from $A$ is perpendicular to $BC \parallel B'C'$ at the midpoint of $B'C'$, so the altitudes of $ABC$ are the perpendicular bisectors of $A'B'C'$, which concur. $\square$

**Theorem 2 (radii and tangent lengths).** $R = \frac a{2\sin A} = \frac{abc}{4K}$; $r = \frac Ks = (s - a)\tan\frac A2$; $r_a = \frac K{s - a} = s\tan\frac A2$. The tangent lengths from $A$ to the incircle are $s - a$, and to the excircle opposite $A$ they are $s$.

*Proof.* Let $A'$ be the point diametrically opposite $B$ on the circumcircle; $\angle BA'C = A$ (or $180° - A$) and $\angle BCA' = 90°$, so $a = 2R\sin A$. With $K = \frac12bc\sin A$, $\frac{abc}{4K} = \frac a{2\sin A}$. Joining $I$ to the vertices splits $ABC$ into three triangles of heights $r$: $K = \frac12r(a + b + c) = rs$. Tangent lengths $x, y, z$ from $A, B, C$ satisfy $y + z = a$, $z + x = b$, $x + y = c$, so $x = s - a$; in the right triangle with legs $x$ and $r$ at angle $\frac A2$, $r = x\tan\frac A2$. For the excircle, $K = [ABI_A] + [ACI_A] - [BCI_A] = \frac12r_a(c + b - a) = r_a(s - a)$, and the tangent lengths from $A$ to it are both $s$ (the two tangent segments from $B$ and from $C$ along side $a$ add up to $a$, and the tangents from $A$ are $c + {}$one of them $= b + {}$the other). $\square$

**Theorem 3 (Euler line).** $H = A + B + C$ when $O = 0$. Hence $G = \frac H3$, $O$, $G$, $H$ are collinear with $OG : GH = 1 : 2$, and $OH^2 = 9R^2 - (a^2 + b^2 + c^2)$.

*Proof.* $(A + B + C - A)\cdot(B - C) = |B|^2 - |C|^2 = 0$, so $A + B + C$ lies on the altitude from $A$; by symmetry on all three, so it is $H$. Then $|H|^2 = 3R^2 + 2(A\cdot B + B\cdot C + C\cdot A)$, and $a^2 = |B - C|^2 = 2R^2 - 2B\cdot C$ etc., so $2\sum A\cdot B = 6R^2 - (a^2 + b^2 + c^2)$. $\square$

**Theorem 4 (nine-point circle).** The nine points $M_a, M_b, M_c$, $H_a, H_b, H_c$, and the midpoints of $AH$, $BH$, $CH$ lie on the circle with centre $N = \frac{O + H}2$ and radius $\frac R2$.

*Proof.* With $O = 0$, $N = \frac{A + B + C}2$. Then $M_a - N = -\frac A2$ and $\frac{A + H}2 - N = \frac A2$, both of length $\frac R2$, and these two points are diametrically opposite. The foot $H_a$ lies on line $BC$ (through $M_a$) and on line $AH$ (through $\frac{A + H}2$), and these lines are perpendicular, so $H_a$ sees the diameter at a right angle: by Thales it lies on the circle. (If $H_a$ coincides with one of the endpoints, it's on the circle anyway.) The same for $B$ and $C$. $\square$

**Theorem 5 (reflections of $H$).** The reflection of $H$ in line $BC$ and the reflection of $H$ in $M_a$ both lie on the circumcircle; the second is the point diametrically opposite $A$.

*Proof.* With $O = 0$: the reflection in $M_a$ is $2M_a - H = B + C - (A + B + C) = -A$, the antipode of $A$. For the reflection in $BC$, let $H'$ be the second intersection of line $AH$ with the circumcircle. In the acute case, $\angle CBH' = \angle CAH' = 90° - C$ (inscribed angles on arc $CH'$), and $\angle CBH = 90° - C$ (from the right triangle $BH_bC$). So $BC$ bisects angle $HBH'$, and as $HH' \perp BC$, the triangle $HBH'$ is isosceles with $BC$ as its axis: $H'$ is the reflection of $H$. The obtuse case is the same angle chase with signs (or follows by continuity). $\square$

**Theorem 6 (incentre–excentre lemma).** Let the line $AI$ meet the circumcircle again at $L$. Then $L$ is the midpoint of arc $BC$ not containing $A$, and $LB = LC = LI = LI_A$.

*Proof.* $\angle BAL = \angle LAC$ gives equal arcs $BL = LC$, so $LB = LC$. Next, $\angle LBI = \angle LBC + \angle CBI = \frac A2 + \frac B2$ (since $\angle LBC = \angle LAC$), and $\angle LIB$ is an exterior angle of triangle $ABI$, so it also equals $\frac A2 + \frac B2$. Hence $LI = LB$. Finally, $\angle IBI_A = 90°$ (internal and external bisectors are perpendicular), so $L$, being equidistant from $I$ and $B$ on the line $II_A$, is the midpoint of the hypotenuse $II_A$ of the right triangle $IBI_A$. $\square$

**Theorem 7 (Euler's formula).** $OI^2 = R^2 - 2Rr$. Consequently $R \ge 2r$, with equality iff the triangle is equilateral.

*Proof.* $I$ is inside the circumcircle and the chord $AL$ passes through it, so by power of a point $R^2 - OI^2 = AI\cdot IL$. From the right triangle formed by $A$, $I$ and the tangency point on $AB$, $AI = \frac r{\sin(A/2)}$. By Theorem 6, $IL = LB$, and the chord $LB$ subtends the inscribed angle $\angle LAB = \frac A2$, so $LB = 2R\sin\frac A2$. The product is $2Rr$. Since $OI^2 \ge 0$, $R \ge 2r$, with equality iff $O = I$, i.e. the perpendicular bisectors are the angle bisectors, which forces $a = b = c$. $\square$

**Theorem 8 (Feuerbach, statement).** The nine-point circle is internally tangent to the incircle and externally tangent to each excircle: $NI = \frac R2 - r$ and $NI_A = \frac R2 + r_a$.

The standard proof inverts in the circle with diameter between the tangency points of the incircle and excircle on $BC$, which fixes both of those circles and sends the nine-point circle to a line tangent to both. A computational proof combines $OI^2 = R^2 - 2Rr$, $OH^2 = 9R^2 - \sum a^2$ and $IH^2 = 4R^2 + 4Rr + 3r^2 - s^2$ with Apollonius's median formula in triangle $OIH$ (exercise TC.15 checks it numerically).

### Going deeper

**Trilinear and barycentric coordinates.** Writing a point as $\alpha A + \beta B + \gamma C$ with $\alpha + \beta + \gamma = 1$ gives barycentric coordinates: $G = (1 : 1 : 1)$, $I = (a : b : c)$, $I_A = (-a : b : c)$, $O = (\sin2A : \sin2B : \sin2C)$, $H = (\tan A : \tan B : \tan C)$. Many olympiad problems fall to a direct "bash" in these coordinates, with Ceva and Menelaus becoming statements about products of coordinates.

**Isogonal conjugates.** Reflecting the three cevians through a point in the angle bisectors gives three cevians that again concur (by trigonometric Ceva). $O$ and $H$ are isogonal conjugates, as are $G$ and the symmedian point $K$, where the symmedians meet. The symmedian from $A$ passes through the intersection of the tangents to the circumcircle at $B$ and $C$, which is one of the most used lemmas in modern olympiad geometry.

**The Euler line in the complex plane.** With the circumcircle as the unit circle and vertices $a, b, c \in \mathbb C$, the orthocentre is $a + b + c$, the nine-point centre $\frac{a + b + c}2$, and the foot of the altitude from $a$ is $\frac12(a + b + c - \frac{bc}a)$. Complex coordinates make many problems mechanical.

## 8. Pitfalls

- **Configuration dependence.** In an obtuse triangle $H$ and $O$ are outside, some feet lie on extensions of the sides, and an angle like $\angle BHC = 180° - A$ becomes $\angle BHC = A$. Check obtuse cases separately or use directed angles mod $180°$.
- **Internal versus external bisectors.** $I$ uses three internal bisectors; each excentre uses one internal and two external.
- **$R = \frac a{2\sin A}$ uses the angle opposite $a$**, not an adjacent one.
- **"Collinear in my figure" isn't a proof.** Diagrams are often accidentally isosceles; drag the vertices in the tour's figure to break symmetry.
- **The nine-point circle has radius $\frac R2$, not $\frac r2$** or anything involving the incircle.

## 9. Simulation

[`sims/centres.py`](sims/centres.py) computes every centre and radius of the $13$–$14$–$15$ triangle exactly with fractions, then checks on thousands of random triangles: concurrency of the four line families, $H = A + B + C$ with $O = 0$, $OH^2 = 9R^2 - \sum a^2$, the nine-point circle, the reflections of $H$, the incentre–excentre lemma, Euler's formula, Feuerbach's tangencies and the exercises' identities.

## 12. Connections

- **← <Ref to="math/geometry/euclidean-geometry">Euclidean geometry</Ref>:** loci, congruence, parallelograms and angle chasing.
- **← <Ref to="math/geometry/circles">circles</Ref>:** the inscribed-angle theorem, Thales and power of a point.
- **← <Ref to="math/geometry/trigonometry">trigonometry</Ref>:** the sine rule and half-angle formulas give $R$, $r$, $AI$ and $LB$.
- **→ <a href="/math/geometry/ceva-and-menelaus/">Ceva and Menelaus</a>:** a uniform criterion for concurrency, including the Gergonne and Nagel points.
- **→ <a href="/math/geometry/cyclic-quadrilaterals/">cyclic quadrilaterals</a>:** the Simson line of a point on the circumcircle and its relation to $H$.

## Further reading

- **Coxeter and Greitzer, *Geometry Revisited*, ch. 1.** The classical centres, Euler line and nine-point circle.
- **Evan Chen, *Euclidean Geometry in Mathematical Olympiads*, chs. 1–4.** The modern olympiad toolkit, with the incentre–excentre lemma front and centre.
- **Johnson, *Advanced Euclidean Geometry*.** Feuerbach's theorem and hundreds of further properties.

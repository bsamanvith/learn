# Euclidean geometry: shapes, triangles and proof

The tour added up a triangle's angles using a parallel line, matched triangles by congruence and similarity, rearranged four triangles to prove Pythagoras, built areas from triangles, and stepped through straightedge-and-compass constructions. This text sets out the assumptions and proves the results in order: vertical and alternate angles, the angle sum, the isosceles triangle theorem, the triangle inequality, the intercept theorem and similarity, Pythagoras and its converse, area formulas including Heron's, the polygon angle sum, and why the constructions work.

Notation: $AB$ is the segment (or its length), $\angle ABC$ the angle at $B$, $\triangle ABC$ the triangle, $[ABC]$ its area, $\cong$ congruent, $\sim$ similar, $\parallel$ parallel, $\perp$ perpendicular.

## 1. Hook: the first proofs

Egyptian and Babylonian surveyors knew many geometric facts as recipes. The Greeks asked *why*, and answered by deduction: start from a few statements everyone accepts and derive the rest by pure logic. Euclid's *Elements* (around 300 BC) organised this into 13 books, and its style (definitions, axioms, propositions, proofs) is still the shape of every mathematics paper. Learning geometry this way is learning <Ref to="math/proof/logic-and-proof">how proof works</Ref> on objects you can draw.

It's also useful. Similar triangles measure what you can't reach (heights, distances to ships, the size of the Earth), Pythagoras is the distance formula behind every norm in machine learning, and the question "what can be built from these tools?" turned into Galois theory.

## 2. Intuition: what stays the same

**Moving a shape doesn't change it.** Slide, turn or flip a triangle and its sides and angles stay the same. *Congruence* says when two triangles are copies in this sense, and the criteria (SSS, SAS, ASA) say how little you need to check.

**Scaling changes lengths but not angles.** Blow a photo up by a factor 2: every length doubles, every angle stays put, every area quadruples. *Similarity* is "same shape", and its key fact is that it can be detected from angles alone.

**Parallel lines carry angles.** A line crossing two parallels meets them at the same angle, so angles can be transported along a parallel. That is why a triangle's angles, transported to one corner, fill a straight line.

**Area is additive.** Cut a shape into pieces and rearrange them: the area doesn't change. Most area formulas, and the rearrangement proof of Pythagoras, are this one idea.

## 3. Definition

We work in the plane with points, lines, distances and angles, taking these as the starting assumptions (a modern repair of Euclid's, in the spirit of Hilbert):

1. **Incidence.** Two distinct points lie on exactly one line.
2. **Measurement.** Segments have lengths and angles have sizes in degrees; angles on a straight line add to $180°$, and angles around a point to $360°$.
3. **SAS.** If two triangles have two sides and the included angle equal, they are congruent: all corresponding sides and angles are equal.
4. **Parallel postulate (Playfair).** Through a point not on a line $\ell$ there is exactly one line parallel to $\ell$ (not meeting it).
5. **Area.** Polygons have areas; congruent figures have equal areas; areas of non-overlapping pieces add; a rectangle has area length × width.

**Transversal angles.** A line $t$ crossing lines $\ell$ and $m$ makes eight angles. A pair on opposite sides of $t$, between $\ell$ and $m$, are *alternate*; a pair in matching positions at the two crossings are *corresponding*.

**Similar.** $\triangle ABC \sim \triangle A'B'C'$ if corresponding angles are equal and $\frac{A'B'}{AB} = \frac{B'C'}{BC} = \frac{C'A'}{CA}$.

**Constructible.** A point is constructible from given points if it can be obtained by repeatedly intersecting lines through two known points and circles centred at a known point through another known point.

## 4. Worked examples

### (a) Angle chasing

In $\triangle ABC$, $\angle A = 47°$ and $\angle B = 68°$, so $\angle C = 65°$, and the exterior angle at $C$ is $115° = 47° + 68°$. If $AB = AC$ and $\angle A = 40°$, the base angles are each $\frac{180° - 40°}2 = 70°$.

### (b) Similar triangles

Friend $1.8$ m, shadow $1.2$ m; tree shadow $14$ m. The triangles are similar (each has a right angle and the same angle of elevation of the sun), so $h = 14\cdot\frac{1.8}{1.2} = 21$ m.

In a right triangle with legs $6, 8$ and hypotenuse $10$, the altitude to the hypotenuse has length $\frac{6\cdot8}{10} = 4.8$ and cuts it into $\frac{36}{10} = 3.6$ and $\frac{64}{10} = 6.4$.

### (c) Pythagoras

A ladder $5$ m long with its foot $1.4$ m from a wall reaches $\sqrt{25 - 1.96} = 4.8$ m up. A $16{:}9$ screen with a 65-inch diagonal is $65\cdot\frac{16}{\sqrt{337}} = 56.65$ inches wide and $31.87$ high. Pythagorean triples: $(m^2 - n^2, 2mn, m^2 + n^2)$ for $m > n > 0$, e.g. $m = 2, n = 1$ gives $3, 4, 5$; $m = 3, n = 2$ gives $5, 12, 13$; $m = 4, n = 1$ gives $15, 8, 17$.

### (d) Areas

| shape | area |
|---|---|
| parallelogram, base $b$, height $h$ | $bh$ |
| triangle | $\frac12bh$ |
| trapezium, parallel sides $a, b$ | $\frac12(a + b)h$ |
| triangle with sides $13, 14, 15$ (Heron) | $84$ |
| regular hexagon of side $1$ | $\frac{3\sqrt3}2 = 2.598$ |

The $13, 14, 15$ triangle has height $\frac{2\cdot84}{14} = 12$ onto the side $14$, which splits it into $5$ and $9$: two Pythagorean triangles $5, 12, 13$ and $9, 12, 15$ glued together.

## 5. Faded example

Prove that the diagonals of a parallelogram bisect each other.

1. In parallelogram $ABCD$ let the diagonals meet at $O$. Since $AB \parallel DC$, the alternate angles $\angle OAB = \angle \underline{\quad}$ and $\angle OBA = \angle \underline{\quad}$.
2. Opposite sides of a parallelogram are equal: $AB = \underline{\quad}$.
3. So $\triangle OAB \cong \triangle OCD$ by $\underline{\quad}$, and therefore $OA = \underline{\quad}$, $OB = \underline{\quad}$.

<details><summary>Check</summary>

1. $\angle OCD$ and $\angle ODC$ (transversals $AC$ and $BD$ of the parallels $AB$, $DC$).
2. $AB = CD$ (the diagonal $AC$ splits the parallelogram into $\triangle ABC \cong \triangle CDA$ by ASA, using alternate angles from both pairs of parallels).
3. ASA; $OA = OC$ and $OB = OD$.
</details>

## 6. Quick checks

1. Two parallel lines are crossed by a transversal making an angle of $73°$. What are the other seven angles?
2. A right triangle has legs $9$ and $40$. Find the hypotenuse.
3. Are all equilateral triangles similar? All isosceles triangles?
4. What is the sum of the exterior angles of any convex polygon?

<details><summary>Answers</summary>

1. Four are $73°$ and four are $107°$.
2. $41$.
3. Yes (all angles $60°$); no (the apex angle can be anything).
4. $360°$: at each vertex, interior plus exterior is $180°$, so the exterior angles add to $180n - (n - 2)180 = 360$.
</details>

## 7. Theory

**Theorem 1 (vertical angles).** When two lines cross, opposite angles are equal.

*Proof.* If the angles are $x, y, x', y'$ in order around the crossing, then $x + y = 180° = y + x'$ (angles on a line), so $x = x'$. $\square$

**Theorem 2 (parallels and transversals).** A transversal of two lines makes equal alternate angles if and only if the lines are parallel. Equivalently for corresponding angles.

*Proof.* ($\Leftarrow$, no parallel postulate needed.) Suppose alternate angles are equal but the lines meet at $P$ on one side of $t$. They form a triangle with $t$ whose exterior angle at one crossing equals the interior angle at the other, contradicting the exterior angle inequality (an exterior angle exceeds each opposite interior angle, which follows from SAS; see Kiselev §45). So the lines are parallel.

($\Rightarrow$) Let $\ell \parallel m$ and $t$ cross them at $A \in \ell$, $B \in m$. By ($\Leftarrow$), the line $\ell'$ through $A$ making alternate angles with $m$ equal is parallel to $m$. By the parallel postulate there is only one parallel to $m$ through $A$, so $\ell' = \ell$. $\square$

Corresponding angles follow by vertical angles (Theorem 1).

**Theorem 3 (angle sum).** The angles of a triangle add to $180°$. An exterior angle equals the sum of the two opposite interior angles.

*Proof.* In $\triangle ABC$ draw the line through $C$ parallel to $AB$ (it exists and is unique). The angles it makes with $CA$ and $CB$ are alternate angles to $\angle A$ and $\angle B$, so they equal them (Theorem 2). Together with $\angle C$ they make a straight angle: $\angle A + \angle B + \angle C = 180°$. The exterior angle at $B$ is $180° - \angle B = \angle A + \angle C$. $\square$

**Theorem 4 (congruence criteria).** Triangles are congruent if they agree in (SAS) two sides and the included angle, (ASA) two angles and the included side, or (SSS) three sides. By Theorem 3, AAS (two angles and any corresponding side) reduces to ASA.

*Proof.* SAS is an axiom. ASA: suppose $\angle A = \angle A'$, $\angle B = \angle B'$, $AB = A'B'$. Mark $D$ on ray $AC$ with $AD = A'C'$. By SAS, $\triangle ABD \cong \triangle A'B'C'$, so $\angle ABD = \angle B' = \angle ABC$. The rays $BD$ and $BC$ make the same angle with $BA$ on the same side, so they coincide, and $D$ (on both ray $AC$ and ray $BC$) is $C$. SSS: place $\triangle A'B'C'$ with $A'B'$ on $AB$ and $C'$ on the other side of $AB$ from $C$; call that point $C''$. Then $AC = AC''$ and $BC = BC''$ make $\triangle ACC''$ and $\triangle BCC''$ isosceles; by Theorem 5 their base angles are equal, and adding (or subtracting) gives $\angle ACB = \angle AC''B$. Now SAS applies. $\square$

**SSA fails.** With $b = 5$, $a = 4$ and $\angle A = 40°$, two triangles fit, with $c \approx 6.21$ and $c \approx 1.45$ (the <a href="/math/geometry/trigonometry/">sine rule</a> computes them).

**Theorem 5 (isosceles triangles).** In $\triangle ABC$, $AB = AC$ if and only if $\angle B = \angle C$.

*Proof.* ($\Rightarrow$) $\triangle ABC$ and $\triangle ACB$ (the same triangle, listed in another order) have $AB = AC$, $AC = AB$ and the shared angle $A$: congruent by SAS, so $\angle B = \angle C$. (This is Pappus' slick version of Euclid I.5.) ($\Leftarrow$) The same correspondence with ASA. $\square$

**Theorem 6 (triangle inequality).** In any triangle, $AB + BC > AC$. The longer side is opposite the larger angle.

*Proof.* First the second claim: if $AC > AB$, mark $D$ on $AC$ with $AD = AB$. Then $\angle ABC > \angle ABD = \angle ADB$ (isosceles), and $\angle ADB > \angle C$ (exterior angle of $\triangle DBC$). So $\angle B > \angle C$. For the inequality, extend $AB$ past $B$ to $D$ with $BD = BC$. In $\triangle ACD$, $\angle ACD > \angle BCD = \angle D$, so $AD > AC$, and $AD = AB + BC$. $\square$

This is the property that makes distance a *metric*, and every norm in linear algebra is required to satisfy it.

**Theorem 7 (intercept theorem).** If a line parallel to $BC$ meets $AB$ at $D$ and $AC$ at $E$, then $\frac{AD}{DB} = \frac{AE}{EC}$, and so $\frac{AD}{AB} = \frac{AE}{AC}$.

*Proof (Euclid VI.2, by areas).* Triangles $DEB$ and $DEC$ share the base $DE$ and have equal heights, because $B$ and $C$ lie on a line parallel to $DE$. So $[DEB] = [DEC]$. Triangles with the same height have areas in the ratio of their bases, so $\frac{[ADE]}{[DEB]} = \frac{AD}{DB}$ (common vertex $E$) and $\frac{[ADE]}{[DEC]} = \frac{AE}{EC}$ (common vertex $D$). The left sides are equal. $\square$

**Theorem 8 (AA similarity).** If two triangles have two angles equal, they are similar.

*Proof.* By Theorem 3 all three angles are equal. Place $\triangle A'B'C'$ so $A' = A$ and $B'$ on ray $AB$, $C'$ on ray $AC$. Equal corresponding angles at $B$ and $B'$ make $B'C' \parallel BC$ (Theorem 2). Theorem 7 gives $\frac{AB'}{AB} = \frac{AC'}{AC}$, and the same argument at vertex $B$ gives the ratio for the third side. $\square$

The converse (SSS similarity) also holds: proportional sides force equal angles.

**Theorem 9 (Pythagoras).** If $\angle C = 90°$ in $\triangle ABC$, then $a^2 + b^2 = c^2$. Conversely, if $a^2 + b^2 = c^2$ then $\angle C = 90°$.

*Proof 1 (rearrangement, the tour).* In a square of side $a + b$, four copies of the triangle leave a square of side $c$ (its corners are right angles because the two acute angles of the triangle add to $90°$). Rearranged, they leave squares of sides $a$ and $b$. Equal areas: $c^2 = a^2 + b^2$.

*Proof 2 (similarity).* Drop the altitude from $C$ to $H$ on $AB$. Triangles $ACH$, $ABC$ and $CBH$ share angles (each has a right angle and one of $\angle A$, $\angle B$), so they're similar. From $\triangle ACH \sim \triangle ABC$, $\frac{AH}b = \frac bc$, so $b^2 = c\cdot AH$; likewise $a^2 = c\cdot HB$. Adding, $a^2 + b^2 = c(AH + HB) = c^2$.

*Converse.* Build a right triangle with legs $a, b$. Its hypotenuse is $\sqrt{a^2 + b^2} = c$, so it is congruent to $\triangle ABC$ by SSS, and the angle opposite $c$ is right. $\square$

Proof 2 also gives $CH^2 = AH\cdot HB$ (the altitude is the geometric mean), which is the semicircle construction of $\sqrt{ab}$ in <a href="/math/precalculus/algebra-and-equations/">AM–GM</a>.

**Theorem 10 (areas).** A parallelogram has area $bh$, a triangle $\frac12bh$, a trapezium $\frac12(a + b)h$. A triangle with sides $a, b, c$ and $s = \frac{a + b + c}2$ has area $\sqrt{s(s - a)(s - b)(s - c)}$ (Heron).

*Proof.* Cutting a right triangle off one end of a parallelogram and moving it to the other end gives a rectangle $b \times h$ (the pieces are congruent by ASA). Two copies of a triangle form a parallelogram, and a trapezium is two triangles with heights $h$ on bases $a$ and $b$. For Heron, put the foot of the altitude $h$ onto $c$ at distance $x$ from the endpoint of $b$: $b^2 - x^2 = h^2 = a^2 - (c - x)^2$ gives $x = \frac{b^2 + c^2 - a^2}{2c}$. Then $16[ABC]^2 = 4c^2h^2 = 4b^2c^2 - (b^2 + c^2 - a^2)^2$, which factors as a difference of squares twice into $(a + b + c)(-a + b + c)(a - b + c)(a + b - c) = 16s(s - a)(s - b)(s - c)$. $\square$

**Theorem 11 (polygon angles).** The interior angles of a convex $n$-gon add to $(n - 2)\cdot180°$; each angle of a regular $n$-gon is $\frac{(n - 2)180°}n$.

*Proof.* The diagonals from one vertex cut it into $n - 2$ triangles whose angles together make up exactly the polygon's angles. $\square$

**Theorem 12 (the constructions work).** The perpendicular bisector, angle bisector, equilateral triangle and hexagon of the tour are correct.

*Proof.* Perpendicular bisector: $X$ and $Y$ are each at distance $AB$ from both $A$ and $B$. $\triangle AXY \cong \triangle BXY$ (SSS), so $XY$ bisects $\angle AXB$; then $\triangle AXM \cong \triangle BXM$ (SAS) gives $AM = MB$ and equal angles at $M$ adding to $180°$, so $90°$ each. Angle bisector: $\triangle OXZ \cong \triangle OYZ$ (SSS). Equilateral triangle: both circles have radius $AB$. Hexagon: each step makes an equilateral triangle with $O$, and six angles of $60°$ fill $360°$. $\square$

### Going deeper

**Constructible numbers.** Starting from a segment of length $1$, the constructible lengths are exactly those obtained from $1$ by $+, -, \times, \div$ and square roots. (Lines and circles meet at solutions of linear and quadratic equations.) Such a number is a root of an integer polynomial whose degree is a power of $2$. Trisecting $60°$ would construct $\cos20°$, a root of the irreducible cubic $8x^3 - 6x - 1 = 0$; doubling the cube would construct $\sqrt[3]2$, a root of $x^3 - 2$. Degree $3$ isn't a power of $2$, so neither is possible (Wantzel, 1837). Squaring the circle needs $\sqrt\pi$, but $\pi$ is transcendental (Lindemann, 1882). A regular $n$-gon is constructible exactly when $n$ is a power of 2 times distinct Fermat primes $2^{2^k} + 1$ (3, 5, 17, 257, 65537): Gauss and Wantzel.

**Is the parallel postulate necessary?** For 2000 years mathematicians tried to prove it from the other axioms. In the 1820s Bolyai and Lobachevsky built a consistent geometry where it fails: through a point there are infinitely many parallels, and triangle angle sums are less than $180°$ by an amount proportional to the area. So the angle sum is equivalent to the parallel postulate (given the other axioms), and measuring it is a way to detect curvature: Gauss is said to have measured a triangle of mountain peaks to check.

**Euclid's gaps.** Euclid's proof of I.1 assumes the two circles meet, which needs a continuity axiom he never stated; his SAS "proof" moves one triangle onto the other, which isn't justified by his axioms. Hilbert's *Foundations of Geometry* (1899) fixed these with 20 axioms. The modern view, in <Ref to="math/geometry/euclidean-and-affine">Euclidean and affine geometry</Ref>, defines the plane as $\mathbb R^2$ with the dot product; congruences are then the isometries, and every theorem here becomes a computation.

## 8. Pitfalls

- **Proving from the picture.** A diagram can mislead: the classic "proof" that every triangle is isosceles works only because the figure puts a point inside the triangle that is really outside. Every step must follow from what's been proved.
- **SSA and AAA.** Neither gives congruence: SSA can give two triangles, AAA only similarity.
- **Using the converse without saying so.** "$a^2 + b^2 = c^2$, so the angle is right" uses the converse of Pythagoras, which needs its own proof.
- **Similar areas.** Scaling lengths by $k$ scales areas by $k^2$ and volumes by $k^3$, not by $k$.
- **Height must be perpendicular.** In $\frac12bh$, $h$ is the perpendicular distance to the line containing the base, which can fall outside an obtuse triangle.

## 9. Simulation

[`sims/euclid.py`](sims/euclid.py) checks the shadow height, angle chasing, the altitude of the $6, 8, 10$ triangle, the ladder and screen, generates Pythagorean triples from $(m, n)$ and checks them, verifies the rearrangement areas for many $a, b$, Heron's formula against the shoelace area for random triangles, the $13, 14, 15$ split, the hexagon area, the regular polygon angles and the three regular tilings, the two SSA triangles, and that $\cos20°$ solves $8x^3 - 6x - 1 = 0$ with no rational root.

## 12. Connections

- **← <Ref to="math/proof/logic-and-proof">logic and proof</Ref>:** direct proof, contradiction (Theorem 2) and the converse (Theorem 9).
- **→ <a href="/math/geometry/circles/">circles</a>:** inscribed angles and tangents are proved with isosceles triangles and the angle sum.
- **→ <a href="/math/geometry/trigonometry/">trigonometry</a>:** similarity makes the ratios $\frac{\text{opposite}}{\text{hypotenuse}}$ depend only on the angle.
- **→ <a href="/math/geometry/coordinate-geometry/">coordinate geometry</a>:** Pythagoras becomes the distance formula.
- **→ <Ref to="math/geometry/euclidean-and-affine">Euclidean and affine geometry</Ref>:** the same theorems from vectors and the dot product.

## Further reading

- **Jacobs, *Geometry: Seeing, Doing, Understanding*.** A gentle, proof-based school course.
- **Kiselev, *Planimetry* (trans. Givental).** Concise and rigorous; the best single school geometry book.
- **Euclid, *Elements*, Book I, with Joyce's online commentary.** Read I.1–I.47 to see the chain from axioms to Pythagoras.
- **Coxeter and Greitzer, *Geometry Revisited*.** What comes next: Ceva, Menelaus, the nine-point circle.

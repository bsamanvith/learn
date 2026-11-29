# Ceva and Menelaus: concurrence and collinearity

The tour found that cevians trisecting the sides cut out a seventh of the triangle, proved Ceva's theorem with areas and Menelaus' theorem with perpendiculars, translated Ceva into angles, and introduced mass points and Routh's formula. This text sets up signed ratios properly, proves both theorems and their converses in full, derives trigonometric Ceva, mass points and Routh's theorem, and collects the standard applications: the classical concurrence points, harmonic conjugates, Desargues' theorem and Monge's theorem.

Notation: triangle $ABC$ with $a = BC$, $b = CA$, $c = AB$ and semiperimeter $s$. $D$, $E$, $F$ are points on the lines $BC$, $CA$, $AB$, and we abbreviate $x = \frac{BD}{DC}$, $y = \frac{CE}{EA}$, $z = \frac{AF}{FB}$. $[XYZ]$ is the area of triangle $XYZ$.

## 1. Hook: arithmetic instead of pictures

"Prove that three lines meet" and "prove that three points are collinear" are the two most common shapes of an olympiad geometry problem. Pictures can suggest them but never prove them. Ceva and Menelaus convert each into checking that a product of three numbers is $1$ or $-1$, and those numbers usually come from similar triangles, the angle bisector theorem, tangent lengths or the sine rule.

Both theorems are also the first appearance of an idea that runs through the rest of geometry: assign numbers (ratios, masses, coordinates) to points so that incidence becomes algebra. Mass points are barycentric coordinates in disguise, and Menelaus is the engine behind Desargues' theorem in projective geometry.

## 2. Intuition: ratios as areas and as balances

**Areas.** Two triangles with the same apex and bases on one line have areas in the ratio of their bases. That turns $\frac{BD}{DC}$ into a ratio of areas, and areas of the pieces around a common point cancel when you go round the triangle.

**Balances.** If masses $\beta$ at $B$ and $\gamma$ at $C$ balance at $D$, then $\beta\cdot BD = \gamma\cdot DC$. Putting masses at all three vertices, the centre of mass lies on all three cevians to the balance points, so they meet. Ceva's condition is exactly the condition that three pairwise balance points come from one set of masses.

**Signs.** A point outside segment $BC$ still divides it, externally. Giving $\frac{BD}{DC}$ a negative sign there makes each ratio determine the point uniquely and lets one formula cover every configuration.

## 3. Definition

**Signed ratio.** For distinct $B$, $C$ and a point $D \ne C$ on line $BC$, $\frac{BD}{DC}$ is the real number $\lambda$ with $D - B = \lambda(C - D)$. It's positive iff $D$ is strictly between $B$ and $C$, and $D = \frac{B + \lambda C}{1 + \lambda}$, so each $\lambda \ne -1$ gives exactly one point. The value $\lambda = -1$ corresponds to the point at infinity of the line.

**Cevian.** A line through a vertex and a point of the opposite side line (other than the vertices).

**Transversal.** A line not through any vertex, meeting all three side lines.

**Barycentric coordinates.** $P = \frac{\alpha A + \beta B + \gamma C}{\alpha + \beta + \gamma}$ is written $(\alpha : \beta : \gamma)$; the coordinates are defined up to a common factor, and normalized ones have $\alpha + \beta + \gamma = 1$.

## 4. Worked examples

### (a) The classical points by Ceva

Medians: $x = y = z = 1$. Angle bisectors: by the angle bisector theorem $x = \frac cb$, $y = \frac ac$, $z = \frac ba$, product $1$. Altitudes: $x = \frac{c\cos B}{b\cos C}$, and the product telescopes. Gergonne point: the incircle touches $BC$ at $D$ with $BD = s - b$, $DC = s - c$, so $x = \frac{s - b}{s - c}$ and the product is $1$. Nagel point: the excircle opposite $A$ touches $BC$ with $BD = s - c$, $DC = s - b$; again the product is $1$.

### (b) A mass-point computation

$F$ on $AB$ with $AF : FB = 1 : 2$ and $D$ on $BC$ with $BD : DC = 3 : 1$; $AD$ and $CF$ meet at $P$. Choose masses with $\frac{AF}{FB} = \frac\beta\alpha = \frac12$ and $\frac{BD}{DC} = \frac\gamma\beta = 3$: $\alpha = 2$, $\beta = 1$, $\gamma = 3$. Then $\frac{AP}{PD} = \frac{\beta + \gamma}\alpha = 2$ and $\frac{CP}{PF} = \frac{\alpha + \beta}\gamma = 1$. The third cevian through $P$ meets $CA$ at $E$ with $\frac{CE}{EA} = \frac\alpha\gamma = \frac23$.

### (c) Menelaus with an external point

A line crosses $AB$ at $F$ with $AF : FB = 2 : 3$ and crosses line $BC$ beyond $C$ at $D$ with $BD = 2\,CD$, so $x = -2$, $z = \frac23$. Menelaus: $y = \frac{-1}{xz} = \frac34$. The line crosses $CA$ internally, at $\frac37$ of the way from $C$.

### (d) Routh with $x = y = z = 2$

$\frac{(8 - 1)^2}{(4 + 2 + 1)^3} = \frac{49}{343} = \frac17$, the tour's puzzle.

## 5. Faded example

Prove the converse of Menelaus: if $xyz = -1$ then $D$, $E$, $F$ are collinear.

1. $E \ne F$, since they lie on different side lines and neither is $A$. Let line $EF$ meet line $BC$ at $D'$ (it isn't parallel to $BC$, else $\frac{CE}{EA} = \underline{\quad}$, forcing $x = -1$, impossible).
2. Menelaus for $D'$, $E$, $F$ gives $\frac{BD'}{D'C}\cdot y\cdot z = \underline{\quad}$.
3. So $\frac{BD'}{D'C} = x$, and since a signed ratio determines the point, $D' = D$.

<details><summary>Check</summary>

1. If $EF \parallel BC$ then $\frac{CE}{EA} = \frac{BF}{FA}$ by similar triangles, i.e. $yz = 1$, and $xyz = -1$ would force $x = -1$, which no point of line $BC$ has.
2. $-1$.
</details>

## 6. Quick checks

1. If $D$ is the midpoint of $BC$, what is $x$? If $D$ is at infinity?
2. Can three cevians through an interior point have a negative ratio?
3. For which $\alpha, \beta, \gamma$ is $P = (\alpha : \beta : \gamma)$ inside the triangle?
4. Three cevians are parallel. What does Ceva's product equal?

<details><summary>Answers</summary>

1. $1$; $-1$ (the limit as $D$ runs off along the line).
2. No: an interior point gives three interior feet, all ratios positive.
3. All three of the same sign (and none zero).
4. $1$: parallel cevians meet at infinity, and Ceva's theorem includes this case (exercise CM.11).
</details>

## 7. Theory

**Theorem 1 (Ceva).** Let $D$, $E$, $F$ lie on the lines $BC$, $CA$, $AB$, none at a vertex. The lines $AD$, $BE$, $CF$ are concurrent or all parallel if and only if $xyz = 1$.

*Proof.* Suppose they meet at $P$, not on a side line. For any point $Q$ on line $AD$, the triangles $QBD$ and $QDC$ have bases on $BC$ and a common apex, so with signed areas $\frac{BD}{DC} = \frac{[QBD]}{[QDC]}$. Taking $Q = A$ and $Q = P$ and subtracting (the ratio of differences equals the common ratio) gives $x = \frac{[PAB]}{[PCA]}$, using signed areas oriented consistently. Likewise $y = \frac{[PBC]}{[PAB]}$ and $z = \frac{[PCA]}{[PBC]}$; the product is $1$. If the cevians are parallel, $x = \frac{BD}{DC}$ and by similar triangles $y = \frac{CB}{BD}$, $z = \frac{DC}{CB}$ (signed, with $D$, $B$, $C$ on one line), so again $xyz = 1$.

Conversely, suppose $xyz = 1$. If $BE$ and $CF$ meet at $P$, let $AP$ meet $BC$ at $D'$ (if $AP \parallel BC$, apply the parallel case to get $x = -1$, which no point has). The forward direction gives $\frac{BD'}{D'C}\,yz = 1$, so $\frac{BD'}{D'C} = x$ and $D' = D$. If $BE \parallel CF$, the line through $A$ parallel to them meets $BC$ at a point with ratio $x$ by the parallel case, so it is $AD$. $\square$

**Theorem 2 (Menelaus).** Let $D$, $E$, $F$ lie on the lines $BC$, $CA$, $AB$, none at a vertex. They are collinear if and only if $xyz = -1$.

*Proof.* Suppose they lie on a line $\ell$, and let $h_A$, $h_B$, $h_C$ be signed distances from the vertices to $\ell$ (positive on one side). $D$ lies between $B$ and $C$ iff $h_B$ and $h_C$ have opposite signs, and by similar triangles $\frac{BD}{DC} = -\frac{h_B}{h_C}$. Multiplying the three, $xyz = -\frac{h_B}{h_C}\cdot\frac{h_C}{h_A}\cdot\frac{h_A}{h_B} = -1$. The converse is the faded example. $\square$

**Theorem 3 (ratio lemma).** If $D$ is on line $BC$, then $\frac{BD}{DC} = \frac{AB\sin\angle BAD}{AC\sin\angle DAC}$ (with signed angles, or for $D$ on the segment).

*Proof.* $\frac{BD}{DC} = \frac{[ABD]}{[ADC]} = \frac{\frac12AB\cdot AD\sin\angle BAD}{\frac12AD\cdot AC\sin\angle DAC}$. $\square$

**Theorem 4 (trigonometric Ceva).** For $D$, $E$, $F$ on the sides, $AD$, $BE$, $CF$ concur iff $\frac{\sin\angle BAD}{\sin\angle DAC}\cdot\frac{\sin\angle CBE}{\sin\angle EBA}\cdot\frac{\sin\angle ACF}{\sin\angle FCB} = 1$.

*Proof.* By Theorem 3, $xyz$ equals this product times $\frac{AB}{AC}\cdot\frac{BC}{BA}\cdot\frac{CA}{CB} = 1$. Apply Theorem 1. $\square$

**Corollary (isogonal conjugates).** If $AD$, $BE$, $CF$ concur at $P$, their reflections in the bisectors of angles $A$, $B$, $C$ concur at a point $P^*$, the isogonal conjugate of $P$. In barycentrics, $(\alpha : \beta : \gamma)^* = \left(\frac{a^2}\alpha : \frac{b^2}\beta : \frac{c^2}\gamma\right)$.

*Proof.* Reflection swaps $\angle BAD$ and $\angle DAC$, so each factor of the product in Theorem 4 is inverted, and $1$ stays $1$. For the formula: the cevian from $A$ through $(\alpha : \beta : \gamma)$ meets $BC$ with ratio $\frac\gamma\beta$, so by Theorem 3, $\frac{\sin\angle BAD}{\sin\angle DAC} = \frac{b\gamma}{c\beta}$. The reflected cevian $AD^*$ has the two angles swapped, so $\frac{BD^*}{D^*C} = \frac cb\cdot\frac{c\beta}{b\gamma} = \frac{c^2/\gamma}{b^2/\beta}$, which is the ratio for the point $\left(\frac{a^2}\alpha : \frac{b^2}\beta : \frac{c^2}\gamma\right)$. The same holds at $B$ and $C$. $\square$

**Theorem 5 (mass points).** If $\alpha + \beta + \gamma \ne 0$ and none of $\alpha, \beta, \gamma$ is $0$, the cevians through $P = (\alpha : \beta : \gamma)$ meet the sides at $D = (0 : \beta : \gamma)$, $E = (\alpha : 0 : \gamma)$, $F = (\alpha : \beta : 0)$, so $x = \frac\gamma\beta$, $y = \frac\alpha\gamma$, $z = \frac\beta\alpha$, and $\frac{AP}{PD} = \frac{\beta + \gamma}\alpha$. Every point not on a side line arises this way.

*Proof.* $P = \frac{\alpha A + (\beta + \gamma)D}{\alpha + \beta + \gamma}$ with $D = \frac{\beta B + \gamma C}{\beta + \gamma}$, so $P$ is on line $AD$, dividing it in the ratio $\frac{AP}{PD} = \frac{\beta + \gamma}\alpha$, and $D$ divides $BC$ in the ratio $\frac\gamma\beta$ by the definition of a signed ratio. Any point $P$ in the plane can be written as an affine combination of $A$, $B$, $C$, which gives its coordinates. $\square$

**Theorem 6 (Routh).** With $x, y, z$ as above, the triangle bounded by $AD$, $BE$, $CF$ has area $\frac{(xyz - 1)^2}{(xy + x + 1)(yz + y + 1)(zx + z + 1)}[ABC]$.

*Proof.* In barycentrics $D = (0 : 1 : x)$, $E = (y : 0 : 1)$, $F = (1 : z : 0)$. Line $AD$ consists of the points $(t : 1 : x)$ and line $BE$ of the points $(y : u : 1)$; they share $(xy : 1 : x)$. Cycling $A \to B \to C$ and $x \to y \to z$ gives $BE \cap CF = (y : yz : 1)$ and $CF \cap AD = (1 : z : zx)$. For normalized barycentric points the area ratio is the determinant of the $3\times3$ matrix of coordinates, because the map from coordinates to the plane is affine and sends the standard simplex to $ABC$. So the ratio is
$$\frac{1}{(xy + x + 1)(yz + y + 1)(zx + z + 1)}\det\begin{pmatrix}xy & 1 & x\\ y & yz & 1\\ 1 & z & zx\end{pmatrix},$$
and expanding along the first row, the determinant is $xy(xyz^2 - z) - (xyz - 1) + x(yz - yz) = (xyz - 1)^2$. $\square$

### Going deeper

**Harmonic conjugates.** If $AD$, $BE$, $CF$ concur and line $EF$ meets $BC$ at $D'$, then Ceva gives $xyz = 1$ and Menelaus gives $\frac{BD'}{D'C}yz = -1$, so $\frac{BD'}{D'C} = -\frac{BD}{DC}$: $D$ and $D'$ divide $BC$ internally and externally in the same ratio. The four points $B, C; D, D'$ form a *harmonic range*, the central object of projective geometry (CM.9).

**Desargues and Monge.** Menelaus applied three times proves Desargues' theorem (CM.14). Applied to the three centres of similitude of three circles it proves Monge's theorem (CM.10).

**Cevian triangles and the Nagel line.** The Nagel point $(s - a : s - b : s - c)$, the centroid and the incentre are collinear with $IG : GN_a = 1 : 2$, because with normalized coordinates $I = \frac{(a, b, c)}{2s}$ and $N_a = \frac{(s - a, s - b, s - c)}s$, so $2I + N_a = \frac{(s, s, s)}s = 3G$. This "Nagel line" mirrors the Euler line.

**Spherical Menelaus.** On a sphere the theorem holds with $\sin$ of the arcs in place of lengths. That was Menelaus' purpose: it was the main tool of spherical astronomy until spherical trigonometry replaced it.

## 8. Pitfalls

- **Order of the ratios.** Go round the triangle consistently: $\frac{BD}{DC}\cdot\frac{CE}{EA}\cdot\frac{AF}{FB}$, each fraction starting where the previous ended. A scrambled product such as $\frac{BD}{DC}\cdot\frac{AE}{EC}\cdot\frac{AF}{FB}$ is meaningless.
- **Unsigned ratios lose information.** For two points of line $BC$, one inside and one outside, $\left|\frac{BD}{DC}\right|$ can be equal. Unsigned Ceva does not distinguish concurrence from collinearity: with absolute values both theorems read "$= 1$".
- **The converse needs the right configuration.** Unsigned Ceva's converse holds for three interior feet; with external feet, check the sign.
- **Mass points need consistent masses.** Masses chosen from two cevians determine the third; don't choose them independently for each.
- **Trig Ceva uses the angles at the vertices**, split by the cevian, not the angles at the feet.

## 9. Simulation

[`sims/ceva.py`](sims/ceva.py) checks Ceva and Menelaus with signed ratios on random triangles, cevians and transversals (including external points and parallel cevians), verifies the ratio lemma and trigonometric Ceva, compares Routh's formula with the area of the actual inner triangle, recomputes the worked examples and the exercises' numbers, and tests Desargues, Monge, the harmonic conjugate and the symmedian ratio $c^2 : b^2$.

## 12. Connections

- **← <Ref to="math/geometry/euclidean-geometry">Euclidean geometry</Ref>:** similar triangles, area ratios with a common height, and the angle bisector theorem.
- **← <Ref to="math/geometry/trigonometry">trigonometry</Ref>:** the area formula $\frac12bc\sin A$ gives the ratio lemma.
- **← <Ref to="math/geometry/triangle-centres">triangle centres</Ref>:** the classical centres are concurrent cevians, and $O$, $H$ are isogonal conjugates.
- **→ <a href="/math/geometry/cyclic-quadrilaterals/">cyclic quadrilaterals</a>:** Menelaus proves the Simson line and Miquel configurations collinear.
- **→ <a href="/math/geometry/projective-geometry/">projective geometry</a>:** harmonic ranges, cross-ratio and Desargues' theorem grow out of signed ratios.

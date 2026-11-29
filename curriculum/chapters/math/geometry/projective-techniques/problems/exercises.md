# Exercises: Projective techniques

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

Notation as in the text: $(A, B; C, D) = \frac{CA}{CB}\Big/\frac{DA}{DB}$ with signed lengths; polars are taken with respect to a circle $\omega$ with centre $O$ and radius $r$.

---

### PT.1 🟢 Computing cross-ratios
For the points $A, B, C, D = 0, 1, 3, 4$ on a number line, compute $(A, B; C, D)$, $(B, A; C, D)$ and $(C, D; A, B)$.

### PT.2 🟢 Harmonic conjugates
Find the harmonic conjugate of $3$ with respect to $0$ and $1$. Show that in general the harmonic conjugate of $c$ with respect to $0$ and $1$ is $\frac{c}{2c - 1}$, and say what happens for $c = \frac12$.

### PT.3 🟢 A polar
Find the polar of $P = (2, 1)$ with respect to the unit circle and the points of contact of the tangents from $P$. The line $y = x - 1$ through $P$ meets the circle at $X$, $Y$ and the polar at $Z$; find them and check that $(X, Y; P, Z) = -1$.

### PT.4 🟡 The midpoint criterion
Let $M$ be the midpoint of $CD$. Prove that $(A, B; C, D) = -1$ iff $MA\cdot MB = MC^2$ (signed). Check it on triangle $PAB$ with $PA = 4$, $PB = 6$, $AB = 5$, where $C$ and $D$ are the feet of the internal and external bisectors from $P$.

### PT.5 🟣 Projections are fractional linear
Put coordinates $t$ on a line $\ell$ and $s$ on a line $m$. Show that central projection from a point $V$ (on neither line) sends $t$ to $s = \frac{\alpha t + \beta}{\gamma t + \delta}$ with $\alpha\delta - \beta\gamma \ne 0$, and verify directly that every such map preserves cross-ratios.

### PT.6 🟡 Polars on an axis
For the unit circle and $P = (p, 0)$ with $p > 1$, show the polar of $P$ is $x = \frac1p$, and check the harmonic property along the $x$-axis. Then check La Hire for $Q = (\frac1p, 5)$: find the polar of $Q$ and show it passes through $P$.

### PT.7 🟡 The complete quadrilateral
In triangle $B = (0, 0)$, $C = (4, 0)$, $A = (0, 4)$, the cevians through $P = (1, 1)$ meet the opposite sides at $D$, $E$, $F$. Find $D$, $E$, $F$ and $D' = EF \cap BC$, and verify $(B, C; D, D') = -1$. What is $D'$ when $P$ is the centroid?

### PT.8 🟡 Brocard by hand
Take $A = (1, 0)$, $B = (0, 1)$, $C = (-1, 0)$, $D = (\frac35, -\frac45)$ on the unit circle. Find $P = AC \cap BD$, $Q = AB \cap CD$, $R = AD \cap BC$ and check that each side of triangle $PQR$ is the polar of the opposite vertex, and that $O$ is its orthocentre.

### PT.9 🟡 Degenerate Pascal
Let $ABCD$ be a cyclic quadrilateral, $Q = AB \cap CD$ and $R = AD \cap BC$. Using Pascal for the hexagon $AABCCD$ (where the "side" $AA$ is the tangent at $A$), prove that the tangents at $A$ and $C$ meet on line $QR$. Do the same for the tangents at $B$ and $D$, and check both statements on the configuration of PT.8.

### PT.10 🔁 The orthic triangle
Let $AH_a$, $BH_b$, $CH_c$ be the altitudes of an acute triangle $ABC$ and $T = H_bH_c \cap BC$. Use exercise CM.9 of <a href="/math/geometry/ceva-and-menelaus/">Ceva and Menelaus</a> to show $(B, C; H_a, T) = -1$, and deduce that the altitude $AH_a$ bisects angle $H_bH_aH_c$.

### PT.11 🟣 Pappus by Menelaus
Let $A, C, E$ lie on one line and $B, D, F$ on another. Prove that $AB \cap DE$, $BC \cap EF$ and $CD \cap FA$ are collinear, by adapting the text's proof of Pascal.

### PT.12 🟣 Harmonic quadrilaterals
For four points $A, B, C, D$ on a circle, show that the cross-ratio seen from any fifth point of the circle has absolute value $\frac{CA\cdot DB}{CB\cdot DA}$ (chord lengths). Then prove that $(A, B; C, D) = -1$ on the circle iff the tangents at $A$ and $B$ meet on line $CD$ (or are parallel to it).

### PT.13 🔴 The butterfly
$M$ is the midpoint of a chord $PQ$ of a circle; chords $AB$ and $CD$ pass through $M$, and $AD$, $BC$ meet $PQ$ at $X$, $Y$. Prove that $M$ is the midpoint of $XY$, justifying every step of the cross-ratio argument from the tour.

### PT.14 🔴 Tangents with a straightedge
Given a drawn circle (centre not marked) and a point $P$ outside it, construct the two tangents from $P$ using only a straightedge. Prove the construction works.

### PT.15 💻 Numeric checks
Write a program that checks, for random configurations: invariance of the cross-ratio under central projection; La Hire and the harmonic property of polars; Brocard's theorem; Pascal's theorem for random (possibly crossed) hexagons; and the butterfly.

---

## Solutions

<details><summary>PT.1</summary>

$(A, B; C, D) = \frac{0 - 3}{1 - 3}\Big/\frac{0 - 4}{1 - 4} = \frac32\Big/\frac43 = \frac98$. Swapping $A$ and $B$ inverts each ratio, so $(B, A; C, D) = \frac89$. And $(C, D; A, B) = \frac{3 - 0}{4 - 0}\Big/\frac{3 - 1}{4 - 1} = \frac34\Big/\frac23 = \frac98$: in general $(A, B; C, D) = \frac{(A - C)(B - D)}{(B - C)(A - D)} = (C, D; A, B)$.
</details>

<details><summary>PT.2</summary>

We need $\frac{0 - d}{1 - d} = -\frac{0 - c}{1 - c}$, i.e. $\frac{d}{1 - d} = -\frac{c}{1 - c}$, so $d(1 - c) = -c(1 - d)$, $d - cd = -c + cd$, $d = \frac{c}{2c - 1}$. For $c = 3$: $d = \frac35$. For $c = \frac12$ (the midpoint) the denominator vanishes: the conjugate is the point at infinity.
</details>

<details><summary>PT.3</summary>

The polar is $X\cdot P = 1$: $2x + y = 1$. Substituting $y = 1 - 2x$ into $x^2 + y^2 = 1$ gives $5x^2 - 4x = 0$, so the contact points are $(0, 1)$ and $(\frac45, -\frac35)$. On $y = x - 1$: $x^2 + (x - 1)^2 = 1$ gives $x = 0, 1$, so $X = (0, -1)$, $Y = (1, 0)$; and $2x + x - 1 = 1$ gives $Z = (\frac23, -\frac13)$. Using the $x$-coordinate along the line ($X = 0$, $Y = 1$, $P = 2$, $Z = \frac23$): $\frac{0 - 2}{1 - 2}\Big/\frac{0 - 2/3}{1 - 2/3} = \frac{2}{-2} = -1$.
</details>

<details><summary>PT.4</summary>

Put $M = 0$, $C = c$, $D = -c$, $A = a$, $B = b$. Then $(A, B; C, D) = -1$ reads $\frac{a - c}{b - c} = -\frac{a + c}{b + c}$, i.e. $(a - c)(b + c) = -(a + c)(b - c)$. Expanding, $ab + ac - bc - c^2 = -ab + ac - bc + c^2$, i.e. $ab = c^2$. Check: $AC : CB = 4 : 6$ gives $AC = 2$, and $DA : DB = 4 : 6$ with $D$ beyond $A$ gives $DA = 10$. With $A = 0$, $B = 5$: $C = 2$, $D = -10$, $M = -4$, and $MA\cdot MB = 4\cdot9 = 36 = 6^2 = MC^2$. (Geometrically: the circle on diameter $CD$ is orthogonal to every circle through $A$ and $B$; it is the circle of Apollonius of $A$, $B$ for the ratio $\frac{PA}{PB}$.)
</details>

<details><summary>PT.5</summary>

Write $X(t) = X_0 + tu$ on $\ell$ and $Y(s) = Y_0 + sw$ on $m$. The point $Y(s)$ is on line $VX(t)$ iff $(Y(s) - V)\times(X(t) - V) = 0$ (2D cross product), i.e. $\big((Y_0 - V) + sw\big)\times\big((X_0 - V) + tu\big) = 0$. This is bilinear in $s$ and $t$: $p + qt + s(\rho + \sigma t) = 0$, so $s = -\frac{qt + p}{\sigma t + \rho}$, of the stated form. If $\alpha\delta - \beta\gamma = 0$ the map would be constant, but projection from $V \notin \ell, m$ is injective, so the determinant is nonzero. For $s_i = \frac{\alpha t_i + \beta}{\gamma t_i + \delta}$,
$$s_i - s_j = \frac{(\alpha\delta - \beta\gamma)(t_i - t_j)}{(\gamma t_i + \delta)(\gamma t_j + \delta)}.$$
In $\frac{(s_1 - s_3)(s_2 - s_4)}{(s_2 - s_3)(s_1 - s_4)}$ each factor $\gamma t_i + \delta$ appears once in the numerator and once in the denominator, and so does $\alpha\delta - \beta\gamma$; what remains is the same expression in the $t_i$.
</details>

<details><summary>PT.6</summary>

The polar is $X\cdot(p, 0) = 1$, i.e. $x = \frac1p$; it passes through the inverse $(\frac1p, 0)$, perpendicular to $OP$. On the $x$-axis, $X = -1$, $Y = 1$, $Z = \frac1p$: $(X, Y; P, Z) = \frac{-1 - p}{1 - p}\Big/\frac{-1 - 1/p}{1 - 1/p} = \frac{p + 1}{p - 1}\Big/\left(-\frac{p + 1}{p - 1}\right) = -1$. $Q = (\frac1p, 5)$ is on the polar of $P$; its polar is $\frac xp + 5y = 1$, which contains $(p, 0)$.
</details>

<details><summary>PT.7</summary>

$AP$ has direction $(1, -3)$ and meets $y = 0$ at $D = (\frac43, 0)$. $BP$ is $y = x$, meeting $x + y = 4$ at $E = (2, 2)$. $CP$ has direction $(-3, 1)$ and meets $x = 0$ at $F = (0, \frac43)$. Line $EF$ is $y = \frac43 + \frac x3$, meeting $y = 0$ at $D' = (-4, 0)$. Then $(B, C; D, D') = \frac{0 - 4/3}{4 - 4/3}\Big/\frac{0 + 4}{4 + 4} = -\frac12\Big/\frac12 = -1$. For the centroid, $E$ and $F$ are midpoints, $EF \parallel BC$, and $D'$ is at infinity: the harmonic conjugate of the midpoint, as in PT.2.
</details>

<details><summary>PT.8</summary>

$AC$ is $y = 0$ and $BD$ is $y = 1 - 3x$, so $P = (\frac13, 0)$. $AB$ is $x + y = 1$ and $CD$ is $y = -\frac{x + 1}2$, so $Q = (3, -2)$. $AD$ is $y = 2(x - 1)$ and $BC$ is $y = x + 1$, so $R = (3, 4)$. The polars are $X\cdot P = 1$: $x = 3$, which is line $QR$; $X\cdot Q = 1$: $3x - 2y = 1$, through $P$ ($1 = 1$) and $R$ ($9 - 8 = 1$); $X\cdot R = 1$: $3x + 4y = 1$, through $P$ and $Q$ ($9 - 8 = 1$). Orthocentre: $OP = (\frac13, 0) \perp QR$ (vertical), $OQ\cdot(R - P) = (3, -2)\cdot(\frac83, 4) = 8 - 8 = 0$, and $OR\cdot(Q - P) = (3, 4)\cdot(\frac83, -2) = 8 - 8 = 0$.
</details>

<details><summary>PT.9</summary>

Pascal for $A, A, B, C, C, D$ (in that order) pairs the sides $AA$ and $CC$, $AB$ and $CD$, $BC$ and $DA$. So (tangent at $A$) $\cap$ (tangent at $C$), $Q = AB \cap CD$ and $R = BC \cap DA$ are collinear. The limit is legitimate: as $A' \to A$ along the circle, line $AA'$ tends to the tangent at $A$ and the Pascal points move continuously, so their collinearity survives (when the limiting points exist). The hexagon $ABBCDD$ pairs $AB$ with $CD$, $BB$ with $DD$, and $BC$ with $DA$, giving the tangents at $B$ and $D$. In PT.8 the tangents at $A$ and $C$ are $x = \pm1$, parallel to $QR$ (meeting it at infinity); the tangents at $B$ ($y = 1$) and $D$ ($3x - 4y = 5$) meet at $(3, 1)$, on $x = 3$. (By Brocard both follow from La Hire: the tangents at $A$, $C$ meet at the pole of $AC$, which lies on the polar of $P \in AC$.)
</details>

<details><summary>PT.10</summary>

The altitudes concur at $H$, so CM.9 applied to the cevians $AH_a$, $BH_b$, $CH_c$ gives $\frac{BT}{TC} = -\frac{BH_a}{H_aC}$, i.e. $(B, C; H_a, T) = -1$ as in Theorem 3(b). Project from $A$ onto line $H_bH_c$: lines $AB$, $AC$, $AH_a$, $AT$ meet it at $H_c$, $H_b$, $K = AH_a \cap H_bH_c$ and $T$, so $(H_c, H_b; K, T) = -1$ by Theorem 1. Now look from $H_a$: the lines $H_aK = H_aA$ and $H_aT = BC$ are perpendicular, so by Theorem 3(a) (converse) $H_aA$ bisects an angle between $H_aH_c$ and $H_aH_b$. In an acute triangle $H_c$ is on side $AB$ and $H_b$ on side $AC$, which lie on opposite sides of the cevian $AH_a$, so $H_aA$ bisects the angle $H_bH_aH_c$ itself, not its supplement.
</details>

<details><summary>PT.11</summary>

Let $U = EF \cap AB$, $V = AB \cap CD$, $W = CD \cap EF$. As in the text, Menelaus for triangle $UVW$ with the transversals $BCY$, $XDE$, $AZF$ gives three products equal to $-1$; multiplying, the factors not involving $X$, $Y$, $Z$ are
$$\frac{UA}{AV}\cdot\frac{VC}{CW}\cdot\frac{WE}{EU}\quad\text{times}\quad\frac{UB}{BV}\cdot\frac{VD}{DW}\cdot\frac{WF}{FU}.$$
Now there is no circle, but each group is a Menelaus product: $A \in UV$, $C \in VW$, $E \in WU$ are collinear, and so are $B$, $D$, $F$. So each is $-1$ and their product is $1$. What remains, $\frac{UX}{XV}\cdot\frac{VZ}{ZW}\cdot\frac{WY}{YU} = -1$, is Menelaus for $X$, $Z$, $Y$.
</details>

<details><summary>PT.12</summary>

From the proof of Theorem 1, the cross-ratio seen from $V$ is $\frac{\sin\angle CVA}{\sin\angle CVB}\Big/\frac{\sin\angle DVA}{\sin\angle DVB}$, and by the extended law of sines a chord $XY$ equals $2R|\sin\angle XVY|$, so the absolute value is $\frac{CA}{CB}\Big/\frac{DA}{DB} = \frac{CA\cdot DB}{CB\cdot DA}$. For the second part, first note $(A, B; C, D) = (C, D; A, B)$ (PT.1), so it suffices to show: $(C, D; A, B) = -1$ iff $D$ is on line $CT$, where $T$ is the pole of $AB$ (the intersection of the tangents at $A$ and $B$, or the point at infinity perpendicular to $AB$ if $AB$ is a diameter). Let $CT$ meet the circle again at $D_0$ and $AB$ at $Z$. By Theorem 5, $(C, D_0; T, Z) = -1$. Project this range from $A$ onto the circle: $AT$ is the tangent at $A$ (the limit of chords $AV$ as $V \to A$) and $AZ = AB$, so the circle cross-ratio $(C, D_0; A, B)$ seen from $A$ is $-1$. Since a circle cross-ratio from a fixed point $V$ determines the fourth point (the line $VD$ is determined by Theorem 1's formula), $(C, D; A, B) = -1$ iff $D = D_0$ iff $D \in CT$, i.e. the tangents at $A$, $B$ meet on $CD$.
</details>

<details><summary>PT.13</summary>

Put a coordinate on line $PQ$ with $M = 0$, $P = -1$, $Q = 1$, $X = x$, $Y = y$. Project the four points $P, Q, D, B$ of the circle from $A$ onto line $PQ$: $AP \mapsto P$, $AQ \mapsto Q$, $AD \mapsto X$, $AB \mapsto M$ (since $M \in AB$). By Theorem 1 the cross-ratio of the pencil $A(P, Q; D, B)$ equals $(P, Q; X, M)$. Project the same four points from $C$: $CP \mapsto P$, $CQ \mapsto Q$, $CD \mapsto M$, $CB \mapsto Y$, so $C(P, Q; D, B) = (P, Q; M, Y)$. By Theorem 2 the two pencils have the same cross-ratio, so $(P, Q; X, M) = (P, Q; M, Y)$. Compute: $(P, Q; X, M) = \frac{-1 - x}{1 - x}\Big/\frac{-1}{1} = \frac{1 + x}{1 - x}$ and $(P, Q; M, Y) = \frac{-1}{1}\Big/\frac{-1 - y}{1 - y} = \frac{1 - y}{1 + y}$. So $(1 + x)(1 + y) = (1 - x)(1 - y)$, i.e. $x + y = 0$.
</details>

<details><summary>PT.14</summary>

Draw two secants through $P$, meeting the circle at $A, B$ and $D, C$, so that $P = AB \cap CD$. Draw $AC$, $BD$ and let them meet at $S$; draw $AD$, $BC$ and let them meet at $R$. Draw line $SR$; it meets the circle at $T_1$, $T_2$, and $PT_1$, $PT_2$ are the tangents. Proof: by Brocard's theorem (with $P$ in the role of $Q$), $SR$ is the polar of $P$, and by Theorem 4 the polar of an outside point meets the circle exactly at the points of contact of the tangents from it. (If $AC \parallel BD$, choose another secant.)
</details>

<details><summary>PT.15</summary>

See [`sims/projective.py`](../sims/projective.py), which does all of these with random configurations and reports the worst error of each identity (all below $10^{-9}$).
</details>

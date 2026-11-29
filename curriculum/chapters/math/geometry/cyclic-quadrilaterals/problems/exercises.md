# Exercises: Cyclic quadrilaterals

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

Notation as in the text: $\measuredangle$ for directed angles mod $180°$, sides $a = AB$, $b = BC$, $c = CD$, $d = DA$ of a quadrilateral, $O$, $R$ the circumcentre and circumradius.

---

### CQ.1 🟢 The 25–39–52–60 quadrilateral
A cyclic quadrilateral has sides $AB = 25$, $BC = 39$, $CD = 52$, $DA = 60$. Find its area with Brahmagupta's formula, show that $BD$ is a diameter, and find $AC$.

### CQ.2 🟢 Which quadrilaterals are cyclic?
Decide which of these are always cyclic: square, rectangle, rhombus, parallelogram, isosceles trapezoid, kite. For the others, when are they cyclic?

### CQ.3 🟢 Chords
Chords $AC$ and $BD$ of a circle meet at $P$, with $PA = 4$, $PC = 9$ and $BD = 13$. Find $PB$ and $PD$.

### CQ.4 🟢 The largest quadrilateral
Among all quadrilaterals with sides $3$, $4$, $5$, $6$ in this order, what is the largest possible area?

### CQ.5 🟡 Van Schooten
$ABC$ is equilateral and $P$ is on the arc $BC$ of its circumcircle not containing $A$. Prove $PA = PB + PC$, and show that for $P$ not on that arc, $PA < PB + PC$.

### CQ.6 🔁 Addition formulas
Using Ptolemy's theorem on a quadrilateral with a diameter as one diagonal, prove $\sin(\alpha + \beta) = \sin\alpha\cos\beta + \cos\alpha\sin\beta$ for $\alpha, \beta > 0$ with $\alpha + \beta < 180°$, as in <a href="/math/geometry/trigonometry/">trigonometry</a>. Then obtain $\sin(\alpha - \beta)$ by putting the diameter as a side.

### CQ.7 🟡 Antiparallels
In acute triangle $ABC$ with altitudes $BH_b$ and $CH_c$, prove that $B, C, H_b, H_c$ are concyclic, that triangle $AH_cH_b$ is similar to $ACB$, and that $AO \perp H_bH_c$.

### CQ.8 🟡 Simson line facts
(a) Find the Simson lines of the vertices and of the points diametrically opposite the vertices. (b) Show that the Simson line of $P$ is parallel to $AQ$, where $Q$ is the second intersection of the perpendicular from $P$ to $BC$ with the circumcircle.

### CQ.9 🟡 Brahmagupta's theorem
A cyclic quadrilateral has perpendicular diagonals meeting at $P$. Prove that the line through $P$ perpendicular to any side bisects the opposite side.

### CQ.10 🟡 The incentre on a circle
In triangle $ABC$ with incentre $I$, the circle through $B$, $I$, $C$ has its centre on the circumcircle of $ABC$. Prove this with a cyclic-quadrilateral argument, and find that centre.

### CQ.11 🟣 Brahmagupta's formula
Prove Brahmagupta's formula. Then show that for a quadrilateral with given sides the area is maximal exactly when it is cyclic, using Bretschneider's $K^2 = (s - a)(s - b)(s - c)(s - d) - abcd\cos^2\frac{B + D}2$.

### CQ.12 🟣 Ptolemy, synthetic
Give the synthetic proof of Ptolemy's equality: choose $K$ on $AC$ with $\angle ABK = \angle DBC$, find the two pairs of similar triangles, and add.

### CQ.13 🔴 Miquel and spiral similarity
Lines $AB$ and $CD$ meet at $X$. Let $M$ be the second intersection of the circles $XAC$ and $XBD$. Prove that triangles $MAB$ and $MCD$ are similar (with the same orientation), so $M$ is the centre of a spiral similarity taking $A \mapsto C$ and $B \mapsto D$.

### CQ.14 🔴 Steiner's theorem
Put the circumcircle at the unit circle in $\mathbb C$, with vertices $a, b, c$ and $P = p$, $|p| = 1$. Using the formula $\frac12\left(p + b + c - \frac{bc}p\right)$ for the foot of the perpendicular from $p$ to $BC$, prove that the Simson line of $P$ passes through the midpoint of $PH$, where $H = a + b + c$.

### CQ.15 💻 Pedal triangles
For random triangles and random points $P$, compute the pedal triangle's area and compare it with $\frac{|R^2 - OP^2|}{4R^2}[ABC]$. Plot the area as $P$ moves along a line through $O$: where is it zero, and where is it largest inside the circle?

---

## Solutions

<details><summary>CQ.1</summary>

$s = 88$ and $(s - a)(s - b)(s - c)(s - d) = 63\cdot49\cdot36\cdot28 = 1764^2$, so the area is $1764$. $25^2 + 60^2 = 4225 = 39^2 + 52^2 = 65^2$, so with $BD = 65$ both triangles $ABD$ and $CBD$ are right-angled at $A$ and $C$, which puts $A$ and $C$ on the circle with diameter $BD$; their areas $750 + 1014 = 1764$ agree. Ptolemy: $AC = \frac{25\cdot52 + 60\cdot39}{65} = 56$.
</details>

<details><summary>CQ.2</summary>

Always: square, rectangle, isosceles trapezoid (opposite angles supplementary). A rhombus is cyclic iff it's a square; a parallelogram iff it's a rectangle (opposite angles are equal, so they must be $90°$); a kite iff the two angles between unequal sides are right angles.
</details>

<details><summary>CQ.3</summary>

$PB\cdot PD = PA\cdot PC = 36$ and $PB + PD = 13$, so $PB$ and $PD$ are the roots of $t^2 - 13t + 36 = 0$: $4$ and $9$ (in some order).
</details>

<details><summary>CQ.4</summary>

The cyclic one, with $s = 9$: $\sqrt{6\cdot5\cdot4\cdot3} = \sqrt{360} = 6\sqrt{10} \approx 18.97$.
</details>

<details><summary>CQ.5</summary>

$ABPC$ is cyclic in this order, so Ptolemy gives $PA\cdot BC = PB\cdot CA + PC\cdot AB$, and dividing by the common side gives $PA = PB + PC$. For any other $P$, Ptolemy's inequality is strict (the points are not concyclic in the order $A, B, P, C$), so $PA < PB + PC$.
</details>

<details><summary>CQ.6</summary>

Diameter $AC = 1$, $B$ and $D$ on opposite sides with $\angle BAC = \alpha$, $\angle CAD = \beta$. Thales gives right angles at $B$ and $D$, so $AB = \cos\alpha$, $BC = \sin\alpha$, $AD = \cos\beta$, $CD = \sin\beta$. In a circle of diameter $1$ a chord equals the sine of any inscribed angle on it, and $BD$ subtends $\angle BAD = \alpha + \beta$, so $BD = \sin(\alpha + \beta)$. Ptolemy: $1\cdot\sin(\alpha + \beta) = \cos\alpha\sin\beta + \sin\alpha\cos\beta$. For the difference, take $AB = 1$ as a diameter with $C$ and $D$ on the same side, $\angle BAC = \alpha$ and $\angle BAD = \beta < \alpha$. Then $AC = \cos\alpha$, $BC = \sin\alpha$, $AD = \cos\beta$, $BD = \sin\beta$, and $CD = \sin(\alpha - \beta)$ since it subtends $\angle CAD = \alpha - \beta$. The order around the circle is $A, C, D, B$, so Ptolemy reads $AD\cdot CB = AC\cdot DB + CD\cdot AB$: $\cos\beta\sin\alpha = \cos\alpha\sin\beta + \sin(\alpha - \beta)$.
</details>

<details><summary>CQ.7</summary>

$\angle BH_bC = \angle BH_cC = 90°$, so $H_b$ and $H_c$ are on the circle with diameter $BC$. In that cyclic quadrilateral $BCH_bH_c$, the exterior angle at $H_c$ equals the interior angle at the opposite vertex: $\angle AH_cH_b = \angle ACB$. With the common angle at $A$, $\triangle AH_cH_b \sim \triangle ACB$. The tangent $t$ at $A$ to the circumcircle makes angle $\angle ACB$ with $AB$ (tangent–chord), which is $\angle AH_cH_b$, so $t \parallel H_bH_c$. Since $AO \perp t$, $AO \perp H_bH_c$.
</details>

<details><summary>CQ.8</summary>

(a) For $P = A$, the feet on $AB$ and $AC$ are both $A$, so the Simson line is the altitude from $A$. For the antipode $A'$ of $A$, the feet on $AB$ and $AC$ are $B$ and $C$, so the Simson line is $BC$. (b) Let $D$ be the foot on $BC$ and $F$ the foot on $AB$. $P, D, B, F$ lie on the circle with diameter $PB$, so $\measuredangle(DF, DP) = \measuredangle(BF, BP) = \measuredangle(BA, BP)$. On the circumcircle, $\measuredangle(QA, QP) = \measuredangle(BA, BP)$. As $DP$ and $QP$ are the same line, $\measuredangle(DF, \ell) = \measuredangle(QA, \ell)$ for $\ell = PQ$, so $DF \parallel QA$.
</details>

<details><summary>CQ.9</summary>

Let $AC \perp BD$ at $P$, and let the line through $P$ perpendicular to $BC$ (foot $X$) meet $AD$ at $M$. In the right triangle $BPC$, $\angle XPC = 90° - \angle PCB = \angle PBC$. Vertical angles give $\angle MPA = \angle XPC = \angle PBC = \angle DBC = \angle DAC = \angle MAP$. So triangle $MAP$ is isosceles with $MA = MP$. Since $\angle APD = 90°$, $\angle MPD = 90° - \angle MPA = 90° - \angle MAP = \angle MDP$ (the acute angles of the right triangle $APD$), so $MD = MP$ too. Hence $MA = MD$.
</details>

<details><summary>CQ.10</summary>

This is the incentre–excentre lemma from <a href="/math/geometry/triangle-centres/">triangle centres</a>: the centre is the midpoint $L$ of arc $BC$ not containing $A$. Proof: $L$ is on the circumcircle and on the bisector $AI$; inscribed angles give $\angle LBC = \angle LAC = \frac A2$, so $\angle LBI = \frac A2 + \frac B2$, while the exterior angle $\angle LIB$ of triangle $ABI$ is also $\frac A2 + \frac B2$. So $LB = LI$, and $LB = LC$ by equal arcs.
</details>

<details><summary>CQ.11</summary>

The text's Theorem 3. For the maximum: Bretschneider's formula subtracts $abcd\cos^2\frac{B + D}2 \ge 0$, which is zero iff $B + D = 180°$, i.e. iff the quadrilateral is cyclic. (A quadrilateral with given sides can always be flexed into a cyclic one, so the maximum is attained.)
</details>

<details><summary>CQ.12</summary>

With $\angle ABK = \angle DBC$ and $\angle BAK = \angle BAC = \angle BDC$ (same arc $BC$), triangles $ABK$ and $DBC$ are similar: $\frac{AK}{AB} = \frac{DC}{DB}$, so $AK\cdot BD = AB\cdot CD$. Adding $\angle KBD$ to both sides of $\angle ABK = \angle DBC$ gives $\angle KBC = \angle ABD$, and $\angle BCK = \angle BCA = \angle BDA$, so triangles $KBC$ and $ABD$ are similar: $\frac{KC}{BC} = \frac{AD}{BD}$, so $KC\cdot BD = AD\cdot BC$. Adding, $AC\cdot BD = (AK + KC)BD = AB\cdot CD + AD\cdot BC$.
</details>

<details><summary>CQ.13</summary>

On circle $XAC$: $\measuredangle MAB = \measuredangle MAX = \measuredangle MCX = \measuredangle MCD$. On circle $XBD$: $\measuredangle MBA = \measuredangle MBX = \measuredangle MDX = \measuredangle MDC$. Two pairs of equal directed angles make triangles $MAB$ and $MCD$ directly similar. So the spiral similarity about $M$ with angle $\measuredangle AMC$ and ratio $\frac{MC}{MA}$ sends $A \mapsto C$ and $B \mapsto D$. (When $A, B, C, D$ come from four lines, $M$ is their Miquel point.)
</details>

<details><summary>CQ.14</summary>

The feet on $BC$ and $CA$ are $d = \frac12(p + b + c - \frac{bc}p)$ and $e = \frac12(p + c + a - \frac{ca}p)$, and the midpoint of $PH$ is $m = \frac12(p + a + b + c)$. Then $m - d = \frac12(a + \frac{bc}p) = \frac{ap + bc}{2p}$ and $m - e = \frac{bp + ca}{2p}$. Their ratio $w = \frac{ap + bc}{bp + ca}$ is real: using $\bar z = \frac1z$ on the unit circle, $\bar w = \frac{\frac1{ap} + \frac1{bc}}{\frac1{bp} + \frac1{ca}} = \frac{(bc + ap)/(abcp)}{(ca + bp)/(abcp)} = w$. So $m$, $d$, $e$ are collinear: $m$ is on the Simson line. Since $m$ is the midpoint of $PH$ and the nine-point circle is the image of the circumcircle under the homothety at $H$ with ratio $\frac12$, $m$ is also on the nine-point circle.
</details>

<details><summary>CQ.15</summary>

[`sims/cyclic.py`](../sims/cyclic.py) checks the formula to rounding error. Along a line through $O$, with $t = OP$, the area is $\frac{|R^2 - t^2|}{4R^2}[ABC]$: zero at the two points where the line crosses the circle, and inside the circle largest at $t = 0$, where the pedal triangle is the medial triangle with a quarter of the area.
</details>

# Exercises: Power of a point and radical axes

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

Notation as in the text: $\operatorname{pow}(P, \omega) = OP^2 - r^2$; lengths along a line are signed.

---

### PR.1 🟢 Horizons
How far is the horizon from the top of a $100$ m tower and from the top of Everest ($8849$ m), taking the Earth's radius as $6371$ km? Show that $\sqrt{2Rh}$ is a good approximation, and estimate its relative error.

### PR.2 🟢 Secants and tangents
$P$ is $13$ from the centre of a circle of radius $5$. Find the tangent length. A secant from $P$ meets the circle at $X$ and $Y$ with $PX = 9$; find $PY$ and the length of the chord $XY$.

### PR.3 🟢 Common chord
Find the radical axis and common points of $x^2 + y^2 = 25$ and $(x - 6)^2 + y^2 = 13$, and the tangent lengths from $(4, 5)$ to both circles.

### PR.4 🟢 A radical centre
Find the radical centre of $x^2 + y^2 = 1$, $(x - 4)^2 + y^2 = 4$ and $x^2 + (y - 4)^2 = 9$, and the circle orthogonal to all three.

### PR.5 🟡 Common tangents
Show that the radical axis of two circles bisects each of their common tangent segments. Deduce that for two disjoint circles (neither inside the other) the midpoints of the four common tangent segments are collinear.

### PR.6 🟡 Three common chords
Three circles intersect pairwise. Prove that their three common chords (extended) are concurrent or parallel.

### PR.7 🟡 Circles on cevians
In triangle $ABC$ with orthocentre $H$, prove $\vec{HA}\cdot\vec{HH_a} = \vec{HB}\cdot\vec{HH_b} = \vec{HC}\cdot\vec{HH_c}$. Deduce that for any points $D$, $E$, $F$ on lines $BC$, $CA$, $AB$, the circles with diameters $AD$, $BE$, $CF$ have $H$ on all three radical axes.

### PR.8 🔁 Euler's formula as a power
Using the incentre–excentre lemma from <a href="/math/geometry/triangle-centres/">triangle centres</a>, compute the power of the incentre $I$ with respect to the circumcircle and deduce $OI^2 = R^2 - 2Rr$. Do the same for the excentre $I_A$.

### PR.9 🟡 The circle of Apollonius
Given $U \ne V$ and $k > 0$, $k \ne 1$, show that $\{X : XU = k\,XV\}$ is a circle whose diameter is the segment between the points dividing $UV$ internally and externally in the ratio $k : 1$. Show that $U$ and $V$ are inverse points in it.

### PR.10 🟡 Tangent from the converse
$A$, $B$ are on a circle and $P$ is on line $AB$ outside the segment. A point $C$ satisfies $PC^2 = PA\cdot PB$. Prove that the circle $ABC$ is tangent to $PC$. Use this to construct, with straightedge and compass, a circle through two given points tangent to a given line.

### PR.11 🟣 The radical centre theorem
Prove that the radical axis of two non-concentric circles is a line perpendicular to the line of centres, that three circles with non-collinear centres have a radical centre, and that a circle centred at $Z$ is orthogonal to a circle $\omega$ iff its radius squared is $\operatorname{pow}(Z, \omega)$.

### PR.12 🟣 Orthogonal families
Prove that every circle through $U$ and $V$ is orthogonal to every Apollonian circle of $U$ and $V$, and that a circle orthogonal to two circles of one family belongs to the other.

### PR.13 🔴 IMO 1995 Problem 1
Points $A, B, C, D$ lie on a line in this order. The circles with diameters $AC$ and $BD$ meet at $X$ and $Y$. The line $XY$ meets $BC$ at $Z$. Let $P$ be a point on line $XY$ other than $Z$. Line $CP$ meets the circle with diameter $AC$ again at $M$, and line $BP$ meets the circle with diameter $BD$ again at $N$. Prove that the lines $AM$, $DN$ and $XY$ are concurrent.

### PR.14 🔴 IMO 1985 Problem 5
A circle with centre $O$ passes through the vertices $A$ and $C$ of triangle $ABC$ and meets the segments $AB$ and $BC$ again at distinct points $K$ and $N$. The circumcircles of $ABC$ and $KBN$ meet at exactly two points, $B$ and $M$. Prove that $\angle OMB = 90°$.

### PR.15 💻 Checking by computer
Write functions for the power of a point, the radical axis and the radical centre. Check Theorem 1 on random lines, and verify PR.13 and PR.14 on random configurations.

---

## Solutions

<details><summary>PR.1</summary>

$t = \sqrt{h(2R + h)}$: $\sqrt{0.1\cdot12742.1} \approx 35.70$ km and $\sqrt{8.849\cdot12750.849} \approx 335.9$ km. The approximation $\sqrt{2Rh}$ has relative error $\sqrt{1 + \frac h{2R}} - 1 \approx \frac h{4R}$: about $4\times10^{-6}$ for the tower and $3.5\times10^{-4}$ for Everest.
</details>

<details><summary>PR.2</summary>

Power $169 - 25 = 144$, tangent $12$. $PY = \frac{144}9 = 16$, and the chord is $16 - 9 = 7$.
</details>

<details><summary>PR.3</summary>

The second circle is $x^2 + y^2 - 12x + 23 = 0$. Subtracting $x^2 + y^2 - 25 = 0$ gives $-12x + 48 = 0$: the radical axis $x = 4$, meeting the circles at $(4, \pm3)$. From $(4, 5)$ the power is $16 + 25 - 25 = 16$ to the first and $16 + 25 - 48 + 23 = 16$ to the second, so both tangents have length $4$.
</details>

<details><summary>PR.4</summary>

$\omega_1 - \omega_2$: $8x - 13 = 0$; $\omega_1 - \omega_3$: $8y - 8 = 0$. So $Z = (\frac{13}8, 1)$, with power $\frac{169}{64} + 1 - 1 = \frac{169}{64}$ to $\omega_1$; check $\omega_2$: $(\frac{19}8)^2 + 1 - 4 = \frac{361 - 192}{64} = \frac{169}{64}$, and $\omega_3$: $\frac{169}{64} + 9 - 9$. The orthogonal circle has centre $Z$ and radius $\frac{13}8$.
</details>

<details><summary>PR.5</summary>

If a common tangent touches the circles at $T_1$, $T_2$ and $M$ is its midpoint, then $\operatorname{pow}(M, \omega_i) = MT_i^2$, and $MT_1 = MT_2$, so $M$ is on the radical axis: the radical axis passes through the midpoint of every common tangent segment. Two disjoint circles, neither inside the other, have four common tangents, so the four midpoints all lie on the radical axis.
</details>

<details><summary>PR.6</summary>

Each common chord lies on the radical axis of its two circles, and the three radical axes meet at the radical centre (or are parallel if the centres are collinear).
</details>

<details><summary>PR.7</summary>

$A$, $B$, $H_a$, $H_b$ lie on the circle with diameter $AB$ (right angles at $H_a$ and $H_b$), and $H$ is the intersection of its chords $AH_a$ and $BH_b$, so $\vec{HA}\cdot\vec{HH_a} = \vec{HB}\cdot\vec{HH_b}$; the same with $C$. Now the circle with diameter $AD$ passes through $H_a$ (since $\angle AH_aD = 90°$), so line $AH$ meets it at $A$ and $H_a$ and $\operatorname{pow}(H) = \vec{HA}\cdot\vec{HH_a}$. The three powers are equal, so $H$ is on all three radical axes. (When $D$, $E$, $F$ are collinear, the three circles are coaxal: this is Gauss–Bodenmiller.)
</details>

<details><summary>PR.8</summary>

Line $AI$ meets the circumcircle at $A$ and the arc midpoint $L$, on opposite sides of $I$, so $\operatorname{pow}(I) = -AI\cdot IL$. Here $AI = \frac r{\sin(A/2)}$ and $IL = LB = 2R\sin\frac A2$, so $\operatorname{pow}(I) = -2Rr$, i.e. $OI^2 - R^2 = -2Rr$. For $I_A$, beyond $L$ on the same line, $\operatorname{pow}(I_A) = I_AL\cdot I_AA = 2R\sin\frac A2\cdot\frac{r_a}{\sin(A/2)} = 2Rr_a$, so $OI_A^2 = R^2 + 2Rr_a$.
</details>

<details><summary>PR.9</summary>

Place $U = (-c, 0)$, $V = (c, 0)$; the text's Theorem 6 gives the circle $x^2 + y^2 - 2hx + c^2 = 0$ with $h = c\frac{k^2 + 1}{k^2 - 1}$. It meets the $x$-axis where $x^2 - 2hx + c^2 = 0$, at the two points with $\frac{XU}{XV} = k$ on line $UV$: the internal and external division points. They're symmetric about $(h, 0)$, so they're the ends of a diameter. $U$ and $V$ are at distances $|h + c|$, $|h - c|$ from the centre, on the same side, with product $h^2 - c^2 = \rho^2$: inverse points.
</details>

<details><summary>PR.10</summary>

Line $PC$ meets circle $ABC$ at $C$ and a second point $D$ with $\vec{PC}\cdot\vec{PD} = \operatorname{pow}(P) = \vec{PA}\cdot\vec{PB} = PC^2$, so $\vec{PD} = \vec{PC}$, $D = C$, and $PC$ touches the circle at $C$. Construction: given $A$, $B$ and a line $\ell$, let $AB$ meet $\ell$ at $P$ (if $AB \parallel \ell$, use the perpendicular bisector of $AB$ instead). Construct $t = \sqrt{PA\cdot PB}$ (the geometric mean, by a semicircle or as the tangent from $P$ to any circle through $A$ and $B$), and mark the two points $C$ on $\ell$ with $PC = t$. The circles $ABC$ are the two solutions.
</details>

<details><summary>PR.11</summary>

The text's Theorems 3, 4 and 5.
</details>

<details><summary>PR.12</summary>

The first part is Theorem 6. For the second: a circle orthogonal to two circles through $U$ and $V$ has its centre $Z$ on their radical axis, the line $UV$ (Theorem 5), and radius$^2$ $= \operatorname{pow}(Z) = \vec{ZU}\cdot\vec{ZV}$, positive, so $Z$ is outside segment $UV$ and $U$, $V$ are inverse in it. Placing $U, V = (\mp c, 0)$ and $Z = (h, 0)$, its equation is $(x - h)^2 + y^2 = h^2 - c^2$, i.e. $x^2 + y^2 - 2hx + c^2 = 0$, an Apollonian circle. (The other direction is the same computation.)
</details>

<details><summary>PR.13</summary>

$Z$ and $P$ are on the radical axis $XY$ of the two circles, so $\vec{PM}\cdot\vec{PC} = \operatorname{pow}(P) = \vec{PN}\cdot\vec{PB}$, and by the converse $B, C, M, N$ are concyclic. Take the configuration with $P$ outside both circles on the same side of $AD$ as $M$ and $N$ (the others are the same argument with directed angles). The equal products make triangles $PNM$ and $PCB$ similar, so $\angle PNM = \angle PCB$. Since $BD$ is a diameter, $\angle BND = 90°$, so $\angle PND = 90°$ and $\angle MND = \angle MNP + \angle PND = \angle MCB + 90°$. Since $AC$ is a diameter, $\angle AMC = 90°$, so $\angle MAD = \angle MAC = 90° - \angle MCA = 90° - \angle MCB$. Hence $\angle MAD + \angle MND = 180°$, and $A, M, N, D$ are concyclic.

Now $AM$ is the radical axis of the circles on $AC$ and on $AMND$, $DN$ that of the circles on $BD$ and on $AMND$, and $XY$ that of the circles on $AC$ and $BD$. They are not parallel: $XY \perp AD$, and $AM \perp AD$ together with $AM \perp MC$ would make $MC \parallel AD$, putting $M$ on line $AC$, which is impossible. So the three radical axes meet at the radical centre.
</details>

<details><summary>PR.14</summary>

The radical axes of the three circles $(O)$, $ABC$ and $KBN$, taken in pairs, are $AC$, $KN$ and $BM$. Lines $AC$ and $KN$ are not parallel: if they were, the homothety at $B$ taking $K \mapsto A$ and $N \mapsto C$ would map circle $KBN$ to circle $ABC$, making them tangent at $B$, but they meet twice. So the three axes meet at a point $P$. The four lines $AB$, $BC$, $AC$, $KN$ form the triangles $ABC$, $KBN$, $AKP$, $CNP$, whose circumcircles pass through one point (the Miquel point of four lines, from <a href="/math/geometry/cyclic-quadrilaterals/">cyclic quadrilaterals</a>). That point is on circles $ABC$ and $KBN$ and isn't $B$ (which is not on circle $CNP$), so it is $M$. So $M$ is on circle $CNP$, and on line $BP$.

Now compute powers along line $BP$. For $B$ and circle $CNP$: $\vec{BM}\cdot\vec{BP} = \vec{BN}\cdot\vec{BC} = \operatorname{pow}(B, (O)) = BO^2 - r^2$, since $N$, $C$ are on $(O)$. For $P$ and circle $ABC$: $\vec{PM}\cdot\vec{PB} = \vec{PA}\cdot\vec{PC} = \operatorname{pow}(P, (O)) = PO^2 - r^2$. Put coordinates on line $BP$ with $B = 0$, $M = m$, $P = p$. Then $BO^2 - PO^2 = mp - (m - p)(0 - p) = 2mp - p^2 = m^2 - (p - m)^2 = MB^2 - MP^2$. The points $X$ with $XB^2 - XP^2$ equal to a fixed constant form a line perpendicular to $BP$, and $O$ and $M$ are both on the one for the constant $MB^2 - MP^2$. So $OM \perp BP$, i.e. $\angle OMB = 90°$.
</details>

<details><summary>PR.15</summary>

See [`sims/radical.py`](../sims/radical.py).
</details>

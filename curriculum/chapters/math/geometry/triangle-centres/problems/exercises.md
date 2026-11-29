# Exercises: Triangle centres

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

Notation as in the text: $a = BC$, $b = CA$, $c = AB$, $s$ the semiperimeter, $K$ the area, $O, R$, $I, r$, $I_A, r_a$, $G$, $H$, $N$ the usual centres and radii, $M_a$ the midpoint of $BC$, $H_a$ the foot of the altitude from $A$.

---

### TC.1 🟢 A 6–8–10 triangle
Put $C = (0, 0)$, $B = (8, 0)$, $A = (0, 6)$. Find $O$, $R$, $I$, $r$, $H$ and $N$, and check $OI^2 = R^2 - 2Rr$.

### TC.2 🟢 Equilateral
For an equilateral triangle of side $6$, find $R$, $r$, $r_a$ and the radius of the nine-point circle. Which circle is the nine-point circle?

### TC.3 🟢 Where the circles touch
In the $13$–$14$–$15$ triangle of the tour, find where the incircle and the excircle opposite $A$ touch $BC$. Show that, in any triangle, these two points are symmetric about $M_a$.

### TC.4 🟢 Angles at the centres
For an acute triangle show that $\angle BOC = 2A$, $\angle BIC = 90° + \frac A2$, $\angle BHC = 180° - A$ and $\angle BI_AC = 90° - \frac A2$.

### TC.5 🟡 Reciprocal radii
Prove $\frac1r = \frac1{r_a} + \frac1{r_b} + \frac1{r_c}$, and check it for the $13$–$14$–$15$ triangle.

### TC.6 🟡 Exradii add up
Prove $r_a + r_b + r_c = 4R + r$.

### TC.7 🟡 Vertex to orthocentre
Prove $AH^2 + BC^2 = 4R^2$. Deduce $a^2 + b^2 + c^2 \le 9R^2$, with equality exactly for the equilateral triangle.

### TC.8 🟡 An Euler line parallel to a side
Show that in an acute triangle $HH_a = 2R\cos B\cos C$, and that the Euler line is parallel to $BC$ if and only if $\tan B\tan C = 3$.

### TC.9 🔁 Three more circles of radius R
Using the inscribed-angle theorem from <a href="/math/geometry/circles/">circles</a>, show that the circumcircles of $BHC$, $CHA$ and $AHB$ all have radius $R$.

### TC.10 🟡 The lemma in coordinates
In the $13$–$14$–$15$ triangle, find the midpoint $L$ of arc $BC$ and the excentre $I_A$, and verify $LB = LC = LI = LI_A$.

### TC.11 🟣 The nine-point circle without vectors
Prove synthetically that $M_aM_bM_cH_a$ is an isosceles trapezoid (so $H_a$ lies on the circle through the midpoints), and that the midpoint $E$ of $AH$ lies on that circle too.

### TC.12 🟣 Euler's formula for an excircle
Prove $OI_A^2 = R^2 + 2Rr_a$ and check it on the $13$–$14$–$15$ triangle.

### TC.13 🔴 The orthic triangle
In an acute triangle, prove that $H$ is the incentre of the orthic triangle $H_aH_bH_c$, and that $A$, $B$, $C$ are its excentres.

### TC.14 🔴 A sixty-degree angle
Let $\angle A = 60°$ in an acute triangle. Prove that $B$, $C$, $O$, $I$, $H$ lie on one circle, that $AH = AO$, and that $OI = IH$.

### TC.15 💻 Feuerbach, numerically
For thousands of random triangles, compute $N$, $I$ and the excentres and check $NI = \frac R2 - r$ and $NI_A = \frac R2 + r_a$ (and likewise for $B$ and $C$). Also test $IH^2 = 4R^2 + 4Rr + 3r^2 - s^2$ and use it, with $OI^2$ and $OH^2$, to derive $NI$ from Apollonius's median formula.

---

## Solutions

<details><summary>TC.1</summary>

The right angle is at $C$, so $O$ is the midpoint of $AB$: $O = (4, 3)$, $R = 5$. $r = \frac{a + b - c}2 = \frac{8 + 6 - 10}2 = 2$ and $I = (2, 2)$. $H = C = (0, 0)$, so $N = (2, 1.5)$. $OI^2 = 4 + 1 = 5 = 25 - 20$.
</details>

<details><summary>TC.2</summary>

$R = \frac6{2\sin60°} = 2\sqrt3$, $K = 9\sqrt3$, $s = 9$, $r = \sqrt3$, $r_a = \frac K{s - a} = 3\sqrt3$. The nine-point radius is $\frac R2 = \sqrt3 = r$, and $N = O = I$, so the nine-point circle is the incircle (it passes through the midpoints, which are the tangency points).
</details>

<details><summary>TC.3</summary>

The incircle touches $BC$ at distance $s - b = 6$ from $B$, at $(6, 0)$, directly below $I = (6, 4)$. The $A$-excircle touches it at distance $s - c = 8$ from $B$, at $(8, 0)$. In general the tangent length from $B$ to the excircle along $BC$ is $s - c$ (the tangents from $A$ have length $s$, and $s - c$ from $B$ makes $c + (s - c) = s$). So the points are at distances $s - b$ and $s - c$ from $B$, and $(s - b) + (s - c) = a$: they're symmetric about the midpoint of $BC$.
</details>

<details><summary>TC.4</summary>

$\angle BOC$ is the central angle on arc $BC$, twice the inscribed angle $A$. In triangle $BIC$ the angles at $B$ and $C$ are $\frac B2$ and $\frac C2$, so $\angle BIC = 180° - \frac{B + C}2 = 90° + \frac A2$. In the quadrilateral $AH_cHH_b$ two angles are right, so $\angle H_cHH_b = 180° - A$, and $\angle BHC$ is its vertical angle. Finally $\angle IBI_A = \angle ICI_A = 90°$, so $BICI_A$ is cyclic and $\angle BI_AC = 180° - \angle BIC = 90° - \frac A2$.
</details>

<details><summary>TC.5</summary>

$\frac1{r_a} + \frac1{r_b} + \frac1{r_c} = \frac{(s - a) + (s - b) + (s - c)}K = \frac{3s - 2s}K = \frac sK = \frac1r$. For $13$–$14$–$15$: $\frac1{12} + \frac1{14} + \frac1{10.5} = \frac{7 + 6 + 8}{84} = \frac14$.
</details>

<details><summary>TC.6</summary>

$r_a + r_b + r_c - r = K\left(\frac1{s - a} - \frac1s\right) + K\left(\frac1{s - b} + \frac1{s - c}\right) = K\left(\frac a{s(s - a)} + \frac a{(s - b)(s - c)}\right)$, using $(s - b) + (s - c) = a$. Over the common denominator $s(s - a)(s - b)(s - c) = K^2$ (Heron) the numerator is $a[(s - b)(s - c) + s(s - a)] = a[2s^2 - s(a + b + c) + bc] = abc$. So $r_a + r_b + r_c - r = \frac{abc}K = 4R$.
</details>

<details><summary>TC.7</summary>

$AH = 2\,OM_a$ (faded example), and $OM_a^2 + \left(\frac a2\right)^2 = R^2$ (right triangle $OM_aB$). Multiply by $4$: $AH^2 + a^2 = 4R^2$. For the inequality, $OH^2 = 9R^2 - (a^2 + b^2 + c^2) \ge 0$, with equality iff $O = H$, i.e. each altitude is a perpendicular bisector, i.e. $a = b = c$.
</details>

<details><summary>TC.8</summary>

$BH_a = c\cos B$, and in the right triangle $BH_aH$ the angle at $B$ is $\angle HBC = 90° - C$, so $HH_a = c\cos B\cot C = 2R\sin C\cos B\frac{\cos C}{\sin C} = 2R\cos B\cos C$. The distance from $O$ to $BC$ is $OM_a = R\cos A$. Both $O$ and $H$ are on the same side of $BC$ (inside the triangle), so $OH \parallel BC$ iff $\cos A = 2\cos B\cos C$. As $\cos A = -\cos(B + C) = \sin B\sin C - \cos B\cos C$, this says $\sin B\sin C = 3\cos B\cos C$, i.e. $\tan B\tan C = 3$.
</details>

<details><summary>TC.9</summary>

The reflection $H'$ of $H$ in $BC$ lies on the circumcircle (Theorem 5), so triangle $BH'C$, the mirror image of $BHC$, is inscribed in the circumcircle. Mirror images have equal circumradii, so the circumradius of $BHC$ is $R$. (Directly: $\frac{BC}{2\sin\angle BHC} = \frac a{2\sin(180° - A)} = R$ by the sine rule.) The same for the other two.
</details>

<details><summary>TC.10</summary>

$O = (7, \frac{33}8)$ and $R = \frac{65}8$, and $L$ is the lowest point of the circle on $x = 7$: $L = (7, \frac{33}8 - \frac{65}8) = (7, -4)$. $I_A = \frac{-aA + bB + cC}{-a + b + c} = \frac{-14(5, 12) + 13(14, 0)}{14} = (8, -12)$, consistent with $r_a = 12$ and the tangency point $(8, 0)$ of TC.3. Then $LB^2 = 49 + 16$, $LC^2 = 49 + 16$, $LI^2 = 1 + 64$, $LI_A^2 = 1 + 64$: all equal $65$.
</details>

<details><summary>TC.11</summary>

$M_bM_c \parallel BC$ (midline), so $M_bM_c \parallel M_aH_a$ and $M_aM_bM_cH_a$ is a trapezoid. Its legs: $M_aM_b = \frac c2$ (midline), and $M_cH_a = \frac c2$ because $M_c$ is the midpoint of the hypotenuse $AB$ of the right triangle $AH_aB$. An isosceles trapezoid is cyclic, so $H_a$ is on the circle through $M_a, M_b, M_c$.

For $E$: in triangle $ABH$, $M_cE \parallel BH$, and $BH \perp AC \parallel M_aM_c$, so $\angle EM_cM_a = 90°$. Likewise in triangle $ACH$, $M_bE \parallel CH \perp AB \parallel M_aM_b$, so $\angle EM_bM_a = 90°$. Both $M_b$ and $M_c$ lie on the circle with diameter $EM_a$, which is therefore the circle through $M_a, M_b, M_c$, and $E$ is on it.
</details>

<details><summary>TC.12</summary>

$I_A$ is outside the circumcircle, on line $AL$ beyond $L$, so its power is $OI_A^2 - R^2 = I_AL\cdot I_AA$. By the lemma $I_AL = LB = 2R\sin\frac A2$; and $AI_A = \frac{r_a}{\sin(A/2)}$, from the right triangle with the tangency point of the excircle on line $AB$. The product is $2Rr_a$. Check: $OI_A^2 = 1^2 + (12 + \frac{33}8)^2 = 261.015625$ and $R^2 + 2Rr_a = 66.015625 + 195$.
</details>

<details><summary>TC.13</summary>

The quadrilateral $HH_aCH_b$ has right angles at $H_a$ and $H_b$, so it's cyclic and $\angle HH_bH_a = \angle HCH_a = 90° - B$. The quadrilateral $AH_cHH_b$ has right angles at $H_c$ and $H_b$, so it's cyclic and $\angle HH_bH_c = \angle HAH_c = 90° - B$. So $H_bH$ bisects $\angle H_cH_bH_a$; the same at $H_a$ and $H_c$, so $H$ is the incentre. Since $AC \perp H_bH$, the side line $AC$ is the external bisector at $H_b$; likewise $AB$ at $H_c$, so $A$, where the external bisectors at $H_b$ and $H_c$ meet, is the excentre opposite $H_a$. The same for $B$ and $C$.
</details>

<details><summary>TC.14</summary>

$\angle BOC = 2A = 120°$, $\angle BIC = 90° + 30° = 120°$ and $\angle BHC = 180° - 60° = 120°$ (TC.4). All three points are on the same side of $BC$ as $A$, so they lie on one arc through $B$ and $C$. Next, $AH = 2R\cos A = R = AO$ (faded example). Finally $\angle BAH = 90° - B = \angle OAC$ (the first from the right triangle $ABH_a$, the second from the isosceles triangle $OAC$ with apex angle $2B$), so the bisector $AI$ of angle $A$ also bisects angle $OAH$. Triangles $AOI$ and $AHI$ are congruent (SAS), so $OI = HI$.
</details>

<details><summary>TC.15</summary>

[`sims/centres.py`](../sims/centres.py) does it; over $5000$ random triangles every identity holds to within $10^{-7}$, rounding error. For the derivation: $N$ is the midpoint of $OH$, so in triangle $OIH$, Apollonius gives $NI^2 = \frac{2\,OI^2 + 2\,IH^2 - OH^2}4$. Substituting $OI^2 = R^2 - 2Rr$, $IH^2 = 4R^2 + 4Rr + 3r^2 - s^2$ and $OH^2 = 9R^2 - \sum a^2$, with $\sum a^2 = 2s^2 - 2r^2 - 8Rr$, gives $NI^2 = \frac{R^2}4 - Rr + r^2 = \left(\frac R2 - r\right)^2$.
</details>

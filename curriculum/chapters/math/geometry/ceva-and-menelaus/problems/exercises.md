# Exercises: Ceva and Menelaus

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

Notation as in the text: $x = \frac{BD}{DC}$, $y = \frac{CE}{EA}$, $z = \frac{AF}{FB}$ with signed ratios, $a = BC$, $b = CA$, $c = AB$, $s$ the semiperimeter.

---

### CM.1 🟢 Medians and bisectors
Use Ceva's theorem to prove that the medians of a triangle are concurrent, and that the internal angle bisectors are concurrent. Where does the external bisector at $A$ meet line $BC$, and which cevians through it are concurrent?

### CM.2 🔁 Altitudes by Ceva
Using the right-triangle trigonometry of <a href="/math/geometry/trigonometry/">trigonometry</a>, show that the foot of the altitude from $A$ has $\frac{BH_a}{H_aC} = \frac{c\cos B}{b\cos C}$, and deduce that the altitudes concur.

### CM.3 🟢 Mass points
In triangle $ABC$, $F$ is on $AB$ with $AF : FB = 1 : 2$ and $D$ on $BC$ with $BD : DC = 3 : 1$. Lines $AD$ and $CF$ meet at $P$. Find $AP : PD$, $CP : PF$, and where $BP$ meets $CA$.

### CM.4 🟢 Menelaus by numbers
A line meets $AB$ at $F$ with $AF : FB = 2 : 3$, and meets line $BC$ at $D$ beyond $C$ with $BD = 2\,CD$. Where does it meet $CA$?

### CM.5 🟡 Gergonne and Nagel
Prove that the lines from the vertices to the points where the incircle touches the opposite sides are concurrent (at the Gergonne point), and likewise for the points where the excircles touch the sides (the Nagel point). Find both points' barycentric coordinates.

### CM.6 🟡 Isogonal pairs
Use trigonometric Ceva to show that the reflections of the altitudes in the angle bisectors pass through $O$, so $O$ and $H$ are isogonal conjugates.

### CM.7 🟡 Van Aubel
If $AD$, $BE$, $CF$ meet at $P$, prove $\frac{AP}{PD} = \frac{AF}{FB} + \frac{AE}{EC}$, and deduce that the centroid divides each median $2 : 1$.

### CM.8 🟡 Equal ratios in Routh
Show that when $x = y = z = k$ Routh's formula becomes $\frac{(k - 1)^2}{k^2 + k + 1}$. Which $k$ give an inner triangle of area $\frac17$? Of area $\frac14$?

### CM.9 🟡 Harmonic conjugates
Let $AD$, $BE$, $CF$ concur, and let $EF$ meet $BC$ at $D'$. Prove $\frac{BD'}{D'C} = -\frac{BD}{DC}$. When is there no such $D'$?

### CM.10 🟡 Monge's theorem
Three circles with distinct radii $r_1, r_2, r_3$ and non-collinear centres $O_1, O_2, O_3$ are given. The external centre of similitude $X_{12}$ of the first two is the point of line $O_1O_2$ with $\frac{O_1X_{12}}{X_{12}O_2} = -\frac{r_1}{r_2}$ (where the common external tangents meet). Prove that $X_{12}$, $X_{23}$, $X_{31}$ are collinear.

### CM.11 🟣 Ceva's converse, all cases
Prove carefully that if $xyz = 1$ then $AD$, $BE$, $CF$ are concurrent or all parallel, treating the case $BE \parallel CF$ separately. Give an example where the three cevians are parallel.

### CM.12 🟣 Routh's theorem
Prove Routh's theorem with barycentric coordinates, and deduce Ceva's theorem from it.

### CM.13 🔴 The symmedian
The tangents to the circumcircle of $ABC$ at $B$ and $C$ meet at $T$. Prove that line $AT$ is the reflection of the median from $A$ in the angle bisector at $A$ (the *symmedian*), and that it meets $BC$ at $D$ with $\frac{BD}{DC} = \frac{c^2}{b^2}$.

### CM.14 🔴 Desargues' theorem
Triangles $ABC$ and $A'B'C'$ are *perspective from a point*: lines $AA'$, $BB'$, $CC'$ meet at $O$. Let $Z = AB \cap A'B'$, $X = BC \cap B'C'$, $Y = CA \cap C'A'$. Use Menelaus three times to prove that $X$, $Y$, $Z$ are collinear.

### CM.15 💻 Routh by experiment
Pick random triangles and random $x$, $y$, $z$ (positive and negative), intersect the cevians numerically, and compare the inner triangle's area with Routh's formula. Then pick random transversals and check Menelaus' product.

---

## Solutions

<details><summary>CM.1</summary>

Medians: each ratio is $1$. Bisectors: the bisector from $A$ divides $BC$ in the ratio of the adjacent sides, $\frac{BD}{DC} = \frac cb$, and likewise $\frac{CE}{EA} = \frac ac$, $\frac{AF}{FB} = \frac ba$; the product is $1$. The external bisector at $A$ divides $BC$ externally in the same ratio: $\frac{BD'}{D'C} = -\frac cb$. Together with the external bisectors at $B$ and $C$, which give $-\frac ac$ and $-\frac ba$, the product for internal at $A$ and external at $B$, $C$ is $\frac cb\cdot\left(-\frac ac\right)\cdot\left(-\frac ba\right) = 1$: these concur, at the excentre $I_A$. With the external bisector at $A$ and the internal ones at $B$ and $C$ the product is $-1$, so those three feet are collinear (Menelaus).
</details>

<details><summary>CM.2</summary>

In the right triangle $ABH_a$, $BH_a = c\cos B$; in $ACH_a$, $H_aC = b\cos C$. (If $B$ is obtuse, $H_a$ is beyond $B$, $\cos B < 0$, and the signed ratio is still $\frac{c\cos B}{b\cos C}$.) Cycling, the product is $\frac{c\cos B}{b\cos C}\cdot\frac{a\cos C}{c\cos A}\cdot\frac{b\cos A}{a\cos B} = 1$.
</details>

<details><summary>CM.3</summary>

Masses $\alpha = 2$, $\beta = 1$, $\gamma = 3$ make $\frac{AF}{FB} = \frac\beta\alpha = \frac12$ and $\frac{BD}{DC} = \frac\gamma\beta = 3$. So $\frac{AP}{PD} = \frac{1 + 3}2 = 2$, $\frac{CP}{PF} = \frac{2 + 1}3 = 1$, and $BP$ meets $CA$ at $E$ with $\frac{CE}{EA} = \frac\alpha\gamma = \frac23$.
</details>

<details><summary>CM.4</summary>

$z = \frac23$ and $x = -2$ ($D$ is outside $BC$, with $BD = 2\,CD$). Menelaus: $y = -\frac1{xz} = \frac34$, so $E$ is on segment $CA$ with $CE : EA = 3 : 4$.
</details>

<details><summary>CM.5</summary>

Tangent lengths from $A$, $B$, $C$ to the incircle are $s - a$, $s - b$, $s - c$, so $x = \frac{s - b}{s - c}$, $y = \frac{s - c}{s - a}$, $z = \frac{s - a}{s - b}$, product $1$. Masses with $\frac\gamma\beta = \frac{s - b}{s - c}$ etc. are $\left(\frac1{s - a} : \frac1{s - b} : \frac1{s - c}\right)$. The excircle opposite $A$ touches $BC$ at distance $s - c$ from $B$ and $s - b$ from $C$, so $x = \frac{s - c}{s - b}$, and cyclically; the product is $1$ and the masses are $(s - a : s - b : s - c)$.
</details>

<details><summary>CM.6</summary>

The altitude from $A$ makes $\angle BAH_a = 90° - B$ and $\angle H_aAC = 90° - C$. The line $AO$ makes $\angle BAO = 90° - C$ (triangle $OAB$ is isosceles with apex angle $2C$) and $\angle OAC = 90° - B$: the same two angles, swapped. So $AO$ is the reflection of $AH_a$ in the bisector, and the same at $B$ and $C$. The reflected altitudes all pass through $O$, so $O$ is the isogonal conjugate of $H$. (The corollary's formula agrees: $(\tan A : \tan B : \tan C)^* = (a^2\cot A : \ldots) \propto (\sin2A : \sin2B : \sin2C)$, since $a^2\cot A = 4R^2\sin A\cos A$.)
</details>

<details><summary>CM.7</summary>

With masses $\alpha, \beta, \gamma$: $\frac{AF}{FB} = \frac\beta\alpha$, $\frac{AE}{EC} = \frac{1}{y} = \frac\gamma\alpha$, and $\frac{AP}{PD} = \frac{\beta + \gamma}\alpha$, which is the sum. For the centroid, $1 + 1 = 2$.
</details>

<details><summary>CM.8</summary>

$xyz - 1 = k^3 - 1 = (k - 1)(k^2 + k + 1)$ and each factor of the denominator is $k^2 + k + 1$, so the ratio is $\frac{(k - 1)^2(k^2 + k + 1)^2}{(k^2 + k + 1)^3} = \frac{(k - 1)^2}{k^2 + k + 1}$. Setting it to $\frac17$: $7(k - 1)^2 = k^2 + k + 1$, $6k^2 - 15k + 6 = 0$, so $k = 2$ or $\frac12$ (the same picture traversed the other way). Setting it to $\frac14$: $3k^2 - 9k + 3 = 0$, $k = \frac{3 \pm \sqrt5}2$.
</details>

<details><summary>CM.9</summary>

Ceva: $xyz = 1$. Menelaus for $D'$, $E$, $F$: $\frac{BD'}{D'C}yz = -1$. Dividing, $\frac{BD'}{D'C} = -x$. There's no $D'$ when $EF \parallel BC$, which happens exactly when $x = 1$ ($D$ the midpoint): the harmonic conjugate of the midpoint is the point at infinity.
</details>

<details><summary>CM.10</summary>

In triangle $O_1O_2O_3$ the three points lie on the side lines, with ratios $-\frac{r_1}{r_2}$, $-\frac{r_2}{r_3}$, $-\frac{r_3}{r_1}$. The product is $-1$, so by Menelaus they're collinear. (Using one external and two internal centres, ratios $-, +, +$, gives the other collinear triples.)
</details>

<details><summary>CM.11</summary>

Suppose $xyz = 1$. If $BE$ and $CF$ meet at a point $P$, then $AP$ is not parallel to $BC$: otherwise the forward direction, applied to the cevians $AP$, $BE$, $CF$ through $P$ (the first meeting $BC$ at infinity, ratio $-1$), would give $-yz = 1$, so $x = -1$, which no point has. So $AP$ meets $BC$ at $D'$ with $\frac{BD'}{D'C}yz = 1$, hence $\frac{BD'}{D'C} = x$ and $D' = D$. If instead $BE \parallel CF$, the line through $A$ parallel to both meets $BC$ at some $D''$ (it can't be parallel to $BC$ too), and the forward direction for parallel cevians gives $\frac{BD''}{D''C}yz = 1$, so $D'' = D$ and the three cevians are parallel.

Example: $A = (0, 1)$, $B = (0, 0)$, $C = (1, 0)$ and three lines of slope $-2$. The one through $A$ meets $BC$ at $D = (\frac12, 0)$, so $x = 1$. The one through $B$ meets line $CA$ at $E = (-1, 2) = C + 2(A - C)$, so $y = \frac2{1 - 2} = -2$. The one through $C$ meets line $AB$ at $F = (0, 2) = A - (B - A)$, so $z = \frac{-1}{1 - (-1)} = -\frac12$. The product is $1$.
</details>

<details><summary>CM.12</summary>

The proof is the text's Theorem 6. If $xyz = 1$ (and no two cevians are parallel), the area is $0$, so $X_1 = AD \cap BE$, $X_2 = BE \cap CF$, $X_3 = CF \cap AD$ are collinear. If $X_1 \ne X_2$, the line through them is $BE$, so $X_3$ is on $BE$ as well as on $CF$ and $AD$; then $X_3 = BE \cap CF = X_2$ and $X_3 = AD \cap BE = X_1$, a contradiction. So $X_1 = X_2$, which lies on all three cevians.
</details>

<details><summary>CM.13</summary>

Let $D$ be where $AT$ meets $BC$. Then $\frac{BD}{DC} = \frac{[ABT]}{[ACT]} = \frac{AB\cdot BT\sin\angle ABT}{AC\cdot CT\sin\angle ACT}$. Tangents give $BT = CT$, and the tangent–chord angle gives $\angle TBC = \angle TCB = A$, so $\angle ABT = B + A$ and $\angle ACT = C + A$ (for an acute triangle). As $\sin(A + B) = \sin C$ and $\sin(A + C) = \sin B$, $\frac{BD}{DC} = \frac{c\sin C}{b\sin B} = \frac{c^2}{b^2}$. Now the median $AM$ has $1 = \frac{c\sin\angle BAM}{b\sin\angle MAC}$ by the ratio lemma, and its reflection $AD^*$ swaps the angles, so $\frac{BD^*}{D^*C} = \frac{c\sin\angle MAC}{b\sin\angle BAM} = \frac cb\cdot\frac cb = \frac{c^2}{b^2}$. So $D^* = D$.
</details>

<details><summary>CM.14</summary>

Menelaus in triangle $OAB$ with the line $A'B'Z$: $\frac{OA'}{A'A}\cdot\frac{AZ}{ZB}\cdot\frac{BB'}{B'O} = -1$. In $OBC$ with $B'C'X$: $\frac{OB'}{B'B}\cdot\frac{BX}{XC}\cdot\frac{CC'}{C'O} = -1$. In $OCA$ with $C'A'Y$: $\frac{OC'}{C'C}\cdot\frac{CY}{YA}\cdot\frac{AA'}{A'O} = -1$. Multiply. Since $\frac{AA'}{A'O} = \frac{A'A}{OA'}$ (both numerator and denominator change sign), the factors $\frac{OA'}{A'A}\cdot\frac{A'A}{OA'}$ cancel to $1$, and likewise for $B'$ and $C'$. What's left is $\frac{AZ}{ZB}\cdot\frac{BX}{XC}\cdot\frac{CY}{YA} = -1$, Menelaus for $X$, $Y$, $Z$ in triangle $ABC$.
</details>

<details><summary>CM.15</summary>

See [`sims/ceva.py`](../sims/ceva.py). Over thousands of trials Routh's formula matches the computed area and the Menelaus product is $-1$ to rounding error.
</details>

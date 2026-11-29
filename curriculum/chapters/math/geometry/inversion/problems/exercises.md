# Exercises: Inversion

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

Notation as in the text: inversion in the circle $\omega$ with centre $O$ and radius $r$, $P \mapsto P^*$.

---

### IV.1 🟢 Points
Invert $(1, 1)$, $(4, 0)$, $(0, -\frac12)$ and $(3, 4)$ in the circle of radius $2$ centred at the origin.

### IV.2 🟢 Lines and circles
Find the images under inversion in the unit circle of the line $x = 1$, the line $y = x$, the circle $(x - 3)^2 + y^2 = 1$ and the circle $(x - 1)^2 + y^2 = 1$.

### IV.3 🟢 Fixed circles
Which of these circles are fixed by inversion in the unit circle: centre $(2, 0)$ radius $\sqrt3$; centre $(0, 5)$ radius $\sqrt{24}$; centre $(1, 1)$ radius $1$?

### IV.4 🟢 The distance formula
With $P = (1, 0)$ and $Q = (0, 2)$, compute $P^*Q^*$ under inversion in the unit circle directly and from the distance formula.

### IV.5 🟡 Tangent circles
Two circles touch at $T$. Describe their images under inversion centred at $T$, at a point of one of them other than $T$, and at a point on neither.

### IV.6 🟡 Inverse points and Apollonius
Show that the inverse $P^*$ of $P$ in $\omega$ satisfies $\frac{XP}{XP^*} = \frac{OP}{r}$ for every point $X$ of $\omega$. Deduce that $\omega$ is a circle of Apollonius for $P$ and $P^*$.

### IV.7 🟡 Pappus's chain
Prove Pappus's theorem: in the chain of the tour, the centre of the $n$-th circle is $n\,d_n$ above the line of centres. Then derive $d_n = \frac{c(1 - c)}{c + n^2(1 - c)^2}$ for $AB = 1$, $AC = c$.

### IV.8 🔁 Concentric circles
Using the limiting points from <a href="/math/geometry/power-of-a-point-and-radical-axes/">power of a point and radical axes</a>, invert the circles $x^2 + y^2 = 9$ and $(x - 1)^2 + y^2 = 1$ into concentric circles: find the limiting points, and the ratio of the radii of the images.

### IV.9 🟡 When does a Steiner chain close?
Show that between concentric circles of radii $a < b$ a chain of $n$ tangent circles closes exactly when $\frac{b - a}{b + a} = \sin\frac\pi n$. Check that this is the case $d = 0$ of Steiner's formula $(R - r)^2 - 4Rr\tan^2\frac\pi n = d^2$.

### IV.10 🟡 The √(bc) inversion
In triangle $ABC$ with $b = CA$, $c = AB$, let $\Phi$ be inversion centred at $A$ with radius $\sqrt{bc}$ followed by reflection in the bisector of angle $A$. Show that $\Phi$ swaps $B$ and $C$, maps line $BC$ to the circumcircle, and maps the circumcircle to line $BC$.

### IV.11 🟣 Images of lines and circles
Prove Theorem 3 of the text: lines through $O$ are fixed, lines not through $O$ and circles through $O$ are swapped, and circles not through $O$ map to circles.

### IV.12 🟣 Conformality
Prove that inversion preserves the angle between two circles meeting at a point $P \ne O$, and deduce that a circle orthogonal to $\omega$ is mapped to itself.

### IV.13 🔴 Four tangent circles
Circles $\omega_1, \omega_2, \omega_3, \omega_4$ are such that $\omega_1$ and $\omega_2$ touch externally at $P$, $\omega_2$ and $\omega_3$ at $Q$, $\omega_3$ and $\omega_4$ at $R$, and $\omega_4$ and $\omega_1$ at $S$. Prove that $P$, $Q$, $R$, $S$ are concyclic.

### IV.14 🔴 Ptolemy for circles touching a line
Three circles of radii $a$, $b$, $c$ touch a line $\ell$ at $A$, $B$, $C$ (in this order) and each touches the other two externally. Prove $\frac1{\sqrt b} = \frac1{\sqrt a} + \frac1{\sqrt c}$ by first showing that two circles of radii $x$, $y$ touching each other externally and touching $\ell$ have their points of contact with $\ell$ at distance $2\sqrt{xy}$.

### IV.15 💻 Steiner chains
Build a Steiner chain by inverting a ring of equal circles between concentric circles, and check numerically that every circle touches its neighbours and both outer circles. Then verify Steiner's formula for the two images, for $n = 3, \ldots, 10$.

---

## Solutions

<details><summary>IV.1</summary>

$P^* = \frac{4}{|P|^2}P$: $(1, 1) \mapsto (2, 2)$; $(4, 0) \mapsto (1, 0)$; $(0, -\frac12) \mapsto (0, -8)$; $(3, 4) \mapsto \frac4{25}(3, 4) = (0.48, 0.64)$.
</details>

<details><summary>IV.2</summary>

$x = 1$: the circle with centre $(\frac12, 0)$ and radius $\frac12$. $y = x$ passes through $O$, so it's fixed (as a set). $(x - 3)^2 + y^2 = 1$: power $8$, so the circle scaled by $\frac18$, centre $(\frac38, 0)$, radius $\frac18$. $(x - 1)^2 + y^2 = 1$ passes through $O$; its diameter from $O$ ends at $(2, 0) \mapsto (\frac12, 0)$, so its image is the line $x = \frac12$.
</details>

<details><summary>IV.3</summary>

Fixed iff $|K|^2 - \rho^2 = 1$: $4 - 3 = 1$ yes; $25 - 24 = 1$ yes; $2 - 1 = 1$ yes. All three.
</details>

<details><summary>IV.4</summary>

$P^* = (1, 0)$ and $Q^* = (0, \frac12)$, so $P^*Q^* = \sqrt{1 + \frac14} = \frac{\sqrt5}2$. The formula: $\frac{PQ}{OP\cdot OQ} = \frac{\sqrt5}{1\cdot2}$.
</details>

<details><summary>IV.5</summary>

Centred at $T$: two parallel lines (both pass through $T$ and they have no other common point). Centred at a point of one circle other than $T$: that circle becomes a line, the other a circle tangent to it. Centred at a point on neither: two circles touching at $T^*$, since only circles through the centre become lines and tangency is preserved.
</details>

<details><summary>IV.6</summary>

For $X$ on $\omega$, $OX = r$, so $\frac{OP}{OX} = \frac{OX}{OP^*}$, and triangles $OPX$ and $OXP^*$ share the angle at $O$, hence are similar: $\frac{XP}{P^*X} = \frac{OP}{OX} = \frac{OP}r$. The ratio is the same for every $X$ on $\omega$, so $\omega$ is contained in, hence equal to, the circle $\{X : \frac{XP}{XP^*} = \frac{OP}r\}$.
</details>

<details><summary>IV.7</summary>

Invert centred at $A$ with radius chosen so that the $n$-th circle $\gamma_n$ is orthogonal to $\omega$ (radius$^2$ $= \operatorname{pow}(A, \gamma_n)$); then $\gamma_n$ is fixed. The big circles pass through $A$ and are centred on the line $AB$, so they become lines perpendicular to $AB$: a strip. Every chain circle touches both, so its image touches both lines: they all have diameter equal to the strip's width, which is $d_n$, the diameter of the fixed circle $\gamma_n$. Circle $0$ is centred on line $AB$, which inversion at $A$ preserves, and it is symmetric in that line, so its image is centred on it. The images then stack: the $k$-th centre is $k\,d_n$ above the line. The $n$-th is $\gamma_n$ itself, so its centre is $n\,d_n$ above the line. The formula for $d_n$ is the text's worked example (d).
</details>

<details><summary>IV.8</summary>

The radical axis: $x^2 + y^2 - 9 = x^2 + y^2 - 2x$, so $x = \frac92$. The limiting points are the point-circles of the family, on the $x$-axis at distance from $(\frac92, 0)$ equal to the tangent length: $\operatorname{pow}((\frac92, 0)) = \frac{81}4 - 9 = \frac{45}4$, so $U, V = \frac92 \mp \frac{3\sqrt5}2$, i.e. $U \approx 1.146$, $V \approx 7.854$. Check: $U\cdot V = \frac{81 - 45}4 = 9$ (inverse in the first circle) and $(U - 1)(V - 1) = 9 - 9 + 1 = 1$ (inverse in the second). Invert at $U$ with radius $1$: the first circle meets the $x$-axis at $\pm3$, which go to $U + \frac1{\pm3 - U}$, i.e. $U + 0.540$ and $U - 0.241$; the image has radius $\frac12(0.540 + 0.241) = 0.390$. The second meets the axis at $0$ and $2$: $U - 0.873$ and $U + 1.172$, radius $1.022$. Both are centred at $V^* = U + \frac1{V - U} = U + 0.149$ (check: $\frac12(0.540 - 0.241) = 0.149$ and $\frac12(1.172 - 0.873) = 0.149$). The ratio of radii is $\approx 2.618 = \frac{3 + \sqrt5}2$.
</details>

<details><summary>IV.9</summary>

Each chain circle has radius $\rho = \frac{b - a}2$ and centre at distance $m = \frac{a + b}2$ from the common centre. Neighbours touch when their centres are $2\rho$ apart, i.e. subtend the angle $2\theta$ with $\sin\theta = \frac\rho m = \frac{b - a}{b + a}$. The chain of $n$ closes iff $2n\theta = 360°$, i.e. $\theta = \frac\pi n$. Steiner's formula at $d = 0$: $(R - r)^2 = 4Rr\tan^2\frac\pi n$. With $s = \sin\frac\pi n$ and $\frac rR = \frac{1 - s}{1 + s}$: $\frac{(R - r)^2}{4Rr} = \frac{(1 - r/R)^2}{4r/R} = \frac{4s^2/(1 + s)^2}{4(1 - s)/(1 + s)} = \frac{s^2}{1 - s^2} = \tan^2\frac\pi n$.
</details>

<details><summary>IV.10</summary>

The inversion sends $B$ (at distance $c$) to the point of ray $AB$ at distance $\frac{bc}c = b$, and reflection in the bisector carries ray $AB$ to ray $AC$, landing on $C$. Likewise $C \mapsto B$. Line $BC$ doesn't pass through $A$, so it becomes a circle through $A$ (inversion), then another circle through $A$ (reflection), which passes through the images of $B$ and $C$, i.e. $C$ and $B$: that's the circumcircle. $\Phi$ is an involution (the inversion and the reflection commute, as the reflection fixes $A$ and preserves distances from it), so it maps the circumcircle back to line $BC$.
</details>

<details><summary>IV.11</summary>

The text's Theorem 3.
</details>

<details><summary>IV.12</summary>

The text's Theorem 4, applied to the tangent lines of the two circles at $P$. For the corollary: a circle $\gamma$ orthogonal to $\omega$ meets it at $X$; its image passes through $X^* = X$ and, by Theorem 3(c), is the homothetic image of $\gamma$ with ratio $\frac{r^2}{\operatorname{pow}(O, \gamma)} = \frac{r^2}{r^2} = 1$, so it is $\gamma$. (The text's Theorem 5.)
</details>

<details><summary>IV.13</summary>

Invert at $P$. $\omega_1$ and $\omega_2$ pass through $P$ and touch only there, so they become parallel lines $\ell_1$, $\ell_2$. $\omega_3$ touches $\omega_2$ at $Q$, so its image $\omega_3^*$ is a circle touching $\ell_2$ at $Q^*$; likewise $\omega_4^*$ touches $\ell_1$ at $S^*$, and $\omega_3^*$ and $\omega_4^*$ touch each other at $R^*$. The homothety at $R^*$ with negative ratio that maps $\omega_3^*$ to $\omega_4^*$ (they touch externally) sends the tangent $\ell_2$ of $\omega_3^*$ to a parallel tangent of $\omega_4^*$ on the opposite side, which is $\ell_1$, and the contact point $Q^*$ to the contact point $S^*$. So $Q^*$, $R^*$, $S^*$ are collinear on a line not through $P$, and inverting back, $Q$, $R$, $S$ lie on a circle through $P$. (If the tangencies were not all external, the same argument works with a positive ratio.)
</details>

<details><summary>IV.14</summary>

Circles of radii $x$, $y$ touching $\ell$ at $X$, $Y$ and each other externally: their centres are $x + y$ apart and their heights differ by $|x - y|$, so $XY^2 = (x + y)^2 - (x - y)^2 = 4xy$. So $AB = 2\sqrt{ab}$, $BC = 2\sqrt{bc}$, $AC = 2\sqrt{ac}$, and $AC = AB + BC$ gives $\sqrt{ac} = \sqrt{ab} + \sqrt{bc}$. Divide by $\sqrt{abc}$: $\frac1{\sqrt b} = \frac1{\sqrt c} + \frac1{\sqrt a}$. This is the formula behind Ford circles and Descartes' circle theorem with one circle replaced by a line; inverting at a point of $\ell$ turns the configuration into four mutually tangent circles.
</details>

<details><summary>IV.15</summary>

See [`sims/inversion.py`](../sims/inversion.py): the tangency errors are at rounding level, and Steiner's formula holds for every $n$ and every offset tried.
</details>

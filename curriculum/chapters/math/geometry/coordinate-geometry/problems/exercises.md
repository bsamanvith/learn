# Exercises: Coordinate geometry

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CG.1 🟢 Distance and midpoint
Find the distance between $(-2, 5)$ and $(4, -3)$, and their midpoint.

### CG.2 🟢 A line through two points
Find the equation of the line through $(-1, 4)$ and $(3, -4)$ in the forms $y = mx + c$ and $ax + by + c = 0$.

### CG.3 🟢 Where they cross
Find the intersection of $y = 2x - 3$ and $x + 3y = 12$.

### CG.4 🟢 What kind of triangle?
Show that $(1, 1)$, $(5, 3)$, $(3, 7)$ form a right isosceles triangle, and find its area.

### CG.5 🟡 Perpendicular bisector
Find the perpendicular bisector of the segment from $(2, 1)$ to $(6, 5)$.

### CG.6 🟡 Parallel lines
How far apart are the lines $2x + y = 3$ and $2x + y = -7$?

### CG.7 🟡 Circle on a diameter
Find the circle with diameter from $(-1, 2)$ to $(5, 10)$.

### CG.8 🟡 Tangent line
Find the tangent to $x^2 + y^2 = 25$ at $(3, 4)$, and the tangent to $(x - 1)^2 + (y + 2)^2 = 10$ at $(2, 1)$.

### CG.9 🟡 Reflection
Reflect $(5, 1)$ in the line $y = 2x$.

### CG.10 🟡 Shoelace
Find the area of the triangle $(2, 1), (7, 3), (4, 8)$.

### CG.11 🟣 Midpoint of the hypotenuse
Prove with coordinates that the midpoint of the hypotenuse of a right triangle is the same distance from all three vertices.

### CG.12 🟣 Parallelogram law
Prove that in any parallelogram the sum of the squares of the diagonals equals the sum of the squares of the four sides.

### CG.13 🔴 Euler line
Place a triangle's circumcentre at the origin, so $|A| = |B| = |C| = R$. Show that $H = A + B + C$ lies on all three altitudes (so it's the orthocentre), and deduce that the circumcentre $O$, centroid $G$ and orthocentre $H$ are collinear with $OH = 3\,OG$.

### CG.14 🔁 When do two lines miss?
For which $k$ and $c$ do the lines $2x + ky = 4$ and $x + 3y = c$ meet in exactly one point, in none, or in infinitely many? Compare with the <a href="/math/precalculus/algebra-and-equations/">systems of equations</a> picture.

### CG.15 💻 Fitting a circle
Generate 50 points on the circle with centre $(2, -1)$ and radius $3$, adding Gaussian noise of standard deviation $0.05$ to each coordinate. Fit $x^2 + y^2 + Dx + Ey + F = 0$ by least squares (it's linear in $D, E, F$) and recover the centre and radius.

---

## Solutions

<details><summary>CG.1</summary>

$\sqrt{36 + 64} = 10$; midpoint $(1, 1)$.
</details>

<details><summary>CG.2</summary>

$m = \frac{-8}4 = -2$, $y - 4 = -2(x + 1)$, $y = -2x + 2$, or $2x + y - 2 = 0$.
</details>

<details><summary>CG.3</summary>

$x + 3(2x - 3) = 12$, $x = 3$, $y = 3$: the point $(3, 3)$.
</details>

<details><summary>CG.4</summary>

Squared sides: $|(1, 1)(5, 3)|^2 = 20$, $|(5, 3)(3, 7)|^2 = 20$, $|(1, 1)(3, 7)|^2 = 40 = 20 + 20$. Right-angled at $(5, 3)$ (converse of Pythagoras) and isosceles. Area $\frac12\cdot\sqrt{20}\cdot\sqrt{20} = 10$.
</details>

<details><summary>CG.5</summary>

Midpoint $(4, 3)$; the segment has slope $1$, so the bisector has slope $-1$: $y = -x + 7$.
</details>

<details><summary>CG.6</summary>

$\frac{|3 - (-7)|}{\sqrt{4 + 1}} = \frac{10}{\sqrt5} = 2\sqrt5 \approx 4.47$.
</details>

<details><summary>CG.7</summary>

Centre $(2, 6)$, radius $\frac12\sqrt{36 + 64} = 5$: $(x - 2)^2 + (y - 6)^2 = 25$.
</details>

<details><summary>CG.8</summary>

The tangent is perpendicular to the radius. At $(3, 4)$ the radius has direction $(3, 4)$, so the tangent is $3x + 4y = 25$. For the second circle the radius direction is $(2 - 1, 1 + 2) = (1, 3)$: $1(x - 2) + 3(y - 1) = 0$, i.e. $x + 3y = 5$.
</details>

<details><summary>CG.9</summary>

Project onto the direction $(1, 2)$: $\frac{(5, 1)\cdot(1, 2)}5(1, 2) = \left(\frac75, \frac{14}5\right)$. The reflection is twice the projection minus the point: $\left(-\frac{11}5, \frac{23}5\right)$. Check: its midpoint with $(5, 1)$ is $\left(\frac75, \frac{14}5\right)$, on the line, and the difference $(-\frac{36}5, \frac{18}5)$ is perpendicular to $(1, 2)$.
</details>

<details><summary>CG.10</summary>

$\frac12|(2\cdot3 - 7\cdot1) + (7\cdot8 - 4\cdot3) + (4\cdot1 - 2\cdot8)| = \frac12|-1 + 44 - 12| = 15.5$.
</details>

<details><summary>CG.11</summary>

Put the right angle at $(0, 0)$ and the others at $(a, 0)$, $(0, b)$. The midpoint of the hypotenuse is $(\frac a2, \frac b2)$, at distance $\frac12\sqrt{a^2 + b^2}$ from all three vertices. So the hypotenuse is a diameter of the circumcircle (Thales again).
</details>

<details><summary>CG.12</summary>

Vertices $0$, $u$, $u + v$, $v$ (as vectors). Diagonals $u + v$ and $u - v$: $|u + v|^2 + |u - v|^2 = 2|u|^2 + 2|v|^2$, the cross terms $\pm2u\cdot v$ cancelling. That is the sum of the squares of the four sides.
</details>

<details><summary>CG.13</summary>

$(H - A)\cdot(B - C) = (B + C)\cdot(B - C) = |B|^2 - |C|^2 = 0$, so the line through $A$ and $H$ is perpendicular to $BC$: $H$ is on the altitude from $A$, and likewise the others. With $O = 0$, $G = \frac{A + B + C}3 = \frac H3$: $O$, $G$, $H$ are collinear and $OH = 3\,OG$. This is the Euler line.
</details>

<details><summary>CG.14</summary>

The determinant is $2\cdot3 - k\cdot1 = 6 - k$. If $k \ne 6$: exactly one point. If $k = 6$ the lines are parallel ($2x + 6y = 4$ is $x + 3y = 2$): the same line if $c = 2$, no intersection otherwise.
</details>

<details><summary>CG.15</summary>

Each point gives the linear equation $xD + yE + F = -(x^2 + y^2)$; solving the $50 \times 3$ least-squares problem recovers centre $(-\frac D2, -\frac E2) \approx (2, -1)$ and radius $\approx 3$, to about two decimals. See [`sims/coords.py`](../sims/coords.py). (This algebraic fit is slightly biased for noisy data; minimising geometric distance is better but non-linear.)
</details>

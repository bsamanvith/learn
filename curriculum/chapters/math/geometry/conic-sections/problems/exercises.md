# Exercises: Conic sections

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CN.1 🟢 Reading an ellipse
Find $a$, $b$, $c$, $e$ and the foci of $\frac{x^2}{49} + \frac{y^2}{24} = 1$.

### CN.2 🟢 An ellipse from its foci
Find the ellipse with foci $(0, \pm2)$ and major axis of length $8$.

### CN.3 🟢 A hyperbola from its asymptotes
Find the hyperbola with vertices $(0, \pm4)$ and asymptotes $y = \pm2x$, and its foci.

### CN.4 🟢 A parabola
Find the parabola with focus $(2, 0)$ and directrix $x = -2$.

### CN.5 🟡 Completing squares
Identify $x^2 - 4y^2 + 6x + 16y - 11 = 0$: its type, centre, $a$, $b$, foci and asymptotes.

### CN.6 🟡 Turning the axes
Show that $7x^2 - 6\sqrt3\,xy + 13y^2 = 16$ is an ellipse, and find the directions and lengths of its semi-axes.

### CN.7 🟡 Halley's comet
Halley's comet has $a \approx 17.8$ AU and $e \approx 0.967$. How close does it come to the Sun, and how far does it go?

### CN.8 🟡 Whispering gallery
An elliptical room is $20$ m long and $16$ m wide. Where should two people stand to hear each other's whispers, and how far does the sound travel?

### CN.9 🟡 Latus rectum
Show that the chord of the ellipse $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ through a focus, perpendicular to the major axis, has length $\frac{2b^2}a = 2\ell$. What is the corresponding chord of $x^2 = 4fy$?

### CN.10 🟡 Tangent to an ellipse
Show that the line $\frac{xx_0}{a^2} + \frac{yy_0}{b^2} = 1$ meets the ellipse $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ only at its point $(x_0, y_0)$, so it is the tangent there.

### CN.11 🟣 Area of an ellipse
Prove that the ellipse $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ has area $\pi ab$ by comparing it with a circle.

### CN.12 🟣 Product of focal distances
Prove that the distances from the two foci of an ellipse to any tangent line multiply to $b^2$.

### CN.13 🔴 Perpendicular tangents
(a) Show that the tangents to $x^2 = 4fy$ at two points are perpendicular exactly when they meet on the directrix. (b) Show that the points from which the two tangents to $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ are perpendicular form the circle $x^2 + y^2 = a^2 + b^2$ (the *director circle*). Use that $y = mx + k$ is tangent iff $k^2 = a^2m^2 + b^2$.

### CN.14 🔁 When is it an ellipse?
For which $k$ is $x^2 + kxy + y^2 = 1$ an ellipse, a hyperbola, or something else? Relate the answer to the matrix $\begin{pmatrix}1 & k/2\\ k/2 & 1\end{pmatrix}$ being <a href="/math/linalg/positive-definite-matrices/">positive definite</a>.

### CN.15 💻 An orbit from Newton's law
Integrate $\ddot{\mathbf r} = -\frac{\mathbf r}{|\mathbf r|^3}$ (units with $GM = 1$) from $\mathbf r = (1, 0)$, $\dot{\mathbf r} = (0, 1.2)$. Check that the path is the conic $r = \frac\ell{1 + e\cos\theta}$ with $e = \sqrt{1 + 2Eh^2}$ and $\ell = h^2$ (energy $E = \frac12v^2 - \frac1r$, angular momentum $h = |\mathbf r \times \dot{\mathbf r}|$), that the period is $2\pi a^{3/2}$, and that equal times sweep equal areas.

---

## Solutions

<details><summary>CN.1</summary>

$a = 7$, $b = \sqrt{24} = 2\sqrt6$, $c = \sqrt{49 - 24} = 5$, $e = \frac57$, foci $(\pm5, 0)$.
</details>

<details><summary>CN.2</summary>

The major axis is vertical: $a = 4$, $c = 2$, $b^2 = 12$. So $\frac{x^2}{12} + \frac{y^2}{16} = 1$.
</details>

<details><summary>CN.3</summary>

It opens up and down: $\frac{y^2}{16} - \frac{x^2}{b^2} = 1$ with asymptotes $y = \pm\frac4bx$, so $b = 2$: $\frac{y^2}{16} - \frac{x^2}4 = 1$. $c = \sqrt{20} = 2\sqrt5$, foci $(0, \pm2\sqrt5)$.
</details>

<details><summary>CN.4</summary>

$(x - 2)^2 + y^2 = (x + 2)^2$ gives $y^2 = 8x$ ($f = 2$).
</details>

<details><summary>CN.5</summary>

$(x + 3)^2 - 9 - 4(y - 2)^2 + 16 - 11 = 0$, i.e. $\frac{(x + 3)^2}4 - (y - 2)^2 = 1$: a hyperbola with centre $(-3, 2)$, $a = 2$, $b = 1$, $c = \sqrt5$, foci $(-3 \pm \sqrt5, 2)$, asymptotes $y - 2 = \pm\frac12(x + 3)$.
</details>

<details><summary>CN.6</summary>

$B^2 - 4AC = 108 - 364 < 0$: an ellipse (or nothing, but $(0, \pm\frac4{\sqrt{13}})$ are on it). The matrix $\begin{pmatrix}7 & -3\sqrt3\\ -3\sqrt3 & 13\end{pmatrix}$ has trace $20$ and determinant $91 - 27 = 64$, so eigenvalues $4$ and $16$. The eigenvector for $4$ is $(\sqrt3, 1)$, at $30°$: check $7\cdot\frac34 - 6\sqrt3\cdot\frac{\sqrt3}4 + 13\cdot\frac14 = 4$. In turned axes $4X^2 + 16Y^2 = 16$, i.e. $\frac{X^2}4 + Y^2 = 1$: semi-axis $2$ along the direction at $30°$, semi-axis $1$ along $120°$.
</details>

<details><summary>CN.7</summary>

Perihelion $a(1 - e) = 17.8 \times 0.033 \approx 0.59$ AU, inside Venus's orbit; aphelion $a(1 + e) \approx 35.0$ AU, beyond Neptune's.
</details>

<details><summary>CN.8</summary>

$a = 10$, $b = 8$, $c = 6$: stand at the foci, $6$ m either side of the centre on the long axis, i.e. $4$ m from each end wall. Every reflected path from one focus to the other has length $2a = 20$ m, so the reflections arrive together.
</details>

<details><summary>CN.9</summary>

At $x = c$: $\frac{y^2}{b^2} = 1 - \frac{c^2}{a^2} = \frac{b^2}{a^2}$, so $y = \pm\frac{b^2}a$ and the chord is $\frac{2b^2}a$. Since $b^2 = a^2(1 - e^2)$ this is $2a(1 - e^2) = 2\ell$. For the parabola, at $y = f$: $x^2 = 4f^2$, so the chord is $4f$ (and $\ell = 2f$, matching $r = \frac\ell{1 + \cos\theta}$ at $\theta = \frac\pi2$).
</details>

<details><summary>CN.10</summary>

Parametrise $x_0 = a\cos t_0$, $y_0 = b\sin t_0$ and a point of the ellipse as $(a\cos t, b\sin t)$. It lies on the line iff $\cos t\cos t_0 + \sin t\sin t_0 = 1$, i.e. $\cos(t - t_0) = 1$, i.e. $t = t_0$. A line meeting a convex closed curve in exactly one point, with the curve on one side, is the tangent.
</details>

<details><summary>CN.11</summary>

The map $(x, y) \mapsto (x, \frac bay)$ sends the circle $x^2 + y^2 = a^2$ onto the ellipse and multiplies every vertical length by $\frac ba$, so (slicing into thin vertical strips, Cavalieri-style) it multiplies areas by $\frac ba$: $\pi a^2\cdot\frac ba = \pi ab$.
</details>

<details><summary>CN.12</summary>

By CN.10 the tangent at $(x_0, y_0)$ is $\frac{x_0}{a^2}x + \frac{y_0}{b^2}y - 1 = 0$. The distances from $(\pm c, 0)$ are $\frac{|1 \mp cx_0/a^2|}N$ with $N^2 = \frac{x_0^2}{a^4} + \frac{y_0^2}{b^4}$. Their product is $\frac{1 - c^2x_0^2/a^4}{N^2}$. Using $y_0^2 = b^2(1 - \frac{x_0^2}{a^2})$, $N^2 = \frac{b^2x_0^2 + a^4 - a^2x_0^2}{a^4b^2} = \frac{a^4 - c^2x_0^2}{a^4b^2}$, and the numerator is $\frac{a^4 - c^2x_0^2}{a^4}$. The ratio is $b^2$.
</details>

<details><summary>CN.13</summary>

(a) The tangent at $(t, \frac{t^2}{4f})$ is $y = \frac t{2f}x - \frac{t^2}{4f}$. Two of them meet at $x = \frac{t_1 + t_2}2$, $y = \frac{t_1t_2}{4f}$. They're perpendicular iff $\frac{t_1t_2}{4f^2} = -1$, iff $y = -f$: the directrix. (b) From $(X, Y)$, a line $y - Y = m(x - X)$ has $k = Y - mX$, and it's tangent iff $(Y - mX)^2 = a^2m^2 + b^2$, i.e. $(X^2 - a^2)m^2 - 2XYm + (Y^2 - b^2) = 0$. The two tangent slopes are its roots, perpendicular iff their product $\frac{Y^2 - b^2}{X^2 - a^2} = -1$, i.e. $X^2 + Y^2 = a^2 + b^2$. (When $X = \pm a$ one tangent is vertical, the other horizontal, $Y = \pm b$, again on the circle.)
</details>

<details><summary>CN.14</summary>

$B^2 - 4AC = k^2 - 4$. For $|k| < 2$ it's an ellipse: the eigenvalues $1 \pm \frac k2$ are both positive, so the matrix is positive definite. For $|k| > 2$ the eigenvalues have opposite signs: a hyperbola. For $k = \pm2$ it's $(x \pm y)^2 = 1$: two parallel lines, the degenerate parabola, with one eigenvalue $0$.
</details>

<details><summary>CN.15</summary>

$E = 0.72 - 1 = -0.28$ and $h = 1.2$, so $e = \sqrt{1 - 0.56\cdot1.44} = 0.44$, $\ell = 1.44$, $a = -\frac1{2E} = 1.786$, period $2\pi a^{3/2} \approx 14.99$. A fourth-order Runge–Kutta (or leapfrog) integration stays on $r = \frac{1.44}{1 + 0.44\cos\theta}$ to many digits and returns to $(1, 0)$ after one period; the area swept per unit time is $\frac h2 = 0.6$ throughout. See [`sims/conics.py`](../sims/conics.py).
</details>

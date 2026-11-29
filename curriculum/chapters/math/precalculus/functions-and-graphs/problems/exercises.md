# Exercises: Functions and their graphs

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### FG.1 🟢 Domains
Find the natural domain of $\sqrt{x + 4}$, $\frac{1}{x^2 - 9}$, $\sqrt{\frac{x}{x - 2}}$ and $\frac{1}{|x| - 1}$.

### FG.2 🟢 Ranges
Find the range of $x^2 - 4x + 1$ on $\mathbb R$, of $\frac1x$ on $[\frac12, 4]$, and of $|x - 1|$ on $[-2, 2]$.

### FG.3 🟢 Sketch by transformation
Starting from known graphs, sketch $y = (x - 2)^2 - 1$, $y = -|x + 1| + 2$, $y = \sqrt{-x}$ and $y = \frac{1}{x - 3} + 1$. Give each vertex, intercept or asymptote.

### FG.4 🟢 Even or odd
Classify as even, odd or neither: $x^4 - x^2$, $x^3 - x + 1$, $\frac{x}{x^2 + 1}$, $|x|^3$, $x\sin x$.

### FG.5 🟡 Compositions
With $f(x) = \frac1{x - 1}$ and $g(x) = \sqrt x$, find $f \circ g$, $g \circ f$ and $f \circ f$, each with its domain.

### FG.6 🟡 Inverses
Find the inverses, with domains: $f(x) = 3 - 2x$; $g(x) = \frac{2x - 1}{x + 3}$; $h(x) = x^2 + 2x$ on $x \ge -1$.

### FG.7 🟡 Undo a transformation
The graph of $y = f(x)$ is shifted right by 1, stretched vertically by 3, and reflected in the $x$-axis. The result is $y = -3x^2 + 6x - 3$. Find $f$.

### FG.8 🟡 Self-inverse
Show that $f(x) = \frac{x + 2}{x - 1}$ is its own inverse. What symmetry does its graph have?

### FG.9 🟣 Composition of injections
Prove that the composition of two injective functions is injective, and the composition of two surjections is surjective. Give an example where $f \circ g$ is injective but $f$ is not.

### FG.10 🟣 Odd and increasing
Prove that if $f$ is odd and increasing on $[0, \infty)$, then $f$ is increasing on all of $\mathbb R$.

### FG.11 🟣 Fixed points of an inverse
Suppose $f$ is strictly increasing and $f(a) = b$ with $a \ne b$. Prove that $f$ and $f^{-1}$ can only meet on the line $y = x$. (Hint: if $f(x) = f^{-1}(x) = y$, compare $x$ and $y$.)

### FG.12 🔴 Cauchy's equation
Let $f: \mathbb R \to \mathbb R$ satisfy $f(x + y) = f(x) + f(y)$ for all $x, y$ and be increasing. Prove $f(x) = f(1)x$ for every real $x$ (without assuming continuity).

### FG.13 🔴 Linear-fractional
Show that the composition of two maps $x \mapsto \frac{ax + b}{cx + d}$ is again of that form, and that composing corresponds to multiplying the matrices $\begin{pmatrix}a & b\\ c & d\end{pmatrix}$.

### FG.14 🔁 Quadratic vertex form
Use completing the square (from [algebra](/math/precalculus/algebra-and-equations/)) to write $2x^2 - 8x + 5$ as a transformation $a(x - h)^2 + k$ of $x^2$, and read off its range.

### FG.15 💻 Plot the four moves
Write a script that plots $f$ and $a f(b(x - h)) + k$ for $f = \sin$ and checks numerically that the point $(u, f(u))$ is sent to $(h + u/b, k + af(u))$ for 100 random $u$ and random $a, b, h, k$.

---

## Solutions

<details><summary>FG.1</summary>

$[-4, \infty)$. $x \ne \pm3$. $\frac x{x - 2} \ge 0$ and $x \ne 2$: $(-\infty, 0] \cup (2, \infty)$. $|x| \ne 1$: $x \ne \pm1$.
</details>

<details><summary>FG.2</summary>

$(x - 2)^2 - 3$: range $[-3, \infty)$. $\frac1x$ is decreasing: $[\frac14, 2]$. $|x - 1|$: $0$ at $x = 1$, $3$ at $x = -2$: $[0, 3]$.
</details>

<details><summary>FG.3</summary>

Parabola with vertex $(2, -1)$, crossing the axis at $1$ and $3$. Upside-down V with vertex $(-1, 2)$, crossing the axis at $-3$ and $1$. $\sqrt x$ reflected in the $y$-axis, domain $x \le 0$. Hyperbola with asymptotes $x = 3$ and $y = 1$, crossing the $x$-axis at $x = 2$.
</details>

<details><summary>FG.4</summary>

Even; neither (the $+1$ breaks oddness); odd; even; even (odd·odd).
</details>

<details><summary>FG.5</summary>

$f(g(x)) = \frac1{\sqrt x - 1}$ on $x \ge 0$, $x \ne 1$. $g(f(x)) = \frac1{\sqrt{x - 1}}$ on $x > 1$. $f(f(x)) = \frac{1}{\frac1{x - 1} - 1} = \frac{x - 1}{2 - x}$ on $x \ne 1, 2$ (the domain remembers that $x = 1$ was excluded at the first step).
</details>

<details><summary>FG.6</summary>

$f^{-1}(y) = \frac{3 - y}2$ on $\mathbb R$. $g^{-1}(y) = \frac{3y + 1}{2 - y}$ on $y \ne 2$. $h(x) = (x + 1)^2 - 1$ is increasing on $x \ge -1$ with range $[-1, \infty)$, so $h^{-1}(y) = -1 + \sqrt{y + 1}$ on $y \ge -1$.
</details>

<details><summary>FG.7</summary>

$-3x^2 + 6x - 3 = -3(x - 1)^2$. The three moves turn $f$ into $-3f(x - 1)$, so $f(x - 1) = (x - 1)^2$ and $f(x) = x^2$.
</details>

<details><summary>FG.8</summary>

$f(f(x)) = \frac{\frac{x + 2}{x - 1} + 2}{\frac{x + 2}{x - 1} - 1} = \frac{3x}{3} = x$ for $x \ne 1$. So $f = f^{-1}$, and the graph is its own reflection in $y = x$: it's symmetric about that line.
</details>

<details><summary>FG.9</summary>

If $f(g(x_1)) = f(g(x_2))$ then $g(x_1) = g(x_2)$ ($f$ injective), so $x_1 = x_2$ ($g$ injective). For surjections, given $z$ pick $y$ with $f(y) = z$, then $x$ with $g(x) = y$. Example: $g(x) = \sqrt x$ on $[0, \infty)$ and $f(x) = x^2$ on $\mathbb R$: $f \circ g = \mathrm{id}$ is injective, $f$ isn't.
</details>

<details><summary>FG.10</summary>

On $(-\infty, 0]$: if $x_1 < x_2 \le 0$ then $0 \le -x_2 < -x_1$, so $f(-x_2) < f(-x_1)$, i.e. $-f(x_2) < -f(x_1)$, so $f(x_1) < f(x_2)$. Across $0$: if $x_1 < 0 < x_2$ then $f(x_1) = -f(-x_1) < -f(0) = 0 = f(0) < f(x_2)$ (using $f(0) = 0$ for odd $f$).
</details>

<details><summary>FG.11</summary>

If $f(x) = y$ and $f^{-1}(x) = y$, then $f(y) = x$. Suppose $x < y$. Then $f(x) < f(y)$, i.e. $y < x$: contradiction. Likewise $x > y$ is impossible. So $x = y$ and the meeting point is on $y = x$. (For decreasing $f$ this fails: $f(x) = -x^3$ meets its inverse at $(1, -1)$.)
</details>

<details><summary>FG.12</summary>

As in §7, Going deeper, $f(r) = cr$ for every rational $r$, where $c = f(1)$. For real $x$ and rationals $r < x < s$, monotonicity gives $cr = f(r) \le f(x) \le f(s) = cs$ (if $c \ge 0$, which it is because $f(1) \ge f(0) = 0$). Let $r, s \to x$ through rationals (density): $f(x) = cx$.
</details>

<details><summary>FG.13</summary>

$\frac{a\frac{ex + f}{gx + h} + b}{c\frac{ex + f}{gx + h} + d} = \frac{(ae + bg)x + (af + bh)}{(ce + dg)x + (cf + dh)}$, and $\begin{pmatrix}a & b\\ c & d\end{pmatrix}\begin{pmatrix}e & f\\ g & h\end{pmatrix}$ has exactly these entries. These maps are the Möbius transformations, and FG.8's self-inverse map has a matrix whose square is a multiple of the identity.
</details>

<details><summary>FG.14</summary>

$2(x^2 - 4x) + 5 = 2(x - 2)^2 - 8 + 5 = 2(x - 2)^2 - 3$: stretch $x^2$ by 2, move the vertex to $(2, -3)$. Range $[-3, \infty)$.
</details>

<details><summary>FG.15</summary>

```python
import numpy as np
rng = np.random.default_rng(1)
for _ in range(100):
    a, b = rng.choice([-1, 1]) * rng.uniform(0.2, 3, size=2)
    h, k, u = rng.uniform(-3, 3, size=3)
    x, y = h + u / b, k + a * np.sin(u)
    assert abs(a * np.sin(b * (x - h)) + k - y) < 1e-12
print("all 100 points land on the transformed graph")
```
Plotting both curves with matplotlib on $[-2\pi, 2\pi]$ shows the same moves as the tour's scene.
</details>

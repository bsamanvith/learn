# Exercises: Polynomials and rational functions

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### PO.1 🟢 Synthetic division
Divide $x^4 - 2x^3 - 7x^2 + 8x + 12$ by $x - 2$ and by $x + 1$. Factor it completely.

### PO.2 🟢 Long division
Divide $x^4 + 1$ by $x^2 + x + 1$.

### PO.3 🟢 Remainders
Find the remainder when $x^{51} - 3x^{10} + 2$ is divided by $x - 1$ and by $x + 1$.

### PO.4 🟢 Asymptotes
Give the poles, holes and asymptotes of $\frac{x^2 - 4}{x^2 - x - 2}$ and of $\frac{x^3}{x^2 - 1}$.

### PO.5 🟡 Build a polynomial
Find the cubic with roots $-1, 2, 3$ that passes through $(0, 12)$. Sketch it.

### PO.6 🟡 Rational roots
Find all roots of $6x^3 - 11x^2 + 6x - 1$.

### PO.7 🟡 A remainder from two remainders
$p(x)$ leaves remainder $3$ on division by $x - 1$ and $5$ on division by $x - 2$. Find its remainder on division by $(x - 1)(x - 2)$.

### PO.8 🟡 Interpolate
Find the polynomial of degree $\le 3$ through $(-1, 2), (0, 1), (1, 2), (2, 11)$ with Lagrange's formula or a linear system.

### PO.9 🟣 Complex roots in pairs
Prove that if $p$ has real coefficients and $p(z) = 0$ then $p(\bar z) = 0$. Deduce that a real polynomial of odd degree has a real root (without calculus).

### PO.10 🟣 Even polynomials
Prove that a polynomial with $p(-x) = p(x)$ for all real $x$ has only even powers. (Use Corollary 4.)

### PO.11 🟣 Multiplicity and the derivative
Show that $a$ is a root of multiplicity at least 2 of $p$ iff $p(a) = p'(a) = 0$, where $p'$ is the formal derivative $\sum ka_kx^{k-1}$. Use it to find $k$ such that $x^3 - 3x + k$ has a double root.

### PO.12 🔴 Sum of powers
The roots of $x^3 - 2x^2 + 3x - 4$ are $a, b, c$. Find $a^2 + b^2 + c^2$ and $a^3 + b^3 + c^3$.

### PO.13 🔴 Telescoping
Use partial fractions to compute $\sum_{n=1}^N\frac1{n(n + 1)(n + 2)}$ and its limit.

### PO.14 🔁 √3 again
Use the rational root theorem on $x^2 - 3$ and on $x^3 - 2$ to reprove that $\sqrt3$ and $\sqrt[3]2$ are irrational. (Compare [number systems](/math/precalculus/number-systems/), NS.9.)

### PO.15 💻 Runge and Chebyshev
Implement barycentric interpolation. For $f(x) = \frac1{1 + 25x^2}$ and $n = 5, 10, 20, 40$, plot the interpolant at equally spaced and Chebyshev nodes and tabulate the maximum error. Then try $f(x) = |x|$: what happens with Chebyshev nodes now?

---

## Solutions

<details><summary>PO.1</summary>

By $x - 2$: coefficients $1, 0, -7, -6$, remainder $0$, so $x^4 - 2x^3 - 7x^2 + 8x + 12 = (x - 2)(x^3 - 7x - 6)$. $x^3 - 7x - 6$ at $-1$: $-1 + 7 - 6 = 0$, quotient $x^2 - x - 6 = (x - 3)(x + 2)$. So $(x - 2)(x + 1)(x - 3)(x + 2)$. Dividing the original by $x + 1$ leaves remainder $0$ too.
</details>

<details><summary>PO.2</summary>

$x^4 + 1 = (x^2 + x + 1)(x^2 - x) + (x + 1)$. Check: $(x^2 + x + 1)(x^2 - x) = x^4 - x$, plus $x + 1$ gives $x^4 + 1$.
</details>

<details><summary>PO.3</summary>

$p(1) = 1 - 3 + 2 = 0$; $p(-1) = -1 - 3 + 2 = -2$.
</details>

<details><summary>PO.4</summary>

$\frac{(x - 2)(x + 2)}{(x - 2)(x + 1)} = \frac{x + 2}{x + 1}$: hole at $x = 2$ (value $\frac43$), pole at $x = -1$, horizontal asymptote $y = 1$. $\frac{x^3}{x^2 - 1} = x + \frac{x}{x^2 - 1}$: poles $\pm1$, slant asymptote $y = x$.
</details>

<details><summary>PO.5</summary>

$p = a(x + 1)(x - 2)(x - 3)$ and $p(0) = 6a = 12$, so $a = 2$: $p = 2x^3 - 8x^2 + 2x + 12$. Rises to the right, falls to the left, crosses at $-1, 2, 3$.
</details>

<details><summary>PO.6</summary>

Candidates $\pm1, \pm\frac12, \pm\frac13, \pm\frac16$. $p(1) = 0$; dividing, $6x^2 - 5x + 1 = (2x - 1)(3x - 1)$. Roots $1, \frac12, \frac13$.
</details>

<details><summary>PO.7</summary>

$p = (x - 1)(x - 2)q + ax + b$ with $a + b = 3$ and $2a + b = 5$: $a = 2$, $b = 1$. Remainder $2x + 1$.
</details>

<details><summary>PO.8</summary>

Write $P = a + bx + cx^2 + dx^3$: $P(0) = 1$ gives $a = 1$; $P(1) = 2$ and $P(-1) = 2$ give $b + d = 0$ and $c = 1$; $P(2) = 1 + 2b + 4 + 8d = 11$ with $d = -b$ gives $-6b = 6$, $b = -1$, $d = 1$. So $P = x^3 + x^2 - x + 1$. Check $P(-1) = -1 + 1 + 1 + 1 = 2$.
</details>

<details><summary>PO.9</summary>

Conjugation respects sums and products, and $\bar a_k = a_k$: $p(\bar z) = \sum a_k\bar z^k = \overline{\sum a_kz^k} = \overline{p(z)} = 0$. So nonreal roots pair up. A degree-$n$ polynomial has exactly $n$ complex roots with multiplicity (fundamental theorem of algebra), and pairing uses an even number, so for odd $n$ at least one root is real. (This uses the fundamental theorem, which itself needs analysis; the calculus-free part is the pairing.)
</details>

<details><summary>PO.10</summary>

$p(x)$ and $p(-x)$ are polynomials that agree at every real $x$, so they have equal coefficients (Corollary 4). The coefficient of $x^k$ in $p(-x)$ is $(-1)^ka_k$, so $a_k = -a_k$ for odd $k$, i.e. $a_k = 0$.
</details>

<details><summary>PO.11</summary>

If $p = (x - a)^2q$ then $p' = 2(x - a)q + (x - a)^2q'$ (the product rule holds for formal derivatives), so $p'(a) = 0$. Conversely if $p(a) = 0$, $p = (x - a)s$, and $p' = s + (x - a)s'$ gives $s(a) = p'(a) = 0$, so $(x - a) \mid s$. For $x^3 - 3x + k$: $p' = 3x^2 - 3 = 0$ at $x = \pm1$; $p(1) = k - 2$ and $p(-1) = k + 2$. So $k = 2$ (double root at 1: $(x - 1)^2(x + 2)$) or $k = -2$ (double root at $-1$).
</details>

<details><summary>PO.12</summary>

$e_1 = 2$, $e_2 = 3$, $e_3 = 4$. $a^2 + b^2 + c^2 = e_1^2 - 2e_2 = -2$ (so not all roots are real). Each root satisfies $x^3 = 2x^2 - 3x + 4$; summing, $\sum a^3 = 2(-2) - 3\cdot2 + 12 = 2$.
</details>

<details><summary>PO.13</summary>

$\frac1{n(n + 1)(n + 2)} = \frac12\left(\frac1{n(n + 1)} - \frac1{(n + 1)(n + 2)}\right)$, so the sum telescopes to $\frac12\left(\frac12 - \frac1{(N + 1)(N + 2)}\right) \to \frac14$.
</details>

<details><summary>PO.14</summary>

$x^2 - 3$ is monic, so a rational root must be an integer dividing $3$: $\pm1, \pm3$, and none squares to $3$. $x^3 - 2$: candidates $\pm1, \pm2$, none cubes to 2.
</details>

<details><summary>PO.15</summary>

```python
import numpy as np

def interp(xn, yn, t):
    w = np.array([1 / np.prod([xi - xj for j, xj in enumerate(xn) if j != i]) for i, xi in enumerate(xn)])
    d = t[:, None] - xn
    d[d == 0] = 1e-300
    return (w * yn / d).sum(1) / (w / d).sum(1)

f = lambda x: 1 / (1 + 25 * x**2)
t = np.linspace(-1, 1, 5001)
for n in (5, 10, 20, 40):
    eq = np.linspace(-1, 1, n)
    ch = -np.cos((2 * np.arange(n) + 1) * np.pi / (2 * n))
    print(n, np.abs(interp(eq, f(eq), t) - f(t)).max(), np.abs(interp(ch, f(ch), t) - f(t)).max())
```

Equally spaced: $0.44$, $0.30$, $8.6$, $14467$ for $n = 5, 10, 20, 40$ (even $n$ happens to be kinder than odd, but both blow up). Chebyshev: $0.40$, $0.27$, $0.038$, $0.0007$, falling geometrically. For $|x|$, Chebyshev interpolation still converges but only like $1/n$ ($0.10$, $0.050$, $0.025$ at $n = 10, 20, 40$): the corner at $0$ limits it, since the error formula needs derivatives that $|x|$ doesn't have.
</details>

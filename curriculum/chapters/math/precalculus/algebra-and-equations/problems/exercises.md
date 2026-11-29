# Exercises: Algebra, equations and inequalities

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### AL.1 🟢 Expand and factor
Expand $(2x - 3)^2$ and $(x + 1)(x^2 - x + 1)$. Factor $4x^2 - 25$, $x^2 - 7x + 12$ and $6x^2 + x - 2$.

### AL.2 🟢 Linear equations
Solve $\frac{x + 1}3 - \frac{x - 2}4 = 2$.

### AL.3 🟢 A system
Solve $3x - 2y = 7$, $5x + 4y = 8$ by elimination, then check with Cramer's rule.

### AL.4 🟢 Quadratics
Solve $x^2 + 4x - 21 = 0$ by factoring, $x^2 - 6x + 2 = 0$ by completing the square, and $3x^2 + 2x + 1 = 0$ with the formula.

### AL.5 🟡 Vieta
The roots of $x^2 - 7x + 3 = 0$ are $\alpha$ and $\beta$. Without finding them, compute $\alpha^2 + \beta^2$, $\frac1\alpha + \frac1\beta$ and $(\alpha - \beta)^2$.

### AL.6 🟡 For which $k$?
For which $k$ does $x^2 + kx + 9 = 0$ have two distinct real roots? For which $k$ does the system $x + ky = 1$, $kx + 4y = 2$ have no solution?

### AL.7 🟡 Inequalities
Solve $x^2 + 2x > 8$, $\frac{2x - 1}{x + 3} \le 1$ and $|x - 2| + |x + 1| \le 5$.

### AL.8 🟡 Hidden quadratics
Solve $x^4 - 5x^2 + 4 = 0$ and $\sqrt{2x + 3} = x$. Check every root.

### AL.9 🟡 Optimise with AM–GM
A box with a square base and no lid must hold $32$ litres. Use AM–GM to find the dimensions that use the least material. (Area $= x^2 + 4xh$ with $x^2h = 32$.)

### AL.10 🟣 Squares are nonnegative
Prove $a^2 + b^2 + c^2 \ge ab + bc + ca$ for all reals, and say when equality holds.

### AL.11 🟣 Three-term AM–GM directly
Prove $a^3 + b^3 + c^3 - 3abc = \frac12(a + b + c)\left[(a - b)^2 + (b - c)^2 + (c - a)^2\right]$, and deduce AM–GM for three nonnegative numbers.

### AL.12 🟣 Common root
Prove that if $x^2 + px + q = 0$ and $x^2 + qx + p = 0$ ($p \ne q$) have a common root, then $p + q = -1$.

### AL.13 🔴 Sum and product
Find all real $x, y$ with $x + y = 10$ and $xy = 21$, then with $x + y = 10$ and $xy = 26$. What condition on $s$ and $p$ makes $x + y = s$, $xy = p$ solvable in reals?

### AL.14 🔁 Irrational roots
Show that if a quadratic with rational coefficients has the root $2 + \sqrt3$, it also has the root $2 - \sqrt3$. Find such a quadratic. (Uses: [number systems](/math/precalculus/number-systems/).)

### AL.15 💻 A robust quadratic solver
Write `roots(a, b, c)` that returns the real roots accurately even when $b^2 \gg |4ac|$ (use Vieta for the small root) and handles $a = 0$. Compare it with the naive formula on $x^2 - 10^8x + 1$ and on $x^2 + 10^8x + 1$.

---

## Solutions

<details><summary>AL.1</summary>

$4x^2 - 12x + 9$; $x^3 + 1$. $(2x - 5)(2x + 5)$; $(x - 3)(x - 4)$; $6x^2 + x - 2 = (2x - 1)(3x + 2)$ (check: $6x^2 + 4x - 3x - 2$).
</details>

<details><summary>AL.2</summary>

Multiply by $12$: $4(x + 1) - 3(x - 2) = 24$, so $x + 10 = 24$, $x = 14$.
</details>

<details><summary>AL.3</summary>

Twice the first plus the second: $11x = 22$, $x = 2$, then $y = \frac{3\cdot2 - 7}2 = -\frac12$. Cramer: $D = 3\cdot4 - (-2)\cdot5 = 22$, $x = \frac{7\cdot4 - 8\cdot(-2)}{22} = \frac{44}{22} = 2$, $y = \frac{3\cdot8 - 5\cdot7}{22} = -\frac{11}{22}$.
</details>

<details><summary>AL.4</summary>

$(x + 7)(x - 3) = 0$: $x = -7, 3$. $(x - 3)^2 = 7$: $x = 3 \pm \sqrt7$. $\Delta = 4 - 12 = -8 < 0$: no real roots; $x = \frac{-1 \pm i\sqrt2}3$.
</details>

<details><summary>AL.5</summary>

$\alpha + \beta = 7$, $\alpha\beta = 3$. $\alpha^2 + \beta^2 = 49 - 6 = 43$. $\frac1\alpha + \frac1\beta = \frac73$. $(\alpha - \beta)^2 = 43 - 6 = 37$ (which is the discriminant $49 - 12$).
</details>

<details><summary>AL.6</summary>

$k^2 - 36 > 0$: $|k| > 6$. The system's determinant is $4 - k^2$, zero at $k = \pm2$. At $k = 2$: $x + 2y = 1$ and $2x + 4y = 2$ are the same line (infinitely many). At $k = -2$: $x - 2y = 1$ and $-2x + 4y = 2$, i.e. $x - 2y = -1$: parallel, no solution. So $k = -2$.
</details>

<details><summary>AL.7</summary>

$(x + 4)(x - 2) > 0$: $x < -4$ or $x > 2$. $\frac{2x - 1}{x + 3} - 1 = \frac{x - 4}{x + 3} \le 0$: $-3 < x \le 4$. For $|x - 2| + |x + 1| \le 5$: on $x \ge 2$ it's $2x - 1 \le 5$, $x \le 3$; on $-1 \le x \le 2$ it's $3 \le 5$, always; on $x \le -1$ it's $1 - 2x \le 5$, $x \ge -2$. So $[-2, 3]$.
</details>

<details><summary>AL.8</summary>

$(x^2 - 1)(x^2 - 4) = 0$: $x = \pm1, \pm2$. Squaring: $2x + 3 = x^2$, $x = 3$ or $-1$; $x = -1$ fails ($\sqrt1 \ne -1$), so $x = 3$.
</details>

<details><summary>AL.9</summary>

$h = 32/x^2$, area $x^2 + \frac{128}x = x^2 + \frac{64}x + \frac{64}x \ge 3\sqrt[3]{x^2\cdot\frac{64}x\cdot\frac{64}x} = 3\sqrt[3]{4096} = 48$, with equality when $x^2 = \frac{64}x$, $x = 4$, $h = 2$ (in dm). Splitting $\frac{128}x$ into two equal parts makes the product constant, which is the trick.
</details>

<details><summary>AL.10</summary>

$2(a^2 + b^2 + c^2 - ab - bc - ca) = (a - b)^2 + (b - c)^2 + (c - a)^2 \ge 0$, with equality iff $a = b = c$.
</details>

<details><summary>AL.11</summary>

Expand the right side: $\frac12(a + b + c)\cdot2(a^2 + b^2 + c^2 - ab - bc - ca) = a^3 + b^3 + c^3 - 3abc$ (multiply out and cancel). For $x, y, z \ge 0$ put $a = \sqrt[3]x$ etc.: the right side is $\ge 0$, so $x + y + z \ge 3\sqrt[3]{xyz}$.
</details>

<details><summary>AL.12</summary>

Subtract: $(p - q)x + (q - p) = 0$, so $(p - q)(x - 1) = 0$ and, since $p \ne q$, the common root is $x = 1$. Then $1 + p + q = 0$.
</details>

<details><summary>AL.13</summary>

$x, y$ are the roots of $t^2 - 10t + 21 = 0$: $\{3, 7\}$. For $p = 26$: $t^2 - 10t + 26$ has $\Delta = -4$: no real solution. In general you need $s^2 - 4p \ge 0$, which is AM–GM ($\frac s2 \ge \sqrt p$) when $p \ge 0$.
</details>

<details><summary>AL.14</summary>

If $a(2 + \sqrt3)^2 + b(2 + \sqrt3) + c = 0$ with $a, b, c$ rational, then $(7a + 2b + c) + (4a + b)\sqrt3 = 0$. Since $\sqrt3$ is irrational, both brackets vanish, and then the same computation with $-\sqrt3$ gives $0$ too. Sum $4$, product $4 - 3 = 1$: $x^2 - 4x + 1$.
</details>

<details><summary>AL.15</summary>

```python
import math

def roots(a, b, c):
    if a == 0:
        return [] if b == 0 else [-c / b]
    d = b * b - 4 * a * c
    if d < 0:
        return []
    q = -0.5 * (b + math.copysign(math.sqrt(d), b))   # no cancellation
    r1 = q / a
    r2 = c / q if q != 0 else r1
    return sorted({r1, r2})

print(roots(1, -1e8, 1))   # [1e-08, 1e8]
print(roots(1, 1e8, 1))    # [-1e8, -1e-08]
```

The naive formula gives $7.45\times10^{-9}$ for the small root of $x^2 - 10^8x + 1$ (and $-7.45\times10^{-9}$ for the other), a 25% error; the stable version is correct to full precision. $q$ adds two numbers of the same sign, so nothing cancels.
</details>

# Exercises: Limits and continuity

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### LC.1 🟢 Compute
Find $\lim_{x\to3}\frac{x^2 - 9}{x - 3}$, $\lim_{x\to0}\frac{\sin 3x}{x}$ and $\lim_{x\to\infty}\frac{2x^2 + 1}{x^2 - x}$.

### LC.2 🟢 Find a δ
Prove $\lim_{x\to2}(3x - 1) = 5$, giving $\delta$ in terms of $\varepsilon$.

### LC.3 🟢 Rationalise
Find $\lim_{x\to0}\frac{\sqrt{1 + x} - 1}{x}$.

### LC.4 🟡 A trig limit
Use $\sin x/x \to 1$ to find $\lim_{x\to0}\frac{1 - \cos x}{x^2}$.

### LC.5 🟡 ε–δ for a cube
Prove $\lim_{x\to1}x^3 = 1$ from the definition.

### LC.6 🟡 One-sided
For $f(x) = |x|/x$, find the one-sided limits at $0$ and prove that the two-sided limit does not exist.

### LC.7 🟡 Where is it continuous?
Where is $f(x) = \lfloor x\rfloor$ continuous? Where is $g(x) = x\lfloor x\rfloor$ continuous?

### LC.8 🟡 Fix the hole
For which $c$ is $f(x) = \frac{\sin(x^2)}{x^2}$ for $x \ne 0$, $f(0) = c$, continuous?

### LC.9 🟡 Not uniformly continuous
Show that $x^2$ is not uniformly continuous on $\mathbb R$, but is on $[0, 10]$, and find a $\delta$ for the latter.

### LC.10 🔴 A root
Show that $x^5 + x - 1 = 0$ has exactly one real root, and locate it to three decimal places by bisection.

### LC.11 🔴 Fixed points
Prove that every continuous $f: [0, 1] \to [0, 1]$ has a fixed point $f(c) = c$.

### LC.12 🟣 Product law
Prove that if $f \to L$ and $g \to M$ at $a$, then $fg \to LM$.

### LC.13 🟣 Thomae
Let $T(p/q) = 1/q$ for $p/q$ in lowest terms with $q \ge 1$, and $T(x) = 0$ for irrational $x$. Prove that $T$ is continuous at every irrational and discontinuous at every rational.

### LC.14 🔁 Logic
Write in symbols, and then negate: "$f$ is uniformly continuous on $D$." Use the negation to prove LC.9's first part. (See [logic and proof](/math/proof/logic-and-proof/).)

### LC.15 💻 The ε–δ curve
For $f(x) = x^2$ at $a = 2$, compute numerically the largest working $\delta$ for $\varepsilon = 10^{-k}$, $k = 0, \dots, 6$, and plot $\delta$ against $\varepsilon$ on log axes. Show that $\delta \approx \varepsilon/4$ for small $\varepsilon$, and explain the $4$.

---

## Solutions

<details><summary>LC.1</summary>

$x + 3 \to 6$. $\frac{\sin 3x}{x} = 3\cdot\frac{\sin 3x}{3x} \to 3$. Divide by $x^2$: $\frac{2 + 1/x^2}{1 - 1/x} \to 2$.
</details>

<details><summary>LC.2</summary>

$|3x - 1 - 5| = 3|x - 2|$, so $\delta = \varepsilon/3$.
</details>

<details><summary>LC.3</summary>

Multiply by $\sqrt{1 + x} + 1$: $\frac{x}{x(\sqrt{1 + x} + 1)} = \frac1{\sqrt{1 + x} + 1} \to \tfrac12$. (At $x = 10^{-4}$: $0.499988$.)
</details>

<details><summary>LC.4</summary>

$\frac{1 - \cos x}{x^2} = \frac{\sin^2x}{x^2(1 + \cos x)} \to 1\cdot\tfrac12 = \tfrac12$.
</details>

<details><summary>LC.5</summary>

$|x^3 - 1| = |x - 1|\,|x^2 + x + 1|$. If $|x - 1| < 1$ then $0 < x < 2$ and $x^2 + x + 1 < 7$. Take $\delta = \min(1, \varepsilon/7)$.
</details>

<details><summary>LC.6</summary>

$f = 1$ for $x > 0$ and $-1$ for $x < 0$: the right limit is $1$, the left is $-1$. If the limit were $L$, $\varepsilon = 1$ would need $|1 - L| < 1$ and $|-1 - L| < 1$, so $2 \le |1 - L| + |L + 1| < 2$.
</details>

<details><summary>LC.7</summary>

$\lfloor x\rfloor$ is continuous exactly off the integers. At an integer $n$, $g$ has left limit $n(n - 1)$ and value $n^2$, which agree only for $n = 0$. So $g$ is continuous except at the nonzero integers.
</details>

<details><summary>LC.8</summary>

$c = 1$, since $\sin u/u \to 1$ as $u = x^2 \to 0$ (composition of limits).
</details>

<details><summary>LC.9</summary>

On $\mathbb R$: take $\varepsilon = 1$; for any $\delta$, $x = 1/\delta$ and $y = x + \delta/2$ give $|x^2 - y^2| = \delta x + \delta^2/4 > 1$. On $[0, 10]$: $|x^2 - y^2| = |x - y|(x + y) \le 20|x - y|$, so $\delta = \varepsilon/20$.
</details>

<details><summary>LC.10</summary>

$f(0) = -1$, $f(1) = 1$, so a root exists in $(0, 1)$ by the IVT. $f' = 5x^4 + 1 > 0$, so $f$ is strictly increasing and the root is unique. Bisection gives $0.754878$, so $0.755$.
</details>

<details><summary>LC.11</summary>

$g(x) = f(x) - x$ is continuous with $g(0) = f(0) \ge 0$ and $g(1) = f(1) - 1 \le 0$. By the IVT $g(c) = 0$ for some $c$. (This is Brouwer's fixed point theorem in one dimension.)
</details>

<details><summary>LC.12</summary>

See Theorem 2(ii): $|fg - LM| \le |f|\,|g - M| + |M|\,|f - L|$, with $|f| < |L| + 1$ near $a$.
</details>

<details><summary>LC.13</summary>

At a rational $p/q$, $T = 1/q > 0$ but irrationals arbitrarily close have $T = 0$, so $T$ is not continuous. At an irrational $a$, given $\varepsilon$ only finitely many fractions in $(a - 1, a + 1)$ have denominator $q \le 1/\varepsilon$; choose $\delta$ smaller than the distance from $a$ to all of them. Then every $x$ within $\delta$ has $T(x) < \varepsilon$.
</details>

<details><summary>LC.14</summary>

$\forall\varepsilon > 0\ \exists\delta > 0\ \forall x, y \in D:\ |x - y| < \delta \Rightarrow |f(x) - f(y)| < \varepsilon$. Negation: $\exists\varepsilon > 0\ \forall\delta > 0\ \exists x, y \in D$ with $|x - y| < \delta$ and $|f(x) - f(y)| \ge \varepsilon$. LC.9 exhibits such $x, y$ for $\varepsilon = 1$.
</details>

<details><summary>LC.15</summary>

$\delta(\varepsilon) = \min(\sqrt{4 + \varepsilon} - 2, 2 - \sqrt{4 - \varepsilon})$, and $\sqrt{4 + \varepsilon} - 2 = \frac{\varepsilon}{\sqrt{4 + \varepsilon} + 2} \approx \varepsilon/4$. The $4 = f'(2)$: near $a$, $f$ is nearly linear with slope $f'(a)$, so a band of half-height $\varepsilon$ corresponds to a window of half-width $\varepsilon/|f'(a)|$.
</details>

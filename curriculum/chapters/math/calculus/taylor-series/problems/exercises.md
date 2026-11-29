# Exercises: Taylor series and approximation

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### TS.1 🟢 Compute
Find $T_3$ of $f(x) = \sqrt{1 + x}$ at $0$, and use it to approximate $\sqrt{1.1}$.

### TS.2 🟢 Small angles
For which $|\theta|$ is $|\sin\theta - \theta| < 10^{-3}|\theta|$ guaranteed by Taylor's theorem?

### TS.3 🟢 By substitution
Find the Taylor series at $0$ of $e^{-x^2}$, $x\cos x$ and $1/(1 - 2x)$, with their radii of convergence.

### TS.4 🟡 How many terms?
How many terms of $\sum1/k!$ guarantee $e$ to 12 decimal places?

### TS.5 🟡 Softplus
Show that $\log(1 + e^x) = \log2 + \tfrac x2 + \tfrac{x^2}8 - \tfrac{x^4}{192} + O(x^6)$. (Hint: $\log(1 + e^x) = \tfrac x2 + \log(2\cosh\tfrac x2)$.)

### TS.6 🟡 Radius
Find the radius of convergence of the Taylor series of $1/(1 + x^2)$ at $a = 2$, and of $\tan x$ at $0$.

### TS.7 🟡 The delta method
$\hat p$ is a sample proportion with mean $p$ and variance $p(1 - p)/n$. Find the approximate variance of the log-odds $\log\frac{\hat p}{1 - \hat p}$.

### TS.8 🟡 Newton for square roots
Show that Newton's method for $x^2 - c$ is $x_{k+1} = \tfrac12(x_k + c/x_k)$ (the Babylonian method), and that $e_{k+1} = e_k^2/(2x_k)$ exactly.

### TS.9 🟡 Euler's method
For $y' = y$, $y(0) = 1$, Euler's method with step $h$ gives $y_N = (1 + h)^N$ at $t = Nh = 1$. Use Taylor expansions of $\log(1 + h)$ to show that the error is about $\tfrac e2h$.

### TS.10 🔴 Newton can fail
Run Newton's method for the root of $g(x) = x^{1/3}$ (real cube root) from any $x_0 \ne 0$, and of $\arctan x$ from $x_0 = 1.5$. What happens, and which hypothesis of Theorem 6 is violated?

### TS.11 🔴 Jensen's gap
Use the second-order expansion to show $\mathbb E\log X \approx \log\mu - \sigma^2/(2\mu^2)$ for $X$ with mean $\mu$ and small variance $\sigma^2$. Check against $X \sim \mathcal N(2, 0.1^2)$.

### TS.12 🟣 Integral remainder
Prove Theorem 2 (the integral form) by induction, and deduce the Lagrange form from it using the mean value theorem for integrals.

### TS.13 🟣 The flat function
Prove that $f(x) = e^{-1/x^2}$ ($f(0) = 0$) has $f^{(n)}(0) = 0$ for every $n$.

### TS.14 🔁 Hessians
Use Theorem 7 to show that if $\nabla f(\mathbf x^*) = \mathbf 0$ and $H(\mathbf x^*) \succ 0$ then $\mathbf x^*$ is a strict local minimum, and compare with the second-derivative test in [Jacobians and Hessians](/math/calculus/jacobians-and-hessians/).

### TS.15 💻 Watch the radius
Plot the partial sums of the series of $\log(1 + x)$ and $1/(1 + x^2)$ at $0$ for $n = 5, 10, 20, 40$ on $[-1.5, 1.5]$, and mark where they diverge. Then do the same for $1/(1 + x^2)$ centred at $a = 1$ and confirm the radius $\sqrt2$.

---

## Solutions

<details><summary>TS.1</summary>

$f' = \tfrac12(1 + x)^{-1/2}$, $f'' = -\tfrac14(1 + x)^{-3/2}$, $f''' = \tfrac38(1 + x)^{-5/2}$: $T_3 = 1 + \tfrac x2 - \tfrac{x^2}8 + \tfrac{x^3}{16}$. At $0.1$: $1.0488125$, error $3.7\times10^{-6}$.
</details>

<details><summary>TS.2</summary>

$|\sin\theta - \theta| \le |\theta|^3/6$, so $|\theta|^2/6 < 10^{-3}$ suffices: $|\theta| < 0.077$ rad, about $4.4°$.
</details>

<details><summary>TS.3</summary>

$e^{-x^2} = \sum(-1)^kx^{2k}/k!$, radius $\infty$. $x\cos x = \sum(-1)^kx^{2k+1}/(2k)!$, radius $\infty$. $1/(1 - 2x) = \sum2^kx^k$, radius $\tfrac12$.
</details>

<details><summary>TS.4</summary>

The remainder after $T_n$ is at most $3/(n + 1)!$. $3/15! = 2.3\times10^{-12}$, not quite enough for an error below $5\times10^{-13}$; $3/16! = 1.4\times10^{-13}$ is. So $T_{15}$, i.e. the 16 terms $k = 0, \dots, 15$.
</details>

<details><summary>TS.5</summary>

$1 + e^x = e^{x/2}(e^{-x/2} + e^{x/2}) = 2e^{x/2}\cosh\tfrac x2$. With $\cosh u = 1 + \tfrac{u^2}2 + \tfrac{u^4}{24} + \dots$ and $\log(1 + v) = v - \tfrac{v^2}2 + \dots$: $\log\cosh u = \tfrac{u^2}2 - \tfrac{u^4}{12} + O(u^6)$. With $u = x/2$: $\tfrac{x^2}8 - \tfrac{x^4}{192}$. At $x = 0.5$: $0.974072$ against $0.974077$.
</details>

<details><summary>TS.6</summary>

The poles $\pm i$ are at distance $\sqrt{4 + 1} = \sqrt5$ from $2$. $\tan x$ has its nearest singularities at $\pm\pi/2$, so radius $\pi/2$.
</details>

<details><summary>TS.7</summary>

$g(p) = \log\frac p{1 - p}$ has $g'(p) = \frac1{p(1 - p)}$, so $\operatorname{Var}g(\hat p) \approx \frac{p(1 - p)}n\cdot\frac1{p^2(1 - p)^2} = \frac1{np(1 - p)}$.
</details>

<details><summary>TS.8</summary>

$x_{k+1} = x_k - \frac{x_k^2 - c}{2x_k} = \tfrac12(x_k + c/x_k)$. With $e_k = x_k - \sqrt c$: $x_{k+1} - \sqrt c = \frac{x_k^2 - 2x_k\sqrt c + c}{2x_k} = \frac{e_k^2}{2x_k}$.
</details>

<details><summary>TS.9</summary>

$N\log(1 + h) = \frac1h(h - \tfrac{h^2}2 + O(h^3)) = 1 - \tfrac h2 + O(h^2)$, so $y_N = e^{1 - h/2 + O(h^2)} = e(1 - \tfrac h2 + O(h^2))$, error $\approx\tfrac e2h$: first order, as the local error $O(h^2)$ accumulated over $1/h$ steps predicts.
</details>

<details><summary>TS.10</summary>

For $x^{1/3}$: $x_{k+1} = x_k - 3x_k = -2x_k$, so the iterates double in size and alternate in sign. $g'$ is unbounded at the root (equivalently $g'' / g'$ blows up), violating the hypotheses. For $\arctan$ from $1.5$: $x_1 \approx -1.69$, $x_2 \approx 2.32$, $x_3 \approx -5.11$, diverging. Here the hypotheses hold near $0$, but $1.5$ is too far: $\frac M{2m}|x_0 - r| < 1$ fails.
</details>

<details><summary>TS.11</summary>

$\log X = \log\mu + \frac{X - \mu}\mu - \frac{(X - \mu)^2}{2\mu^2} + \dots$; take expectations: $\log\mu - \frac{\sigma^2}{2\mu^2}$. For $\mathcal N(2, 0.01)$: $\log2 - 0.00125 = 0.69190$; simulation agrees to about $10^{-5}$.
</details>

<details><summary>TS.12</summary>

See §7, Theorem 2, for the induction. If $f^{(n+1)}$ is continuous, the mean value theorem for integrals with the weight $(x - t)^n \ge 0$ (for $x > a$) gives $R_n = \frac{f^{(n+1)}(\xi)}{n!}\int_a^x(x - t)^ndt = \frac{f^{(n+1)}(\xi)}{(n + 1)!}(x - a)^{n+1}$.
</details>

<details><summary>TS.13</summary>

By induction $f^{(n)}(x) = P_n(1/x)e^{-1/x^2}$ for $x \ne 0$, with $P_{n+1}(u) = -u^2P_n'(u) + 2u^3P_n(u)$. Also by induction $f^{(n)}(0) = 0$: $\frac{f^{(n)}(h) - 0}h = \frac1hP_n(1/h)e^{-1/h^2} \to 0$, because $u^ke^{-u^2} \to 0$ as $|u| \to \infty$.
</details>

<details><summary>TS.14</summary>

$f(\mathbf x^* + \mathbf h) - f(\mathbf x^*) = \tfrac12\mathbf h^\top H\mathbf h + o(\lVert\mathbf h\rVert^2) \ge \tfrac12\lambda_{\min}\lVert\mathbf h\rVert^2 - \tfrac14\lambda_{\min}\lVert\mathbf h\rVert^2 > 0$ for small $\mathbf h \ne \mathbf 0$. This is Theorem 3(1) of that chapter.
</details>

<details><summary>TS.15</summary>

Both series at $0$ blow up for $|x| > 1$ (for $\log(1 + x)$ also at $x \le -1$), with the boundary visible as the $n$-curves fanning out. Centred at $1$, the partial sums of $1/(1 + x^2)$ converge on $(1 - \sqrt2, 1 + \sqrt2)$.
</details>

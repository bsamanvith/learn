# Exercises C14: How fast gradient descent converges

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### C14.1 🟢 Read off the constants
For $f(x, y) = 3x^2 + xy + 2y^2$, find $L$, $\mu$ and $\kappa$. What is the largest step size for which gradient descent converges from every start?

### C14.2 🟢 Steps from a bound
A function is $0.1$-strongly convex and $5$-smooth. Using Theorem 2, how many steps of size $1/L$ guarantee the gap falls to $10^{-8}$ of its starting value?

### C14.3 🟢 Convex but not strongly
For convex $f$ with $L = 4$ and $\lVert\mathbf x_0 - \mathbf x^*\rVert = 2$, how many steps does Theorem 1 need to guarantee $f(\mathbf x_k) - f^* \le 10^{-3}$? Compare with a strongly convex function with the same $L$ and $\mu = 0.04$, starting gap $8$.

### C14.4 🔁 Back to the bowl
In [gradients](/math/calculus/gradients/), descent on $J(w, b)$ for the three-point line had Hessian $\frac23\begin{pmatrix}14 & 6\\ 6 & 3\end{pmatrix}$. Compute $L$, $\mu$, $\kappa$ and the best fixed step, and predict the contraction per step.

### C14.5 🟡 The descent lemma for every stable step
Show that for $0 < \eta < 2/L$, $f(\mathbf x - \eta\nabla f(\mathbf x)) \le f(\mathbf x) - \eta(1 - \frac{L\eta}{2})\lVert\nabla f(\mathbf x)\rVert^2$, and that the guaranteed decrease is largest at $\eta = 1/L$.

### C14.6 🟡 Gap versus distance
For $\mu$-strongly convex, $L$-smooth $f$ with minimiser $\mathbf x^*$, show $\frac\mu2\lVert\mathbf x - \mathbf x^*\rVert^2 \le f(\mathbf x) - f^* \le \frac L2\lVert\mathbf x - \mathbf x^*\rVert^2$. Convert Theorem 2 into a bound on $\lVert\mathbf x_k - \mathbf x^*\rVert$.

### C14.7 🟡 PL without convexity
Show that $f(x) = x^2 + 3\sin^2 x$ is not convex, but satisfies the PL inequality with some $\mu > 0$. (Hint: $f'(x) = 2x + 3\sin 2x$; show $\lvert f'(x)\rvert \ge c\lvert x\rvert$ and $f(x) \le C x^2$.)

### C14.8 🟡 The best step is a balance
For $H$ with eigenvalues in $[\mu, L]$, sketch $\lvert 1 - \eta\lambda\rvert$ against $\lambda$ for three values of $\eta$, and use the picture to explain why $\max_{\lambda\in[\mu, L]}\lvert 1 - \eta\lambda\rvert$ is minimised where $1 - \eta\mu = \eta L - 1$.

### C14.9 🟡 Diverging slowly
On $f = \frac12(x^2 + 10y^2)$ from $(1, 1)$ with $\eta = 0.201$, after how many steps does $f$ first exceed its starting value? Explain why "the loss went down for a while" is not evidence that the step size is safe.

### C14.10 🔴 Exact count on the chain
For Nesterov's chain with $m = 2k + 1$, compute $f_k^* - f_{2k+1}^*$ and $\lVert\mathbf x^*\rVert^2$ exactly (no inequality), and check the theorem's constant $3/32$ for $k = 10$.

### C14.11 🔴 Logistic regression on separable data
Data $(x_i, y_i)$ with $y_i x_i > 0$ for every $i$ (one feature, no bias). Show the logistic loss $\frac1n\sum\log(1 + e^{-y_i w x_i})$ is convex and smooth but has no minimiser. What do gradient descent's iterates do? Which theorem in the text still applies, and which doesn't?

### C14.12 🟣 Convex rate for any step up to 1/L
Prove Theorem 1 with step $\eta \le 1/L$ in place of $1/L$: $f(\mathbf x_k) - f^* \le \lVert\mathbf x_0 - \mathbf x^*\rVert^2/(2\eta k)$.

### C14.13 🟣 Strong convexity implies PL implies quadratic growth
Prove that PL with constant $\mu$ implies $f(\mathbf x) - f^* \ge \frac\mu2\operatorname{dist}(\mathbf x, X^*)^2$, where $X^*$ is the set of minimisers. (Hint: follow the gradient flow $\dot{\mathbf x} = -\nabla f(\mathbf x)$ and bound its length using $\frac{d}{dt}\sqrt{f - f^*}$.)

### C14.14 💻 See the rates
Write gradient descent for (a) $\frac12\mathbf x^\top H\mathbf x$ with $H = \operatorname{diag}(1, 100)$, (b) the 2-D Huber function, (c) $\frac12x^2 + \cos 3y$. Plot $\log_{10}(f(\mathbf x_k) - f^*)$ for (a, b) and $\log_{10}\min_{i\le k}\lVert\nabla f(\mathbf x_i)\rVert^2$ for (c) against $k$, with the theorem's bound on each. Which curves are straight lines, and why?

---

## Solutions

<details><summary>C14.1</summary>

The Hessian is $\begin{pmatrix}6 & 1\\ 1 & 4\end{pmatrix}$, with eigenvalues $5 \pm \sqrt2$, so $L = 5 + \sqrt2 \approx 6.414$, $\mu = 5 - \sqrt2 \approx 3.586$, $\kappa \approx 1.79$. Converges iff $\eta < 2/L \approx 0.312$.
</details>

<details><summary>C14.2</summary>

$\kappa = 50$. Need $(1 - 1/50)^k \le 10^{-8}$; $k \ge 50\ln 10^8 \approx 921$ suffices (exactly, $k \ge 8\ln 10/(-\ln 0.98) \approx 912$).
</details>

<details><summary>C14.3</summary>

Convex: $L\lVert\mathbf x_0 - \mathbf x^*\rVert^2/2k = 8/k \le 10^{-3}$ needs $k \ge 8{,}000$. Strongly convex: $\kappa = 100$, $(0.99)^k\cdot 8 \le 10^{-3}$ needs $k \ge 100\ln 8000 \approx 899$. And each further factor of 10 costs another 8× steps in the first case but only 230 more in the second.
</details>

<details><summary>C14.4</summary>

$\frac23\begin{pmatrix}14 & 6\\ 6 & 3\end{pmatrix}$ has trace $34/3$ and determinant $\frac49\cdot 6 = 8/3$. Eigenvalues: $\lambda = \frac{17}{3} \pm \sqrt{(17/3)^2 - 8/3} \approx 11.093$ and $0.240$. So $L \approx 11.09$, $\mu \approx 0.240$, $\kappa \approx 46.1$, $\eta^* = 2/(L + \mu) = 3/17 \approx 0.176$, contraction $(\kappa - 1)/(\kappa + 1) \approx 0.958$ per step. About 53 steps per factor of 10 in distance.
</details>

<details><summary>C14.5</summary>

Lemma 1 with $\mathbf y = \mathbf x - \eta\mathbf g$ gives $f(\mathbf y) \le f(\mathbf x) - \eta\lVert\mathbf g\rVert^2 + \frac{L\eta^2}{2}\lVert\mathbf g\rVert^2$, which is the claim. The coefficient $\eta - L\eta^2/2$ is positive on $(0, 2/L)$, a downward parabola in $\eta$ with maximum at $\eta = 1/L$, value $1/2L$.
</details>

<details><summary>C14.6</summary>

Lower: strong convexity at $\mathbf x^*$ with $\nabla f(\mathbf x^*) = \mathbf 0$. Upper: Lemma 1 at $\mathbf x^*$. Then $\frac\mu2\lVert\mathbf x_k - \mathbf x^*\rVert^2 \le f(\mathbf x_k) - f^* \le (1 - \frac1\kappa)^k(f(\mathbf x_0) - f^*) \le (1 - \frac1\kappa)^k\frac L2\lVert\mathbf x_0 - \mathbf x^*\rVert^2$, so $\lVert\mathbf x_k - \mathbf x^*\rVert \le \sqrt\kappa\,(1 - \frac1\kappa)^{k/2}\lVert\mathbf x_0 - \mathbf x^*\rVert$. A factor $\sqrt\kappa$ worse up front, and half the rate, compared with Theorem 3.
</details>

<details><summary>C14.7</summary>

$f''(x) = 2 + 6\cos 2x$, which is $-4$ at $x = \pi/2$: not convex. $f \ge 0 = f^*$ with the only minimiser at $0$ (since $f(x) \ge x^2$). Upper: $\sin^2 x \le x^2$ gives $f \le 4x^2$. Lower bound on the gradient: $g(x) = f'(x)/x = 2 + 3\sin(2x)/x$. For $\lvert x\rvert \ge 3$, $\lvert 3\sin 2x/x\rvert \le 1$ so $g \ge 1$. On $0 < \lvert x\rvert < 3$, $f'(x) = 0$ only at $x = 0$ ($f'$ is odd, and on $(0, 3)$ it is positive: it rises from 0, and its only local minimum there, where $\cos 2x = -\frac13$, is about $1.54$ at $x \approx 2.19$), so $g$ is bounded below by some $c > 0$ on $[-3, 3]$ by continuity and compactness, with $g(0) = 8$. Then $\frac12 f'(x)^2 \ge \frac{c^2}{2}x^2 \ge \frac{c^2}{8}f(x)$: PL with $\mu = c^2/8$. (Karimi et al. report $\mu = 1/32$.)
</details>

<details><summary>C14.8</summary>

$\lambda \mapsto \lvert 1 - \eta\lambda\rvert$ is a V with its tip at $\lambda = 1/\eta$. Over $[\mu, L]$ its maximum is at an end. Small $\eta$: the tip is far right, and the left end $1 - \eta\mu$ is close to 1. Large $\eta$: the tip is far left, and the right end $\eta L - 1$ is large. Increasing $\eta$ lowers the left end and raises the right one, so the best $\eta$ makes them equal: $\eta^* = 2/(\mu + L)$.
</details>

<details><summary>C14.9</summary>

$x_k = 0.799^k$, $y_k = (-1.01)^k$. $f_k = \frac12(0.638^k + 10\cdot 1.0201^k)$ against $f_0 = 5.5$. At $k = 1$: $\frac12(0.638 + 10.20) = 5.42$, below $f_0$; $k = 2$: $\frac12(0.408 + 10.41) = 5.41$; $k = 3$: $\frac12(0.260 + 10.62) = 5.44$; $k = 4$: $\frac12(0.166 + 10.83) = 5.497$, still just below; $k = 5$: $\frac12(0.106 + 11.05) = 5.58$, the first time above $f_0$. The fast-shrinking direction hides the slowly growing one at first; on a long run the unstable direction always wins. Instability shows up as a loss that falls and then rises, possibly thousands of steps in when $\eta L - 1$ is tiny.
</details>

<details><summary>C14.10</summary>

$f_m^* = \frac L8(-1 + \frac1{m+1})$, so $f_k^* - f_{2k+1}^* = \frac L8(\frac1{k+1} - \frac1{2k+2}) = \frac{L}{16(k+1)}$ exactly. $\lVert\mathbf x^*\rVert^2 = \sum_{j=1}^{m}(\frac{j}{m+1})^2 = \frac{m(2m+1)}{6(m+1)}$; with $m = 21$ that is $\frac{21\cdot 43}{132} = 6.841$, against the bound $(2k+2)/3 = 7.33$. For $k = 10$, $L = 1$: the exact gap bound is $1/176 = 5.68\times10^{-3}$, and $3\lVert\mathbf x^*\rVert^2/(32\cdot 121) = 5.30\times10^{-3}$ (the sim's lower bound). Gradient descent's actual gap, $2.49\times10^{-2}$, is above both.
</details>

<details><summary>C14.11</summary>

Each term $\log(1 + e^{-z})$ is convex with second derivative $\sigma(z)(1 - \sigma(z)) \le \frac14$, and $z = y_i x_i w$ is linear in $w$, so the loss is convex and $L$-smooth with $L = \frac1{4n}\sum x_i^2$. Every term decreases strictly in $w$ (since $y_ix_i > 0$) and tends to 0, so the infimum $0$ is not attained. Gradient descent sends $w_k \to \infty$ (roughly like $\log k$) and the loss to 0. Theorem 5 applies (the gradient tends to zero), and Lemma 2 applies. Theorem 1 doesn't, as stated, because there is no $\mathbf x^*$; Theorem 2 fails because PL fails (the gradient shrinks like the loss itself, not like its square root).
</details>

<details><summary>C14.12</summary>

C14.5 with $\eta \le 1/L$ gives $f(\mathbf x_{k+1}) \le f(\mathbf x_k) - \frac\eta2\lVert\mathbf g_k\rVert^2$. With convexity, $f(\mathbf x_{k+1}) \le f^* + \mathbf g_k^\top(\mathbf x_k - \mathbf x^*) - \frac\eta2\lVert\mathbf g_k\rVert^2 = f^* + \frac1{2\eta}(\lVert\mathbf x_k - \mathbf x^*\rVert^2 - \lVert\mathbf x_k - \eta\mathbf g_k - \mathbf x^*\rVert^2)$. Telescoping as in Theorem 1 gives $\sum_{i=1}^k(f(\mathbf x_i) - f^*) \le \lVert\mathbf x_0 - \mathbf x^*\rVert^2/2\eta$, and monotonicity finishes it.
</details>

<details><summary>C14.13</summary>

Let $\mathbf x(t)$ solve $\dot{\mathbf x} = -\nabla f(\mathbf x)$, $\mathbf x(0) = \mathbf x$, and $\phi(t) = \sqrt{f(\mathbf x(t)) - f^*}$. Then $\dot\phi = -\lVert\nabla f\rVert^2/(2\phi) \le -\lVert\nabla f\rVert\sqrt{\mu/2}$ by PL ($\lVert\nabla f\rVert \ge \sqrt{2\mu}\,\phi$). Integrating, the path length $\int_0^\infty\lVert\dot{\mathbf x}\rVert\,dt = \int_0^\infty\lVert\nabla f\rVert\,dt \le \sqrt{2/\mu}\,\phi(0)$. Also $\phi$ decays exponentially, so $\mathbf x(t)$ converges (finite length) to a point with $f = f^*$, i.e. in $X^*$. Hence $\operatorname{dist}(\mathbf x, X^*) \le$ path length $\le \sqrt{2(f(\mathbf x) - f^*)/\mu}$, which rearranges to the claim.
</details>

<details><summary>C14.14</summary>

(a) is a straight line of slope $\log_{10}0.99$ per step after the first (the steep axis is gone in one step at $\eta = 1/L$); its bound is a straighter line above it. (b) starts as a straight line with slope about $-1$ on a log–log plot (the $1/k$ regime on the linear part) and turns into a straight line on the semilog plot once the iterate is inside $\lvert x_i\rvert \le 1$, where the function is a quadratic. (c) falls to machine precision quickly, because the iterate lands in a strongly convex basin around a minimum of $\cos 3y$; the $2L(f_0 - f_{\inf})/k$ bound is a $1/k$ curve far above. The straight lines are linear convergence; the bound for (c) is only $1/k$ because it must hold for every smooth function, including ones with long plateaus.
</details>

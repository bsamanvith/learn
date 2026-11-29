# Exercises: duality

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### DUAL.1 🟢 A one-dimensional dual
Find the dual function of $\min x^2$ subject to $x \ge 1$, maximise it, and check that there is no gap. Which $\lambda$ gives the bound $0.75$?

### DUAL.2 🟢 Two conjugates
Compute the conjugates of $f(x) = \frac a2x^2$ with $a > 0$, and of $f(x) = -\log x$ on $x > 0$. Give the domain of each.

### DUAL.3 🟢 Support functions
Show that the conjugate of the indicator of a set $C$ is its support function $\sigma_C(\mathbf y) = \sup_{\mathbf x \in C}\mathbf y^\top\mathbf x$. Evaluate it for the unit balls of $\ell_2$, $\ell_\infty$ and $\ell_1$.

### DUAL.4 🟡 The dual of an inequality-form LP
Derive the dual of $\min\mathbf c^\top\mathbf x$ subject to $A\mathbf x \ge \mathbf b$, with $\mathbf x$ unrestricted in sign. Then check that the dual of your dual is the original problem.

### DUAL.5 🟡 Basis pursuit
Derive the dual of $\min\lVert\mathbf x\rVert_1$ subject to $A\mathbf x = \mathbf b$. Use complementary slackness to explain why, at the optimum, $x_i^* \ne 0$ only where $\lvert(A^\top\boldsymbol\nu^*)_i\rvert = 1$.

### DUAL.6 🟡 Multipliers as prices
In the text's QP, $\min x_1^2 + 2x_2^2$ subject to $x_1 + x_2 \ge b$, find $p^*(b)$ for $b > 0$ and the optimal multiplier $\lambda^*(b)$. Check that $\lambda^*(b) = dp^*/db$. What are $p^*$ and $\lambda^*$ for $b < 0$, and why?

### DUAL.7 🟣 The basic facts about conjugates
For any function $f$, prove that $f^*$ is convex, that $f(\mathbf x) + f^*(\mathbf y) \ge \mathbf y^\top\mathbf x$, and that $f^{**} \le f$. Show that $f(\mathbf x) + f^*(\mathbf y) = \mathbf y^\top\mathbf x$ if and only if $\mathbf y$ is a subgradient of $f$ at $\mathbf x$.

### DUAL.8 🟣 Complementary slackness
Assume strong duality holds with primal optimum $\mathbf x^*$ and dual optimum $(\boldsymbol\lambda^*, \boldsymbol\nu^*)$. Prove that $\lambda_i^*f_i(\mathbf x^*) = 0$ for each $i$, and that $\mathbf x^*$ minimises $L(\cdot, \boldsymbol\lambda^*, \boldsymbol\nu^*)$. Give an example showing that the second minimiser need not be unique, and that some minimisers of $L(\cdot, \boldsymbol\lambda^*, \boldsymbol\nu^*)$ can be infeasible.

### DUAL.9 🟣 Log-sum-exp and entropy
Prove that the conjugate of $A(\boldsymbol\theta) = \log\sum_{i=1}^ne^{\theta_i}$ is $A^*(\boldsymbol\mu) = \sum_i\mu_i\log\mu_i$ when $\boldsymbol\mu$ is in the probability simplex (with $0\log0 = 0$), and $+\infty$ otherwise.

### DUAL.10 🟣 The variational formula for f-divergences
Prove that $D_f(P\,\|\,Q) \ge \mathbb E_P[T] - \mathbb E_Q[f^*(T)]$ for every critic $T$, with equality at $T = f'(p/q)$. Then derive the KL version, $\mathrm{KL}(P\,\|\,Q) \ge \mathbb E_P[T] - \mathbb E_Q[e^{T-1}]$, and find the optimal critic for $P = \mathcal N(m, 1)$ and $Q = \mathcal N(0, 1)$.

### DUAL.11 🔁 The SVM dual
Starting from the hard-margin SVM, $\min_{\mathbf w, b}\frac12\lVert\mathbf w\rVert^2$ subject to $y_i(\mathbf w^\top\mathbf x_i + b) \ge 1$, derive the dual in the text. Explain where the constraint $\sum_i\alpha_iy_i = 0$ comes from, and how $b$ is recovered from a support vector. (Compare the KKT derivation in <a href="/math/optimisation/lagrange-and-kkt/">Lagrange and KKT</a>.)

### DUAL.12 🔴 Flows and cuts directly
For a network with capacities $c_e$, show from flow conservation alone that the value of any flow equals the net flow across any $s$–$t$ cut $S$, and hence is at most the cut's capacity. Then, for the tour's network, exhibit a flow of value 23 edge by edge and check that it saturates the three pipes of the cut $\{s, a, b, d\}$.

### DUAL.13 🔴 The SDP relaxation is the dual of the dual
For $\min\mathbf x^\top W\mathbf x$ over $\{-1, 1\}^n$, the dual is $\max\sum_i\nu_i$ subject to $W - \operatorname{diag}(\boldsymbol\nu) \succeq 0$. Show that the Lagrange dual of this dual, with a multiplier $X \succeq 0$ for the matrix inequality, is $\min\operatorname{tr}(WX)$ subject to $X \succeq 0$ and $X_{ii} = 1$. Explain why this is a relaxation of the original problem. For $n = 2$ and $W = \begin{pmatrix}0 & 1\\ 1 & 0\end{pmatrix}$, compute $p^*$, the eigenvalue bound and the SDP value.

### DUAL.14 💻 Conjugates and critics numerically
(a) On a grid $x \in [-3, 3]$ and a grid of slopes wide enough, compute $f^*$ and $f^{**}$ by brute-force maxima for the double well $(x^2 - 1)^2$ and for $\lvert x\rvert$. Plot $f$ and $f^{**}$, and report the largest value of $f - f^{**}$ and where it occurs.
(b) For $P = \mathcal N(1, 1)$ and $Q = \mathcal N(0, 1)$, maximise the Monte Carlo KL bound $\frac1N\sum T(x_i^P) - \frac1N\sum e^{T(x_i^Q) - 1}$ over linear critics $T = a + bx$ by gradient ascent, with $N = 10^5$. Report $(a, b)$ and the bound, and compare with the closed form $a + b - e^{a - 1 + b^2/2}$.

---

## Solutions

**DUAL.1** $L = x^2 + \lambda(1 - x)$ is minimised at $x = \lambda/2$, so $g(\lambda) = \lambda - \lambda^2/4$. It is maximised at $\lambda = 2$ with $d^* = 1$, and $p^* = 1$ at $x = 1$. No gap, as Slater predicts ($x = 2$ is strictly feasible). The bound $0.75$ comes from $\lambda - \lambda^2/4 = 0.75$, that is $\lambda = 1$ or $\lambda = 3$.

**DUAL.2** For $\frac a2x^2$: the supremum of $yx - \frac a2x^2$ is at $x = y/a$, giving $f^*(y) = \frac{y^2}{2a}$ on all of $\mathbb R$. For $-\log x$: maximise $yx + \log x$ over $x > 0$. If $y \ge 0$ it is unbounded. If $y < 0$, the maximum is at $x = -1/y$, giving $f^*(y) = -1 - \log(-y)$ on $y < 0$.

**DUAL.3** $I_C^*(\mathbf y) = \sup_{\mathbf x}(\mathbf y^\top\mathbf x - I_C(\mathbf x)) = \sup_{\mathbf x \in C}\mathbf y^\top\mathbf x$, since points outside $C$ contribute $-\infty$. For the $\ell_2$ ball, $\lVert\mathbf y\rVert_2$ (at $\mathbf x = \mathbf y/\lVert\mathbf y\rVert_2$); for the $\ell_\infty$ ball, $\lVert\mathbf y\rVert_1$ (at $\operatorname{sign}\mathbf y$); for the $\ell_1$ ball, $\lVert\mathbf y\rVert_\infty$ (at $\operatorname{sign}(y_i)\mathbf e_i$ for a largest $\lvert y_i\rvert$). In each case the support function of a norm's unit ball is the dual norm.

**DUAL.4** Write the constraint as $\mathbf b - A\mathbf x \le 0$ with multiplier $\boldsymbol\lambda \ge 0$. Then $L = \mathbf c^\top\mathbf x + \boldsymbol\lambda^\top(\mathbf b - A\mathbf x) = \mathbf b^\top\boldsymbol\lambda + (\mathbf c - A^\top\boldsymbol\lambda)^\top\mathbf x$. Its infimum over $\mathbf x$ is $\mathbf b^\top\boldsymbol\lambda$ if $A^\top\boldsymbol\lambda = \mathbf c$ and $-\infty$ otherwise. The dual is $\max\mathbf b^\top\boldsymbol\lambda$ subject to $A^\top\boldsymbol\lambda = \mathbf c$, $\boldsymbol\lambda \ge 0$. This is the standard form with the roles of $\mathbf b$ and $\mathbf c$ swapped. Writing it as $\min -\mathbf b^\top\boldsymbol\lambda$ and dualising with a free multiplier $\mathbf x$ for $A^\top\boldsymbol\lambda = \mathbf c$ and $\boldsymbol\mu \ge 0$ for $-\boldsymbol\lambda \le 0$ gives $\inf_{\boldsymbol\lambda}\big(-\mathbf b^\top\boldsymbol\lambda + \mathbf x^\top(\mathbf c - A^\top\boldsymbol\lambda) - \boldsymbol\mu^\top\boldsymbol\lambda\big)$, finite iff $A\mathbf x + \boldsymbol\mu = -\mathbf b$. Renaming $\mathbf x \to -\mathbf x$, this says $A\mathbf x \ge \mathbf b$ and the dual value is $-\mathbf c^\top\mathbf x$, so maximising it is minimising $\mathbf c^\top\mathbf x$: the original problem.

**DUAL.5** $L = \lVert\mathbf x\rVert_1 + \boldsymbol\nu^\top(\mathbf b - A\mathbf x) = \mathbf b^\top\boldsymbol\nu - \big((A^\top\boldsymbol\nu)^\top\mathbf x - \lVert\mathbf x\rVert_1\big)$. The infimum over $\mathbf x$ is $\mathbf b^\top\boldsymbol\nu - \lVert\cdot\rVert_1^*(A^\top\boldsymbol\nu)$, and the conjugate of the $\ell_1$ norm is the indicator of the $\ell_\infty$ unit ball. So the dual is $\max\mathbf b^\top\boldsymbol\nu$ subject to $\lVert A^\top\boldsymbol\nu\rVert_\infty \le 1$. At the optimum, $\mathbf x^*$ minimises $\lVert\mathbf x\rVert_1 - (A^\top\boldsymbol\nu^*)^\top\mathbf x = \sum_i\big(\lvert x_i\rvert - (A^\top\boldsymbol\nu^*)_ix_i\big)$. Each term is $\ge 0$, and it is zero with $x_i \ne 0$ only if $(A^\top\boldsymbol\nu^*)_i = \operatorname{sign}(x_i)$. This is the Fenchel–Young equality case, and it is how sparse-recovery proofs build "dual certificates".

**DUAL.6** For $b > 0$, the same computation as in the text gives $g(\lambda) = b\lambda - \frac38\lambda^2$, maximised at $\lambda^* = \frac43b$ with $d^* = \frac23b^2$. At $\mathbf x^* = (\frac23b, \frac13b)$, $p^* = \frac49b^2 + \frac29b^2 = \frac23b^2$. And $\frac{d}{db}\frac23b^2 = \frac43b = \lambda^*$. For $b < 0$ the unconstrained minimum $\mathbf x = 0$ is feasible, so $p^* = 0$ and the constraint is inactive. Complementary slackness forces $\lambda^* = 0$, matching $dp^*/db = 0$. (Here the constraint is $f_1 = b - x_1 - x_2 \le 0$, so raising $b$ tightens it and $dp^*/db = +\lambda^*$; the text's $u$ loosens it, hence its minus sign.)

**DUAL.7** *Convexity.* For each $\mathbf x$, $\mathbf y \mapsto \mathbf y^\top\mathbf x - f(\mathbf x)$ is affine. The epigraph of a supremum is the intersection of the epigraphs, and an intersection of convex sets is convex. *Fenchel–Young.* $f^*(\mathbf y) \ge \mathbf y^\top\mathbf x - f(\mathbf x)$ by definition of the supremum; rearrange. *Biconjugate.* For every $\mathbf y$, Fenchel–Young gives $\mathbf x^\top\mathbf y - f^*(\mathbf y) \le f(\mathbf x)$. The supremum over $\mathbf y$ of the left side is $f^{**}(\mathbf x)$. *Equality case.* $f(\mathbf x) + f^*(\mathbf y) = \mathbf y^\top\mathbf x$ means $\mathbf y^\top\mathbf x - f(\mathbf x) \ge \mathbf y^\top\mathbf z - f(\mathbf z)$ for all $\mathbf z$, which is $f(\mathbf z) \ge f(\mathbf x) + \mathbf y^\top(\mathbf z - \mathbf x)$ for all $\mathbf z$: the definition of $\mathbf y \in \partial f(\mathbf x)$. $\square$

**DUAL.8** Chain the inequalities:

$$
f_0(\mathbf x^*) = g(\boldsymbol\lambda^*, \boldsymbol\nu^*) = \inf_{\mathbf x}L(\mathbf x, \boldsymbol\lambda^*, \boldsymbol\nu^*) \le L(\mathbf x^*, \boldsymbol\lambda^*, \boldsymbol\nu^*) = f_0(\mathbf x^*) + \sum_i\lambda_i^*f_i(\mathbf x^*) + 0 \le f_0(\mathbf x^*).
$$

The first equality is strong duality, the middle term uses $h_j(\mathbf x^*) = 0$, and the last inequality uses $\lambda_i^* \ge 0$ and $f_i(\mathbf x^*) \le 0$. Since the two ends are equal, both inequalities are equalities. The first says $\mathbf x^*$ attains the infimum. The second says $\sum_i\lambda_i^*f_i(\mathbf x^*) = 0$, a sum of non-positive terms, so each term is zero. $\square$ *Example.* $\min x$ subject to $-x \le 0$ (so $p^* = 0$ at $x = 0$). Here $L = x - \lambda x$, $g(\lambda) = 0$ if $\lambda = 1$ and $-\infty$ otherwise, so $\lambda^* = 1$. Then $L(\cdot, 1) \equiv 0$ is minimised by every $x$, including the infeasible $x = -5$.

**DUAL.9** Fix $\boldsymbol\mu$. If some $\mu_k < 0$, take $\boldsymbol\theta = -t\mathbf e_k$ with $t \to \infty$: $\boldsymbol\theta^\top\boldsymbol\mu = t\lvert\mu_k\rvert \to \infty$ while $A(\boldsymbol\theta) \le \log n$. If $\boldsymbol\mu \ge 0$ but $\sum_i\mu_i \ne 1$, take $\boldsymbol\theta = t\mathbf 1$: then $\boldsymbol\theta^\top\boldsymbol\mu - A(\boldsymbol\theta) = t(\sum_i\mu_i - 1) - \log n$, unbounded for $t \to \pm\infty$. So $A^* = +\infty$ off the simplex. On the simplex, write $p_i = e^{\theta_i}/\sum_je^{\theta_j}$, so $\theta_i = \log p_i + A(\boldsymbol\theta)$. Then

$$
\boldsymbol\theta^\top\boldsymbol\mu - A(\boldsymbol\theta) = \sum_i\mu_i\log p_i = \sum_i\mu_i\log\mu_i - \mathrm{KL}(\boldsymbol\mu\,\|\,\mathbf p) \le \sum_i\mu_i\log\mu_i ,
$$

using $\sum_i\mu_i = 1$. The supremum over $\boldsymbol\theta$ is a supremum over all strictly positive $\mathbf p$, and $\mathrm{KL}(\boldsymbol\mu\,\|\,\mathbf p)$ can be made arbitrarily small (equal to 0 when $\boldsymbol\mu > 0$, by $\mathbf p = \boldsymbol\mu$). Hence $A^*(\boldsymbol\mu) = \sum_i\mu_i\log\mu_i$. $\square$

**DUAL.10** For each $\mathbf x$, apply Fenchel–Young to $f$ at $u = p(\mathbf x)/q(\mathbf x)$ and $t = T(\mathbf x)$: $f(u) + f^*(t) \ge tu$. Multiply by $q(\mathbf x) > 0$ to get $q\,f(p/q) \ge p\,T - q\,f^*(T)$, and integrate: $D_f(P\,\|\,Q) \ge \mathbb E_P[T] - \mathbb E_Q[f^*(T)]$. At $T = f'(p/q)$, the Fenchel–Young equality case (DUAL.7) holds at every $\mathbf x$, so the integrated inequality is an equality. $\square$ For $f(u) = u\log u$: $f^*(t) = \sup_u(tu - u\log u)$ is attained at $\log u = t - 1$, giving $f^*(t) = e^{t-1}$, and $f'(u) = 1 + \log u$. For $P = \mathcal N(m, 1)$ and $Q = \mathcal N(0, 1)$, $\log(p/q) = mx - \frac{m^2}2$, so $T^* = 1 - \frac{m^2}2 + mx$. Check: $\mathbb E_P[T^*] = 1 + \frac{m^2}2$, and $\mathbb E_Q[e^{T^* - 1}] = \mathbb E_Q[p/q] = 1$, so the bound is $\frac{m^2}2 = \mathrm{KL}$. At $m = 1$ this is the tour's $T^* = \frac12 + x$.

**DUAL.11** With $\alpha_i \ge 0$, $L = \frac12\lVert\mathbf w\rVert^2 - \sum_i\alpha_i\big(y_i(\mathbf w^\top\mathbf x_i + b) - 1\big)$. Setting $\nabla_{\mathbf w}L = 0$ gives $\mathbf w = \sum_i\alpha_iy_i\mathbf x_i$. $L$ is linear in $b$ with coefficient $-\sum_i\alpha_iy_i$, so its infimum over $b$ is $-\infty$ unless $\sum_i\alpha_iy_i = 0$: that is where the constraint comes from. Substituting, $\frac12\lVert\mathbf w\rVert^2 - \sum_i\alpha_iy_i\mathbf w^\top\mathbf x_i = -\frac12\lVert\mathbf w\rVert^2 = -\frac12\sum_{i,j}\alpha_i\alpha_jy_iy_j\mathbf x_i^\top\mathbf x_j$, and the remaining term is $\sum_i\alpha_i$. The problem is convex with affine constraints, so if the data are separable strong duality holds. Complementary slackness gives $y_i(\mathbf w^\top\mathbf x_i + b) = 1$ for every $\alpha_i > 0$, so $b = y_i - \mathbf w^\top\mathbf x_i$ for any support vector (using $y_i^2 = 1$); in practice one averages over all of them.

**DUAL.12** For each node $v$ let $\mathrm{net}(v)$ be outflow minus inflow. Conservation says $\mathrm{net}(v) = 0$ for $v \ne s, t$, and the flow's value is $\mathrm{net}(s)$. Since $t \notin S$, the value is $\sum_{v \in S}\mathrm{net}(v)$. In this sum an edge with both ends in $S$ appears once with $+$ and once with $-$, so only edges crossing the cut survive: the value is $\sum_{e: S \to \bar S}x_e - \sum_{e: \bar S \to S}x_e \le \sum_{e: S \to \bar S}c_e$. One maximum flow for the tour's network: $s{\to}a\ 12$, $s{\to}b\ 11$, $a{\to}c\ 12$, $b{\to}a\ 0$, $b{\to}d\ 11$, $c{\to}b\ 0$, $c{\to}t\ 19$, $d{\to}c\ 7$, $d{\to}t\ 4$. Check conservation: at $a$, $12 + 0 = 12$; at $b$, $11 + 0 = 0 + 11$; at $c$, $12 + 7 = 19 + 0$; at $d$, $11 = 7 + 4$. The value is $12 + 11 = 23$, and the cut's pipes $a{\to}c$, $d{\to}c$, $d{\to}t$ carry $12$, $7$, $4$, all at capacity, while the backward pipe $c{\to}b$ carries 0. That is exactly the equality case of the bound.

**DUAL.13** With $X \succeq 0$ as multiplier for $W - \operatorname{diag}(\boldsymbol\nu) \succeq 0$, the Lagrangian of the (maximisation) dual is $\sum_i\nu_i + \operatorname{tr}\big(X(W - \operatorname{diag}\boldsymbol\nu)\big) = \operatorname{tr}(WX) + \sum_i\nu_i(1 - X_{ii})$. For every $X \succeq 0$ this is at least the dual objective at any feasible $\boldsymbol\nu$, since $\operatorname{tr}(XM) \ge 0$ for $X, M \succeq 0$. Its supremum over $\boldsymbol\nu$ is $+\infty$ unless $X_{ii} = 1$ for all $i$, when it equals $\operatorname{tr}(WX)$. So the dual of the dual is $\min\operatorname{tr}(WX)$ subject to $X \succeq 0$, $X_{ii} = 1$. Any sign vector gives a feasible $X = \mathbf x\mathbf x^\top$ with $\operatorname{tr}(WX) = \mathbf x^\top W\mathbf x$, so this minimises over a larger set: a relaxation, with value between the dual bound and $p^*$ (equal to the dual bound under Slater, which holds at $X = I$). For $W = \begin{pmatrix}0&1\\1&0\end{pmatrix}$: $\mathbf x^\top W\mathbf x = 2x_1x_2$, so $p^* = -2$. $\lambda_{\min}(W) = -1$, so the eigenvalue bound is $-2$. The SDP is $\min 2X_{12}$ subject to $\begin{pmatrix}1 & X_{12}\\ X_{12} & 1\end{pmatrix} \succeq 0$, that is $\lvert X_{12}\rvert \le 1$, with value $-2$. All three agree, so for this $W$ the relaxation is tight.

**DUAL.14** A solution:

```python
import numpy as np
x = np.linspace(-3, 3, 6001)
def conj(fx, slopes):            # f*(y) = max_x (y x - f(x))
    return np.max(slopes[:, None] * x[None, :] - fx[None, :], axis=1)
def biconj(fx):
    slopes = np.linspace(-np.max(np.abs(np.gradient(fx, x))), np.max(np.abs(np.gradient(fx, x))), 4001)
    fs = conj(fx, slopes)
    return np.max(x[:, None] * slopes[None, :] - fs[None, :], axis=1)
for name, fx in [("well", (x**2 - 1)**2), ("abs", np.abs(x))]:
    gap = fx - biconj(fx)
    print(name, gap.max().round(4), x[gap.argmax()].round(3))

rng = np.random.default_rng(0)
xp, xq = rng.normal(1, 1, 100_000), rng.normal(0, 1, 100_000)
a = b = 0.0
for _ in range(2000):
    e = np.exp(a + b * xq - 1)
    a += 0.05 * (1 - e.mean())
    b += 0.05 * (xp.mean() - (e * xq).mean())
bound = (a + b * xp).mean() - np.exp(a + b * xq - 1).mean()
print(round(a, 3), round(b, 3), round(bound, 4), round(a + b - np.exp(a - 1 + b**2 / 2), 4))
```

(a) For the double well the largest gap is $1$, at $x = 0$: $f^{**}$ is $0$ on $[-1, 1]$ and equals $f$ outside. For $\lvert x\rvert$ the gap is zero to grid precision, since $\lvert x\rvert$ is already convex. The slope grid must reach the largest $\lvert f'\rvert$ in the window (about 96 for the well), or $f^{**}$ comes out too low near the edges.
(b) Gradient ascent lands at $(a, b) = (0.501, 0.996)$ with a Monte Carlo bound of $0.4965$; the small differences from the exact optimum are Monte Carlo error. In closed form, setting the derivatives of $a + b - e^{a - 1 + b^2/2}$ to zero gives $e^{a - 1 + b^2/2} = 1$ and $b\,e^{a - 1 + b^2/2} = 1$, so $b = 1$, $a = \frac12$ and the bound is $\frac32 - 1 = \frac12 = \mathrm{KL}$. The best linear critic is the optimal critic, because $\log(p/q)$ happens to be linear here.

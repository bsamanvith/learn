# Exercises C16: Lagrange multipliers and the KKT conditions

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### C16.1 🟢 Box with the largest volume
Find the rectangular box of largest volume with surface area $6$. (Maximise $xyz$ subject to $2(xy + yz + zx) = 6$.)

### C16.2 🟢 Closest point on a plane
Find the point of the plane $\mathbf a^\top\mathbf x = b$ closest to the origin, with a Lagrange multiplier. Check that $\lambda$ is $-dp^*/db$.

### C16.3 🟢 Standard form
Rewrite in the form $\min f$ subject to $h_i \le 0$, $g_j = 0$, and write the Lagrangian: maximise $\log x + \log y$ subject to $x + y \le 4$, $x \ge 1$.

### C16.4 🟡 Which constraints are active?
Minimise $(x - 3)^2 + (y - 2)^2$ subject to $x + y \le 4$, $x \le 2$, $y \ge 0$. Guess the active set, solve, and verify every KKT condition (including the signs of the multipliers).

### C16.5 🔁 PCA is a Lagrange problem
Maximise $\mathbf w^\top S\mathbf w$ subject to $\mathbf w^\top\mathbf w = 1$, for symmetric $S$. Show every KKT point is an eigenvector and the multiplier is its eigenvalue. Which KKT point is the maximum, and what are the others? (See [eigenvectors](/math/linalg/eigenvectors/).)

### C16.6 🟡 Ridge is a constrained problem
Show that for every $\lambda > 0$ the ridge solution $\hat{\mathbf w}_\lambda$ solves $\min\lVert X\mathbf w - \mathbf y\rVert^2$ subject to $\lVert\mathbf w\rVert^2 \le t$ with $t = \lVert\hat{\mathbf w}_\lambda\rVert^2$. What is the multiplier?

### C16.7 🟡 The soft-margin SVM dual
For $\min\frac12\lVert\mathbf w\rVert^2 + C\sum_i\xi_i$ subject to $y_i(\mathbf w^\top\mathbf x_i + b) \ge 1 - \xi_i$ and $\xi_i \ge 0$, derive the dual: maximise $\sum_i\alpha_i - \frac12\sum_{i,k}\alpha_i\alpha_ky_iy_k\mathbf x_i^\top\mathbf x_k$ subject to $0 \le \alpha_i \le C$, $\sum_i\alpha_iy_i = 0$. Use complementary slackness to classify points by $\alpha_i = 0$, $0 < \alpha_i < C$, $\alpha_i = C$.

### C16.8 🟡 Entropy with two moments
Find the maximum-entropy density on $\mathbb R$ with given mean $m$ and variance $s^2$. (Work formally with $p(x)$ in place of $p_k$; the stationarity condition is pointwise.)

### C16.9 🟡 Water-filling, by hand
Redo example (d) with budget $P = 3$ instead of 1. Which channels are used now, and what is the water level?

### C16.10 🔴 LICQ fails, KKT holds anyway
Minimise $y$ subject to $h_1 = x^2 - y \le 0$ and $h_2 = x^2 + y \le 0$. Find the feasible set and the optimum. Does LICQ hold there? Do KKT multipliers exist? Are they unique?

### C16.11 🔴 A KKT point that is a maximum
Find all KKT points of $\min -x^2 - y^2$ subject to $x^2 + 4y^2 \le 4$. Use the second-order condition to classify each one.

### C16.12 🟣 Complementary slackness from the saddle point
Suppose $(\mathbf x^*, \boldsymbol\lambda^*)$ with $\boldsymbol\lambda^* \ge \mathbf 0$ is a saddle point of the Lagrangian: $\mathcal L(\mathbf x^*, \boldsymbol\lambda) \le \mathcal L(\mathbf x^*, \boldsymbol\lambda^*) \le \mathcal L(\mathbf x, \boldsymbol\lambda^*)$ for all $\mathbf x$ and all $\boldsymbol\lambda \ge \mathbf 0$. Prove that $\mathbf x^*$ is feasible, that complementary slackness holds, and that $\mathbf x^*$ is optimal. (No convexity or differentiability needed.)

### C16.13 🟣 Multiplier as a price, for convex problems
For a convex problem with optimal value $p^*(\mathbf u)$ when the constraints are $h_i(\mathbf x) \le u_i$, and KKT multipliers $\boldsymbol\lambda^*$ at $\mathbf u = \mathbf 0$, prove $p^*(\mathbf u) \ge p^*(\mathbf 0) - \boldsymbol\lambda^{*\top}\mathbf u$ for every $\mathbf u$. Interpret for $u_i > 0$ and $u_i < 0$.

### C16.14 💻 An active-set solver
Write a small solver for $\min\frac12\mathbf x^\top Q\mathbf x - \mathbf c^\top\mathbf x$ subject to $A\mathbf x \le \mathbf b$ in two or three dimensions by enumerating active sets: for each subset $S$, solve the equality-constrained KKT system, and keep the solutions that are feasible with $\boldsymbol\lambda_S \ge \mathbf 0$. Test it on C16.4 and on the six-point SVM from the text. Why is this exponential in the number of constraints, and what do real solvers do instead?

---

## Solutions

<details><summary>C16.1</summary>

$\nabla(xyz) = \lambda\nabla(2(xy + yz + zx))$: $yz = 2\lambda(y + z)$, $xz = 2\lambda(x + z)$, $xy = 2\lambda(x + y)$. Subtracting the first two, $z(y - x) = 2\lambda(y - x)$, so $x = y$ or $z = 2\lambda$; pursuing the symmetric case gives $x = y = z$, and the constraint gives $6x^2 = 6$, $x = 1$. The cube, volume 1. (The case $z = 2\lambda$ leads to $xy = 2\lambda(x + y)$ with $x = 2\lambda$ or $y = 2\lambda$, again the cube, or to degenerate boxes with zero volume.)
</details>

<details><summary>C16.2</summary>

With $\mathcal L = \lVert\mathbf x\rVert^2 + \nu(\mathbf a^\top\mathbf x - b)$: $2\mathbf x + \nu\mathbf a = \mathbf 0$, $\mathbf x = -\frac\nu2\mathbf a$; the constraint gives $\nu = -2b/\lVert\mathbf a\rVert^2$, so $\mathbf x^* = \frac{b}{\lVert\mathbf a\rVert^2}\mathbf a$ and $p^*(b) = b^2/\lVert\mathbf a\rVert^2$. Then $dp^*/db = 2b/\lVert\mathbf a\rVert^2 = -\nu$ ✓.
</details>

<details><summary>C16.3</summary>

$\min -\log x - \log y$ subject to $h_1 = x + y - 4 \le 0$ and $h_2 = 1 - x \le 0$. $\mathcal L = -\log x - \log y + \lambda_1(x + y - 4) + \lambda_2(1 - x)$. (Solution: $x = y = 2$, $\lambda_1 = \frac12$, $\lambda_2 = 0$.)
</details>

<details><summary>C16.4</summary>

The unconstrained minimum $(3, 2)$ violates $x + y \le 4$ and $x \le 2$. Guess both active: $x = 2$, $y = 2$. Stationarity: $(2(x-3), 2(y-2)) + \lambda_1(1, 1) + \lambda_2(1, 0) = \mathbf 0$ gives $(-2, 0) + (\lambda_1 + \lambda_2, \lambda_1) = \mathbf 0$, so $\lambda_1 = 0$, $\lambda_2 = 2$. Both $\ge 0$, $y \ge 0$ inactive with multiplier 0, all feasible: KKT holds, and the problem is convex, so $(2, 2)$ is optimal with $f^* = 1$. Note $\lambda_1 = 0$ although $x + y \le 4$ is active: a degenerate constraint. Removing it doesn't change the answer.
</details>

<details><summary>C16.5</summary>

As $\min -\mathbf w^\top S\mathbf w$ with $g = \mathbf w^\top\mathbf w - 1$: $-2S\mathbf w + 2\nu\mathbf w = \mathbf 0$, so $S\mathbf w = \nu\mathbf w$: KKT points are unit eigenvectors, and the objective there is $\mathbf w^\top S\mathbf w = \nu$. The maximum is the top eigenvector. The others are saddles of $\mathbf w^\top S\mathbf w$ on the sphere (except the bottom one, a minimum): moving toward a higher eigenvector increases the objective, toward a lower one decreases it.
</details>

<details><summary>C16.6</summary>

KKT for the constrained problem: $2X^\top(X\mathbf w - \mathbf y) + 2\mu\mathbf w = \mathbf 0$, $\mu \ge 0$, $\mu(\lVert\mathbf w\rVert^2 - t) = 0$. With $\mu = n\lambda$ (for the $\frac1n$-scaled ridge loss) or $\mu = \lambda$ (unscaled), $\hat{\mathbf w}_\lambda$ satisfies stationarity, is feasible with equality, and $\mu > 0$. The problem is convex, so it's optimal. The multiplier is the ridge penalty.
</details>

<details><summary>C16.7</summary>

$\mathcal L = \frac12\lVert\mathbf w\rVert^2 + C\sum\xi_i + \sum\alpha_i(1 - \xi_i - y_i(\mathbf w^\top\mathbf x_i + b)) - \sum\beta_i\xi_i$. Stationarity: $\mathbf w = \sum\alpha_iy_i\mathbf x_i$, $\sum\alpha_iy_i = 0$, $C - \alpha_i - \beta_i = 0$. Since $\beta_i \ge 0$, $\alpha_i \le C$. Substituting back eliminates $\mathbf w, b, \xi$ and leaves the stated dual. Complementary slackness: $\alpha_i = 0$ ⇒ margin $\ge 1$ (correct side, not a support vector); $0 < \alpha_i < C$ ⇒ $\beta_i > 0$ ⇒ $\xi_i = 0$ and margin exactly 1 (on the margin); $\alpha_i = C$ ⇒ margin $\le 1$ (inside the margin or misclassified, $\xi_i \ge 0$).
</details>

<details><summary>C16.8</summary>

$\mathcal L = \int p\log p + \alpha(1 - \int p) + \beta(m - \int xp) + \gamma(s^2 + m^2 - \int x^2p)$. Pointwise stationarity: $\log p(x) + 1 - \alpha - \beta x - \gamma x^2 = 0$, so $p(x) \propto e^{\beta x + \gamma x^2}$, integrable only if $\gamma < 0$: a Gaussian. Matching moments gives $\mathcal N(m, s^2)$. The Gaussian is the maximum-entropy distribution with given mean and variance.
</details>

<details><summary>C16.9</summary>

$x_i = \max(0, \nu' - \alpha_i)$ with $\sum x_i = 3$. Try all four used: $4\nu' - 5.8 = 3$, $\nu' = 2.2$, but $2.2 < 2.5$, so channel 4 isn't used. Three: $3\nu' - 3.3 = 3$, $\nu' = 2.1 \ge 1.5$ ✓ and $< 2.5$ ✓. So $\mathbf x = (1.3, 1.1, 0.6, 0)$, water level $2.1$.
</details>

<details><summary>C16.10</summary>

$x^2 \le y \le -x^2$ forces $x = 0$, $y = 0$: the feasible set is the single point $(0, 0)$, which is optimal. Both constraints are active with gradients $(0, -1)$ and $(0, 1)$: linearly dependent, so LICQ fails. Stationarity: $(0, 1) + \lambda_1(0, -1) + \lambda_2(0, 1) = \mathbf 0$, i.e. $\lambda_1 - \lambda_2 = 1$: multipliers exist (e.g. $(1, 0)$) but aren't unique. LICQ is sufficient for KKT, not necessary.
</details>

<details><summary>C16.11</summary>

$\mathcal L = -x^2 - y^2 + \lambda(x^2 + 4y^2 - 4)$: $x(\lambda - 1) = 0$, $y(4\lambda - 1) = 0$. Interior ($\lambda = 0$): $(0, 0)$, the global *maximum* of $f = -x^2 - y^2$, a KKT point all the same. Boundary: $(\pm2, 0)$ with $\lambda = 1$, and $(0, \pm1)$ with $\lambda = \frac14$. At $(\pm2, 0)$: $\nabla^2\mathcal L = \operatorname{diag}(0, 6)$, tangent direction $(0, 1)$, curvature $6 > 0$: strict local minima, $f = -4$, the global minima. At $(0, \pm1)$: $\nabla^2\mathcal L = \operatorname{diag}(-\frac32, 0)$, tangent $(1, 0)$, curvature $-\frac32 < 0$: not minima.
</details>

<details><summary>C16.12</summary>

Left inequality: $\sum_i\lambda_ih_i(\mathbf x^*) \le \sum_i\lambda_i^*h_i(\mathbf x^*)$ for all $\boldsymbol\lambda \ge \mathbf 0$. If some $h_i(\mathbf x^*) > 0$, letting $\lambda_i \to \infty$ breaks it, so $\mathbf x^*$ is feasible. Taking $\boldsymbol\lambda = \mathbf 0$ gives $\sum\lambda_i^*h_i(\mathbf x^*) \ge 0$, while feasibility and $\lambda_i^* \ge 0$ give $\le 0$: so the sum is 0, and each term (being $\le 0$) is 0. Right inequality, for feasible $\mathbf x$: $f(\mathbf x^*) = \mathcal L(\mathbf x^*, \boldsymbol\lambda^*) \le \mathcal L(\mathbf x, \boldsymbol\lambda^*) = f(\mathbf x) + \sum\lambda_i^*h_i(\mathbf x) \le f(\mathbf x)$.
</details>

<details><summary>C16.13</summary>

For $\mathbf x$ feasible for the perturbed problem, $h_i(\mathbf x) \le u_i$, so $f(\mathbf x) \ge f(\mathbf x) + \sum\lambda_i^*(h_i(\mathbf x) - u_i) = \mathcal L(\mathbf x, \boldsymbol\lambda^*) - \boldsymbol\lambda^{*\top}\mathbf u \ge \mathcal L(\mathbf x^*, \boldsymbol\lambda^*) - \boldsymbol\lambda^{*\top}\mathbf u = p^*(\mathbf 0) - \boldsymbol\lambda^{*\top}\mathbf u$, using Theorem 5's argument that $\mathbf x^*$ minimises the convex Lagrangian. Minimise over $\mathbf x$. Tightening ($u_i < 0$) raises the optimal value by at least $\lambda_i^*\lvert u_i\rvert$: a large multiplier means the constraint is expensive to tighten. Loosening ($u_i > 0$) lowers it by at most $\lambda_i^*u_i$: a small multiplier means relaxing the constraint buys little. Together, when $p^*$ is differentiable at $\mathbf 0$, this forces $\nabla p^*(\mathbf 0) = -\boldsymbol\lambda^*$, the convex version of Theorem 2.
</details>

<details><summary>C16.14</summary>

For each $S$ (at most $2^m$ subsets), solve $\begin{pmatrix}Q & A_S^\top\\ A_S & 0\end{pmatrix}\begin{pmatrix}\mathbf x\\ \boldsymbol\lambda_S\end{pmatrix} = \begin{pmatrix}\mathbf c\\ \mathbf b_S\end{pmatrix}$, keep it if $A\mathbf x \le \mathbf b$ and $\boldsymbol\lambda_S \ge \mathbf 0$. For a convex QP any survivor is optimal (Theorem 5). C16.4 returns $(2, 2)$ with multipliers $(0, 2, 0)$; the SVM returns support set $\{(3, 0.5), (1, -1)\}$. Real solvers walk between neighbouring active sets (active-set methods, adding or dropping one constraint per step), or stay strictly inside and follow a smoothed version of complementary slackness, $\lambda_ih_i = -t$ with $t \to 0$ (interior-point methods), which is polynomial.
</details>

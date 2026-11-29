# Exercises: convexity, constraints and Lagrange multipliers

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom. CVX.1–CVX.6 are the original lesson M5 exercises.

---

### CVX.1 🟣 Sums and affine maps
Show from the definition that the sum of two convex functions is convex, and that $f(A\mathbf{x} + \mathbf{b})$ is convex if $f$ is.

### CVX.2 🟣 Minimisers form a convex set
Prove that the set of minimisers of a convex function is convex.

### CVX.3 🟢 Counting steps
For $f(\mathbf{x}) = \tfrac12\mathbf{x}^\top H\mathbf{x}$ with $H$ having eigenvalues between $\mu$ and $L$, how many steps of gradient descent with step $1/L$ guarantee $f(\mathbf{x}_t)\le10^{-6}f(\mathbf{x}_0)$ when $\kappa = 100$?

### CVX.4 🟢 A multiplier by hand
Maximise $x + y$ subject to $x^2 + y^2 = 1$ with a Lagrange multiplier.

### CVX.5 🟢 No information
Find the maximum-entropy distribution on $\{1,\dots,K\}$ with no constraint except normalisation.

### CVX.6 🟡 A wall that pushes
Write the KKT conditions for $\min_x(x - c)^2$ subject to $x\ge0$, and solve them for $c > 0$ and $c < 0$.

### CVX.7 🟢 Convex or not?
Which are convex on the given domain? (a) $e^{ax}$ on $\mathbb R$; (b) $\log x$ on $x > 0$; (c) $x\log x$ on $x > 0$; (d) $\lVert\mathbf x\rVert$ on $\mathbb R^d$; (e) $\max(x_1, \dots, x_d)$; (f) $x_1 x_2$ on $\mathbb R^2$; (g) $\lVert A\mathbf x - \mathbf b\rVert^2 + \lambda\lVert\mathbf x\rVert_1$.

### CVX.8 🟡 Log-sum-exp is convex
Let $f(\mathbf z) = \log\sum_k e^{z_k}$. Show $\nabla f = \operatorname{softmax}(\mathbf z) = \mathbf p$ and $\nabla^2 f = \operatorname{diag}(\mathbf p) - \mathbf p\mathbf p^\top$. Prove this matrix is positive semidefinite by writing $\mathbf u^\top\nabla^2 f\,\mathbf u$ as a variance.

### CVX.9 🟡 Softmax cross-entropy
Using CVX.8, show the softmax regression loss $\frac1n\sum_i\big(-\mathbf w_{y_i}^\top\mathbf x_i + \log\sum_k e^{\mathbf w_k^\top\mathbf x_i}\big)$ is convex in all the weights. Is it strictly convex? (Hint: add the same vector to every $\mathbf w_k$.)

### CVX.10 🟡 Sublevel sets are not enough
Show that every sublevel set of $f(x) = \sqrt{\lvert x\rvert}$ is convex, but $f$ is not convex. (Functions with convex sublevel sets are called quasiconvex.)

### CVX.11 🔁 Jensen gives KL ≥ 0
Use Jensen's inequality for the convex function $-\log$ to prove $\mathrm{KL}(p\,\Vert\,q) = \sum_k p_k\log\frac{p_k}{q_k} \ge 0$, with equality iff $p = q$. See [entropy and KL](/math/information/entropy-and-kl/).

### CVX.12 🔴 Strongly convex plus convex
If $f$ is $\mu$-strongly convex and $g$ is convex, show $f + g$ is $\mu$-strongly convex and therefore has at most one minimiser. Deduce that ridge regression has a unique solution for every $\lambda > 0$, even when $X$ has dependent columns.

### CVX.13 🔴 The neural network midpoint
Take a network with two hidden units, $\hat y = v_1\mathrm{relu}(w_1x) + v_2\mathrm{relu}(w_2x)$, with $(w_1, v_1, w_2, v_2) = (1, 1, -1, 1)$ and its permutation $(-1, 1, 1, 1)$. Both compute $\lvert x\rvert$. What does their midpoint compute, and what does that say about the loss of fitting $y = \lvert x\rvert$?

### CVX.14 💻 Test convexity numerically
Write a function that, given $f:\mathbb R^d \to \mathbb R$, samples random pairs $(\mathbf x, \mathbf y)$ and $\theta$ and reports the largest violation of the chord inequality. Run it on logistic loss, on softmax cross-entropy for random data, and on the loss of a two-unit network. What does a zero report prove, and what doesn't it?

---

## Solutions

<details><summary>CVX.1</summary>

Add the two chord inequalities. For the second: $A(\theta\mathbf{x} + (1-\theta)\mathbf{y}) + \mathbf{b} = \theta(A\mathbf{x} + \mathbf{b}) + (1-\theta)(A\mathbf{y} + \mathbf{b})$, then apply the convexity of $f$.
</details>

<details><summary>CVX.2</summary>

If $\mathbf{x}$ and $\mathbf{y}$ both attain the minimum $f^*$, then $f(\theta\mathbf{x} + (1-\theta)\mathbf{y})\le\theta f^* + (1-\theta)f^* = f^*$, so every point between them is a minimiser too.
</details>

<details><summary>CVX.3</summary>

Need $(1 - 1/100)^t\le10^{-6}$: $t\ge\ln10^6/(-\ln0.99)\approx1{,}375$ steps.
</details>

<details><summary>CVX.4</summary>

$\nabla(x + y) = (1, 1)$ must be parallel to $\nabla(x^2 + y^2) = (2x, 2y)$, so $x = y$, and the constraint gives $x = y = \pm1/\sqrt2$. The maximum is $\sqrt2$ at $(1/\sqrt2, 1/\sqrt2)$.
</details>

<details><summary>CVX.5</summary>

Stationarity gives $-\log p_k - 1 + \alpha = 0$, so every $p_k$ is the same constant: the uniform distribution, with entropy $\log K$ (the $\beta = 0$ case of the softmax result).
</details>

<details><summary>CVX.6</summary>

With $h(x) = -x$: $2(x - c) - \lambda = 0$, $x\ge0$, $\lambda\ge0$, $\lambda x = 0$. If $c > 0$: $\lambda = 0$, $x = c$ (inactive). If $c < 0$: $x = c$ is infeasible, so $x = 0$ and $\lambda = -2c > 0$ (active). This is $x^* = \max(c, 0)$, the projection the code uses.
</details>

<details><summary>CVX.7</summary>

(a) Yes, $f'' = a^2e^{ax} \ge 0$. (b) No, it's concave ($f'' = -1/x^2$). (c) Yes, $f'' = 1/x$. (d) Yes, by the triangle inequality and homogeneity. (e) Yes, a pointwise max of linear functions. (f) No: its Hessian $\begin{pmatrix}0&1\\1&0\end{pmatrix}$ has eigenvalue $-1$; along $x_1 = -x_2$ it is $-t^2$. (g) Yes: a convex quadratic of an affine map plus a norm.
</details>

<details><summary>CVX.8</summary>

$\partial f/\partial z_j = e^{z_j}/\sum_k e^{z_k} = p_j$. Differentiating again, $\partial p_j/\partial z_l = p_j(\delta_{jl} - p_l)$. For any $\mathbf u$: $\mathbf u^\top\nabla^2 f\mathbf u = \sum_j p_ju_j^2 - (\sum_j p_ju_j)^2$, the variance of a random variable that takes value $u_j$ with probability $p_j$. Variances are $\ge 0$.
</details>

<details><summary>CVX.9</summary>

Each term is $-z_{y_i} + \mathrm{lse}(\mathbf z)$ with $z_k = \mathbf w_k^\top\mathbf x_i$ linear in the weights: a linear function plus a convex function of an affine map, so convex; the mean of convex terms is convex. Not strictly convex: replacing every $\mathbf w_k$ by $\mathbf w_k + \mathbf c$ adds $\mathbf c^\top\mathbf x_i$ to every logit, which softmax ignores, so the loss is constant along that direction. A penalty $\lambda\sum_k\lVert\mathbf w_k\rVert^2$ fixes it.
</details>

<details><summary>CVX.10</summary>

$\{x : \sqrt{\lvert x\rvert} \le c\} = [-c^2, c^2]$, an interval. But the chord from $0$ to $1$ has midpoint value $\frac12$, below $f(\frac12) = 0.707$.
</details>

<details><summary>CVX.11</summary>

$-\mathrm{KL} = \sum_k p_k\log\frac{q_k}{p_k} \le \log\sum_k p_k\frac{q_k}{p_k} = \log\sum_{k: p_k > 0}q_k \le \log 1 = 0$, by Jensen for the concave $\log$ (sum over $k$ with $p_k > 0$). Equality in Jensen for a strictly concave function needs $q_k/p_k$ constant on the support, and the second inequality needs $q$ to have no mass off it, so $q = p$.
</details>

<details><summary>CVX.12</summary>

$f - \frac\mu2\lVert\cdot\rVert^2$ is convex, so $(f + g) - \frac\mu2\lVert\cdot\rVert^2$ is a sum of convex functions. Strongly convex implies strictly convex, which gives at most one minimiser (and existence, since it grows at least quadratically). Ridge: $\frac1n\lVert X\mathbf w - \mathbf y\rVert^2$ is convex, $\lambda\lVert\mathbf w\rVert^2$ is $2\lambda$-strongly convex.
</details>

<details><summary>CVX.13</summary>

Both parameter vectors give $\mathrm{relu}(x) + \mathrm{relu}(-x) = \lvert x\rvert$: loss 0. The midpoint is $(0, 1, 0, 1)$, which computes $\mathrm{relu}(0) + \mathrm{relu}(0) = 0$: loss $\mathbb E[x^2] > 0$. Convexity would force the midpoint's loss to be at most the average of the endpoints', $0$. So the loss is not convex.
</details>

<details><summary>CVX.14</summary>

Sample, say, $10^5$ triples and report $\max[f(\theta\mathbf x + (1-\theta)\mathbf y) - \theta f(\mathbf x) - (1-\theta)f(\mathbf y)]$. The two convex losses report about $10^{-15}$ (rounding); the network reports a clearly positive number quickly. A positive report proves non-convexity (it is a counterexample). A zero report proves nothing: the violation might live in a region you never sampled. Convexity is proved, not tested.
</details>

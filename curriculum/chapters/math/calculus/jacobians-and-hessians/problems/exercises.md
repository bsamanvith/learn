# Exercises: Jacobians and Hessians

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### JH.1 🟢 A Hessian
Find the Hessian of $f(x, y) = x^2y + y^3$ and evaluate it at $(1, 1)$.

### JH.2 🟢 Classify
Find and classify the critical points of $f(x, y) = x^2 + 4xy + y^2$ and of $g(x, y) = x^2 + xy + y^2 - 3x$.

### JH.3 🟢 Area scale
The map $(u, v) \mapsto (u + v, u - v)$ sends the unit square to what region, of what area? Check with $\det J$.

### JH.4 🟡 Gaussians through a linear map
$X \sim \mathcal N(\mathbf 0, I)$ in $\mathbb R^2$ and $Y = A X + \mathbf b$ with $A$ invertible. Use Theorem 6 to write $p_Y$, and recognise $\mathcal N(\mathbf b, AA^\top)$.

### JH.5 🟡 Logistic convexity
Show that the Hessian of the logistic log-loss, $\frac1nX^\top\operatorname{diag}(s_i(1 - s_i))X$, is positive semidefinite, and positive definite when $X$ has full column rank.

### JH.6 🟡 Softmax Hessian
Show that $\operatorname{diag}(\mathbf p) - \mathbf p\mathbf p^\top \succeq 0$ for a probability vector $\mathbf p$ (hint: it is the covariance of a one-hot random vector), and that $\mathbf 1$ is in its null space.

### JH.7 🟡 Step sizes
$f = \tfrac12(x^2 + 10y^2)$. Run gradient descent from $(1, 1)$ for $\eta = 0.1, 0.19, 0.21$. Predict the factor by which the $y$-error changes per step in each case, then check. Which $\eta$ is best?

### JH.8 🟡 Saddle escape
At a saddle with $H = \operatorname{diag}(2, -1)$, gradient descent started exactly on the $x$-axis converges to the saddle. Show that a tiny perturbation $\delta$ in $y$ grows like $(1 + \eta)^k\delta$.

### JH.9 🔴 Inconclusive
Show that $x^2 + y^4$, $x^2$ and $x^2 - y^4$ all have Hessian $\operatorname{diag}(2, 0)$ at the origin, and classify each critical point.

### JH.10 🔴 Gauss–Newton
For $L(\mathbf w) = \tfrac12\lVert\mathbf r(\mathbf w)\rVert^2$ with residuals $\mathbf r: \mathbb R^n \to \mathbb R^m$ and Jacobian $J$, show $\nabla L = J^\top\mathbf r$ and $\nabla^2L = J^\top J + \sum_kr_k\nabla^2r_k$. When is $J^\top J$ a good approximation?

### JH.11 🟣 Schwarz fails
For $f = xy(x^2 - y^2)/(x^2 + y^2)$, $f(\mathbf 0) = 0$, compute $\partial_xf(0, y)$ and $\partial_yf(x, 0)$, and deduce $\partial_y\partial_xf(\mathbf 0) = -1$, $\partial_x\partial_yf(\mathbf 0) = 1$.

### JH.12 🟣 Volume of a linear map
Prove that a linear map $A$ scales the volume of the unit cube by $|\det A|$, using the row reduction $A = E_1\cdots E_kR$ and the effect of each elementary matrix.

### JH.13 🔁 The spectral theorem
Why does the Hessian's eigen-decomposition give the principal curvatures, and why are they perpendicular? Relate $\max_{\lVert\mathbf u\rVert = 1}\mathbf u^\top H\mathbf u$ to the [Rayleigh quotient](/math/linalg/spectral-theorem/).

### JH.14 💻 HVPs by autodiff
In PyTorch or JAX, compute $H\mathbf v$ for a small MLP's loss using `torch.autograd.grad` twice (or `jax.jvp(jax.grad(f), ...)`), check against finite differences, and find $\lambda_{\max}$ by power iteration.

### JH.15 💻 A normalising flow in one dimension
Push $\mathcal N(0, 1)$ through $y = x + 0.5\tanh(2x)$. Compute $p_Y$ on a grid with Theorem 6 (invert numerically), and compare it with a histogram of $10^6$ samples.

---

## Solutions

<details><summary>JH.1</summary>

$\begin{pmatrix}2y & 2x\\ 2x & 6y\end{pmatrix}$; at $(1, 1)$, $\begin{pmatrix}2 & 2\\2 & 6\end{pmatrix}$ (eigenvalues $4 \pm 2\sqrt2$, both positive, though $(1, 1)$ is not a critical point).
</details>

<details><summary>JH.2</summary>

$f$: $\nabla f = (2x + 4y, 4x + 2y) = \mathbf 0$ only at the origin; $H = \begin{pmatrix}2 & 4\\4 & 2\end{pmatrix}$ has eigenvalues $6, -2$: a saddle. $g$: the faded example, a minimum at $(2, -1)$ with value $-3$.
</details>

<details><summary>JH.3</summary>

A square rotated by $45°$ with vertices $(0, 0), (1, 1), (2, 0), (1, -1)$: area $2$. $J = \begin{pmatrix}1 & 1\\1 & -1\end{pmatrix}$, $|\det J| = 2$. ✓
</details>

<details><summary>JH.4</summary>

$\mathbf x = A^{-1}(\mathbf y - \mathbf b)$ and $|\det J| = |\det A|$, so $p_Y = \frac{1}{2\pi|\det A|}\exp\big(-\tfrac12(\mathbf y - \mathbf b)^\top A^{-\top}A^{-1}(\mathbf y - \mathbf b)\big)$. With $\Sigma = AA^\top$, $A^{-\top}A^{-1} = \Sigma^{-1}$ and $|\det A| = \sqrt{\det\Sigma}$: the $\mathcal N(\mathbf b, \Sigma)$ density.
</details>

<details><summary>JH.5</summary>

$\mathbf v^\top H\mathbf v = \frac1n\sum_is_i(1 - s_i)(\mathbf x_i^\top\mathbf v)^2 \ge 0$, since $s_i \in (0, 1)$. It is zero only if $X\mathbf v = \mathbf 0$, impossible for $\mathbf v \ne \mathbf 0$ when $X$ has full column rank.
</details>

<details><summary>JH.6</summary>

If $\mathbf e$ is the one-hot vector of a class drawn with probabilities $\mathbf p$, then $\mathbb E\mathbf e = \mathbf p$ and $\mathbb E\mathbf e\mathbf e^\top = \operatorname{diag}(\mathbf p)$, so $\operatorname{Cov}(\mathbf e) = \operatorname{diag}(\mathbf p) - \mathbf p\mathbf p^\top$, a covariance and therefore $\succeq 0$. $(\operatorname{diag}(\mathbf p) - \mathbf p\mathbf p^\top)\mathbf 1 = \mathbf p - \mathbf p(\mathbf p^\top\mathbf 1) = \mathbf 0$.
</details>

<details><summary>JH.7</summary>

The $y$-error is multiplied by $1 - 10\eta$: $0$ at $\eta = 0.1$ (gone in one step, while $x$ shrinks by $0.9$ per step), $-0.9$ at $0.19$ (zigzag, slowly converging), $-1.1$ at $0.21$ (diverges: after 50 steps it is about $117$). The best fixed step is $2/(1 + 10) = 2/11 \approx 0.182$, rate $9/11 \approx 0.82$ for both coordinates.
</details>

<details><summary>JH.8</summary>

The linearised iteration multiplies the $y$-component by $1 - \eta(-1) = 1 + \eta > 1$. Starting at $\delta$, after $k$ steps it is $(1 + \eta)^k\delta$, which leaves any neighbourhood of the saddle.
</details>

<details><summary>JH.9</summary>

All three have $H(\mathbf 0) = \operatorname{diag}(2, 0)$. $x^2 + y^4$: strict minimum. $x^2$: a minimum, but not strict (the whole $y$-axis has $f = 0$). $x^2 - y^4$: a saddle, decreasing along the $y$-axis.
</details>

<details><summary>JH.10</summary>

$L = \tfrac12\sum r_k^2$, so $\nabla L = \sum_kr_k\nabla r_k = J^\top\mathbf r$, and differentiating again, $\nabla^2L = \sum_k\nabla r_k\nabla r_k^\top + \sum_kr_k\nabla^2r_k = J^\top J + \sum_kr_k\nabla^2r_k$. The approximation is good when the residuals are small near the solution or the $r_k$ are nearly linear.
</details>

<details><summary>JH.11</summary>

For $y \ne 0$: $\partial_xf(0, y) = \lim_{h\to0}\frac{f(h, y)}{h} = \lim\frac{y(h^2 - y^2)}{h^2 + y^2} = -y$, so $\partial_y\partial_xf(\mathbf 0) = -1$. Symmetrically $\partial_yf(x, 0) = x$, so $\partial_x\partial_yf(\mathbf 0) = 1$. The mixed partials exist but are not continuous at $\mathbf 0$.
</details>

<details><summary>JH.12</summary>

A row swap permutes coordinates (volume unchanged, $|\det| = 1$); scaling a coordinate by $c$ scales volume by $|c|$ ($|\det| = |c|$); a shear $x_i \mapsto x_i + cx_j$ preserves volume (Cavalieri, $\det = 1$). $R$ is the identity or has a zero row (volume and determinant $0$). Volume scales multiply under composition, as determinants do.
</details>

<details><summary>JH.13</summary>

The curvature along $\mathbf u$ is $\mathbf u^\top H\mathbf u$, a Rayleigh quotient. The spectral theorem writes $H = Q\Lambda Q^\top$ with orthonormal $Q$, so $\mathbf u^\top H\mathbf u = \sum\lambda_i(\mathbf q_i^\top\mathbf u)^2$, a weighted average of the eigenvalues: maximal along $\mathbf q_1$, minimal along $\mathbf q_n$. Perpendicularity is the orthogonality of eigenvectors of a symmetric matrix.
</details>

<details><summary>JH.14</summary>

In JAX: `hvp = lambda x, v: jax.jvp(jax.grad(f), (x,), (v,))[1]`. In PyTorch: `g = grad(f(x), x, create_graph=True)[0]; Hv = grad(g @ v, x)[0]`. Agreement with central differences of the gradient is about $10^{-7}$ in double precision.
</details>

<details><summary>JH.15</summary>

$y'(x) = 1 + \operatorname{sech}^2(2x) > 0$, so the map is invertible. $p_Y(y) = \varphi(x)/(1 + \operatorname{sech}^2 2x)$ with $x = f^{-1}(y)$ found by bisection or Newton. Near $y = 0$ the map stretches by $2$, so $p_Y(0) = \varphi(0)/2 \approx 0.199$, and the density has a dip in the middle.
</details>

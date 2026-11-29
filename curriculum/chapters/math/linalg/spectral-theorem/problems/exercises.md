# Exercises: The spectral theorem

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### ST.1 🟢 Decompose
Write $S = \begin{pmatrix} 3 & 4 \\ 4 & -3\end{pmatrix}$ as $Q\Lambda Q^\top$. What does $S$ do geometrically?

### ST.2 🟢 Which are positive definite?
(a) $\begin{pmatrix} 2 & 3 \\ 3 & 5 \end{pmatrix}$, (b) $\begin{pmatrix} 2 & 3 \\ 3 & 4\end{pmatrix}$, (c) $\begin{pmatrix} 1 & 1 & 1 \\ 1 & 1 & 1 \\ 1 & 1 & 1\end{pmatrix}$, (d) $\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix} + \varepsilon I$ for $\varepsilon > 0$.

### ST.3 🟢 The ellipse
Sketch $x^2 - xy + y^2 = 1$: give the directions and lengths of its semi-axes.

### ST.4 🟡 Projections
Show that if $P$ is symmetric with $P^2 = P$ then its eigenvalues are $0$ and $1$, and that $P = \sum_{i\le r}\mathbf q_i\mathbf q_i^\top$ for an orthonormal basis $\mathbf q_1, \dots, \mathbf q_r$ of $C(P)$.

### ST.5 🟡 For which $b$?
For which values of $b$ is $\begin{pmatrix} 1 & b & 0 \\ b & 1 & b \\ 0 & b & 1\end{pmatrix}$ positive definite? Use leading minors, then confirm with the eigenvalues $1$ and $1 \pm b\sqrt2$.

### ST.6 🟡 The matrix exponential
For $S = \begin{pmatrix} 0 & 1 \\ 1 & 0\end{pmatrix}$, compute $e^{tS}$ from the spectral decomposition. Check that $\frac{d}{dt}e^{tS} = Se^{tS}$ at $t = 0$.

### ST.7 🟡 Cholesky by hand
Find the Cholesky factor of $\begin{pmatrix} 4 & 2 & 2 \\ 2 & 5 & 3 \\ 2 & 3 & 6\end{pmatrix}$, and use it to show the matrix is positive definite.

### ST.8 🟡 Rayleigh bounds
For $K$ in example (c), use $\mathbf x = (1, 2, 1)$ and $\mathbf x = (1, -1, 1)$ to get bounds on $\lambda_{\min}$ and $\lambda_{\max}$. How close are they?

### ST.9 🔴 Antisymmetric matrices
$A^\top = -A$. Show that $\mathbf x^\top A\mathbf x = 0$ for real $\mathbf x$, that every eigenvalue is purely imaginary, and that $e^{A}$ is orthogonal.

### ST.10 🔴 Sum of the top $k$
Prove Ky Fan's principle: $\lambda_1 + \dots + \lambda_k = \max\{\operatorname{tr}(V^\top SV) : V \in \mathbb R^{n\times k},\ V^\top V = I\}$. (This is PCA's objective.)

### ST.11 🟣 Real eigenvalues, without complex numbers
Prove the existence of a real eigenvector of $S$ by maximising $\mathbf x^\top S\mathbf x$ on the unit sphere (compact, so the max is attained) and using a Lagrange multiplier. This gives a calculus proof of Theorem 1.

### ST.12 🟣 Cauchy interlacing
Using Courant–Fischer, prove that the eigenvalues $\mu_1 \ge \dots \ge \mu_{n-1}$ of the leading $(n-1)\times(n-1)$ block of $S$ satisfy $\lambda_k \ge \mu_k \ge \lambda_{k+1}$.

### ST.13 🟣 Square roots are unique
Prove that a positive semidefinite matrix has exactly one positive semidefinite square root.

### ST.14 🔁 The least-squares bowl *(callback to gradients and least squares)*
The loss $J(\mathbf w) = \lVert\mathbf y - X\mathbf w\rVert^2$ has Hessian $2X^\top X$. Show this is positive definite iff $X$ has independent columns, and explain what the bowl looks like along an eigenvector with eigenvalue $0$ when it doesn't.

### ST.15 💻 Random matrices
Generate $500\times500$ symmetric matrices $S = (G + G^\top)/\sqrt{2n}$ with Gaussian $G$ and plot a histogram of the eigenvalues. Compare with Wigner's semicircle $\frac{1}{2\pi}\sqrt{4 - x^2}$ on $[-2, 2]$.

## Solutions

<details><summary>ST.1</summary>

Trace $0$, det $-25$, so $\lambda = \pm 5$. $\lambda = 5$: $\mathbf q_1 = (2, 1)/\sqrt5$; $\lambda = -5$: $\mathbf q_2 = (1, -2)/\sqrt5$.
$S = 5(\mathbf q_1\mathbf q_1^\top - \mathbf q_2\mathbf q_2^\top)$: five times the reflection across the line through $(2, 1)$.
</details>

<details><summary>ST.2</summary>

(a) Yes: $2 > 0$, $\det = 1 > 0$. (b) No: $\det = -1$. (c) Only semidefinite: eigenvalues $3, 0, 0$; $\mathbf x = (1, -1, 0)$ gives $0$.
(d) Yes: $\begin{pmatrix}4&2\\2&1\end{pmatrix}$ has eigenvalues $5$ and $0$, so adding $\varepsilon I$ gives $5 + \varepsilon$ and $\varepsilon$, both positive. (This is ridge regression's trick.)
</details>

<details><summary>ST.3</summary>

$S = \begin{pmatrix} 1 & -1/2 \\ -1/2 & 1\end{pmatrix}$: $\lambda = 1/2$ along $(1, 1)$ and $\lambda = 3/2$ along $(1, -1)$.
Semi-axes $\sqrt2 \approx 1.414$ along $(1, 1)$ and $\sqrt{2/3} \approx 0.816$ along $(1, -1)$.
</details>

<details><summary>ST.4</summary>

If $P\mathbf v = \lambda\mathbf v$ then $\lambda\mathbf v = P\mathbf v = P^2\mathbf v = \lambda^2\mathbf v$, so $\lambda \in \{0, 1\}$. By the spectral theorem $P = \sum_i\lambda_i\mathbf q_i\mathbf q_i^\top$, which keeps only the $\lambda_i = 1$ terms, and those $\mathbf q_i$ span $C(P)$.
</details>

<details><summary>ST.5</summary>

Minors: $1$, $1 - b^2$, and $\det = 1 - 2b^2$. All positive iff $b^2 < 1/2$, i.e. $|b| < 1/\sqrt2$. Eigenvalues: the smallest is $1 - |b|\sqrt2$, positive iff $|b| < 1/\sqrt2$ ✓.
</details>

<details><summary>ST.6</summary>

$\lambda = 1$ along $(1, 1)/\sqrt2$, $\lambda = -1$ along $(1, -1)/\sqrt2$. $e^{tS} = \frac{e^t}{2}\begin{pmatrix}1&1\\1&1\end{pmatrix} + \frac{e^{-t}}2\begin{pmatrix}1&-1\\-1&1\end{pmatrix} = \begin{pmatrix}\cosh t & \sinh t \\ \sinh t & \cosh t\end{pmatrix}$.
Derivative at $0$: $\begin{pmatrix} 0 & 1 \\ 1 & 0\end{pmatrix} = S$ ✓.
</details>

<details><summary>ST.7</summary>

$l_{11} = 2$, $l_{21} = 1$, $l_{31} = 1$; $l_{22} = \sqrt{5 - 1} = 2$, $l_{32} = (3 - 1)/2 = 1$; $l_{33} = \sqrt{6 - 1 - 1} = 2$.
So $L = \begin{pmatrix} 2 & 0 & 0 \\ 1 & 2 & 0 \\ 1 & 1 & 2\end{pmatrix}$, positive diagonal, hence positive definite (Theorem 5).
</details>

<details><summary>ST.8</summary>

$(1, 2, 1)$: $K\mathbf x = (0, 2, 0)$, $\mathbf x^\top K\mathbf x = 4$, $\mathbf x^\top\mathbf x = 6$: $\lambda_{\min} \le 0.667$ (true value $0.586$).
$(1, -1, 1)$: $K\mathbf x = (3, -4, 3)$, quotient $10/3 \approx 3.333$, so $\lambda_{\max} \ge 3.333$ (true $3.414$). Both within about $0.08$, from guesses that only roughly match the sine shapes.
</details>

<details><summary>ST.9</summary>

$\mathbf x^\top A\mathbf x$ is a scalar, so it equals its transpose $\mathbf x^\top A^\top\mathbf x = -\mathbf x^\top A\mathbf x$, hence it's $0$. For complex $\mathbf z$ with $A\mathbf z = \lambda\mathbf z$, as in Theorem 1: $\overline{\mathbf z^*A\mathbf z} = \mathbf z^\top A\bar{\mathbf z} = (\mathbf z^\top A\bar{\mathbf z})^\top = \mathbf z^*A^\top\mathbf z = -\mathbf z^*A\mathbf z$. So $\mathbf z^*A\mathbf z = \lambda\lVert\mathbf z\rVert^2$ is purely imaginary, and so is $\lambda$.
$(e^A)^\top e^A = e^{A^\top}e^A = e^{-A}e^{A} = I$, since $A$ and $-A$ commute.
</details>

<details><summary>ST.10</summary>

Write $V^\top SV = \sum_i\lambda_i(V^\top\mathbf q_i)(V^\top\mathbf q_i)^\top$, so $\operatorname{tr}(V^\top SV) = \sum_i\lambda_iw_i$ with $w_i = \lVert V^\top\mathbf q_i\rVert^2$.
Each $w_i \in [0, 1]$ (it's the squared length of the projection of $\mathbf q_i$ onto $C(V)$), and $\sum_iw_i = \lVert V\rVert_F^2 = k$. Maximising $\sum\lambda_iw_i$ under these constraints puts weight 1 on the top $k$ eigenvalues; $V = (\mathbf q_1, \dots, \mathbf q_k)$ attains it.
</details>

<details><summary>ST.11</summary>

$f(\mathbf x) = \mathbf x^\top S\mathbf x$ is continuous on the compact sphere $\lVert\mathbf x\rVert = 1$, so it has a maximiser $\mathbf x^*$. The constraint $g = \mathbf x^\top\mathbf x - 1$ has $\nabla g = 2\mathbf x \ne \mathbf 0$, so Lagrange gives $\nabla f = 2S\mathbf x^* = \mu\cdot2\mathbf x^*$: $\mathbf x^*$ is a real eigenvector with eigenvalue $\mu = f(\mathbf x^*)$.
</details>

<details><summary>ST.12</summary>

Let $T$ be the leading block. Subspaces of $\mathbb R^{n-1}$ embed in $\mathbb R^n$ (pad with a zero), and there $R_T = R_S$. So $\mu_k = \max_{\dim V = k, V\subseteq\mathbb R^{n-1}}\min R_S \le \max_{\dim V = k}\min R_S = \lambda_k$.
For the other side use the min–max form: $\mu_k = \min_{\dim W = n - k, W \subseteq\mathbb R^{n-1}}\max R_S \ge \min_{\dim W = n-k}\max R_S = \lambda_{k+1}$.
</details>

<details><summary>ST.13</summary>

See Theorem 4's proof: a PSD $R$ with $R^2 = S$ commutes with $S$, so it maps each eigenspace $E_\lambda$ of $S$ into itself. Restricted there it is symmetric PSD with square $\lambda I$, so its eigenvalues are $\sqrt\lambda$ (the nonnegative roots) and it equals $\sqrt\lambda I$ on $E_\lambda$. That determines $R$.
</details>

<details><summary>ST.14</summary>

$\mathbf v^\top X^\top X\mathbf v = \lVert X\mathbf v\rVert^2$, which is positive for all $\mathbf v \ne \mathbf 0$ iff $N(X) = \{\mathbf 0\}$, i.e. independent columns. If $X\mathbf v = \mathbf 0$, the loss is constant along $\mathbf v$: the bowl is a trough with a flat floor, and every point of $\mathbf w^* + N(X)$ is a minimiser, as in <a href="/math/linalg/least-squares-projection/">least squares</a>, Theorem 4.
</details>

<details><summary>ST.15</summary>

```python
import numpy as np
n = 500; G = np.random.default_rng(0).standard_normal((n, n))
ev = np.linalg.eigvalsh((G + G.T) / np.sqrt(2 * n))
# histogram ev with density=True and overlay np.sqrt(4 - x**2) / (2 * np.pi)
```

The fit is excellent already at $n = 500$, and the extreme eigenvalues sit within about $n^{-2/3}$ of $\pm2$. This is the starting point of random matrix theory, which describes the spectra of neural network weight and Hessian matrices at initialisation.
</details>

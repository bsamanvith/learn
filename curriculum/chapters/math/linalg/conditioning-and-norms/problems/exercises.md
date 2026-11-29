# Exercises: Norms and conditioning

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CN.1 🟢 Unit balls
Sketch the unit balls of the 1-, 2- and ∞-norms in $\mathbb R^2$. Which vectors have $\lVert\mathbf x\rVert_1 = \lVert\mathbf x\rVert_\infty$?

### CN.2 🟢 Norms of a matrix
For $A = \begin{pmatrix} 2 & -1 \\ 0 & 3\end{pmatrix}$, compute $\lVert A\rVert_1$, $\lVert A\rVert_\infty$, $\lVert A\rVert_F$, and $\lVert A\rVert_2$.

### CN.3 🟢 Condition numbers by inspection
Give $\kappa_2$ of: (a) $\operatorname{diag}(5, 0.5, 2)$; (b) a rotation by $30°$; (c) $\begin{pmatrix} 1 & 0 \\ 0 & -10^{-3}\end{pmatrix}$; (d) $7I_n$.

### CN.4 🟡 How sensitive?
$\kappa(A) = 500$ and $\mathbf b$ is known to relative accuracy $10^{-4}$. Bound the relative error of $\mathbf x$. Give a $2\times2$ diagonal example where the bound is attained.

### CN.5 🟡 Determinant is not conditioning
Show that $\begin{pmatrix} 1 & t \\ 0 & 1\end{pmatrix}$ has determinant 1 for all $t$ but $\kappa_2 \to \infty$ as $t \to \infty$. Estimate $\kappa_2$ for $t = 1000$.

### CN.6 🟡 Step sizes
A quadratic has Hessian eigenvalues $0.5, 2, 8$. Find the range of convergent step sizes, the best step, the rate, and the number of steps to reduce the error by $10^{-6}$.

### CN.7 🟡 Scaling a feature
Least squares with two independent features, one in metres (variance $10^{-4}$) and one in grams (variance $10^{4}$). Estimate $\kappa(X^\top X)$, and what standardising does to it.

### CN.8 🟡 Ridge caps κ
Show $\kappa_2(X^\top X + \lambda I) = (\sigma_1^2 + \lambda)/(\sigma_n^2 + \lambda)$, and that it is at most $1 + \sigma_1^2/\lambda$.

### CN.9 🔴 Cheap bound on the 2-norm
Prove $\lVert A\rVert_2^2 \le \lVert A\rVert_1\lVert A\rVert_\infty$. (Hint: $\lVert A\rVert_2^2 = \rho(A^\top A) \le \lVert A^\top A\rVert_1$.)

### CN.10 🔴 Neumann series
Prove that if $\lVert E\rVert < 1$ in an operator norm, then $I - E$ is invertible with $(I - E)^{-1} = \sum_{k\ge0}E^k$ and $\lVert(I - E)^{-1}\rVert \le 1/(1 - \lVert E\rVert)$. Use it to prove Theorem 6's first half in any operator norm.

### CN.11 🟣 Norm axioms
Prove that the operator norm satisfies the triangle inequality and $\lVert AB\rVert \le \lVert A\rVert\,\lVert B\rVert$, and that $\lVert I\rVert = 1$ for every operator norm.

### CN.12 🟣 The 1-norm formula
Prove $\lVert A\rVert_1 = \max_j\sum_i|a_{ij}|$ in full, including the vector that attains it.

### CN.13 🟣 Gradient descent can't do better on this function
For $f = \frac12(\lambda_{\min}w_1^2 + \lambda_{\max}w_2^2)$, show that for every fixed step $\eta$ there is a starting point where the error ratio is exactly $\rho(\eta)$ every step, so Theorem 8's rate is tight.

### CN.14 🔁 QR versus normal equations *(callback to C05)*
For the degree-7 polynomial design of the simulation, $\kappa(X) \approx 1.1\times10^5$. Predict how many digits of the least-squares weights the normal equations and QR each give, and check numerically.

### CN.15 💻 Watch the zigzag
Implement gradient descent on $f(\mathbf w) = \frac12\mathbf w^\top H\mathbf w$ with $H = Q\operatorname{diag}(1, \kappa)Q^\top$ for a rotation $Q$. Plot the path for $\kappa = 2, 20, 200$ at the best step. Then add diagonal preconditioning $P = \operatorname{diag}(H)$ and explain why it helps much less when $Q$ is a $45°$ rotation.

## Solutions

<details><summary>CN.1</summary>

A diamond with corners at $\pm\mathbf e_i$, the unit disc, and the square $[-1, 1]^2$. $\lVert\mathbf x\rVert_1 = \lVert\mathbf x\rVert_\infty$ exactly when at most one coordinate is nonzero: the corners of the diamond touch the square only on the axes.
</details>

<details><summary>CN.2</summary>

Column sums $2, 4$: $\lVert A\rVert_1 = 4$. Row sums $3, 3$: $\lVert A\rVert_\infty = 3$. $\lVert A\rVert_F = \sqrt{4 + 1 + 9} = \sqrt{14} \approx 3.742$.
$A^\top A = \begin{pmatrix} 4 & -2 \\ -2 & 10\end{pmatrix}$, eigenvalues $7 \pm \sqrt{13}$, so $\lVert A\rVert_2 = \sqrt{7 + \sqrt{13}} \approx 3.257$. Check: $\lVert A\rVert_2^2 \approx 10.6 \le \lVert A\rVert_1\lVert A\rVert_\infty = 12$.
</details>

<details><summary>CN.3</summary>

(a) $5/0.5 = 10$. (b) $1$. (c) $1/10^{-3} = 1000$ (singular values are $1$ and $10^{-3}$). (d) $1$.
</details>

<details><summary>CN.4</summary>

$\le 500\times10^{-4} = 5\%$. Example: $A = \operatorname{diag}(500, 1)$, $\mathbf b = (500, 0)$ so $\mathbf x = (1, 0)$; $\delta\mathbf b = (0, 0.05)$, relative size $10^{-4}$; $\delta\mathbf x = (0, 0.05)$, relative size $0.05$.
</details>

<details><summary>CN.5</summary>

$A^\top A = \begin{pmatrix} 1 & t \\ t & 1 + t^2\end{pmatrix}$ with $\sigma_1^2\sigma_2^2 = 1$ and $\sigma_1^2 + \sigma_2^2 = 2 + t^2$. For large $t$, $\sigma_1 \approx t$ and $\sigma_2 \approx 1/t$, so $\kappa \approx t^2$: about $10^6$ at $t = 1000$ (more precisely $1000.001^2 \approx 1.000002\times10^6$).
</details>

<details><summary>CN.6</summary>

$0 < \eta < 2/8 = 0.25$. Best $\eta = 2/(0.5 + 8) = 0.2353$, $\kappa = 16$, rate $15/17 \approx 0.882$. Steps: $\ln10^{-6}/\ln(15/17) \approx 110.5$, so $111$. (The middle eigenvalue doesn't matter for the worst-case rate.)
</details>

<details><summary>CN.7</summary>

With centred, independent features, $X^\top X \approx n\operatorname{diag}(10^{-4}, 10^4)$, so $\kappa \approx 10^8$, and gradient descent would need on the order of $10^8$ steps. Standardised, $X^\top X \approx nI$ and $\kappa \approx 1$.
</details>

<details><summary>CN.8</summary>

$X^\top X + \lambda I = V(\Sigma^2 + \lambda I)V^\top$ has eigenvalues $\sigma_i^2 + \lambda$, so $\kappa = (\sigma_1^2 + \lambda)/(\sigma_n^2 + \lambda) \le (\sigma_1^2 + \lambda)/\lambda = 1 + \sigma_1^2/\lambda$, finite even when $\sigma_n = 0$.
</details>

<details><summary>CN.9</summary>

$\lVert A\rVert_2^2 = \lambda_{\max}(A^\top A) = \rho(A^\top A) \le \lVert A^\top A\rVert_1 \le \lVert A^\top\rVert_1\lVert A\rVert_1 = \lVert A\rVert_\infty\lVert A\rVert_1$, using Theorem 3, submultiplicativity, and that the 1-norm of $A^\top$ is the ∞-norm of $A$.
</details>

<details><summary>CN.10</summary>

$\lVert E^k\rVert \le \lVert E\rVert^k$, so the series converges absolutely, and $(I - E)\sum_{k\le N}E^k = I - E^{N+1} \to I$. The norm bound is the geometric series. For Theorem 6: $A + \delta A = A(I + A^{-1}\delta A)$, and if $\lVert\delta A\rVert < 1/\lVert A^{-1}\rVert$ then $\lVert A^{-1}\delta A\rVert < 1$, so it is invertible.
</details>

<details><summary>CN.11</summary>

$\lVert(A + B)\mathbf x\rVert \le \lVert A\mathbf x\rVert + \lVert B\mathbf x\rVert \le (\lVert A\rVert + \lVert B\rVert)\lVert\mathbf x\rVert$; take the max over unit $\mathbf x$. $\lVert AB\mathbf x\rVert \le \lVert A\rVert\lVert B\mathbf x\rVert \le \lVert A\rVert\lVert B\rVert\lVert\mathbf x\rVert$. $\lVert I\mathbf x\rVert/\lVert\mathbf x\rVert = 1$ for every $\mathbf x$.
</details>

<details><summary>CN.12</summary>

$\lVert A\mathbf x\rVert_1 = \sum_i|\sum_ja_{ij}x_j| \le \sum_j|x_j|\sum_i|a_{ij}| \le \big(\max_j\sum_i|a_{ij}|\big)\sum_j|x_j|$. If column $j^*$ has the largest sum, $\mathbf x = \mathbf e_{j^*}$ gives $\lVert A\mathbf e_{j^*}\rVert_1 = \sum_i|a_{ij^*}|$ with $\lVert\mathbf e_{j^*}\rVert_1 = 1$: equality.
</details>

<details><summary>CN.13</summary>

The coordinates evolve independently: $e_{1,k+1} = (1 - \eta\lambda_{\min})e_{1,k}$, $e_{2,k+1} = (1 - \eta\lambda_{\max})e_{2,k}$. Start on the axis whose factor has the larger absolute value, $\rho(\eta)$; then $\lVert\mathbf e_k\rVert = \rho(\eta)^k\lVert\mathbf e_0\rVert$ exactly.
</details>

<details><summary>CN.14</summary>

Normal equations: $\kappa(X^\top X) \approx 1.2\times10^{10}$, so roughly $16 - 10 = 6$ digits. QR: about $16 - 5 = 11$ digits (the least-squares sensitivity also has a $\kappa^2\lVert\mathbf r\rVert$ term when the residual is large; with a small residual QR achieves about $\kappa\,\varepsilon$). The C05 exercise C05.14 runs the experiment.
</details>

<details><summary>CN.15</summary>

```python
import numpy as np
def gd(H, w, eta, n=60):
    path = [w]
    for _ in range(n): w = w - eta * H @ w; path.append(w)
    return np.array(path)
th = np.pi / 4; Q = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]])
for k in (2, 20, 200):
    H = Q @ np.diag([1, k]) @ Q.T; p = gd(H, np.array([2.0, 1.0]), 2 / (1 + k))
```

At $45°$ the diagonal of $H$ is $\frac{1 + \kappa}2(1, 1)$: both entries equal, so $P = \operatorname{diag}(H)$ is a multiple of $I$ and changes nothing. Diagonal preconditioning only helps when the badly scaled directions are (close to) the coordinate axes. Adam has the same blind spot, which is one motivation for full-matrix methods such as Shampoo.
</details>

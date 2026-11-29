# Exercises: Matrix calculus

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MC.1 🟢 A quadratic
Find $\nabla_\mathbf w$ of $\tfrac12\mathbf w^\top A\mathbf w - \mathbf b^\top\mathbf w$ for symmetric $A$, and its minimiser when $A$ is positive definite.

### MC.2 🟢 Traces
Find $\nabla_X$ of $\operatorname{tr}(AX)$, $\operatorname{tr}(X^\top A)$ and $\operatorname{tr}(X^2)$.

### MC.3 🟢 Shapes
$X$ is $32\times100$, $W$ is $10\times100$, $Z = XW^\top$, and $G = \nabla_ZL$ is given. State the shapes of $G$, $\nabla_WL$ and $\nabla_XL$, and the formula for each.

### MC.4 🟡 Frobenius
Find $\nabla_X\lVert AXB - C\rVert_F^2$.

### MC.5 🟡 Logistic regression
Show that the gradient of $\ell(\mathbf w) = -y\log\sigma(\mathbf w^\top\mathbf x) - (1 - y)\log(1 - \sigma(\mathbf w^\top\mathbf x))$ is $(\sigma(\mathbf w^\top\mathbf x) - y)\mathbf x$, and that its Hessian is $\sigma(1 - \sigma)\mathbf x\mathbf x^\top$.

### MC.6 🟡 The inverse
Derive $d(X^{-1})$ and check it on a $1\times1$ matrix. Then find $\nabla_X\,\mathbf a^\top X^{-1}\mathbf b$.

### MC.7 🟡 Ridge
Find the gradient and Hessian of $\lVert X\mathbf w - \mathbf y\rVert^2 + \lambda\lVert\mathbf w\rVert^2$, and the minimiser.

### MC.8 🟡 Layer norm (no scale)
For $\mathbf y = (\mathbf x - \mu\mathbf 1)/s$ with $\mu = \frac1n\mathbf 1^\top\mathbf x$ and $s^2 = \frac1n\lVert\mathbf x - \mu\mathbf 1\rVert^2$, show that the VJP is $\bar{\mathbf x} = \frac1s\big(\bar{\mathbf y} - \overline{\bar y}\,\mathbf 1 - \frac1n(\bar{\mathbf y}^\top\mathbf y)\,\mathbf y\big)$, where $\overline{\bar y}$ is the mean of $\bar{\mathbf y}$.

### MC.9 🟡 Gaussian mean and covariance
For data $\mathbf x_i$ and the model $\mathcal N(\boldsymbol\mu, \Sigma)$, find $\nabla_{\boldsymbol\mu}$ of the negative log-likelihood and the MLE of $\boldsymbol\mu$. Then redo §4(f) with the mean.

### MC.10 🔴 Forward and reverse costs
A network maps $\mathbb R^{1000} \to \mathbb R^{1000} \to \mathbb R^{1000} \to \mathbb R$ with dense layers. Roughly how many multiplications does reverse mode need for the gradient with respect to the input, and forward mode?

### MC.11 🔴 Eigenvalue sensitivity
For symmetric $A$ with simple eigenvalue $\lambda$ and unit eigenvector $\mathbf q$, show $d\lambda = \mathbf q^\top dA\,\mathbf q$. Check on $A = \begin{pmatrix}2 & 1\\1 & 3\end{pmatrix}$ with $dA = t\begin{pmatrix}0 & 1\\1 & 0\end{pmatrix}$.

### MC.12 🟣 Jacobi's formula
Prove $\det(I + E) = 1 + \operatorname{tr}E + O(\lVert E\rVert^2)$, and deduce $d\det X = \det X\operatorname{tr}(X^{-1}dX)$ and $d\det X = \operatorname{tr}(\operatorname{adj}(X)\,dX)$.

### MC.13 🟣 Convexity of $-\log\det$
Show that $t \mapsto -\log\det(\Sigma + tH)$ is convex for $\Sigma \succ 0$ and symmetric $H$, by computing its second derivative.

### MC.14 🔁 The normal equations
Use MC.7's gradient with $\lambda = 0$ to rederive the normal equations of [least squares](/math/linalg/least-squares-projection/), and explain the Hessian $2X^\top X$ in terms of projection.

### MC.15 💻 Your own gradcheck
Write `gradcheck(f, grad, X)` that compares a gradient with central differences on random inputs and reports the maximum relative error. Use it on MC.4 and MC.8, then plant a bug (a missing transpose) and confirm it is caught.

---

## Solutions

<details><summary>MC.1</summary>

$A\mathbf w - \mathbf b$; minimiser $\mathbf w^* = A^{-1}\mathbf b$ (the Hessian $A$ is positive definite).
</details>

<details><summary>MC.2</summary>

$A^\top$; $A$ (since $\operatorname{tr}(X^\top A) = \operatorname{tr}(A^\top X)$); $d\operatorname{tr}(X^2) = 2\operatorname{tr}(X\,dX)$, so $2X^\top$.
</details>

<details><summary>MC.3</summary>

$G$ is $32\times10$. $\nabla_WL = G^\top X$, $10\times100$. $\nabla_XL = GW$, $32\times100$.
</details>

<details><summary>MC.4</summary>

With $R = AXB - C$: $d\operatorname{tr}(R^\top R) = 2\operatorname{tr}(R^\top A\,dX\,B) = 2\operatorname{tr}(BR^\top A\,dX)$, so the gradient is $2A^\top RB^\top$.
</details>

<details><summary>MC.5</summary>

With $s = \sigma(z)$, $z = \mathbf w^\top\mathbf x$, $\sigma' = s(1 - s)$: $d\ell/dz = -y(1 - s) + (1 - y)s = s - y$, and $dz = \mathbf x^\top d\mathbf w$, so $\nabla\ell = (s - y)\mathbf x$. Differentiating again, $d(s - y) = s(1 - s)\mathbf x^\top d\mathbf w$, so the Hessian is $s(1 - s)\mathbf x\mathbf x^\top \succeq 0$: the loss is convex.
</details>

<details><summary>MC.6</summary>

From $XX^{-1} = I$: $dX\,X^{-1} + X\,d(X^{-1}) = 0$, so $d(X^{-1}) = -X^{-1}dX\,X^{-1}$. For $x \in \mathbb R$: $d(1/x) = -dx/x^2$. ✓ Then $d(\mathbf a^\top X^{-1}\mathbf b) = -\mathbf a^\top X^{-1}dX\,X^{-1}\mathbf b = -\operatorname{tr}(X^{-1}\mathbf b\mathbf a^\top X^{-1}dX)$, so the gradient is $-X^{-\top}\mathbf a\mathbf b^\top X^{-\top}$.
</details>

<details><summary>MC.7</summary>

Gradient $2X^\top(X\mathbf w - \mathbf y) + 2\lambda\mathbf w$, Hessian $2(X^\top X + \lambda I) \succ 0$ for $\lambda > 0$, minimiser $(X^\top X + \lambda I)^{-1}X^\top\mathbf y$.
</details>

<details><summary>MC.8</summary>

Let $\mathbf c = \mathbf x - \mu\mathbf 1$, so $d\mathbf c = (I - \frac1n\mathbf 1\mathbf 1^\top)d\mathbf x$ and $ds = \frac1{ns}\mathbf c^\top d\mathbf c = \frac1n\mathbf y^\top d\mathbf c$. Then $d\mathbf y = \frac1sd\mathbf c - \frac{\mathbf c}{s^2}ds = \frac1s\big(d\mathbf c - \frac1n\mathbf y\mathbf y^\top d\mathbf c\big)$. So $\bar{\mathbf y}^\top d\mathbf y = \frac1s\big(\bar{\mathbf y} - \frac1n(\mathbf y^\top\bar{\mathbf y})\mathbf y\big)^\top d\mathbf c$, and pulling back through the centring subtracts the mean: $\bar{\mathbf x} = \frac1s\big(\bar{\mathbf y} - \overline{\bar y}\mathbf 1 - \frac1n(\bar{\mathbf y}^\top\mathbf y)\mathbf y\big)$ (the last term already has mean zero because $\mathbf y$ does).
</details>

<details><summary>MC.9</summary>

$L = \frac n2\log\det\Sigma + \frac12\sum_i(\mathbf x_i - \boldsymbol\mu)^\top\Sigma^{-1}(\mathbf x_i - \boldsymbol\mu)$. $\nabla_{\boldsymbol\mu}L = -\Sigma^{-1}\sum_i(\mathbf x_i - \boldsymbol\mu)$, zero at $\hat{\boldsymbol\mu} = \bar{\mathbf x}$. With the mean, §4(f) holds with $K = \sum_i(\mathbf x_i - \bar{\mathbf x})(\mathbf x_i - \bar{\mathbf x})^\top$, giving $\hat\Sigma = K/n$.
</details>

<details><summary>MC.10</summary>

Reverse mode: one VJP per layer. The last layer's costs $10^3$ and the two $1000\times1000$ layers $10^6$ each: about $2\times10^6$, the same as a forward pass. Forward mode: one pass per input direction, $1000$ passes of about $2\times10^6$: about $2\times10^9$. Reverse mode wins by a factor of the input dimension.
</details>

<details><summary>MC.11</summary>

Differentiate $A\mathbf q = \lambda\mathbf q$: $dA\,\mathbf q + A\,d\mathbf q = d\lambda\,\mathbf q + \lambda\,d\mathbf q$. Multiply by $\mathbf q^\top$ on the left: $\mathbf q^\top A = \lambda\mathbf q^\top$ cancels the $d\mathbf q$ terms, and $\mathbf q^\top\mathbf q = 1$ leaves $d\lambda = \mathbf q^\top dA\,\mathbf q$. For the example, the eigenvalues are $(5 \mp \sqrt5)/2$ with unit eigenvectors $\mathbf q \propto (1, -0.618)$ and $(0.618, 1)$, so $\mathbf q^\top\begin{pmatrix}0&1\\1&0\end{pmatrix}\mathbf q = 2q_1q_2 = \mp2/\sqrt5 = \mp0.8944$, matching finite differences.
</details>

<details><summary>MC.12</summary>

In the permutation expansion only the identity contributes terms of order $\le 1$ in $E$, namely $1 + \sum E_{ii}$ (§7, Theorem 3). Then $\det(X + dX) = \det X\det(I + X^{-1}dX)$. Since $\det X\cdot X^{-1} = \operatorname{adj}X$, $d\det X = \operatorname{tr}(\operatorname{adj}(X)\,dX)$, which also holds for singular $X$ by continuity.
</details>

<details><summary>MC.13</summary>

With $\Sigma_t = \Sigma + tH$: $\frac{d}{dt}(-\log\det\Sigma_t) = -\operatorname{tr}(\Sigma_t^{-1}H)$ and $\frac{d^2}{dt^2} = \operatorname{tr}(\Sigma_t^{-1}H\Sigma_t^{-1}H) = \lVert\Sigma_t^{-1/2}H\Sigma_t^{-1/2}\rVert_F^2 \ge 0$.
</details>

<details><summary>MC.14</summary>

$2X^\top(X\mathbf w - \mathbf y) = 0$ is $X^\top X\mathbf w = X^\top\mathbf y$: the residual is orthogonal to the columns of $X$. The Hessian $2X^\top X$ is positive semidefinite, and definite exactly when the columns are independent, which is when the projection's coefficients are unique.
</details>

<details><summary>MC.15</summary>

See `gradcheck` in the sim. A correct gradient gives about $10^{-10}$; replacing $2A^\top RB^\top$ by $2ARB^\top$ (for non-symmetric $A$) gives errors of order $1$.
</details>

# Exercises — Implicit bias of gradient descent

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 One equation
Gradient descent from $w_0 = (2, 0)$ minimises $\frac12(w_1 + w_2 - 1)^2$. Where does it converge? Where would it converge from $(0, 0)$?

### 2 🟢 Stability threshold
A minimum has Hessian eigenvalues $\{0.5, 4, 25\}$. For which step sizes can gradient descent converge to it?

### 3 🟢 Row space
Show that SGD with momentum on least squares also keeps $w_t - w_0$ in the row space of $X$.

### 4 🟡 Early stopping is like ridge
For least squares from $w_0 = 0$, write $w_t$ in the SVD basis of $X$. Compare the filter factor $1 - (1 - \eta\sigma^2)^t$ with ridge's $\sigma^2/(\sigma^2 + \lambda)$, and show they agree to first order when $\eta\sigma^2 t$ is small and when it is large.

### 5 🟡 Minimum norm in a reparameterisation
Fit $y = 1$ with the model $f = a\,w_1 + w_2$ for a fixed scale $a > 0$ and a single input of value 1. Gradient descent from zero on $(w_1, w_2)$ gives which function weights? Show the answer depends on $a$ although the function class doesn't.

### 6 🟡 Logistic norm growth
For one point with $yx = 1$ in one dimension, gradient flow on $\log(1 + e^{-w})$ is $\dot w = 1/(1 + e^w)$. Show $w(t) = \log t + o(\log t)$, so the norm grows logarithmically.

### 7 🟡 Support vectors only
Four points in the plane: $(1, 0.2)$ and $(2, 1)$ labelled $+1$, $(-1, 0.2)$ and $(-2, -1)$ labelled $-1$. Find the hard-margin direction through the origin and the support vectors. Which points' gradients vanish fastest under logistic regression?

### 8 🟣 Closest interpolant
Prove that $\arg\min\{\|w - w_0\| : Xw = y\} = X^+y + (I - X^+X)w_0$ when $X$ has full row rank.

### 9 🟣 The diagonal network potential
Verify that $\phi_\alpha'(z) = \operatorname{arcsinh}(z/2\alpha^2)$ for $\phi_\alpha(z) = z\operatorname{arcsinh}\frac{z}{2\alpha^2} - \sqrt{z^2 + 4\alpha^4} + 2\alpha^2$, and derive its small-$z$ and large-$z$ behaviour.

### 10 🟣 KKT from matching
Complete the argument in the rigour section: show that if $\hat w = \sum_{i \in S}\alpha_iy_ix_i$ with $\alpha_i > 0$ and $y_i\hat w^\top x_i = 1$ on $S$ and $\ge 1$ elsewhere, then $\hat w$ minimises $\|w\|$ over the feasible set.

### 11 🔴 Polynomial tails
Repeat the heuristic of the rigour section for a loss with $-\ell'(u) \sim u^{-k-1}$ for large $u$. Why do non-support vectors no longer drop out? What happens to the limit direction?

### 12 🔴 Implicit bias of mirror descent
Mirror descent with potential $\psi$ updates $\nabla\psi(w_{t+1}) = \nabla\psi(w_t) - \eta\nabla L(w_t)$. Show that on underdetermined least squares, if it converges to an interpolant, the limit minimises the Bregman divergence $D_\psi(w, w_0)$ among interpolants. Relate this to the diagonal network.

### 13 🔁 Margin bound
Use the [margin bound](/ml/theory/rademacher/) $R(h) \le \hat R_\gamma(h) + O\bigl(\frac{BR_x}{\gamma\sqrt n}\bigr)$ to explain why converging to the max-margin direction helps generalisation, and why the slow $1/\log t$ convergence weakens that guarantee at finite $t$.

### 14 💻 Adam's bias
Run Adam (no weight decay) on the code's least-squares problem from zero. Does it reach $X^+y$? Compare the norms, and try sign gradient descent too.

---

## Solutions

<details><summary>1</summary>

The gradient is a multiple of $(1, 1)$, so GD moves along $(1, 1)$ from $(2, 0)$ to the line $w_1 + w_2 = 1$: the point $(2, 0) - \frac12(1, 1) = (1.5, -0.5)$. From $(0, 0)$ it reaches $(0.5, 0.5)$, the minimum-norm point.
</details>

<details><summary>2</summary>

Need $\eta\lambda < 2$ for every eigenvalue, so $\eta < 2/25 = 0.08$.
</details>

<details><summary>3</summary>

Momentum $m_{t+1} = \beta m_t + X_B^\top(X_Bw_t - y_B)$, $w_{t+1} = w_t - \eta m_{t+1}$. Each minibatch gradient $X_B^\top(\cdot)$ is in the row space of $X$, so by induction $m_t$ is, and so is $w_t - w_0$.
</details>

<details><summary>4</summary>

With $X = \sum\sigma_iu_iv_i^\top$, $w_t = \sum_i\bigl(1 - (1 - \eta\sigma_i^2)^t\bigr)\frac{u_i^\top y}{\sigma_i}v_i$, and ridge gives $\sum_i\frac{\sigma_i^2}{\sigma_i^2 + \lambda}\frac{u_i^\top y}{\sigma_i}v_i$. When $\eta\sigma^2t \ll 1$, the GD factor is $\approx\eta\sigma^2t$ and the ridge factor $\approx\sigma^2/\lambda$: equal if $\lambda = 1/(\eta t)$. When $\eta\sigma^2t \gg 1$ both are $\approx 1$.
</details>

<details><summary>5</summary>

The gradient of $\frac12(aw_1 + w_2 - 1)^2$ is a multiple of $(a, 1)$, so from zero GD reaches the minimum-norm point $(w_1, w_2) = \frac{(a, 1)}{a^2 + 1}$. The function is $f = aw_1 + w_2 = 1$ either way, but the split between the two "features" depends on $a$: the larger the scale, the more weight goes to $w_1$. Rescaling a feature changes the implicit bias.
</details>

<details><summary>6</summary>

For large $w$, $\dot w \approx e^{-w}$, so $\frac{d}{dt}e^w \approx 1$ and $e^w \approx t + c$, giving $w \approx \log t$. The correction is lower order.
</details>

<details><summary>7</summary>

Multiply each point by its label: $y_ix_i = (1, 0.2), (2, 1), (1, -0.2), (2, 1)$. For a unit direction $u = (\cos\theta, \sin\theta)$ the two smallest margins are $\cos\theta \pm 0.2\sin\theta$, whose minimum $\cos\theta - 0.2|\sin\theta|$ is largest at $\theta = 0$. So the hard-margin direction is $u = (1, 0)$ with margin 1, and the support vectors are $(1, 0.2)$ and $(-1, 0.2)$. The points $(2, 1)$ and $(-2, -1)$ have margin 2, so under logistic regression their gradient weights decay like $t^{-2}$ instead of $t^{-1}$: they drop out first.
</details>

<details><summary>8</summary>

Minimise $\frac12\|w - w_0\|^2$ subject to $Xw = y$. Lagrange: $w - w_0 = X^\top\lambda$, and $X(w_0 + X^\top\lambda) = y$ gives $\lambda = (XX^\top)^{-1}(y - Xw_0)$. So $w = w_0 + X^\top(XX^\top)^{-1}(y - Xw_0) = X^+y + (I - X^+X)w_0$, using $X^+ = X^\top(XX^\top)^{-1}$. Strict convexity makes it unique.
</details>

<details><summary>9</summary>

$\frac{d}{dz}\bigl[z\operatorname{arcsinh}\frac{z}{2\alpha^2}\bigr] = \operatorname{arcsinh}\frac{z}{2\alpha^2} + \frac{z}{\sqrt{z^2 + 4\alpha^4}}$ and $\frac{d}{dz}\sqrt{z^2 + 4\alpha^4} = \frac{z}{\sqrt{z^2 + 4\alpha^4}}$; the second terms cancel. Small $z$: $\phi_\alpha''(0) = \frac{1}{2\alpha^2}$, so $\phi_\alpha(z) \approx \frac{z^2}{4\alpha^2}$. Large $|z|$: $\operatorname{arcsinh}(s) \approx \log(2s)$, so $\phi_\alpha(z) \approx |z|\log\frac{|z|}{\alpha^2} - |z|$, dominated by $|z|\log(1/\alpha^2)$ as $\alpha \to 0$: a scaled $\ell_1$ norm.
</details>

<details><summary>10</summary>

For any feasible $w$: $\|\hat w\|^2 = \sum_{i \in S}\alpha_iy_i\hat w^\top x_i = \sum_{i \in S}\alpha_i \le \sum_{i \in S}\alpha_iy_iw^\top x_i = \hat w^\top w \le \|\hat w\|\|w\|$. So $\|\hat w\| \le \|w\|$.
</details>

<details><summary>11</summary>

With $w_t \approx \hat wg(t)$, point $i$'s weight is $\sim(g(t)m_i)^{-k-1}$ where $m_i = y_i\hat w^\top x_i$. The ratio between a non-support vector and a support vector tends to $m_i^{-k-1}$, a constant, not zero. All points keep influencing the direction, which converges to a different, loss-dependent solution (not the max margin). Exponential tails are what single out the SVM.
</details>

<details><summary>12</summary>

Iterating, $\nabla\psi(w_t) = \nabla\psi(w_0) - \eta\sum_s X^\top r_s \in \nabla\psi(w_0) + \operatorname{row}(X)$. The limit $w_\infty$ satisfies $Xw_\infty = y$ and $\nabla\psi(w_\infty) - \nabla\psi(w_0) = X^\top\mu$, the optimality conditions of $\min D_\psi(w, w_0)$ subject to $Xw = y$. The diagonal network's gradient flow is mirror flow with $\nabla\psi = \operatorname{arcsinh}(\cdot/2\alpha^2)$, i.e. $\psi = Q_\alpha$.
</details>

<details><summary>13</summary>

The bound shrinks with the normalised margin $\gamma$ at which training error is zero, so the direction with the largest $\gamma$ gets the best guarantee. At finite $t$ the normalised margin is below the maximum by $O(1/\log t)$, so the bound is correspondingly weaker. In the code, the normalised margin is 0.293 at $t = 1000$ against the maximum 0.306.
</details>

<details><summary>14</summary>

Adam's per-coordinate scaling moves $w$ out of the row space, so it converges to a different interpolant with a larger norm than $X^+y$ (Wilson et al., 2017, built examples where this hurts generalisation). Sign GD behaves like steepest descent in $\ell_\infty$ and is biased towards solutions with small $\ell_\infty$ norm.
</details>

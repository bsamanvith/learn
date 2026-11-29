# Exercises — Adversarial examples and robustness

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### 1 🟢 Dual norms
For $\mathbf g = (3, -4, 0, 1)$ and $\varepsilon = 0.1$, find the maximiser and maximum of $\boldsymbol\delta^\top\mathbf g$ over **(a)** $\|\boldsymbol\delta\|_\infty \le \varepsilon$, **(b)** $\|\boldsymbol\delta\|_2 \le \varepsilon$, **(c)** $\|\boldsymbol\delta\|_1 \le \varepsilon$.

### 2 🟢 How big is invisible?
An image has $d = 224 \times 224 \times 3$ values in $[0, 1]$ and an attacker changes each by at most $\varepsilon = 2/255$. What is the largest possible $L_2$ norm of the change? Compare it with the $L_2$ distance between two typical images (take it to be about 100).

### 3 🟢 A certificate by hand
A base classifier returns class A with probability $0.97$ under $\mathcal N(0, 0.25^2I)$ noise. Give the certified $L_2$ radius, and the radius if you only know $\underline{p_A} = 0.95$.

### 4 🟡 Linear robustness margin
For $s(\mathbf x) = \mathbf w^\top\mathbf x + b$ and label $y \in \{\pm1\}$, prove that $\mathbf x$ is robust at $L_p$ radius $\varepsilon$ if and only if $y\,s(\mathbf x) > \varepsilon\|\mathbf w\|_q$, $1/p + 1/q = 1$. What is the exact $L_2$ distance from $\mathbf x$ to the boundary?

### 5 🟡 Robust logistic regression
Derive the closed form of $\max_{\|\boldsymbol\delta\|_\infty\le\varepsilon}\log(1 + e^{-y\mathbf w^\top(\mathbf x + \boldsymbol\delta)})$, and compute its gradient in $\mathbf w$ where every $w_j \ne 0$. Why is it not differentiable when some $w_j = 0$?

### 6 🟡 PGD's projection
Write the Euclidean projection onto **(a)** the box $\{\|\boldsymbol\delta\|_\infty \le \varepsilon\} \cap \{0 \le \mathbf x + \boldsymbol\delta \le 1\}$ and **(b)** the ball $\{\|\boldsymbol\delta\|_2 \le \varepsilon\}$. Is the projection onto the intersection of the $L_2$ ball and the pixel box the composition of the two projections?

### 7 🟡 The Tsipras numbers
In the robust/non-robust model with $d$ weak features and $\eta = 2/\sqrt d$: **(a)** show that $\mathrm{sign}(\sum_{j\ge2}x_j)$ has accuracy $\Phi(2)$; **(b)** show that after the attack $x_j \mapsto x_j - 2\eta y$ the same classifier has accuracy $\Phi(-2)$; **(c)** what is the best robust accuracy at $\varepsilon = 2\eta$, and which classifier attains it?

### 8 🟣 Danskin, a counterexample
Let $\phi(\theta, \delta) = \theta\delta$ on $\delta \in [-1, 1]$. Compute $F(\theta) = \max_\delta\phi$, show it is not differentiable at $0$, and check that Danskin's directional-derivative formula still holds there.

### 9 🟣 Neyman–Pearson
Prove the lemma used in the smoothing theorem: if $S = \{\mu_Y/\mu_X \le t\}$ and $P(X \in B) \ge P(X \in S)$, then $P(Y \in B) \ge P(Y \in S)$.

### 10 🟣 Lipschitz certificates
Suppose every logit $z_c$ of a network is $L$-Lipschitz in $\|\cdot\|_2$. Prove that if the top logit exceeds every other by $m$, the prediction is constant on the ball of radius $m/(2L)$. Improve this to $m/(\sqrt2L)$ when the map $\mathbf x \mapsto \mathbf z$ is $L$-Lipschitz as a vector-valued map.

### 11 🔴 Smoothing in $L_\infty$
Show that the $L_2$ certificate of radius $R$ implies an $L_\infty$ certificate of radius $R/\sqrt d$. For CIFAR-10 ($d = 3072$) and $\sigma = 0.5$, $p_A = 0.99$, what $L_\infty$ radius is certified? Compare it with $8/255$.

### 12 🔴 Transfer
Explain, using the linear explanation, why an adversarial example crafted on one model often fools a second model trained separately on the same data. When should transfer fail?

### 13 🔁 Backprop to the input
For a one-hidden-layer network $z = \mathbf v^\top\tanh(W\mathbf x + \mathbf b)$ with logistic loss, write $\nabla_{\mathbf x}\ell$. (Compare with the weight gradients in [backpropagation](/ml/nn/backpropagation/).)

### 14 💻 Attack strength
Using `code/adversarial-robustness.py`, plot robust accuracy against $\varepsilon$ for FGSM, PGD-1, PGD-5 and PGD-20 on the two-moons network. At what $\varepsilon$ does accuracy reach 0? Then add a non-differentiable "defence" `X = np.round(X * 4) / 4` before the network and show that FGSM fails while BPDA (treating rounding as the identity on the backward pass) succeeds.

---

## Solutions

<details><summary>1</summary>

**(a)** $\boldsymbol\delta = 0.1\,\mathrm{sign}(\mathbf g) = (0.1, -0.1, 0, 0.1)$ (any value in $[-0.1, 0.1]$ for the zero coordinate), maximum $0.1\|\mathbf g\|_1 = 0.8$. **(b)** $\|\mathbf g\|_2 = \sqrt{26} \approx 5.10$; $\boldsymbol\delta = 0.1\mathbf g/\sqrt{26}$, maximum $0.510$. **(c)** All the budget on the largest coordinate: $\boldsymbol\delta = (0, -0.1, 0, 0)$, maximum $0.1\|\mathbf g\|_\infty = 0.4$.
</details>

<details><summary>2</summary>

$\|\boldsymbol\delta\|_2 \le \varepsilon\sqrt d = (2/255)\sqrt{150528} \approx 0.00784 \times 388 \approx 3.04$. That is about 3% of the distance between two typical images, yet in $L_\infty$ no pixel moved by more than two grey levels.
</details>

<details><summary>3</summary>

$R = 0.25\,\Phi^{-1}(0.97) = 0.25 \times 1.881 = 0.470$. With $\underline{p_A} = 0.95$: $0.25 \times 1.645 = 0.411$.
</details>

<details><summary>4</summary>

The smallest score over the ball is $\min_{\|\boldsymbol\delta\|_p\le\varepsilon}y(\mathbf w^\top(\mathbf x + \boldsymbol\delta) + b) = y\,s(\mathbf x) - \varepsilon\max_{\|\boldsymbol\delta\|_p\le1}\boldsymbol\delta^\top\mathbf w = y\,s(\mathbf x) - \varepsilon\|\mathbf w\|_q$, by the definition of the dual norm. The point is robust iff this minimum is positive. The $L_2$ distance to the boundary is $|s(\mathbf x)|/\|\mathbf w\|_2$.
</details>

<details><summary>5</summary>

The loss is decreasing in the margin, so we minimise $y\mathbf w^\top\boldsymbol\delta$ over the box: the minimum is $-\varepsilon\|\mathbf w\|_1$. Hence $\log(1 + e^{-(m - \varepsilon\|\mathbf w\|_1)})$ with $m = y\mathbf w^\top\mathbf x$. Writing $s = -\sigma(-(m - \varepsilon\|\mathbf w\|_1))$, the gradient is $s\,(y\mathbf x - \varepsilon\,\mathrm{sign}(\mathbf w))$. At $w_j = 0$ the map $w_j \mapsto |w_j|$ has a kink, and the maximiser $\delta_j$ is not unique (any value works), which is the case Danskin's theorem excludes.
</details>

<details><summary>6</summary>

**(a)** Clip coordinate-wise: $\delta_j \leftarrow \min(\max(\delta_j, \max(-\varepsilon, -x_j)), \min(\varepsilon, 1 - x_j))$. Because the set is a product of intervals, the projection is coordinate-wise. **(b)** $\boldsymbol\delta \leftarrow \boldsymbol\delta\min(1, \varepsilon/\|\boldsymbol\delta\|_2)$. **No**: the intersection of a ball and a box is not a product set, and projecting onto one then the other can leave you outside the first or at a non-closest point. In practice PGD composes them anyway, which still gives a feasible point if you clip to the pixel box last and the ball contains the result (it does: clipping towards $\mathbf x$ can only shrink $\|\boldsymbol\delta\|$ when $\mathbf x$ is in the box).
</details>

<details><summary>7</summary>

**(a)** $\sum_{j\ge2}x_j \sim \mathcal N(d\eta y, d)$, so $P(\text{correct}) = P(\mathcal N(d\eta, d) > 0) = \Phi(\eta\sqrt d) = \Phi(2) \approx 0.977$. **(b)** After the shift the mean is $d(\eta - 2\eta)y = -d\eta y$, so accuracy is $\Phi(-2) \approx 0.023$. **(c)** $p = 0.9$, attained by $\mathrm{sign}(x_1)$: since $\varepsilon = 2\eta < 1$ the attacker cannot flip $x_1$, so this classifier is right under attack exactly when it is right on clean data. Tsipras et al. show nothing does better at this radius: any reliance on the weak features can be reversed by the attack. The code's adversarially trained model gets 0.903.
</details>

<details><summary>8</summary>

$F(\theta) = |\theta|$, not differentiable at 0. At $\theta = 0$ every $\delta \in [-1, 1]$ is a maximiser, and Danskin gives $F'(0; v) = \max_{\delta\in[-1,1]}v\delta = |v|$, which is the correct one-sided derivative of $|\theta|$ in direction $v$. The formula holds; differentiability fails because the maximiser is not unique.
</details>

<details><summary>9</summary>

$P(Y \in B) - P(Y \in S) = \int_{B\setminus S}\mu_Y - \int_{S\setminus B}\mu_Y$. On $B \setminus S$ (outside $S$) we have $\mu_Y > t\mu_X$; on $S \setminus B$ we have $\mu_Y \le t\mu_X$. So the difference is $\ge t\bigl(\int_{B\setminus S}\mu_X - \int_{S\setminus B}\mu_X\bigr) = t\bigl(P(X \in B) - P(X \in S)\bigr) \ge 0$.
</details>

<details><summary>10</summary>

If $\|\boldsymbol\delta\| < m/(2L)$ then the top logit falls by less than $m/2$ and any other rises by less than $m/2$, so the order is kept. For the vector version, the margin $z_A - z_c = (\mathbf e_A - \mathbf e_c)^\top\mathbf z$ is Lipschitz with constant $\|\mathbf e_A - \mathbf e_c\|_2L = \sqrt2L$, so it stays positive while $\|\boldsymbol\delta\| < m/(\sqrt2L)$.
</details>

<details><summary>11</summary>

$\|\boldsymbol\delta\|_2 \le \sqrt d\|\boldsymbol\delta\|_\infty$, so $\|\boldsymbol\delta\|_\infty < R/\sqrt d$ implies $\|\boldsymbol\delta\|_2 < R$. Here $R = 0.5 \times 2.326 = 1.163$ and $R/\sqrt{3072} = 0.021$, about $5.4/255$: smaller than the standard $8/255$ even with $p_A = 0.99$.
</details>

<details><summary>12</summary>

Two models trained on the same data learn similar features, including the same non-robust ones, so their input gradients are correlated. A perturbation $\varepsilon\,\mathrm{sign}(\mathbf g_1)$ moves model 2's score by $\varepsilon\,\mathrm{sign}(\mathbf g_1)^\top\mathbf g_2$, which is large when $\mathbf g_1$ and $\mathbf g_2$ share signs in many coordinates. Transfer fails when the models rely on different features (different architectures or data, or a robust target model), or when the attack overfits to one model's idiosyncratic curvature (many PGD steps can transfer worse than FGSM).
</details>

<details><summary>13</summary>

With $\mathbf h = \tanh(W\mathbf x + \mathbf b)$, $z = \mathbf v^\top\mathbf h$ and $\ell = \log(1 + e^{-yz})$ for $y \in \{\pm1\}$: $\partial\ell/\partial z = -y\sigma(-yz)$, and $\nabla_{\mathbf x}\ell = \frac{\partial\ell}{\partial z}\,W^\top\bigl(\mathbf v \odot (1 - \mathbf h^2)\bigr)$. It is the same backward pass as for $W$, but multiplied by $W^\top$ at the end instead of taking an outer product with $\mathbf x$.
</details>

<details><summary>14</summary>

PGD with more steps is at least as strong as FGSM; on this smooth 2-D model the curves nearly coincide and reach zero around $\varepsilon \approx 0.5$, where the ball crosses the gap between the moons. With rounding, $\nabla_{\mathbf x}$ is zero almost everywhere, so `np.sign(0) = 0` and FGSM does nothing. BPDA computes the gradient at the rounded input and passes it straight through, and robust accuracy falls back to (or below) the undefended curve.
</details>

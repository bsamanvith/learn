# Exercises: information geometry and the natural gradient

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### IG.1 🟢 Poisson
Compute the Fisher information of Poisson($\lambda$) in the parameter $\lambda$, and then in $\eta = \log\lambda$. Which parametrisation makes the Fisher information constant?

### IG.2 🟢 Gaussian in other coordinates
Compute the Fisher matrix of $\mathcal N(\mu, \sigma^2)$ in the coordinates $(\mu, v)$ with $v = \sigma^2$, and in $(\mu, \log\sigma)$. Check both against $F_\eta = J^\top F_\theta J$ starting from $\operatorname{diag}(1/\sigma^2, 2/\sigma^2)$ in $(\mu, \sigma)$.

### IG.3 🟢 KL is locally quadratic
Compute $\mathrm{KL}(\mathrm{Bern}(0.5)\,\|\,\mathrm{Bern}(0.52))$ exactly and compare it with $\frac12F\delta^2$.

### IG.4 🟡 Softmax
For a categorical distribution $\pi = \operatorname{softmax}(z)$ over $k$ classes, show that the Fisher information in the logits is $F = \operatorname{diag}(\pi) - \pi\pi^\top$. Why is it singular, and what does its null vector mean?

### IG.5 🟡 The natural gradient for the Gaussian fit
For the average negative log-likelihood $L(\mu, \sigma) = \log\sigma + \frac{s^2 + (\mu - \bar x)^2}{2\sigma^2}$ (up to a constant), write the plain gradient step and the natural gradient step in $(\mu, \sigma)$. Show that the natural step with $\eta = 1$ sends $\mu$ to $\bar x$ in one step, and find the fixed point of the $\sigma$ update.

### IG.6 🟡 Exponential families
For $p_\theta(x) = h(x)\exp(\theta^\top T(x) - A(\theta))$, show that $F(\theta) = \nabla^2A(\theta) = \operatorname{Cov}_\theta(T)$. Show that the natural gradient step on the average negative log-likelihood is Newton's step, and that the natural gradient in $\theta$ equals the plain gradient with respect to the mean parameters $m = \nabla A(\theta)$.

### IG.7 🟡 Steepest descent under a KL budget
Solve $\min_\delta g^\top\delta$ subject to $\frac12\delta^\top F\delta \le \varepsilon$ with $F \succ 0$ exactly, and show that the minimiser is $\delta^* = -\sqrt{2\varepsilon/(g^\top F^{-1}g)}\,F^{-1}g$. What is the first-order decrease in $L$?

### IG.8 🟣 Two formulas for the Fisher information
Assuming you may differentiate under the integral, prove that $\mathbb E_{p_\theta}[s_\theta] = 0$ and that $\mathbb E[s_\theta s_\theta^\top] = -\mathbb E[\nabla^2\log p_\theta]$.

### IG.9 🟣 The KL expansion
Prove that $\mathrm{KL}(p_\theta\,\|\,p_{\theta+\delta}) = \frac12\delta^\top F(\theta)\delta + O(\lvert\delta\rvert^3)$ for a smooth model, by Taylor-expanding $\log p_{\theta+\delta}$ in $\delta$ inside the expectation.

### IG.10 🟣 Cramér–Rao
Let $\hat\theta(X_1, \dots, X_n)$ be an unbiased estimator of a scalar $\theta$. Prove $\operatorname{Var}(\hat\theta) \ge 1/(nF(\theta))$. When is equality possible?

### IG.11 🟡 Invariance
Prove that a natural-gradient step (to first order) is the same tangent vector in every parametrisation, and show by the example $\sigma = e^u$ that the plain gradient step is not: compute both plain steps for $L(\sigma)$ at $\sigma = 2$ and map them to a change in $\sigma$.

### IG.12 🔴 Two exact geometries
(a) Show that $p \mapsto 2\sqrt p$ maps the probability simplex isometrically (Fisher metric to the Euclidean metric) onto part of the sphere of radius 2, and deduce the Fisher–Rao distance $2\arccos\sum_i\sqrt{p_iq_i}$. Evaluate it between Bernoulli(0.5) and Bernoulli(0.9) and compare with $\sqrt{2\,\mathrm{KL}}$.
(b) Show that the Fisher metric of $\mathcal N(\mu, \sigma^2)$, $ds^2 = (d\mu^2 + 2\,d\sigma^2)/\sigma^2$, becomes a multiple of the hyperbolic upper half-plane metric after $\mu = \sqrt2\,u$. What is its curvature?

### IG.13 🔁 The empirical Fisher goes wrong
Fit the mean of $\mathcal N(\mu, 1)$ to data with sample mean $\bar x = 3$ and sample variance $s^2 = 1$, starting from $\mu = 0$. The Fisher information is 1. The empirical Fisher is $\frac1n\sum_i(x_i - \mu)^2$. Compute one step of each preconditioned method with step size 1, and explain the difference. Compare with the scaling Adam applies (<a href="/math/optimisation/momentum-and-adam/">momentum and Adam</a>).

### IG.14 💻 Reproduce the chapter
(a) Fit $\mathcal N(\mu, \sigma^2)$ to 1000 samples from $\mathcal N(3, 1)$ by gradient descent in $(\mu, \sigma)$, $(\mu, \log\sigma)$, $(\mu, \sigma^2)$ and by the natural gradient, from $(0, 0.2)$ and $(0, 5)$ with steps $0.01, 0.1, 0.5, 1$. Count iterations until the loss gap is below $10^{-8}$.
(b) Estimate the Fisher matrix of $\mathcal N(0, 0.25)$ by Monte Carlo from the score.
(c) For the Cauchy location model with $n = 101$, compare the variance of the median and of the MLE (found by Newton's method started at the median) over 5000 replications with the bound $2/n$.

---

## Solutions

**IG.1** $\log p = x\log\lambda - \lambda - \log x!$, score $x/\lambda - 1$, variance $\operatorname{Var}(x)/\lambda^2 = 1/\lambda$. In $\eta$: $J = d\lambda/d\eta = \lambda$, so $F_\eta = \lambda^2\cdot\frac1\lambda = \lambda$. Neither is constant; $\phi = 2\sqrt\lambda$ is: $J = d\lambda/d\phi = \phi/2 = \sqrt\lambda$, $F_\phi = \lambda\cdot\frac1\lambda = 1$. (This is why the square root stabilises the variance of counts.)

**IG.2** In $(\mu, v)$: $\sigma = \sqrt v$, $J = \operatorname{diag}(1, \frac1{2\sqrt v})$, $F = \operatorname{diag}(1/v, \frac2v\cdot\frac1{4v}) = \operatorname{diag}(1/\sigma^2, 1/(2\sigma^4))$. In $(\mu, u)$ with $u = \log\sigma$: $J = \operatorname{diag}(1, \sigma)$, $F = \operatorname{diag}(1/\sigma^2, 2)$, constant in the scale direction. Direct computation of $-\mathbb E[\partial^2\log p]$ gives the same.

**IG.3** $\mathrm{KL} = 0.5\log\frac{0.5}{0.52} + 0.5\log\frac{0.5}{0.48} = 0.00080064$. With $F = 4$ and $\delta = 0.02$, $\frac12F\delta^2 = 0.0008$. The relative error, 0.08%, is of order $\delta$ (the cubic term vanishes at $p = \frac12$ by symmetry, so here it is even of order $\delta^2$).

**IG.4** $\log\pi_y = z_y - \log\sum_je^{z_j}$, so the score is $e_y - \pi$, with mean $0$ and covariance $\mathbb E[(e_y - \pi)(e_y - \pi)^\top] = \operatorname{diag}(\pi) - \pi\pi^\top$. It is singular because $F\mathbf 1 = \pi - \pi(\pi^\top\mathbf 1) = 0$: adding a constant to every logit leaves the distribution unchanged, so that direction has zero length in the Fisher metric. Use the pseudo-inverse, or fix one logit.

**IG.5** With $v = s^2 + (\mu - \bar x)^2$: $\partial_\mu L = (\mu - \bar x)/\sigma^2$, $\partial_\sigma L = 1/\sigma - v/\sigma^3$. Plain: $\mu \leftarrow \mu - \eta(\mu - \bar x)/\sigma^2$, $\sigma \leftarrow \sigma - \eta(\sigma^2 - v)/\sigma^3$. Natural, multiplying by $F^{-1} = \operatorname{diag}(\sigma^2, \sigma^2/2)$: $\mu \leftarrow \mu - \eta(\mu - \bar x)$, $\sigma \leftarrow \sigma - \eta\frac{\sigma^2 - v}{2\sigma}$. With $\eta = 1$, $\mu$ becomes $\bar x$. The $\sigma$ update's fixed point is $\sigma^2 = v$, which once $\mu = \bar x$ is $s^2$, the MLE. With $\eta = 1$ it is $\sigma \leftarrow \frac12(\sigma + v/\sigma)$, the Babylonian square-root iteration, which converges quadratically.

**IG.6** $\nabla\log p = T - \nabla A$, so $\mathbb E[T] = \nabla A$ and $-\nabla^2\log p = \nabla^2A$, a constant, giving $F = \nabla^2A$; also $F = \operatorname{Cov}(T)$ from the score form. $L(\theta) = A(\theta) - \theta^\top\bar t$ has $\nabla L = \nabla A - \bar t$ and $\nabla^2L = \nabla^2A = F$, so $F^{-1}\nabla L$ is Newton's step. Since $m = \nabla A(\theta)$ has Jacobian $\partial m/\partial\theta = F$, the chain rule gives $\nabla_\theta L = F\nabla_mL$, so $\nabla_mL = F^{-1}\nabla_\theta L$. (This is the basis of mirror descent's dual view.)

**IG.7** The objective is linear, so the constraint is active. Lagrangian $g^\top\delta + \lambda(\frac12\delta^\top F\delta - \varepsilon)$: $g + \lambda F\delta = 0$, $\delta = -\frac1\lambda F^{-1}g$. Substituting, $\frac1{2\lambda^2}g^\top F^{-1}g = \varepsilon$, so $\frac1\lambda = \sqrt{2\varepsilon/(g^\top F^{-1}g)}$. The decrease is $-g^\top\delta^* = \sqrt{2\varepsilon\,g^\top F^{-1}g}$. Minimality: by Cauchy–Schwarz in the $F$ inner product, $\lvert g^\top\delta\rvert = \lvert\langle F^{-1}g, \delta\rangle_F\rvert \le \lVert F^{-1}g\rVert_F\lVert\delta\rVert_F \le \sqrt{g^\top F^{-1}g}\sqrt{2\varepsilon}$.

**IG.8** $\mathbb E[s] = \int p\frac{\nabla p}{p} = \nabla\int p = 0$. Differentiate $\int p\,\nabla\log p = 0$ once more: $\int(\nabla p)(\nabla\log p)^\top + \int p\nabla^2\log p = 0$, and $\nabla p = p\nabla\log p$, so $\mathbb E[ss^\top] + \mathbb E[\nabla^2\log p] = 0$.

**IG.9** $\log p_{\theta+\delta}(x) = \log p_\theta(x) + \delta^\top s_\theta(x) + \frac12\delta^\top H_\theta(x)\delta + O(\lvert\delta\rvert^3)$ with $H = \nabla^2\log p$. Then $\mathrm{KL} = \mathbb E_{p_\theta}[\log p_\theta - \log p_{\theta+\delta}] = -\delta^\top\mathbb E[s] - \frac12\delta^\top\mathbb E[H]\delta + O(\lvert\delta\rvert^3) = \frac12\delta^\top F\delta + O(\lvert\delta\rvert^3)$, using IG.8. (The remainder is controlled if the third derivatives of $\log p$ have integrable bounds near $\theta$.)

**IG.10** Let $S = \sum_i s_\theta(X_i)$, the total score, with mean $0$ and variance $nF$. Unbiasedness, $\int\hat\theta\prod p_\theta(x_i)\,dx = \theta$, differentiated gives $\mathbb E[\hat\theta S] = 1$, so $\operatorname{Cov}(\hat\theta, S) = 1$. Cauchy–Schwarz: $1 \le \operatorname{Var}(\hat\theta)\operatorname{Var}(S) = \operatorname{Var}(\hat\theta)\,nF$. Equality needs $\hat\theta - \theta = c(\theta)S$ almost surely, which happens only in exponential families with $\theta$ the mean parameter, for example the sample proportion for a Bernoulli.

**IG.11** With $\theta = \theta(\eta)$, $\nabla_\eta L = J^\top\nabla_\theta L$ and $F_\eta = J^\top F_\theta J$, so $\delta\eta = -F_\eta^{-1}\nabla_\eta L = -J^{-1}F_\theta^{-1}\nabla_\theta L$ and $J\delta\eta = -F_\theta^{-1}\nabla_\theta L = \delta\theta$: the same step. For $\sigma = e^u$, $J = \sigma$: the plain step in $u$ is $-\eta\sigma L'(\sigma)$, which changes $\sigma$ by $\sigma\,\delta u = -\eta\sigma^2L'(\sigma)$, versus $-\eta L'(\sigma)$ in $\sigma$: at $\sigma = 2$ the log-parametrised step is 4 times larger. This matches the chapter's $2.00148 - 2 = 4 \times (2.00037 - 2)$.

**IG.12** (a) With $y_i = 2\sqrt{p_i}$, $dy_i = dp_i/\sqrt{p_i}$, so $\sum dy_i^2 = \sum dp_i^2/p_i$, the Fisher metric of the categorical family; and $\sum y_i^2 = 4$. Geodesics on the sphere are great circles, so the distance is $2\angle(y, y') = 2\arccos\sum\sqrt{p_iq_i}$. For $0.5$ vs $0.9$: $2\arccos(\sqrt{0.45} + \sqrt{0.05}) = 0.9273$, against $\sqrt{2\,\mathrm{KL}} = 1.0108$. (b) With $\mu = \sqrt2u$: $ds^2 = 2(du^2 + d\sigma^2)/\sigma^2$, twice the Poincaré half-plane metric, which has curvature $-1$; scaling the metric by 2 divides curvature by 2, so the curvature is $-\frac12$.

**IG.13** The gradient is $g = \mu - \bar x = -3$. Fisher: $\mu \leftarrow 0 + 3/1 = 3$, the optimum in one step. Empirical Fisher: $\frac1n\sum(x_i - 0)^2 = s^2 + \bar x^2 = 10$, so $\mu \leftarrow 0 + 3/10 = 0.3$. The residuals are large because the model is wrong, so the empirical Fisher overestimates curvature and the step shrinks by a factor of 10; it agrees with the Fisher only at the optimum, where it equals $s^2 = 1$. Adam divides by $\sqrt{\hat v} \approx \sqrt{10}$, a square root rather than the full inverse, which is why it is better described as a scale normaliser than as a natural gradient.

**IG.14** See `sims/infogeo.py`. Expected: from $(0, 0.2)$ with step 0.5, GD in $\sigma$ does not converge in $10^5$ steps, GD in $\log\sigma$ takes about 1400, the natural gradient about 26. The Monte Carlo Fisher is close to $\operatorname{diag}(4, 8)$. For the Cauchy model, $n\operatorname{Var}$ is about 2.45 for the median and about 1.97 for the MLE.

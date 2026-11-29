# Exercises — Fisher information and the Cramér–Rao bound

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### FI.1 🟢 Poisson
Find $I(\lambda)$ for one Poisson($\lambda$) observation, the bound for unbiased estimators of $\lambda$ from $n$ observations, and check that $\bar X$ attains it.

### FI.2 🟢 Exponential, two ways
For exponential data, find $I(\lambda)$ for the rate and $I(\mu)$ for the mean $\mu = 1/\lambda$, directly and by Proposition 2.

### FI.3 🟢 Information adds
Two independent experiments measure $\theta$: one gives 20 Bernoulli($\theta$) trials, the other 5 trials. How much information does each give at $\theta = 0.5$, and how much both together?

### FI.4 🟡 Normal with unknown variance only
$X_i$ i.i.d. $N(0, \sigma^2)$. Find the bound for unbiased estimators of $\sigma^2$ and show $\frac1n\sum X_i^2$ attains it. Why does the estimator with unknown mean not?

### FI.5 🟡 Information about σ
For $N(\mu, \sigma^2)$ with $\mu$ known, find $I(\sigma)$ (in the parameter $\sigma$, not $\sigma^2$). What bound does it give for unbiased estimators of $\sigma$? Is it attainable?

### FI.6 🟡 Location families
For a location family $f(x - \theta)$, show $I(\theta) = \int f'(x)^2/f(x)\,dx$, independent of $\theta$. Compute it for the normal, the Laplace and the Cauchy.

### FI.7 🟣 Equality in Cramér–Rao
Show that if $f_\theta(x) = h(x)\exp(\eta(\theta)T(x) - A(\theta))$, then $T$ attains the bound for $\psi(\theta) = \mathbb E_\theta T = A'(\theta)/\eta'(\theta)$.

### FI.8 🟣 Biased bound
Prove that an estimator with bias $b(\theta)$ satisfies $\mathrm{MSE}(\theta) \ge (1 + b'(\theta))^2/I_n(\theta) + b(\theta)^2$. Apply it to $c\bar X$ for $N(\theta, 1)$ data and check that $c\bar X$ attains it.

### FI.9 🟡 Laplace location
For Laplace data with scale $b$, find $I(\theta)$ and compare the bound with the asymptotic variance of the sample median. The Laplace isn't differentiable at its centre. Does the formula still work?

### FI.10 🟡 Logistic regression
In logistic regression $P(Y = 1 \mid x) = \sigma(x^\top\beta)$. Show that the Fisher information matrix for $\beta$ from $n$ observations with fixed $x_i$ is $\sum_i p_i(1-p_i)x_ix_i^\top$, where $p_i = \sigma(x_i^\top\beta)$. What happens to it when the classes are nearly separable?

### FI.11 🟡 Estimating p(1 − p)
From $n$ Bernoulli trials, find the bound for unbiased estimators of $\psi(p) = p(1-p)$. What happens at $p = 1/2$? Is there an unbiased estimator?

### FI.12 🟣 KL and the information
Show directly that for $N(\theta, \sigma^2)$, $\mathrm{KL}(P_\theta\,\|\,P_{\theta+\delta}) = \delta^2/(2\sigma^2)$ exactly, and compare with Proposition 6. For Bernoulli, find the third-order term.

### FI.13 🔁 The nuisance price for a Gamma
Verify the Gamma information matrix in example (d), and show $(I^{-1})_{\alpha\alpha} = \alpha/(\alpha\psi_1(\alpha) - 1)$. Using $\psi_1(\alpha) \approx 1/\alpha + 1/(2\alpha^2)$ for large $\alpha$, how does the price behave as $\alpha \to \infty$?

### FI.14 💻 The empirical Fisher isn't the Fisher
Fit a logistic regression to data generated from a different (misspecified) model, and compare the model Fisher $\sum p_i(1-p_i)x_ix_i^\top$ with the empirical Fisher $\sum (y_i - p_i)^2x_ix_i^\top$ at the fitted $\hat\beta$. Which one gives correct standard errors?

---

## Solutions

<details><summary>FI.1</summary>

$\log f = x\log\lambda - \lambda - \log x!$, $s = x/\lambda - 1$, $I(\lambda) = \operatorname{Var}X/\lambda^2 = 1/\lambda$. The bound is $\lambda/n = \operatorname{Var}\bar X$, so $\bar X$ is efficient.

</details>

<details><summary>FI.2</summary>

$s_\lambda = 1/\lambda - x$, $I(\lambda) = \operatorname{Var}X = 1/\lambda^2$. In terms of $\mu$: $\log f = -\log\mu - x/\mu$, $\partial^2_\mu\log f = 1/\mu^2 - 2x/\mu^3$, expectation $-1/\mu^2$, so $I(\mu) = 1/\mu^2$. By Proposition 2, $\lambda = 1/\mu$, $d\lambda/d\mu = -1/\mu^2$, $I(\mu) = \mu^{-4}\cdot\lambda^{-2} = \mu^{-4}\mu^2 = \mu^{-2}$. ✓

</details>

<details><summary>FI.3</summary>

$I(0.5) = 4$ per trial: 80 and 20, total 100. Information from independent experiments adds, which is why pooling data with inverse-variance weights is optimal.

</details>

<details><summary>FI.4</summary>

$I(\sigma^2) = 1/(2\sigma^4)$, so the bound is $2\sigma^4/n$. $\frac1n\sum X_i^2$ is unbiased with variance $\frac1n\operatorname{Var}X^2 = \frac{2\sigma^4}{n}$: efficient. It's an exponential family in $\sigma^2$ with sufficient statistic $\sum X_i^2$. With $\mu$ unknown, the relevant statistic $\sum(X_i - \bar X)^2$ is not the sufficient statistic of a one-parameter family in $\sigma^2$, and one degree of freedom goes to estimating $\mu$.

</details>

<details><summary>FI.5</summary>

$\log f = -\log\sigma - (x - \mu)^2/(2\sigma^2) + c$; $s = -1/\sigma + (x-\mu)^2/\sigma^3$, with variance $\operatorname{Var}((x - \mu)^2)/\sigma^6 = 2\sigma^4/\sigma^6 = 2/\sigma^2$. So $I(\sigma) = 2/\sigma^2$ and the bound is $\sigma^2/(2n)$. It is not attained: $\sigma$ is not linear in $\sum(X_i - \mu)^2$, and the best unbiased estimator of $\sigma$ (a constant times $\sqrt{\sum(X_i-\mu)^2}$) has variance slightly above $\sigma^2/(2n)$.

</details>

<details><summary>FI.6</summary>

$s_\theta(x) = -f'(x - \theta)/f(x - \theta)$, so $I = \int f'(x - \theta)^2/f(x - \theta)\,dx = \int f'^2/f$. Normal $N(0, \sigma^2)$: $f'/f = -x/\sigma^2$, $I = 1/\sigma^2$. Laplace scale $b$: $f'/f = -\operatorname{sign}(x)/b$, $I = 1/b^2$. Cauchy: $f'/f = -2x/(1 + x^2)$, $I = \int\frac{4x^2}{(1+x^2)^2}\frac{1}{\pi(1+x^2)}dx = \frac12$.

</details>

<details><summary>FI.7</summary>

$s_\theta = \eta'(\theta)T - A'(\theta) = \eta'(\theta)(T - \psi(\theta))$, which has mean zero, so $\mathbb E T = \psi$. Then $\operatorname{Var}s = \eta'^2\operatorname{Var}T$, i.e. $I = \eta'^2\operatorname{Var}T$, and $\operatorname{Cov}(T, s) = \eta'\operatorname{Var}T = \psi'$. So $\psi'^2/I = \eta'^2(\operatorname{Var}T)^2/(\eta'^2\operatorname{Var}T) = \operatorname{Var}T$: equality.

</details>

<details><summary>FI.8</summary>

$T$ is unbiased for $\psi(\theta) = \theta + b(\theta)$, so $\operatorname{Var}T \ge (1 + b')^2/I_n$; add $b^2$ for the MSE. For $c\bar X$ with $N(\theta, 1)$: $b = (c - 1)\theta$, $1 + b' = c$, $I_n = n$, bound $c^2/n + (c-1)^2\theta^2$, which is exactly $\mathrm{MSE}(c\bar X)$. Shrinkage ($c < 1$) has a lower bound than $1/n$ near $\theta = 0$.

</details>

<details><summary>FI.9</summary>

$I = 1/b^2$ (FI.6), so the bound is $b^2/n$; the median's asymptotic variance $1/(4nf(0)^2) = b^2/n$. The median is asymptotically efficient. The Laplace is not twice differentiable at 0, so $-\mathbb E\partial^2\log f$ fails (it's 0 almost everywhere), but the variance-of-score form works because $\log f$ is differentiable almost everywhere and absolutely continuous ("differentiable in quadratic mean"), which is all the asymptotic theory needs.

</details>

<details><summary>FI.10</summary>

$\log P(y \mid x) = yx^\top\beta - \log(1 + e^{x^\top\beta})$; score $(y - p)x$; Hessian $-p(1-p)xx^\top$, which doesn't depend on $y$, so $I_n = \sum_i p_i(1-p_i)x_ix_i^\top$. Near separability the fitted $p_i$ approach 0 or 1, the weights $p_i(1-p_i)$ vanish, $I_n$ becomes nearly singular, and standard errors blow up (and the MLE runs off to infinity). Fisher scoring for this model is iteratively reweighted least squares with weights $p_i(1-p_i)$.

</details>

<details><summary>FI.11</summary>

$\psi'(p) = 1 - 2p$, so the bound is $(1-2p)^2p(1-p)/n$ (0.00336 at $p = 0.3$, $n = 10$). At $p = 1/2$ the bound is 0, which no estimator attains: the bound is not sharp there, since to first order $\psi$ doesn't change. An unbiased estimator exists: $\frac{n}{n-1}\hat p(1 - \hat p)$, the sample variance of the 0/1 data.

</details>

<details><summary>FI.12</summary>

$\log\frac{f_\theta}{f_{\theta+\delta}} = \frac{(x - \theta - \delta)^2 - (x - \theta)^2}{2\sigma^2} = \frac{-2\delta(x - \theta) + \delta^2}{2\sigma^2}$, with expectation $\delta^2/(2\sigma^2) = \frac12 I\delta^2$ exactly. For Bernoulli, differentiate $-p\log(p + \delta) - (1-p)\log(1 - p - \delta)$ three times at $\delta = 0$: $-2/p^2 + 2/(1-p)^2$. So
$\mathrm{KL} = \frac{\delta^2}{2p(1-p)} + \frac{\delta^3}{3}\Big(\frac{1}{(1-p)^2} - \frac{1}{p^2}\Big) + O(\delta^4)$. At $p = 0.3$, $\delta = 0.05$: $0.00595 - 0.00038 = 0.00557$, against the exact 0.00563. The cubic term is negative for $\delta > 0$ when $p < 1/2$: KL is not symmetric, and the asymmetry appears at third order.

</details>

<details><summary>FI.13</summary>

Second derivatives: $\partial^2_\alpha = -\psi_1(\alpha)$, $\partial_\alpha\partial_\beta = 1/\beta$, $\partial^2_\beta = -\alpha/\beta^2$; negate. $\det I = \psi_1\alpha/\beta^2 - 1/\beta^2$, so $(I^{-1})_{\alpha\alpha} = \frac{\alpha/\beta^2}{(\alpha\psi_1 - 1)/\beta^2} = \frac{\alpha}{\alpha\psi_1 - 1}$. For large $\alpha$, $\alpha\psi_1 - 1 \approx 1/(2\alpha)$, so $(I^{-1})_{\alpha\alpha} \approx 2\alpha^2$ while $1/\psi_1 \approx \alpha$: the price grows like $2\alpha$. A large-shape Gamma looks like a normal, and a normal's shape and scale are hard to separate.

</details>

<details><summary>FI.14</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
n = 5000
x = np.c_[np.ones(n), rng.normal(size=n)]
p_true = 1 / (1 + np.exp(-(0.3 + 1.5 * np.tanh(2 * x[:, 1]))))   # not logistic-linear
y = rng.random(n) < p_true
b = np.zeros(2)
for _ in range(25):                                      # Fisher scoring = IRLS
    p = 1 / (1 + np.exp(-x @ b)); W = p * (1 - p)
    b += np.linalg.solve((x * W[:, None]).T @ x, x.T @ (y - p))
p = 1 / (1 + np.exp(-x @ b))
F_model = (x * (p * (1 - p))[:, None]).T @ x
F_emp = (x * ((y - p) ** 2)[:, None]).T @ x
se_model = np.sqrt(np.diag(np.linalg.inv(F_model)))
sandwich = np.linalg.inv(F_model) @ F_emp @ np.linalg.inv(F_model)
print(se_model, np.sqrt(np.diag(sandwich)))
```

Under misspecification, neither $F^{-1}$ alone is right; the correct asymptotic covariance is the sandwich $F_{\text{model}}^{-1}F_{\text{emp}}F_{\text{model}}^{-1}$ (see <a href="/math/statistics/m-estimation-and-robustness/">M-estimation</a>). When the model is correct, $\mathbb E[(y - p)^2 \mid x] = p(1 - p)$ and the two Fishers agree, which is when the information identity holds.

</details>

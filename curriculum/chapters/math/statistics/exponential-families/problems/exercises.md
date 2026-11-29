# Exercises — Exponential families and generalised linear models

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### EF.1 🟢 The Poisson
Put the Poisson($\lambda$) pmf in canonical form. Identify $h$, $T$, $\eta$ and $A$, and get the mean and
variance from $A$.

### EF.2 🟢 The exponential
Do the same for the exponential distribution with rate $\lambda$, and find the MLE of $\lambda$ by moment
matching.

### EF.3 🟢 In or out?
Which of these are exponential families in the stated parameter? (a) Binomial($n$, $p$) with $n$ known.
(b) Uniform on $[0, \theta]$. (c) Laplace with known location 0 and unknown scale. (d) Cauchy with
unknown location. (e) An equal mixture of $N(\mu, 1)$ and $N(-\mu, 1)$. (f) Weibull with known shape
$k$ and unknown scale.

### EF.4 🟡 The full Gaussian
Show that $N(\mu, \sigma^2)$ has $T(x) = (x, x^2)$, $\eta = (\mu/\sigma^2, -1/(2\sigma^2))$ and
$A(\eta) = -\eta_1^2/(4\eta_2) - \frac12\log(-2\eta_2)$. Recover $\mathbb E[X]$ and $\mathbb E[X^2]$ from
$\nabla A$, and derive the MLEs.

### EF.5 🟡 Softmax
For the categorical with logits $\eta \in \mathbb R^K$, show that $A(\eta) = \log\sum_ke^{\eta_k}$, that
$\nabla A = \operatorname{softmax}(\eta)$, and that $\nabla^2A = \operatorname{diag}(\pi) - \pi\pi^\top$.
Show that this Hessian is singular, find its null space, and explain what that means for softmax
regression.

### EF.6 🟡 Moment matching
For $n$ i.i.d. observations, find the MLE of (a) a Bernoulli's $p$, (b) a Gamma with known shape
$\alpha$ and unknown rate $\beta$, (c) a Gamma with both parameters unknown (write the equations; they
have no closed form).

### EF.7 🟡 IRLS
For a GLM with canonical link, derive the gradient and Hessian of the log-likelihood in $w$, and show
that a Newton step solves the weighted least-squares problem
$\min_v\sum_iW_{ii}(z_i - v^\top x_i)^2$ with $z_i = w^\top x_i + (y_i - \mu_i)/W_{ii}$ and
$W_{ii} = A''(w^\top x_i)$.

### EF.8 🟡 Gamma–Poisson
Counts $3, 5, 4, 2, 6$ are Poisson($\lambda$), with a Gamma(2, rate 1) prior. Find the posterior, its
mean, and the posterior predictive probability that the next count is 0. Compare with the plug-in
Poisson($\hat\lambda$).

### EF.9 🟣 Moments from the log-partition
Prove $\nabla A(\eta) = \mathbb E_\eta[T]$ and $\nabla^2A(\eta) = \operatorname{Cov}_\eta[T]$ for $\eta$ in the
interior of $\Omega$, and that $A$ is strictly convex in a minimal family. Then prove convexity of $A$
on all of $\Omega$ using Hölder's inequality.

### EF.10 🟣 Bregman
Prove that $\mathrm{KL}(p_{\eta_1}\Vert p_{\eta_2}) = A(\eta_2) - A(\eta_1) - \nabla A(\eta_1)^\top(\eta_2 - \eta_1)$.
Check it for two Poissons with means 2 and 3.

### EF.11 🟣 Maximum entropy
Prove that among densities $q$ with $\mathbb E_q[T] = \nabla A(\eta)$, $p_\eta$ uniquely maximises the
entropy relative to $h$. Use it to show that the Gaussian maximises differential entropy at fixed
variance.

### EF.12 🔴 Jaynes' die
Find the maximum-entropy distribution on $\{1, \dots, 6\}$ with mean 4.5. Compute its entropy, and
compare with another distribution with the same mean.

### EF.13 🔴 Natural gradient for free
Show that in an exponential family, the natural gradient of the average log-likelihood with respect to
$\eta$, $F(\eta)^{-1}\nabla_\eta\ell$, equals the ordinary gradient of $\ell$ with respect to the mean
parameter $\mu = \nabla A(\eta)$. Check it for a Bernoulli at $p = 0.3$ with sample mean $0.6$.

### EF.14 🔁 Losses from families
Using <a href="/math/statistics/choosing-a-loss/">choosing a loss</a>, show that the negative
log-likelihood of a canonical GLM is squared error for a Gaussian, log loss for a Bernoulli, and
$\sum_i(e^{\eta_i} - y_i\eta_i)$ for a Poisson, up to constants. What is the Poisson deviance?

### EF.15 💻 Poisson regression
Simulate 200 points with $x_i \sim N(0, 1)$ and $y_i \sim \text{Poisson}(e^{0.5 + 0.8x_i})$. Fit by Newton's
method from $w = 0$, print the step sizes, check that $\sum_i\hat\mu_i = \sum_iy_i$ and
$\sum_ix_i\hat\mu_i = \sum_ix_iy_i$, and get standard errors from the inverse Hessian.

---

## Solutions

<details><summary>EF.1</summary>

$\frac{\lambda^xe^{-\lambda}}{x!} = \frac{1}{x!}\exp(x\log\lambda - \lambda)$: $h = 1/x!$, $T = x$, $\eta = \log\lambda$,
$A = e^\eta$. Then $A' = A'' = e^\eta = \lambda$.

</details>

<details><summary>EF.2</summary>

$\lambda e^{-\lambda x} = \exp(-\lambda x + \log\lambda)$ on $x > 0$: $T = x$, $\eta = -\lambda$,
$A = -\log(-\eta)$, $A' = 1/\lambda$, $A'' = 1/\lambda^2$. Moment matching gives $\hat\lambda = 1/\bar x$.

</details>

<details><summary>EF.3</summary>

(a) Yes, with $h = \binom nx$. (b) No: the support moves. (c) Yes: $\frac{1}{2b}e^{-|x|/b}$ has
$T = |x|$, $\eta = -1/b$. (d) No. (e) No: a mixture's log-density is a log of a sum. (f) Yes:
$T = x^k$, $\eta = -\lambda^{-k}$ for scale $\lambda$.

</details>

<details><summary>EF.4</summary>

$-\frac{(x-\mu)^2}{2\sigma^2} = \frac{\mu}{\sigma^2}x - \frac{1}{2\sigma^2}x^2 - \frac{\mu^2}{2\sigma^2}$, and the
normaliser adds $-\frac12\log\sigma^2$. Substituting $\sigma^2 = -1/(2\eta_2)$ and $\mu = -\eta_1/(2\eta_2)$
gives $A$. Differentiating: $\partial_1A = -\eta_1/(2\eta_2) = \mu$ and
$\partial_2A = \eta_1^2/(4\eta_2^2) - 1/(2\eta_2) = \mu^2 + \sigma^2$. Matching $\bar x$ and
$\overline{x^2}$ gives $\hat\mu = \bar x$ and $\hat\sigma^2 = \overline{x^2} - \bar x^2$, the version that
divides by $n$.

</details>

<details><summary>EF.5</summary>

$\sum_k\pi_k = 1$ gives $A$. Differentiating gives $\partial_kA = \pi_k$ and
$\partial_j\partial_kA = \pi_k(\delta_{jk} - \pi_j)$. For the all-ones vector,
$(\operatorname{diag}\pi - \pi\pi^\top)\mathbf 1 = \pi - \pi = 0$, so the null space contains $\mathbf 1$; it is
exactly $\operatorname{span}(\mathbf 1)$ when every $\pi_k > 0$. At $\eta = (1, 0, -1)$ the eigenvalues are
$0, 0.119, 0.371$. In softmax regression, adding the same vector to every class's weights changes
nothing, so the loss is flat in that direction. Fix one class's weights at zero, or add weight decay.

</details>

<details><summary>EF.6</summary>

(a) $\hat p = \bar x$. (b) With $T = x$ and $\eta = -\beta$ (shape fixed), $\mathbb E X = \alpha/\beta$, so
$\hat\beta = \alpha/\bar x$. (c) $T = (\log x, x)$, so match
$\psi(\hat\alpha) - \log\hat\beta = \overline{\log x}$ and $\hat\alpha/\hat\beta = \bar x$, where $\psi$ is
the digamma function. Eliminating $\hat\beta$ gives $\log\hat\alpha - \psi(\hat\alpha) = \log\bar x - \overline{\log x}$,
solved numerically.

</details>

<details><summary>EF.7</summary>

$\ell(w) = \sum_i[y_iw^\top x_i - A(w^\top x_i)]$, so $\nabla\ell = X^\top(y - \mu)$ and
$\nabla^2\ell = -X^\top WX$. The Newton step is $w^+ = w + (X^\top WX)^{-1}X^\top(y - \mu) = (X^\top WX)^{-1}X^\top Wz$,
which is the weighted least-squares solution with working response $z$.

</details>

<details><summary>EF.8</summary>

Gamma($2 + 20$, rate $1 + 5$) = Gamma(22, 6), with mean $22/6 = 3.67$. The predictive is negative
binomial: $P(0) = \mathbb E[e^{-\lambda}] = (6/7)^{22} = 0.034$. The plug-in Poisson(4) gives
$e^{-4} = 0.018$. The predictive is wider, because it averages over uncertainty in $\lambda$.

</details>

<details><summary>EF.9</summary>

See section 7. For Hölder: with $\theta = t\eta_1 + (1-t)\eta_2$,
$\int he^{\theta^\top T} = \int(he^{\eta_1^\top T})^t(he^{\eta_2^\top T})^{1-t} \le (\int he^{\eta_1^\top T})^t(\int he^{\eta_2^\top T})^{1-t}$;
take logs.

</details>

<details><summary>EF.10</summary>

$\log\frac{p_{\eta_1}}{p_{\eta_2}} = (\eta_1 - \eta_2)^\top T - A(\eta_1) + A(\eta_2)$; take $\mathbb E_{\eta_1}$ and
use $\mathbb E_{\eta_1}T = \nabla A(\eta_1)$. For Poissons with means 2 and 3,
$e^{\log3} - e^{\log2} - 2(\log3 - \log2) = 1 - 2\log1.5 = 0.18907$, matching
$2\log\frac23 - 2 + 3$.

</details>

<details><summary>EF.11</summary>

See section 7. For the Gaussian take $h = 1$ (Lebesgue measure) and $T = (x, x^2)$: fixing the mean and
variance fixes $\mathbb E T$, so the maximiser is $\propto\exp(\eta_1x + \eta_2x^2)$, a Gaussian.

</details>

<details><summary>EF.12</summary>

$p(x) \propto e^{\eta x}$ with $\eta$ solving $\sum xe^{\eta x}/\sum e^{\eta x} = 4.5$: $\eta = 0.371$, giving
$(0.054, 0.079, 0.114, 0.165, 0.240, 0.347)$ and 2.328 bits, against 2.585 for a fair die. The die with
$P(4) = P(5) = \frac12$ also has mean 4.5 but only 1 bit of entropy.

</details>

<details><summary>EF.13</summary>

The average log-likelihood is $\ell = \eta^\top\bar T - A(\eta)$, with $\nabla_\eta\ell = \bar T - \mu$ and
$F(\eta) = \nabla^2A = \partial\mu/\partial\eta$. By the chain rule,
$\nabla_\eta\ell = (\partial\mu/\partial\eta)^\top\nabla_\mu\ell = F\nabla_\mu\ell$, so $F^{-1}\nabla_\eta\ell = \nabla_\mu\ell$.
For the Bernoulli: $\nabla_\eta\ell = 0.6 - 0.3 = 0.3$ and $F = 0.21$, so the natural gradient is
$1.4286$; directly, $\partial_p[\bar x\log p + (1 - \bar x)\log(1 - p)] = (\bar x - p)/(p(1 - p)) = 1.4286$.

</details>

<details><summary>EF.14</summary>

Gaussian with variance $\sigma^2$: $-\log p = (y - \eta)^2/(2\sigma^2) + \text{const}$. Bernoulli:
$-y\eta + \log(1 + e^\eta)$, the log loss written in logits. Poisson: $e^\eta - y\eta + \log y!$. The
Poisson deviance is $2\sum_i[y_i\log(y_i/\hat\mu_i) - (y_i - \hat\mu_i)]$, twice the gap in
log-likelihood between the fitted model and a saturated model with $\hat\mu_i = y_i$.

</details>

<details><summary>EF.15</summary>

With the seed in [`sims/exponential_families.py`](../sims/exponential_families.py), the steps are
2.3, 0.71, 0.42, 0.36, 0.28, 0.075, 0.006, 0.00004, ending at $\hat w = (0.451, 0.796)$. Both moment
conditions hold to machine precision ($\sum y = 463$), and the standard errors are $(0.063, 0.042)$.
Newton's first steps overshoot because $e^{w^\top x}$ is far from quadratic; the last ones converge
quadratically.

</details>

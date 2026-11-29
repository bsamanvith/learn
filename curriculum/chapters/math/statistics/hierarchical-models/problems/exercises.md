# Exercises — Hierarchical Bayesian models

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### HM.1 🟢 One school, one τ
With $\tau = 10$ and $\mu = 7.7$, compute school A's conditional posterior mean and standard deviation ($y_A = 28$, $\sigma_A = 15$).

### HM.2 🟢 The extremes
Show that as $\tau \to 0$ every $\mathbb E[\theta_j \mid \tau, y]$ tends to the precision-weighted mean, and as $\tau \to \infty$ to $y_j$.

### HM.3 🟢 Exchangeable or not?
Are these exchangeable a priori? (a) Survival rates of 12 hospitals you know nothing about. (b) The same, when you know
four are teaching hospitals. (c) Daily temperatures over a year. How would you build a hierarchical model in (b)?

### HM.4 🟡 Exchangeable but dependent
Let $p \sim \mathrm{Beta}(1, 1)$ and $X_1, X_2 \mid p$ iid Bernoulli($p$). Compute $P(X_1 = 1)$, $P(X_2 = 1 \mid X_1 = 1)$ and $\operatorname{Corr}(X_1, X_2)$.

### HM.5 🟡 The marginal likelihood of τ
Show that, given $\mu$ and $\tau$, $y_j \sim N(\mu, \sigma_j^2 + \tau^2)$ independently, and derive $p(\tau \mid y)$ for a flat prior on $\mu$.

### HM.6 🟡 Equal standard errors
If all $\sigma_j = \sigma$, show that the empirical Bayes estimate of $\tau^2$ by moments is $\max(0, S/(J - 1) - \sigma^2)$ with $S = \sum(y_j - \bar y)^2$, and that
it is 0 with substantial probability when $\tau$ is small. What does the hierarchical model do instead?

### HM.7 🟡 Hospital mortality
Hospital $j$ has $d_j$ deaths in $n_j$ operations. Write a hierarchical model with a normal population distribution on
$\operatorname{logit}p_j$. Why does a hospital with 0 deaths in 10 operations not get an estimated mortality of 0?

### HM.8 🟡 Improper posteriors
Show that $p(y \mid \tau)$ (with $\mu$ integrated out) tends to a positive constant as $\tau \to 0$, and hence that $p(\tau) \propto 1/\tau$ gives an improper
posterior. Show that a uniform prior on $\tau$ gives a proper posterior when $J \ge 3$.

### HM.9 🟣 The conditional posteriors
Derive $\theta_j \mid \mu, \tau, y \sim N((1 - B_j)y_j + B_j\mu, (1 - B_j)\sigma_j^2)$ and $\mu \mid \tau, y \sim N(\hat\mu(\tau), V_\mu(\tau))$.

### HM.10 🟣 Law of total variance
Show that $\operatorname{Var}(\theta_j \mid y) = \mathbb E[\operatorname{Var}(\theta_j \mid \tau, y) \mid y] + \operatorname{Var}(\mathbb E[\theta_j \mid \tau, y] \mid y)$ and explain which term empirical Bayes omits.

### HM.11 🟣 de Finetti for two variables fails
Find an exchangeable pair $(X_1, X_2)$ of 0–1 variables that is not a mixture of iid pairs. (Hint: negative correlation.)

### HM.12 🔴 The funnel
In the centred model, write the Gibbs conditional of $\tau^2$ given $\theta, \mu$ under a uniform prior on $\tau$. Explain why, when the $\theta_j$ are close
together, this conditional concentrates near 0 and the chain moves slowly. Derive the non-centred Gibbs conditional for $\tau$.

### HM.13 🔁 Hierarchical models and James–Stein
With equal $\sigma_j = 1$ and a flat prior on $\mu$, show that the hierarchical posterior mean given $\tau$ is the James–Stein-towards-the-mean
form with $B$ in place of $(J - 3)/S$.

### HM.14 💻 Eight schools
Compute $p(\tau \mid y)$ on a grid, the posterior means and sds of the $\theta_j$, and $P(\text{school } j \text{ is best})$. Then run centred and
non-centred Gibbs samplers for 20,000 iterations and compare the effective sample sizes for $\tau$.

---

## Solutions

<details><summary>HM.1</summary>

$B_A = 225/325 = 0.692$. Mean $0.308 \times 28 + 0.692 \times 7.7 = 13.95$; sd $\sqrt{(1 - B_A) \times 225} = \sqrt{69.2} = 8.3$.
</details>

<details><summary>HM.2</summary>

$B_j \to 1$ as $\tau \to 0$ and $\hat\mu(\tau) \to \sum y_j\sigma_j^{-2}/\sum\sigma_j^{-2}$, the precision-weighted mean. As $\tau \to \infty$, $B_j \to 0$ and the estimate is $y_j$.
</details>

<details><summary>HM.3</summary>

(a) Yes. (b) Not fully: teaching status is known to matter, so use $\operatorname{logit}p_j \sim N(\alpha + \beta\,\mathrm{teaching}_j, \tau^2)$ and assume exchangeability
within type (conditional exchangeability). (c) No: temperatures depend on season and on yesterday; use a time-series
model.
</details>

<details><summary>HM.4</summary>

$P(X_1 = 1) = \mathbb Ep = 1/2$. $P(X_1 = X_2 = 1) = \mathbb Ep^2 = 1/3$, so $P(X_2 = 1 \mid X_1 = 1) = 2/3$. $\operatorname{Cov} = 1/3 - 1/4 = 1/12$, variance $1/4$, correlation $1/3$.
</details>

<details><summary>HM.5</summary>

$y_j = \theta_j + e_j$ with $\theta_j \sim N(\mu, \tau^2)$ and $e_j \sim N(0, \sigma_j^2)$ independent. With a flat prior on $\mu$, $\int\prod_jN(y_j; \mu, \sigma_j^2 + \tau^2)\,d\mu$ is a Gaussian
integral, giving $p(\tau \mid y) \propto p(\tau)V_\mu^{1/2}\prod_j(\sigma_j^2 + \tau^2)^{-1/2}\exp(-(y_j - \hat\mu)^2/(2(\sigma_j^2 + \tau^2)))$.
</details>

<details><summary>HM.6</summary>

Marginally $y_j \sim N(\mu, \sigma^2 + \tau^2)$, so $\mathbb E[S/(J - 1)] = \sigma^2 + \tau^2$. When $\tau^2$ is small relative to $\sigma^2$, $S/(J - 1) < \sigma^2$ often (for $\tau = 0$ with $J = 8$,
$P(\chi^2_7 < 7) = 0.57$), and the estimate is 0: complete pooling, with intervals that ignore the chance that $\tau$ is not 0. The
hierarchical model gives a posterior for $\tau$ with mass away from 0, and averages over it.
</details>

<details><summary>HM.7</summary>

$d_j \sim \mathrm{Binomial}(n_j, p_j)$, $\operatorname{logit}p_j \sim N(\alpha, \tau^2)$, priors on $\alpha$ and $\tau$. With 0 deaths in 10, the likelihood favours small $p_j$ but is
weak; the population distribution, learned from all hospitals, pulls the estimate towards the typical rate. The
posterior mean is above 0, and the smaller $n_j$, the closer to the population.
</details>

<details><summary>HM.8</summary>

As $\tau \to 0$, the integrand in HM.5 tends to the complete-pooling likelihood, which is finite and positive. So $p(\tau \mid y) \approx c\,p(\tau)$ near
0, and $\int_0c/\tau\,d\tau = \infty$. For large $\tau$, $V_\mu^{1/2} \sim \tau/\sqrt J$ and $\prod(\sigma_j^2 + \tau^2)^{-1/2} \sim \tau^{-J}$, so $p(y \mid \tau) \sim \tau^{1 - J}$, integrable at infinity iff $J \ge 3$.
</details>

<details><summary>HM.9</summary>

Given $\mu, \tau$, $\theta_j$ has prior $N(\mu, \tau^2)$ and likelihood $N(y_j; \theta_j, \sigma_j^2)$: precisions add, $1/\tau^2 + 1/\sigma_j^2$, and the mean is the precision-weighted
average, which is $(1 - B_j)y_j + B_j\mu$ with variance $\tau^2\sigma_j^2/(\tau^2 + \sigma_j^2) = (1 - B_j)\sigma_j^2$. For $\mu$, use HM.5's marginal: a product of normals in $\mu$
with precisions $1/(\sigma_j^2 + \tau^2)$.
</details>

<details><summary>HM.10</summary>

The law of total variance, conditioning on $\tau$ (and $y$ throughout). Empirical Bayes fixes $\tau = \hat\tau$, so it reports only
$\operatorname{Var}(\theta_j \mid \hat\tau, y)$, omitting the second term (and evaluating the first at one $\tau$).
</details>

<details><summary>HM.11</summary>

$P(X_1 = 1, X_2 = 0) = P(X_1 = 0, X_2 = 1) = 1/2$. It is exchangeable, but any mixture of iid pairs has
$P(X_1 = X_2 = 1) = \mathbb Ep^2 \ge (\mathbb Ep)^2 = 1/4 > 0$, while here it is 0. Finite exchangeable sequences can be negatively correlated; de
Finetti needs the sequence to extend indefinitely.
</details>

<details><summary>HM.12</summary>

$\tau^2 \mid \theta, \mu \sim \text{Inv-Gamma}((J - 1)/2, \sum(\theta_j - \mu)^2/2)$, whose scale is the spread of the current $\theta_j$. If they are close, $\tau^2$ is drawn small;
then $\theta_j \mid \tau$ is drawn close to $\mu$; and so on. The chain leaves the neck only slowly. Non-centred: $y_j - \mu = \tau\eta_j + e_j$ is a regression
of $y - \mu$ on $\eta$ with known variances, so with a flat prior on $\tau \in \mathbb R$, $\tau \mid \eta, \mu, y \sim N\big(\sum\eta_j(y_j - \mu)\sigma_j^{-2}/\sum\eta_j^2\sigma_j^{-2},\ 1/\sum\eta_j^2\sigma_j^{-2}\big)$,
which doesn't collapse when $\tau$ is small.
</details>

<details><summary>HM.13</summary>

With $\sigma_j = 1$, $B = 1/(1 + \tau^2)$ for all $j$ and $\hat\mu = \bar y$, so the estimate is $\bar y + (1 - B)(y_j - \bar y)$. James–Stein towards the mean uses
$1 - (J - 3)/S$ for $1 - B$, an unbiased estimate of $1 - B$ from the marginal $S \sim (1 + \tau^2)\chi^2_{J-1}$
([empirical Bayes](/math/statistics/empirical-bayes/)).
</details>

<details><summary>HM.14</summary>

See `sims/hierarchical_models.py`: posterior of $\tau$ with median 5.2 and 95% point 17.0; means 11.4, 7.9, 6.1, 7.6, 5.1, 6.1, 10.7, 8.5;
$P(\text{best})$ 0.25 for A, 0.20 for G, and between 0.05 and 0.14 for the others. Effective sample sizes for $\tau$ are about 950 (centred)
and 7,000 (non-centred).
</details>

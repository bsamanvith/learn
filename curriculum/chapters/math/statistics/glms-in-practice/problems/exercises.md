# Exercises — Generalised linear models in practice

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### GL.1 🟢 Odds ratios
A logistic regression has coefficient 0.7 on smoking. What is the odds ratio? If a non-smoker's linear predictor is 0.5,
what are the predicted probabilities for a non-smoker and a smoker?

### GL.2 🟢 Rate ratios
A Poisson model of accident counts with offset $\log(\text{hours driven})$ has coefficient $-0.3$ on a training course. Interpret it.

### GL.3 🟢 Which family and link?
Choose a family and link for: (a) the number of goals in a football match; (b) whether a loan defaults; (c) insurance claim
sizes, which are positive and right-skewed with roughly constant coefficient of variation; (d) the number of seeds out of 20
that germinate in each pot.

### GL.4 🟡 Newton's method in one dimension
For an intercept-only Poisson model, $\log\mu = \beta_0$, show that IRLS is $\beta_0 \leftarrow \beta_0 - 1 + \bar ye^{-\beta_0}$. Iterate from $\beta_0 = 0$ for $y = (2, 4, 9)$. Why is the first
step so far off?

### GL.5 🟡 Variance functions
Derive $V(\mu)$ and the canonical link for the Poisson, binomial (per trial) and Gamma (shape fixed) families by writing each
in exponential dispersion form.

### GL.6 🟡 The divide-by-4 rule
Show that $\partial p/\partial x_j = \beta_jp(1 - p)$ in logistic regression and hence that it is at most $\beta_j/4$. In the beetle fit ($\beta_1 = 34.27$), what
is the largest change in death probability per 0.01 of log dose?

### GL.7 🟡 Separation
Data: $x = (1, 2, 3, 4)$, $y = (0, 0, 1, 1)$. Show the logistic likelihood has no maximum. What does IRLS do?

### GL.8 🟡 Overdispersion check
A Poisson regression with 6 parameters on 120 counts has residual deviance 310 and Pearson statistic 298. Estimate $\phi$ and
say what happens to a coefficient with Poisson $z = 3.1$.

### GL.9 🟣 The score equations
Derive $U(\beta) = X^\top WG(y - \mu)/\phi$ for a GLM with any link, and show it reduces to $X^\top(y - \mu)/\phi$ for the canonical link.

### GL.10 🟣 IRLS is Fisher scoring
Show that a Fisher scoring step equals the weighted least-squares fit of the working response, and that for the canonical
link it is also a Newton step.

### GL.11 🟣 Concavity
Prove that the log-likelihood of a canonical-link GLM is concave in $\beta$, and strictly concave when $X$ has full column rank.

### GL.12 🔴 The complementary log-log link from a Poisson process
An insect dies if it receives at least one lethal "hit", and hits arrive as a Poisson process with mean $e^{\beta_0}d^{\beta_1}$ at dose $d$. Show
that the probability of death follows a binomial GLM with complementary log-log link in $\log d$.

### GL.13 🔁 Logistic regression as cross-entropy minimisation
Show that maximising the binomial log-likelihood is minimising the average cross-entropy between $y_i$ and $\hat p_i$, and that
the gradient of that loss is $X^\top(\hat p - y)/n$. Compare gradient descent with IRLS.

### GL.14 💻 Beetles and dispersion
Implement IRLS and reproduce the beetle fits with logit, probit and complementary log-log links. Then simulate negative
binomial counts with size 2 and mean $\exp(1 + 0.5x)$, and estimate the coverage of the Poisson and quasi-Poisson intervals
for the slope.

---

## Solutions

<details><summary>GL.1</summary>

Odds ratio $e^{0.7} = 2.01$. Non-smoker $p = \operatorname{expit}(0.5) = 0.622$; smoker $\operatorname{expit}(1.2) = 0.769$. The odds double, but the probability rises by
only 0.15, because $p$ was already above 1/2.
</details>

<details><summary>GL.2</summary>

$e^{-0.3} = 0.741$: for the same hours driven, the accident rate after the course is 74% of the rate without it, a 26% reduction.
</details>

<details><summary>GL.3</summary>

(a) Poisson, log link (negative binomial if overdispersed). (b) Binomial (Bernoulli), logit. (c) Gamma, log link.
(d) Binomial with $m = 20$, logit; beta-binomial if pots vary beyond the predictors.
</details>

<details><summary>GL.4</summary>

$g' = 1/\mu$, $V = \mu$, so $w_i = \mu$ and $z_i = \beta_0 + (y_i - \mu)/\mu$; the weighted mean of $z$ is $\beta_0 + (\bar y - \mu)/\mu = \beta_0 - 1 + \bar ye^{-\beta_0}$. From 0: 4.000,
3.092, 2.319, 1.811, 1.628, 1.610, converging to $\log5 = 1.609$. Starting at $\mu = 1$ when $\bar y = 5$ puts Newton far from the quadratic
region; software starts from $\mu_i = y_i$ (or $y_i + 0.5$) for this reason.
</details>

<details><summary>GL.5</summary>

Poisson: $\log f = y\log\mu - \mu - \log y!$, so $\theta = \log\mu$, $b(\theta) = e^\theta$, $V = b'' = \mu$, canonical link log. Binomial proportion with $m$ trials:
$\theta = \log\frac{\mu}{1 - \mu}$, $b(\theta) = \log(1 + e^\theta)$, $\phi = 1/m$, $V = \mu(1 - \mu)$, link logit. Gamma with shape $\nu$: $\log f = \nu(-y/\mu - \log\mu) + \dots$, so
$\theta = -1/\mu$, $b = -\log(-\theta)$, $\phi = 1/\nu$, $V = \mu^2$, canonical link $-1/\mu$ (the inverse).
</details>

<details><summary>GL.6</summary>

$p = \operatorname{expit}(\eta)$ has $dp/d\eta = p(1 - p) \le 1/4$. For the beetles, $34.27 \times 0.01/4 = 0.086$: at most 8.6 percentage points per 0.01 of log dose,
attained near the LD50.
</details>

<details><summary>GL.7</summary>

With $\beta_0 = -2.5c$, $\beta_1 = c$, every $\hat p_i$ is on the right side of 1/2 and tends to the observed $y_i$ as $c \to \infty$, so the likelihood
increases to 1 and is never attained. IRLS increases $c$ at each step, the weights $\hat p(1 - \hat p)$ go to 0, and the reported
standard errors grow without bound; most software stops with a warning about fitted probabilities of 0 or 1.
</details>

<details><summary>GL.8</summary>

$\hat\phi = 298/114 = 2.61$. The quasi-Poisson $z$ is $3.1/\sqrt{2.61} = 1.92$, no longer significant at 5%.
</details>

<details><summary>GL.9</summary>

$\partial\ell_i/\partial\beta = \frac{\partial\ell_i}{\partial\theta_i}\frac{d\theta_i}{d\mu_i}\frac{d\mu_i}{d\eta_i}x_i = \frac{y_i - \mu_i}{\phi}\cdot\frac1{V(\mu_i)}\cdot\frac1{g'(\mu_i)}x_i$, which is $\frac1\phi w_ig'(\mu_i)(y_i - \mu_i)x_i$ with
$w_i = 1/(Vg'^2)$. For the canonical link $g'(\mu) = d\theta/d\mu = 1/V$, so the factor is 1.
</details>

<details><summary>GL.10</summary>

$I = X^\top WX/\phi$. Fisher scoring: $\beta + (X^\top WX)^{-1}X^\top WG(y - \mu) = (X^\top WX)^{-1}X^\top W(X\beta + G(y - \mu)) = (X^\top WX)^{-1}X^\top Wz$. For the canonical link
$U = X^\top(y - \mu)/\phi$ and $\partial U/\partial\beta^\top = -X^\top\operatorname{diag}(d\mu_i/d\eta_i)X/\phi = -X^\top\operatorname{diag}(V(\mu_i))X/\phi = -X^\top WX/\phi$, so Newton and Fisher scoring
coincide.
</details>

<details><summary>GL.11</summary>

With $\theta_i = x_i^\top\beta$, $\ell = \sum(y_ix_i^\top\beta - b(x_i^\top\beta))/\phi + \text{const}$. The Hessian is $-X^\top\operatorname{diag}(b''(\theta_i))X/\phi$, and $b'' = V > 0$, so it is negative
semidefinite, and negative definite when $X$ has full column rank. Concavity makes any stationary point the unique maximum,
though it may not exist (GL.7).
</details>

<details><summary>GL.12</summary>

The number of hits is Poisson with mean $\lambda = e^{\beta_0}d^{\beta_1}$, so $P(\text{death}) = 1 - e^{-\lambda}$, and $\log(-\log(1 - p)) = \log\lambda = \beta_0 + \beta_1\log d$: a binomial GLM
with complementary log-log link in $\log d$.
</details>

<details><summary>GL.13</summary>

$-\frac1n\ell = -\frac1n\sum[y_i\log\hat p_i + (1 - y_i)\log(1 - \hat p_i)]$ is the average cross-entropy, and since $d\hat p/d\eta = \hat p(1 - \hat p)$ its gradient is
$\frac1nX^\top(\hat p - y)$. Gradient descent uses this direction with a fixed step; IRLS rescales it by $(X^\top WX)^{-1}$, the inverse Hessian, and
converges in a handful of steps for moderate $p$, at a cost of $O(np^2)$ per step. For very large $p$ or $n$, first-order methods win
([logistic regression](/ml/classical/logistic-regression/)).
</details>

<details><summary>GL.14</summary>

See `sims/glms_in_practice.py`: logit $(-60.72, 34.27)$ with deviance 11.23, probit $(-34.94, 19.73)$ with 10.12, cloglog $(-39.57, 22.04)$
with 3.45. For the counts, the Poisson intervals cover about 79% of the time and the quasi-Poisson ones about 95%.
</details>

# Exercises — Likelihood ratio tests and Wilks' theorem

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### LR.1 🟢 Exponential rates
$X_1, \dots, X_5 \sim \mathrm{Exp}(\lambda)$ (rate $\lambda$). Find the most powerful 5% test of $\lambda = 1$ against $\lambda = 2$, and its power.

### LR.2 🟢 An exact χ²
For $X_i \sim N(\mu, \sigma^2)$ with $\sigma$ known, show that $-2\log\Lambda$ for $H_0: \mu = \mu_0$ is $n(\bar x - \mu_0)^2/\sigma^2$, and that it is exactly
$\chi^2_1$ under the null. Show that the Wald and score statistics equal it.

### LR.3 🟢 Counting restrictions
Give the degrees of freedom of Wilks' limit for: (a) equal means in three normal groups with a common unknown variance;
(b) independence in a $3 \times 4$ contingency table; (c) $\beta_2 = \beta_3 = 0$ in a logistic regression with an intercept and 5 slopes.

### LR.4 🟡 Is the die fair?
In 120 rolls the faces appear 14, 27, 22, 16, 18, 23 times. Compute the $G$ statistic $2\sum O\log(O/E)$ and Pearson's
$X^2 = \sum(O - E)^2/E$, and their $p$-values.

### LR.5 🟡 A UMP test for a Poisson rate
$X_1, \dots, X_{10} \sim \mathrm{Poisson}(\lambda)$. Show the family has a monotone likelihood ratio in $T = \sum X_i$. Find the
non-randomised UMP test of $H_0: \lambda \le 1$ against $\lambda > 1$ with size at most 5%, its exact size, and its power at $\lambda = 2$.

### LR.6 🟡 Power and sample size
$X_i \sim N(\mu, 1)$, one-sided 5% test of $\mu = 0$ against $\mu = 0.5$. Find the power for $n = 25$, and the $n$ needed for power 0.9.

### LR.7 🟡 Wald is not invariant
With $x = 2$ successes in $n = 30$, compute the Wald statistic for $p = 0.1$ on the $p$ scale and for $\operatorname{logit}p = \operatorname{logit}0.1$ on the
logit scale (delta-method standard error). Why does the LR statistic not have this problem?

### LR.8 🟡 On the boundary
$X_i \sim N(\mu, 1)$ with $\mu \ge 0$ known, testing $H_0: \mu = 0$. Show $-2\log\Lambda = n\bar x^2\,\mathbb 1\{\bar x > 0\}$, find its null distribution,
and the 5% critical value. What is the size if you use 3.84?

### LR.9 🟣 Neyman–Pearson with randomisation
Prove the Neyman–Pearson lemma for tests $\phi(x) \in [0, 1]$, and show that a size-$\alpha$ test of the form
"$\phi = 1$ if $f_1 > kf_0$, $\phi = \gamma$ if $f_1 = kf_0$, $\phi = 0$ otherwise" always exists.

### LR.10 🟣 The t-test as a GLRT
Derive $\Lambda = (1 + t^2/(n - 1))^{-n/2}$ for $H_0: \mu = 0$ in $N(\mu, \sigma^2)$ with $\sigma$ unknown.

### LR.11 🟣 Wilks in one dimension
Prove that $2[\ell(\hat\theta) - \ell(\theta_0)] \to \chi^2_1$ for a scalar parameter, assuming $\sqrt n(\hat\theta - \theta_0) \to N(0, 1/I(\theta_0))$ and
$-\ell''(\tilde\theta)/n \to I(\theta_0)$ in probability for any $\tilde\theta$ between $\hat\theta$ and $\theta_0$. Show that the Wald and score statistics differ from it
by $o_p(1)$.

### LR.12 🔴 No two-sided UMP test
For $N(\mu, 1)$, show that no UMP test of $\mu = 0$ against $\mu \ne 0$ exists at level 5%.

### LR.13 🔁 Pearson's χ² is a score test
For a multinomial with cell probabilities $p$ and counts $O$, show that the score statistic for $H_0: p = p_0$ is
$\sum_j(O_j - np_{0j})^2/(np_{0j})$. (Use the $k - 1$ free parameters, or Lagrange multipliers.)

### LR.14 💻 Three intervals
For $n = 30$ and true $p = 0.1$, compute the exact coverage of the nominal-95% Wald, score (Wilson) and likelihood
intervals by summing binomial probabilities over the outcomes whose interval contains 0.1. Repeat for $p = 0.5$.

---

## Solutions

<details><summary>LR.1</summary>

The likelihood ratio is $2^5e^{-\sum x_i}$, decreasing in $S = \sum X_i$, so reject when $S < c$. Under $H_0$, $S \sim \mathrm{Gamma}(5, 1)$:
$c = 1.970$. Under $H_1$, $S \sim \mathrm{Gamma}(5, \text{scale } 1/2)$: power $P(S < 1.970) = 0.360$.
</details>

<details><summary>LR.2</summary>

$\ell(\mu) = -\sum(x_i - \mu)^2/(2\sigma^2)$ and $\sum(x_i - \mu_0)^2 - \sum(x_i - \bar x)^2 = n(\bar x - \mu_0)^2$, so $-2\log\Lambda = n(\bar x - \mu_0)^2/\sigma^2$, the square of
a standard normal. The information $n/\sigma^2$ doesn't depend on $\mu$ and the score is $n(\bar x - \mu_0)/\sigma^2$, so Wald and score give the
same number: the log-likelihood is exactly a parabola.
</details>

<details><summary>LR.3</summary>

(a) 4 parameters against 2: 2. (b) $3 \times 4 - 1 = 11$ against $(3 - 1) + (4 - 1) = 5$: 6. (c) 2.
</details>

<details><summary>LR.4</summary>

$E = 20$ in each cell. $G = 5.908$ ($p = 0.315$) and $X^2 = 5.9$ ($p = 0.316$) on 5 degrees of freedom. No evidence against fairness.
The two agree because the counts are moderate; $X^2$ is the score test and $G$ the LR test of the same hypothesis.
</details>

<details><summary>LR.5</summary>

$L(\lambda_1)/L(\lambda_0) = (\lambda_1/\lambda_0)^Te^{-n(\lambda_1 - \lambda_0)}$, increasing in $T$ for $\lambda_1 > \lambda_0$. Reject when $T \ge c$; at $\lambda = 1$, $T \sim \mathrm{Poisson}(10)$,
$P(T \ge 15) = 0.084$ and $P(T \ge 16) = 0.049$, so $c = 16$ with size 4.9% (the size is largest at the boundary $\lambda = 1$). Power at
$\lambda = 2$: $P(\mathrm{Poisson}(20) \ge 16) = 0.843$.
</details>

<details><summary>LR.6</summary>

Power $= \Phi(0.5\sqrt n - 1.645)$: $\Phi(0.855) = 0.804$ for $n = 25$. Power 0.9 needs $0.5\sqrt n \ge 1.645 + 1.282$, $n \ge 34.3$, so $n = 35$.
</details>

<details><summary>LR.7</summary>

$\hat p = 0.0667$. On the $p$ scale $W = (0.0667 - 0.1)^2/(\hat p(1 - \hat p)/30) = 0.536$; on the logit scale, with
$\mathrm{SE}^2 = 1/(n\hat p(1 - \hat p))$, $W = 0.364$. Same data, same hypothesis, different statistics. The LR statistic compares
likelihood values, $\ell(\hat p) - \ell(0.1)$, which don't depend on how the parameter is labelled.
</details>

<details><summary>LR.8</summary>

The MLE is $\max(\bar x, 0)$. If $\bar x \le 0$, $\hat\mu = 0$ and $\Lambda = 1$; otherwise $-2\log\Lambda = n\bar x^2$. Under $H_0$, $\bar x \le 0$ with probability $1/2$, so
$-2\log\Lambda \sim \frac12\chi^2_0 + \frac12\chi^2_1$. $P(\ge c) = \frac12P(\chi^2_1 \ge c) = 0.05$ gives $c = 2.71$. Using 3.84 gives size $\frac12 \times 0.05 = 2.5\%$.
</details>

<details><summary>LR.9</summary>

The proof in section 7 holds verbatim for $\phi \in [0, 1]$, because $(\phi^* - \phi)(f_1 - kf_0) \ge 0$ pointwise whatever $\phi^*$ does on $\{f_1 = kf_0\}$. For
existence, $\alpha(k) = P_0(f_1 > kf_0)$ is non-increasing and right-continuous in $k$; take $k$ with $\alpha(k) \le \alpha \le \alpha(k^-) = P_0(f_1 \ge kf_0)$, and
$\gamma = (\alpha - \alpha(k))/P_0(f_1 = kf_0)$ (any $\gamma$ if that probability is 0).
</details>

<details><summary>LR.10</summary>

The maximised likelihood with $\sigma$ free is $(2\pi\hat\sigma^2)^{-n/2}e^{-n/2}$ for any mean model, so $\Lambda = (\hat\sigma^2/\hat\sigma_0^2)^{n/2}$, with
$\hat\sigma_0^2 = \frac1n\sum x_i^2 = \hat\sigma^2 + \bar x^2$. Since $t^2 = n\bar x^2/s^2$ with $s^2 = n\hat\sigma^2/(n - 1)$, $\hat\sigma_0^2/\hat\sigma^2 = 1 + \bar x^2/\hat\sigma^2 = 1 + t^2/(n - 1)$.
</details>

<details><summary>LR.11</summary>

Taylor: $\ell(\theta_0) = \ell(\hat\theta) + 0 + \frac12\ell''(\tilde\theta)(\theta_0 - \hat\theta)^2$, so $2[\ell(\hat\theta) - \ell(\theta_0)] = \big(-\ell''(\tilde\theta)/n\big)\big(\sqrt n(\hat\theta - \theta_0)\big)^2$.
The first factor $\to I(\theta_0)$, the second $\to I(\theta_0)^{-1}\chi^2_1$ in distribution; by Slutsky the product $\to \chi^2_1$. Wald replaces
$-\ell''(\tilde\theta)/n$ by $I(\hat\theta)$, which has the same limit. For score, $U(\theta_0) = -\ell''(\bar\theta)(\hat\theta - \theta_0)$ by the mean value theorem,
so $U(\theta_0)^2/(nI(\theta_0)) = \big(\ell''(\bar\theta)/n\big)^2n(\hat\theta - \theta_0)^2/I(\theta_0)$, which again has the same limit. In each case the statistic is
$c_n \cdot n(\hat\theta - \theta_0)^2$ with $c_n \to I(\theta_0)$ and $n(\hat\theta - \theta_0)^2 = O_p(1)$, so any two differ by $o_p(1)$.
</details>

<details><summary>LR.12</summary>

By Neyman–Pearson the MP test against $\mu = 1$ is "reject when $\bar x > 1.645/\sqrt n$" and against $\mu = -1$ it is "reject when
$\bar x < -1.645/\sqrt n$", each unique up to null sets. A UMP test would have to equal both, which is impossible. The two-sided test is
UMP among unbiased tests instead.
</details>

<details><summary>LR.13</summary>

Take $p_1, \dots, p_{k-1}$ free and $p_k = 1 - \sum_{j<k}p_j$, so $\ell = \sum_jO_j\log p_j$. Then $U_j = O_j/p_{0j} - O_k/p_{0k}$,
$I = n(\mathrm{diag}(1/p_{0j}) + \mathbf 1\mathbf 1^\top/p_{0k})$, and the Sherman–Morrison inverse gives $U^\top I^{-1}U = \sum_j(O_j - np_{0j})^2/(np_{0j})$. This is why Pearson's test needs
only the null probabilities.
</details>

<details><summary>LR.14</summary>

See `sims/likelihood_ratio_tests.py`. At $p = 0.1$: Wald 80.9%, score 97.4%, LR 93.2%. At $p = 0.5$ the log-likelihood is nearly
symmetric and all three intervals cover 95.7%: they accept the same outcomes.
</details>

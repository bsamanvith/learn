# Exercises — Asymptotics of maximum likelihood and the delta method

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MA.1 🟢 A Poisson rate
Five days have 3, 5, 2, 4, 6 calls. Find the MLE of the Poisson rate, its standard error from $I(\lambda) = 1/\lambda$, the Wald 95% interval, and the interval built on $\log\lambda$. The exact interval is $(2.44, 6.18)$; which approximation is closer?

### MA.2 🟢 A negative lower limit
3 successes in 30 trials. Compute the Wald interval for $p$. What's wrong with it, and what does the Wilson (score) interval give?

### MA.3 🟢 Standard deviation and variance
For $N(\mu, \sigma^2)$ data, the asymptotic variance of $\hat\sigma$ is $\sigma^2/(2n)$. Use the delta method to get the asymptotic variance of $\hat\sigma^2$, and compare with the exact $\operatorname{Var}\hat\sigma^2 = 2\sigma^4(n-1)/n^2$.

### MA.4 🟡 Fisher's z
For bivariate normal data, the sample correlation has $\operatorname{Var}r \approx (1 - \rho^2)^2/n$. Find the variance-stabilising transformation and use it (with Fisher's refinement $1/(n-3)$ for the variance) to give a 95% interval for $\rho$ when $r = 0.6$, $n = 50$.

### MA.5 🟡 Likelihood-ratio interval
For the 25 exponential lifetimes with mean 4.0 (worked example (a)), the LR interval is $\{\lambda : 2(\ell(\hat\lambda) - \ell(\lambda)) \le 1.96^2\}$. Write the inequality explicitly and solve it numerically. Compare with the Wald, log-scale and exact intervals.

### MA.6 🟡 Wilson from the score
Show that the score interval for a Bernoulli, $\{p : |\hat p - p| \le z\sqrt{p(1-p)/n}\}$, is the Wilson interval

$$\frac{\hat p + \frac{z^2}{2n}}{1 + \frac{z^2}{n}} \pm \frac{z}{1 + \frac{z^2}{n}}\sqrt{\frac{\hat p(1-\hat p)}{n} + \frac{z^2}{4n^2}}.$$

Why can it never leave $[0, 1]$?

### MA.7 🟡 Relative risk
In a trial, 30 of 100 treated and 15 of 100 controls have an event. Use the multivariate delta method to find the standard error of $\log(\hat p_1/\hat p_2)$, and a 95% interval for the relative risk.

### MA.8 🟡 Observed equals expected
Show that in a one-parameter exponential family $f_\eta(x) = h(x)e^{\eta T(x) - A(\eta)}$, the observed information at the MLE equals the expected information at the MLE. Give a model where they differ.

### MA.9 🟣 Consistency with a concave log-likelihood
Let $\ell_n$ be concave in a scalar $\theta$, with $\frac1n\ell_n(\theta) \to M(\theta)$ in probability for each $\theta$, and $M$ uniquely maximised at $\theta_0$. Prove that any maximiser $\hat\theta_n$ of $\ell_n$ is consistent, using only $M_n(\theta_0 \pm \varepsilon)$ and $M_n(\theta_0)$.

### MA.10 🟣 The sandwich for a Poisson model
Let $X_i$ be i.i.d. with mean $\mu$ and variance $v$, not necessarily Poisson. For the Poisson log-likelihood, find $\theta^*$, $J$ and $K$, and show that $J^{-1}KJ^{-1} = v$. When does the model-based variance agree?

### MA.11 🟣 Second-order delta
Let $X_i \sim N(0, \sigma^2)$ and $g(\mu) = \mu^2$. Show the first-order delta method gives a degenerate limit for $\bar X^2$, and that $n\bar X^2/\sigma^2 \sim \chi^2_1$ exactly. Check this against the general second-order result.

### MA.12 🔴 A non-regular model
For $X_i \sim \mathrm{Uniform}(0, \theta)$, show the MLE is $\max_iX_i$ and that $n(\theta - \hat\theta)/\theta \rightsquigarrow \mathrm{Exp}(1)$. Which assumption of the normality theorem fails, and what is the rate of convergence?

### MA.13 🔁 Cramér–Rao for a function
Using the Cramér–Rao bound from Fisher information, show that the bound for unbiased estimation of $g(\theta)$ from $n$ observations is $g'(\theta)^2/(nI(\theta))$, so the delta-method variance of $g(\hat\theta)$ attains it asymptotically.

### MA.14 💻 Coverage as a function of n
Compute (exactly, by summing over the binomial) the coverage of the Wald, log-odds and Wilson intervals for $p = 0.1$ and every $n$ from 10 to 300. Plot the three curves. Why do they zigzag? How large must $n$ be before the Wald interval stays above 93%?

---

## Solutions

<details><summary>MA.1</summary>

$\hat\lambda = \bar x = 4$, $\mathrm{se} = \sqrt{\hat\lambda/n} = \sqrt{0.8} = 0.894$, Wald $(2.25, 5.75)$. On the log scale $\operatorname{Var}\log\hat\lambda \approx 1/(n\lambda) = 0.05$, so $4e^{\pm1.96\sqrt{0.05}} = (2.58, 6.20)$. The exact interval is right-skewed like the log one; the log interval's upper end is much closer (6.20 vs 6.18), though both approximations miss the lower end a little.
</details>

<details><summary>MA.2</summary>

$\hat p = 0.1$, $\mathrm{se} = \sqrt{0.09/30} = 0.0548$, interval $(-0.007, 0.207)$. A negative probability is impossible, and the interval is symmetric when the uncertainty isn't: values near 0 are much less plausible than the interval implies relative to 0.2. Wilson gives $(0.035, 0.256)$, inside $[0, 1]$ and skewed right.
</details>

<details><summary>MA.3</summary>

$g(\sigma) = \sigma^2$, $g' = 2\sigma$, so $\operatorname{Var}\hat\sigma^2 \approx 4\sigma^2\cdot\sigma^2/(2n) = 2\sigma^4/n$. The exact variance $2\sigma^4(n-1)/n^2 = \frac{2\sigma^4}{n}(1 - \frac1n)$ agrees to first order.
</details>

<details><summary>MA.4</summary>

Need $g'(\rho) = 1/(1-\rho^2)$, so $g(\rho) = \frac12\log\frac{1+\rho}{1-\rho} = \operatorname{artanh}\rho$. $\operatorname{artanh}0.6 = 0.693$, $\mathrm{se} = 1/\sqrt{47} = 0.146$, interval $0.693 \pm 0.286$, back-transformed $(\tanh 0.407, \tanh 0.979) = (0.386, 0.753)$. Asymmetric around 0.6, as it should be next to the boundary 1.
</details>

<details><summary>MA.5</summary>

$\ell(\lambda) = n\log\lambda - \lambda n\bar x$, so the condition is $2n[\log(\hat\lambda/\lambda) - 1 + \lambda/\hat\lambda] \le 3.84$, i.e. $50[\log(0.25/\lambda) - 1 + 4\lambda] \le 3.84$. Solving: $(0.164, 0.361)$. Compare Wald $(0.152, 0.348)$, log-scale $(0.169, 0.370)$ and exact $(0.162, 0.357)$: the LR interval is the closest of the three.
</details>

<details><summary>MA.6</summary>

Square: $(\hat p - p)^2 \le z^2p(1-p)/n$, a quadratic $p^2(1 + z^2/n) - p(2\hat p + z^2/n) + \hat p^2 \le 0$, whose roots are the formula. At $p = 0$ the inequality reads $\hat p^2 \le 0$, and at $p = 1$ it reads $(1 - \hat p)^2 \le 0$, so the quadratic is $\ge 0$ at both ends (strictly unless $\hat p \in \{0, 1\}$) and the roots lie in $[0, 1]$.
</details>

<details><summary>MA.7</summary>

$\log\hat p$ has variance $\approx (1/p)^2\cdot p(1-p)/n = (1-p)/(np)$. The two groups are independent, so $\operatorname{Var}\log(\hat p_1/\hat p_2) \approx \frac{0.7}{30} + \frac{0.85}{15} = 0.08$, $\mathrm{se} = 0.283$. RR $= 2$, interval $2e^{\pm 0.554} = (1.15, 3.48)$.
</details>

<details><summary>MA.8</summary>

$\ell_n(\eta) = \eta\sum T(x_i) - nA(\eta) + \text{const}$, so $-\ell_n''(\eta) = nA''(\eta)$ doesn't depend on the data at all: observed information is $nA''(\hat\eta)$, which is $nI(\hat\eta)$. In a non-exponential-family model they differ, e.g. the Cauchy location model, where $I = 1/2$ but $-\ell_n''(\hat\theta) = \sum 2(1 - u_i^2)/(1 + u_i^2)^2$ with $u_i = x_i - \hat\theta$ varies from sample to sample. Even in an exponential family they differ in a non-canonical parameterisation away from the MLE.
</details>

<details><summary>MA.9</summary>

Fix $\varepsilon > 0$. $M(\theta_0) > M(\theta_0 \pm \varepsilon)$, so with probability tending to 1, $M_n(\theta_0) > M_n(\theta_0 + \varepsilon)$ and $M_n(\theta_0) > M_n(\theta_0 - \varepsilon)$. On that event, for $\theta > \theta_0 + \varepsilon$, concavity gives $M_n(\theta_0 + \varepsilon) \ge \lambda M_n(\theta_0) + (1-\lambda)M_n(\theta)$ for the $\lambda$ that writes $\theta_0 + \varepsilon$ as a mixture, so $M_n(\theta) < M_n(\theta_0 + \varepsilon) < M_n(\theta_0)$: no maximiser lies beyond. The same on the left. So $P(|\hat\theta_n - \theta_0| > \varepsilon) \to 0$.
</details>

<details><summary>MA.10</summary>

$\log f_\lambda(x) = x\log\lambda - \lambda - \log x!$. $\mathbb E\log f_\lambda = \mu\log\lambda - \lambda + c$, maximised at $\lambda^* = \mu$. The score is $x/\lambda - 1$ with variance $K = v/\mu^2$ at $\lambda^*$; the second derivative is $-x/\lambda^2$ with $J = \mu/\mu^2 = 1/\mu$. Sandwich: $\mu\cdot\frac{v}{\mu^2}\cdot\mu = v$. The model-based $J^{-1} = \mu$ agrees exactly when $v = \mu$, as for a Poisson.
</details>

<details><summary>MA.11</summary>

$g'(0) = 0$, so $\sqrt n(\bar X^2 - 0) \to 0$, a degenerate limit. $\sqrt n\bar X/\sigma \sim N(0,1)$ exactly, so $n\bar X^2/\sigma^2 \sim \chi^2_1$. The general result: $n(g(T_n) - g(0)) \rightsquigarrow \tfrac12g''(0)\sigma^2\chi^2_1 = \sigma^2\chi^2_1$, the same.
</details>

<details><summary>MA.12</summary>

$L(\theta) = \theta^{-n}\mathbf 1\{\theta \ge \max x_i\}$ is decreasing on its support, so $\hat\theta = \max X_i$. $P(n(\theta - \hat\theta)/\theta > t) = P(\max X_i < \theta(1 - t/n)) = (1 - t/n)^n \to e^{-t}$. The support depends on $\theta$, so the score isn't defined in the usual way and the information identity fails. The rate is $1/n$, faster than $1/\sqrt n$, and the limit isn't normal.
</details>

<details><summary>MA.13</summary>

For an unbiased $T$ of $g(\theta)$, $\operatorname{Cov}(T, \ell_n') = \partial_\theta\mathbb E T = g'(\theta)$; Cauchy–Schwarz gives $g'(\theta)^2 \le \operatorname{Var}T\cdot nI(\theta)$. The delta method gives $\operatorname{Var}g(\hat\theta) \approx g'(\theta)^2/(nI(\theta))$, the bound.
</details>

<details><summary>MA.14</summary>

```python
import numpy as np
from scipy import stats
z = stats.norm.ppf(.975); p = 0.1
def cov(n):
    k = np.arange(n + 1); w = stats.binom.pmf(k, n, p); ph = k / n
    wald = np.abs(ph - p) <= z * np.sqrt(ph * (1 - ph) / n)
    inner = (k > 0) & (k < n); lg = np.zeros(n + 1, bool); q = ph[inner]
    lg[inner] = np.abs(np.log(q / (1 - q)) - np.log(p / (1 - p))) <= z / np.sqrt(n * q * (1 - q))
    wil = np.abs(ph - p) <= z * np.sqrt(p * (1 - p) / n)
    return w @ wald, w @ lg, w @ wil
C = np.array([cov(n) for n in range(10, 301)])
```
The curves zigzag because $k$ is discrete: as $n$ grows, an endpoint crosses $p$ for one more or one fewer value of $k$, and the coverage jumps by that value's probability. The Wald curve falls as low as 0.65 for $n$ between 10 and 30, still dips to 0.81 at $n = 30$ and to 0.91 between 100 and 200, and keeps dipping below 0.93 occasionally even past $n = 280$. The log-odds curve is poor only for very small $n$ (0.64 at $n = 10$, where $\hat p = 0$ is likely and the interval doesn't exist) and stays above 0.93 from $n = 50$ on. Wilson stays between 0.92 and 0.98 throughout.
</details>

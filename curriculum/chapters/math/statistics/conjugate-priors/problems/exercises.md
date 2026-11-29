# Exercises — Conjugate priors and posterior summaries

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CP.1 🟢 A first update
Prior Beta(2, 2) on a coin's $p$; you see 7 heads in 10 flips. Give the posterior, its mean and mode, and the MLE.

### CP.2 🟢 Counts
Prior Gamma(2, 1) (shape, rate) on a Poisson rate; you see counts 3, 1, 4. Give the posterior, its mean and a 95% equal-tailed interval (Gamma quantiles: 1.20 and 4.27).

### CP.3 🟢 Precisions add
Prior $\mu \sim N(0, 1)$, noise $\sigma = 2$, four observations with mean 1.5. Give the posterior mean and variance. How many observations is the prior worth?

### CP.4 🟡 Shrinking intervals
For the Beta–binomial with a fixed prior, show the posterior variance is $O(1/n)$ and that the posterior mean minus $k/n$ is $O(1/n)$.

### CP.5 🟡 Exponential lifetimes
Show that a Gamma$(\alpha, \beta)$ prior is conjugate for the rate of exponential lifetimes, with posterior Gamma$(\alpha + n, \beta + \sum x_i)$. With prior Gamma(2, 8) and five lifetimes totalling 30 hours, give the posterior mean of the rate and of the mean lifetime $1/\lambda$ (careful: these aren't reciprocals).

### CP.6 🟡 Dirichlet–multinomial
A die-like experiment with 3 outcomes gives counts (5, 2, 0). With a Dirichlet(1, 1, 1) prior, find the posterior and the posterior mean of each probability. Why is the third not estimated as zero?

### CP.7 🟡 Beta-binomial predictive
Derive $P(\tilde k = j)$ for $m$ new trials under a Beta$(a, b)$ posterior: $\binom mj\frac{B(a + j, b + m - j)}{B(a, b)}$. Check that the probability the next single trial succeeds is the posterior mean.

### CP.8 🟡 Skewed posteriors
For a Beta(2, 10) posterior, the equal-tailed 95% interval is $(0.023, 0.413)$ and the HPD interval $(0.006, 0.368)$. Explain why the HPD interval is shifted left and shorter, and why it isn't invariant to reparameterisation.

### CP.9 🟣 Negative binomial predictive
Show that if $\lambda \sim \mathrm{Gamma}(\alpha, \beta)$ and $\tilde x \mid \lambda \sim \mathrm{Poisson}(\lambda)$, then $P(\tilde x = j) = \binom{\alpha + j - 1}{j}\big(\frac{\beta}{\beta+1}\big)^\alpha\big(\frac{1}{\beta+1}\big)^j$, with mean $\alpha/\beta$ and variance $\frac\alpha\beta(1 + \frac1\beta)$.

### CP.10 🟣 Conjugacy for exponential families
Prove that $\pi(\eta) \propto \exp(\eta^\top\chi - \nu A(\eta))$ is conjugate to $f_\eta(x) = h(x)\exp(\eta^\top t(x) - A(\eta))$, and derive the Beta prior from the Bernoulli in this form.

### CP.11 🟣 Predictive variance
Prove $\operatorname{Var}(\tilde x \mid x) = \mathbb E[\operatorname{Var}(\tilde x \mid \theta) \mid x] + \operatorname{Var}(\mathbb E[\tilde x \mid \theta] \mid x)$, and apply it to the Normal–normal model.

### CP.12 🔴 The t interval is Bayesian too
For $x_i \sim N(\mu, \sigma^2)$ with both unknown and prior $p(\mu, \sigma^2) \propto 1/\sigma^2$, show that the marginal posterior of $\mu$ is $\bar x + \frac{s}{\sqrt n}t_{n-1}$. So the 95% credible interval is the classical $t$ interval.

### CP.13 🔁 Credible intervals as confidence intervals
Using the coverage calculation from MLE asymptotics, compute the frequentist coverage of the 95% equal-tailed credible interval under the Jeffreys prior Beta(½, ½) for $n = 30$ and $p = 0.1$, and compare with the Wald interval's 0.809.

### CP.14 💻 Thompson sampling
Three Bernoulli arms have $p = 0.5, 0.55, 0.6$. Simulate 2,000 rounds of Thompson sampling (Beta(1, 1) priors) and of ε-greedy with $\varepsilon = 0.1$, averaged over a few hundred runs. Compare the total regret $\sum_t(0.6 - p_{a_t})$.

---

## Solutions

<details><summary>CP.1</summary>

Beta(9, 5): mean $9/14 = 0.643$, mode $8/12 = 0.667$; MLE $0.7$. The prior pulls towards 0.5 with the weight of 4 pseudo-flips.
</details>

<details><summary>CP.2</summary>

Gamma$(2 + 8, 1 + 3) = $ Gamma(10, 4): mean 2.5, interval $(1.20, 4.27)$. The MLE is $8/3 = 2.67$; the prior (mean 2, worth one observation) pulls it down a little: $\frac34\cdot 2.67 + \frac14\cdot 2 = 2.5$.
</details>

<details><summary>CP.3</summary>

Precision $1 + 4/4 = 2$, variance 0.5, mean $0.5(0 + 4 \times 1.5/4) = 0.75$. The prior's precision 1 equals that of $\sigma^2/\tau_0^2 = 4$ observations, so it is worth 4 observations, and here prior and data weigh equally.
</details>

<details><summary>CP.4</summary>

Variance $\frac{(a+k)(b+n-k)}{(a+b+n)^2(a+b+n+1)} \le \frac{1}{4(a+b+n+1)} = O(1/n)$. And $\frac{a+k}{a+b+n} - \frac kn = \frac{na - k(a+b)}{n(a+b+n)}$, whose numerator is at most $n\max(a, b)$ in absolute value, so the difference is $O(1/n)$, smaller than the $O(1/\sqrt n)$ posterior spread.
</details>

<details><summary>CP.5</summary>

$\lambda^{\alpha - 1}e^{-\beta\lambda}\cdot\lambda^ne^{-\lambda\sum x_i} = \lambda^{\alpha + n - 1}e^{-(\beta + \sum x_i)\lambda}$. Posterior Gamma(7, 38): $\mathbb E\lambda = 7/38 = 0.184$ per hour. $\mathbb E[1/\lambda] = \frac{\beta'}{\alpha' - 1} = 38/6 = 6.33$ hours, not $1/0.184 = 5.43$: by Jensen, the mean of a reciprocal exceeds the reciprocal of the mean.
</details>

<details><summary>CP.6</summary>

Dirichlet(6, 3, 1); means $6/10, 3/10, 1/10$. The prior's pseudo-count of 1 in each cell keeps the unseen outcome's probability positive: additive (Laplace) smoothing. With 7 throws, never seeing an outcome is weak evidence that it is impossible.
</details>

<details><summary>CP.7</summary>

$\int_0^1\binom mjp^j(1-p)^{m-j}\frac{p^{a-1}(1-p)^{b-1}}{B(a, b)}dp = \binom mj\frac{B(a + j, b + m - j)}{B(a, b)}$. For $m = j = 1$: $\frac{B(a+1, b)}{B(a, b)} = \frac{a}{a+b}$.
</details>

<details><summary>CP.8</summary>

The density is right-skewed with its mode at $0.1$, so the region of highest density sits left of the equal-tailed interval: the HPD interval takes in low values that are more probable per unit length, and is shorter (0.361 against 0.390) by construction. HPD is defined through the density, which changes by a Jacobian factor under reparameterisation, so a transformed HPD interval is not the HPD interval of the transformed parameter. Quantiles, and so equal-tailed intervals, transform consistently.
</details>

<details><summary>CP.9</summary>

$P(\tilde x = j) = \int_0^\infty e^{-\lambda}\frac{\lambda^j}{j!}\frac{\beta^\alpha}{\Gamma(\alpha)}\lambda^{\alpha-1}e^{-\beta\lambda}d\lambda = \frac{\beta^\alpha\Gamma(\alpha + j)}{j!\,\Gamma(\alpha)(\beta + 1)^{\alpha + j}}$, which is the stated negative binomial. Mean $\mathbb E\lambda = \alpha/\beta$; variance $\mathbb E\lambda + \operatorname{Var}\lambda = \alpha/\beta + \alpha/\beta^2$.
</details>

<details><summary>CP.10</summary>

Posterior $\propto \exp(\eta^\top\chi - \nu A(\eta))\prod_i\exp(\eta^\top t(x_i) - A(\eta)) = \exp(\eta^\top(\chi + \sum t(x_i)) - (\nu + n)A(\eta))$. Bernoulli: $\eta = \log\frac{p}{1-p}$, $t(x) = x$, $A(\eta) = \log(1 + e^\eta) = -\log(1-p)$. The prior $e^{\eta\chi}(1-p)^\nu = p^\chi(1-p)^{\nu - \chi}$ in $\eta$; changing variables to $p$ multiplies by $|d\eta/dp| = \frac{1}{p(1-p)}$, giving Beta$(\chi, \nu - \chi)$.
</details>

<details><summary>CP.11</summary>

It is the law of total variance conditional on $x$. Normal–normal: $\operatorname{Var}(\tilde x \mid \mu) = \sigma^2$ and $\mathbb E[\tilde x \mid \mu] = \mu$ with posterior variance $\tau_n^2$, so the predictive variance is $\sigma^2 + \tau_n^2$.
</details>

<details><summary>CP.12</summary>

The joint posterior is $\propto \sigma^{-n-2}\exp\big(-\frac{(n-1)s^2 + n(\mu - \bar x)^2}{2\sigma^2}\big)$. Integrate out $\sigma^2$ (an inverse-gamma integral): $p(\mu \mid x) \propto \big((n-1)s^2 + n(\mu - \bar x)^2\big)^{-n/2} \propto \big(1 + \frac{1}{n-1}\frac{(\mu - \bar x)^2}{s^2/n}\big)^{-n/2}$, the $t_{n-1}$ density for $(\mu - \bar x)/(s/\sqrt n)$.
</details>

<details><summary>CP.13</summary>

Sum $\binom{30}{k}0.1^k0.9^{30-k}$ over the $k$ whose interval $(\mathrm{Beta}_{0.025}(k + ½, 30 - k + ½), \mathrm{Beta}_{0.975}(\cdot))$ contains 0.1, setting the lower end to 0 when $k = 0$: 0.932. The uniform-prior interval gives 0.974. Both are far better than Wald's 0.809; Bayesian intervals with sensible priors often have good frequentist properties.
</details>

<details><summary>CP.14</summary>

```python
import numpy as np
rng = np.random.default_rng(1); P = np.array([.5, .55, .6]); T = 2000
def run(ts):
    s, f, n, w, reg = np.ones(3), np.ones(3), np.zeros(3), np.zeros(3), 0.0
    for t in range(T):
        if ts: a = np.argmax(rng.beta(s, f))
        else: a = rng.integers(3) if rng.random() < .1 or t < 3 else np.argmax(w / np.maximum(n, 1))
        x = rng.random() < P[a]; s[a] += x; f[a] += 1 - x; n[a] += 1; w[a] += x; reg += P.max() - P[a]
    return reg
print(np.mean([run(True) for _ in range(200)]), np.mean([run(False) for _ in range(200)]))
```
With 200 runs: Thompson about 29, ε-greedy about 33. The gap grows with the horizon: ε-greedy keeps exploring at a fixed rate (regret linear in $T$), while Thompson's exploration fades as the posteriors separate (regret logarithmic in $T$).
</details>

# Exercises — Point estimation: bias, variance and consistency

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### PE.1 🟢 Bias of a plug-in
Show that $\bar X^2$ is a biased estimator of $\mu^2$ and find an unbiased one.

### PE.2 🟢 Combining two estimates
$\hat\theta_1$ and $\hat\theta_2$ are independent and unbiased with variances $\sigma_1^2$ and $\sigma_2^2$. Find the weight $w$ minimising the variance of $w\hat\theta_1 + (1-w)\hat\theta_2$, and the resulting variance.

### PE.3 🟢 Poisson
$X_1, \dots, X_{25}$ are i.i.d. Poisson($\lambda$). Find the method-of-moments estimator of $\lambda$ from the first moment, and its variance at $\lambda = 4$. Give a second method-of-moments estimator using the variance. Which would you use?

### PE.4 🟡 The uniform, from scratch
Derive $\mathbb E M$ and $\operatorname{Var}M$ for $M = \max_i X_i$, $X_i$ i.i.d. Uniform$(0, \theta)$, and confirm the MSE column of the table in section 4(a).

### PE.5 🟡 Uniform on an interval
$X_i$ i.i.d. Uniform$(\theta - \tfrac12, \theta + \tfrac12)$. Compare $\bar X$ with the midrange $(\min X_i + \max X_i)/2$. Which has smaller variance for large $n$?

### PE.6 🟡 Shrinking a mean
For $X_i$ i.i.d. with mean $\mu$ and variance $\sigma^2$, find the MSE of $c\bar X$. For which $\mu$ does $c = 0.9$ beat $\bar X$ when $\sigma^2/n = 1$?

### PE.7 🟣 Consistent but not in MSE
Construct a consistent estimator of $\mu$ whose MSE is infinite for every $n$.

### PE.8 🟣 The median of a Cauchy
The sample mean of Cauchy data has the same Cauchy distribution as one observation. Show the sample median is consistent for the centre, and find its asymptotic variance.

### PE.9 🟡 The discrete tank problem
$k$ serial numbers are drawn without replacement from $\{1, \dots, N\}$. Show $P(M \le m) = \binom mk/\binom Nk$, and use $\sum_{m=k}^N \binom mk = \binom{N+1}{k+1}$ to show $\mathbb E M = k(N+1)/(k+1)$.

### PE.10 🟡 Mean or median for a mixture
Data come from $0.9\,N(0, 1) + 0.1\,N(0, 25)$ (10% of measurements are 5 times noisier). Find the asymptotic variance of the mean and of the median. Which is better?

### PE.11 🟣 Stein's lemma
Prove Stein's lemma for $Z \sim N(\theta, 1)$ and a differentiable $h$ with $\mathbb E|h'(Z)| < \infty$ and $h(z)\phi(z - \theta) \to 0$ as $|z| \to \infty$. Use it to show $\mathbb E(Z - \theta)^3 = 0$ and $\mathbb E(Z - \theta)^4 = 3$.

### PE.12 🔴 James–Stein at zero
Show that at $\theta = 0$ the James–Stein risk is exactly 2 for every $d \ge 3$. Then show that the positive-part estimator $\max(0, 1 - (d-2)/\|X\|^2)X$ has strictly smaller risk.

### PE.13 🔁 The Laplace median
For the Laplace density $\frac{1}{2b}e^{-|x - \mu|/b}$, use Theorem 5 to find the median's asymptotic variance, and compare with the mean's. Which loss from <a href="/math/statistics/choosing-a-loss/">choosing a loss</a> does the median minimise?

### PE.14 💻 Efron–Morris shrinkage
Simulate 18 "players" with true batting averages $p_j \sim N(0.265, 0.03^2)$ and 45 at-bats each. Compare the total squared error of the raw averages with the James–Stein estimate shrunk toward the grand mean.

---

## Solutions

<details><summary>PE.1</summary>

$\mathbb E\bar X^2 = \operatorname{Var}\bar X + (\mathbb E\bar X)^2 = \sigma^2/n + \mu^2$. Since $\mathbb E S^2 = \sigma^2$, $\bar X^2 - S^2/n$ is unbiased (and can be negative, which is a hint that unbiasedness isn't everything).

</details>

<details><summary>PE.2</summary>

$\operatorname{Var} = w^2\sigma_1^2 + (1-w)^2\sigma_2^2$, minimised at $w = \sigma_2^2/(\sigma_1^2 + \sigma_2^2)$, i.e. weights proportional to $1/\sigma_j^2$. The variance is $(1/\sigma_1^2 + 1/\sigma_2^2)^{-1}$: precisions add. This is inverse-variance weighting, used in meta-analysis and in the Kalman filter.

</details>

<details><summary>PE.3</summary>

$\hat\lambda = \bar X$, with variance $\lambda/n = 4/25 = 0.16$. Since $\operatorname{Var}X = \lambda$ too, $\tilde\lambda = S^2$ is another moment estimator. Use $\bar X$: $\operatorname{Var}S^2 \approx (\lambda + 2\lambda^2)/n$ (Proposition 8 of the sampling chapter with $\kappa = 1/\lambda$), which is much larger. Method-of-moments estimators aren't unique, and the choice of moments matters.

</details>

<details><summary>PE.4</summary>

$P(M \le x) = \prod_i P(X_i \le x) = (x/\theta)^n$, so the density is $nx^{n-1}/\theta^n$ on $[0, \theta]$. $\mathbb E M = \int_0^\theta x \cdot nx^{n-1}/\theta^n dx = n\theta/(n+1)$; $\mathbb E M^2 = n\theta^2/(n+2)$. $\operatorname{Var}M = \frac{n\theta^2}{n+2} - \frac{n^2\theta^2}{(n+1)^2} = \frac{n\theta^2}{(n+1)^2(n+2)}$. MSE of $M$: $\frac{\theta^2}{(n+1)^2} + \frac{n\theta^2}{(n+1)^2(n+2)} = \frac{2\theta^2}{(n+1)(n+2)}$. For $\frac{n+1}{n}M$: variance $\frac{(n+1)^2}{n^2}\operatorname{Var}M = \frac{\theta^2}{n(n+2)}$. At $n = 10$, $\theta = 1$: $2/132 = 0.0152$, $1/120 = 0.00833$, and $2\bar X$: $4 \cdot \frac{1}{12 \cdot 10} = 0.0333$.

</details>

<details><summary>PE.5</summary>

$\operatorname{Var}\bar X = \frac{1}{12n}$. The min and max of $n$ uniforms on an interval of length 1 each have variance $\frac{n}{(n+1)^2(n+2)}$, and their covariance is $\frac{1}{(n+1)^2(n+2)}$, so the midrange has variance $\frac{1}{2}\cdot\frac{n + 1}{(n+1)^2(n+2)} = \frac{1}{2(n+1)(n+2)}$, of order $1/n^2$. The midrange wins by a factor growing like $n$: for bounded-support families, the extremes carry the information.

</details>

<details><summary>PE.6</summary>

MSE $= c^2\sigma^2/n + (1-c)^2\mu^2$. With $\sigma^2/n = 1$, $c = 0.9$: $0.81 + 0.01\mu^2 < 1$ iff $\mu^2 < 19$, i.e. $|\mu| < 4.36$. Shrinkage helps near the shrinkage point and hurts far from it, which is why in one dimension no fixed shrinkage dominates.

</details>

<details><summary>PE.7</summary>

Let $\hat\mu_n = \bar X_n$ with probability $1 - 1/n$ and $\bar X_n + C$ with probability $1/n$, where $C$ is an independent Cauchy variable. Then $P(|\hat\mu_n - \mu| > \varepsilon) \le P(|\bar X_n - \mu| > \varepsilon) + 1/n \to 0$, but $\mathbb E(\hat\mu_n - \mu)^2 = \infty$. Convergence in probability doesn't control moments.

</details>

<details><summary>PE.8</summary>

The Cauchy density $\frac{1}{\pi(1 + (x - \theta)^2)}$ is continuous and positive at the median $\theta$ with $f(\theta) = 1/\pi$, so Theorem 5 gives $\sqrt n(\hat m - \theta) \to N(0, \pi^2/4)$. Consistency follows. The mean fails because the Cauchy has no mean; the median needs no moments at all.

</details>

<details><summary>PE.9</summary>

$M \le m$ iff all $k$ draws are in $\{1, \dots, m\}$: $\binom mk$ of the $\binom Nk$ equally likely subsets. So $P(M = m) = \binom{m-1}{k-1}/\binom Nk$, and $m\binom{m-1}{k-1} = k\binom mk$, so $\mathbb E M = \frac{k}{\binom Nk}\sum_{m=k}^N\binom mk = \frac{k\binom{N+1}{k+1}}{\binom Nk} = \frac{k(N+1)}{k+1}$. Hence $\frac{k+1}{k}M - 1$ is unbiased.

</details>

<details><summary>PE.10</summary>

Variance of the mixture: $0.9 + 0.1 \cdot 25 = 3.4$, so $\operatorname{Var}\bar X = 3.4/n$. Density at 0: $0.9\cdot\frac{1}{\sqrt{2\pi}} + 0.1\cdot\frac{1}{5\sqrt{2\pi}} = \frac{0.92}{\sqrt{2\pi}} = 0.367$, so the median's asymptotic variance is $\frac{1}{4 \cdot 0.367^2 n} = 1.86/n$. The median is almost twice as efficient: a little contamination ruins the mean. This is Tukey's 1960 example that launched robust statistics.

</details>

<details><summary>PE.11</summary>

$\mathbb E[(Z - \theta)h(Z)] = \int h(z)(z - \theta)\phi(z - \theta)dz = \int h(z)\big(-\frac{d}{dz}\phi(z - \theta)\big)dz = [-h\phi]_{-\infty}^\infty + \int h'(z)\phi(z - \theta)dz = \mathbb E h'(Z)$. With $h(z) = (z - \theta)^2$: $\mathbb E(Z - \theta)^3 = 2\mathbb E(Z - \theta) = 0$. With $h(z) = (z - \theta)^3$: $\mathbb E(Z - \theta)^4 = 3\mathbb E(Z - \theta)^2 = 3$.

</details>

<details><summary>PE.12</summary>

At $\theta = 0$, $\|X\|^2 \sim \chi^2_d$ and $\mathbb E\|X\|^{-2} = 1/(d-2)$ (exercise SD.10 of the sampling chapter), so the risk is $d - (d-2)^2/(d-2) = 2$. For the positive part: on the event $A = \{\|X\|^2 < d - 2\}$ the JS factor $1 - (d-2)/\|X\|^2$ is negative. Write $\hat\theta_{JS} = fX$ and $\hat\theta_+ = f^+X$. Then $\|fX - \theta\|^2 - \|f^+X - \theta\|^2 = (f^2 - f_+^2)\|X\|^2 - 2(f - f^+)X^\top\theta$, which on $A$ equals $f^2\|X\|^2 - 2fX^\top\theta$. Conditional on $\|X\|$, the direction of $X$ given $A$ tilts toward $\theta$ ($\mathbb E[X^\top\theta \mid \|X\|] \ge 0$ by symmetry of the noise), and $f < 0$, so this difference has positive expectation. Hence the positive part strictly improves the risk.

</details>

<details><summary>PE.13</summary>

$f(\mu) = 1/(2b)$, so $\operatorname{Var}(\text{median}) \approx b^2/n$; the mean has $\operatorname{Var}X/n = 2b^2/n$. The median is twice as efficient here, and it is the MLE for the Laplace location: the Laplace log-likelihood is $-\sum|x_i - \mu|/b$, so maximising it minimises absolute error.

</details>

<details><summary>PE.14</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
R, J, n = 20000, 18, 45
p = rng.normal(0.265, 0.03, (R, J)); h = rng.binomial(n, np.clip(p, 0.01, 0.99)) / n
sig2 = 0.265 * 0.735 / n                        # sampling variance of one average
gm = h.mean(1, keepdims=True)
B = (J - 3) * sig2 / ((h - gm) ** 2).sum(1, keepdims=True)
js = gm + np.maximum(0, 1 - B) * (h - gm)
print(((h - p) ** 2).sum(1).mean(), ((js - p) ** 2).sum(1).mean())
```

Total squared error drops from about 0.078 to 0.022, a factor of 3.6. The sampling SD of one average, $\sqrt{0.265 \cdot 0.735/45} = 0.066$, is twice the true spread 0.03 between players, so most of what you see in early-season averages is noise, and shrinking them about three-quarters of the way to the mean is right. Efron and Morris found the same with real 1970 data.

</details>

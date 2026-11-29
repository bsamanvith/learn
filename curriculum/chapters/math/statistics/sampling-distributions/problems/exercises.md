# Exercises — Populations, samples and sampling distributions

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SD.1 🟢 Standard errors
(a) 64 measurements have SD 12. What is the SE of their mean? (b) A model gets 830 of 1,000 test questions right. What is the SE of its accuracy?

### SD.2 🟢 Degrees of freedom
For each statistic, name its exact distribution when the data are i.i.d. $N(\mu, \sigma^2)$: (a) $\sqrt n(\bar X - \mu)/\sigma$; (b) $\sum_i (X_i - \mu)^2/\sigma^2$; (c) $\sum_i (X_i - \bar X)^2/\sigma^2$; (d) $\sqrt n(\bar X - \mu)/S$.

### SD.3 🟢 How big a poll?
How many people must a poll survey so that the SE of a proportion is at most 1 point, whatever the true proportion?

### SD.4 🟡 Exact vs CLT
$X_1, \dots, X_{10}$ are i.i.d. Poisson(2). Find the exact distribution of $\sum X_i$, and compare $P(\bar X \ge 3)$ exactly and by the CLT (with and without a continuity correction).

### SD.5 🟢 Table lookup
Find $P(\chi^2_{10} > 18.31)$ and $P(t_{10} > 2.228)$ from tables or software. Why are these numbers so round?

### SD.6 🟡 Kurtosis and the variance
Use Proposition 8 to find $\operatorname{Var}S^2$ for $n = 20$ exponential(1) observations, and compare with the normal case. What does this imply for the width a correct interval for $\sigma^2$ should have?

### SD.7 🟣 The χ² density
Derive the density of $\chi^2_2$ directly from the joint density of $(Z_1, Z_2)$ in polar coordinates. Which familiar distribution is it?

### SD.8 🟡 Sampling from five numbers
A population is $\{1, 2, 3, 4, 5\}$. Find the variance of the mean of a simple random sample of 4, (a) from the finite population correction and (b) by listing all samples.

### SD.9 🟡 Comparing variances
Two Gaussian samples of sizes 5 and 11 give $s_1^2 = 9$ and $s_2^2 = 2.5$. Test $\sigma_1 = \sigma_2$ at level 0.05 (one-sided, alternative $\sigma_1 > \sigma_2$) using the $F$ distribution ($F_{4,10}$ has 95% point 3.48). Why should you hesitate to trust this test?

### SD.10 🟣 Mean of 1/χ²
Show that $\mathbb E(1/V) = 1/(\nu - 2)$ for $V \sim \chi^2_\nu$, $\nu > 2$, and hence $\operatorname{Var}t_\nu = \nu/(\nu - 2)$.

### SD.11 🟣 The variance of S²
Prove Proposition 8. (Hint: take $\mu = 0$; write $(n-1)S^2 = \sum_i X_i^2 - n\bar X^2$, or use the U-statistic form, and compute $\mathbb E[(n-1)^2S^4]$ term by term.)

### SD.12 🟡 Delta method for a ratio
Two independent Poisson counts $X \sim$ Poisson($\lambda_1 T$), $Y \sim$ Poisson($\lambda_2 T$) give the rate ratio $\hat\rho = X/Y$. Use the bivariate delta method to show $\operatorname{se}(\log\hat\rho) \approx \sqrt{1/X + 1/Y}$.

### SD.13 🔁 The t from a rotation
Using only the rotation argument of Theorem 3, show that for Gaussian data the residual vector $X - \bar X\mathbf 1$ is independent of $\bar X$, not merely its length. What does this say about the sample skewness?

### SD.14 💻 Coverage under non-normality
Simulate the coverage of the nominal 95% $t$-interval for the mean and the χ² interval for the variance, for samples of size 10, 30 and 100 from a log-normal population ($\log X \sim N(0, 1)$). Which one gets better with $n$?

---

## Solutions

<details><summary>SD.1</summary>

(a) $12/\sqrt{64} = 1.5$. (b) $\sqrt{0.83 \cdot 0.17/1000} = 0.0119$, about 1.2 points.

</details>

<details><summary>SD.2</summary>

(a) $N(0, 1)$. (b) $\chi^2_n$: $n$ independent squared standard normals. (c) $\chi^2_{n-1}$ (Theorem 3). (d) $t_{n-1}$.

</details>

<details><summary>SD.3</summary>

$\sqrt{p(1-p)/n} \le \sqrt{0.25/n} \le 0.01$ needs $n \ge 2500$. The worst case is $p = 1/2$.

</details>

<details><summary>SD.4</summary>

Sums of independent Poissons are Poisson, so $\sum X_i \sim$ Poisson(20). $P(\bar X \ge 3) = P(\text{Poisson}(20) \ge 30) = 0.0218$. CLT: $\bar X \approx N(2, 0.2)$, so $P(\bar X \ge 3) \approx P(Z \ge 1/\sqrt{0.2}) = P(Z \ge 2.236) = 0.0127$. With continuity correction, $P(\sum \ge 29.5) \approx P(Z \ge 9.5/\sqrt{20}) = P(Z \ge 2.124) = 0.0168$. Both underestimate the right tail of a right-skewed sum, as in the hook.

</details>

<details><summary>SD.5</summary>

0.0500 and 0.0250. They are the tabulated 95% point of $\chi^2_{10}$ and 97.5% point of $t_{10}$, which is how tables are built.

</details>

<details><summary>SD.6</summary>

Exponential: $\operatorname{Var}S^2 = 2/19 + 6/20 = 0.405$; normal: $2/19 = 0.105$, nearly four times smaller. So the SD of $S^2$ is about twice what the χ² formula assumes, and a correct interval for $\sigma^2$ must be about twice as wide; the χ² interval's 73% coverage in the text is the result of using one that's too narrow.

</details>

<details><summary>SD.7</summary>

$P(Z_1^2 + Z_2^2 \le v) = \int_0^{2\pi}\int_0^{\sqrt v}\frac{1}{2\pi}e^{-r^2/2}r\,dr\,d\theta = 1 - e^{-v/2}$. So $\chi^2_2$ is exponential with mean 2 (rate 1/2), matching Proposition 2 with $k = 2$: $f_2(v) = \frac12 e^{-v/2}$.

</details>

<details><summary>SD.8</summary>

$\mu = 3$, $\sigma^2 = \frac15(4 + 1 + 0 + 1 + 4) = 2$. (a) $\frac{2}{4}\cdot\frac{5-4}{5-1} = 0.125$. (b) The five samples of 4 omit one value each, with means $14/4, 13/4, 12/4, 11/4, 10/4$, i.e. $3.5, 3.25, 3, 2.75, 2.5$, whose variance is $\frac15(0.25 + 0.0625 + 0 + 0.0625 + 0.25) = 0.125$.

</details>

<details><summary>SD.9</summary>

$F = 9/2.5 = 3.6$ on $(4, 10)$ degrees of freedom exceeds 3.48, so reject at 5% (barely). But the $F$-test of variances relies on normality through the kurtosis (Proposition 8): with heavy-tailed data its size can be several times 0.05. With samples this small you can't check normality either. Levene's test or a permutation test is safer.

</details>

<details><summary>SD.10</summary>

$\mathbb E(1/V) = \int_0^\infty v^{-1}\frac{v^{\nu/2-1}e^{-v/2}}{2^{\nu/2}\Gamma(\nu/2)}dv = \frac{2^{\nu/2-1}\Gamma(\nu/2 - 1)}{2^{\nu/2}\Gamma(\nu/2)} = \frac{1}{2(\nu/2 - 1)} = \frac{1}{\nu-2}$, using $\Gamma(x+1) = x\Gamma(x)$; the integral converges only for $\nu > 2$. Then $\mathbb E T^2 = \nu\,\mathbb E Z^2\,\mathbb E(1/V) = \nu/(\nu-2)$, and $\mathbb E T = 0$ by symmetry (for $\nu > 1$).

</details>

<details><summary>SD.11</summary>

Take $\mu = 0$, $\sigma^2 = 1$, and $m_4 = \mathbb E X^4 = 3 + \kappa$. Write $Q = \sum_i X_i^2 - \frac1n(\sum_i X_i)^2 = \frac{n-1}{n}\sum_i X_i^2 - \frac1n\sum_{i \ne j}X_iX_j$. The two sums are uncorrelated: every term of the covariance, $\mathbb E[X_i^2X_jX_k]$ with $j \ne k$, contains at least one factor $X_j$ or $X_k$ that appears exactly once, and so has mean zero. $\operatorname{Var}\sum X_i^2 = n(m_4 - 1)$; $\operatorname{Var}\sum_{i\ne j}X_iX_j = 2n(n-1)$ (each unordered pair appears twice and pairs are uncorrelated). So $\operatorname{Var}Q = \frac{(n-1)^2}{n^2}n(m_4 - 1) + \frac{1}{n^2}2n(n-1) = \frac{(n-1)^2(m_4 - 1)}{n} + \frac{2(n-1)}{n}$. Divide by $(n-1)^2$: $\operatorname{Var}S^2 = \frac{m_4 - 1}{n} + \frac{2}{n(n-1)} = \frac{2 + \kappa}{n} + \frac{2}{n(n-1)} = \frac{\kappa}{n} + \frac{2}{n-1}$. Scale back by $\sigma^4$.

</details>

<details><summary>SD.12</summary>

$\log\hat\rho = \log X - \log Y$. For a Poisson count with mean $m$, the delta method gives $\operatorname{Var}\log X \approx m/m^2 = 1/m$. The two logs are independent, so $\operatorname{Var}\log\hat\rho \approx 1/(\lambda_1T) + 1/(\lambda_2T)$; plug in the counts: $\sqrt{1/X + 1/Y}$. (With the bivariate form: $\nabla = (1/X, -1/Y)$, $\Sigma = \operatorname{diag}(X, Y)$.)

</details>

<details><summary>SD.13</summary>

In the rotated coordinates $X - \bar X\mathbf 1 = \sigma Q^\top(0, W_2, \dots, W_n)^\top$, a function of $(W_2, \dots, W_n)$, which is independent of $W_1$ and hence of $\bar X$. So any function of the residuals is independent of $\bar X$: the sample skewness $\frac{1}{n}\sum(X_i - \bar X)^3/S^3$, the sample kurtosis, the order of the residuals and so on.

</details>

<details><summary>SD.14</summary>

```python
import numpy as np
from scipy import stats
rng = np.random.default_rng(0)
mu, s2 = np.exp(0.5), (np.e - 1) * np.e     # mean and variance of the log-normal
for n in [10, 30, 100]:
    X = np.exp(rng.standard_normal((50000, n)))
    m, s = X.mean(1), X.std(1, ddof=1); q = stats.t.ppf(0.975, n - 1)
    t_cov = np.mean(np.abs(m - mu) <= q * s / np.sqrt(n))
    lo, hi = stats.chi2.ppf([0.025, 0.975], n - 1)
    v_cov = np.mean(((n - 1) * s**2 / hi <= s2) & (s2 <= (n - 1) * s**2 / lo))
    print(n, round(t_cov, 3), round(v_cov, 3))
```

The $t$-interval's coverage climbs toward 0.95 (about 0.84, 0.88, 0.92): the CLT is slow for a skewed population but it gets there. The χ² variance interval gets *worse* (about 0.51, 0.41, 0.34): the log-normal's excess kurtosis is about 111, so the true SD of $S^2$ is about $\sqrt{113/2} \approx 7.5$ times what the χ² formula assumes, and growing $n$ only shrinks the wrong interval around the right centre.

</details>

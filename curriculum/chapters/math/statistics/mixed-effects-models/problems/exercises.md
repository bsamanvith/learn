# Exercises — Mixed-effects models

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### ME.1 🟢 Intra-class correlation
A random-intercept model has $\tau = 25$ and $\sigma = 26$. What is the correlation between two measurements on the same subject? Between two subjects?

### ME.2 🟢 Shrinkage weights
With $\tau^2 = 4$ and $\sigma^2 = 1$, find the BLUP weight $w_i$ for a group with $m = 4$ observations and for one with $m = 1$. Which is pulled more towards $\hat\mu$?

### ME.3 🟢 Design effects
Compute the design effect and the factor by which the naive standard error is too small for (a) $m = 10$, $\rho = 0.05$; (b) $m = 30$, $\rho = 0.05$; (c) $m = 100$, $\rho = 0.01$.

### ME.4 🟡 The marginal covariance
For a random intercept and slope with $Z_i = [\mathbf 1, t]$ and $\Psi = \begin{pmatrix}\psi_{00} & \psi_{01}\\ \psi_{01} & \psi_{11}\end{pmatrix}$, find $\operatorname{Var}(y_{it})$ and $\operatorname{Cov}(y_{is}, y_{it})$. How does the variance change with $t$?

### ME.5 🟡 Two-stage analysis
In a balanced design with days $t = 0, \dots, 9$, show that each subject's least-squares slope has variance $\psi_{11} + \sigma^2/S_{tt}$. Evaluate it for $\psi_{11} = 36$, $\sigma = 26$, and find the standard error of the mean of 18 such slopes.

### ME.6 🟡 Sherman–Morrison
Verify the inverse of $V_i = \sigma^2I + \tau^2\mathbf 1\mathbf 1^\top$ given in the text, and use it to derive the BLUP weight $w_i$.

### ME.7 🟡 Weighted mean
For the random-intercept model with unequal group sizes, show that the GLS estimate of $\mu$ weights group means by $1/(\tau^2 + \sigma^2/m_i)$. What happens as $\tau^2 \to 0$ and as $\tau^2 \to \infty$?

### ME.8 🟡 Within and between
Pupils' scores $y_{ij}$ depend on family income $x_{ij}$, and schools in richer areas are also better: $b_i = \gamma\bar x_i + u_i$. Show that a random-intercept model that ignores $\gamma$ gives a biased estimate of the income effect, and that adding $\bar x_i$ as a covariate fixes it.

### ME.9 🟣 Henderson's equations
Show that maximising $\log p(y \mid b) + \log p(b)$ over $(\beta, b)$ gives Henderson's mixed-model equations, and that their solution has $\hat\beta = \hat\beta_{\mathrm{GLS}}$ and $\hat b = \Psi Z^\top V^{-1}(y - X\hat\beta)$.

### ME.10 🟣 REML for one sample
For $y_i \sim N(\mu, \sigma^2)$ iid, show that the REML estimate of $\sigma^2$ is $\frac{1}{n - 1}\sum(y_i - \bar y)^2$.

### ME.11 🟣 GLS equals OLS
Show that if the column space of $X$ is invariant under $V$ ($VX = XA$ for some $A$), then $\hat\beta_{\mathrm{GLS}} = \hat\beta_{\mathrm{OLS}}$. Explain why the balanced sleep study satisfies this.

### ME.12 🔴 Boundary test
Explain why, when testing $\tau^2 = 0$ in a random-intercept model, the likelihood ratio statistic is 0 about half the time under the null. What is the 5% critical value?

### ME.13 🔁 Empirical Bayes
Show that the random-intercept BLUP with $\mu$, $\tau^2$, $\sigma^2$ estimated is an empirical Bayes estimator in the sense of [empirical Bayes](/math/statistics/empirical-bayes/). What does the hierarchical model add?

### ME.14 💻 Coverage
Simulate 20 clusters of 10 with $\rho = 0.2$ and check the coverage of the naive interval for the mean against the predicted $2\Phi(1.96/\sqrt{\mathrm{deff}}) - 1$. Then compute a cluster-aware interval from the 20 cluster means and check its coverage.

---

## Solutions

<details><summary>ME.1</summary>

$\rho = 625/(625 + 676) = 0.48$ within a subject; 0 between subjects, since their random effects and errors are independent.
</details>

<details><summary>ME.2</summary>

$w = 4/(4 + 1/4) = 0.941$ for $m = 4$; $w = 4/5 = 0.8$ for $m = 1$. The single-observation group is pulled more.
</details>

<details><summary>ME.3</summary>

(a) 1.45, SE too small by 1.20. (b) 2.45, by 1.57. (c) 1.99, by 1.41. A tiny correlation matters when clusters are large.
</details>

<details><summary>ME.4</summary>

$\operatorname{Var}(y_{it}) = \psi_{00} + 2t\psi_{01} + t^2\psi_{11} + \sigma^2$, and $\operatorname{Cov}(y_{is}, y_{it}) = \psi_{00} + (s + t)\psi_{01} + st\psi_{11}$ for $s \ne t$. The variance is quadratic in $t$, growing away from its minimum at $t = -\psi_{01}/\psi_{11}$: subjects fan out over time.
</details>

<details><summary>ME.5</summary>

The slope is $\hat\beta_{1i} = \sum_t(t - \bar t)y_{it}/S_{tt} = \beta_1 + b_{1i} + \sum_t(t - \bar t)\varepsilon_{it}/S_{tt}$, with variance $\psi_{11} + \sigma^2/S_{tt}$. With $S_{tt} = 82.5$: $36 + 676/82.5 = 44.19$, and the mean of 18 has SE $\sqrt{44.19/18} = 1.57$.
</details>

<details><summary>ME.6</summary>

Multiply: $(\sigma^2I + \tau^2\mathbf 1\mathbf 1^\top)\cdot\frac{1}{\sigma^2}(I - c\mathbf 1\mathbf 1^\top)$ with $c = \tau^2/(\sigma^2 + m\tau^2)$ gives $I + \frac{1}{\sigma^2}\big(\tau^2 - c\sigma^2 - cm\tau^2\big)\mathbf 1\mathbf 1^\top = I$. Then $\hat b_i = \tau^2\mathbf 1^\top V_i^{-1}(y_i - \mu\mathbf 1) = \frac{\tau^2}{\sigma^2}\big(m - cm^2\big)(\bar y_i - \mu) = \frac{m\tau^2}{\sigma^2 + m\tau^2}(\bar y_i - \mu)$, which is $w_i(\bar y_i - \mu)$.
</details>

<details><summary>ME.7</summary>

$X_i = \mathbf 1$, and $\mathbf 1^\top V_i^{-1}\mathbf 1 = m_i/(\sigma^2 + m_i\tau^2) = 1/(\tau^2 + \sigma^2/m_i)$, $\mathbf 1^\top V_i^{-1}y_i = \bar y_i/(\tau^2 + \sigma^2/m_i)$. As $\tau^2 \to 0$ weights are proportional to $m_i$ (the grand mean of all observations); as $\tau^2 \to \infty$ every group gets equal weight.
</details>

<details><summary>ME.8</summary>

The model's random intercept is assumed independent of $x$, but here $\operatorname{Cov}(b_i, x_{ij}) = \gamma\operatorname{Cov}(\bar x_i, x_{ij}) \ne 0$. GLS mixes the within-school slope ($\beta$) with the between-school slope ($\beta + \gamma$), so it is biased towards $\beta + \gamma$. Adding $\bar x_i$ as a covariate absorbs $\gamma\bar x_i$; the coefficient of $x_{ij}$ then equals the within-school estimate, which is unbiased for $\beta$ (Mundlak 1978).
</details>

<details><summary>ME.9</summary>

The objective is $-\frac{1}{2\sigma^2}\lVert y - X\beta - Zb\rVert^2 - \frac12 b^\top\Psi_{\mathrm{blk}}^{-1}b$. Setting gradients to 0 gives the two rows of the system. From the second, $\hat b = (Z^\top Z + \sigma^2\Psi^{-1})^{-1}Z^\top(y - X\hat\beta)$. By Woodbury, $(Z^\top Z + \sigma^2\Psi^{-1})^{-1}Z^\top = \Psi Z^\top(Z\Psi Z^\top + \sigma^2I)^{-1} = \Psi Z^\top V^{-1}$. Substituting into the first row, $X^\top(y - X\hat\beta - Z\hat b) = X^\top(I - Z\Psi Z^\top V^{-1})(y - X\hat\beta) = \sigma^2X^\top V^{-1}(y - X\hat\beta) = 0$, the GLS normal equations.
</details>

<details><summary>ME.10</summary>

Here $X = \mathbf 1$, $V = \sigma^2I$, so $\ell_R = -\frac12\big(n\log\sigma^2 + \log(n/\sigma^2) + \sum(y_i - \bar y)^2/\sigma^2\big) = -\frac{n - 1}{2}\log\sigma^2 - \frac{S}{2\sigma^2} + \text{const}$. Maximising gives $\hat\sigma^2 = S/(n - 1)$.
</details>

<details><summary>ME.11</summary>

If $VX = XA$ then $V^{-1}X = XA^{-1}$, so $X^\top V^{-1}X = A^{-\top}X^\top X$ and $X^\top V^{-1}y = A^{-\top}X^\top y$; the $A^{-\top}$ cancels. In the balanced study every block of $V$ is $Z_i\Psi Z_i^\top + \sigma^2I$ with $Z_i = X_i$, so $V_iX_i = X_i(\Psi X_i^\top X_i + \sigma^2I)$.
</details>

<details><summary>ME.12</summary>

When the between-group mean square falls below the within-group one, which happens with probability about $\frac12$ for large samples under the null, the likelihood is maximised at $\tau^2 = 0$ and the statistic is 0. Otherwise it is asymptotically $\chi^2_1$. The null law is $\frac12\chi^2_0 + \frac12\chi^2_1$ and the 5% critical value is the 90% point of $\chi^2_1$, 2.71.
</details>

<details><summary>ME.13</summary>

$\hat b_i + \hat\mu = \hat\mu + \frac{\hat\tau^2}{\hat\tau^2 + \hat\sigma^2/m_i}(\bar y_i - \hat\mu)$: the posterior mean under the prior $N(\mu, \tau^2)$ with hyperparameters estimated from the marginal likelihood, which is empirical Bayes. A hierarchical model puts a prior on $\tau^2$ and averages over it, so its intervals include the uncertainty in $\tau^2$, which matters when there are few groups.
</details>

<details><summary>ME.14</summary>

```python
import numpy as np
r = np.random.default_rng(6); naive = clus = 0; R = 20000
for _ in range(R):
    x = np.sqrt(0.2) * r.standard_normal((20, 1)) + np.sqrt(0.8) * r.standard_normal((20, 10))
    naive += abs(x.mean()) < 1.96 * x.std(ddof=1) / np.sqrt(200)
    cm = x.mean(1); clus += abs(cm.mean()) < 2.093 * cm.std(ddof=1) / np.sqrt(20)  # t with 19 df
print(naive / R, clus / R)
```
The naive coverage is about 0.754 (predicted 0.759); the interval from cluster means, with a $t_{19}$ quantile, covers about 95%.
</details>

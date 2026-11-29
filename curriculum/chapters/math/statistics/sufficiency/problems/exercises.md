# Exercises — Sufficiency and the Rao–Blackwell theorem

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SU.1 🟢 Poisson
Use the factorisation theorem to find a sufficient statistic for a Poisson sample. Show directly that $X$ given $T = t$ is multinomial$(t; 1/n, \dots, 1/n)$, free of $\lambda$.

### SU.2 🟢 An exponential rate
For $X_i \sim \mathrm{Exp}(\lambda)$, $T = \sum X_i \sim \mathrm{Gamma}(n, \lambda)$. Show $\mathbb E[1/T] = \lambda/(n-1)$ and hence find the UMVUE of $\lambda$. With $n = 8$ and $T = 16$, compare it with the MLE.

### SU.3 🟢 The square of a proportion
From $n$ Bernoulli trials with $T$ successes, find the UMVUE of $p^2$. (Hint: start from $X_1X_2$.) Evaluate it for $n = 20$, $T = 6$ and compare with $\hat p^2$.

### SU.4 🟡 A normal probability
$X_i \sim N(\mu, 1)$. Rao–Blackwellise $\mathbf 1\{X_1 \le c\}$ on $\bar X$ to get the UMVUE of $\Phi(c - \mu)$. (Hint: $X_1 - \bar X$ is independent of $\bar X$.) Evaluate for $n = 16$, $\bar x = 1.2$, $c = 2$ and compare with the plug-in $\Phi(c - \bar x)$.

### SU.5 🟡 Minimal sufficiency for the normal
Use the ratio criterion to show $(\sum X_i, \sum X_i^2)$ is minimal sufficient for $N(\mu, \sigma^2)$.

### SU.6 🟡 A location family with two statistics
For $X_i \sim \mathrm{Uniform}(\theta, \theta + 1)$, show $(\min X_i, \max X_i)$ is minimal sufficient. Show it is not complete by finding a non-zero function with mean zero for every $\theta$.

### SU.7 🟡 Sufficient but not minimal
For Bernoulli data with $n = 2m$, is $(T_1, T_2)$, the numbers of successes in the first and second halves, sufficient? Minimal? What does Rao–Blackwellising $T_1/m$ on $T_1 + T_2$ give?

### SU.8 🟣 Rao–Blackwell for convex loss
Let $L(\theta, d)$ be convex in $d$. Use conditional Jensen to show $\mathbb E_\theta L(\theta, \mathbb E[\delta \mid T]) \le \mathbb E_\theta L(\theta, \delta)$.

### SU.9 🟣 Completeness of the Poisson
Show $T = \sum X_i$ is complete for a Poisson sample.

### SU.10 🟣 Basu for the normal
With $\sigma^2$ known, show $\bar X$ is complete sufficient for $\mu$ and $S^2$ is ancillary, and use Basu's theorem to conclude $\bar X \perp S^2$. Prove Basu's theorem: if $T$ is complete sufficient and $A$ ancillary, then for any set $B$, $g(T) = P(A \in B \mid T) - P(A \in B)$ has mean zero.

### SU.11 🟣 No information lost
Show that if $T$ is sufficient, the Fisher information in $T$ equals that in $X$. (Write $f_\theta(x) = g_\theta(T(x))h(x)$ and compare scores.)

### SU.12 🔴 The only unbiased estimator
From a single Poisson count $X$, show that any unbiased estimator $\delta$ of $e^{-2\lambda}$ must be $\delta(k) = (-1)^k$. Compute its MSE and that of $e^{-2X}$ at $\lambda = 2$.

### SU.13 🔁 Does the UMVUE reach Cramér–Rao?
For Poisson data, compare $\operatorname{Var}(1 - 1/n)^T$ with the Cramér–Rao bound for unbiased estimators of $e^{-\lambda}$, at $\lambda = 2$, $n = 10$. Is the bound attained? Why can't it be?

### SU.14 💻 Watch the variance fall
Simulate 100,000 Poisson samples with $\lambda = 2$ for $n = 2, 5, 10, 20, 50$. For each $n$, compute the variance of $\mathbf 1\{X_1 = 0\}$, of $(1 - 1/n)^T$, and the MSE of $e^{-\bar X}$. Plot them on a log scale against $n$. Which of the last two wins, and does it change with $n$?

---

## Solutions

<details><summary>SU.1</summary>

$\prod e^{-\lambda}\lambda^{x_i}/x_i! = e^{-n\lambda}\lambda^{\sum x_i}\cdot\prod(1/x_i!)$, so $T = \sum X_i$. Directly: $P(X = x \mid T = t) = \frac{\prod e^{-\lambda}\lambda^{x_i}/x_i!}{e^{-n\lambda}(n\lambda)^t/t!} = \frac{t!}{\prod x_i!}n^{-t}$, the multinomial with equal cell probabilities.
</details>

<details><summary>SU.2</summary>

$\mathbb E[1/T] = \int_0^\infty t^{-1}\frac{\lambda^n t^{n-1}e^{-\lambda t}}{(n-1)!}dt = \frac{\lambda^n(n-2)!}{(n-1)!\lambda^{n-1}} = \frac{\lambda}{n-1}$. So $(n-1)/T$ is unbiased and a function of the complete sufficient $T$: the UMVUE. With $n = 8$, $T = 16$: $7/16 = 0.4375$, against the MLE $n/T = 0.5$ (biased up by $n/(n-1)$).
</details>

<details><summary>SU.3</summary>

$\mathbb E X_1X_2 = p^2$. Given $T$, $P(X_1 = X_2 = 1 \mid T) = \frac{T(T-1)}{n(n-1)}$ (choose which $T$ of the $n$ positions are successes). So the UMVUE is $\frac{T(T-1)}{n(n-1)} = \frac{30}{380} = 0.079$, against $\hat p^2 = 0.09$.
</details>

<details><summary>SU.4</summary>

$X_1 = \bar X + (X_1 - \bar X)$ with $X_1 - \bar X \sim N(0, 1 - 1/n)$ independent of $\bar X$. So $P(X_1 \le c \mid \bar X) = \Phi\big((c - \bar X)/\sqrt{1 - 1/n}\big)$, unbiased and a function of the complete sufficient $\bar X$. Value $\Phi(0.8/0.968) = 0.796$, against the plug-in $\Phi(0.8) = 0.788$.
</details>

<details><summary>SU.5</summary>

$\log\frac{f(x)}{f(y)} = -\frac{1}{2\sigma^2}\big(\sum x_i^2 - \sum y_i^2\big) + \frac{\mu}{\sigma^2}\big(\sum x_i - \sum y_i\big)$. This is free of $(\mu, \sigma^2)$ iff both differences are zero, i.e. iff the two statistics agree.
</details>

<details><summary>SU.6</summary>

$f_\theta(x) = \mathbf 1\{\theta \le \min x_i\}\mathbf 1\{\max x_i \le \theta + 1\}$, i.e. the indicator of $\theta \in [\max x_i - 1, \min x_i]$. The ratio $f_\theta(x)/f_\theta(y)$ is free of $\theta$ iff these intervals coincide, iff both min and max agree. The range $R = \max - \min$ has a distribution free of $\theta$ (it is the range of $n$ uniforms on $(0, 1)$), so $g = R - \frac{n-1}{n+1}$ has mean zero for every $\theta$ but isn't zero: not complete.
</details>

<details><summary>SU.7</summary>

Yes: $T_1 + T_2$ is a function of $(T_1, T_2)$, so if $T = T_1 + T_2$ is sufficient, so is the pair (the conditional distribution of $X$ given the pair is uniform over the arrangements in each half). It isn't minimal, since $T$ is a function of it but not conversely. Given $T$, $T_1$ is hypergeometric with mean $T/2$, so $\mathbb E[T_1/m \mid T] = T/(2m) = \hat p$.
</details>

<details><summary>SU.8</summary>

Conditional Jensen: $L(\theta, \mathbb E[\delta \mid T]) \le \mathbb E[L(\theta, \delta) \mid T]$ pointwise, for each fixed $\theta$. Take expectations of both sides and use the tower property.
</details>

<details><summary>SU.9</summary>

$T \sim \mathrm{Poisson}(n\lambda)$. $\mathbb E_\lambda g(T) = e^{-n\lambda}\sum_k g(k)(n\lambda)^k/k! = 0$ for all $\lambda > 0$ means the power series $\sum_k\frac{g(k)n^k}{k!}\lambda^k$ vanishes on $(0, \infty)$, so every coefficient is zero and $g(k) = 0$ for all $k$.
</details>

<details><summary>SU.10</summary>

$N(\mu, \sigma^2)$ with known $\sigma$ is a one-parameter exponential family in $\mu$ with statistic $\sum X_i$ and natural parameter ranging over $\mathbb R$, so $\bar X$ is complete sufficient. $S^2$ is computed from $X_i - \bar X$, whose distribution doesn't involve $\mu$, so it is ancillary. Basu: $\mathbb E_\theta g(T) = P(A \in B) - P(A \in B) = 0$ for all $\theta$ ($P(A \in B \mid T)$ is free of $\theta$ by sufficiency and $P(A \in B)$ by ancillarity). Completeness gives $P(A \in B \mid T) = P(A \in B)$ a.s., which is independence.
</details>

<details><summary>SU.11</summary>

$\partial_\theta\log f_\theta(x) = \partial_\theta\log g_\theta(T(x))$, since $h$ doesn't involve $\theta$. The density of $T$ is $g_\theta(t)\cdot\int_{T(x) = t}h$, whose score is also $\partial_\theta\log g_\theta(t)$. The scores are the same random variable, so their variances, the informations, are equal.
</details>

<details><summary>SU.12</summary>

Unbiasedness: $\sum_k\delta(k)e^{-\lambda}\lambda^k/k! = e^{-2\lambda}$ for all $\lambda$, i.e. $\sum_k\delta(k)\lambda^k/k! = e^{-\lambda} = \sum_k(-1)^k\lambda^k/k!$. Power series coefficients are unique, so $\delta(k) = (-1)^k$. At $\lambda = 2$: $\mathbb E\delta^2 = 1$, so the MSE is $1 - e^{-8} = 1.00$. Simulation gives the MSE of $e^{-2X}$ as 0.134.
</details>

<details><summary>SU.13</summary>

The bound is $g'(\lambda)^2/(nI(\lambda)) = e^{-2\lambda}\lambda/n = 0.00366$ at $\lambda = 2$, $n = 10$. The UMVUE's variance is $e^{-2\lambda}(e^{\lambda/n} - 1) = 0.00406$. Not attained: equality in Cramér–Rao requires the estimator to be an affine function of the score, i.e. of $T$, and $(1 - 1/n)^T$ is not affine in $T$. Only $g(\lambda)$ affine in $\lambda$ (here, the mean) can attain it in a Poisson model.
</details>

<details><summary>SU.14</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
for n in (2, 5, 10, 20, 50):
    X = rng.poisson(2, (100_000, n)); T = X.sum(1); t = np.exp(-2)
    print(n, np.var(X[:, 0] == 0), np.var((1 - 1/n) ** T), np.mean((np.exp(-T/n) - t) ** 2))
```
The indicator's variance stays at 0.117. The UMVUE's variance, exactly $e^{-4}(e^{2/n} - 1)$, falls like $1/n$: 0.031 at $n = 2$, 0.0041 at $n = 10$, 0.00075 at $n = 50$. The MLE plug-in's MSE is larger at every $n$ here (0.042, 0.0046, 0.00077), most clearly for small $n$ where its bias matters; the two converge as $n$ grows, both approaching the Cramér–Rao bound $2e^{-4}/n$.
</details>

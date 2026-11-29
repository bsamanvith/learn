# Exercises — Random variables, expectation and variance

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### RV.1 🟢 A loaded die
A die shows 6 with probability $\tfrac12$ and each other face with probability $\tfrac1{10}$. Find its mean and variance.

### RV.2 🟢 Binomial moments
Find the mean and variance of Binomial(10, 0.3) by writing it as a sum of indicators.

### RV.3 🟢 Scaling
$X$ has mean 2 and variance 9. Find $\mathbb E[4 - 3X]$, $\operatorname{Var}(4 - 3X)$ and $\mathbb E[X^2]$.

### RV.4 🟢 Density or probability?
$X$ has density $f(x) = 2x$ on $[0, 1]$. Find $P(X \le \tfrac12)$, $\mathbb E X$ and $\operatorname{Var}X$. Is $f(0.9) = 1.8$ a problem?

### RV.5 🟡 Runs
Toss a fair coin 10 times. A run is a maximal block of equal outcomes (HHTHHH has 3 runs). Find the expected number of runs.

### RV.6 🟡 The larger of two dice
Find $\mathbb E[\max(X, Y)]$ for two fair dice, using the tail-sum formula.

### RV.7 🟡 Exponential via tails
Use $\mathbb E X = \int_0^\infty P(X > t)\,dt$ to find the mean of an exponential with rate $\lambda$. Then find $\mathbb E X^2$ from $\mathbb E X^2 = \int_0^\infty 2t\,P(X > t)\,dt$.

### RV.8 🟡 Poisson
Show that a Poisson($\lambda$) variable has mean and variance $\lambda$. (Hint: compute $\mathbb E[X(X-1)]$.)

### RV.9 🟣 Hat-check variance
Prove that the number of fixed points of a uniformly random permutation of $n \ge 2$ has variance exactly 1.

### RV.10 🟣 Covariance is bilinear
Prove $\operatorname{Cov}(aX + bY, Z) = a\operatorname{Cov}(X, Z) + b\operatorname{Cov}(Y, Z)$, and deduce the formula for $\operatorname{Var}(\sum_i X_i)$.

### RV.11 🟣 Jensen for the log
Use Jensen's inequality to prove the AM–GM inequality $\frac1n\sum_i a_i \ge \big(\prod_i a_i\big)^{1/n}$ for positive $a_i$.

### RV.12 🔴 Records
$X_1, \dots, X_n$ are i.i.d. continuous. $X_k$ is a record if it exceeds all earlier values. Show that the expected number of records is $H_n = 1 + \frac12 + \dots + \frac1n$ (5.19 for $n = 100$), and that the record indicators are independent.

### RV.13 🔴 Distinct faces
Roll a die 10 times. Find the expected number of distinct faces seen, and its variance.

### RV.14 🔁 The empirical risk is unbiased
A model's loss on example $i$ is $\ell_i = \ell(f(x_i), y_i)$, and the examples are drawn i.i.d. from a distribution $D$. Show that the training loss $\frac1n\sum_i\ell_i$ (for a model fixed *before* seeing the data) is an unbiased estimate of the risk $\mathbb E_D\ell$ with variance $\operatorname{Var}\ell/n$. Why does this fail for the model you trained on these examples? (See <a href="/ml/classical/generalisation/">generalisation</a>.)

### RV.15 💻 Minibatch noise
Generate a linear-regression dataset with 10,000 points and compute the full gradient of the squared loss at a fixed $w$. Draw 1,000 minibatches of size $B = 8, 32, 128, 512$ and plot the spread of the minibatch gradient around the full gradient. Confirm that the mean error is near 0 and the standard deviation falls like $1/\sqrt B$.

---

## Solutions

<details><summary>RV.1</summary>

$\mathbb E X = \tfrac1{10}(1 + 2 + 3 + 4 + 5) + \tfrac12\cdot6 = 1.5 + 3 = 4.5$. $\mathbb E X^2 = \tfrac1{10}(1 + 4 + 9 + 16 + 25) + 18 = 5.5 + 18 = 23.5$, so $\operatorname{Var}X = 23.5 - 20.25 = 3.25$.

</details>

<details><summary>RV.2</summary>

$X = \sum_{i=1}^{10}I_i$ with independent Bernoulli(0.3) indicators. The mean is $10 \cdot 0.3 = 3$ and the variance is $10 \cdot 0.3 \cdot 0.7 = 2.1$.

</details>

<details><summary>RV.3</summary>

$\mathbb E[4 - 3X] = 4 - 6 = -2$, $\operatorname{Var}(4 - 3X) = 9 \cdot 9 = 81$, and $\mathbb E X^2 = \operatorname{Var}X + (\mathbb E X)^2 = 13$.

</details>

<details><summary>RV.4</summary>

$P(X \le \tfrac12) = \int_0^{1/2}2x\,dx = \tfrac14$, $\mathbb E X = \int_0^1 2x^2\,dx = \tfrac23$, and $\mathbb E X^2 = \tfrac12$, so $\operatorname{Var}X = \tfrac12 - \tfrac49 = \tfrac1{18}$. No problem: a density can exceed 1, because only its integrals are probabilities.

</details>

<details><summary>RV.5</summary>

The number of runs is $1 + \sum_{k=1}^{9}J_k$, where $J_k = 1$ if toss $k + 1$ differs from toss $k$. Each $\mathbb E J_k = \tfrac12$, so the expectation is $1 + 4.5 = 5.5$ (simulated 5.50).

</details>

<details><summary>RV.6</summary>

$P(\max \ge k) = 1 - \big(\tfrac{k-1}{6}\big)^2$. Summing over $k = 1, \dots, 6$ gives $6 - \tfrac{0 + 1 + 4 + 9 + 16 + 25}{36} = 6 - \tfrac{55}{36} = \tfrac{161}{36} = 4.47$.

</details>

<details><summary>RV.7</summary>

$\int_0^\infty e^{-\lambda t}\,dt = 1/\lambda$ and $\int_0^\infty 2te^{-\lambda t}\,dt = 2/\lambda^2$, so $\operatorname{Var}X = 2/\lambda^2 - 1/\lambda^2 = 1/\lambda^2$. The second formula is the tail-sum formula applied to $X^2$: $P(X^2 > s) = P(X > \sqrt s)$, then substitute $s = t^2$.

</details>

<details><summary>RV.8</summary>

$\mathbb E X = \sum_{x \ge 1}x e^{-\lambda}\lambda^x/x! = \lambda\sum_{x \ge 1}e^{-\lambda}\lambda^{x-1}/(x-1)! = \lambda$. Similarly $\mathbb E[X(X-1)] = \lambda^2$, so $\mathbb E X^2 = \lambda^2 + \lambda$ and $\operatorname{Var}X = \lambda$.

</details>

<details><summary>RV.9</summary>

See the faded example. $\operatorname{Var}I_k = \frac1n - \frac1{n^2}$ and $\operatorname{Cov}(I_j, I_k) = \frac1{n(n-1)} - \frac1{n^2} = \frac1{n^2(n-1)}$ for $j \ne k$. Then $\operatorname{Var}N = n\big(\frac1n - \frac1{n^2}\big) + n(n-1)\frac1{n^2(n-1)} = 1 - \frac1n + \frac1n = 1$.

</details>

<details><summary>RV.10</summary>

$\operatorname{Cov}(U, Z) = \mathbb E[UZ] - \mathbb E U\,\mathbb E Z$ is linear in $U$, by linearity of expectation applied to both terms. It is symmetric, so it is bilinear. Then $\operatorname{Var}(\sum X_i) = \operatorname{Cov}(\sum_i X_i, \sum_j X_j) = \sum_{i,j}\operatorname{Cov}(X_i, X_j)$, which splits into the diagonal terms (the variances) plus twice the off-diagonal ones.

</details>

<details><summary>RV.11</summary>

Let $X$ be uniform on $\{a_1, \dots, a_n\}$. Since $\log$ is concave, $\log\mathbb E X \ge \mathbb E\log X$, i.e. $\log\frac1n\sum a_i \ge \frac1n\sum\log a_i = \log(\prod a_i)^{1/n}$. Exponentiate.

</details>

<details><summary>RV.12</summary>

$X_k$ is a record exactly when it is the largest of $X_1, \dots, X_k$. By symmetry each of the $k$ is equally likely to be largest, so $P = 1/k$, and the expectation is $H_n$ (simulated 5.18 against 5.187). For independence: the relative order of $X_1, \dots, X_k$ is a uniformly random permutation. Whether position $k$ holds the maximum is independent of the relative order of the first $k - 1$, which determines all the earlier record indicators.

</details>

<details><summary>RV.13</summary>

Let $J_f = 1$ if face $f$ appears. $P(J_f = 1) = 1 - (5/6)^{10}$, so the expectation is $6(1 - (5/6)^{10}) = 5.031$. For the variance, $\mathbb E[J_fJ_g] = 1 - 2(5/6)^{10} + (4/6)^{10}$ for $f \ne g$, and $\operatorname{Var} = 6\,\mathbb E J(1 - \mathbb E J) + 30\big(\mathbb E[J_fJ_g] - (\mathbb E J)^2\big) \approx 0.550$ (simulated: 0.550).

</details>

<details><summary>RV.14</summary>

For a fixed $f$, the $\ell_i$ are i.i.d. with mean $\mathbb E_D\ell$, so the average has that mean (linearity) and variance $\operatorname{Var}\ell/n$ (independence). A trained model depends on the same examples, so the $\ell_i$ are no longer independent draws of the loss of a fixed function. The training loss is biased downward, and that bias is the generalisation gap.

</details>

<details><summary>RV.15</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
N, d = 10_000, 5
X = rng.normal(size=(N, d)); y = X @ rng.normal(size=d) + rng.normal(size=N)
w = np.zeros(d)
g = lambda idx: 2 * X[idx].T @ (X[idx] @ w - y[idx]) / len(idx)
full = g(np.arange(N))
for B in [8, 32, 128, 512]:
    G = np.array([g(rng.choice(N, B, replace=False)) for _ in range(1000)])
    err = G - full
    print(B, err.mean(0).round(3), np.sqrt((err ** 2).sum(1).mean()).round(3))
```

The mean error is near 0, because linearity makes the minibatch gradient unbiased. The root-mean-square error halves each time $B$ quadruples. (Sampling without replacement adds a factor $\sqrt{1 - B/N}$, which is negligible here.)

</details>

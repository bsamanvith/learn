# Exercises — Bayesian nonparametrics

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### BN.1 🟢 Moments
$G \sim \mathrm{DP}(4, \mathrm{Uniform}(0, 1))$. Find the mean and standard deviation of $G([0, 0.25])$.

### BN.2 🟢 A seating plan
With $\alpha = 1$, customers 1 to 4 arrive; 1 opens a table, 2 joins 1, 3 opens a new table, 4 joins the first table. Compute the probability of this sequence, and check it against the formula $\alpha^K\prod_k(n_k - 1)!/(\alpha(\alpha + 1)\cdots(\alpha + n - 1))$.

### BN.3 🟢 Predicting the next value
$G \sim \mathrm{DP}(3, N(0, 1))$ and 7 observations have been made, 4 of them negative (all distinct). What is $P(X_8 \le 0 \mid X_{1:7})$? What is the probability that $X_8$ equals one of the earlier values?

### BN.4 🟡 Counting tables
Show $EK_n = \sum_{i=0}^{n-1}\alpha/(\alpha + i)$ and that $EK_n = \alpha\log n + O(1)$ for fixed $\alpha$. Evaluate it for $\alpha = 1$, $n = 1000$.

### BN.5 🟡 Exchangeability
Show that the probability of a CRP seating sequence depends only on the final table sizes, by writing the product of the seating probabilities.

### BN.6 🟡 Two draws coincide
Show that $P(X_1 = X_2) = 1/(1 + \alpha)$ in two ways: from the urn, and from stick-breaking via $E\sum_k\pi_k^2$.

### BN.7 🟡 Truncation
Show that $E\pi_k = \frac1{1 + \alpha}\big(\frac\alpha{1 + \alpha}\big)^{k-1}$ and that the expected mass beyond the first $k$ sticks is $(\alpha/(1 + \alpha))^k$. How many sticks hold 99% in expectation for $\alpha = 5$?

### BN.8 🟡 Collapsed Gibbs for normals
In a DP mixture with $x_i \mid \mu_{z_i} \sim N(\mu_{z_i}, \sigma^2)$ and $G_0 = N(0, \tau^2)$, derive the predictive density of $x_i$ for a cluster that already contains points with sum $s$ and count $m$, and for a new cluster.

### BN.9 🟡 A one-point GP
$f \sim \mathrm{GP}(0, k)$ with $k(x, x') = e^{-(x - x')^2/2}$; you observe $y = 1$ at $x = 0$ with noise variance 0.1. Find the posterior mean and variance of $f(1)$.

### BN.10 🟣 Conjugacy
Prove that if $G \sim \mathrm{DP}(\alpha, G_0)$ and $X_1, \dots, X_n \mid G$ are i.i.d. from $G$, then $G \mid X_{1:n} \sim \mathrm{DP}(\alpha + n, (\alpha G_0 + \sum\delta_{X_i})/(\alpha + n))$. You may use that the Dirichlet is conjugate to the multinomial.

### BN.11 🟣 Draws are discrete
Use BN.6 to show that a draw $G$ has atoms with positive probability, even when $G_0$ is continuous. Then use stick-breaking to show that $G$ is purely atomic with probability one. *(Hint: if $G$ had no atoms, $P(X_1 = X_2 \mid G) = 0$.)*

### BN.12 🔁 The infinite limit of a finite mixture
A <Ref to="math/statistics/hierarchical-models">hierarchical</Ref> finite mixture has weights $\pi \sim \mathrm{Dirichlet}(\alpha/K, \dots, \alpha/K)$ over $K$ components. Show that the predictive probability that point $n + 1$ joins an occupied component with $n_k$ points tends to $n_k/(n + \alpha)$ as $K \to \infty$, and that the probability that it joins any unoccupied component tends to $\alpha/(n + \alpha)$.

### BN.13 💻 The restaurant in code
Simulate the CRP for $\alpha = 1$ and $n = 1000$, 200 times. Compare the mean number of tables with $EK_n$ and the mean share of the largest table with the Golomb–Dickman constant 0.624.

---

## Solutions

**BN.1.** $G([0, 0.25]) \sim \mathrm{Beta}(1, 3)$: mean 0.25, variance $0.25 \times 0.75/5 = 0.0375$, standard deviation 0.194.

**BN.2.** $1 \times \frac1{1 + 1} \times \frac1{2 + 1} \times \frac2{3 + 1} = \frac1{12}$. The formula: $K = 2$, sizes 3 and 1, $\alpha^2 \times 2!\,0!/(1 \times 2 \times 3 \times 4) = 2/24 = 1/12$. ✓

**BN.3.** $(\alpha G_0((-\infty, 0]) + 4)/(\alpha + 7) = (1.5 + 4)/10 = 0.55$. It repeats an earlier value with probability $7/10$.

**BN.4.** $K_n = \sum_{i=1}^nB_i$ where $B_i$ is the indicator that customer $i$ opens a table, with $P(B_i = 1) = \alpha/(\alpha + i - 1)$; take expectations. Comparing the sum with $\int_0^n\alpha/(\alpha + t)\,dt = \alpha\log(1 + n/\alpha)$ shows the difference is bounded. For $\alpha = 1$: $H_{1000} = 7.485$.

**BN.5.** The denominators are $\alpha, \alpha + 1, \dots, \alpha + n - 1$ whatever happens. The numerators: each table contributes $\alpha$ when it opens and then $1, 2, \dots, n_k - 1$ as later customers join it. The product is $\alpha^K\prod_k(n_k - 1)!/\prod_{i<n}(\alpha + i)$, which depends only on the sizes.

**BN.6.** Urn: customer 2 joins customer 1 with probability $1/(1 + \alpha)$ (and $G_0$ continuous means a new draw never ties). Sticks: $P(X_1 = X_2 \mid G) = \sum\pi_k^2$, and $E\pi_k^2 = EV^2\,(E(1 - V)^2)^{k-1}$ with $EV^2 = \frac2{(1 + \alpha)(2 + \alpha)}$ and $E(1 - V)^2 = \frac\alpha{2 + \alpha}$, so $\sum_kE\pi_k^2 = \frac2{(1 + \alpha)(2 + \alpha)}\cdot\frac{2 + \alpha}2 = \frac1{1 + \alpha}$.

**BN.7.** $E\pi_k = EV_k\prod_{j<k}E(1 - V_j) = \frac1{1 + \alpha}\big(\frac\alpha{1 + \alpha}\big)^{k-1}$; the leftover $\prod_{j \le k}(1 - V_j)$ has mean $(\alpha/(1 + \alpha))^k$. For $\alpha = 5$: $\log0.01/\log(5/6) = 25.3$, so 26 sticks.

**BN.8.** Given the $m$ points, $\mu \sim N(\hat m, v)$ with $v = (1/\tau^2 + m/\sigma^2)^{-1}$ and $\hat m = vs/\sigma^2$, so $x_i$ is predicted as $N(\hat m, \sigma^2 + v)$. A new cluster uses the prior: $N(0, \sigma^2 + \tau^2)$. The Gibbs weights are $m \times$ the first and $\alpha \times$ the second.

**BN.9.** $k_* = e^{-1/2} = 0.607$, $K + \sigma^2 = 1.1$. Mean $0.607/1.1 = 0.551$; variance $1 - 0.607^2/1.1 = 1 - e^{-1}/1.1 = 0.666$.

**BN.10.** Fix a partition $A_1, \dots, A_k$ and refine it by the observed values: let $B$ be the cells together with the singletons $\{X_i\}$ removed from them. Given $G$, the counts of the $X_i$ in the cells are multinomial with probabilities $G(A_j)$; by conjugacy, $(G(A_j))_j \mid X \sim \mathrm{Dirichlet}(\alpha G_0(A_j) + N_j)$, which is $\mathrm{Dirichlet}((\alpha + n)H(A_j))$ with $H = (\alpha G_0 + \sum\delta_{X_i})/(\alpha + n)$. (Strictly, one conditions on the counts rather than the exact values; Ferguson shows the conditional law given the values is the same.) Since this holds for every partition, $G \mid X \sim \mathrm{DP}(\alpha + n, H)$.

**BN.11.** $P(X_1 = X_2) = E\big[\sum_xG(\{x\})^2\big]$, and the integrand is 0 whenever $G$ has no atoms. Since $P(X_1 = X_2) = 1/(1 + \alpha) > 0$, $G$ has atoms with positive probability. For the full statement, the leftover stick $R_k = \prod_{j \le k}(1 - V_j)$ decreases in $k$ and $ER_k = (\alpha/(1 + \alpha))^k \to 0$, so $R_k \to 0$ almost surely and $\sum_k\pi_k = 1$: all of $G$'s mass sits on the atoms $\theta_k$.

**BN.12.** By Dirichlet–multinomial conjugacy, $P(z_{n+1} = k \mid z_{1:n}) = (n_k + \alpha/K)/(n + \alpha)$. For an occupied component this tends to $n_k/(n + \alpha)$. The $K - K_n$ unoccupied components together have probability $(K - K_n)(\alpha/K)/(n + \alpha) \to \alpha/(n + \alpha)$. This is the CRP: a DP mixture is the limit of finite mixtures with a symmetric Dirichlet prior whose total concentration $\alpha$ is held fixed.

**BN.13.** With seed 3: a mean of 7.40 tables against $EK_n = 7.49$, and a mean largest share of 0.624, matching the Golomb–Dickman constant (the expected largest weight of a GEM(1) sequence, which is also the expected largest cycle fraction of a random permutation).

```python
import numpy as np
def crp(n, a, rng):
    c = []
    for i in range(n):
        p = np.array(c + [a], float) / (i + a); k = rng.choice(len(p), p=p)
        c.append(1) if k == len(c) else c.__setitem__(k, c[k] + 1)
    return c
rng = np.random.default_rng(3); runs = [crp(1000, 1, rng) for _ in range(200)]
print(np.mean([len(c) for c in runs]), np.mean([max(c) / 1000 for c in runs]))
```

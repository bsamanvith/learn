# Exercises — The law of large numbers and the central limit theorem

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### LT.1 🟢 Markov on a waiting time
A bus's waiting time $T \ge 0$ has mean 6 minutes. Bound $P(T \ge 30)$. If you also know $\operatorname{sd}(T) = 2$, bound it again with Chebyshev.

### LT.2 🟢 A die total
A fair die is rolled 100 times. Give the mean and standard deviation of the total, and approximate $P(\text{total} \ge 380)$.

### LT.3 🟢 One more digit
A Monte Carlo estimate from 2,500 samples has standard error 0.04. How many samples give standard error 0.01? And 0.001?

### LT.4 🟡 Chebyshev versus the CLT
For $\bar X_n$ of $n$ fair-coin flips, find the smallest $n$ with $P(|\bar X_n - \tfrac12| \ge 0.01) \le 0.01$, first using Chebyshev, then using the CLT. What is the ratio?

### LT.5 🟡 One-sided Chebyshev (Cantelli)
Show that for $t > 0$, $P(X - \mu \ge t) \le \dfrac{\sigma^2}{\sigma^2 + t^2}$. *Hint:* for any $u \ge 0$, $P(X - \mu \ge t) \le P\big((X - \mu + u)^2 \ge (t + u)^2\big)$; apply Markov and optimise $u$.

### LT.6 🟡 Which mode?
For each, say whether $Y_n \to 0$ almost surely, in probability, in distribution (to the constant 0), or not at all.
**(a)** $Y_n = U^n$ for one $U \sim \text{Uniform}(0,1)$. **(b)** independent $Y_n \sim \text{Bernoulli}(1/n^2)$. **(c)** independent $Y_n \sim \text{Bernoulli}(1/n)$. **(d)** $Y_n = n\,\mathbf 1\{U < 1/n\}$.

### LT.7 🟡 The sum of Poissons
Use the CLT to show that $e^{-n}\sum_{k=0}^n \dfrac{n^k}{k!} \to \dfrac12$. *Hint:* a sum of $n$ independent Poisson(1) variables is Poisson($n$).

### LT.8 🟡 Polls of unequal size
Poll A asks 400 people and poll B asks 1,600. By what factor is B's margin of error smaller? What would poll C need to halve B's margin again?

### LT.9 🟣 Weak law under correlation
Let $X_i$ have mean $\mu$, $\operatorname{Var} X_i \le \sigma^2$, and $|\operatorname{Cov}(X_i, X_j)| \le \sigma^2 r^{|i-j|}$ for some $0 \le r < 1$. Prove $\bar X_n \xrightarrow{P} \mu$.

### LT.10 🟣 Convergence in probability to a constant
Prove that if $Y_n \xrightarrow{d} c$ for a constant $c$, then $Y_n \xrightarrow{P} c$. (So for constant limits the last arrow does reverse.)

### LT.11 🟣 The MGF of a standardised binomial
Let $Z_n = (S_n - n/2)/(\sqrt n/2)$ for $S_n \sim \text{Binomial}(n, \tfrac12)$. Show $M_{Z_n}(t) = \cosh(t/\sqrt n)^n$ and prove directly that it tends to $e^{t^2/2}$.

### LT.12 🔴 Gambler's ruin of the law of averages
After $m$ fair-coin flips you have seen $m/2 + d$ heads. Show that the expected excess of heads after $n$ more flips is still $d$, yet the expected *fraction* of heads tends to $\tfrac12$. Which theorem does this illustrate, and what fallacy does it refute?

### LT.13 🔴 Infinite variance
Let $X_i$ be i.i.d. with density $f(x) = 2x^{-3}$ for $x \ge 1$. Find $\mathbb E X$ and $\operatorname{Var} X$. Which of the WLLN (as proved in the text), the SLLN, and the CLT apply?

### LT.14 🔁 Back to the Gaussian
The CLT says a sum of many i.i.d. terms is approximately Gaussian. Use the Gaussian chapter's fact that a sum of independent Gaussians is Gaussian to explain why $N(\mu, \sigma^2)$ is the only possible limit shape that is "stable" under adding copies and rescaling by $\sqrt 2$.

### LT.15 💻 Berry–Esseen in practice
Simulate 100,000 standardised sums of $n$ Bernoulli$(p)$ draws for $p = 0.5$ and $p = 0.02$, at $n = 10, 100, 1000$. Estimate $\sup_z|F_n(z) - \Phi(z)|$ and compare with the Berry–Esseen bound $0.4748\,\rho/(\sigma^3\sqrt n)$, where $\rho = p(1-p)(p^2 + (1-p)^2)$.

---

## Solutions

<details><summary>LT.1</summary>

Markov: $P(T \ge 30) \le 6/30 = 0.2$. Chebyshev: $30$ is $24 = 12\sigma$ above the mean, so $P(T \ge 30) \le P(|T - 6| \ge 12\sigma) \le 1/144 \approx 0.007$. Knowing the spread helps enormously.

</details>

<details><summary>LT.2</summary>

Mean $350$, variance $100 \times 35/12 = 291.7$, sd $17.08$. $P(\text{total} \ge 380) \approx P(Z \ge 29.5/17.08) = P(Z \ge 1.73) \approx 0.042$ with the continuity correction (0.039 without).

</details>

<details><summary>LT.3</summary>

Error scales as $1/\sqrt n$. To divide it by 4 you need $16 \times 2{,}500 = 40{,}000$ samples; to divide by 40, $1{,}600 \times 2{,}500 = 4{,}000{,}000$.

</details>

<details><summary>LT.4</summary>

Chebyshev: $\frac{1/4}{n \cdot 10^{-4}} \le 0.01$ gives $n \ge 250{,}000$. CLT: need $0.01\sqrt n/0.5 \ge 2.576$, so $n \ge 16{,}588$. Ratio about 15. Chebyshev pays for knowing only the variance; the Gaussian tail is far lighter than $1/k^2$ at $k = 2.58$.

</details>

<details><summary>LT.5</summary>

For $u \ge 0$, $X - \mu \ge t$ implies $X - \mu + u \ge t + u > 0$, so $(X - \mu + u)^2 \ge (t+u)^2$. Markov:
$P(X - \mu \ge t) \le \frac{\mathbb E(X - \mu + u)^2}{(t+u)^2} = \frac{\sigma^2 + u^2}{(t+u)^2}$. Minimising over $u$ (derivative zero) gives $u = \sigma^2/t$ and the value $\frac{\sigma^2 + \sigma^4/t^2}{(t + \sigma^2/t)^2} = \frac{\sigma^2}{\sigma^2 + t^2}$.

</details>

<details><summary>LT.6</summary>

**(a)** Almost surely (for every $U < 1$, $U^n \to 0$, and $P(U < 1) = 1$), hence in probability and distribution.
**(b)** $\sum 1/n^2 < \infty$, so by Borel–Cantelli I only finitely many are 1: almost surely.
**(c)** In probability (so in distribution) but not almost surely, by Borel–Cantelli II.
**(d)** Almost surely: for fixed $U > 0$, $Y_n = 0$ once $n > 1/U$. Note $\mathbb E Y_n = 1$ for all $n$: convergence a.s. does not imply convergence of means.

</details>

<details><summary>LT.7</summary>

$e^{-n}\sum_{k\le n} n^k/k! = P(N_n \le n)$ with $N_n \sim \text{Poisson}(n)$, which is a sum of $n$ i.i.d. Poisson(1) variables, mean 1, variance 1. So $P(N_n \le n) = P\big((N_n - n)/\sqrt n \le 0\big) \to \Phi(0) = \tfrac12$.

</details>

<details><summary>LT.8</summary>

Margins scale as $1/\sqrt n$: $\sqrt{1600/400} = 2$, so B's margin is half of A's. Halving again needs $4 \times 1{,}600 = 6{,}400$ people.

</details>

<details><summary>LT.9</summary>

$\operatorname{Var} S_n = \sum_{i,j}\operatorname{Cov}(X_i, X_j) \le \sigma^2\sum_{i,j} r^{|i-j|} \le \sigma^2 n\big(1 + 2\sum_{k\ge1}r^k\big) = \sigma^2 n\frac{1+r}{1-r}$. So $\operatorname{Var}\bar X_n \le \frac{\sigma^2}{n}\frac{1+r}{1-r} \to 0$, and Chebyshev gives $P(|\bar X_n - \mu| \ge \varepsilon) \to 0$. Correlation costs a constant factor (the effective sample size is $n(1-r)/(1+r)$), not the theorem.

</details>

<details><summary>LT.10</summary>

The CDF of the constant $c$ is $\mathbf 1\{y \ge c\}$, continuous everywhere except $c$. So $P(Y_n \le c - \varepsilon) \to 0$ and $P(Y_n \le c + \varepsilon/2) \to 1$. Then $P(|Y_n - c| > \varepsilon) \le P(Y_n \le c - \varepsilon) + 1 - P(Y_n \le c + \varepsilon/2) \to 0$.

</details>

<details><summary>LT.11</summary>

$Z_n = \frac1{\sqrt n}\sum_i R_i$ with $R_i = 2X_i - 1 = \pm1$ equally likely, and $M_R(s) = \cosh s$. Independence gives $M_{Z_n}(t) = \cosh(t/\sqrt n)^n$. Since $\cosh s = 1 + s^2/2 + O(s^4)$, $n\log\cosh(t/\sqrt n) = n\big(t^2/(2n) + O(n^{-2})\big) \to t^2/2$. (Numerically $\cosh(1/\sqrt n)^n$ is 1.5431, 1.6354, 1.6474, 1.64871 at $n = 1, 10, 100, 10^4$, against $e^{1/2} = 1.64872$.)

</details>

<details><summary>LT.12</summary>

The $n$ new flips have expected heads $n/2$, so expected total heads minus half the total flips is $(m/2 + d + n/2) - (m+n)/2 = d$. The fraction is $\frac{m/2 + d + n/2}{m + n} = \frac12 + \frac{d}{m+n} \to \frac12$. This is the law of large numbers working by *dilution*. The gambler's fallacy (that tails are "due") is wrong: nothing corrects the excess $d$; it just stops mattering.

</details>

<details><summary>LT.13</summary>

$\mathbb E X = \int_1^\infty 2x^{-2}dx = 2$ and $\mathbb E X^2 = \int_1^\infty 2x^{-1}dx = \infty$. The text's WLLN needs finite variance, so it doesn't apply as proved, but the strong law needs only $\mathbb E|X| < \infty$, so $\bar X_n \to 2$ almost surely (and hence in probability). The CLT with $\sqrt n$ scaling fails: the fluctuations are of order $\sqrt{n\log n}$ (this law sits exactly on the boundary of the Gaussian domain of attraction).

</details>

<details><summary>LT.14</summary>

If $Z$ is a possible limit of $S_n/\sqrt n$ (centred, variance 1), then splitting $S_{2n}$ into two independent halves shows $Z \overset{d}{=} (Z_1 + Z_2)/\sqrt 2$ for independent copies. In MGF terms $M(t) = M(t/\sqrt2)^2$, and iterating, $M(t) = M(t/2^{k/2})^{2^k} \to e^{t^2/2}$ by the same Taylor argument. Only $N(0,1)$ is a fixed point; the Gaussian chapter's "sums of independent Gaussians are Gaussian" is the statement that it *is* one.

</details>

<details><summary>LT.15</summary>

```python
import numpy as np
from scipy import stats
rng = np.random.default_rng(1)
for p in [0.5, 0.02]:
    s = np.sqrt(p * (1 - p)); rho = p * (1 - p) * (p**2 + (1 - p)**2)
    for n in [10, 100, 1000]:
        z = np.sort((rng.binomial(n, p, 100_000) - n * p) / (s * np.sqrt(n)))
        F = np.arange(1, z.size + 1) / z.size
        d = np.max(np.maximum(np.abs(F - stats.norm.cdf(z)), np.abs(F - 1 / z.size - stats.norm.cdf(z))))
        print(p, n, round(d, 3), round(0.4748 * rho / (s**3 * np.sqrt(n)), 3))
```
For $p = 0.5$ the distance is about $0.12, 0.04, 0.015$ against bounds $0.15, 0.047, 0.015$: the symmetric coin is close to the worst case, because the lattice jump of size about $0.8/\sqrt n$ dominates. For $p = 0.02$ it is $0.49, 0.18, 0.06$ (at $n = 10$ the sum is 0 with probability $0.98^{10} = 0.82$) against bounds $1.03, 0.33, 0.10$, that is $3.3/\sqrt n$. Both fall like $1/\sqrt n$, with a constant set by skewness. (Estimates carry Monte Carlo noise of about $0.003$.)

</details>

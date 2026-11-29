# Exercises — Confidence intervals and hypothesis tests

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### CT.1 🟢 A poll
1,000 people are polled and 52% favour a policy. Give a 95% interval for the true proportion. Can you say the majority favours it?

### CT.2 🟢 Known σ
$n = 100$ measurements with known $\sigma = 10$ have mean 50. Give the 95% interval for $\mu$.

### CT.3 🟢 Half the width
How much more data do you need to make a confidence interval half as wide? A tenth as wide?

### CT.4 🟢 True or false
A test of "no effect" gives $p = 0.02$. Which are correct? (a) If there were no effect, data this extreme would occur 2% of the time. (b) There is a 2% chance there is no effect. (c) There is a 98% chance the effect is real. (d) At level 0.05 we reject "no effect".

### CT.5 🟡 Many looks at nothing
You run $k$ independent tests of true nulls at level 0.05. Find the probability of at least one rejection for $k = 5, 14, 60$.

### CT.6 🟡 Deriving Wilson
Invert the score test $|\hat p - p_0| \le z\sqrt{p_0(1 - p_0)/n}$ to get the Wilson interval. Show that its centre is pulled toward $\tfrac12$, and that it has positive width when $\hat p = 0$.

### CT.7 🟡 A classifier's accuracy
A classifier gets 900 of 1,000 test examples right. Give the 95% Wald and Wilson intervals for its accuracy. Do they differ much here? Why?

### CT.8 🟡 Power
A two-sided $z$-test at $\alpha = 0.05$ with $n = 32$ faces a true effect of $0.5\sigma$. Find its power.

### CT.9 🟣 Super-uniform p-values
Prove that if $T$ is discrete and $p = P_{H_0}(T' \ge t)\big|_{t = T}$ (with $T'$ an independent copy), then $P_{H_0}(p \le u) \le u$ for all $u$. Why does rejecting when $p \le \alpha$ still have size at most $\alpha$?

### CT.10 🟣 A most powerful test for lifetimes
$X_1, \dots, X_{10}$ are i.i.d. exponential with rate $\lambda$. Use Neyman–Pearson to find the most powerful level-0.05 test of $\lambda = 1$ against $\lambda = \tfrac12$, and compute its power. Is it uniformly most powerful against all $\lambda < 1$?

### CT.11 🟣 Šidák and Bonferroni
For $m$ independent tests, show that per-test level $1 - (1-\alpha)^{1/m}$ gives family-wise error exactly $\alpha$, and that this level is at least $\alpha/m$. Compute both for $m = 10$ and 100.

### CT.12 🟡 BH by hand
The ten p-values are 0.001, 0.008, 0.012, 0.041, 0.042, 0.06, 0.2, 0.35, 0.6, 0.9. Which hypotheses do unadjusted testing, Bonferroni and BH (all at 0.05) reject?

### CT.13 🔴 Two looks
You test a running experiment at $n$ and again at $2n$ under the null, rejecting if either $|Z| > 1.96$. Show that $\operatorname{corr}(Z_n, Z_{2n}) = 1/\sqrt2$, and compute the overall false-positive rate.

### CT.14 🔁 What a significant result is worth
Using <a href="/math/probability/conditional-probability/">Bayes' rule</a>, find $P(H_0 \mid p \le 0.05)$ when 10% of tested hypotheses are real, for power 0.8 and for power 0.2. What does this say about underpowered fields?

### CT.15 💻 How precise is a benchmark?
Simulate two models on a 1,000-question benchmark with accuracy about 0.70 each, disagreeing on 15% of questions. Estimate the standard error of one model's accuracy, the paired standard error of the difference, and the smallest true difference detectable with 80% power. Check by simulation that the paired test has the right size when the models are equally good.

---

## Solutions

<details><summary>CT.1</summary>

$\operatorname{se} = \sqrt{0.52 \cdot 0.48/1000} = 0.0158$, and the half-width is $1.96 \cdot 0.0158 = 0.031$, so the interval is $(0.489, 0.551)$. It includes values below 0.5, so the poll doesn't establish a majority.

</details>

<details><summary>CT.2</summary>

$50 \pm 1.96 \cdot 10/\sqrt{100} = 50 \pm 1.96 = (48.04, 51.96)$.

</details>

<details><summary>CT.3</summary>

The width scales as $1/\sqrt n$, so half the width needs 4 times the data, and a tenth needs 100 times.

</details>

<details><summary>CT.4</summary>

(a) and (d) are correct. (b) and (c) confuse $P(\text{data} \mid H_0)$ with $P(H_0 \mid \text{data})$, which needs a prior (see CT.14).

</details>

<details><summary>CT.5</summary>

$1 - 0.95^k$: 0.226, 0.512 and 0.954.

</details>

<details><summary>CT.6</summary>

Square: $(\hat p - p_0)^2 \le \frac{z^2}{n}p_0(1-p_0)$, i.e. $(1 + \frac{z^2}{n})p_0^2 - (2\hat p + \frac{z^2}{n})p_0 + \hat p^2 \le 0$. The roots are

$$\frac{\hat p + \frac{z^2}{2n}}{1 + \frac{z^2}{n}} \pm \frac{z}{1 + \frac{z^2}{n}}\sqrt{\frac{\hat p(1-\hat p)}{n} + \frac{z^2}{4n^2}}.$$

The centre is a weighted average of $\hat p$ (weight $n$) and $\tfrac12$ (weight $z^2$). At $\hat p = 0$ the interval is $[0, \frac{z^2/n}{1 + z^2/n}]$, with upper end $\approx 3.84/n$.

</details>

<details><summary>CT.7</summary>

Wald: $0.9 \pm 1.96\sqrt{0.09/1000} = (0.881, 0.919)$. Wilson: $(0.880, 0.917)$. They nearly agree, because $n\hat p(1 - \hat p) = 90$ is large. The differences matter when there are only a handful of errors.

</details>

<details><summary>CT.8</summary>

$\delta\sqrt n/\sigma = 0.5\sqrt{32} = 2.83$, so the power is $\Phi(2.83 - 1.96) + \Phi(-2.83 - 1.96) = 0.807$.

</details>

<details><summary>CT.9</summary>

Let $G(t) = P(T \ge t)$, which is non-increasing, and $p = G(T)$. Fix $u$ and let $t^\ast = \inf\{t : G(t) \le u\}$. If $G(t^\ast) \le u$, then $\{p \le u\} = \{T \ge t^\ast\}$ and $P(p \le u) = G(t^\ast) \le u$. If $G(t^\ast) > u$ (a jump at $t^\ast$), then $\{p \le u\} = \{T > t^\ast\}$, and $P(T > t^\ast) = \lim_{t\downarrow t^\ast}G(t) \le u$. Taking $u = \alpha$ gives size at most $\alpha$, with equality only if $\alpha$ is one of the attainable p-values.

</details>

<details><summary>CT.10</summary>

The likelihood ratio is $\frac{(1/2)^{10}e^{-\sum x/2}}{e^{-\sum x}} = 2^{-10}e^{\sum x/2}$, increasing in $S = \sum X_i$, so reject when $S > c$. Under $H_0$, $S \sim \text{Gamma}(10, 1)$ and $c = 15.71$. Under $H_1$, $S/2 \sim \text{Gamma}(10, 1)$, so the power is $P(\text{Gamma}(10, 1) > 7.85) = 0.735$. The cutoff doesn't depend on which $\lambda < 1$ is the alternative, so the test is UMP against $\lambda < 1$.

</details>

<details><summary>CT.11</summary>

$P(\text{no rejection}) = (1 - \alpha_1)^m$, and setting $1 - (1 - \alpha_1)^m = \alpha$ gives $\alpha_1 = 1 - (1-\alpha)^{1/m}$. By Bernoulli's inequality, $(1 - \alpha/m)^m \ge 1 - \alpha$, so $1 - \alpha/m \ge (1 - \alpha)^{1/m}$, i.e. $\alpha_1 \ge \alpha/m$. For $m = 10$: 0.005116 against 0.005. For $m = 100$: 0.000513 against 0.0005. Bonferroni is barely conservative, and it works without independence.

</details>

<details><summary>CT.12</summary>

- Unadjusted: the five values below 0.05.
- Bonferroni at 0.005: only 0.001.
- BH: the thresholds are $0.005i$. $p_{(1)} = 0.001 \le 0.005$, $p_{(2)} = 0.008 \le 0.010$ and $p_{(3)} = 0.012 \le 0.015$. But $p_{(4)} = 0.041 > 0.020$, and no later one passes ($0.042 > 0.025$, $0.06 > 0.03$, …). So BH rejects the three smallest.

</details>

<details><summary>CT.13</summary>

With $S_k$ the running sum of $k$ null standard Gaussians, $Z_n = S_n/\sqrt n$ and $Z_{2n} = S_{2n}/\sqrt{2n}$. Then $\operatorname{Cov}(Z_n, Z_{2n}) = \operatorname{Var}(S_n)/\sqrt{2n^2} = 1/\sqrt2$. The false-positive rate is $1 - P(|Z_n| \le 1.96, |Z_{2n}| \le 1.96)$ for a bivariate normal with correlation 0.707, which is 0.083. With 100 looks it is 0.37.

</details>

<details><summary>CT.14</summary>

$P(H_0 \mid \text{sig}) = \frac{0.9 \cdot 0.05}{0.9 \cdot 0.05 + 0.1 \cdot \text{power}}$, which is 0.36 at power 0.8 and 0.69 at power 0.2. In an underpowered field, most published "discoveries" can be false even with honest p-values.

</details>

<details><summary>CT.15</summary>

```python
import numpy as np
rng = np.random.default_rng(0)
n, R = 1000, 4000
def run(diff):
    # Each question: both right, both wrong, or exactly one right (15% of questions).
    u = rng.random((R, n))
    a_only = u < 0.075 + diff / 2
    b_only = (u >= 0.075 + diff / 2) & (u < 0.15)
    both = (u >= 0.15) & (u < 0.15 + 0.625)          # 0.625 + 0.075 = 0.70 accuracy each
    A = (a_only | both).astype(float); B = (b_only | both).astype(float)
    D = A - B
    z = D.mean(1) / (D.std(1, ddof=1) / np.sqrt(n))
    return A.mean(1), np.mean(np.abs(z) > 1.96)
accA, size = run(0.0)
print(accA.std(), size)                               # ~0.0145, ~0.05
for diff in [0.02, 0.034, 0.05]:
    print(diff, run(diff)[1])                         # power ~0.38, ~0.80, ~0.98
```

One model's accuracy has standard error $\sqrt{0.21/1000} = 0.0145$, a 95% half-width of 2.8 points. The paired standard error of the difference is about $\sqrt{0.15/1000} = 0.0122$. The minimal detectable difference at 80% power is $2.80 \times 0.0122 = 0.034$. The paired test's simulated size is about 0.05. Differences between models smaller than about 3 points on a 1,000-question benchmark can't be distinguished reliably.

</details>

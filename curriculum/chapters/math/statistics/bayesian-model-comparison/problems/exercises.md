# Exercises — Bayesian model comparison and checking

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### BM.1 🟢 Odds
Two models are equally likely a priori and $B_{01} = 4$. What is $p(M_0 \mid y)$? What if the prior odds were 1 to 9 against $M_0$?

### BM.2 🟢 A coin, exactly
Compute $B_{01}$ for $M_0: p = \frac12$ against $M_1: p \sim U(0, 1)$ after 6 heads in 10 tosses.

### BM.3 🟢 Beta prior
Generalise BM.2 to $M_1: p \sim \text{Beta}(a, b)$, and write $p(x \mid M_1)$ with beta functions.

### BM.4 🟡 Sequential evidence
For the coin under $M_1: p \sim U(0, 1)$, show that $p(x_1, \dots, x_n \mid M_1) = \prod_i p(x_i \mid x_{<i})$ using Laplace's rule of succession, and check that it
gives $\frac{x!(n - x)!}{(n + 1)!}$ for any order of the tosses.

### BM.5 🟡 The Occam factor in one dimension
For a scalar parameter with prior $N(0, \tau^2)$ and a likelihood that is approximately $N(\hat\theta, s^2)$ with $s \ll \tau$, show that the Occam factor is about
$\frac s\tau e^{-\hat\theta^2/2\tau^2}$, the ratio of posterior to prior width.

### BM.6 🟡 Laplace for the coin
Derive the Laplace approximation of $\log\int_0^1p^x(1 - p)^{n - x}dp$ and compare it with Stirling's formula applied to the exact answer.

### BM.7 🟡 Lindley in closed form
Derive the formula for $B_{01}$ in §7 for the normal mean, and find the $n$ at which $z = 1.96$ gives $B_{01} = 1$ when $\tau = \sigma$.

### BM.8 🟡 BIC consistency
For nested regular models $M_0 \subset M_1$ with $k_0 < k_1$ parameters, show that BIC picks $M_0$ with probability tending to 1 when $M_0$ is true, and $M_1$ with
probability tending to 1 when it is not.

### BM.9 🟡 Exact LOO for Gaussian models
If $y \sim N(0, C)$, show that $y_i \mid y_{-i} \sim N\big(y_i - g_i/c^{ii}, 1/c^{ii}\big)$, where $g = C^{-1}y$ and $c^{ii} = (C^{-1})_{ii}$.

### BM.10 🟡 Posterior predictive for Poisson counts
With $y_i \sim \text{Poisson}(\lambda)$ and $\lambda \sim \text{Gamma}(a, b)$, show that the posterior predictive of a new count is negative binomial and find its
variance-to-mean ratio. Why can't this model fit counts with ratio 2 when $n$ is large?

### BM.11 🔁 The importance-sampling identity
Prove $p(y_i \mid y_{-i}) = \big(\mathbb E_{\theta \mid y}[1/p(y_i \mid \theta)]\big)^{-1}$ for conditionally independent data.

### BM.12 🟣 WAIC in a regular model
For a regular model with $k$ parameters, argue that $p_{\text{waic}} \to k$ as $n \to \infty$, so WAIC is asymptotically AIC.

### BM.13 💻 Prior sensitivity
Reproduce §4(c), then add a third criterion, the posterior probability of degree 3 under a uniform prior over degrees 0–9, and plot all three against $\log\alpha$.

### BM.14 💻 Checking a regression
Simulate data from $y = x^2 + \varepsilon$, fit a straight line by Bayesian linear regression, and design a posterior predictive check that detects the curvature.
Which statistics fail to detect it?

---

## Solutions

<details><summary>BM.1</summary>

Posterior odds 4, so $p(M_0 \mid y) = 4/5 = 0.8$. With prior odds $1/9$, posterior odds $4/9$ and $p(M_0 \mid y) = 4/13 \approx 0.31$.
</details>

<details><summary>BM.2</summary>

$p(x \mid M_0) = \binom{10}6 2^{-10} = 210/1024 = 0.205$; $p(x \mid M_1) = 1/11 = 0.0909$. $B_{01} = 2.26$: mildly in favour of the fair coin.
</details>

<details><summary>BM.3</summary>

$p(x \mid M_1) = \binom nx\frac{B(a + x, b + n - x)}{B(a, b)}$, the beta-binomial probability.
</details>

<details><summary>BM.4</summary>

After $h$ heads in $m$ tosses, $p(\text{head} \mid \text{past}) = \frac{h + 1}{m + 2}$. Multiplying over the sequence, the numerators of heads give $1 \cdot 2 \cdots x = x!$,
those of tails $(n - x)!$, and the denominators $2 \cdot 3 \cdots (n + 1) = (n + 1)!$, whatever the order. That is the probability of one sequence; times
$\binom nx$ it gives $\frac1{n + 1}$.
</details>

<details><summary>BM.5</summary>

$p(y) = \int L(\theta)\pi(\theta)d\theta \approx L(\hat\theta)\pi(\hat\theta)\int e^{-(\theta - \hat\theta)^2/2s^2}d\theta = L(\hat\theta)\cdot\frac{e^{-\hat\theta^2/2\tau^2}}{\sqrt{2\pi}\tau}\cdot\sqrt{2\pi}s$.
The Occam factor is $\frac{s}{\tau}e^{-\hat\theta^2/2\tau^2}$: posterior width over prior width, discounted if $\hat\theta$ is far out in the prior.
</details>

<details><summary>BM.6</summary>

$h(p) = x\log p + (n - x)\log(1 - p)$, $h''(\hat p) = -n/(\hat p(1 - \hat p))$, so $\log\int \approx h(\hat p) + \frac12\log 2\pi - \frac12\log\frac n{\hat p(1 - \hat p)}$.
The exact value is $\log\frac{x!(n - x)!}{(n + 1)!}$; Stirling's formula on each factorial gives the same expression up to $O(1/n)$, the extra $\log\frac n{n + 1}$ included.
</details>

<details><summary>BM.7</summary>

See §7. With $\tau = \sigma$: $B_{01} = \sqrt{1 + n}\exp\big(-\frac{1.96^2}2\cdot\frac n{n + 1}\big)$. Setting it to 1: $\frac12\log(1 + n) = 1.921\frac n{n + 1}$, whose root is
$n \approx 42$. Beyond about 42 observations, $z = 1.96$ favours the null.
</details>

<details><summary>BM.8</summary>

BIC prefers $M_1$ iff $2(\ell_1 - \ell_0) > (k_1 - k_0)\log n$. Under $M_0$, Wilks gives $2(\ell_1 - \ell_0) \to \chi^2_{k_1 - k_0}$, which is $O_p(1)$, so the
probability it exceeds $(k_1 - k_0)\log n \to \infty$ tends to 0. Under $M_1$ with the true parameter outside $M_0$, $\frac1n(\ell_1 - \ell_0) \to$ a positive
Kullback–Leibler gap, so $2(\ell_1 - \ell_0)$ grows linearly and beats $\log n$.
</details>

<details><summary>BM.9</summary>

Gaussian conditioning: write $P = C^{-1}$. The conditional of $y_i$ given $y_{-i}$ has precision $P_{ii}$ and mean $-\frac1{P_{ii}}\sum_{j \ne i}P_{ij}y_j = y_i - \frac{(Py)_i}{P_{ii}}$.
</details>

<details><summary>BM.10</summary>

The posterior is $\text{Gamma}(a + \sum y_i, b + n)$, and mixing a Poisson over it gives a negative binomial with mean $\mu = \frac{a + \sum y_i}{b + n}$ and variance
$\mu\big(1 + \frac1{b + n}\big)$. The ratio $1 + \frac1{b + n}$ tends to 1, so replicated data are nearly Poisson and can't show a ratio of 2: the model has one
parameter, and it fixes the variance at the mean.
</details>

<details><summary>BM.11</summary>

$\mathbb E_{\theta \mid y}\frac1{p(y_i \mid \theta)} = \int\frac{p(y \mid \theta)p(\theta)}{p(y)p(y_i \mid \theta)}d\theta = \frac{\int p(y_{-i} \mid \theta)p(\theta)d\theta}{p(y)} = \frac{p(y_{-i})}{p(y)} = \frac1{p(y_i \mid y_{-i})}$.
</details>

<details><summary>BM.12</summary>

With the posterior approximately $N(\hat\theta, (nI)^{-1})$, $\log p(y_i \mid \theta) \approx \log p(y_i \mid \hat\theta) + s_i^\top(\theta - \hat\theta)$ with score $s_i$.
So $\operatorname{var}_{\theta \mid y}\log p(y_i \mid \theta) \approx s_i^\top(nI)^{-1}s_i$, and summing, $\operatorname{tr}\big((nI)^{-1}\sum_is_is_i^\top\big) \to \operatorname{tr}(I^{-1}I) = k$ when the model is correct.
</details>

<details><summary>BM.13</summary>

See `sims/model_comparison.py`, §4. The posterior probability of degree 3 follows the Bayes factors: it rises towards 1 as $\alpha$ shrinks, because every larger model is penalised more. The LOO curve is flat once $\alpha \le 1$.
</details>

<details><summary>BM.14</summary>

Residual-based statistics that look at structure detect it: the correlation of residuals with $x^2$, or the number of runs of positive residuals when sorted by $x$.
Global statistics such as the mean or variance of $y$ don't, because a line with the right intercept and noise variance reproduces both.
</details>

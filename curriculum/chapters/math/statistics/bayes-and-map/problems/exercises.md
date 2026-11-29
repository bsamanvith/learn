# Exercises — Bayes, priors and MAP

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### B.1 🟢 Fraud alerts
One transaction in 1,000 is fraudulent. A detector flags 99% of frauds and 1% of legitimate
transactions. What fraction of flagged transactions are fraud?

### B.2 🟢 Evidence in odds form
With 1% prevalence, sensitivity 0.9 and specificity 0.95, a patient tests positive and then,
independently, negative. Find the likelihood ratio of each result and the final probability of
disease.

### B.3 🟢 Rule of succession
With a uniform prior on a coin's bias, you see 10 heads in 10 flips. Give the MLE, the MAP and the
predictive probability that the next flip is heads.

### B.4 🟢 Three point estimates
The posterior is Beta(3, 9). Its mean is 0.250, its median 0.236 and its mode 0.200. You will pay
$|\theta - a|$ for reporting $a$. Which do you report? And if you pay $(\theta - a)^2$?

### B.5 🟡 Gamma–Poisson
Show that a Gamma($a$, rate $b$) prior and Poisson counts $x_1, \dots, x_n$ give a Gamma posterior.
Derive the posterior predictive of a new count, and evaluate $P(\tilde x = 0)$ for the prior
Gamma(2, 1) and counts 3, 5, 2, 4, 6.

### B.6 🟡 A loaded die
A die rolled 10 times shows faces 1–6 with counts 3, 0, 1, 2, 0, 4. With a Dirichlet(1, …, 1) prior,
find the posterior mean of each face's probability. What would the MLE predict for the next roll
being a 2?

### B.7 🟡 Normal–normal, in batches or one at a time
Derive the posterior for a normal mean with known $\sigma^2$ and prior $N(\mu_0, \tau^2)$. Then show
that updating on $x_1$ and then on $x_2$ gives the same posterior as updating on both at once.

### B.8 🟡 The lasso as MAP
With Gaussian noise $\sigma^2$ and a Laplace prior $\propto e^{-|w_j|/b}$, show that MAP minimises
$\lVert\mathbf y - X\mathbf w\rVert^2 + \lambda\lVert\mathbf w\rVert_1$ with $\lambda = 2\sigma^2/b$.
For one weight with $X^\top X = 1$, show that the minimiser is $\operatorname{sign}(z)\max(|z| - \lambda/2, 0)$
with $z = X^\top\mathbf y$.

### B.9 🟣 Conjugate priors for exponential families
Prove that $p(\theta) \propto \exp(\theta^\top\chi - \nu A(\theta))$ is conjugate to
$h(x)\exp(\theta^\top T(x) - A(\theta))$. Recover the Gamma prior for the Poisson from it.

### B.10 🟣 MAP moves, the median doesn't
For the posterior Beta(3, 2), show that the MAP of $\theta$ is $2/3$ but the MAP of the log-odds,
mapped back, is $3/5$. Prove that the posterior median is invariant under any increasing
reparametrisation.

### B.11 🟣 Bayes estimators
Prove that the posterior mean minimises expected squared loss and that the posterior median
minimises expected absolute loss.

### B.12 🔴 Lindley's paradox
For $h$ heads in $n$ flips, compare $M_0: p = 1/2$ with $M_1: p \sim$ Uniform(0, 1). Show that the
Bayes factor is $(n+1)\binom nh 2^{-n}$, and that with $z = (h - n/2)/(\sqrt n/2)$ held fixed it is
about $\sqrt{2n/\pi}\,e^{-z^2/2}$. Evaluate it at $z = 2$ for $n = 100$, $10^4$ and $10^6$, and say
what it means.

### B.13 🔴 James–Stein from empirical Bayes
Let $\theta_i \sim N(0, A)$ and $y_i \mid \theta_i \sim N(\theta_i, 1)$ for $i = 1, \dots, k$. Show that
$\mathbb E[(k-2)/\lVert\mathbf y\rVert^2] = 1/(1+A)$. Using
$\mathbb E\lVert\hat{\boldsymbol\theta}^{\mathrm{JS}} - \boldsymbol\theta\rVert^2 = k - (k-2)^2\,\mathbb E[1/\lVert\mathbf y\rVert^2]$,
find James–Stein's average risk per coordinate for $k = 50$, $A = 1$, and compare it with the MLE
and the Bayes estimator.

### B.14 🔁 Laplace and BIC for a coin
For 7 heads in 10 flips and a uniform prior, compute the evidence exactly, by the Laplace
approximation and by BIC. (The Laplace approximation is a Gaussian integral from
<a href="/math/probability/the-gaussian/">the Gaussian</a>, and the curvature is the observed
information from <a href="/math/statistics/likelihood/">likelihood</a>.)

### B.15 💻 Thompson sampling
Two slot machines pay out with probability 0.5 and 0.6. Over 1,000 pulls, compare two policies:
greedy (pull each once, then always the arm with the higher MLE) and Thompson sampling (keep a
Beta(1, 1) posterior per arm, draw one sample from each, pull the arm whose sample is larger).
Estimate the regret, $\sum_t (0.6 - p_{a_t})$, averaged over many runs.

---

## Solutions

<details><summary>B.1</summary>

$\frac{0.001 \times 0.99}{0.001 \times 0.99 + 0.999 \times 0.01} = 0.0902$. Nine flags in ten are
false alarms, although the detector is 99% accurate both ways.

</details>

<details><summary>B.2</summary>

$\mathrm{LR}(+) = 0.9/0.05 = 18$ and $\mathrm{LR}(-) = 0.1/0.95 = 0.105$. The odds become
$\frac{1}{99}\times 18 \times 0.105 = 0.0191$, a probability of $0.0188$. The negative test nearly
cancels the positive: the patient ends up at about twice the base rate.

</details>

<details><summary>B.3</summary>

The posterior is Beta(11, 1). The MLE and the MAP are both 1 (a uniform prior adds no penalty). The
predictive is the posterior mean, $11/12 = 0.917$.

</details>

<details><summary>B.4</summary>

Absolute loss: the median, 0.236. Squared loss: the mean, 0.250. The posterior is the same. The
answer changes because the question did.

</details>

<details><summary>B.5</summary>

$\lambda^{a-1}e^{-b\lambda}\prod_i\lambda^{x_i}e^{-\lambda} = \lambda^{a + \sum x_i - 1}e^{-(b + n)\lambda}$,
which is Gamma$(a + \sum x_i, b + n)$. With $\alpha = a + \sum x_i$ and $\beta = b + n$,
$$P(\tilde x = k) = \int_0^\infty\frac{\lambda^ke^{-\lambda}}{k!}\frac{\beta^\alpha\lambda^{\alpha-1}e^{-\beta\lambda}}{\Gamma(\alpha)}d\lambda = \frac{\Gamma(\alpha + k)}{k!\,\Gamma(\alpha)}\Big(\frac{\beta}{\beta+1}\Big)^\alpha\Big(\frac{1}{\beta+1}\Big)^k,$$
a negative binomial. Here $\alpha = 22$, $\beta = 6$, so $P(\tilde x = 0) = (6/7)^{22} = 0.0337$.

</details>

<details><summary>B.6</summary>

The posterior is Dirichlet(4, 1, 2, 3, 1, 5), with total 16. The means are
$(0.25, 0.0625, 0.125, 0.1875, 0.0625, 0.3125)$. The MLE gives face 2 probability $0/10 = 0$, so it
would assign log-likelihood $-\infty$ to the next roll being a 2. The prior's pseudo-counts prevent that.

</details>

<details><summary>B.7</summary>

See section 7, "The normal–normal update": $\tau_n^{-2} = \tau^{-2} + n\sigma^{-2}$ and
$\mu_n = \tau_n^2(\mu_0\tau^{-2} + n\bar x\sigma^{-2})$. After $x_1$, the precision is
$\tau^{-2} + \sigma^{-2}$ and the precision-weighted sum is $\mu_0\tau^{-2} + x_1\sigma^{-2}$. Updating
on $x_2$ adds $\sigma^{-2}$ and $x_2\sigma^{-2}$ respectively, which gives
$\tau^{-2} + 2\sigma^{-2}$ and $\mu_0\tau^{-2} + (x_1 + x_2)\sigma^{-2}$. Those are the batch formulas
with $n = 2$. In general, $p(\theta \mid x_1, x_2) \propto p(x_2 \mid \theta)p(x_1 \mid \theta)p(\theta)$
for conditionally independent data, so order never matters.

</details>

<details><summary>B.8</summary>

$-\log p(\mathbf w \mid D) = \frac{1}{2\sigma^2}\lVert\mathbf y - X\mathbf w\rVert^2 + \frac1b\lVert\mathbf w\rVert_1 + c$.
Multiplying by $2\sigma^2$ gives $\lambda = 2\sigma^2/b$. In one dimension, with $X^\top X = 1$, the
objective is $(w - z)^2 + \lambda|w| + c$. For $w > 0$ its derivative $2(w - z) + \lambda$ vanishes at
$w = z - \lambda/2$, which is positive only if $z > \lambda/2$. The case $w < 0$ is symmetric. If
$|z| \le \lambda/2$, the subgradient $2(0 - z) + \lambda[-1, 1]$ contains 0, so $w = 0$.

</details>

<details><summary>B.9</summary>

See section 7, "Conjugacy for exponential families". For the Poisson, $T(x) = x$, $\theta = \log\lambda$,
$A(\theta) = e^\theta$. The prior is $\exp(\chi\log\lambda - \nu\lambda)$ in $\theta$. Changing variables
to $\lambda$ multiplies by $|d\theta/d\lambda| = 1/\lambda$, giving $\lambda^{\chi - 1}e^{-\nu\lambda}$:
Gamma$(\chi, \nu)$.

</details>

<details><summary>B.10</summary>

The density $\theta^2(1-\theta)$ peaks where $2/\theta = 1/(1-\theta)$, at $\theta = 2/3$. For
$\phi = \log\frac{\theta}{1-\theta}$, $d\theta/d\phi = \theta(1-\theta)$, so
$p_\phi \propto \theta^3(1-\theta)^2$, which peaks at $\theta = 3/5$. For the median: if $g$ is increasing,
$P(g(\theta) \le g(m)) = P(\theta \le m) = 1/2$, so $g(m)$ is the median of $g(\theta)$.

</details>

<details><summary>B.11</summary>

See section 7, "Bayes estimators".

</details>

<details><summary>B.12</summary>

$p(D \mid M_0) = 2^{-n}$ and $p(D \mid M_1) = B(h+1, n-h+1) = \frac{1}{(n+1)\binom nh}$, which gives
the ratio. By the local CLT, $\binom nh2^{-n} \approx \frac{2}{\sqrt{2\pi n}}e^{-z^2/2}$, so the Bayes
factor is about $(n+1)\frac{2}{\sqrt{2\pi n}}e^{-z^2/2} \approx \sqrt{2n/\pi}\,e^{-z^2/2}$. At $z = 2$
the p-value is about 0.046 throughout, but the Bayes factor for the fair coin is 1.10 at $n = 100$
(60 heads), 10.8 at $n = 10^4$ (5,100 heads) and 108 at $n = 10^6$ (501,000 heads).

For huge $n$, the observed bias $z/(2\sqrt n)$ is tiny. The uniform alternative wasted almost all its
prior mass on large biases, so the data favour the null although a test "rejects" it. The two
answers address different questions. A p-value measures surprise under $M_0$. A Bayes factor
compares $M_0$ with a specific alternative.

</details>

<details><summary>B.13</summary>

Marginally $y_i \sim N(0, 1 + A)$ independently, so $\lVert\mathbf y\rVert^2 = (1 + A)Q$ with
$Q \sim \chi^2_k$. Since $\mathbb E[1/Q] = 1/(k-2)$ for $k \ge 3$,
$\mathbb E[(k-2)/\lVert\mathbf y\rVert^2] = 1/(1+A)$. The average risk is
$k - (k-2)^2\cdot\frac{1}{(1+A)(k-2)} = k - \frac{k-2}{1+A} = 50 - 24 = 26$, or 0.52 per coordinate.
The MLE has risk 1 per coordinate. The Bayes estimator $y_i/2$, which knows $A$, has the posterior
variance $1/2$ per coordinate. Simulation gives 1.008 and 0.521. James–Stein pays only 0.02 for
having to learn $A$.

</details>

<details><summary>B.14</summary>

Exact: $\int_0^1\theta^7(1-\theta)^3d\theta = B(8, 4) = 7.576\times 10^{-4}$, so $\log p(D) = -7.185$.
Laplace: $\hat\theta = 0.7$, $\Psi(\hat\theta) = 7\log 0.7 + 3\log 0.3 = -6.109$ and
$H = n/(\hat\theta(1-\hat\theta)) = 47.62$. So $\log p(D) \approx -6.109 + \frac12\log 2\pi - \frac12\log 47.62 = -7.121$,
or $8.08\times10^{-4}$, 6.6% high. BIC: $-6.109 - \frac12\log 10 = -7.260$. BIC drops the $O(1)$ terms
$\frac12\log 2\pi + \log p(\hat\theta) - \frac12\log I(\hat\theta)$, which is fine for comparing
models at large $n$ but crude at $n = 10$.

</details>

<details><summary>B.15</summary>

In 2,000 runs the regret was 12.0 for Thompson sampling and 50.1 for greedy. Pulling arms at random
gives exactly 50. Greedy locks onto whichever arm looked better after a few pulls, which is the
wrong one about half the time, and it never collects the data that would correct it. Thompson
sampling keeps exploring an arm in proportion to the posterior probability that it is best, so it
explores less as the posteriors separate. Its regret grows like $\log T$. The bandits chapter
proves this: <a href="/rl/foundations/bandits/">bandits</a>.

</details>

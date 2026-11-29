# Populations, samples and sampling distributions

Statistics starts from one move. Treat the data as random draws from a population, and every number
computed from the data becomes a random variable with its own distribution, its **sampling
distribution**. The spread of that distribution, the **standard error**, is how precise the number
is. This chapter sets up the model, computes sampling distributions exactly where it can (for
Gaussian data, which gives the χ², $t$ and $F$ families), approximates them where it can't (the CLT
and the delta method), and shows which of the exact results survive when the data aren't Gaussian.

## 1. Hook: a slow day at the help desk

Calls to a help desk have exponential waiting times with mean 1 minute. Today the mean of 25 waits
was 1.4 minutes. Is that unusual?

The CLT answer: $\bar X$ is approximately $N(1, 1/25)$, so $P(\bar X > 1.4) \approx
P(Z > 2) = 0.0228$. The exact answer: a sum of 25 independent exponentials is
Gamma(25, rate 1), so $\bar X \sim$ Gamma(25, rate 25), and $P(\bar X > 1.4) = 0.0324$. The normal
approximation is off by 40% in the right tail, and by a factor of two the other way in the left tail
($P(\bar X < 0.6)$ is 0.0112 exactly against 0.0228). With 25 observations the CLT is good in the
middle and poor in the tails, which is exactly where tests and intervals look. Section 7 says why.

## 2. Intuition: the distribution of all the samples you didn't draw

Picture a machine that draws a fresh sample of size $n$ from the population each time you press a
button, and computes your statistic, say the mean. Press it a million times and histogram the
results. That histogram is the sampling distribution. You can't press the button in real life, but
you can often compute what the histogram would look like, because the statistic is a known function
of i.i.d. random variables. The tour's third figure presses the button for you.

Two facts organise everything. The centre of the histogram tells you about **bias** (does the
statistic aim at the right value?) and its width, the **standard error**, about **precision**. For
the mean, the centre is $\mu$ and the width is $\sigma/\sqrt n$, for any population with a finite
variance. And for sums of many independent pieces, the shape is close to normal. The rest of the
chapter makes "close" precise and finds the exact shapes for Gaussian data, where the normal
approximation for the mean is no approximation at all.

## 3. Definitions

- A **population** is a probability distribution $F$ on $\mathbb R$ (or $\mathbb R^d$), with mean
  $\mu$ and variance $\sigma^2$ when they exist. A **random sample** of size $n$ is
  $X_1, \dots, X_n$ i.i.d. with distribution $F$.
- A **finite population** is a list of $N$ numbers $x_1, \dots, x_N$ with mean $\mu$ and variance
  $\sigma^2 = \frac1N\sum_j (x_j - \mu)^2$. A **simple random sample** draws $n$ of them without
  replacement, every subset equally likely.
- A **statistic** is a measurable function $T = T(X_1, \dots, X_n)$ that doesn't depend on unknown
  parameters. Its distribution is its **sampling distribution**. The **sample mean** is $\bar X$ and
  the **sample variance** $S^2 = \frac{1}{n-1}\sum_i (X_i - \bar X)^2$.
- The **standard error** of an estimator $\hat\theta$ is $\operatorname{se}(\hat\theta) =
  \sqrt{\operatorname{Var}\hat\theta}$, and an estimate of it from the data is written
  $\widehat{\operatorname{se}}$.
- **$\chi^2_k$**: the law of $Z_1^2 + \dots + Z_k^2$ for independent $Z_i \sim N(0, 1)$.
- **$t_\nu$**: the law of $Z/\sqrt{V/\nu}$ with $Z \sim N(0, 1)$ and $V \sim \chi^2_\nu$ independent.
- **$F_{a, b}$**: the law of $(U/a)/(V/b)$ with $U \sim \chi^2_a$ and $V \sim \chi^2_b$ independent.

## 4. Worked examples

### (a) The help desk, exactly

If $X_i \sim$ Exp(1) i.i.d., then $\sum_{i=1}^{25} X_i \sim$ Gamma(25, 1), because the MGF of an
exponential is $(1 - t)^{-1}$ and MGFs of independent variables multiply. Dividing by 25,
$\bar X \sim$ Gamma(25, rate 25), with mean 1 and SD 0.2. Then $P(\bar X > 1.4) = 0.0324$ and
$P(\bar X < 0.6) = 0.0112$, while the normal approximation gives 0.0228 for both. A simulation of
400,000 samples gives 0.0322.

### (b) A poll, and a small town

A poll of $n = 1000$ finds $\hat p = 0.52$. As an i.i.d. sample from a large population,
$\widehat{\operatorname{se}} = \sqrt{0.52 \cdot 0.48/1000} = 0.0158$, so the 95% margin of error is
$\pm 3.1$ points. If the town has only $N = 5000$ voters and we sampled without replacement, the
finite population correction multiplies the SE by $\sqrt{(N - n)/(N - 1)} = 0.894$, giving
$0.0141$. (A simulation of 20,000 polls gives 0.0141.) For a national poll, $N$ is in the millions
and the correction is 1 to four decimals: precision depends on the sample size, not on the fraction
of the population sampled.

### (c) An interval for a variance

Ten Gaussian measurements have $s^2 = 4$. Since $9S^2/\sigma^2 \sim \chi^2_9$, whose 2.5% and
97.5% points are 2.700 and 19.023,

$$P\Big(2.700 \le \frac{9S^2}{\sigma^2} \le 19.023\Big) = 0.95 \quad\Longrightarrow\quad \sigma^2 \in \Big[\frac{36}{19.023}, \frac{36}{2.700}\Big] = [1.89, 13.33].$$

For $\sigma$ take square roots: $[1.38, 3.65]$. The interval is asymmetric, and a factor of seven
wide: ten points say little about a variance.

### (d) The delta method for a log-odds

With $n = 400$ and $p = 0.2$, $\hat p$ has SE $\sqrt{0.2 \cdot 0.8/400} = 0.02$. For
$g(p) = \log\frac{p}{1-p}$, $g'(p) = \frac{1}{p(1-p)} = 6.25$, so the log-odds has SE
$6.25 \times 0.02 = 0.125$. A simulation gives 0.126. This is the standard error behind every
coefficient in a logistic regression.

## 5. Faded example

A $t$-interval. Eight Gaussian measurements have $\bar x = 12.0$ and $s = 1.6$.

1. The pivot $(\bar X - \mu)/(S/\sqrt 8)$ has the $t_7$ distribution, whose 97.5% point is 2.365.
2. The standard error is $1.6/\sqrt 8 = 0.566$.
3. The 95% interval is $12.0 \pm 2.365 \times 0.566 = 12.0 \pm \_\_\_$.
4. Your turn: the interval with the normal quantile 1.96 instead, and its true coverage
   $P(|t_7| \le 1.96)$, which is $1 - 0.0908$.

<details><summary>Answers</summary>

3: $\pm 1.34$, so $[10.66, 13.34]$. 4: $12.0 \pm 1.11$; it covers only 90.9% of the time, not 95%.

</details>

## 6. Quick checks

1. Does the variance of $\bar X$ depend on the shape of the population?
2. What are the mean and variance of $\chi^2_{12}$?
3. If $T \sim t_\nu$, what is the distribution of $T^2$?
4. Why do polls of 1,000 people work as well for a country of 300 million as for one of 3 million?
5. $\hat\theta = 3$ with SE 0.2. Give the delta-method SE of $\log\hat\theta$.

<details><summary>Answers</summary>

1. No: $\sigma^2/n$ for any population with finite variance. The shape affects how normal $\bar X$ is, not its variance.
2. 12 and 24.
3. $F_{1,\nu}$: $Z^2 \sim \chi^2_1$, so $T^2 = (Z^2/1)/(V/\nu)$.
4. The finite population correction $\sqrt{(N-n)/(N-1)}$ is essentially 1 for both; precision depends on $n$.
5. $0.2/3 = 0.067$.

</details>

## 7. Theory

### The mean, with and without replacement

**Proposition 1.** For a random sample with finite variance, $\mathbb E\bar X = \mu$ and
$\operatorname{Var}\bar X = \sigma^2/n$. For a simple random sample of $n$ from a finite population
of $N$, $\mathbb E\bar X = \mu$ and $\operatorname{Var}\bar X = \frac{\sigma^2}{n}\cdot\frac{N-n}{N-1}$.

*Proof.* The i.i.d. case is linearity and the additivity of variance for independent terms. Without
replacement, each $X_i$ is uniform on the population, so $\mathbb E X_i = \mu$ and
$\operatorname{Var} X_i = \sigma^2$. For $i \ne j$, $\operatorname{Cov}(X_i, X_j) = c$ is the same
for all pairs by symmetry. Take $n = N$: then $\bar X = \mu$ is constant, so
$0 = \operatorname{Var}\sum_{i=1}^N X_i = N\sigma^2 + N(N-1)c$, giving $c = -\sigma^2/(N-1)$. For
general $n$, $\operatorname{Var}\sum_{i=1}^n X_i = n\sigma^2 - n(n-1)\sigma^2/(N-1) =
n\sigma^2(N-n)/(N-1)$; divide by $n^2$. $\square$

### The χ² distribution

**Proposition 2.** $\chi^2_k$ has density $f_k(v) = \frac{v^{k/2 - 1}e^{-v/2}}{2^{k/2}\Gamma(k/2)}$
for $v > 0$, that is Gamma$(k/2, \text{rate } \tfrac12)$, with mean $k$, variance $2k$ and MGF
$(1 - 2t)^{-k/2}$ for $t < \tfrac12$.

*Proof.* For $k = 1$: $P(Z^2 \le v) = 2\Phi(\sqrt v) - 1$; differentiate to get
$v^{-1/2}\phi(\sqrt v) = \frac{1}{\sqrt{2\pi}}v^{-1/2}e^{-v/2}$, which is the formula with
$\Gamma(\tfrac12) = \sqrt\pi$. Its MGF is $\int e^{tv}f_1(v)\,dv = (1 - 2t)^{-1/2}$ (substitute
$u = (1-2t)v$). Independent sums multiply MGFs, so $\chi^2_k$ has MGF $(1 - 2t)^{-k/2}$, which is the
Gamma$(k/2, \tfrac12)$ MGF; MGFs that exist near 0 determine the law. Mean and variance: each
$Z_i^2$ has mean 1 and variance $\mathbb E Z^4 - 1 = 2$. $\square$

### The Gaussian sample: X̄ and S² are independent

**Theorem 3.** If $X_1, \dots, X_n$ are i.i.d. $N(\mu, \sigma^2)$, then (i) $\bar X \sim
N(\mu, \sigma^2/n)$, (ii) $(n-1)S^2/\sigma^2 \sim \chi^2_{n-1}$, and (iii) $\bar X$ and $S^2$ are
independent.

*Proof.* Let $Z = (X - \mu\mathbf 1)/\sigma \sim N(0, I_n)$. Choose an orthogonal matrix $Q$ whose
first row is $\mathbf 1^\top/\sqrt n$ (complete it to an orthonormal basis, for example the Helmert
basis). Then $W = QZ \sim N(0, QQ^\top) = N(0, I_n)$: the standard Gaussian is rotation-invariant
(see <Ref to="math/probability/the-gaussian">the Gaussian</Ref>), so $W_1, \dots, W_n$ are
independent standard normals. Now $W_1 = \mathbf 1^\top Z/\sqrt n = \sqrt n(\bar X - \mu)/\sigma$,
which gives (i). Since $Q$ preserves length,

$$\sum_{i=2}^n W_i^2 = \|W\|^2 - W_1^2 = \|Z\|^2 - n\bar Z^2 = \sum_i (Z_i - \bar Z)^2 = \frac{(n-1)S^2}{\sigma^2},$$

a sum of $n - 1$ independent squared standard normals, which gives (ii). And $S^2$ is a function of
$(W_2, \dots, W_n)$ alone while $\bar X$ is a function of $W_1$, which gives (iii). $\square$

Geometrically: $\bar X\mathbf 1$ is the projection of the data onto the line spanned by $\mathbf 1$,
and the residual vector $X - \bar X\mathbf 1$ lives in the orthogonal $(n-1)$-dimensional subspace.
For a spherical Gaussian, projections onto orthogonal subspaces are independent. This is the
one-predictor case of the theorem behind every $t$ and $F$ test in
<a href="/math/statistics/linear-models/">linear models</a>, where the residual lives in an
$(n - p)$-dimensional subspace.

(iii) is special to the normal. For exponential samples of size 5, the correlation between $\bar X$
and $S^2$ is 0.69 (simulated): a large mean comes with a long right tail, which inflates the
variance. A theorem of Geary (1936) says independence of $\bar X$ and $S^2$ characterises the normal
distribution.

### Student's t and Snedecor's F

**Proposition 4.** $t_\nu$ has density

$$f_\nu(t) = \frac{\Gamma\big(\frac{\nu+1}{2}\big)}{\sqrt{\nu\pi}\,\Gamma\big(\frac\nu2\big)} \Big(1 + \frac{t^2}{\nu}\Big)^{-(\nu+1)/2},$$

with mean 0 for $\nu > 1$ and variance $\nu/(\nu - 2)$ for $\nu > 2$. As $\nu \to \infty$,
$t_\nu \to N(0, 1)$ in distribution.

*Proof.* Condition on $V = v$: then $T = Z\sqrt{\nu/v} \sim N(0, \nu/v)$. Average over $V$:

$$f_\nu(t) = \int_0^\infty \sqrt{\frac{v}{2\pi\nu}}\,e^{-t^2v/(2\nu)}\,\frac{v^{\nu/2-1}e^{-v/2}}{2^{\nu/2}\Gamma(\nu/2)}\,dv = \frac{1}{\sqrt{2\pi\nu}\,2^{\nu/2}\Gamma(\nu/2)}\int_0^\infty v^{(\nu+1)/2 - 1}e^{-v(1 + t^2/\nu)/2}\,dv.$$

The integral is a Gamma integral, $\Gamma(\frac{\nu+1}{2})\big(\frac{2}{1 + t^2/\nu}\big)^{(\nu+1)/2}$,
and collecting constants gives the formula. For the moments, $\mathbb E T^2 = \nu\,\mathbb E Z^2\,
\mathbb E(1/V) = \nu/(\nu - 2)$, using $\mathbb E(1/V) = 1/(\nu - 2)$ for $\chi^2_\nu$ (a Gamma
integral again). For the limit, $V/\nu \to 1$ in probability by the law of large numbers, so
$T = Z/\sqrt{V/\nu} \to Z$ in distribution by Slutsky's theorem. $\square$

The density decays like $|t|^{-(\nu+1)}$, so $t_\nu$ has moments only of order below $\nu$. $t_1$ is
the Cauchy distribution, with no mean. The tour's second figure plots the tails on a log scale.

**Corollary 5 (the one-sample t).** For a Gaussian sample, $\frac{\bar X - \mu}{S/\sqrt n} =
\frac{\sqrt n(\bar X - \mu)/\sigma}{\sqrt{[(n-1)S^2/\sigma^2]/(n-1)}} \sim t_{n-1}$, by Theorem 3.

**Proposition 6.** If $T \sim t_\nu$ then $T^2 \sim F_{1,\nu}$; if $F \sim F_{a,b}$ then
$1/F \sim F_{b,a}$; and $aF_{a,b} \to \chi^2_a$ as $b \to \infty$. For two independent Gaussian
samples of sizes $n_1, n_2$ with variances $\sigma_1^2, \sigma_2^2$,
$\frac{S_1^2/\sigma_1^2}{S_2^2/\sigma_2^2} \sim F_{n_1 - 1, n_2 - 1}$.

*Proof.* Each is the definition plus Theorem 3, and for the limit $V/b \to 1$ by the LLN. $\square$

### Standard errors and the delta method

**Theorem 7 (delta method).** If $\sqrt n(\hat\theta_n - \theta) \to N(0, \tau^2)$ in distribution
and $g$ is differentiable at $\theta$ with $g'(\theta) \ne 0$, then
$\sqrt n(g(\hat\theta_n) - g(\theta)) \to N(0, g'(\theta)^2\tau^2)$. In $\mathbb R^d$: if
$\sqrt n(\hat\theta_n - \theta) \to N(0, \Sigma)$ then
$\sqrt n(g(\hat\theta_n) - g(\theta)) \to N(0, \nabla g^\top\Sigma\nabla g)$.

*Proof.* Write $g(\hat\theta_n) - g(\theta) = (g'(\theta) + r_n)(\hat\theta_n - \theta)$, where
$r_n \to 0$ as $\hat\theta_n \to \theta$ (the definition of the derivative). The hypothesis implies
$\hat\theta_n \to \theta$ in probability, so $r_n \to 0$ in probability. Then
$\sqrt n(g(\hat\theta_n) - g(\theta)) = (g'(\theta) + r_n)\sqrt n(\hat\theta_n - \theta)$, and
Slutsky gives the limit $g'(\theta) N(0, \tau^2)$. The vector case is the same with a gradient.
$\square$

In practice you plug in: $\widehat{\operatorname{se}}(g(\hat\theta)) = |g'(\hat\theta)|\,
\widehat{\operatorname{se}}(\hat\theta)$. The method is only as good as the linearisation: if $g$
curves a lot over the width of $\hat\theta$'s distribution, or $g'(\theta) = 0$, it fails. Then
simulate, or use the <a href="/math/statistics/bootstrap/">bootstrap</a>.

### When the population isn't Gaussian

**Proposition 8.** For i.i.d. data with finite fourth moment and excess kurtosis
$\kappa = \mathbb E(X - \mu)^4/\sigma^4 - 3$,

$$\operatorname{Var}S^2 = \sigma^4\Big(\frac{2}{n-1} + \frac{\kappa}{n}\Big).$$

(Proof: expand $S^2$ as a U-statistic, $S^2 = \binom n2^{-1}\sum_{i<j}\frac{(X_i - X_j)^2}{2}$, and
count covariances; it's exercise SD.11.) For Gaussian data $\kappa = 0$ and this is the χ² variance
$2\sigma^4/(n-1)$. For exponential data $\kappa = 6$, and at $n = 10$ the variance of $S^2$ is
0.822 instead of 0.222. So the χ² interval of example (c) is far too narrow for heavy-tailed data,
and the error doesn't shrink with $n$: by the CLT, $\sqrt n(S^2 - \sigma^2) \to N(0,
\sigma^4(2 + \kappa))$, and the χ² interval is built for $2 + 0$. Simulated coverage of the nominal
95% interval at $n = 20$: 95.1% for normal data, 99.6% for uniform ($\kappa = -1.2$), 84.3% for
$t_5$ ($\kappa = 6$) and 72.9% for exponential data.

The $t$-interval for a mean is different. Its denominator $S$ converges to $\sigma$ whatever the
population, so by the CLT and Slutsky the pivot tends to $N(0, 1)$, and the interval is
asymptotically right. With exponential data at $n = 20$, its coverage is 91.9%, short of 95% because
of skewness, not kurtosis. That's why "the $t$-test is robust" and "the variance test is not" are
both folklore and both true.

How fast does the CLT kick in? The **Berry–Esseen theorem** bounds the error in the CDF:
$\sup_x |P(\sqrt n(\bar X - \mu)/\sigma \le x) - \Phi(x)| \le C\rho/(\sigma^3\sqrt n)$ with
$\rho = \mathbb E|X - \mu|^3$ and $C < 0.48$. That's an absolute error. In the tails, where $\Phi$
itself is small, the relative error can be large, which is the hook: at $n = 25$ the error is only
0.01 in absolute terms but 40% relative.

### Going deeper

- **Cochran's theorem.** If $Z \sim N(0, I_n)$ and $I = P_1 + \dots + P_k$ with $P_j$ orthogonal
  projections of ranks $r_j$ summing to $n$, then the $\|P_jZ\|^2$ are independent $\chi^2_{r_j}$.
  Theorem 3 is $k = 2$; ANOVA tables are larger $k$.
- **Noncentral distributions.** If $Z \sim N(\delta, 1)$, $Z/\sqrt{V/\nu}$ is noncentral $t$ with
  noncentrality $\delta$. Power calculations for $t$- and $F$-tests use these.
- **Basu's theorem.** A complete sufficient statistic is independent of every ancillary statistic.
  With $\sigma$ fixed, $\bar X$ is complete sufficient for $\mu$ and $S^2$ is ancillary, which is
  another proof of (iii). See <a href="/math/statistics/sufficiency/">sufficiency</a>.
- **Edgeworth expansions** correct the CLT by a skewness term of order $1/\sqrt n$, and explain why
  the bootstrap is often more accurate than the normal approximation.

## 8. Pitfalls

- **Confusing the SD with the standard error.** The SD describes the spread of the data and does
  not shrink with $n$; the SE describes the spread of an estimate and shrinks like $1/\sqrt n$.
  Error bars must say which they show.
- **"The CLT applies once $n \ge 30$."** There's no universal threshold. For a mean of exponential
  data, tail probabilities at $n = 25$ are off by 40%. For rare events, such as a conversion rate of
  0.1%, you may need tens of thousands of observations.
- **Using the χ² interval (or an $F$-test of equal variances) on non-normal data.** These are
  sensitive to kurtosis and don't improve with $n$. Use a bootstrap or a robust test (Levene's).
- **Forgetting dependence.** All of this assumes independent draws. Clustered data (students in
  classes, tokens in documents, repeated measurements on one user) has a larger SE than
  $\sigma/\sqrt n$, often much larger. The design effect $1 + (m - 1)\rho$ for clusters of size $m$
  with intra-cluster correlation $\rho$ measures how much.
- **Sampling bias.** The formulas describe random sampling error only. A survey answered by
  volunteers has a sampling distribution centred on the wrong value, and a larger $n$ only makes
  you more confident in the wrong answer.

## 9. Simulation

[`sims/sampling_distributions.py`](sims/sampling_distributions.py) recomputes every number above:
- the help desk's exact, CLT and simulated tail probabilities;
- the poll's SE and the finite population correction, checked by 20,000 simulated polls;
- the χ² interval for a variance and the delta-method SE of a log-odds;
- moments and quantiles of $\chi^2$, $t$ and $F$, including $t_\nu^2 = F_{1,\nu}$;
- the correlation between $\bar X$ and $S^2$ for normal and exponential data;
- coverage of the χ² variance interval and the $t$-interval under four populations;
- $\operatorname{Var}S^2$ against Proposition 8, the SE of the median, and the exercise numbers.

## 12. Connections

- ← <Ref to="math/probability/the-gaussian">The Gaussian</Ref>'s rotation invariance is the proof of
  Theorem 3, and the <Ref to="math/probability/limit-theorems">CLT and LLN</Ref> carry the results to
  non-Gaussian data. The statistics themselves are the summaries of
  <Ref to="math/statistics/descriptive-statistics">describing data</Ref>.
- → <Ref to="math/statistics/confidence-and-testing">Confidence intervals and tests</Ref> invert
  these distributions. <a href="/math/statistics/linear-models/">Linear models</a> generalise
  Theorem 3 to regression, and <a href="/math/statistics/anova/">ANOVA</a> uses $F$.
- → <a href="/math/statistics/point-estimation/">Point estimation</a> compares estimators by their
  sampling distributions; the <a href="/math/statistics/bootstrap/">bootstrap</a> estimates a
  sampling distribution when no formula exists.

## Further reading

- Casella and Berger, *Statistical Inference*, ch. 5: the full derivations of χ², $t$ and $F$, and
  the delta method.
- Wasserman, *All of Statistics*, ch. 5–6: convergence and the delta method in a few pages.
- Blitzstein and Hwang, *Introduction to Probability*, ch. 10: the CLT with pictures.
- Lohr, *Sampling: Design and Analysis*, ch. 2: simple random sampling and the finite population
  correction, and why real surveys are harder.

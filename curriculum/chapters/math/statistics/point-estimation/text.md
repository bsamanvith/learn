# Point estimation: bias, variance and consistency

A model has a parameter you don't know: a population mean, a rate, the number of tanks a factory
built. An **estimator** is a rule that turns the data into a guess. Because the data are random, so
is the guess, and an estimator is judged by its
<Ref to="math/statistics/sampling-distributions">sampling distribution</Ref>: where it is centred
(bias), how wide it is (variance), how far from the truth it lands on average (mean squared error),
and whether it closes in on the truth as data accumulate (consistency). This chapter proves the
basic facts, builds estimators by the method of moments, compares estimators by efficiency, and ends
with the result that changed the subject: shrinking toward an arbitrary point can beat the "obvious"
estimator everywhere.

## 1. Hook: the German tank problem

Tanks are numbered $1, 2, \dots, N$ and you've captured four, with serial numbers 19, 40, 42 and 60,
as if drawn at random without replacement. What's your estimate of $N$?

Three natural answers. (i) The largest number seen, 60: it can't be too big, but it's surely too
small. (ii) Match the average: a random serial has mean $(N + 1)/2$, the sample mean is 40.25, so
$\hat N = 2 \times 40.25 - 1 = 79.5$. (iii) Use the gaps: four numbers below 60 leave gaps of
average size about $60/4$, so add one gap, $\hat N = 60 + 60/4 - 1 = 74$. Over repeated samples
with $N = 74$, recipe (ii) is unbiased with SD 20.9, (i) is biased by $-14$ with SD 11.8, and (iii)
is unbiased with SD 14.8. Recipe (iii) is the one the Allied statisticians used, and it was
remarkably accurate (see the fun fact). Sections 4 and 7 show why it wins.

## 2. Intuition: a target, a cluster, and the distance between them

Imagine throwing darts. Bias is how far the centre of your cluster is from the bullseye; variance
is how spread out the cluster is. A good player has both small, but you can trade one for the other.
A deliberate aim slightly off-centre is fine if it makes the cluster much tighter.

That trade-off is exact for squared error: MSE $=$ bias$^2$ $+$ variance. So "unbiased" is not a
virtue in itself. It's one way to make one of two terms zero, and it can make the other term large.
The tour's third figure shows four estimators of the same parameter: the unbiased one isn't the best
one, and the worst one is also unbiased.

Two more questions make the picture complete. Does the cluster shrink onto the bullseye as you get
more data? That's **consistency**, and it's the minimum to ask for. And how quickly does it shrink?
Two consistent estimators that differ in variance by a factor of two differ in how much data they
need by a factor of two. That's **efficiency**.

## 3. Definitions

Let $X = (X_1, \dots, X_n)$ have a distribution $P_\theta$ that depends on a parameter
$\theta \in \Theta$, and let $\hat\theta = \hat\theta(X)$ be an estimator of $\theta$ (any statistic
taking values in $\Theta$). Expectations are under $P_\theta$.

- **Bias**: $b(\theta) = \mathbb E_\theta\hat\theta - \theta$. $\hat\theta$ is **unbiased** if
  $b(\theta) = 0$ for every $\theta$.
- **Mean squared error**: $\mathrm{MSE}(\theta) = \mathbb E_\theta(\hat\theta - \theta)^2$. For a
  vector parameter, $\mathbb E_\theta\|\hat\theta - \theta\|^2$, also called the **risk** under
  squared-error loss.
- A sequence $\hat\theta_n$ is **consistent** if $\hat\theta_n \to \theta$ in probability under
  $P_\theta$, for every $\theta$:
  $P_\theta(|\hat\theta_n - \theta| > \varepsilon) \to 0$ for all $\varepsilon > 0$.
- **Method of moments**: if $\theta \in \mathbb R^k$ and $m_j(\theta) = \mathbb E_\theta X^j$, solve
  $m_j(\hat\theta) = \frac1n\sum_i X_i^j$ for $j = 1, \dots, k$.
- The **relative efficiency** of $\hat\theta_1$ to $\hat\theta_2$ is
  $\operatorname{Var}\hat\theta_2/\operatorname{Var}\hat\theta_1$ (or the limit of
  $n$-scaled variances): above 1 means $\hat\theta_1$ is better.
- $\hat\theta_1$ **dominates** $\hat\theta_2$ if its risk is never larger and somewhere smaller. An
  estimator that no other estimator dominates is **admissible**.

## 4. Worked examples

### (a) Estimating the top of a uniform

$X_1, \dots, X_n$ i.i.d. Uniform$(0, \theta)$, and $M = \max_i X_i$. Then
$P(M \le x) = (x/\theta)^n$ for $0 \le x \le \theta$, so $M$ has density $nx^{n-1}/\theta^n$ and

$$\mathbb E M = \frac{n}{n+1}\theta, \qquad \mathbb E M^2 = \frac{n}{n+2}\theta^2, \qquad \operatorname{Var}M = \frac{n\theta^2}{(n+1)^2(n+2)}.$$

| estimator | bias | variance | MSE ($n = 10$, $\theta = 1$) |
|---|---|---|---|
| $2\bar X$ (method of moments) | 0 | $\theta^2/(3n)$ | 0.0333 |
| $M$ (the MLE) | $-\theta/(n+1)$ | $\frac{n\theta^2}{(n+1)^2(n+2)}$ | $\frac{2\theta^2}{(n+1)(n+2)} = 0.0152$ |
| $\frac{n+1}{n}M$ | 0 | $\frac{\theta^2}{n(n+2)}$ | 0.00833 |
| $\frac{n+2}{n+1}M$ | $-\frac{\theta}{(n+1)^2}$ | | $\frac{\theta^2}{(n+1)^2} = 0.00826$ |

A simulation of 400,000 samples agrees to three figures. The method-of-moments estimator is
unbiased and four times worse than the others, because it averages all the points when only the
largest one carries information about the top. Its MSE falls like $1/n$; the others' like $1/n^2$.
Which scaling of $M$ is best? Minimise $\mathbb E(cM - \theta)^2 = c^2\mathbb E M^2 -
2c\theta\mathbb E M + \theta^2$ over $c$: $c^\ast = \theta\mathbb E M/\mathbb E M^2 =
\frac{n+2}{n+1}$, with MSE $\theta^2(1 - (\mathbb E M)^2/(\theta^2\mathbb E M^2)) =
\theta^2/(n+1)^2$. It's biased, and better than the unbiased one at every $\theta$.

The tank problem is the discrete version. For a sample of $k$ without replacement from
$\{1, \dots, N\}$, $\mathbb E M = k(N+1)/(k+1)$ (exercise PE.9), so $\frac{k+1}{k}M - 1$ is
unbiased: with $M = 60$, $k = 4$ it gives 74.

### (b) Dividing a Gaussian sum of squares

For $X_i$ i.i.d. $N(\mu, \sigma^2)$, $Q = \sum_i (X_i - \bar X)^2$ has $Q/\sigma^2 \sim
\chi^2_{n-1}$, so $\mathbb E Q = (n-1)\sigma^2$ and $\operatorname{Var}Q = 2(n-1)\sigma^4$. The
estimator $Q/d$ has

$$\mathrm{MSE}(d)/\sigma^4 = \frac{2(n-1) + (n-1)^2}{d^2} - \frac{2(n-1)}{d} + 1,$$

minimised at $d = n + 1$. With $n = 10$: $d = 9$ (unbiased) gives 0.222, $d = 10$ (the MLE) 0.190,
$d = 11$ gives 0.182. The unbiased choice is the worst of the three.

### (c) Method of moments for a Gamma

For shape $\alpha$ and rate $\beta$, $\mathbb E X = \alpha/\beta$ and $\operatorname{Var}X =
\alpha/\beta^2$. Matching the sample mean and (divide-by-$n$) variance, $\hat\beta = \bar X/s^2$
and $\hat\alpha = \bar X^2/s^2$. On one simulated sample of 500 from $\alpha = 3$, $\beta = 2$:
$\hat\alpha = 3.27$, $\hat\beta = 2.21$. Over 20,000 samples, $\hat\alpha$ averages 3.02 with SD
0.22. It's consistent but slightly biased, and maximum likelihood would have a smaller SD.

### (d) Mean against median

For $n = 101$ draws, simulated variances of the mean and median are:

| population | Var(median)/Var(mean) | theory |
|---|---|---|
| normal | 1.56 | $\pi/2 = 1.571$ |
| Laplace | 0.58 | $1/2$ |
| $t_3$ | 0.62 | $\approx 0.62$ |

(The Laplace value approaches $1/2$ slowly; at $n = 101$ it's still 0.58.)

## 5. Faded example

$X_1, \dots, X_n$ i.i.d. exponential with rate $\lambda$, so $\mathbb E X = 1/\lambda$.

1. Method of moments: $1/\hat\lambda = \bar X$, so $\hat\lambda = 1/\bar X$.
2. $n\bar X \sim$ Gamma$(n, \lambda)$, and for $Y \sim$ Gamma$(n, \lambda)$,
   $\mathbb E(1/Y) = \lambda/(n - 1)$. So $\mathbb E\hat\lambda = n\lambda/(n-1)$, and the bias is
   $\_\_\_$.
3. An unbiased version is $\_\_\_\cdot\hat\lambda$.
4. Your turn: is $\hat\lambda$ consistent? Which theorem do you need?

<details><summary>Answers</summary>

2: $\lambda/(n-1)$; at $n = 10$, $\mathbb E\hat\lambda = 1.111\lambda$ (simulated: 1.111).
3: $\frac{n-1}{n}$, i.e. $(n-1)/\sum X_i$. 4: Yes: $\bar X \to 1/\lambda$ by the law of large
numbers and $x \mapsto 1/x$ is continuous at $1/\lambda > 0$, so the continuous mapping theorem
gives $\hat\lambda \to \lambda$.

</details>

## 6. Quick checks

1. Prove MSE $=$ bias$^2$ $+$ variance in one line.
2. Is $\bar X^2$ unbiased for $\mu^2$? Is it consistent?
3. Why is the method-of-moments estimator usually consistent?
4. Which is more efficient for Gaussian data, the mean or the median, and by how much?
5. What does it mean for an estimator to be inadmissible?

<details><summary>Answers</summary>

1. $\mathbb E(\hat\theta - \theta)^2 = \mathbb E(\hat\theta - \mathbb E\hat\theta)^2 + (\mathbb E\hat\theta - \theta)^2$, since the cross term $2(\mathbb E\hat\theta - \theta)\mathbb E(\hat\theta - \mathbb E\hat\theta)$ is 0.
2. No: $\mathbb E\bar X^2 = \mu^2 + \sigma^2/n$. Yes: $\bar X \to \mu$ and squaring is continuous.
3. Sample moments converge to population moments by the LLN, and if the moment map can be inverted continuously, the continuous mapping theorem does the rest.
4. The mean: the median's variance is $\pi/2 \approx 1.57$ times larger.
5. Some other estimator has risk no larger at every $\theta$ and strictly smaller at some $\theta$.

</details>

## 7. Theory

### The bias–variance decomposition

**Proposition 1.** If $\mathbb E\hat\theta^2 < \infty$, then
$\mathbb E(\hat\theta - \theta)^2 = (\mathbb E\hat\theta - \theta)^2 + \operatorname{Var}\hat\theta$.
For a vector, $\mathbb E\|\hat\theta - \theta\|^2 = \|\mathbb E\hat\theta - \theta\|^2 +
\operatorname{tr}\operatorname{Cov}\hat\theta$.

*Proof.* Write $\hat\theta - \theta = (\hat\theta - \mathbb E\hat\theta) + (\mathbb E\hat\theta -
\theta)$, square and take expectations. The cross term is
$2(\mathbb E\hat\theta - \theta)^\top\mathbb E(\hat\theta - \mathbb E\hat\theta) = 0$. $\square$

It's Pythagoras: in the space of random variables with inner product $\mathbb E[UV]$, the random
part $\hat\theta - \mathbb E\hat\theta$ is orthogonal to every constant.

### Consistency

**Proposition 2.** If $b_n(\theta) \to 0$ and $\operatorname{Var}_\theta\hat\theta_n \to 0$, then
$\hat\theta_n$ is consistent.

*Proof.* Markov's inequality on $(\hat\theta_n - \theta)^2$:
$P(|\hat\theta_n - \theta| > \varepsilon) \le \mathrm{MSE}_n/\varepsilon^2 = (b_n^2 +
\operatorname{Var}\hat\theta_n)/\varepsilon^2 \to 0$. $\square$

The converse fails: a consistent estimator can have infinite variance (for instance $1/\bar X$ for
data that put positive density at 0, or any estimator with a tiny chance of a huge error). And
neither unbiasedness nor consistency implies the other. $X_1$ alone is unbiased for $\mu$ and not
consistent; $\bar X + 1/n$ is biased and consistent.

**Proposition 3 (continuous mapping).** If $\hat\theta_n \to \theta$ in probability and $g$ is
continuous at $\theta$, then $g(\hat\theta_n) \to g(\theta)$ in probability.

*Proof.* Given $\varepsilon > 0$, choose $\delta$ with $|x - \theta| \le \delta \Rightarrow
|g(x) - g(\theta)| \le \varepsilon$. Then $P(|g(\hat\theta_n) - g(\theta)| > \varepsilon) \le
P(|\hat\theta_n - \theta| > \delta) \to 0$. $\square$

This uses <Ref to="math/probability/modes-of-convergence">convergence in probability</Ref> and is
why consistency is the robust property: it passes through smooth functions, and unbiasedness
doesn't ($\bar X$ is unbiased for $\mu$, $\bar X^2$ isn't for $\mu^2$).

**Corollary 4 (method of moments).** If the moment map $m(\theta) = (\mathbb E_\theta X, \dots,
\mathbb E_\theta X^k)$ is one-to-one with a continuous inverse near the true $\theta$, and
$\mathbb E|X|^k < \infty$, then the method-of-moments estimator is consistent.

*Proof.* The sample moments converge to $m(\theta)$ almost surely by the strong law, and
$\hat\theta = m^{-1}(\text{sample moments})$ converges by Proposition 3. $\square$

By the multivariate CLT and the delta method, it's also asymptotically normal, with covariance
$\frac1n (Dm)^{-1}\Sigma (Dm)^{-\top}$ where $\Sigma$ is the covariance of $(X, \dots, X^k)$. That
variance is usually larger than the MLE's; <a href="/math/statistics/fisher-information/">Fisher
information</a> says by how much.

### Efficiency of the median

**Theorem 5.** Let $X_i$ be i.i.d. with a density $f$ that is continuous and positive at the median
$m$. Then $\sqrt n(\hat m_n - m) \to N\big(0, \frac{1}{4f(m)^2}\big)$.

*Proof sketch.* $\hat m_n \le m + t/\sqrt n$ if and only if at least half the observations are at
most $m + t/\sqrt n$. The count of those is Binomial$(n, p_n)$ with $p_n = F(m + t/\sqrt n) =
\frac12 + f(m)t/\sqrt n + o(1/\sqrt n)$. By the CLT for binomials,
$P(\hat m_n \le m + t/\sqrt n) \approx P\big(\text{Bin}(n, p_n) \ge n/2\big) \to
\Phi\big(2f(m)t\big)$, which is the CDF of $N(0, 1/(4f(m)^2))$ at $t$. $\square$

For $N(\mu, \sigma^2)$, $f(m) = 1/(\sigma\sqrt{2\pi})$, so the median's asymptotic variance is
$\pi\sigma^2/(2n)$: efficiency $2/\pi = 0.64$ relative to the mean. For the Laplace density
$\frac{1}{2b}e^{-|x|/b}$ with variance $2b^2$, $f(m) = 1/(2b)$, so the median's variance is
$b^2/n$ against the mean's $2b^2/n$: the median is twice as efficient. Where the density is peaked
at the centre and the tails are heavy, the median wins.

### Shrinkage and Stein's paradox

Shrinking toward a point trades bias for variance. For a scalar, $c\bar X$ has MSE
$c^2\sigma^2/n + (1 - c)^2\mu^2$, minimised at $c = \mu^2/(\mu^2 + \sigma^2/n) < 1$. But that
$c$ depends on the unknown $\mu$, and for any fixed $c < 1$ the MSE is worse than $\bar X$'s once
$|\mu|$ is large. In one dimension $\bar X$ is admissible (Blyth's method), so no estimator beats it
everywhere. In two dimensions too. In three or more, something changes.

**Theorem 6 (James–Stein).** Let $X \sim N(\theta, I_d)$ with $d \ge 3$, and
$\hat\theta_{JS} = \big(1 - \frac{d-2}{\|X\|^2}\big)X$. Then for every $\theta \in \mathbb R^d$,

$$\mathbb E\|\hat\theta_{JS} - \theta\|^2 = d - (d-2)^2\,\mathbb E\frac{1}{\|X\|^2} < d = \mathbb E\|X - \theta\|^2.$$

So $X$ is inadmissible.

*Proof.* We use **Stein's lemma**: if $Z \sim N(\theta_i, 1)$ and $h$ is weakly differentiable with
$\mathbb E|h'(Z)| < \infty$, then $\mathbb E[(Z - \theta_i)h(Z)] = \mathbb E[h'(Z)]$. (Integrate by
parts: $(z - \theta_i)\phi(z - \theta_i) = -\frac{d}{dz}\phi(z - \theta_i)$.) Write
$\hat\theta_{JS} = X - g(X)$ with $g(x) = (d-2)x/\|x\|^2$. Then

$$\mathbb E\|X - g(X) - \theta\|^2 = \mathbb E\|X - \theta\|^2 - 2\,\mathbb E\big[(X - \theta)^\top g(X)\big] + \mathbb E\|g(X)\|^2.$$

The first term is $d$. By Stein's lemma applied coordinate by coordinate (conditioning on the
others), $\mathbb E[(X - \theta)^\top g(X)] = \mathbb E[\nabla\cdot g(X)]$, and
$\nabla\cdot\frac{x}{\|x\|^2} = \frac{d}{\|x\|^2} - \frac{2\|x\|^2}{\|x\|^4} = \frac{d-2}{\|x\|^2}$,
so this term is $(d-2)^2\mathbb E\|X\|^{-2}$. The last term is $(d-2)^2\mathbb E\|X\|^{-2}$. Total:
$d - 2(d-2)^2\mathbb E\|X\|^{-2} + (d-2)^2\mathbb E\|X\|^{-2}$. Finally $\mathbb E\|X\|^{-2} <
\infty$ when $d \ge 3$ (the singularity $\|x\|^{-2}$ is integrable near 0 in three or more
dimensions), and it's positive. $\square$

At $\theta = 0$, $\|X\|^2 \sim \chi^2_d$ and $\mathbb E\|X\|^{-2} = 1/(d-2)$, so the risk is
exactly 2, whatever $d$. For $d = 10$, simulation gives risks 2.01, 2.74, 5.98 and 9.41 at
$\|\theta\| = 0, 1, 3, 10$: always below 10, and approaching it as $\|\theta\|$ grows. The
"positive-part" version that clips the factor at 0 is better still (3.12 against 3.64 at
$\theta = 0.5\cdot\mathbf 1$). Nothing is special about 0: shrinking toward any fixed point, or
toward the grand mean $\bar X\mathbf 1$ (with $d - 3$ in place of $d - 2$), works the same way.

Why should unrelated problems help each other? The estimator doesn't think the coordinates are
related; the *risk* adds them up. Shrinking hurts the few coordinates that are far from the shrinkage
point and helps the many that are near it, and the identity above shows that the total always comes
out ahead. In the Bayesian reading, $\hat\theta_{JS}$ estimates the posterior mean under a prior
$\theta_i \sim N(0, \tau^2)$, learning $\tau^2$ from the spread of the data, which is
<a href="/math/statistics/empirical-bayes/">empirical Bayes</a>.

### Going deeper

- **Minimum-variance unbiased estimators.** Among unbiased estimators, the best (if it exists) is a
  function of a complete sufficient statistic (Lehmann–Scheffé); $\frac{n+1}{n}M$ is it for the
  uniform. See <a href="/math/statistics/sufficiency/">sufficiency</a>.
- **Lower bounds.** No unbiased estimator in a regular model has variance below $1/I_n(\theta)$, the
  <a href="/math/statistics/fisher-information/">Cramér–Rao bound</a>. The uniform isn't regular
  (its support depends on $\theta$), which is why $M$ beats the $1/n$ rate.
- **Minimax and Bayes.** Instead of comparing risk functions pointwise, compare their maximum
  (minimax) or their average under a prior (Bayes risk). These are the subject of
  <a href="/math/statistics/decision-theory/">statistical decision theory</a>.
- **Super-efficiency.** Hodges' estimator (set $\bar X$ to 0 when $|\bar X| < n^{-1/4}$) beats
  $\bar X$ asymptotically at $\theta = 0$ and is terrible near it; Le Cam showed such
  improvements can happen only on a set of measure zero.

## 8. Pitfalls

- **Treating unbiasedness as a requirement.** It isn't preserved by transformations, it can force
  absurd answers (the unique unbiased estimator of $e^{-2\lambda}$ from one Poisson observation is
  $(-1)^X$, which is negative half the time), and it often costs MSE.
- **Reporting a point estimate without its spread.** An estimate's SE is part of the estimate.
- **Comparing estimators on one sample.** Recipe (ii) in the hook might land closer to the truth on
  your sample. Estimators are compared by their behaviour over all samples, not by one outcome.
- **Confusing the two bias–variance trade-offs.** Here bias and variance are of an estimator of a
  number. In <Ref to="ml/classical/generalisation">generalisation</Ref> they're of a fitted
  function's prediction at each input, averaged over training sets; the algebra is the same.
- **Assuming the MLE is best at small $n$.** The MLE of $\sigma^2$ and the max of a uniform are both
  beaten at every sample size.

## 9. Simulation

[`sims/point_estimation.py`](sims/point_estimation.py) recomputes every number above:
- the tank estimates and the bias and SD of the three recipes at $N = 74$;
- the uniform table, simulated and exact;
- the MSE of the Gaussian sum of squares divided by $n - 1$, $n$ and $n + 1$;
- the mean against the median for normal, Laplace and $t_3$ data;
- consistency of the mean of exponentials against Chebyshev's bound;
- the method of moments for a Gamma, James–Stein risks at several $\|\theta\|$, a baseball-style
  shrinkage example and the faded example's bias.

## 12. Connections

- ← An estimator is a statistic, judged by its
  <Ref to="math/statistics/sampling-distributions">sampling distribution</Ref>. Consistency is
  <Ref to="math/probability/modes-of-convergence">convergence in probability</Ref>. Squared error is
  one choice among those in <Ref to="math/statistics/choosing-a-loss">choosing a loss</Ref>.
- → <Ref to="ml/classical/generalisation">Generalisation</Ref> uses the same decomposition for
  prediction error. <a href="/math/statistics/fisher-information/">Fisher information</a> bounds
  the variance of unbiased estimators, and
  <a href="/math/statistics/regularised-regression/">ridge regression</a> is shrinkage for
  regression coefficients.
- → <a href="/math/statistics/empirical-bayes/">Empirical Bayes</a> explains James–Stein as a
  Bayesian estimator with a prior learned from the data.

## Further reading

- Wasserman, *All of Statistics*, ch. 6 and 9: the definitions and the method of moments.
- Casella and Berger, *Statistical Inference*, ch. 7: finding estimators and evaluating them.
- Efron and Hastie, *Computer Age Statistical Inference*, ch. 7: James–Stein and ridge, with the
  baseball example.
- Lehmann and Casella, *Theory of Point Estimation*, ch. 2 and 5: unbiasedness and admissibility, for
  the D3 view.

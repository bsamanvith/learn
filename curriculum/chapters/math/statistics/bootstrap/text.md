# The bootstrap

Every estimate needs an error bar. For a sample mean, the classical formula $s/\sqrt n$ gives one. For
a median, a correlation, a ratio, a quantile, the AUC of a classifier or the accuracy of a model on a
test set, formulas are harder to find or don't exist. The bootstrap gives a single recipe for all of
them: treat the data as the population, resample it, and recompute.

This chapter covers:
- the plug-in principle and the empirical distribution;
- bootstrap standard errors, bias estimates and the Monte Carlo error from finite $B$;
- percentile, basic, bootstrap-$t$ and BCa intervals, and how accurate they are;
- why the bootstrap works for smooth statistics;
- the jackknife and the parametric bootstrap;
- where it fails: extremes, heavy tails, dependence, small samples;
- bagging.

## 1. Hook: an error bar for a correlation

Efron's law-school data has the average LSAT score and undergraduate GPA of 15 law schools. The
sample correlation is $r = 0.776$. How precise is it?

The textbook approximation for bivariate normal data is $\operatorname{se}(r) \approx (1 - r^2)/\sqrt{n - 3} = 0.115$.
But 15 points can't tell you whether the data are bivariate normal, and the formula is only an
approximation even then.

The bootstrap does this instead:
1. Draw 15 schools from the 15, with replacement.
2. Compute their correlation $r^*$.
3. Repeat $B = 20{,}000$ times.

The standard deviation of the $r^*$ values is $0.132$. That is the bootstrap standard error, computed
with no formula and no distributional assumption. The 2.5% and 97.5% quantiles of the $r^*$ give a
95% interval, $[0.46, 0.96]$, which is lopsided, as it should be for a correlation near 1.

## 2. Intuition: the sample as a stand-in for the population

The standard error of $\hat\theta$ answers a question about data you don't have: if you could draw many
datasets of size $n$ from the population $F$ and compute $\hat\theta$ on each, how much would the values
spread? Call this $\operatorname{se}_F(\hat\theta)$. It depends on $F$, which you don't know.

But you have a sample, and the sample is the best available picture of $F$. Its empirical
distribution $\hat F_n$ puts mass $1/n$ on each observation. So ask the same question with $\hat F_n$ in
place of $F$: if you drew many datasets of size $n$ from $\hat F_n$, how much would $\hat\theta$ spread?
That question you can answer, by simulation, because drawing from $\hat F_n$ means drawing from your
data with replacement.

The bootstrap relies on an analogy:

$$\frac{\hat\theta - \theta}{\text{(scale)}} \text{ under } F \quad\approx\quad \frac{\hat\theta^* - \hat\theta}{\text{(scale)}} \text{ under } \hat F_n .$$

The population is to the sample as the sample is to the resample. The bootstrap distribution doesn't
tell you where $\theta$ is. It tells you how far $\hat\theta$ tends to be from it.

## 3. Definition

Let $x_1, \dots, x_n$ be i.i.d. from $F$, and $\hat\theta = t(x_1, \dots, x_n)$ a statistic.

- The **empirical distribution** is $\hat F_n = \frac1n\sum_i\delta_{x_i}$.
- The **plug-in principle** estimates any functional $\psi(F)$ by $\psi(\hat F_n)$.
- A **bootstrap sample** $x^*_1, \dots, x^*_n$ is an i.i.d. sample from $\hat F_n$: $n$ draws with
  replacement from the data. A **bootstrap replicate** is $\hat\theta^* = t(x^*_1, \dots, x^*_n)$.
- The **ideal bootstrap standard error** is $\operatorname{se}_{\hat F_n}(\hat\theta^*)$, the standard
  deviation of $\hat\theta^*$ over all $n^n$ equally likely resamples. In practice it is approximated
  from $B$ random replicates:

$$\widehat{\operatorname{se}}_B = \sqrt{\frac{1}{B-1}\sum_{b=1}^B\big(\hat\theta^*_b - \bar\theta^*\big)^2} .$$

- The **bootstrap bias estimate** is $\bar\theta^* - \hat\theta$.
- **Intervals** at level $1 - 2\alpha$, with $q_p$ the $p$-quantile of the replicates:
  - percentile: $[q_\alpha, q_{1-\alpha}]$;
  - basic: $[2\hat\theta - q_{1-\alpha}, 2\hat\theta - q_\alpha]$;
  - bootstrap-$t$: $[\hat\theta - t^*_{1-\alpha}\widehat{\operatorname{se}}, \hat\theta - t^*_\alpha\widehat{\operatorname{se}}]$,
    where $t^*_p$ are quantiles of $(\hat\theta^* - \hat\theta)/\widehat{\operatorname{se}}^*$ and each resample's
    own standard error $\widehat{\operatorname{se}}^*$ is computed by a formula or a nested bootstrap.

## 4. Worked examples

### (a) How many distinct points?

A particular data point is missed by one draw with probability $1 - 1/n$, and by all $n$ draws with
probability $(1 - 1/n)^n$. So the expected fraction of distinct points in a resample is
$1 - (1 - 1/n)^n$: $0.672$ for $n = 5$, $0.642$ for $n = 20$, and $1 - 1/e = 0.632$ in the limit. Each
resample repeats about a third of the data and leaves out about a third.

### (b) The law-school correlation

Continuing the hook, with $B = 20{,}000$:

| method | standard error | 95% interval |
|---|---|---|
| normal-theory formula | 0.115 | $[0.44, 0.92]$ (Fisher $z$) |
| nonparametric bootstrap | 0.132 | $[0.46, 0.96]$ (percentile) |
| parametric bootstrap (bivariate normal) | 0.120 | |
| jackknife | 0.143 | |

The bootstrap's bias estimate is $\bar r^* - r = -0.006$, small next to the standard error. The naive
normal interval $r \pm 1.96\,\widehat{\operatorname{se}} = [0.52, 1.04]$ goes past 1, which is impossible.
The percentile interval respects the range automatically.

### (c) The Monte Carlo error

Using $B$ replicates adds simulation noise on top of the statistical uncertainty. Repeating the
law-school calculation with fresh replicates, the standard error estimate varies with standard
deviation 0.023 for $B = 25$, 0.008 for $B = 200$ and 0.0025 for $B = 2{,}000$. Efron and Tibshirani's
rule of thumb: $B = 200$ is plenty for a standard error, but percentile intervals need $B \ge 1{,}000$,
because their endpoints depend on a few replicates in the tails.

### (d) A median

Draw 25 points from an exponential(1) population and take the median. In one run the bootstrap
standard error is $0.151$, while the true standard deviation of the median, found by simulating
20,000 fresh samples, is $0.203$, close to the asymptotic $1/(2f(m)\sqrt n) = 0.200$. The bootstrap is
consistent for the median, but at small $n$ its estimate is noisy, because the median of a resample
can only take a few distinct values near the middle of the data.

## 5. Faded example

For the mean, the bootstrap can be done exactly. Let $\hat\sigma^2 = \frac1n\sum_i(x_i - \bar x)^2$.

1. A resample's mean is $\bar x^* = \frac1n\sum_jx^*_j$ with $x^*_j$ i.i.d. from $\hat F_n$.
2. Under $\hat F_n$, each $x^*_j$ has mean $\bar x$ and variance $\_\_\_$.
3. So $\operatorname{Var}_{\hat F_n}(\bar x^*) = \_\_\_$.
4. Your turn: compare with the usual $s^2/n$, where $s^2$ divides by $n - 1$. For the data
   $2.1, 3.4, 1.9, 5.6, 4.2, 3.3, 2.8, 6.1$, compute both.

<details><summary>Answers</summary>

2: $\hat\sigma^2$, the variance of a distribution with mass $1/n$ at each $x_i$.
3: $\hat\sigma^2/n$.
4: The bootstrap variance is smaller by the factor $(n-1)/n$. For these 8 numbers it is
$0.2574$ against $s^2/n = 0.2942$. A simulation with 200,000 resamples gives $0.2571$. The plug-in
principle inherits the downward bias of the plug-in variance.

</details>

## 6. Quick checks

1. Is the bootstrap distribution of $\hat\theta^*$ centred at $\theta$?
2. Why sample *with* replacement?
3. What is the probability that a given point is missing from a bootstrap sample of size $n$?
4. Which needs more resamples, a standard error or a 95% percentile interval?
5. Why does the bootstrap fail for the sample maximum of a uniform$(0, \theta)$ sample?
6. A time series has strong autocorrelation. What goes wrong with the plain bootstrap?

<details><summary>Answers</summary>

1. No, at $\hat\theta$, roughly. It estimates the spread and shape of $\hat\theta$ around $\theta$.
2. Without replacement, every resample is a permutation of the data and $\hat\theta^* = \hat\theta$
   for any symmetric statistic: there is no variation to measure.
3. $(1 - 1/n)^n \approx 1/e = 0.368$.
4. The interval, because its endpoints are tail quantiles.
5. The resample's maximum equals the sample maximum with probability about 0.632, so the bootstrap
   distribution has a large atom where the true one is continuous.
6. Resampling individual points makes them independent, so it ignores the correlation and usually
   underestimates the standard error. Resample blocks instead.

</details>

## 7. Theory

### Why it works

Write the statistic as a functional, $\hat\theta = T(\hat F_n)$ and $\theta = T(F)$. The bootstrap claims
that the distribution of $\sqrt n(T(\hat F^*_n) - T(\hat F_n))$ given the data approximates that of
$\sqrt n(T(\hat F_n) - T(F))$.

For a **smooth** functional, a first-order expansion gives

$$T(G) \approx T(F) + \int\phi_F(x)\,d(G - F)(x),$$

where $\phi_F$ is the influence function, so $\sqrt n(T(\hat F_n) - T(F)) \approx \frac{1}{\sqrt n}\sum_i\phi_F(x_i) \to N(0, \operatorname{Var}_F\phi_F)$
by the central limit theorem. The same expansion around $\hat F_n$ gives
$\sqrt n(T(\hat F^*_n) - T(\hat F_n)) \approx \frac{1}{\sqrt n}\sum_j\phi_{\hat F_n}(x^*_j)$, and a
conditional central limit theorem shows this converges to $N(0, \operatorname{Var}_F\phi_F)$ too, for almost
every sequence of data. Bickel and Freedman (1981) proved this for the mean and for smooth functions of
means. The general version needs $T$ to be Hadamard differentiable, which covers means, variances,
correlations, quantiles at points where the density is positive, and M-estimators. This is the
functional delta method run twice: once for the truth and once for the bootstrap.

### How accurate are the intervals?

The normal interval $\hat\theta \pm z_{1-\alpha}\widehat{\operatorname{se}}$ has coverage error of order
$n^{-1/2}$ for one-sided intervals, because it ignores skewness. Edgeworth expansions (Hall, 1992)
show:
- the percentile and basic intervals also have one-sided coverage error $O(n^{-1/2})$;
- the **bootstrap-$t$** is **second-order accurate**, with error $O(n^{-1})$, because the studentised
  statistic is asymptotically pivotal: its limiting distribution doesn't depend on $F$, so the
  bootstrap captures the skewness correction;
- **BCa** (bias-corrected and accelerated, Efron 1987) adjusts the percentile levels using a bias
  correction $z_0 = \Phi^{-1}(\#\{\hat\theta^*_b < \hat\theta\}/B)$ and an acceleration $a$, usually
  estimated from the jackknife. It is also second-order accurate, and transformation-respecting.

In a simulation with exponential(1) data, nominal 95% intervals for the mean cover:

| $n$ | $t$ interval | percentile | basic | bootstrap-$t$ |
|---|---|---|---|---|
| 10 | 0.913 | 0.867 | 0.840 | 0.940 |
| 40 | 0.938 | 0.929 | 0.922 | 0.946 |

The basic interval does worst because it reflects the skewness the wrong way. The bootstrap-$t$ does
best, as the theory predicts, though it can be unstable when the per-resample standard errors are
noisy.

### The jackknife

Before the bootstrap there was the **jackknife** (Quenouille 1949, Tukey 1958). Leave out each point
in turn, compute $\hat\theta_{(i)}$, and set

$$\widehat{\operatorname{se}}_{\text{jack}} = \sqrt{\frac{n-1}{n}\sum_i\big(\hat\theta_{(i)} - \bar\theta_{(\cdot)}\big)^2} .$$

It is a linear approximation to the bootstrap and needs only $n$ evaluations. It works for smooth
statistics, gives $0.143$ for the law-school correlation, and fails for the median, whose leave-one-out
values take only two distinct values. Efron's 1979 paper, "Bootstrap methods: another look at the
jackknife", introduced the bootstrap as a generalisation.

### The parametric bootstrap

If you trust a model $F_\beta$, resample from $F_{\hat\beta}$ instead of $\hat F_n$. For the law-school
data, resampling from a fitted bivariate normal gives a standard error of $0.120$, close to the normal
theory, because it assumes the same thing. The parametric bootstrap is more efficient when the model
is right and can be badly wrong when it isn't. It is the standard way to calibrate test statistics
whose null distribution is awkward, such as likelihood ratios near a boundary.

### When it fails

The bootstrap needs $\hat F_n$ to look like $F$ through the eyes of the statistic. That fails when:

- **The statistic depends on the tails.** For $X \sim \text{Uniform}(0, \theta)$ and
  $\hat\theta = \max_ix_i$, $n(\theta - \hat\theta)/\theta \to \text{Exp}(1)$, a continuous law. But
  $P^*(\hat\theta^* = \hat\theta) = 1 - (1 - 1/n)^n \to 0.632$, so the bootstrap law of $n(\hat\theta - \hat\theta^*)$
  has an atom of 63% at 0 and never converges to the truth. In simulation with $n = 50$ the atom is 0.639.
  The **$m$-out-of-$n$ bootstrap**, resampling $m \ll n$ points with $m \to \infty$ and $m/n \to 0$, repairs
  it.
- **The variance is infinite.** Athreya (1987) showed that for the mean of data in the domain of
  attraction of a stable law with index $\alpha < 2$, the bootstrap distribution converges to a
  random limit, not the right one. For Pareto data with $\alpha = 1.5$ and $n = 100$, nominal 95%
  percentile intervals cover the true mean 73% of the time.
- **The data are dependent.** The i.i.d. bootstrap destroys serial correlation. For an AR(1) series
  with $\phi = 0.7$ and $n = 200$, it gives a standard error for the mean of $0.097$ against the true
  $0.236$. The **moving-block bootstrap** (Künsch 1989) resamples blocks of consecutive observations,
  giving $0.217$ with blocks of 20. Block length trades bias against variance.
- **The parameter is on a boundary**, such as a variance component that may be zero, or the
  statistic is not smooth at the truth, such as $|\bar x|$ when the mean is 0.
- **The sample is very small.** With $n = 5$, $\hat F_n$ is a crude stand-in for anything.

### Bagging

Breiman (1996) used the bootstrap to build models rather than error bars: fit a predictor
$\hat f^{*b}$ to each bootstrap sample and average, $\hat f_{\text{bag}} = \frac1B\sum_b\hat f^{*b}$. For an
unstable, low-bias learner like a deep tree this reduces variance, since averaging $B$ predictors with
variance $\sigma^2$ and pairwise correlation $\rho$ gives variance $\rho\sigma^2 + (1 - \rho)\sigma^2/B$.
Each point is out of bag for about 36.8% of the models, and predicting it with only those models
gives the out-of-bag error estimate. Random forests decorrelate the trees further by sampling features
at each split (<Ref to="ml/trees/random-forests">bagging and random forests</Ref>).

### Going deeper

- **Bootstrap hypothesis tests.** To test $H_0$, resample from an estimate of $F$ that satisfies
  $H_0$ (for example, centre the data at the hypothesised mean). For exchangeable null hypotheses a
  [permutation test](/math/statistics/nonparametric-tests/) is exact and usually preferable.
- **The .632 estimator.** Out-of-bag error is pessimistic, since each model sees only 63% of the
  distinct points; training error is optimistic. Efron's .632 and .632+ estimators combine them.
- **Wild and residual bootstraps** for regression: resample residuals, or multiply them by random
  signs, which keeps the design fixed and handles heteroscedasticity.
- **Bayesian bootstrap** (Rubin 1981): instead of multinomial counts, weight the points by a
  Dirichlet(1, …, 1) vector. It is the posterior under a noninformative Dirichlet-process prior, and
  numerically almost the same as the bootstrap.
- **Uncertainty in machine learning.** Bootstrap ensembles of networks are one route to predictive
  uncertainty, though in deep learning random initialisation alone gives similar diversity ("deep
  ensembles"). See [uncertainty quantification](/ml/trust/uncertainty-quantification/). Test-set
  accuracies and benchmark differences are routinely given bootstrap intervals by resampling test
  examples.

## 8. Pitfalls

- **Treating the bootstrap distribution as a posterior for $\theta$.** It is centred at $\hat\theta$,
  and the percentile interval inherits any bias.
- **Resampling the wrong unit.** With clustered data (several measurements per patient, several
  sentences per document), resample clusters. With time series, resample blocks. The resampling
  must copy how the data were generated.
- **Too few replicates for intervals.** $B = 100$ is fine for a standard error, not for 2.5%
  quantiles.
- **Using it for extremes, boundaries or heavy tails** without checking, or with very small $n$.
- **Forgetting the whole pipeline.** If you chose features, tuned hyperparameters or removed outliers
  using the data, the resampling must redo those steps on every resample, or the error bar will be
  too small.

## 9. Simulation

[`sims/bootstrap.py`](sims/bootstrap.py) recomputes every number above:
- the expected fraction of distinct points;
- the law-school correlation: bootstrap, parametric bootstrap, jackknife, Fisher $z$ and the
  Monte Carlo error for several $B$;
- the median example;
- coverage of four interval methods for exponential data;
- the three failures: the uniform maximum, Pareto means, and an AR(1) series with the moving-block
  fix;
- the answers to the exercises.

## 12. Connections

- ← Standard errors, confidence intervals and their coverage come from
  <Ref to="math/statistics/confidence-and-testing">confidence intervals and tests</Ref>.
- → <Ref to="ml/trees/random-forests">Bagging and random forests</Ref> train each tree on a bootstrap
  sample.
- → [Nonparametric tests](/math/statistics/nonparametric-tests/) resample under a null hypothesis,
  and [uncertainty quantification](/ml/trust/uncertainty-quantification/) uses bootstrap ensembles.
- → The influence-function expansion is the delta method from
  [MLE asymptotics](/math/statistics/mle-asymptotics/).

## Further reading

- Efron and Hastie, *Computer Age Statistical Inference*, ch. 10–11: the jackknife, the bootstrap and
  bootstrap intervals, by the bootstrap's inventor. Free online.
- Wasserman, *All of Statistics*, ch. 8: short and precise.
- Efron and Tibshirani, *An Introduction to the Bootstrap* (1993): the classic, with many examples.
- Davison and Hinkley, *Bootstrap Methods and their Application* (1997): practical methods for
  regression, time series and tests.
- Efron, "Bootstrap methods: another look at the jackknife" (1979): the original paper.

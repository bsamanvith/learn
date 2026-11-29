# Empirical Bayes and James–Stein shrinkage

Estimate one batting average, one school's effect or one gene's expression change, and the best you can do is the
observed value. Estimate hundreds at once and something strange happens: you can do better for all of them together by
pulling each estimate towards the others. The reason is that the collection tells you how spread out the true values
are, and so how much of each observation's distance from the crowd is noise. That spread is a prior, estimated from
the data. Using it is empirical Bayes, a middle way between treating each case alone and the full Bayesian treatment of
<Ref to="math/statistics/conjugate-priors">conjugate priors</Ref>. Its most surprising consequence, Stein's paradox, is that
the sample mean is inadmissible in three or more dimensions, even when the quantities have nothing to do with each
other.

## 1. Hook: predicting batting averages

Efron and Morris took the batting averages of 18 major-league players after their first 45 at-bats of the 1970 season
and asked how well they predict each player's average over the rest of the season. Two predictors: each player's own
average (the MLE), and the James–Stein estimate, which pulls each average 79% of the way to the group mean of 0.265.

| player | after 45 at-bats | James–Stein | rest of season |
|---|---|---|---|
| Clemente | 0.400 | 0.294 | 0.346 |
| F. Robinson | 0.378 | 0.289 | 0.298 |
| Johnstone | 0.333 | 0.280 | 0.222 |
| L. Alvarado | 0.267 | 0.266 | 0.210 |
| Munson | 0.178 | 0.247 | 0.316 |
| Alvis | 0.156 | 0.242 | 0.200 |
| *total squared error, all 18* | *0.0755* | *0.0214* | |

James–Stein's total squared error is **3.5 times smaller**, and it is closer for 16 of the 18 players. Clemente really was
the best hitter; he was not a 0.400 hitter. Munson was not a 0.178 hitter either. Early-season extremes are partly luck,
and the spread of all 18 averages says how much.

## 2. Intuition: the crowd knows the noise

Suppose each observed $x_i$ is a true value $\theta_i$ plus noise of known variance $\sigma^2$. If the $\theta_i$ were identical, every bit
of spread in the $x_i$ would be noise, and you should report the grand mean for everyone. If the $\theta_i$ were wildly
different, the noise would be negligible and you should report each $x_i$ as is. The truth lies between, and the data
locate it: the variance of the $x_i$ is about $\tau^2 + \sigma^2$, where $\tau^2$ is the variance of the true values. Since $\sigma^2$ is known,
the excess spread estimates $\tau^2$, and the Bayes rule for a normal prior with that spread shrinks each $x_i$ towards the
mean by the fraction $\sigma^2/(\sigma^2 + \tau^2)$ of the noise.

For the batters, $\sigma^2 = 0.265 \times 0.735/45 = 0.0043$ (binomial noise in 45 at-bats), and the 18 averages have a
variance only a little larger than that. Most of the spread is noise, so the shrinkage is strong.

This also explains the **winner's curse**: if you select the largest of many noisy estimates, you have selected for
positive noise. The selected cases will, on average, do worse next time. Shrinkage is the correction, and Tweedie's
formula computes it without assuming a normal prior.

## 3. Definitions

- **Normal means problem**: $x_i \mid \theta_i \sim N(\theta_i, \sigma^2)$ independently, $i = 1, \dots, k$, with $\sigma^2$ known. Loss $\sum_i(\hat\theta_i - \theta_i)^2$; risk
  $R(\theta, \hat\theta) = \mathbb E_\theta\lVert\hat\theta - \theta\rVert^2$.
- **Admissible**: no other estimator has risk at least as small for every $\theta$ and strictly smaller for some.
- **James–Stein estimator** (towards 0): $\hat\theta^{\mathrm{JS}} = \big(1 - (k - 2)\sigma^2/\lVert x\rVert^2\big)x$; towards the mean,
  $\bar x + \big(1 - (k - 3)\sigma^2/S\big)(x - \bar x)$ with $S = \sum_i(x_i - \bar x)^2$. **Positive part**: replace the factor by $\max(0, \cdot)$.
- **Empirical Bayes**: assume $\theta_i \sim g$, estimate $g$ (or what the Bayes rule needs from it) from the marginal distribution of
  all the $x_i$, and plug it into the Bayes rule.
- **Marginal density** $f(x) = \int\varphi_\sigma(x - \theta)g(\theta)\,d\theta$.
- **Local false discovery rate**: for z-values from a two-groups model $f = \pi_0f_0 + \pi_1f_1$, $\mathrm{fdr}(z) = \pi_0f_0(z)/f(z) = P(\text{null} \mid z)$.

## 4. Worked examples

### (a) The batters, step by step

The grand mean is $\bar x = 0.2654$ and $S = \sum(x_i - \bar x)^2 = 0.0824$ over $k = 18$ players. The shrinkage factor is
$1 - (k - 3)\sigma^2/S = 1 - 15 \times 0.00433/0.0824 = 0.212$: each player keeps 21% of their distance from the mean. Clemente:
$0.2654 + 0.212 \times (0.400 - 0.2654) = 0.294$.

The empirical Bayes reading: the variance of the 18 averages, $S/17 = 0.00485$, is barely above the noise variance $0.00433$,
so $\hat\tau^2 = 0.00052$ ($\hat\tau = 0.023$: true averages differ by a couple of percentage points), and the Bayes rule keeps
$\tau^2/(\tau^2 + \sigma^2) = 0.11$ of each deviation. James–Stein's unbiased version of the same quantity gives 0.21.

### (b) How much James–Stein gains

With $\sigma = 1$ and $k = 10$, the MLE has risk 10 whatever $\theta$ is. Simulated risks of James–Stein towards 0:

| true $\theta$ | $\lVert\theta\rVert^2$ | James–Stein | positive part |
|---|---|---|---|
| all 0 | 0 | 2.00 | 1.26 |
| evenly spaced from $-2$ to 2 | 16.3 | 7.20 | 7.18 |
| all 5 | 250 | 9.75 | 9.75 |

It always wins, by a lot near the target and by a little far away. For $k = 100$ means drawn from $N(0, 1)$ the risk halves,
from 100 to 49.5, close to the Bayes risk of 50 for the true prior. At $k = 3$ and $\theta = 0$ the risk is exactly 2, against 3.

### (c) Tweedie's formula and the winner's curse

Take 5,000 cases: 90% have $\theta = 0$, 10% have $\theta \sim N(3, 1)$, and we see $x = \theta + N(0, 1)$. The 20 largest $x$ average 6.16, but
their true $\theta$ average 4.67: selection has inflated them by 1.5. Tweedie's formula with the true marginal density,
$\hat\theta = x + \frac{d}{dx}\log f(x)$, gives 4.58, and cuts the mean squared error over those 20 from 2.48 to 0.23. At $x = 2$ it
says $\mathbb E[\theta \mid x] = 0.78$: most cases with $x = 2$ are nulls that got lucky.

In practice $f$ is unknown but can be estimated from the 5,000 $x$s, since it is the density of the observations. Lindsey's
method fits a Poisson regression of histogram counts on a polynomial in $x$. With a degree-4 polynomial the top-20 error is
0.54; with degree 5 it is 7.1, because a polynomial is extrapolating in the far tail where only a handful of points
live. Over all 5,000 cases both fits do well (0.31 and 0.29 against 0.99 for raw $x$). Tweedie corrects selection bias, but
the cases you most want to correct are those where $f$ is hardest to estimate.

## 5. Faded example

Five independent $N(\theta_i, 1)$ observations: $x = (3, -1, 2, 0.5, 1.5)$.

1. $\lVert x\rVert^2 = 9 + 1 + 4 + 0.25 + 2.25 = \dots$
2. James–Stein factor towards 0: $1 - (k - 2)/\lVert x\rVert^2 = 1 - 3/\dots = \dots$
3. Estimates: multiply each $x_i$ by the factor.
4. Why does the formula use $k - 2$ and not $k$?

<details><summary>Answers</summary>

1. 16.5.
2. $1 - 3/16.5 = 0.818$.
3. $(2.455, -0.818, 1.636, 0.409, 1.227)$.
4. Under the empirical Bayes model $\lVert x\rVert^2 \sim (1 + \tau^2)\chi^2_k$, and $\mathbb E[1/\chi^2_k] = 1/(k - 2)$, so $(k - 2)/\lVert x\rVert^2$ is unbiased for the Bayes
   shrinkage $1/(1 + \tau^2)$. The same constant minimises the risk among estimators $(1 - c/\lVert x\rVert^2)x$.
</details>

## 6. Quick checks

1. For which $k$ is the MLE of a normal mean vector inadmissible under squared error?
2. In the normal–normal model, what fraction of $x_i - \mu$ does the Bayes estimate keep?
3. State Tweedie's formula.
4. What is the local false discovery rate?
5. Does James–Stein improve every coordinate's error?

<details><summary>Answers</summary>

1. $k \ge 3$.
2. $\tau^2/(\tau^2 + \sigma^2)$.
3. $\mathbb E[\theta \mid x] = x + \sigma^2\frac{d}{dx}\log f(x)$, with $f$ the marginal density of $x$.
4. $\mathrm{fdr}(z) = \pi_0f_0(z)/f(z)$, the posterior probability that a case with statistic $z$ is null.
5. No: only the total. A coordinate far from the others (a genuinely unusual player) can be made worse; that's the
   price of borrowing strength.
</details>

## 7. Theory

### Stein's lemma and the risk of James–Stein

**Lemma** (Stein). If $X \sim N(\theta, \sigma^2)$ and $g$ is weakly differentiable with $\mathbb E\lvert g'(X)\rvert < \infty$, then $\mathbb E[(X - \theta)g(X)] = \sigma^2\mathbb Eg'(X)$.

*Proof.* Integrate by parts, using $\frac{d}{dx}\varphi_\sigma(x - \theta) = -\frac{x - \theta}{\sigma^2}\varphi_\sigma(x - \theta)$. $\square$

**Theorem** (James and Stein 1961). For $X \sim N_k(\theta, \sigma^2I)$ with $k \ge 3$,

$$R(\theta, \hat\theta^{\mathrm{JS}}) = k\sigma^2 - (k - 2)^2\sigma^4\,\mathbb E_\theta\frac{1}{\lVert X\rVert^2} < k\sigma^2 = R(\theta, X)\quad\text{for every }\theta.$$

*Proof.* Write $\hat\theta^{\mathrm{JS}} = X - h(X)$ with $h(x) = (k - 2)\sigma^2x/\lVert x\rVert^2$. Then

$$\lVert\hat\theta^{\mathrm{JS}} - \theta\rVert^2 = \lVert X - \theta\rVert^2 - 2(X - \theta)^\top h(X) + \lVert h(X)\rVert^2.$$

By Stein's lemma in each coordinate, $\mathbb E[(X - \theta)^\top h(X)] = \sigma^2\mathbb E[\nabla\cdot h(X)]$, and $\nabla\cdot(x/\lVert x\rVert^2) = (k - 2)/\lVert x\rVert^2$ (for $k \ge 3$ this is
integrable near 0). So the middle term has expectation $-2(k - 2)^2\sigma^4\mathbb E\lVert X\rVert^{-2}$ and the last $(k - 2)^2\sigma^4\mathbb E\lVert X\rVert^{-2}$. $\square$

At $\theta = 0$, $\lVert X\rVert^2/\sigma^2 \sim \chi^2_k$ with $\mathbb E[1/\chi^2_k] = 1/(k - 2)$, so the risk is $2\sigma^2$ for every $k$: the full $k\sigma^2$ collapses to $2\sigma^2$. The same
calculation gives **SURE**, Stein's unbiased risk estimate $k\sigma^2 - (k - 2)^2\sigma^4/\lVert x\rVert^2$, which can be computed from the data and used to
choose tuning parameters of any smooth shrinkage rule. The positive-part estimator dominates James–Stein (it avoids
flipping signs when $\lVert x\rVert^2 < (k - 2)\sigma^2$), and is itself inadmissible, though no practical improvement is known.

Nothing in the proof uses any relation between the coordinates: the paradox holds for unrelated quantities, say a batting
average, a wheat yield and the speed of light. The gain is real but it is in *total* error. It is large only when the $\theta_i$
are close to the shrinkage target relative to $\sigma$, which is what happens when the quantities are genuinely similar.

### The empirical Bayes view

Put a prior $\theta_i \sim N(0, \tau^2)$. The Bayes estimate is $(1 - B)x_i$ with $B = \sigma^2/(\sigma^2 + \tau^2)$, and its Bayes risk is $k\sigma^2\tau^2/(\sigma^2 + \tau^2)$. The
marginal distribution is $x_i \sim N(0, \sigma^2 + \tau^2)$, so $\lVert x\rVert^2 \sim (\sigma^2 + \tau^2)\chi^2_k$ and

$$\mathbb E\Big[\frac{(k - 2)\sigma^2}{\lVert x\rVert^2}\Big] = \frac{\sigma^2}{\sigma^2 + \tau^2} = B.$$

James–Stein is the Bayes rule with an unbiased estimate of $B$ plugged in. Its Bayes risk is $k\sigma^2(1 - B) + 2\sigma^2B$: the oracle's
risk plus at most $2\sigma^2$, the price of estimating $B$, which doesn't grow with $k$. With an unknown prior mean, estimate it by $\bar x$
and pay one more degree of freedom ($k - 3$). With unequal variances $\sigma_i^2$ the Bayes factor $B_i = \sigma_i^2/(\sigma_i^2 + \tau^2)$ differs by case:
noisier estimates are shrunk more, the structure of the eight-schools example in
[hierarchical models](/math/statistics/hierarchical-models/).

Empirical Bayes plugs in a point estimate of the prior and so understates uncertainty: intervals $\hat\theta_i \pm 1.96\sqrt{\sigma^2(1 - \hat B)}$
are too narrow when $k$ is small. A full hierarchical Bayesian analysis averages over $\tau^2$ instead; Morris's corrections and
the parametric bootstrap are the empirical Bayes fixes.

### Tweedie's formula

**Theorem.** If $x \mid \theta \sim N(\theta, \sigma^2)$ and $\theta \sim g$ for any $g$, then with $f$ the marginal density,

$$\mathbb E[\theta \mid x] = x + \sigma^2\frac{d}{dx}\log f(x), \qquad \operatorname{Var}[\theta \mid x] = \sigma^2\Big(1 + \sigma^2\frac{d^2}{dx^2}\log f(x)\Big).$$

*Proof.* Differentiate $f(x) = \int\varphi_\sigma(x - \theta)g(\theta)\,d\theta$ under the integral:
$f'(x) = -\int\frac{x - \theta}{\sigma^2}\varphi_\sigma(x - \theta)g(\theta)\,d\theta = -\frac{f(x)}{\sigma^2}(x - \mathbb E[\theta \mid x])$. Rearrange. Differentiate again for the variance. $\square$

The posterior mean depends on the prior only through $f$, which is the density of the observations and can be estimated
directly ("f-modelling"), without deconvolving to find $g$ ("g-modelling"). For a normal prior, $\log f$ is quadratic and the
formula reproduces linear shrinkage. For a prior with a spike at 0 and a few large effects, it shrinks small $x$ almost to
0 and large $x$ only slightly, which no linear rule can do.

The same argument works for any exponential family. For Poisson counts, $\mathbb E[\theta \mid x] = (x + 1)f(x + 1)/f(x)$ (Robbins 1956), which
can be estimated by the ratio of observed frequencies. For Gaussian noise in $\mathbb R^d$, $\mathbb E[\theta \mid x] = x + \sigma^2\nabla\log f(x)$: the optimal denoiser is
the noisy point plus $\sigma^2$ times the **score** of the noisy marginal. Diffusion models learn exactly this score at every
noise level (<Ref to="ml/generative/score-and-guidance">score-based models and guidance</Ref>).

Because the formula conditions on $x$, it is unaffected by selection: if you report only the cases with the largest $x$,
$\mathbb E[\theta \mid x]$ is still the right estimate for each. That is how it fixes the winner's curse.

### Large-scale testing

In the two-groups model each z-value is null with probability $\pi_0$ (density $f_0$, usually $N(0, 1)$) or non-null ($f_1$). Bayes' rule
gives the **local false discovery rate**

$$\mathrm{fdr}(z) = P(\text{null} \mid z) = \frac{\pi_0f_0(z)}{f(z)},$$

and the **tail-area** version $\mathrm{Fdr}(z) = \pi_0S_0(z)/S(z) = P(\text{null} \mid Z \ge z)$, with $S$ the survival functions. Fdr is the average of fdr over
the tail. Replacing $S(z)$ by the empirical proportion of z-values above $z$ and rejecting while $\widehat{\mathrm{Fdr}} \le q$ (with $\pi_0 = 1$) is the
Benjamini–Hochberg procedure ([multiple testing](/math/statistics/multiple-testing/)): BH is an empirical Bayes method.

In the simulation of (c), $\mathrm{fdr}(2.5) = 0.37$ and $\mathrm{fdr}(3) = 0.12$, and the Lindsey estimate of $f$ (with $\pi_0$ known) gives 0.28 and 0.11.
Rejecting where $\mathrm{fdr} \le 0.2$ makes 297 discoveries, of which 4.0% are null; Benjamini–Hochberg at $q = 0.1$ makes 370, with
11.1% null. The local version tells each case its own probability of being null; the tail version averages over cases
that are far stronger than the borderline ones.

Efron's further point is that with thousands of z-values one can estimate $f_0$ too (the **empirical null**), because
correlations and hidden confounders often make the null distribution wider than $N(0, 1)$, and a theoretical null then
produces hundreds of false discoveries.

### Going deeper

- **Nonparametric maximum likelihood** for $g$ (Kiefer–Wolfowitz) gives g-modelling without tuning, and is now fast enough
  for millions of cases.
- **Stein shrinkage beyond means**: covariance matrix shrinkage (Ledoit–Wolf), and the ridge penalty, which is
  James–Stein for regression coefficients ([regularised regression](/math/statistics/regularised-regression/)).
- **Empirical Bayes confidence intervals** with correct coverage need an account of the uncertainty in $\hat g$.
- **Stein's paradox in ML**: averaging many noisy per-task estimates, as in meta-learning and federated learning, is
  shrinkage.

## 8. Pitfalls

- **Expecting every estimate to improve.** James–Stein lowers total error; an unusual case can be pulled the wrong way.
- **Shrinking dissimilar things together.** The theorem allows it, but the gain is negligible unless the true values are
  close relative to the noise. Group cases that plausibly share a prior.
- **Ignoring unequal noise.** With different $\sigma_i^2$, shrink each case by its own $B_i$.
- **Trusting tail estimates of $f$.** Tweedie and fdr are most valuable in the far tail, where $f$ is least well estimated.
- **Plug-in intervals.** Empirical Bayes intervals that ignore the uncertainty in $\hat\tau^2$ are too narrow when $k$ is small.

## 9. Simulation

`sims/empirical_bayes.py` recomputes every number above: the baseball table and its errors, the simulated risks of
James–Stein and its positive part, Tweedie's formula with the true and Lindsey-estimated marginal and the selection bias of
the top 20, the local and tail-area false discovery rates against Benjamini–Hochberg, and the exercises' values. The
tour's figures show shrinkage on the batters and on simulated means, and Tweedie's correction on a two-groups model.

## 12. Connections

- The normal–normal model and its posterior mean come from <Ref to="math/statistics/conjugate-priors">conjugate
  priors</Ref>; putting a prior on $\tau^2$ instead of estimating it gives [hierarchical models](/math/statistics/hierarchical-models/).
- Local and tail-area false discovery rates give [multiple testing](/math/statistics/multiple-testing/) a Bayesian reading.
- Tweedie's formula is the denoising identity behind
  <Ref to="ml/generative/score-and-guidance">score-based diffusion</Ref>.
- Ridge regression is shrinkage of coefficients ([regularised regression](/math/statistics/regularised-regression/)).

## Further reading

- Efron and Hastie, *Computer Age Statistical Inference*, ch. 6–7 and 15: empirical Bayes, James–Stein and large-scale testing,
  briefly and clearly.
- Efron, *Large-Scale Inference*: the book-length version.
- Efron and Morris (1975), and their 1977 *Scientific American* article "Stein's paradox in statistics".
- Efron (2011), "Tweedie's formula and selection bias".

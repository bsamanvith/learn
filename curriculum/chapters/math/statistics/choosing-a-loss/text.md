# Why squared error? Choosing a loss

Every fitting method minimises something. Linear regression minimises the sum of squared
residuals, classifiers minimise log-loss, and quantile forecasts minimise the pinball loss. The
choice looks like a convention, but it decides what you estimate (a mean, a median, a quantile, a
probability), which noise you are robust to, and how efficiently you use the data.

This chapter answers "why squares?" in five ways, and then shows two precise senses in which
something else is better. It covers:
- which summary of the data each loss targets, with proofs;
- losses as negative log-likelihoods of noise models;
- the Gauss–Markov theorem;
- robustness: influence, breakdown and Huber's loss;
- efficiency: how much data an estimator wastes under each noise law;
- bias for variance: why some shrinkage always helps;
- losses for probabilities and labels: proper scoring rules and surrogate losses;
- R², and why it isn't a different target.

## 1. Hook: one wrong decimal point

Five measurements of a length: 2, 3, 5, 6 and 9 cm. The mean is 5.0 and so is the median. Then a
sixth is typed in as 50 instead of 5.0.

| | mean (squared loss) | median (absolute loss) | midrange (worst-case loss) | Huber, $\delta = 2$ |
|---|---|---|---|---|
| 2, 3, 5, 6, 9 | 5.00 | 5.00 | 5.50 | 4.67 |
| with 50 added | 12.50 | 5.50 | 26.00 | 5.50 |

One typo moved the mean by 7.5 and the midrange by 20.5. The median moved by half a unit. Squared
error is not neutral: it has a view on what "the centre" is, and how much a far-away point should
count. So which loss is right depends on what you want and what your errors look like.

## 2. Intuition: a loss is a price list

A loss $\rho(r)$ says how much you pay for a residual $r$. The fit goes wherever the total bill is
smallest. Its derivative $\rho'(r)$ is the **pull** that a point with residual $r$ exerts on the fit.

- Squared error charges $r^2$, so its pull $2r$ grows with distance. Far points shout, and the fit
  moves to quiet them. It aims at the balance point of the data, the mean.
- Absolute error charges $|r|$, so every point pulls with the same force, whatever its distance. The
  fit settles where as many points pull left as right, the median.
- Huber's loss is squared near zero and linear beyond $\delta$, so it listens to nearby points like
  squared error and caps the pull of far ones.

Read backwards, a price list is a belief about noise: a loss that charges a lot for big residuals
believes they are rare. That's the link to likelihood: $\rho$ is the negative log-density of the
noise you assume.

## 3. Definition: losses, targets and scores

- A **loss** for real outcomes is a function $\rho(y - c)$ or more generally $L(y, c)$ of the outcome
  $y$ and the prediction $c$.
- The **target** of a loss is the summary of the distribution of $Y$ that minimises the expected loss:
  $c^\ast = \arg\min_c\mathbb E[L(Y, c)]$. For data, replace $\mathbb E$ by an average.
- The loss defines an **M-estimator**: $\hat\theta = \arg\min_\theta\sum_i\rho(y_i - \theta)$, or
  equivalently a root of $\sum_i\psi(y_i - \theta) = 0$ with $\psi = \rho'$. In regression, replace
  $\theta$ by $\mathbf w^\top\mathbf x_i$.

The common losses and their targets:

| Loss $\rho(r)$ | Target | Noise model $\propto e^{-\rho}$ |
|---|---|---|
| squared $r^2$ | mean | Gaussian |
| absolute $\lvert r\rvert$ | median | Laplace |
| pinball $\rho_\tau(r) = \max(\tau r, (\tau - 1)r)$ | $\tau$-quantile | asymmetric Laplace |
| Huber: $\frac12r^2$ if $\lvert r\rvert \le \delta$, else $\delta\lvert r\rvert - \frac12\delta^2$ | between mean and median | Gaussian centre, exponential tails |
| worst case $\max_i\lvert r_i\rvert$ | midrange | uniform |
| log-loss $-\log q_y$ | the true probabilities | Bernoulli, categorical |

A **scoring rule** $S(q, y)$ scores a probability forecast $q$ when the outcome is $y$. It is
**proper** if the expected score $\mathbb E_{y\sim p}S(q, y)$ is minimised at $q = p$, and **strictly
proper** if $p$ is the unique minimiser. Proper scores make honesty the best policy.

## 4. Worked examples

### (a) The pinball loss and a delivery promise

A courier's delivery times are 20 minutes plus an exponential delay with mean 10. Squared loss gives
the mean, 30.0 minutes. Absolute loss gives the median, $20 + 10\ln 2 = 26.9$. To promise a time that
is met 90% of the time, minimise the pinball loss with $\tau = 0.9$. It targets the 0.9-quantile,
$20 + 10\ln 10 = 43.0$ minutes. In a simulation with 100,000 deliveries the empirical minimisers are
26.9 and 42.9.

### (b) Ridge in one dimension

Fit $y = wx + \varepsilon$ with $\sum x_i^2 = s = 10$, noise $\sigma = 2$, true $w = 1$. Least squares
has mean squared error $\sigma^2/s = 0.400$. Ridge, $\hat w_\lambda = \frac{\sum x_iy_i}{s + \lambda}$,
has
$$\mathrm{MSE}(\lambda) = \Big(\frac{\lambda w}{s + \lambda}\Big)^2 + \frac{\sigma^2s}{(s+\lambda)^2},$$
minimised at $\lambda^\ast = \sigma^2/w^2 = 4$, where it equals $\sigma^2/(s + \lambda^\ast) = 0.286$.
A simulation gives 0.401 and 0.286. Shrinking by a factor $10/14$ cuts the error by 29%. The catch is
that $\lambda^\ast$ depends on the unknown $w$, so in practice it is chosen by cross-validation, or by
a prior (see <a href="/math/statistics/bayes-and-map/">Bayes and MAP</a>).

### (c) Which score should a forecaster face?

An event has probability 0.7, and a forecaster reports $q$. Under the log score
$-[y\log q + (1-y)\log(1-q)]$ and the Brier score $(y - q)^2$, the expected score is minimised at
$q = 0.7$: honesty pays. Under the absolute score $|y - q|$, the expected score is
$0.7(1 - q) + 0.3q$, which is linear in $q$ and minimised at $q = 1$. A forecaster paid by absolute
error should always round to 0 or 1. This is why classifiers are trained with log-loss, not
absolute error on probabilities.

### (d) Four noise laws, three estimators

Draw 25 measurements of a centre 0, estimate the centre, and repeat 20,000 times. The standard
deviations of the estimates are:

| Noise | mean | median | Huber ($\delta = 1.345$) |
|---|---|---|---|
| Gaussian | **0.199** | 0.249 | 0.204 |
| Laplace (sd 1) | 0.202 | **0.163** | 0.183 |
| Student $t_3$ | 0.353 | 0.275 | **0.251** |
| 90% $N(0, 1)$ + 10% $N(0, 10^2)$ | 0.655 | 0.274 | **0.244** |

No estimator wins every row. Huber's is never far from the best, which is what it was designed for.

## 5. Faded example

Show that the pinball loss targets the $\tau$-quantile. Let $Y$ have a continuous cdf $F$.

1. Write $R(c) = \mathbb E\rho_\tau(Y - c) = \tau\int_c^\infty(y - c)\,dF(y) + (1 - \tau)\int_{-\infty}^c(c - y)\,dF(y)$.
2. Differentiate under the integral: $R'(c) = -\tau(1 - F(c)) + (1-\tau)F(c)$.
3. Simplify: $R'(c) = \_\_\_$, which is increasing in $c$, so $R$ is convex.
4. Your turn: solve $R'(c) = 0$. What do you get for $\tau = 1/2$, and how does $\rho_{1/2}$ relate to $|r|$?

<details><summary>Answers</summary>

3: $F(c) - \tau$.
4: $F(c^\ast) = \tau$, the $\tau$-quantile. For $\tau = 1/2$ it is the median, and $\rho_{1/2}(r) = \frac12|r|$.

</details>

## 6. Quick checks

1. Does maximising R² give a different line from least squares?
2. What does squared error target? Absolute error?
3. Which noise law makes absolute error the maximum-likelihood loss?
4. Under Gaussian noise, how much bigger is the median's variance than the mean's, for large $n$?
5. Why can't Gauss–Markov rule out ridge regression?
6. A classifier is trained to minimise expected absolute error between its probability and the label. What goes wrong?

<details><summary>Answers</summary>

1. No. SST is fixed by the data, so $R^2 = 1 - \mathrm{SSE}/\mathrm{SST}$ is maximised exactly when SSE is minimised.
2. The (conditional) mean. The (conditional) median.
3. Laplace noise, with density $\propto e^{-|r|/b}$.
4. $\pi/2 \approx 1.57$ times bigger: the median wastes about 36% of the data.
5. Ridge is biased, and the theorem only compares unbiased linear estimators.
6. Absolute error is not proper. Its expected value is linear in the forecast, so the minimiser is 0 or 1, not the probability.

</details>

## 7. Theory

### Targets: mean, median, quantile

**Squared loss.** For any $c$, $\mathbb E(Y - c)^2 = \operatorname{Var}Y + (\mathbb EY - c)^2$, since
the cross term $2(\mathbb EY - c)\mathbb E[Y - \mathbb EY]$ is 0. So the target is $\mathbb EY$. With
features, apply this conditionally on $\mathbf x$: for any function $f$,
$$\mathbb E(Y - f(\mathbf x))^2 = \mathbb E\operatorname{Var}(Y \mid \mathbf x) + \mathbb E\big(\mathbb E[Y\mid\mathbf x] - f(\mathbf x)\big)^2,$$
so the best predictor is the **regression function** $f^\ast(\mathbf x) = \mathbb E[Y \mid \mathbf x]$.
The first term is the irreducible noise.

**Absolute and pinball loss.** The faded example shows that $\mathbb E\rho_\tau(Y - c)$ is convex
with derivative $F(c) - \tau$, so its minimisers are the $\tau$-quantiles. For data the same argument
with counts says that $\sum_i\rho_\tau(y_i - c)$ is minimised by any $c$ with at most $\tau n$ points
below and at most $(1-\tau)n$ above. Least absolute deviations regression estimates the conditional
median, and quantile regression the conditional quantile.

**Which losses target the mean?** The **Bregman divergence** of a strictly convex differentiable
$\phi$ is $D_\phi(y, c) = \phi(y) - \phi(c) - \phi'(c)(y - c)$, the gap between $\phi$ and its tangent
at $c$. Squared error is $\phi(y) = y^2$. For every Bregman divergence,
$$\mathbb E D_\phi(Y, c) - \mathbb E D_\phi(Y, \mu) = \phi(\mu) - \phi(c) - \phi'(c)(\mu - c) = D_\phi(\mu, c) \ge 0, \qquad \mu = \mathbb EY,$$
because the terms in $\phi(Y)$ cancel and $\mathbb E[Y - \mu] = 0$. So the mean minimises every
Bregman divergence. Banerjee, Guo and Wang (2005) proved the converse: under mild conditions, these
are the only losses whose minimiser is always the mean. The Poisson deviance
$y\log(y/c) - y + c$ is the Bregman divergence of $\phi(y) = y\log y$, and on a Poisson(3) sample its
minimiser equals the sample mean, 2.971.

### Losses are negative log-likelihoods

If $y_i = \mathbf w^\top\mathbf x_i + \varepsilon_i$ with i.i.d. noise of density $p(\varepsilon) = e^{-\rho(\varepsilon)}/Z$,
the negative log-likelihood is $\sum_i\rho(y_i - \mathbf w^\top\mathbf x_i) + n\log Z$. So the
maximum-likelihood estimate minimises $\sum_i\rho$, and every loss with $\int e^{-\rho} < \infty$ is the
MLE for some noise law. For Gaussian noise the log-likelihood is
$$\log\mathcal L(\mathbf w, \sigma) = -\frac n2\log(2\pi\sigma^2) - \frac{\mathrm{SSE}(\mathbf w)}{2\sigma^2},$$
so for any $\sigma$ the best $\mathbf w$ minimises SSE, and then $\hat\sigma^2 = \mathrm{SSE}/n$. The
general theory is in <a href="/math/statistics/likelihood/">likelihood</a>.

### The Gauss–Markov theorem

**Theorem.** Let $\mathbf y = X\mathbf w + \boldsymbol\varepsilon$ with $X$ of full column rank,
$\mathbb E\boldsymbol\varepsilon = 0$ and $\operatorname{Cov}\boldsymbol\varepsilon = \sigma^2I$. Among
all estimators $A\mathbf y$ that are unbiased for every $\mathbf w$, least squares
$\hat{\mathbf w} = (X^\top X)^{-1}X^\top\mathbf y$ has the smallest covariance, in the
positive-semidefinite order.

*Proof.* Write $A = (X^\top X)^{-1}X^\top + D$. Unbiasedness means $AX\mathbf w = \mathbf w$ for all
$\mathbf w$, so $AX = I$ and hence $DX = 0$. Then
$$\operatorname{Cov}(A\mathbf y) = \sigma^2AA^\top = \sigma^2\big[(X^\top X)^{-1} + (X^\top X)^{-1}X^\top D^\top + DX(X^\top X)^{-1} + DD^\top\big] = \sigma^2(X^\top X)^{-1} + \sigma^2DD^\top ,$$
and $DD^\top \succeq 0$. So for every vector $\mathbf c$, the variance of $\mathbf c^\top A\mathbf y$ is
at least that of $\mathbf c^\top\hat{\mathbf w}$, with equality for all $\mathbf c$ only if $D = 0$. ∎

The two hypotheses are exactly where the escapes are. Drop "linear" and the median or Huber can win
under heavy tails. Drop "unbiased" and ridge or James–Stein can win on total error.

### Efficiency of M-estimators

For a location M-estimator with odd $\psi$ and symmetric noise density $f$, a Taylor expansion of
$\sum_i\psi(y_i - \hat\theta) = 0$ around the true centre gives
$$\sqrt n(\hat\theta - \theta) \to N\Big(0, \frac{\mathbb E\psi(\varepsilon)^2}{(\mathbb E\psi'(\varepsilon))^2}\Big).$$
This is the sandwich formula of <a href="/math/statistics/likelihood/">likelihood</a> in one
dimension. Some cases:
- The mean, $\psi(r) = r$: asymptotic variance $\operatorname{Var}\varepsilon$.
- The median, $\psi(r) = \operatorname{sign}r$: $\mathbb E\psi^2 = 1$ and $\mathbb E\psi' = 2f(0)$ (the
  derivative of the sign function is $2\delta_0$), so the variance is $1/(4f(0)^2)$. For Gaussian
  noise, $f(0) = 1/\sqrt{2\pi\sigma^2}$, so this is $\pi\sigma^2/2$. The **asymptotic relative
  efficiency** of the median is $2/\pi = 0.637$. For Laplace noise with scale $b$, the mean has
  variance $2b^2$ and the median $b^2$, so the median is twice as efficient. For $t_3$ the ratio is
  1.62 in the median's favour.
- Huber's $\psi(r) = \operatorname{clip}(r, -\delta, \delta)$ under Gaussian noise ($\sigma = 1$) has
  efficiency $(2\Phi(\delta) - 1)^2/\mathbb E\min(|\varepsilon|, \delta)^2$:

| $\delta$ | 0.5 | 1.0 | 1.345 | 2.0 |
|---|---|---|---|---|
| efficiency | 0.792 | 0.903 | 0.950 | 0.990 |

So the conventional $\delta = 1.345\sigma$ costs 5% under Gaussian noise. Huber (1964) proved more: for
noise in a contamination neighbourhood $(1 - \epsilon)\Phi + \epsilon H$ with $H$ arbitrary symmetric,
his estimator, with $\delta$ set by $\epsilon$, minimises the worst-case asymptotic variance. It is the
**minimax** choice.

### Influence and breakdown

The **influence function** of an M-estimator at a point $y$ is proportional to $\psi(y - \theta)$: it
says how much one extra observation at $y$ moves the estimate. It is unbounded for the mean and
bounded for the median and Huber. The **breakdown point** is the fraction of the data that can be
moved arbitrarily far before the estimate can be moved arbitrarily far. For the mean it is 0: one
point suffices. For the median it is 1/2: in $(2, 3, 5, 6, 9)$, moving two points to $10^6$ leaves the
median at 5, but moving three breaks it. In regression, least absolute deviations still has breakdown
point 0 for outliers in $\mathbf x$ (leverage points). Estimators like least trimmed squares reach 1/2.

### Bias for variance

The estimation error of any estimator $\hat\theta$ splits as
$$\mathbb E(\hat\theta - \theta)^2 = (\mathbb E\hat\theta - \theta)^2 + \operatorname{Var}\hat\theta .$$
For ridge in one dimension, $\mathbb E\hat w_\lambda = \frac{s}{s + \lambda}w$ and
$\operatorname{Var}\hat w_\lambda = \frac{\sigma^2s}{(s + \lambda)^2}$, giving the formula of example (b).
Its derivative is
$$\frac{d}{d\lambda}\mathrm{MSE} = \frac{2s(\lambda w^2 - \sigma^2)}{(s + \lambda)^3},$$
which is negative at $\lambda = 0$ whenever $\sigma > 0$ and vanishes at $\lambda^\ast = \sigma^2/w^2$.
So a small amount of shrinkage always beats least squares. Hoerl and Kennard (1970) proved the matrix
version: some $\lambda > 0$ always has smaller total MSE than least squares. For three or more means,
James and Stein showed that a data-driven shrinkage beats the MLE for every true value.

### Proper scoring rules

**The log score is strictly proper.** For a categorical outcome with true probabilities $p$,
$$\mathbb E_p[-\log q_Y] - \mathbb E_p[-\log p_Y] = \sum_k p_k\log\frac{p_k}{q_k} = \mathrm{KL}(p\Vert q) \ge 0,$$
with equality only at $q = p$, by Gibbs' inequality
(<a href="/math/information/entropy-and-kl/">entropy and KL</a>).

**The Brier score is strictly proper.** For a binary event,
$\mathbb E_p(Y - q)^2 = p(1-p) + (p - q)^2$, by the same decomposition as for squared loss.

**Absolute error is not.** $\mathbb E_p|Y - q| = p(1 - q) + (1 - p)q$ is linear in $q$, so it is
minimised at an endpoint.

For three or more outcomes, the log score is the only strictly proper score that is **local**, depending only on the probability
given to the outcome that happened. That's one reason log-loss is the default for training
probabilistic models, from logistic regression to language models.

### Surrogate losses for classification

For labels $y \in \{-1, +1\}$ and a real-valued score $f(\mathbf x)$, the 0–1 loss
$\mathbb 1\{yf \le 0\}$ is not convex, so it is replaced by a convex **margin loss** $\phi(yf)$. Let
$\eta = P(y = 1 \mid \mathbf x)$. The pointwise risk is $\eta\phi(f) + (1 - \eta)\phi(-f)$. At
$\eta = 0.7$ its minimisers are:

| Loss | $\phi(m)$ | Minimiser $f^\ast(\eta)$ | At $\eta = 0.7$ |
|---|---|---|---|
| logistic | $\log(1 + e^{-m})$ | $\log\frac{\eta}{1-\eta}$ | 0.847 |
| exponential (AdaBoost) | $e^{-m}$ | $\frac12\log\frac{\eta}{1-\eta}$ | 0.424 |
| squared | $(1 - m)^2$ | $2\eta - 1$ | 0.400 |
| hinge (SVM) | $\max(0, 1 - m)$ | $\operatorname{sign}(2\eta - 1)$ | 1 |

All four have $\operatorname{sign}f^\ast = \operatorname{sign}(2\eta - 1)$, the Bayes classifier. Such
losses are **classification-calibrated**. Bartlett, Jordan and McAuliffe (2006) showed that a convex
$\phi$ is calibrated if and only if it is differentiable at 0 with $\phi'(0) < 0$. The logistic,
exponential and squared minimisers can be inverted to recover $\eta$, so they estimate probabilities.
The hinge loss can't: its minimiser jumps from $-1$ to $1$ at $\eta = 1/2$. An SVM's scores are not
probabilities without extra calibration.

### R² and what it measures

$R^2 = 1 - \mathrm{SSE}/\mathrm{SST}$ with $\mathrm{SST} = \sum(y_i - \bar y)^2$ fixed by the data,
so it is a decreasing affine function of SSE. On training data with an intercept:
- **It never falls when a feature is added**, because the column space grows and the projection can
  only get closer to $\mathbf y$.
- **It equals $\operatorname{corr}(\mathbf y, \hat{\mathbf y})^2$.** With an intercept, the residual is
  orthogonal to $\mathbf 1$ and to $\hat{\mathbf y}$, so the centred vectors satisfy
  $\lVert\mathbf y_c\rVert^2 = \lVert\hat{\mathbf y}_c\rVert^2 + \lVert\mathbf e\rVert^2$, and
  $R^2 = \lVert\hat{\mathbf y}_c\rVert^2/\lVert\mathbf y_c\rVert^2 = \cos^2\angle(\mathbf y_c, \hat{\mathbf y}_c)$.
  This is the projection picture of <Ref to="math/linalg/least-squares-projection">least squares as
  projection</Ref>. Without an intercept the identity fails, and $R^2$ can even be negative.

### Going deeper

- **Decision theory.** A loss turns estimation into a decision problem. Bayes estimators minimise
  posterior expected loss (<a href="/math/statistics/bayes-and-map/">Bayes and MAP</a>) and minimax
  estimators the worst-case risk. Admissibility, the question of whether anything beats an estimator
  everywhere, is where Stein's paradox lives.
- **Generalised linear models.** Exponential-family noise (Poisson counts, Gamma durations) gives
  Bregman losses, the deviances. See <a href="/math/statistics/exponential-families/">exponential families</a>.
- **Losses in deep learning.** Label smoothing mixes the one-hot target with uniform noise, which
  bounds the log-loss and limits overconfidence. Focal loss multiplies log-loss by $(1 - q_y)^\gamma$
  to down-weight easy examples. Neither is proper, so they trade calibration for other goals.
- **Prediction intervals.** Quantile regression at $\tau = 0.05$ and $0.95$ gives intervals. Conformal
  prediction adjusts them to have guaranteed finite-sample coverage under exchangeability.

## 8. Pitfalls

- **Treating R² as the objective.** It is a report of SSE. Don't compare it across datasets with
  different SST, or on training data across models with different numbers of features.
- **Reporting the mean when the question is about a typical case.** For skewed quantities (incomes,
  latencies), the mean and median can be far apart. Pick the loss whose target answers the question.
- **Using squared error with outliers in the data.** One bad point can move the fit anywhere. Use
  Huber or absolute loss, or find and fix the bad points.
- **Assuming robustness is free.** The median wastes 36% of the data under Gaussian noise. Huber is the
  usual compromise.
- **Training probabilities with an improper score.** Accuracy and absolute error reward
  overconfidence. Use log-loss or Brier, and check calibration.
- **Forgetting the scale in Huber's loss.** $\delta$ is in units of the residuals. Estimate the scale
  robustly, for example by the median absolute deviation divided by 0.6745.

## 9. Simulation

[`sims/choosing_a_loss.py`](sims/choosing_a_loss.py) recomputes every number above:
- the outlier table, with an iteratively reweighted Huber estimate;
- the four-noise race;
- the asymptotic efficiencies of the median and Huber;
- the one-dimensional ridge trade-off, exactly and by simulation;
- the pinball loss and delivery quantiles;
- the three scoring rules;
- the surrogate-loss minimisers;
- the Poisson deviance minimiser;
- the R²-correlation identity, with and without an intercept;
- breakdown of the mean and median.

## 12. Connections

- ← The derivative test for the minimum uses <Ref to="math/calculus/derivatives">derivatives</Ref>.
  The geometry of squared error is <Ref to="math/linalg/least-squares-projection">least squares as projection</Ref>.
- → <Ref to="ml/classical/regularisation">Regularisation</Ref> scales up the bias–variance argument.
- → <Ref to="ml/classical/logistic-regression">Logistic regression</Ref> minimises log-loss, the strictly
  proper score, and <Ref to="ml/classical/svms">SVMs</Ref> minimise the hinge loss.
- → <a href="/math/statistics/likelihood/">Likelihood</a> develops "loss = negative log-likelihood" in
  general, and <a href="/math/statistics/confidence-and-testing/">confidence intervals and tests</a>
  measure an estimator's error.

## Further reading

- Hastie, Tibshirani and Friedman, *The Elements of Statistical Learning*, §2.4 and §10.6: the regression
  function, and the classification losses compared in one figure.
- Huber and Ronchetti, *Robust Statistics*, ch. 1–4: M-estimators, influence and the minimax theorem.
- Gneiting and Raftery, "Strictly proper scoring rules, prediction, and estimation", *JASA* (2007).
- Bartlett, Jordan and McAuliffe, "Convexity, classification, and risk bounds", *JASA* (2006).
- Stigler, "Gauss and the invention of least squares", *Annals of Statistics* (1981): the priority
  dispute, told by the historian of statistics.

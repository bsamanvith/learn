# Conformal prediction

A model gives a prediction; how far off might it be? Classical prediction intervals assume the model is right and the noise is normal.
Conformal prediction assumes neither. Take any fitted model, measure how badly it fits some held-out points, and use the
distribution of those misfits to put a band around the next prediction. If the data are exchangeable (independent and identically
distributed is enough), the band covers the next response with probability at least $1 - \alpha$, exactly, for every sample size, whatever the
model and the distribution. The proof is the rank argument behind <Ref to="math/statistics/nonparametric-tests">permutation tests</Ref>.
This is why conformal methods have become the standard way to wrap machine-learning models with
<Ref to="ml/trust/uncertainty-quantification">uncertainty</Ref> that can be trusted.

## 1. Hook: three models, one guarantee

Simulate $y = 1 + 2x + (0.25 + 1.5x)\varepsilon$ with $x$ uniform on $[0, 1]$. Fit three models on 500 points: a straight line (sensible), the sample mean (ignores $x$), and a
degree-15 polynomial (overfitted). Wrap each one the same way: on 500 fresh calibration points, compute the absolute residuals, take the
451st smallest of the 500 as $\hat q$, and predict $\hat f(x) \pm \hat q$.

Over 500 repetitions, each tested on 2,000 new points, every one of the three covers **90.1%** of new responses. Replace the normal noise with
Cauchy noise, which has no mean or variance, and all three cover **90.0%**. The models differ only in how wide the bands are: 3.7, 3.9 and 3.7 with
normal noise; 14, 14 and 21 with Cauchy noise. A bad model gets a wide band, never a wrong one.

## 2. Intuition: ranks are uniform

Suppose you have $n$ calibration residuals and one new one, all from the same distribution and exchangeable. Before you look, the new residual
is equally likely to be the smallest, the second smallest, ..., or the largest of the $n + 1$. So the chance that it is among the $k$ smallest is exactly
$k/(n + 1)$ (if there are no ties). Choose $k$ so that $k/(n + 1) \ge 1 - \alpha$, and set the threshold at the $k$-th smallest *calibration* residual: the new residual
falls at or below it with probability at least $1 - \alpha$.

Nothing here uses the model, the shape of the noise, or a large-sample approximation. The model enters only through *which* residuals are
large: a good model makes the residuals small, so the threshold and the band are small.

## 3. Definitions

Data $Z_i = (X_i, Y_i)$, $i = 1, \dots, n$, a test point $Z_{n + 1} = (X_{n + 1}, Y_{n + 1})$ with $Y_{n + 1}$ unseen, and a miscoverage level $\alpha \in (0, 1)$.

**Exchangeability.** $(Z_1, \dots, Z_{n + 1})$ has the same distribution as $(Z_{\pi(1)}, \dots, Z_{\pi(n + 1)})$ for every permutation $\pi$. iid data are exchangeable.

**Conformity (nonconformity) score.** A function $s(x, y)$, large when $y$ is unusual at $x$. It may depend on a model fitted on *other* data. Examples:
$\lvert y - \hat f(x)\rvert$; $\lvert y - \hat f(x)\rvert/\hat\sigma(x)$; $\max\{\hat q_{\mathrm{lo}}(x) - y,\ y - \hat q_{\mathrm{hi}}(x)\}$; $1 - \hat p(y \mid x)$.

**Split conformal prediction.** Fit the score's model on a training set. On a separate calibration set of size $n$, compute $S_i = s(X_i, Y_i)$. Let

$$\hat q = S_{(k)}, \qquad k = \lceil (n + 1)(1 - \alpha)\rceil,$$

the $k$-th smallest calibration score ($\hat q = \infty$ if $k > n$). The prediction set is

$$\hat C(x) = \{y : s(x, y) \le \hat q\}.$$

For $s = \lvert y - \hat f(x)\rvert$ this is the interval $\hat f(x) \pm \hat q$.

**Marginal coverage.** $P(Y_{n + 1} \in \hat C(X_{n + 1})) \ge 1 - \alpha$, the probability taken over the calibration set and the test point together.

## 4. Worked examples

### (a) A threshold by hand

Nine calibration scores: 0.3, 1.1, 0.7, 2.4, 0.2, 1.6, 0.9, 0.5, 1.3. Sorted: 0.2, 0.3, 0.5, 0.7, 0.9, 1.1, 1.3, 1.6, 2.4.

- $\alpha = 0.2$: $k = \lceil 10 \times 0.8\rceil = 8$, so $\hat q = 1.6$. The new score is among the 8 smallest of 10 with probability $8/10 = 0.8$.
- $\alpha = 0.1$: $k = \lceil 10 \times 0.9\rceil = 9$, $\hat q = 2.4$, the largest score. With 9 points you can't do better than 90% except by an infinite set.
- $\alpha = 0.05$: $k = \lceil 9.5\rceil = 10 > 9$, so $\hat q = \infty$.

The $+1$ in $n + 1$ is the test point's own place in the ranking. Using the plain empirical quantile ($k = \lceil n(1 - \alpha)\rceil$) undercovers slightly.

### (b) How much does coverage vary?

The guarantee averages over calibration sets. For one fixed calibration set, the coverage $P(Y_{n + 1} \in \hat C \mid \text{calibration data})$ is random. With continuous scores it
equals $F(S_{(k)})$, where $F$ is the score's cdf, and $F(S_{(k)})$ is the $k$-th order statistic of $n$ uniforms:

$$\text{coverage} \mid \text{calibration} \sim \mathrm{Beta}(k,\ n + 1 - k).$$

| $n$ | $k$ | mean | sd | 5th percentile | upper bound $1 - \alpha + \frac{1}{n + 1}$ |
|---|---|---|---|---|---|
| 20 | 19 | 0.905 | 0.063 | 0.784 | 0.948 |
| 100 | 91 | 0.901 | 0.030 | 0.848 | 0.910 |
| 1000 | 901 | 0.900 | 0.0095 | 0.884 | 0.901 |

(Simulated means and sds agree to three decimals.) With 100 calibration points, one unlucky split covers 85% or less one time in twenty. A
thousand points make the realised coverage reliably within about 2 points of the target.

### (c) Marginal is not conditional

Coverage is averaged over $X$. On the hook's data, where the noise grows with $x$, the absolute-residual band has constant width and covers
**99.7%** of new points with $x < 1/3$ and **77.9%** with $x > 2/3$: 90% on average, badly wrong in both places. A better score fixes this:

| score | overall | $x < 1/3$ | $x > 2/3$ | width left / right |
|---|---|---|---|---|
| $\lvert y - \hat f(x)\rvert$ | 0.902 | 0.997 | 0.779 | 3.67 / 3.67 |
| $\lvert y - \hat f(x)\rvert/\hat\sigma(x)$ | 0.901 | 0.897 | 0.902 | 1.66 / 5.00 |
| CQR | 0.901 | 0.902 | 0.900 | 1.69 / 4.96 |

Here $\hat\sigma(x)$ is a linear fit to the training residuals' absolute values, and CQR (conformalised quantile regression) uses
[quantile regression](/math/statistics/quantile-regression/) lines at 0.05 and 0.95 as the band and calibrates by how far points fall outside it. All three
are guaranteed 90% marginally; only the adaptive ones are close to 90% in each region, and they are narrower on average too.

### (d) Prediction sets for classes

Four classes with means 0, 1.5, 3, 4.5 and unit-variance normal features; the model knows the true class probabilities. With the score $1 - \hat p(y \mid x)$ and 1,000
calibration points, the set $\{y : \hat p(y \mid x) \ge 1 - \hat q\}$ covers the true class 90.0% of the time with an average of 1.71 labels; the calibrated rule keeps every label with probability above about 0.21. At $x = -1$ the probabilities are
$(0.93, 0.07, 0, 0)$ and the set is $\{0\}$; at $x = 2.25$ they are $(0.05, 0.45, 0.45, 0.05)$ and the set is $\{1, 2\}$. The set grows exactly where the model is unsure.

## 5. Faded example

A forecaster has 199 calibration residuals and wants an 80% interval.

1. $k = \lceil (199 + 1)(1 - 0.2)\rceil = $ ___ . *(160)*
2. So $\hat q$ is the ___ -th smallest absolute residual. *(160)*
3. The coverage guarantee is at least ___ , and (without ties) at most $0.8 + 1/200 = $ ___ . *(0.8; 0.805)*
4. Conditional on this calibration set, coverage is $\mathrm{Beta}(160, 40)$, with standard deviation $\sqrt{0.8 \times 0.2/201} \approx$ ___ . *(0.028)*
5. For a 95% interval with only 15 residuals, $k = \lceil 16 \times 0.95\rceil = $ ___ $> 15$, so the interval is ___ . *(16; infinite)*

## 6. Quick checks

1. What does the coverage guarantee assume about the model? *(Nothing; it must only be fitted on data independent of the calibration set.)*
2. Why $(n + 1)$ and not $n$? *(The test point is one of $n + 1$ exchangeable scores; its rank is uniform on $1, \dots, n + 1$.)*
3. Does 90% conformal coverage mean 90% coverage for patients aged over 80? *(No: coverage is marginal over $X$.)*
4. What does a better model buy, if coverage is guaranteed anyway? *(Smaller sets.)*
5. What breaks the guarantee? *(Non-exchangeable data: distribution shift, time dependence, or calibration data reused for fitting.)*

## 7. Theory

### The coverage theorem

**Theorem.** If $(X_i, Y_i)_{i = 1}^{n + 1}$ are exchangeable and the score function is fixed given the training data, then

$$1 - \alpha \le P\big(Y_{n + 1} \in \hat C(X_{n + 1})\big) \le 1 - \alpha + \frac{1}{n + 1},$$

the upper bound requiring that the scores are almost surely distinct.

*Proof.* The scores $S_1, \dots, S_{n + 1}$ are exchangeable. Without ties, the rank of $S_{n + 1}$ among them is uniform on $\{1, \dots, n + 1\}$. Now $Y_{n + 1} \in \hat C$ iff $S_{n + 1} \le S_{(k)}$ (the $k$-th
smallest of the first $n$), iff the rank of $S_{n + 1}$ among all $n + 1$ is at most $k$. So the probability is $k/(n + 1)$, which lies in $[1 - \alpha, 1 - \alpha + 1/(n + 1))$ by the choice of $k$.
Ties can only help coverage. $\square$

This is a permutation test in disguise: $\hat C(x)$ is the set of $y$ for which the hypothesis "$(x, y)$ is exchangeable with the calibration data" is not rejected
by the test whose p-value is $(1 + \#\{i \le n : S_i \ge s(x, y)\})/(n + 1)$.

### Full conformal and the jackknife+

Splitting wastes data. **Full conformal** prediction refits the model on all $n + 1$ points for each candidate $y$, with $(X_{n + 1}, y)$ included, scores all of them, and keeps $y$ if
its rank is not among the $\lfloor\alpha(n + 1)\rfloor$ largest. Exchangeability of the augmented data gives the same theorem with no split, but it needs a refit for every candidate $y$
(feasible in closed form for ridge regression and the lasso path).

The **jackknife+** uses the $n$ leave-one-out fits $\hat f_{-i}$: it takes quantiles of $\hat f_{-i}(x) \pm \lvert Y_i - \hat f_{-i}(X_i)\rvert$ across $i$. Barber, Candès, Ramdas and Tibshirani
(2021) proved coverage at least $1 - 2\alpha$ for any algorithm, and about $1 - \alpha$ for stable ones. CV+ does the same with $K$ folds.

### Conditional coverage is impossible in general

One would like $P(Y \in \hat C(X) \mid X = x) \ge 1 - \alpha$ for every $x$. Vovk (2012) and Lei and Wasserman (2014) showed that a method with this guarantee for every distribution must
have $\mathbb E\,\mathrm{length}(\hat C(x)) = \infty$ at almost every non-atom $x$: with no assumptions, a finite sample can't tell whether a tiny neighbourhood of $x$ hides a wild distribution.
The practical answers are:

- **Adaptive scores** (normalised residuals, CQR, APS for classes) that make the scores roughly identically distributed across $x$, so marginal and conditional
  coverage nearly agree.
- **Group-conditional coverage**: calibrate separately within each group $g$ (age band, hospital), which guarantees $1 - \alpha$ within every group, at the cost of
  smaller calibration sets.
- **Training-conditional (PAC) guarantees**: choose $k$ from the Beta distribution so that coverage given the calibration set is $\ge 1 - \alpha$ with probability $1 - \delta$.

### Scores for classification

With $\hat p(y \mid x)$ from any classifier:

- **LAC** (least ambiguous), $s = 1 - \hat p(y \mid x)$: the sets $\{y : \hat p(y \mid x) \ge 1 - \hat q\}$ have the smallest average size among sets with marginal coverage $1 - \alpha$ when $\hat p$ is correct
  (Sadinle, Lei and Wasserman, 2019). They undercover hard inputs and overcover easy ones.
- **APS** (adaptive prediction sets), $s$ = the total probability of labels ranked at or above $y$ (randomised at the boundary): add labels in decreasing order of
  probability until their mass passes $\hat q$. Slightly larger sets (1.81 against 1.71 in example (d)) with better coverage on hard inputs.

### Beyond exchangeability

**Covariate shift.** If test inputs come from $\tilde P_X$ instead of $P_X$ but $Y \mid X$ is unchanged, the data are *weighted* exchangeable with weights $w(x) = d\tilde P_X/dP_X(x)$.
Tibshirani, Barber, Candès and Ramdas (2019) showed that replacing the empirical quantile by the quantile of

$$\sum_{i = 1}^np_i(x)\,\delta_{S_i} + p_{n + 1}(x)\,\delta_{+\infty}, \qquad p_i(x) = \frac{w(X_i)}{\sum_{j = 1}^nw(X_j) + w(x)},$$

restores coverage $1 - \alpha$. In the simulation, calibration inputs are uniform and test inputs are $\mathrm{Beta}(4, 1)$, concentrated where the noise is large. Plain split
conformal covers **79%**; weighting by $w(x) = 4x^3$ restores **90.2%**, with wider bands. In practice $w$ must be estimated, for example with a classifier that tells training from test inputs.

**Arbitrary drift, online.** For a sequence observed one point at a time, **adaptive conformal inference** (Gibbs and Candès, 2021) adjusts the level after each
prediction:

$$\alpha_{t + 1} = \alpha_t + \gamma\big(\alpha - \mathrm{err}_t\big), \qquad \mathrm{err}_t = \mathbf 1\{Y_t \notin \hat C_t\}.$$

Misses lower $\alpha_t$ and widen the sets; hits narrow them. For any sequence whatsoever, $\big\lvert\frac1T\sum_t\mathrm{err}_t - \alpha\big\rvert \le \frac{\max(\alpha_1, 1 - \alpha_1) + \gamma}{\gamma T}$: long-run coverage is exact, though
coverage in any window is not guaranteed. In the simulation the noise scale jumps by 2.5× at $t = 1000$. A fixed threshold covers 49% afterwards; adaptive
conformal covers 87% in the first 200 steps after the jump and 90.3% after that.

### Going further

- **Conformal risk control** replaces "miss the label" by any bounded monotone loss (false negative rate of a segmentation, for example) and controls its expectation.
- **Conformal p-values** for outlier detection: the p-value of a new point against calibration inliers is exactly uniform under the null, which makes
  false discovery rate control by Benjamini–Hochberg valid.
- **Beyond exchangeability** without known weights, Barber, Candès, Ramdas and Tibshirani (2023) bound the coverage loss by the total-variation distance between
  the data and its swapped versions, which justifies down-weighting old data in time series.

## 8. Pitfalls

- **Reading marginal coverage as conditional**: check coverage within subgroups and over ranges of $x$.
- **Calibrating on training data**: training residuals are too small, and coverage collapses. The calibration set must not be used to fit the model.
- **Calibrating on the test distribution's past under drift**: exchangeability fails; use weighting or online methods.
- **Forgetting the $+1$**: the plain empirical $(1 - \alpha)$-quantile undercovers by up to $1/(n + 1)$, which matters for small $n$.
- **Ignoring calibration-set variability**: with $n = 100$, realised coverage has sd 3 points.
- **Choosing the score after looking at the calibration results**: selecting among many scores by their calibration performance reuses the data.

## 9. Simulation

`sims/conformal_prediction.py` wraps three models with split conformal under normal and Cauchy noise, checks the Beta law of the conditional
coverage, compares absolute, normalised and CQR scores region by region, builds LAC and APS sets for a four-class problem, weights the calibration
scores under covariate shift, and runs adaptive conformal inference through a jump in the noise. The tour's figures let you calibrate an interval
and watch its realised coverage, and switch scores on heteroscedastic data.

## 12. Connections

- The coverage proof is the rank argument of <Ref to="math/statistics/nonparametric-tests">permutation and rank tests</Ref>.
- Conformal intervals and sets are a main tool of <Ref to="ml/trust/uncertainty-quantification">uncertainty quantification</Ref> for machine-learning models,
  alongside calibration and ensembles.
- Quantile fits become conformal intervals through CQR ([quantile regression](/math/statistics/quantile-regression/)); covariate-shift weights are the
  importance weights of [distribution shift](/ml/trust/distribution-shift/).
- Online conformal methods are used for [forecasting](/math/statistics/forecasting/) under drift.

## Further reading

- Angelopoulos and Bates, *A Gentle Introduction to Conformal Prediction* (2021), §1–5.
- Lei, G'Sell, Rinaldo, Tibshirani and Wasserman, "Distribution-free predictive inference for regression" (2018).
- Vovk, Gammerman and Shafer, *Algorithmic Learning in a Random World*, for the original theory.
- Barber et al. on the jackknife+ (2021) and on non-exchangeable data (2023); Gibbs and Candès (2021) on online conformal.

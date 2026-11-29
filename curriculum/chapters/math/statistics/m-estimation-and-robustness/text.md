# M-estimators and robust statistics

The sample mean is the best estimator of a normal mean, and least squares the best line through normal errors. Both have a
weakness that the optimality theorems don't mention: move a single observation far enough and the estimate goes with it.
Real data contain transcription errors, broken sensors and the occasional observation from a different population, so
"best under the model" can be bad in practice. Robust statistics asks how much an estimator can be damaged by a small
fraction of bad data, and designs estimators that limit the damage while giving up little when the data are clean. Its
yardsticks are those of <Ref to="math/statistics/point-estimation">point estimation</Ref> (bias, variance, efficiency), and its
main tool is the choice of loss from <Ref to="math/statistics/choosing-a-loss">choosing a loss</Ref>, now judged by what
happens when the noise model is wrong.

## 1. Hook: Newcomb's speed of light

In 1882 Simon Newcomb timed light over a 7.4 km path 66 times. Recorded as deviations from 24,800 nanoseconds, most values lie
between 16 and 40, but two are −44 and −2.

| estimator | estimate |
|---|---|
| mean | 26.21 |
| median | 27.0 |
| 10% trimmed mean | 27.43 |
| Huber M-estimate | 27.38 |

The two low values pull the mean down by 1.5, and double its standard error, from 0.64 without them to 1.32. The median and the
Huber estimate barely notice them. Now suppose the −44 had been mistyped as −1000: the mean becomes **11.7**, while the median
stays at 27.0 and the Huber estimate at 27.38. A single typo can move the mean anywhere; it cannot move the median past the
middle of the other 65 values.

(Today's value of the speed of light corresponds to 33.0 on this scale. Every estimator misses it by about 6: Newcomb's
apparatus had a systematic error, and no choice of estimator can see that.)

## 2. Intuition: how much does one point matter?

Write any estimator of location as a weighted average of the observations. For the mean, every point has weight $1/n$, so a
point at distance $d$ from the rest moves the estimate by about $d/n$: unbounded. For the median, a point beyond the middle
moves it by at most one order statistic, however far out it is. An estimator is robust when each observation's pull is
**bounded**.

Huber's idea is a compromise: treat residuals like the mean does when they are small, and like the median does when they are
large. Minimise $\sum\rho(x_i - \theta)$ with

$$\rho_k(r) = \begin{cases}\tfrac12r^2 & \lvert r\rvert \le k,\\ k\lvert r\rvert - \tfrac12k^2 & \lvert r\rvert > k.\end{cases}$$

Within $k$ of the centre, observations count fully; beyond it, they still count, but each pulls with a fixed force $k$, not one
proportional to its distance. The cost on clean normal data is small: with $k = 1.345$ (in units of the noise scale) the estimate
is 95% as efficient as the mean.

## 3. Definitions

**Breakdown point.** For an estimator $T$ and sample $x$ of size $n$, the (replacement) breakdown point is

$$\varepsilon^*(T, x) = \min\Big\{\frac mn: \sup_{x'}\lVert T(x') - T(x)\rVert = \infty\Big\},$$

where $x'$ ranges over samples obtained by replacing $m$ of the $x_i$ with arbitrary values.

**Influence function.** For a functional $T$ of a distribution $F$, and $\delta_z$ the point mass at $z$,

$$\mathrm{IF}(z; T, F) = \lim_{\varepsilon \downarrow 0}\frac{T\big((1 - \varepsilon)F + \varepsilon\delta_z\big) - T(F)}{\varepsilon}.$$

Its supremum over $z$ is the **gross-error sensitivity**. The finite-sample version, $n\big(T(x_1, \dots, x_{n - 1}, z) - T(x_1, \dots, x_{n - 1})\big)$, is the
**sensitivity curve**.

**M-estimator.** $\hat\theta$ minimises $\sum_i\rho(x_i - \theta)$, or solves the estimating equation

$$\sum_i\psi(x_i - \theta) = 0, \qquad \psi = \rho'.$$

$\rho(r) = r^2/2$ gives the mean, $\rho(r) = \lvert r\rvert$ the median, $-\log f$ the MLE for density $f$. With an unknown scale $\sigma$, residuals are divided
by a robust scale estimate such as $\mathrm{MAD} = 1.4826\,\operatorname{median}\lvert x_i - \operatorname{median}(x)\rvert$, which is consistent for $\sigma$ at the normal.

**Common $\psi$ functions.**

- Huber: $\psi_k(r) = \max(-k, \min(k, r))$, monotone and bounded.
- Tukey's biweight: $\psi_c(r) = r(1 - r^2/c^2)^2$ for $\lvert r\rvert < c$, and 0 beyond: **redescending**, so far outliers get no weight at all.

**Trimmed mean.** The $\alpha$-trimmed mean averages the observations after removing the lowest and highest $\lfloor\alpha n\rfloor$.

## 4. Worked examples

### (a) Breakdown points

- **Mean**: replacing one value by $\pm\infty$ sends it to infinity: $\varepsilon^* = 1/n$.
- **Median**: you must replace about half the sample to push it beyond the range of the clean values: $\varepsilon^* \approx 1/2$, the maximum
  possible for an estimator that is equivariant under shifts.
- **$\alpha$-trimmed mean**: $\varepsilon^* \approx \alpha$, since $\lfloor\alpha n\rfloor$ bad points get trimmed but one more does not.
- **Huber M-estimate with MAD scale**: $1/2$, inherited from the median and MAD it starts from and from its bounded $\psi$.

### (b) Influence functions

For an M-estimator at $F$, differentiate $\int\psi(x - T(F_\varepsilon))\,dF_\varepsilon(x) = 0$ in $\varepsilon$ at 0, with $F_\varepsilon = (1 - \varepsilon)F + \varepsilon\delta_z$:

$$\psi(z - \theta) - \mathrm{IF}(z)\int\psi'(x - \theta)\,dF(x) = 0 \ \Rightarrow\ \mathrm{IF}(z; T, F) = \frac{\psi(z - \theta)}{\mathbb E_F\psi'(X - \theta)}.$$

So the influence function **is** $\psi$, rescaled. For the mean, $\mathrm{IF}(z) = z - \mu$: unbounded. For the median at a density $f$ symmetric
about $\theta$, $\psi(r) = \operatorname{sign}(r)$ and $\mathbb E\psi' = 2f(\theta)$, so $\mathrm{IF}(z) = \operatorname{sign}(z - \theta)/(2f(\theta))$: bounded, and the same for every point on one side.

In Newcomb's data, replacing −44 by $v$ moves the mean linearly in $v$ (from 11.7 at $v = -1000$ to 42.0 at $v = 1000$). The Huber
estimate stays between 27.38 and 27.66 for every $v$, and the median between 27.0 and 27.5.

### (c) Efficiency

The asymptotic variance of an M-estimator is $V(\psi, F) = \mathbb E\psi^2/(\mathbb E\psi')^2$. At the standard normal:

- mean: $V = 1$;
- median: $\psi = \operatorname{sign}$, $V = 1/(4\varphi(0)^2) = \pi/2$, efficiency $2/\pi = 0.64$;
- Huber, $k = 1.345$: efficiency 0.95; biweight, $c = 4.685$: efficiency 0.95.

Now contaminate: draw each observation from $N(0, 1)$ with probability $1 - \varepsilon$ and from $N(0, 9)$ with probability $\varepsilon$.

| $\varepsilon$ | mean | median | Huber | biweight |
|---|---|---|---|---|
| 0 | 1.000 | 1.571 | 1.053 | 1.053 |
| 0.01 | 1.080 | 1.592 | 1.075 | 1.073 |
| 0.05 | 1.400 | 1.681 | 1.169 | 1.157 |
| 0.10 | 1.800 | 1.803 | 1.299 | 1.276 |
| 0.20 | 2.600 | 2.091 | 1.602 | 1.569 |

(Asymptotic variances, with the scale fixed at 1.) The mean's variance grows linearly with $\varepsilon$; Huber's pays 5% at
$\varepsilon = 0$ and already wins at 1% contamination. These outliers are only moderately wild; with heavier tails the mean does far
worse, while the M-estimators hardly change.

### (d) A robust line

Thirty points from $y = 1 + 2x + N(0, 0.5^2)$ with $x \in (0, 5)$. Replace six of them in two ways:

| contamination | OLS | Huber | LTS | LTS then biweight |
|---|---|---|---|---|
| none | 1.92 | 1.91 | 1.97 | 1.90 |
| 6 responses shifted up by 12 | 1.34 | 1.86 | 2.00 | 1.93 |
| 6 bad leverage points at $x \approx 9.5$, $y \approx 0.5$ | −0.38 | −0.38 | 2.00 | 1.93 |

Huber regression bounds the pull of large *residuals*, but a point far out in $x$ drags the line towards itself until its residual is
small, so its weight never drops. Least trimmed squares (LTS), which minimises the sum of the 16 smallest squared residuals,
ignores both kinds of contamination. Starting the redescending biweight from LTS (an MM-type estimator) keeps that
robustness and recovers efficiency.

## 5. Faded example

Data: 2, 3, 3, 4, 5, 40.

1. Mean = ___ , median = ___ . *(9.5, 3.5)*
2. The MAD is $1.4826 \times \operatorname{median}\{1.5, 0.5, 0.5, 0.5, 1.5, 36.5\} = 1.4826 \times$ ___ $=$ ___ . *(1.0, 1.48)*
3. With $k = 1.345$ the Huber cut-off is $1.345 \times 1.48 = $ ___ from the centre. *(2.0)*
4. Starting at 3.5, the weights are 1 for the five points within 2.0 and $2.0/36.5 = $ ___ for the 40. The weighted mean is
   $\frac{2 + 3 + 3 + 4 + 5 + 0.055 \times 40}{5.055} = $ ___ . *(0.055; 3.80)*
5. Iterating to convergence moves it slightly, to about 3.8. The 40 shifts the mean by 6.1 above the mean of the other five (3.4),
   and the Huber estimate by about ___ . *(0.4)*

## 6. Quick checks

1. Breakdown point of the mean? Of the median? *($1/n$; about $1/2$.)*
2. What is the influence function of an M-estimator? *($\psi(z - \theta)/\mathbb E\psi'$.)*
3. Efficiency of the median at the normal? *($2/\pi \approx 0.64$.)*
4. Why does Huber regression fail with bad leverage points? *(The line moves to fit them, so their residuals, and hence their
   down-weighting, stay small.)*
5. What is a redescending $\psi$, and its risk? *(One that returns to 0 for large residuals; the objective is non-convex, so it needs a
   robust starting value.)*

## 7. Theory

### Consistency and asymptotic normality

Let $\theta_0$ solve $\mathbb E_F\psi(X - \theta_0) = 0$; for symmetric $F$ and odd $\psi$ this is the centre of symmetry. If $\psi$ is monotone, $\hat\theta_n \to \theta_0$
almost surely, since $\frac1n\sum\psi(x_i - \theta)$ is decreasing in $\theta$ and converges pointwise to its expectation. A Taylor expansion of
the estimating equation,

$$0 = \frac1n\sum\psi(x_i - \hat\theta) \approx \frac1n\sum\psi(x_i - \theta_0) - (\hat\theta - \theta_0)\frac1n\sum\psi'(x_i - \theta_0),$$

gives

$$\sqrt n(\hat\theta - \theta_0) = \frac{n^{-1/2}\sum\psi(x_i - \theta_0)}{n^{-1}\sum\psi'(x_i - \theta_0)} + o_p(1) \xrightarrow{d} N\Big(0, \frac{\mathbb E\psi^2}{(\mathbb E\psi')^2}\Big),$$

the same argument as for the MLE (where $\psi$ is the score), and the variance equals $\mathbb E\,\mathrm{IF}^2$. For non-smooth $\psi$ such as the median's, replace
$\mathbb E\psi'$ by the derivative of $\theta \mapsto \mathbb E\psi(X - \theta)$. The same calculation gives the **sandwich** variance $A^{-1}BA^{-\top}$ for vector
parameters, with $A = \mathbb E\nabla\psi$ and $B = \mathbb E\psi\psi^\top$.

### Huber's minimax theorem

Let $\mathcal F_\varepsilon = \{(1 - \varepsilon)\Phi + \varepsilon H: H \text{ symmetric}\}$. Huber (1964) showed that the least favourable distribution in $\mathcal F_\varepsilon$, the one with
smallest Fisher information, has density normal in the middle and exponential in the tails, joined at $\pm k$ where
$2\varphi(k)/k - 2\Phi(-k) = \varepsilon/(1 - \varepsilon)$. The MLE for that distribution is the Huber estimator with the same $k$, and it minimises the maximum
asymptotic variance over $\mathcal F_\varepsilon$:

$$\sup_{F \in \mathcal F_\varepsilon}V(\psi_k, F) = \inf_\psi\sup_{F \in \mathcal F_\varepsilon}V(\psi, F).$$

So Huber's loss is the answer to a game against nature: you choose $\psi$, nature chooses the contamination. $k = 1.345$ corresponds to
95% efficiency at the normal; $\varepsilon = 0.05$ gives $k = 1.40$.

### Tukey's warning

Fisher had argued in 1920 that the standard deviation beats the mean absolute deviation as an estimate of spread, with efficiency
ratio 0.88 for the latter at the normal. Tukey (1960) used the same contaminated normal as above. With a fraction $\varepsilon$ of $N(0, 9)$,
the mean absolute deviation becomes more efficient than the standard deviation once $\varepsilon$ exceeds about 0.002: two observations in a
thousand. Optimality at an exact model is a fragile property.

### Regression

For $y_i = x_i^\top\beta + \varepsilon_i$, a regression M-estimator solves $\sum\psi\big((y_i - x_i^\top\beta)/\hat\sigma\big)x_i = 0$. Writing $w_i = \psi(r_i)/r_i$, this is the
normal equation of weighted least squares, so it is computed by **iteratively reweighted least squares**: fit, compute residuals and
weights, refit. Its influence function is proportional to $\psi(r)x$, bounded in $r$ but not in $x$: hence breakdown point $1/n$ against
leverage points, and the need for something else.

**High-breakdown estimators.** Least median of squares (Rousseeuw 1984) minimises $\operatorname{median}_ir_i^2$, and least trimmed squares minimises
$\sum_{i \le h}r_{(i)}^2$ for $h \approx n/2$. Both have breakdown point close to $1/2$: they need only find the half of the data that fit a line
best. They are computed by random elemental subsets (fit through $p$ random points, then improve by "concentration" steps that
refit to the $h$ best-fitting points), as RANSAC does in computer vision. Their efficiency is low (LTS has about 7% at the normal), so
an **MM-estimator** uses LTS for the start and scale, then solves a redescending M-estimation problem locally, reaching both breakdown
point 1/2 and 95% efficiency (Yohai 1987).

### Going deeper

- **Robust covariance and PCA**: the minimum covariance determinant estimator, the multivariate analogue of LTS, finds the
  half-sample with the smallest covariance determinant; robust Mahalanobis distances then flag outliers that no single
  coordinate reveals.
- **Huber loss in machine learning**: gradient-boosted trees and deep regression use it for noisy targets; its gradient is
  the clipped residual, which is also why gradient clipping is a form of robustness.
- **Median-of-means** estimators achieve sub-Gaussian deviation bounds for heavy-tailed data with only a finite variance, which
  matters for learning theory.

## 8. Pitfalls

- **Deleting outliers by eye and then reporting the classical analysis** as if nothing had been done: the standard errors are wrong,
  and the rule for deletion was chosen after seeing the data.
- **Using the standard deviation to define outliers** ("beyond 3 sd"): the outliers inflate the sd and hide themselves (masking). Use
  median and MAD.
- **Huber regression with leverage points**; check $x$-space too.
- **Redescending estimators from a bad start**: the objective has several local minima.
- **Confusing robustness with correctness**: robust estimators protect against a few wild values, not against systematic bias,
  as Newcomb's data show.

## 9. Simulation

`sims/m_estimation.py` computes Newcomb's estimates and their sensitivity to one moved observation, the asymptotic variances of
the mean, median, Huber and biweight estimators at contaminated normals by numerical integration, Tukey's comparison of
spread estimators, and the robust-regression table with OLS, Huber IRLS, LTS by concentration steps and an MM-type refinement.
The tour's figures move one of Newcomb's observations and plot each estimator's response, and fit lines to data with
outlying responses or bad leverage points.

## 12. Connections

- Every estimator here is judged by the criteria of <Ref to="math/statistics/point-estimation">point estimation</Ref>, with the
  asymptotics of the MLE reused for estimating equations.
- The losses are those of <Ref to="math/statistics/choosing-a-loss">choosing a loss</Ref>: absolute error is the Laplace MLE and Huber
  the least-favourable-distribution MLE.
- Influence functions measure the effect of a point on a fitted model, as Cook's distance does for least squares in
  [regression diagnostics](/math/statistics/regression-diagnostics/); the same idea, as influence functions of trained networks,
  traces predictions back to training examples.
- The sandwich variance here is the heteroscedasticity-consistent variance of regression diagnostics and the variance of
  generalised estimating equations.

## Further reading

- Huber and Ronchetti, *Robust Statistics*, ch. 1–4 and 7.
- Maronna, Martin, Yohai and Salibián-Barrera, *Robust Statistics: Theory and Methods*, ch. 1–5.
- Hampel (1974) on the influence curve; Rousseeuw (1984) on least median of squares.
- Stigler (1977), "Do robust estimators deal with real data?".

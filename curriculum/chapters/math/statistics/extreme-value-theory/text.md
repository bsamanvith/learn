# Extreme value theory

Dikes, dams and bank capital are designed for events rarer than anything in the data: the storm surge of a 10,000-year storm, the loss of a one-in-200-year
market crash. The bulk of a distribution, its mean and variance, says almost nothing about such events, and the normal distribution, fitted to the bulk, is
usually badly wrong in the tail. Extreme value theory gives the analogue of the <Ref to="math/probability/limit-theorems">central limit theorem</Ref> for maxima:
whatever the underlying distribution, the largest values follow one family of limit laws, and that family can be fitted and extrapolated.

## 1. Hook: the hundred-year level

Daily measurements follow a heavy-tailed law (the absolute value of a Student $t$ with 4 degrees of freedom), and you have 50 years of them. The **100-year
level** is the value the year's maximum exceeds with probability 1/100; here it is 21.5. Estimate it from the 50 annual maxima, 500 times over:

| method | median estimate | estimate too low | 10–90% range |
|---|---|---|---|
| normal fitted to the maxima | 15.5 | 96% | 13.1–19.0 |
| Gumbel fitted to the maxima | 15.9 | 99% | 14.2–18.2 |
| **GEV fitted to the maxima** | **21.0** | **55%** | **15.5–29.6** |
| the largest of the 50 | 19.9 | 61% | 14.3–30.7 |

The normal and Gumbel fits are confidently wrong: their tails are too light, so a dike built to their estimate is overtopped far more often than once a century.
The GEV fit is right on average, but its range is wide, because estimating a 1-in-100 event from 50 years of data is genuinely hard. Note too that a 100-year
event has a 39.5% chance of happening at least once in any 50-year span: rare does not mean far away.

## 2. Intuition: three ways a tail can end

Take the maximum of $n$ independent draws. How fast it grows with $n$ depends only on the tail of the distribution:

- **Light, exponential-like tails** (normal, exponential, gamma): each doubling of $n$ adds roughly a constant to the maximum. Centred and scaled, the maximum
  approaches the **Gumbel** law.
- **Heavy, power-law tails** ($P(X > x) \approx x^{-\alpha}$, e.g. Pareto, Student $t$, many insurance losses and city sizes): the maximum grows like $n^{1/\alpha}$, and
  scaled, approaches the **Fréchet** law. A few observations dominate everything.
- **Bounded tails** (uniform, beta): the maximum creeps up to the endpoint, and the gap, scaled by $n$, approaches the (reversed) **Weibull** law.

These are the only possibilities, just as the normal is the only possible limit of standardised sums with finite variance. They combine into one family with a
**shape parameter** $\xi$: positive for heavy tails, zero for light, negative for bounded.

The second idea is to use more of the data. Rather than one maximum per year, take every observation above a high threshold. Their excesses over the threshold
follow another universal law, the **generalised Pareto**, with the same $\xi$.

## 3. Definitions

- The **generalised extreme value** (GEV) distribution with location $\mu$, scale $\sigma > 0$ and shape $\xi$:

$$G(x) = \exp\Big\{-\Big(1 + \xi\frac{x - \mu}\sigma\Big)^{-1/\xi}\Big\}, \qquad 1 + \xi(x - \mu)/\sigma > 0,$$

with the limit $\xi \to 0$ giving the **Gumbel** $\exp(-e^{-(x - \mu)/\sigma})$.
- $F$ is in the **domain of attraction** of $G$ if there are $a_n > 0$, $b_n$ with $P((M_n - b_n)/a_n \le x) = F^n(a_nx + b_n) \to G(x)$.
- The **generalised Pareto** (GPD) distribution for excesses $y > 0$: $H(y) = 1 - (1 + \xi y/\sigma)^{-1/\xi}$, with $\xi = 0$ giving the exponential.
- The **mean excess function** is $e(u) = E(X - u \mid X > u)$.
- The **$T$-year return level** $z_T$ solves $G(z_T) = 1 - 1/T$ for the annual-maximum distribution $G$.
- The **Hill estimator** from the order statistics $X_{(1)} \ge X_{(2)} \ge \dots$: $\hat\xi_k = \frac1k\sum_{i=1}^k\log X_{(i)} - \log X_{(k+1)}$.

## 4. Worked examples

### (a) Three tails, one rate

For exponential, uniform and Pareto(2) data the normalised maximum has CDF exactly of the form $(1 - y/n)^n$, compared with the limit $e^{-y}$, so the error is the
same for all three: a maximal CDF difference of 0.028 at $n = 10$, 0.0027 at $n = 100$, 0.0003 at $n = 1{,}000$. The **normal** is different. With the classical constants
$b_n = \sqrt{2\log n} - \frac{\log\log n + \log4\pi}{2\sqrt{2\log n}}$, $a_n = 1/\sqrt{2\log n}$, the error is 0.064 at $n = 10$ and still 0.040 at $n = 10{,}000$: normal maxima approach
the Gumbel only at a logarithmic rate. This is one reason to fit a GEV with a free $\xi$ even when you believe the tail is light.

### (b) Choosing a threshold

Fit a GPD to the excesses of 20,000 draws of $\lvert t_4\rvert$ (true $\xi = 0.25$) over three thresholds:

| threshold $u$ | exceedances | $\hat\xi$ | mean excess |
|---|---|---|---|
| 2.0 | 2,246 | 0.131 | 1.03 |
| 3.0 | 786 | 0.152 | 1.18 |
| 4.5 | 198 | 0.257 | 1.46 |

Low thresholds give many points but a biased $\xi$: the GPD is only the **limit** of the excess distribution. High thresholds remove the bias at the cost of variance.
A standard check is to plot $\hat\xi$ against $u$ and pick the lowest $u$ above which it is stable, and to check that the mean excess is linear in $u$ from there on.

### (c) The Hill estimator's trade-off

On the same data, averaged over 200 samples of 20,000:

| $k$ (top values used) | mean $\hat\xi$ | sd |
|---|---|---|
| 50 | 0.266 | 0.038 |
| 200 | 0.278 | 0.017 |
| 1,000 | 0.314 | 0.008 |
| 4,000 | 0.416 | 0.006 |

The standard deviation follows $\xi/\sqrt k$; the bias grows with $k$ because the $t_4$ tail is a power law only asymptotically. A **Hill plot** of $\hat\xi_k$ against $k$
looks for a stable region at small $k$.

### (d) Return-level intervals

From 50 annual maxima of a GEV with $\xi = 0.1$ (true 100-year level 5.84), the maximum-likelihood estimate has median 5.72 and mean 5.97: skewed, because
$\hat\xi$ is. Over 300 data sets the **delta-method** 95% interval covered the truth 86% of the time, with median width 6.4; the **profile-likelihood** interval covered
94%, with median width 8.6 and a long upper arm. Symmetric intervals understate the risk on exactly the side that matters.

## 5. Faded example

Annual maximum river levels are fitted by a GEV with $\mu = 3.0$ m, $\sigma = 0.5$ m, $\xi = 0.1$.

1. For $T = 100$, $y_T = -\log(1 - 1/T) = -\log0.99 = $ ___ . *(0.01005)*
2. $y_T^{-\xi} = 0.01005^{-0.1} = $ ___ . *(1.584)*
3. $z_{100} = \mu + \frac\sigma\xi(y_T^{-\xi} - 1) = 3.0 + 5 \times$ ___ $= $ ___ m. *(0.584; 5.92)*
4. With $\xi = 0$ (Gumbel) instead, $z_{100} = \mu - \sigma\log y_T = 3.0 + 0.5 \times 4.60 = $ ___ m. *(5.30)*
5. The probability that the 100-year level is exceeded at least once in the 30-year life of a bridge is $1 - 0.99^{30} = $ ___ . *(0.26)*

## 6. Quick checks

1. What are the three types of limit law for maxima, and which tails lead to each? *(Gumbel: light, exponential-type tails; Fréchet: power-law tails; Weibull: bounded support.)*
2. What does $\xi > 0$ imply about moments? *(Moments of order $\ge 1/\xi$ are infinite.)*
3. Why use peaks over threshold rather than block maxima? *(It uses all large observations, not one per block, so it is more efficient when the data are available.)*
4. Why are return-level intervals asymmetric? *(The return level is a non-linear function of $\hat\xi$, whose sampling distribution is skewed; profile likelihood captures this.)*
5. What is the chance a 100-year event occurs in a given 100 years? *(About $1 - e^{-1} = 63\%$.)*

## 7. Theory

### Max-stability and the extremal types theorem

$G$ is **max-stable** if for every $n$ there are $\alpha_n > 0$, $\beta_n$ with $G^n(\alpha_nx + \beta_n) = G(x)$: the maximum of $n$ independent copies has the same type.

**Theorem (Fisher–Tippett 1928, Gnedenko 1943).** If $F^n(a_nx + b_n) \to G(x)$ with $G$ non-degenerate, then $G$ is max-stable and hence of GEV type.

*Sketch.* For fixed $k$, $F^{nk}(a_{nk}x + b_{nk}) \to G(x)$ and also $F^{nk}(a_nx + b_n) = (F^n(a_nx + b_n))^k \to G^k(x)$. By the convergence-of-types theorem (two
normalisations of the same sequence with non-degenerate limits differ by an affine map), $G^k(\alpha_kx + \beta_k) = G(x)$. Writing $G = \exp(-\psi)$, max-stability
becomes the functional equation $k\psi(\alpha_kx + \beta_k) = \psi(x)$ for all $k$, extended to all real $k > 0$ by monotonicity. Its solutions are $\psi(x) = e^{-x}$ up to
affine change (when $\alpha_k \equiv 1$) or a power $(1 + \xi x)^{-1/\xi}$ (when $\alpha_k = k^\xi$), which is the GEV.

### Domains of attraction

Necessary and sufficient conditions (Gnedenko, de Haan):

- **Fréchet**, $\xi > 0$: $1 - F(x) = x^{-1/\xi}\ell(x)$ with $\ell$ slowly varying ($\ell(tx)/\ell(x) \to 1$); take $b_n = 0$, $a_n = F^{-1}(1 - 1/n)$.
- **Weibull**, $\xi < 0$: finite endpoint $x_F$ and $1 - F(x_F - 1/x)$ regularly varying with index $1/\xi$.
- **Gumbel**, $\xi = 0$: there is an auxiliary function $f$ with $\frac{1 - F(u + xf(u))}{1 - F(u)} \to e^{-x}$ as $u \to x_F$; for instance $f(u) = 1/u$ for the normal. The
  normal, lognormal, gamma and exponential all qualify, as do some distributions with all moments finite but tails heavier than any exponential.

Not every $F$ has a limit: the Poisson and geometric distributions, whose maxima stay on the integers, are in no domain of attraction.

### Peaks over threshold

**Theorem (Pickands 1975; Balkema and de Haan 1974).** $F$ is in the domain of attraction of $G_\xi$ iff there is a function $\sigma(u)$ with

$$\lim_{u \to x_F}\ \sup_{0 < y < x_F - u}\Big\lvert P(X - u \le y \mid X > u) - H_{\xi, \sigma(u)}(y)\Big\rvert = 0.$$

The link is a Poisson approximation: if exceedances of a high level are rare, the number in a year is approximately Poisson with rate $\lambda$, and then
$P(M \le u + y) = \exp(-\lambda(1 - H(y)))$, which is a GEV with the same $\xi$. The GPD is **threshold-stable**: excesses of a GPD over a higher threshold are GPD with
the same $\xi$ and scale $\sigma + \xi(u' - u)$, which gives the linear mean excess $e(u) = (\sigma + \xi u)/(1 - \xi)$ for $\xi < 1$.

### Estimation

The GEV log-likelihood for block maxima $z_1, \dots, z_m$ is

$$\ell(\mu, \sigma, \xi) = -m\log\sigma - (1 + 1/\xi)\sum_i\log y_i - \sum_iy_i^{-1/\xi}, \qquad y_i = 1 + \xi(z_i - \mu)/\sigma > 0.$$

The support depends on the parameters, so the usual regularity conditions need care: maximum likelihood is regular for $\xi > -\frac12$, which covers almost all
applications (Smith, 1985). Return-level intervals by **profile likelihood** reparametrise $\mu$ in terms of $z_T$ and keep the $z_T$ whose profile log-likelihood is
within $\frac12\chi^2_{1, 0.95} = 1.92$ of the maximum.

**Hill's estimator** is the maximum-likelihood estimator of $\xi$ for exact Pareto data above $X_{(k+1)}$. For a regularly varying tail, $\sqrt k(\hat\xi_k - \xi) \to N(0, \xi^2)$
if $k \to \infty$ and $k/n \to 0$ fast enough that the bias from $\ell$ vanishes; the optimal $k$ balances that bias against the $\xi^2/k$ variance. It is not
location-invariant: shifting the data changes it.

### Dependence

For stationary series with short-range dependence, maxima still follow a GEV, with the same $\xi$ but an effective sample size reduced by the **extremal
index** $\theta \in (0, 1]$: $P(M_n \le u_n) \approx F(u_n)^{n\theta}$. Extremes come in clusters of mean size $1/\theta$; peaks over threshold should be declustered before fitting.

## 8. Pitfalls

- **Fitting the bulk, extrapolating the tail**: a normal or lognormal fitted to all data says little about the 1% tail.
- **Assuming Gumbel**: forcing $\xi = 0$ can badly understate return levels when the tail is heavy; let the data estimate $\xi$, and report its uncertainty.
- **Too low a threshold**: biased $\xi$; too high: few points and huge variance.
- **Log-log straight lines**: many distributions look straight on a log-log plot over a range; use a likelihood fit and a goodness-of-fit test (Clauset, Shalizi and Newman).
- **Symmetric intervals**: delta-method intervals for return levels under-cover; use profile likelihood or a bootstrap.
- **Non-stationarity**: a warming climate or a growing portfolio shifts $\mu$ and $\sigma$ over time; model them as functions of covariates.
- **Clustered extremes**: heatwaves and market crashes last several days; decluster before counting exceedances.

## 9. Simulation

`sims/evt.py` estimates the 100-year level of a heavy-tailed series with normal, Gumbel, GEV and empirical methods; computes the exact convergence error of
normalised maxima for four distributions; fits GPDs at three thresholds and Hill estimators at four values of $k$; and compares delta-method and
profile-likelihood intervals for a return level. The tour's figures show normalised maxima converging (or not) to their limit law, and fit a GEV to simulated annual
maxima to draw a return-level plot.

## 12. Connections

- The extremal types theorem is the analogue for maxima of the <Ref to="math/probability/limit-theorems">central limit theorem</Ref>, with max-stability in the role of
  stability under sums.
- Heavy tails break the law of large numbers when $\xi \ge 1$ and the CLT when $\xi \ge \frac12$; see [concentration inequalities](/math/probability/concentration/)
  for what survives.
- Return levels are quantiles of a fitted model, estimated by [maximum likelihood](/math/statistics/likelihood/) with profile-likelihood intervals.
- Risk measures in finance, value at risk and expected shortfall, are tail quantiles and tail means, estimated by POT.

## Further reading

- Coles, *An Introduction to Statistical Modeling of Extreme Values*, ch. 3–4.
- Embrechts, Klüppelberg and Mikosch, *Modelling Extremal Events*, ch. 3 and 6.
- Clauset, Shalizi and Newman, "Power-law distributions in empirical data".

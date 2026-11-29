# Time series: stationarity and autocorrelation

Most of statistics assumes independent observations. A time series is the opposite: today's temperature,
price or heart rate is close to yesterday's. We usually get only one realisation, one history, and we want
to learn about the process that produced it. That is possible only if the process behaves the same way at
different times, so that different stretches of the one history act like repeated samples. That property
is **stationarity**. The dependence between nearby values, measured by the **autocorrelation function**,
is both what we want to model and what breaks the i.i.d. formulas: standard errors that ignore it can be
wrong by a factor of three, and correlations between trending series can be pure nonsense. This chapter
builds on covariance and conditional correlation from
<Ref to="math/probability/joint-and-conditional">joint and conditional distributions</Ref>.

## 1. Hook: nonsense regressions

Generate two random walks, completely independent of each other, 100 steps each. Regress one on the other
and test whether the slope is zero at the 5% level. Repeat 5000 times.

The test rejects **76%** of the time, not 5%. The median $R^2$ is 0.18, and in 17% of the pairs it exceeds 0.5.
Regress the *differences* (the steps) on each other instead, and the test rejects 4.8% of the time, as it
should. Nothing was wrong with the regression formula. The formula assumes independent errors, and two
random walks wander for long stretches in whatever direction they happen to go, so any two of them look
related. Yule found a correlation of 0.95 between Church of England marriages and mortality this way in 1926.

## 2. Intuition: one history, many windows

If you could rerun history many times, you could estimate $\mathbb EX_t$ by averaging $X_t$ across runs.
With one run, the only option is to average across *time*. That estimates something meaningful only if the
mean doesn't change with $t$, and it converges only if values far apart in time are nearly independent, so
that a long history contains many effectively separate pieces of information.

Autocorrelation measures how far apart "far apart" is. For an AR(1) process
$X_t = \phi X_{t-1} + \varepsilon_t$, the correlation between values $h$ steps apart is $\phi^h$. With
$\phi = 0.8$, values 10 steps apart still have correlation $0.8^{10} = 0.11$. So 200 observations carry the
information about the mean of only about 22 independent ones (section 4). A random walk ($\phi = 1$) never
forgets, so averaging over time doesn't settle down at all: it has no fixed mean to find.

## 3. Definitions

Let $(X_t)_{t \in \mathbb Z}$ be a process with finite variances.

- **Mean and autocovariance**: $\mu_t = \mathbb EX_t$, $\gamma(s, t) = \operatorname{Cov}(X_s, X_t)$.
- **Weakly stationary**: $\mu_t = \mu$ for all $t$, and $\gamma(t, t+h) = \gamma(h)$ depends only on the lag $h$.
- **Strictly stationary**: $(X_{t_1 + h}, \dots, X_{t_k + h}) \overset d= (X_{t_1}, \dots, X_{t_k})$ for all $k$,
  times and shifts. Strict implies weak (with finite variances); for Gaussian processes they coincide.
- **Autocorrelation function (ACF)**: $\rho(h) = \gamma(h)/\gamma(0)$.
- **Partial autocorrelation (PACF)**: $\alpha(h) = \operatorname{Corr}(X_t - \hat X_t, X_{t+h} - \hat X_{t+h})$, where
  the hats are the best linear predictions from $X_{t+1}, \dots, X_{t+h-1}$. Equivalently, the last coefficient
  when $X_{t+h}$ is regressed on its $h$ predecessors.
- **White noise** $\mathrm{WN}(0, \sigma^2)$: mean 0, variance $\sigma^2$, uncorrelated at all non-zero lags.
- **Random walk**: $X_t = X_{t-1} + \varepsilon_t$ with $\varepsilon_t$ white noise.
- **AR(1)**: $X_t = \phi X_{t-1} + \varepsilon_t$. **MA(1)**: $X_t = \varepsilon_t + \theta\varepsilon_{t-1}$.
- **Sample ACF**: $\hat\rho(h) = \hat\gamma(h)/\hat\gamma(0)$, with
  $\hat\gamma(h) = \frac1n\sum_{t=1}^{n-h}(x_t - \bar x)(x_{t+h} - \bar x)$.
- **Differencing**: $\nabla X_t = X_t - X_{t-1}$; seasonal differencing $\nabla_sX_t = X_t - X_{t-s}$.
- **Classical decomposition**: $X_t = T_t + S_t + R_t$ (trend, seasonal with period $s$, remainder).

## 4. Worked examples

### (a) AR(1) with $\phi = 0.6$

With $\lvert\phi\rvert < 1$, iterating gives $X_t = \sum_{j \ge 0}\phi^j\varepsilon_{t-j}$, so
$\gamma(0) = \sigma^2/(1 - \phi^2) = 1.5625\sigma^2$ and $\rho(h) = \phi^{\lvert h\rvert}$: $0.6, 0.36, 0.216, \dots$, a
geometric decay. The PACF is $0.6$ at lag 1 and 0 afterwards: once you know $X_{t-1}$, earlier values add
nothing. A simulated series of 2000 gives sample ACF $0.598, 0.356, 0.221$ and sample PACF
$0.598, -0.003, 0.014$.

### (b) MA(1) with $\theta = 0.5$

$\gamma(0) = (1 + \theta^2)\sigma^2$, $\gamma(1) = \theta\sigma^2$, and $\gamma(h) = 0$ for $h \ge 2$. So
$\rho(1) = \theta/(1 + \theta^2) = 0.4$ and the ACF cuts off after lag 1. The PACF instead decays (its lag-2
value is $-\theta^2/(1 + \theta^2 + \theta^4) = -0.19$). The pattern is the mirror of the AR(1): AR cuts off in the
PACF, MA in the ACF.

### (c) The standard error of a mean

For a stationary series, $\operatorname{Var}(\bar X) = \frac1n\sum_{\lvert h\rvert < n}(1 - \lvert h\rvert/n)\gamma(h)$. For the AR(1) this
tends to $\frac{\gamma(0)}{n}\cdot\frac{1 + \phi}{1 - \phi}$. With $\phi = 0.8$ the factor is 9: 200 observations are
worth about 22 independent ones. In a simulation with $n = 200$ the true variance of $\bar X$ was 8.7 times the
naive $\gamma(0)/n$, and the naive 95% interval covered the true mean only **50%** of the time.

## 5. Faded example

An AR(2) process $X_t = 0.5X_{t-1} + 0.3X_{t-2} + \varepsilon_t$ is stationary. Multiply by $X_{t-h}$ and take
expectations (the Yule–Walker equations): $\rho(h) = 0.5\rho(h-1) + 0.3\rho(h-2)$ for $h \ge 1$, with $\rho(0) = 1$
and $\rho(-1) = \rho(1)$.

1. At $h = 1$: $\rho(1) = 0.5 + 0.3\rho(1)$, so $\rho(1) = \dots$
2. At $h = 2$: $\rho(2) = 0.5\rho(1) + 0.3 = \dots$
3. At $h = 3$: $\rho(3) = \dots$
4. What is the PACF at lags 1, 2 and 3?

<details><summary>Answers</summary>

1. $\rho(1) = 0.5/0.7 = 0.714$.
2. $0.5 \times 0.714 + 0.3 = 0.657$.
3. $0.5 \times 0.657 + 0.3 \times 0.714 = 0.543$.
4. Lag 1: $\rho(1) = 0.714$. Lag 2: the last coefficient of the best AR(2) fit, which is the true $0.3$. Lag 3: 0,
   since an AR(2) needs only two lags.
</details>

## 6. Quick checks

1. State weak stationarity.
2. Is a random walk stationary? Are its differences?
3. Which function cuts off for an AR(2), and which for an MA(2)?
4. Roughly how far from 0 can the sample ACF of white noise be at lag 5, with $n = 400$?
5. Why can't you use $s/\sqrt n$ as the standard error of the mean of a positively autocorrelated series?

<details><summary>Answers</summary>

1. Constant mean, and $\operatorname{Cov}(X_t, X_{t+h})$ depending only on $h$.
2. No ($\operatorname{Var}X_t = t\sigma^2$ grows); yes, the differences are white noise.
3. The PACF cuts off after lag 2 for AR(2); the ACF after lag 2 for MA(2).
4. About $\pm 1.96/\sqrt{400} = \pm 0.098$ in 95% of cases.
5. Positive autocorrelation makes nearby values redundant, so $\operatorname{Var}\bar X$ is larger than
   $\gamma(0)/n$, by the factor $\sum_h\rho(h)$ in the limit.
</details>

## 7. Theory

### Autocovariance functions

$\gamma$ is even, $\gamma(0) \ge \lvert\gamma(h)\rvert$, and **positive semidefinite**: for any times and coefficients,
$\sum_{i,j}a_ia_j\gamma(t_i - t_j) = \operatorname{Var}(\sum_ia_iX_{t_i}) \ge 0$. Conversely, every even positive
semidefinite function is the autocovariance of some stationary Gaussian process. This is why the sample
ACF uses the divisor $n$ rather than $n - h$: it keeps $\hat\gamma$ positive semidefinite.

### Linear processes and AR(1)

A **linear process** is $X_t = \mu + \sum_{j}\psi_j\varepsilon_{t-j}$ with $\sum\lvert\psi_j\rvert < \infty$. It is stationary with
$\gamma(h) = \sigma^2\sum_j\psi_j\psi_{j+h}$. The AR(1) equation $X_t = \phi X_{t-1} + \varepsilon_t$ has the stationary
solution $\psi_j = \phi^j$ exactly when $\lvert\phi\rvert < 1$, giving

$$\gamma(h) = \frac{\sigma^2\phi^{\lvert h\rvert}}{1 - \phi^2}.$$

At $\phi = 1$ the series $\sum\phi^j\varepsilon_{t-j}$ diverges: this is the **unit root**, the random walk, with
$\operatorname{Var}X_t = t\sigma^2$ and $\operatorname{Cov}(X_s, X_t) = \min(s, t)\sigma^2$ (started at $X_0 = 0$). The
correlation between $X_t$ and $X_{t+h}$ is $\sqrt{t/(t+h)}$, close to 1 for $h \ll t$: a random walk looks
strongly autocorrelated at every lag, and its sample ACF decays only slowly. That slow decay is the
standard visual sign of a unit root.

**Wold's theorem** says every weakly stationary, purely nondeterministic process is a linear process in its
one-step prediction errors. So linear processes, and the ARMA models of [ARIMA](/math/statistics/arima/) that
approximate them with few parameters, are the general case for second-order structure.

### Learning from one history

**Theorem (mean).** If $X$ is weakly stationary with $\gamma(h) \to 0$, then $\bar X_n \to \mu$ in mean square. If
moreover $\sum_h\lvert\gamma(h)\rvert < \infty$, then

$$n\operatorname{Var}(\bar X_n) = \sum_{\lvert h\rvert < n}\Big(1 - \frac{\lvert h\rvert}{n}\Big)\gamma(h) \to \sigma^2_{\mathrm{LR}} = \sum_{h=-\infty}^\infty\gamma(h).$$

*Proof.* $\operatorname{Var}(\bar X_n) = n^{-2}\sum_{s,t}\gamma(t - s)$, and there are $n - \lvert h\rvert$ pairs at lag $h$. The
Cesàro mean of a sequence tending to 0 tends to 0, giving the first claim; dominated convergence gives the
second. $\square$

For linear processes there is a matching CLT: $\sqrt n(\bar X_n - \mu) \to N(0, \sigma^2_{\mathrm{LR}})$. The long-run
variance $\sigma^2_{\mathrm{LR}}$ replaces $\gamma(0)$ in every standard error. It is estimated with a truncated,
down-weighted sum of sample autocovariances (Newey–West). The stronger statement that time averages of
*any* integrable function converge to expectations is the ergodic theorem, which needs ergodicity, the
time-series version of "different windows are effectively independent"
(<Ref to="math/probability/limit-theorems">limit theorems</Ref>). An AR(1) with $\lvert\phi\rvert < 1$ is also a
Markov chain with a normal stationary distribution
(<Ref to="math/probability/markov-chains">Markov chains</Ref>), and $\phi$ is its mixing rate.

### The sample ACF

**Bartlett's formula.** For an i.i.d. sequence with finite variance, $\sqrt n(\hat\rho(1), \dots, \hat\rho(H)) \to N(0, I)$.
Hence the dashed bands $\pm 1.96/\sqrt n$ on ACF plots: under white noise about 1 in 20 lags crosses them by
chance. For a general linear process the variances differ, and for an MA($q$) the lag-$h$ variance beyond $q$ is
$\frac1n(1 + 2\sum_{k=1}^q\rho(k)^2)$, wider than the white-noise band.

**Portmanteau tests.** To test "white noise" across many lags at once, use the **Ljung–Box** statistic
$Q = n(n + 2)\sum_{h=1}^H\hat\rho(h)^2/(n - h)$, approximately $\chi^2_H$ under the null (with $H$ reduced by the
number of fitted parameters when applied to residuals). A simulated white-noise series of 200 gives
$Q(10) = 4.0$, $p = 0.95$.

**The PACF** is computed from the sample ACF by solving the Yule–Walker equations of increasing order
(Durbin–Levinson recursion). For an AR($p$), the true PACF vanishes beyond lag $p$, and the sample values beyond
$p$ are approximately $N(0, 1/n)$, so the same bands apply.

### Spurious regression

For two independent random walks of length $n$, the OLS slope does not converge to 0, $R^2$ has a
non-degenerate limiting distribution, and the $t$-statistic grows like $\sqrt n$ (Phillips 1986): with more data
the false "significance" gets *worse*. The errors of the regression are themselves a random walk, so every
i.i.d. assumption fails. The remedies are to difference both series, to model the dependence, or, when
two non-stationary series really do move together, to test for **cointegration** (a stationary linear
combination).

### Trend and seasonality

Stationarity is a modelling assumption about what is left after removing systematic structure:

- **Trend.** Fit a parametric trend (linear, polynomial) or estimate it with a centred moving average. For
  period $s = 12$, the "2×12" average with weights $\frac1{24}, \frac1{12}, \dots, \frac1{12}, \frac1{24}$ over 13 points
  removes a fixed seasonal pattern exactly and leaves the trend.
- **Seasonality.** Average the detrended values for each season and centre them to sum to 0. STL (seasonal
  decomposition by loess) does the same robustly and lets the pattern evolve.
- **Differencing.** $\nabla$ removes a linear trend (and turns a random walk into white noise), $\nabla_{12}$ removes a
  fixed monthly pattern. Differencing too much creates artificial negative autocorrelation at lag 1.
- **Transformations.** If seasonal swings grow with the level, take logs first to make the decomposition
  additive.

### Going deeper

- **Unit-root tests**: augmented Dickey–Fuller (null: unit root) and KPSS (null: stationary). Their low power
  near $\phi = 1$ is one reason to use both.
- **Long memory**: processes with $\gamma(h) \sim h^{2d - 1}$, $0 < d < \frac12$, have non-summable autocovariance,
  so $\operatorname{Var}\bar X_n$ shrinks more slowly than $1/n$.
- **The spectral view**: a stationary process is a random superposition of sinusoids, and $\gamma$ is the
  Fourier transform of its spectral density: see
  [spectral analysis of time series](/math/statistics/spectral-analysis-time-series/).
- **State-space models** treat trend and seasonality as hidden states updated over time: see the
  [Kalman filter](/math/statistics/kalman-filter/).

## 8. Pitfalls

- **Correlating trending series.** Two series that both grow will correlate strongly whether or not they
  are related. Difference them, or model the trend, first.
- **i.i.d. standard errors on autocorrelated data.** Confidence intervals and $t$-tests for means and
  regression coefficients are too narrow under positive autocorrelation. Use long-run (HAC) standard errors
  or model the dependence.
- **Reading every spike in the ACF plot.** With 20 lags shown, about one will cross the 95% band by chance.
  Use a portmanteau test for overall whiteness.
- **Random splits for validation.** Shuffling a time series into training and test sets leaks the future into
  the past. Validate on later data than you train on.
- **Over-differencing.** Differencing a stationary series introduces a non-invertible MA component and a
  negative lag-1 autocorrelation near $-0.5$.

## 9. Simulation

`sims/time_series_basics.py` recomputes every number above: the spurious-regression rejection rate and $R^2$
distribution, the AR(1) and MA(1) sample ACF and PACF, the variance inflation and the coverage of the naive
interval for the mean, the white-noise bands and the Ljung–Box test, the random walk's slow ACF decay, a
moving-average decomposition, and the exercises' values. The tour's first figure shows a series and its
sample ACF for white noise, AR(1), a random walk and a trend with seasonality; the second regresses two
independent random walks on each other, pair after pair.

## 12. Connections

- Autocovariance and the PACF are covariance and partial correlation from
  <Ref to="math/probability/joint-and-conditional">joint and conditional distributions</Ref>.
- Learning from one history is the dependent-data law of large numbers and CLT
  (<Ref to="math/probability/limit-theorems">limit theorems</Ref>), with $\sigma^2$ replaced by the long-run variance.
- An AR(1) is a Gaussian <Ref to="math/probability/markov-chains">Markov chain</Ref>.
- ARMA models, forecasting and seasonal differencing continue in [ARIMA](/math/statistics/arima/); the frequency
  view in [spectral analysis](/math/statistics/spectral-analysis-time-series/); hidden-state models in the
  [Kalman filter](/math/statistics/kalman-filter/).

## Further reading

- Hyndman and Athanasopoulos, *Forecasting: Principles and Practice*, ch. 2–3 and 9: free, with real data,
  the best place to build intuition.
- Shumway and Stoffer, *Time Series Analysis and Its Applications*, ch. 1–2: the standard graduate text.
- Brockwell and Davis, *Introduction to Time Series and Forecasting*, ch. 1–2: concise, with proofs.
- Granger and Newbold (1974): six pages that changed how economists regress time series.

# ARIMA models

A <Ref to="math/statistics/time-series-basics">stationary time series</Ref> is described by its autocorrelations. ARIMA models describe it by a recipe instead:
take white noise, pass it through a short linear filter, and perhaps add it up. Autoregressive (AR) terms say today depends on yesterday's value;
moving-average (MA) terms say today depends on yesterday's shock; integration (the I) says the series is a running sum of a stationary one. A handful of
coefficients, fitted by <Ref to="math/statistics/likelihood">maximum likelihood</Ref>, then produce forecasts and honest-looking intervals. This chapter builds the
models, shows how to recognise them from data, and tests them on a famous series.

## 1. Hook: two parameters, two years ahead

Box and Jenkins' airline series counts international airline passengers each month from 1949 to 1960. It grows, and every summer it peaks. Take logarithms
(so the seasonal swing stops growing with the level), and fit to 1949–1958 the **airline model**

$$(1 - B)(1 - B^{12})\log y_t = (1 + \theta B)(1 + \Theta B^{12})\varepsilon_t,$$

where $By_t = y_{t-1}$. Least squares gives $\theta = -0.36$, $\Theta = -0.56$: two numbers.

Forecasting all 24 months of 1959–1960, the model's average error is **8.2%**. Repeating 1958's numbers is off by 15.5%, and repeating them scaled up by
1958's growth by 11.4%. All 24 actual values fall inside the model's 95% intervals, which widen from ±8% one month ahead to ±35% two years ahead.

How can two parameters do that much? Because the differencing does most of the work: it says next January will look like last January, adjusted by how this year
has differed from last. The two MA terms decide how much to trust the latest surprises.

## 2. Intuition: shocks that echo

Imagine a series driven by independent shocks $\varepsilon_t$.

- In an **MA(1)**, $x_t = \varepsilon_t + \theta\varepsilon_{t-1}$, each shock is felt today and once more tomorrow, then forgotten. Values two or more steps apart
  share no shock, so they are uncorrelated: the autocorrelation function (ACF) **cuts off** after lag 1.
- In an **AR(1)**, $x_t = \phi x_{t-1} + \varepsilon_t$, each shock is passed on forever, shrinking by $\phi$ at each step: $x_t = \sum_j\phi^j\varepsilon_{t-j}$. The ACF
  **decays** geometrically, $\rho(h) = \phi^h$. But once you know $x_{t-1}$, the earlier values add nothing: the **partial** autocorrelation (PACF) cuts off after
  lag 1.
- An **AR(2)** with complex roots is a damped pendulum kicked at random. Its ACF oscillates as it decays, which is how Yule explained the sunspot cycle without
  any true periodicity.
- A **random walk** $x_t = x_{t-1} + \varepsilon_t$ is the AR(1) with $\phi = 1$: shocks never fade, there is no stationary version, and the fix is to model the
  differences $x_t - x_{t-1} = \varepsilon_t$ instead.

So the ACF and PACF are fingerprints: the one that cuts off tells you the order of the MA or AR part.

## 3. Definitions

Let $\varepsilon_t$ be white noise with variance $\sigma^2$ and $B$ the backshift operator. Write $\phi(z) = 1 - \phi_1z - \dots - \phi_pz^p$ and
$\theta(z) = 1 + \theta_1z + \dots + \theta_qz^q$.

- **ARMA($p$, $q$)**: $\phi(B)x_t = \theta(B)\varepsilon_t$. It has a stationary **causal** solution $x_t = \sum_{j \ge 0}\psi_j\varepsilon_{t-j}$ iff all roots of
  $\phi(z)$ lie outside the unit circle; then $\psi(z) = \theta(z)/\phi(z)$. It is **invertible**, $\varepsilon_t = \sum_j\pi_jx_{t-j}$, iff all roots of $\theta(z)$ lie
  outside the unit circle.
- **ARIMA($p$, $d$, $q$)**: $\phi(B)(1 - B)^dx_t = \theta(B)\varepsilon_t$, with $\phi$ and $\theta$ as above.
- **SARIMA($p$, $d$, $q$)($P$, $D$, $Q$)$_s$**: $\phi(B)\Phi(B^s)(1 - B)^d(1 - B^s)^Dx_t = \theta(B)\Theta(B^s)\varepsilon_t$.
- The **PACF** at lag $h$ is the last coefficient $\phi_{hh}$ in the best linear predictor of $x_t$ from $x_{t-1}, \dots, x_{t-h}$, computed from the ACF by the
  Durbin–Levinson recursion.

| model | ACF | PACF |
|---|---|---|
| AR($p$) | tails off | cuts off after $p$ |
| MA($q$) | cuts off after $q$ | tails off |
| ARMA($p$, $q$) | tails off | tails off |

## 4. Worked examples

### (a) Fingerprints

Simulating 500 values of each process (approximate 95% noise bounds $\pm2/\sqrt{500} = \pm0.089$):

| process | ACF, lags 1–5 | PACF, lags 1–5 |
|---|---|---|
| AR(1), $\phi = 0.8$ | 0.81, 0.65, 0.53, 0.40, 0.28 | **0.81**, −0.03, 0.02, −0.11, −0.03 |
| AR(2), $\phi = (1, -0.5)$ | 0.65, 0.14, −0.20, −0.28, −0.21 | **0.65, −0.50**, −0.04, −0.01, −0.04 |
| MA(1), $\theta = 0.7$ | **0.49**, 0.04, −0.01, −0.07, −0.06 | 0.49, −0.27, 0.14, −0.17, 0.09 |
| ARMA(1,1), $0.6, 0.4$ | 0.76, 0.43, 0.24, 0.15, 0.12 | 0.76, −0.32, 0.14, −0.03, 0.08 |

The AR(2) polynomial $1 - z + 0.5z^2$ has roots $1 \pm i$, of modulus $\sqrt2 > 1$, so it is stationary; complex roots make its ACF a damped cosine with period
$2\pi/\arccos(1/\sqrt2) = 8$. The MA(1)'s $\rho(1) = \theta/(1 + \theta^2) = 0.47$, and $\theta = 1/0.7$ gives the same value: invertibility picks $|\theta| < 1$.

### (b) Fitting and choosing the order

Two hundred simulated ARMA(1,1) series with $\phi = 0.6$, $\theta = 0.4$ and $n = 300$, fitted by conditional least squares, give mean estimates $(0.588, 0.408)$
with standard deviations $(0.058, 0.065)$, matching the asymptotic values $(0.057, 0.066)$. Choosing $(p, q) \le (2, 2)$ by AIC picks the true ARMA(1,1) in 69 of 100
series, AR(2) in 19 and larger models in the rest: an AR(2) is a good approximation to this ARMA(1,1), so it is often nearly as good.

### (c) The unit-root test

Is a series a random walk, or a stationary AR(1) with $\phi$ near 1? Regress $\Delta x_t$ on a constant and $x_{t-1}$ and look at the t-statistic of the slope. If the
series is a random walk, that statistic is **not** approximately normal: with $n = 200$ its 5% quantile is $-2.87$, not $-1.645$, and comparing it with the normal
value would reject a true unit root 46% of the time. This is the **Dickey–Fuller** distribution, a functional of Brownian motion.

### (d) Forecast intervals

For AR(1) with $\phi = 0.8$, the $h$-step forecast is $\phi^hx_t$ and its error has standard deviation $\sigma\sqrt{(1 - \phi^{2h})/(1 - \phi^2)}$: 1.00, 1.28, 1.58,
1.66 and 1.67 times $\sigma$ for $h = 1, 2, 5, 10, 50$, levelling off at the process's own standard deviation. In 4,000 simulations the 95% interval 10 steps ahead
covered 95.2%. For the airline model, which is integrated twice, the $\psi$-weights don't decay and the intervals keep widening.

## 5. Faded example

An AR(2) with $\phi_1 = 0.5$, $\phi_2 = 0.3$ and $\sigma = 1$.

1. Stationarity needs $\phi_2 + \phi_1 < 1$, $\phi_2 - \phi_1 < 1$, $\lvert\phi_2\rvert < 1$: here $0.8$, ___ , $0.3$, so it is ___ . *(−0.2; stationary)*
2. The Yule–Walker equation at lag 1 is $\rho(1) = \phi_1 + \phi_2\rho(1)$, so $\rho(1) = 0.5/(1 - 0.3) = $ ___ . *(0.714)*
3. At lag 2, $\rho(2) = \phi_1\rho(1) + \phi_2 = $ ___ . *(0.657)*
4. The PACF at lag 2 is $\phi_2 = $ ___ , and at lag 3 it is ___ . *(0.3; 0)*
5. With $x_t = 2$ and $x_{t-1} = 1$, the one-step forecast is $0.5 \times 2 + 0.3 \times 1 = $ ___ and the two-step forecast is $0.5 \times 1.3 + 0.3 \times 2 = $ ___ . *(1.3; 1.25)*

## 6. Quick checks

1. Which function cuts off for an MA(2)? *(The ACF, after lag 2.)*
2. When is an AR(1) stationary? *(When $\lvert\phi\rvert < 1$, i.e. the root $1/\phi$ of $1 - \phi z$ lies outside the unit circle.)*
3. Why insist on invertible MA models? *($\theta$ and $1/\theta$ give the same ACF; invertibility picks one, and makes the shocks recoverable from the data.)*
4. Why can't you use $-1.645$ to test for a unit root? *(Under the unit-root null the t-statistic has the skewed Dickey–Fuller distribution, with 5% point about $-2.86$.)*
5. How does the forecast variance of an ARIMA model with $d \ge 1$ behave as $h \to \infty$? *(It grows without bound, linearly in $h$ for $d = 1$.)*

## 7. Theory

### Causality and the $\psi$-weights

If $\phi(z) \ne 0$ for $\lvert z\rvert \le 1$, then $1/\phi(z)$ has a power series converging on a disc of radius greater than 1, so its coefficients decay geometrically
and $x_t = \frac{\theta(B)}{\phi(B)}\varepsilon_t = \sum_j\psi_j\varepsilon_{t-j}$ converges in mean square. Matching coefficients in $\phi(z)\psi(z) = \theta(z)$ gives the
recursion $\psi_j = \theta_j + \sum_{i=1}^p\phi_i\psi_{j-i}$. The autocovariance is then $\gamma(h) = \sigma^2\sum_j\psi_j\psi_{j+h}$, and for $h > q$ it satisfies the AR
recursion $\gamma(h) = \sum_i\phi_i\gamma(h - i)$, whose solutions are combinations of $z_k^{-h}$ for the roots $z_k$ of $\phi$: geometric decay, oscillating if the roots are
complex. This is why the ACF of any ARMA model with $p \ge 1$ tails off.

### Wold's theorem

Every weakly stationary, purely nondeterministic series has a representation $x_t = \sum_{j \ge 0}\psi_j\varepsilon_{t-j}$ with $\sum\psi_j^2 < \infty$, where
$\varepsilon_t$ is the one-step prediction error. ARMA models approximate the generally infinite sequence $\psi$ by a ratio of two short polynomials, which is why a
few parameters go a long way.

### Estimation

For Gaussian $\varepsilon_t$, the exact likelihood of $x_1, \dots, x_n$ is computed by the innovations algorithm or the Kalman filter. Conditioning on the first values
and setting earlier shocks to 0 gives **conditional least squares**, minimising $\sum_t\hat\varepsilon_t^2$ with $\hat\varepsilon_t$ computed recursively; it is
asymptotically equivalent. For an AR($p$), it is ordinary least squares, and the Yule–Walker equations $\gamma(h) = \sum_i\phi_i\gamma(h - i)$, $h = 1, \dots, p$, give
a third, also efficient, estimator. Under causality and invertibility the estimators are asymptotically normal; for ARMA(1,1),

$$\operatorname{var}\hat\phi \approx \frac{(1 - \phi^2)(1 + \phi\theta)^2}{n(\phi + \theta)^2},$$

which blows up as $\phi + \theta \to 0$, when the AR and MA factors cancel and the model reduces to white noise.

### Forecasting

The best linear predictor of $x_{t+h}$ given the infinite past is $\hat x_{t+h|t} = \sum_{j \ge h}\psi_j\varepsilon_{t+h-j}$, so the forecast error is
$\sum_{j=0}^{h-1}\psi_j\varepsilon_{t+h-j}$, with variance $\sigma^2\sum_{j<h}\psi_j^2$. In practice the forecast is computed from the model equation by replacing future
values with their forecasts and future shocks with 0. For an integrated model the same formula holds with the $\psi$-weights of $\theta(z)/(\phi(z)(1 - z)^d)$, which
don't decay: for a random walk $\psi_j = 1$ and the variance is $h\sigma^2$.

### Unit roots

If $x_t$ is a random walk, the least-squares estimate of $\rho$ in $\Delta x_t = \alpha + \rho x_{t-1} + e_t$ converges at rate $n$, not $\sqrt n$, and

$$n\hat\rho \Rightarrow \frac{\int_0^1\tilde W\,dW}{\int_0^1\tilde W^2\,dt},$$

with $W$ a Brownian motion and $\tilde W$ its demeaned version. Neither this nor the t-statistic is normal. Augmented Dickey–Fuller tests add lagged differences
to absorb short-run correlation; KPSS reverses the null, testing stationarity against a unit root.

### Diagnostic checking

If the model is right, the residuals are approximately white noise. The **Ljung–Box** statistic
$Q = n(n + 2)\sum_{h=1}^m\hat\rho_e(h)^2/(n - h)$ is approximately $\chi^2_{m - p - q}$ under the model; a large value says some autocorrelation is left.

## 8. Pitfalls

- **Differencing a stationary series**: it creates a non-invertible MA root and inflates forecast variance; test for a unit root first.
- **Not differencing a random walk**: regressions on it are spurious, and AR fits are biased towards stationarity.
- **Reading orders from noisy ACFs**: with $n = 100$ the noise bounds are $\pm0.2$; use AIC and residual checks too.
- **Trusting long-horizon intervals**: they assume the model and its parameters are exactly right, and structural changes are common.
- **Forgetting the log**: multiplicative seasonality and growth need a log (or Box–Cox) transform before differencing.

## 9. Simulation

`sims/arima.py` simulates AR, MA and ARMA processes and computes their ACF and PACF, fits ARMA(1,1) by conditional least squares and checks the standard errors,
selects orders by AIC, simulates the Dickey–Fuller distribution, checks forecast-interval coverage, and fits the airline model to 1949–1958 to forecast 1959–1960. The
tour's figures show the ACF and PACF fingerprints live as you change the coefficients, and let you tune the airline model's two parameters against the
least-squares surface and the held-out data.

## 12. Connections

- Stationarity, autocorrelation and random walks come from <Ref to="math/statistics/time-series-basics">time-series basics</Ref>; fitting uses the
  <Ref to="math/statistics/likelihood">likelihood</Ref>.
- The same models seen in frequency are [spectral analysis](/math/statistics/spectral-analysis-time-series/); evaluating their forecasts is
  [forecasting](/math/statistics/forecasting/).
- Every ARMA model is a linear state-space model, whose exact likelihood the [Kalman filter](/math/statistics/kalman-filter/) computes.

## Further reading

- Hyndman and Athanasopoulos, *Forecasting: Principles and Practice*, ch. 9, free online.
- Shumway and Stoffer, *Time Series Analysis and Its Applications*, ch. 3.
- Brockwell and Davis, *Introduction to Time Series and Forecasting*, ch. 2–3 and 5–6, for proofs.

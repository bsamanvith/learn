# Forecasting in practice

[ARIMA models](/math/statistics/arima/) give forecasts and intervals from a fitted model. This chapter is about the rest of the job: what to compare a model with, how to
judge it honestly, and how to score a forecast that is a whole distribution rather than a number. The lessons are humbling. Simple methods are hard to beat,
in-sample fit says little about forecast accuracy, and the usual cross-validation is wrong for time series. The tools are simple: baselines, exponential
smoothing, rolling-origin backtests and proper scoring rules. They build on <Ref to="math/statistics/arima">ARIMA</Ref> and share their scoring ideas with
<Ref to="ml/classical/evaluating-classifiers">evaluating classifiers</Ref>.

## 1. Hook: a one-line rival

Forecast the airline series (monthly passengers, 1949–1960) twelve months ahead from every month-end between December 1953 and December 1959: 73 forecast
origins, each using only the data before it. Average the absolute percentage errors over all origins and horizons:

| method | MAPE | MASE |
|---|---|---|
| naive (repeat the last value) | 16.3% | 2.45 |
| seasonal naive (repeat last year) | 10.6% | 1.52 |
| **seasonal naive + drift** | **4.4%** | **0.63** |
| Holt–Winters (fitted by least squares) | 5.3% | 0.77 |
| airline ARIMA (fitted by least squares) | 4.2% | 0.60 |

"Repeat last year, shifted up by the average yearly growth" is one line of code with nothing to fit, and it comes within 0.2 percentage points of the model Box and
Jenkins made famous. That doesn't mean models are useless: the ARIMA is much better one month ahead (2.6% against 4.9%) and comes with intervals. It means a
model's error only makes sense next to a baseline's.

## 2. Intuition: what a forecast should remember

Every forecasting method is a rule for weighting the past.

- **Naive** puts all the weight on the latest value. It is optimal for a random walk, and hard to beat for prices.
- **The mean** spreads the weight evenly. It is optimal for white noise.
- **Exponential smoothing** sits in between: weight $\alpha$ on the latest value, $\alpha(1 - \alpha)$ on the one before, and so on. A large $\alpha$ adapts quickly;
  a small one averages away noise.
- **Seasonal** methods also remember the same month last year, and **trend** methods remember the recent slope.

Judging a method is a separate question. The only test that counts is the one that mimics real use: stand at a date, use only what was known then, forecast,
wait, score, and repeat for many dates. Anything else, such as in-sample fit or shuffling the data into folds, lets the method peek at the future.

Finally, a single number is rarely enough. Planners need to know how wrong the forecast might be, so a good forecast is a distribution, and it should be scored as
one: calibrated (its 90% intervals contain the truth 90% of the time) and, among calibrated forecasts, sharp.

## 3. Definitions

Let $y_1, \dots, y_n$ be observed, $m$ the season length, and $\hat y_{n+h|n}$ the forecast $h$ steps ahead.

- **Baselines.** Naive: $\hat y_{n+h|n} = y_n$. Seasonal naive: $y_{n+h-m\lceil h/m\rceil}$. Drift: $y_n + h\frac{y_n - y_1}{n - 1}$. Mean: $\bar y$.
- **Simple exponential smoothing (SES).** Level $\ell_t = \alpha y_t + (1 - \alpha)\ell_{t-1}$, forecast $\hat y_{t+h|t} = \ell_t$, with $0 < \alpha < 1$.
- **Holt–Winters (additive).** Level, trend and season:
  $$\begin{aligned}\ell_t &= \alpha(y_t - s_{t-m}) + (1 - \alpha)(\ell_{t-1} + b_{t-1}),\\ b_t &= \beta(\ell_t - \ell_{t-1}) + (1 - \beta)b_{t-1},\\ s_t &= \gamma(y_t - \ell_t) + (1 - \gamma)s_{t-m},\end{aligned}$$
  with forecast $\hat y_{t+h|t} = \ell_t + hb_t + s_{t+h-m\lceil h/m\rceil}$.
- **Rolling-origin evaluation.** For origins $T = n_0, \dots, n - h$, fit on $y_1, \dots, y_T$, forecast $y_{T+h}$, and average a loss over origins.
- **Accuracy measures.** MAE, RMSE, MAPE $= \text{mean}\lvert e\rvert/\lvert y\rvert$, and MASE $=$ MAE divided by the in-sample MAE of the seasonal naive (or naive)
  method. MASE below 1 beats the in-sample baseline.
- **Scoring rules.** A score $S(F, y)$, lower is better, is **proper** if $E_{y\sim G}S(G, y) \le E_{y\sim G}S(F, y)$ for all $F$, and **strictly proper** if equality forces
  $F = G$. Examples: the **log score** $-\log f(y)$; the **CRPS** $\int(F(z) - \mathbf 1\{y \le z\})^2dz$; the **pinball loss** for a $\tau$-quantile $q$,
  $\rho_\tau(y - q) = \max(\tau(y - q), (\tau - 1)(y - q))$.
- **PIT.** The probability integral transform $u = F(y)$. If $F$ is the true conditional distribution, $u$ is uniform on $(0, 1)$.

## 4. Worked examples

### (a) Exponential smoothing on the airline series

On log passengers, SES chooses $\alpha = 0.99$: with a strong trend and season, the best it can do is the naive forecast, and its errors are identical to naive's.
Holt–Winters, with $(\alpha, \beta, \gamma) = (0.33, 0.007, 0.79)$ on 1949–1959, keeps a slowly moving trend and a seasonal pattern that adapts quickly, and its
one-step MAPE falls to 3.3%. The lesson: fit the method's structure to the data's structure before tuning anything.

SES is not a heuristic in disguise. For an ARIMA(0,1,1), $y_t - y_{t-1} = \varepsilon_t + \theta\varepsilon_{t-1}$, the optimal forecast is SES with $\alpha = 1 + \theta$:
fitting SES to 2,000 simulated values with $\theta = -0.6$ gave $\alpha = 0.42$, against 0.40.

### (b) Shuffled cross-validation lies

Take a random walk of length 300 and a "model" that predicts each point by the average of its neighbours in the training set. Under random 10-fold
cross-validation each test point usually has both neighbours in training, so the model interpolates: mean squared error **0.56** over 300 walks. But to forecast you
only have the past, and the best possible one-step forecast (the last value) has error **1.00**. The shuffled score is 44% too optimistic, and it would rank an
interpolator above any genuine forecaster. Rolling origins avoid this; so does $K$-fold on residuals of a model with uncorrelated errors, which is the one case
where shuffling is safe.

### (c) Scoring a distribution

The truth is $N(0, 1)$. Score Gaussian forecasts $N(0, s^2)$ on 200,000 draws:

| forecast sd $s$ | 95% interval coverage | mean CRPS | mean log score |
|---|---|---|---|
| 0.5 | 67.2% | 0.611 | 2.229 |
| 0.8 | 88.3% | 0.571 | 1.478 |
| **1.0** | **95.0%** | **0.565** | **1.420** |
| 1.25 | 98.5% | 0.572 | 1.463 |
| 2.0 | 100.0% | 0.656 | 1.737 |

Both scores are minimised by the true distribution, as a proper score must be. An overconfident forecast is punished and so is a vague one; coverage alone would
happily reward $s = 2$. A correctly specified $N(\mu, \sigma^2)$ has mean CRPS $\sigma/\sqrt\pi = 0.564$, and shifting the mean by half a standard deviation raises it to
0.634.

For a quantile, the pinball loss at $\tau = 0.95$ is 0.134 for the forecast 1.0, **0.103** for the true quantile 1.645, and 0.109 for 2.0.

### (d) Checking intervals in a backtest

For the airline model, the Gaussian 95% intervals on the log scale contained the truth at 71 of 73 origins one month ahead (97%) and at all 73 twelve months ahead.
A little conservative, which on a series this smooth is better than the usual failure, intervals that are too narrow because they ignore parameter and model
uncertainty.

## 5. Faded example

Monthly data with season $m = 12$; the last two years were 100, 110, … and you need forecasts for next year.

1. Seasonal naive forecasts next March as this ___ . *(March)*
2. If the yearly totals grew by 6% a year on average, seasonal naive with drift (on the log scale) multiplies last March by ___ . *(1.06)*
3. SES with $\alpha = 0.2$ puts weight ___ on the latest value and ___ on the one before. *(0.2; 0.16)*
4. To evaluate, you refit at each of the last 24 month-ends and score the forecast 3 months ahead; this is a ___ evaluation. *(rolling-origin)*
5. Your 80% intervals contained the truth 18 times out of 24 (75%). The log score and the CRPS will both reward widening them a little if the misses were ___ . *(far outside, i.e. the intervals are overconfident)*

## 6. Quick checks

1. Which baseline is optimal for a random walk? *(Naive.)*
2. What is MASE, and what does MASE = 0.8 mean? *(MAE divided by the in-sample MAE of the (seasonal) naive method; 20% smaller errors than that baseline's.)*
3. Why is shuffled $K$-fold cross-validation wrong for forecasting? *(Training folds contain the future and neighbours of the test points, so the score measures interpolation.)*
4. What makes a scoring rule proper? *(Its expected value under the truth is minimised by forecasting the truth.)*
5. When is SES the optimal forecast? *(For an ARIMA(0,1,1) with $\alpha = 1 + \theta$.)*

## 7. Theory

### Exponential smoothing as a state-space model

Write SES in error-correction form, $\ell_t = \ell_{t-1} + \alpha e_t$ with $e_t = y_t - \ell_{t-1}$. If the $e_t$ are i.i.d. $N(0, \sigma^2)$, this is the **ETS(A,N,N)**
model, $y_t = \ell_{t-1} + \varepsilon_t$, $\ell_t = \ell_{t-1} + \alpha\varepsilon_t$. Differencing gives $y_t - y_{t-1} = \varepsilon_t - (1 - \alpha)\varepsilon_{t-1}$, an ARIMA(0,1,1)
with $\theta = \alpha - 1$, so SES is the optimal forecast for that model and its $h$-step variance is $\sigma^2(1 + (h - 1)\alpha^2)$. Holt's linear method is
ETS(A,A,N), equivalent to ARIMA(0,2,2), and additive Holt–Winters is a constrained seasonal ARIMA. Multiplicative-error versions have no ARIMA equivalent; all of
them have a likelihood, from the one-step errors, which gives maximum-likelihood fitting, AIC selection and simulated intervals.

Expanding the recursion, $\ell_t = \sum_{j=0}^{t-1}\alpha(1 - \alpha)^jy_{t-j} + (1 - \alpha)^t\ell_0$. Half the weight is on the last $\lceil\log\frac12/\log(1 - \alpha)\rceil$
values: 2 for $\alpha = 0.3$, 14 for $\alpha = 0.05$.

### Why rolling origins

The quantity we want is the risk of the method as used: $R_h = E\,L(y_{T+h}, \hat y_{T+h|T})$ for the fitting procedure applied to data up to $T$. The rolling-origin
average is an unbiased estimate of the average of $R_h$ over origins, and its terms are dependent (neighbouring origins share data and errors), so its standard
error is larger than the i.i.d. formula suggests. For an autoregression with uncorrelated errors, $K$-fold cross-validation on the lagged-regression form is valid
(Bergmeir, Hyndman and Koo, 2018), because each prediction uses only the lags, not the neighbours; with correlated errors or non-stationarity it is not.

Two forecasts' accuracy is compared by the **Diebold–Mariano** test: the loss differential $d_T = L(e^{(1)}_T) - L(e^{(2)}_T)$ has mean 0 under equal accuracy, and
$\bar d/\widehat{\text{se}}$, with a long-run (HAC) variance estimate because $h$-step errors are correlated up to lag $h - 1$, is asymptotically $N(0, 1)$.

### Accuracy measures

MAPE is undefined at $y = 0$, explodes near it, and penalises over-forecasts more than under-forecasts of the same size. RMSE is minimised by the conditional mean,
MAE by the conditional median. MASE scales by a baseline's in-sample error, so it is comparable across series and finite unless the series is constant.

### Proper scoring rules

The **pinball loss** is proper for the $\tau$-quantile: $\frac{d}{dq}E\rho_\tau(y - q) = G(q) - \tau$, zero at $q = G^{-1}(\tau)$. The **CRPS** integrates it over all levels,
$$\operatorname{CRPS}(F, y) = \int(F(z) - \mathbf 1\{y \le z\})^2dz = 2\int_0^1\rho_\tau(y - F^{-1}(\tau))\,d\tau = E_F\lvert X - y\rvert - \tfrac12E_F\lvert X - X'\rvert,$$
with $X, X'$ independent draws from $F$. The first form shows it is strictly proper ($E_G(F(z) - \mathbf 1\{y \le z\})^2 = (F(z) - G(z))^2 + G(z)(1 - G(z))$, minimised
pointwise by $F = G$); the last shows it reduces to the absolute error for a point forecast and can be estimated from samples. For a Gaussian,
$\operatorname{CRPS}(N(\mu, \sigma^2), y) = \sigma\big[z(2\Phi(z) - 1) + 2\varphi(z) - 1/\sqrt\pi\big]$ with $z = (y - \mu)/\sigma$.

The **log score** is strictly proper too, and its expected excess over the truth is the Kullback–Leibler divergence $\operatorname{KL}(G\Vert F)$. It is local and harsh on
tails: a forecast that gives the outcome density near zero scores near infinity. The **interval score** for a central $(1 - a)$ interval $[l, u]$ is
$(u - l) + \frac2a(l - y)^+ + \frac2a(y - u)^+$: width plus a penalty for misses.

**Calibration and sharpness.** If $F_t$ is the true conditional distribution, the PIT values $F_t(y_t)$ are i.i.d. uniform (for continuous $F_t$, and one-step
forecasts). A U-shaped PIT histogram means overconfidence, a hump means underconfidence, a slope means bias. Gneiting's paradigm: maximise sharpness subject to
calibration. Proper scores do both at once.

## 8. Pitfalls

- **No baseline**: a MAPE of 5% means nothing until you know the seasonal naive gets 4.4%.
- **In-sample fit**: residual error understates forecast error, and more parameters always fit better in sample.
- **Shuffled cross-validation**: leaks the future; use rolling origins.
- **Tuning on the test period**: choosing among many methods by their backtest score overfits the backtest; hold out a final period.
- **MAPE near zero**: use MASE or RMSE for intermittent or low-volume series.
- **Intervals without checking**: model-based intervals ignore model and parameter uncertainty; check coverage in the backtest.
- **Scoring intervals by coverage alone**: infinitely wide intervals have 100% coverage; use the interval score or the CRPS.

## 9. Simulation

`sims/forecasting.py` runs the rolling-origin backtest of seven methods on the airline series, fits SES and Holt–Winters, checks SES against ARIMA(0,1,1), runs the
shuffled-cross-validation leak on random walks, scores Gaussian forecasts of different widths by coverage, CRPS, log score and pinball loss, and checks the
airline model's interval coverage across origins. The tour's figures let you backtest the baselines and Holt–Winters on the airline series from any origin, and
score a forecast distribution as you change its centre and spread.

## 12. Connections

- Model-based forecasts and intervals come from <Ref to="math/statistics/arima">ARIMA models</Ref>; the [Kalman filter](/math/statistics/kalman-filter/) computes the
  same forecasts for state-space models such as ETS.
- Proper scoring rules and calibration are the same ideas as for classifiers' predicted probabilities: see
  <Ref to="ml/classical/evaluating-classifiers">evaluating classifiers</Ref>.
- The pinball loss is the loss of [quantile regression](/math/statistics/quantile-regression/), and distribution-free intervals with guaranteed coverage come from
  [conformal prediction](/math/statistics/conformal-prediction/).

## Further reading

- Hyndman and Athanasopoulos, *Forecasting: Principles and Practice*, ch. 5 and 8, free online.
- Gneiting and Raftery, "Strictly proper scoring rules, prediction, and estimation", for scores.
- Makridakis, Spiliotis and Assimakopoulos, "The M4 competition", for what works at scale.

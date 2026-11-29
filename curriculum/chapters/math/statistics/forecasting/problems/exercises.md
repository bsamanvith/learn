# Exercises — Forecasting in practice

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### FC.1 🟢 Baselines by hand
Quarterly sales were 20, 30, 25, 45 last year and 22, 33, 27, 48 this year. Give next year's forecasts from the naive, seasonal naive and drift methods.

### FC.2 🟢 SES weights
For $\alpha = 0.1$ and $\alpha = 0.6$, how many recent observations carry half the total weight?

### FC.3 🟢 Choosing a measure
A shop sells 0, 1 or 2 units of an item most days. Why is MAPE a bad accuracy measure here, and what would you use instead?

### FC.4 🟡 SES and ARIMA(0,1,1)
Show that if $y_t = \ell_{t-1} + \varepsilon_t$ and $\ell_t = \ell_{t-1} + \alpha\varepsilon_t$, then $y_t - y_{t-1} = \varepsilon_t - (1 - \alpha)\varepsilon_{t-1}$, and find the variance of the $h$-step forecast error.

### FC.5 🟡 Pinball loss
Show that $q \mapsto E\rho_\tau(Y - q)$ is minimised at the $\tau$-quantile of $Y$.

### FC.6 🟡 CRPS of a point forecast
Show that the CRPS of the point mass at $x$ is $\lvert x - y\rvert$.

### FC.7 🟡 Expected CRPS
For truth $N(0, 1)$ and forecast $N(0, s^2)$, show that the expected CRPS is $\sqrt{1 + s^2}\sqrt{2/\pi} - s/\sqrt\pi$, and that it is minimised at $s = 1$, with value $1/\sqrt\pi$.

### FC.8 🟡 Interval score
Show that the interval score for a central 90% interval is minimised in expectation by the 5% and 95% quantiles.

### FC.9 🔁 Log score and KL
Show that the expected log score of $F$ under $G$ exceeds that of $G$ by $\operatorname{KL}(G\Vert F)$.

### FC.10 🟡 Leakage
A colleague evaluates a daily demand model by 5-fold cross-validation with shuffled days and reports 4% error. Rolling-origin evaluation gives 9%. Explain the gap and say which number to report.

### FC.11 🔴 Diebold–Mariano with overlapping errors
Why does the Diebold–Mariano test need a long-run variance for $h \ge 2$? Up to which lag are $h$-step forecast errors correlated under a correctly specified model?

### FC.12 🟣 PIT uniformity
Show that if $Y$ has continuous CDF $F$, then $F(Y)$ is uniform on $(0, 1)$. What goes wrong if $F$ has jumps, and how is it fixed?

### FC.13 💻 A backtest of your own
Simulate 200 series of length 150 from ARIMA(0,1,1) with $\theta = -0.5$. For each, evaluate naive, SES (fitted) and the mean by rolling origins from $t = 100$ at $h = 1$. Which wins, and by how much? Repeat with $\theta = -0.9$.

---

## Solutions

**FC.1** Naive: 48 for all four quarters. Seasonal naive: 22, 33, 27, 48. Drift: slope $(48 - 20)/7 = 4$, so 52, 56, 60, 64.

**FC.2** Half the weight lies on the last $\lceil\log0.5/\log(1 - \alpha)\rceil$ values: 7 for $\alpha = 0.1$, 1 for $\alpha = 0.6$ (the latest value alone has weight 0.6).

**FC.3** MAPE divides by $y$, which is often 0 (undefined) or 1 (huge percentage errors). Use MAE or MASE, or for a distribution, the CRPS or pinball losses at the quantiles that matter (e.g. for stock levels).

**FC.4** $y_t - y_{t-1} = \ell_{t-1} + \varepsilon_t - \ell_{t-2} - \varepsilon_{t-1} = \alpha\varepsilon_{t-1} + \varepsilon_t - \varepsilon_{t-1}$. $y_{t+h} = \ell_t + \alpha(\varepsilon_{t+1} + \dots + \varepsilon_{t+h-1}) + \varepsilon_{t+h}$, so the error variance is $\sigma^2(1 + (h - 1)\alpha^2)$.

**FC.5** $E\rho_\tau(Y - q) = \tau\int_q^\infty(y - q)dG + (1 - \tau)\int_{-\infty}^q(q - y)dG$; its derivative in $q$ is $-\tau(1 - G(q)) + (1 - \tau)G(q) = G(q) - \tau$, increasing in $q$ and zero at $G^{-1}(\tau)$, so this is a minimum.

**FC.6** $F(z) = \mathbf 1\{z \ge x\}$, so $(F(z) - \mathbf 1\{z \ge y\})^2 = 1$ exactly for $z$ between $x$ and $y$: integral $\lvert x - y\rvert$.

**FC.7** $E_F\lvert X - Y\rvert$ with $X - Y \sim N(0, 1 + s^2)$ is $\sqrt{1 + s^2}\sqrt{2/\pi}$; $\frac12E\lvert X - X'\rvert = \frac12\sqrt{2s^2}\sqrt{2/\pi} = s/\sqrt\pi$. Derivative: $s\sqrt{2/\pi}/\sqrt{1 + s^2} - 1/\sqrt\pi = 0 \iff 2s^2 = 1 + s^2 \iff s = 1$; value $\sqrt2\sqrt{2/\pi} - 1/\sqrt\pi = 1/\sqrt\pi$.

**FC.8** With $a = 0.1$, $\frac a2\times$ the interval score is $\frac a2(u - l) + (l - y)^+ + (y - u)^+$ $= \rho_{a/2}(y - l) + \rho_{1-a/2}(y - u)$ exactly; by FC.5 each part is minimised at the corresponding quantile.

**FC.9** $E_G[-\log f(Y)] - E_G[-\log g(Y)] = E_G\log(g/f) = \operatorname{KL}(G\Vert F) \ge 0$, with equality iff $F = G$: the log score is strictly proper.

**FC.10** Shuffled folds put the days on either side of each test day in training; with autocorrelated demand the model effectively interpolates, which is easier than forecasting. Report the rolling-origin 9%, the error you would actually get.

**FC.11** An $h$-step error is $\sum_{j<h}\psi_j\varepsilon_{T+h-j}$; errors from origins less than $h$ apart share shocks, so they are correlated up to lag $h - 1$ (an MA($h - 1$)). The variance of $\bar d$ needs those autocovariances, estimated by a HAC (e.g. Newey–West) estimator.

**FC.12** $P(F(Y) \le u) = P(Y \le F^{-1}(u)) = F(F^{-1}(u)) = u$ for continuous $F$. With jumps (count data), $F(Y)$ is discrete; use the randomised PIT $F(Y^-) + V(F(Y) - F(Y^-))$ with $V$ uniform, which is exactly uniform.

**FC.13** One-step MSE over 200 series × 50 origins (theory for the optimal forecast: 1). $\theta = -0.5$: SES 1.00, naive 1.25, mean 9.9, since the series wanders far from its mean. $\theta = -0.9$: the series is nearly white noise around a slowly moving level; SES ($\alpha \approx 0.1$) gets 1.01, the mean 1.29 and naive 1.80, close to the $1 + \theta^2 = 1.81$ you expect from differencing noise.

# Exercises — ARIMA models

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### AR.1 🟢 Stationary or not?
Which are stationary? (a) $x_t = 1.2x_{t-1} + \varepsilon_t$; (b) $x_t = 0.5x_{t-1} + 0.4x_{t-2} + \varepsilon_t$; (c) $x_t = -0.9x_{t-2} + \varepsilon_t$; (d) $x_t = x_{t-1} - 0.25x_{t-2} + \varepsilon_t$.

### AR.2 🟢 MA(1) autocorrelation
Show that an MA(1) has $\rho(1) = \theta/(1 + \theta^2)$ and $\rho(h) = 0$ for $h \ge 2$, and that $\lvert\rho(1)\rvert \le \frac12$.

### AR.3 🟢 Reading a correlogram
A sample ACF is 0.45, 0.08, −0.03, 0.05 and the PACF 0.45, −0.21, 0.12, −0.08 with $n = 400$. Suggest a model and a starting value for its parameter.

### AR.4 🟡 The AR(1) ACF
For a stationary AR(1), derive $\gamma(0) = \sigma^2/(1 - \phi^2)$ and $\rho(h) = \phi^h$.

### AR.5 🟡 The $\psi$-weights
Find the $\psi$-weights of ARMA(1,1) and its variance $\gamma(0) = \sigma^2\frac{1 + 2\phi\theta + \theta^2}{1 - \phi^2}$.

### AR.6 🟡 Yule–Walker
Write the Yule–Walker equations for AR(2), and solve them for $\phi_1, \phi_2$ given $\rho(1) = 0.6$, $\rho(2) = 0.2$.

### AR.7 🟡 PACF of an AR(p)
Show that the PACF of a causal AR($p$) is 0 at lags $h > p$.

### AR.8 🟡 Random-walk forecasts
For a random walk with drift $x_t = \mu + x_{t-1} + \varepsilon_t$, give the $h$-step forecast and its error variance.

### AR.9 🟡 Over-differencing
If $x_t$ is white noise, show that $\Delta x_t$ is an MA(1) with $\theta = -1$, non-invertible, and that its variance is twice that of $x_t$.

### AR.10 🔁 Cancelling factors
Show that ARMA(1,1) with $\theta = -\phi$ is white noise. What does this imply for estimation when $\phi + \theta \approx 0$?

### AR.11 🟣 Causality
Prove that if all roots of $\phi(z)$ lie outside the unit circle then $\psi_j$ decays geometrically, and hence $\sum_j\lvert\psi_j\rvert < \infty$.

### AR.12 🔴 Seasonal ACF
Find the nonzero autocorrelations of $w_t = (1 + \theta B)(1 + \Theta B^{12})\varepsilon_t$.

### AR.13 💻 Airline
Fit the airline model to 1949–1958 and forecast 1959–1960, as in `sims/arima.py`. Then refit with data to 1959 and forecast 1960. Does the error shrink?

### AR.14 💻 Unit-root power
Simulate AR(1) series with $\phi = 0.9, 0.95, 0.99$ and $n = 100, 400$, and estimate the power of the Dickey–Fuller test at 5%.

---

## Solutions

<details><summary>AR.1</summary>

(a) No, $\lvert\phi\rvert > 1$. (b) $\phi_1 + \phi_2 = 0.9 < 1$, $\phi_2 - \phi_1 = -0.1 < 1$, $\lvert\phi_2\rvert < 1$: yes. (c) $\phi_1 = 0$, $\phi_2 = -0.9$: yes (roots $\pm i/\sqrt{0.9}$). (d) $1 - z + 0.25z^2 = (1 - z/2)^2$, root $z = 2$: yes.
</details>

<details><summary>AR.2</summary>

$\gamma(0) = (1 + \theta^2)\sigma^2$, $\gamma(1) = \theta\sigma^2$, and $\gamma(h) = 0$ for $h \ge 2$ since no shocks are shared. $\lvert\theta\rvert/(1 + \theta^2) \le \frac12$ by AM–GM.
</details>

<details><summary>AR.3</summary>

The noise bounds are $\pm2/\sqrt{400} = \pm0.1$. The ACF cuts off after lag 1 and the PACF tails off with alternating signs: MA(1). Solving
$\theta/(1 + \theta^2) = 0.45$ for the invertible root gives $\theta = \frac{1 - \sqrt{1 - 4(0.45)^2}}{2(0.45)} = 0.63$.
</details>

<details><summary>AR.4</summary>

$\operatorname{var}x_t = \phi^2\operatorname{var}x_{t-1} + \sigma^2$ and stationarity give $\gamma(0)(1 - \phi^2) = \sigma^2$. Multiplying $x_t = \phi x_{t-1} + \varepsilon_t$ by $x_{t-h}$ and
taking expectations gives $\gamma(h) = \phi\gamma(h - 1)$.
</details>

<details><summary>AR.5</summary>

$\psi_0 = 1$, $\psi_j = (\phi + \theta)\phi^{j-1}$ for $j \ge 1$. So $\gamma(0) = \sigma^2\big(1 + \frac{(\phi + \theta)^2}{1 - \phi^2}\big) = \sigma^2\frac{1 + 2\phi\theta + \theta^2}{1 - \phi^2}$.
</details>

<details><summary>AR.6</summary>

$\rho(1) = \phi_1 + \phi_2\rho(1)$, $\rho(2) = \phi_1\rho(1) + \phi_2$. So $0.6 = \phi_1 + 0.6\phi_2$, $0.2 = 0.6\phi_1 + \phi_2$, giving $\phi_1 = 0.75$, $\phi_2 = -0.25$.
</details>

<details><summary>AR.7</summary>

For $h > p$, the best linear predictor of $x_t$ from $x_{t-1}, \dots, x_{t-h}$ is $\sum_{i \le p}\phi_ix_{t-i}$, because the error $\varepsilon_t$ is uncorrelated with all past
values (causality). Its coefficient on $x_{t-h}$ is 0.
</details>

<details><summary>AR.8</summary>

$\hat x_{t+h|t} = x_t + h\mu$; the error is $\sum_{j=1}^h\varepsilon_{t+j}$ with variance $h\sigma^2$.
</details>

<details><summary>AR.9</summary>

$\Delta x_t = \varepsilon_t - \varepsilon_{t-1}$, MA(1) with $\theta = -1$: the root of $1 - z$ is on the unit circle. $\operatorname{var} = 2\sigma^2$.
</details>

<details><summary>AR.10</summary>

$(1 - \phi B)x_t = (1 - \phi B)\varepsilon_t$, so $x_t = \varepsilon_t$. Near cancellation, very different $(\phi, \theta)$ pairs give almost the same likelihood; the
standard errors in §7 blow up, and the fit can wander. Prefer the smaller model.
</details>

<details><summary>AR.11</summary>

If the roots have modulus at least $r > 1$, $1/\phi(z)$ is analytic on $\lvert z\rvert < r$, so by Cauchy's estimates its coefficients satisfy $\lvert c_j\rvert \le M s^{-j}$ for any
$1 < s < r$. $\psi$ is a finite combination of shifted $c_j$ (multiplying by $\theta(z)$), so it decays geometrically too.
</details>

<details><summary>AR.12</summary>

$w_t = \varepsilon_t + \theta\varepsilon_{t-1} + \Theta\varepsilon_{t-12} + \theta\Theta\varepsilon_{t-13}$. With $\gamma(0) = (1 + \theta^2)(1 + \Theta^2)\sigma^2$: $\rho(1) = \frac\theta{1 + \theta^2}$,
$\rho(12) = \frac\Theta{1 + \Theta^2}$, $\rho(11) = \rho(13) = \frac{\theta\Theta}{(1 + \theta^2)(1 + \Theta^2)}$, and 0 otherwise.
</details>

<details><summary>AR.13</summary>

See `sims/arima.py`, §6. From 1958, the model's error is 6.6% for 1959 and 9.9% for 1960. Refitting with 1959 included ($\theta = -0.36$, $\Theta = -0.57$)
cuts the 1960 error to 2.8%: one-year-ahead forecasts are much better than two-year-ahead ones, mainly because 1960's level is then known up to December 1959.
</details>

<details><summary>AR.14</summary>

Using the 5% critical value $-2.87$: with $n = 100$, power is 0.35 at $\phi = 0.9$, 0.12 at 0.95 and 0.06 at 0.99. With $n = 400$: 1.00, 0.87 and 0.10. Near
the unit root, slow mean reversion and a random walk look the same for any realistic sample.
</details>

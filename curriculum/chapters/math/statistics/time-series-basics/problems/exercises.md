# Exercises — Time series: stationarity and autocorrelation

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### TS.1 🟢 Which are stationary?
Decide whether each is weakly stationary ($\varepsilon_t$ white noise): (a) $X_t = \varepsilon_t + 0.5\varepsilon_{t-1}$;
(b) $X_t = 2 + 0.1t + \varepsilon_t$; (c) $X_t = \varepsilon_1$ for all $t$; (d) $X_t = (-1)^t\varepsilon_t$; (e) $X_t = \sum_{s \le t}\varepsilon_s$.

### TS.2 🟢 MA(1) autocorrelation
Show that for an MA(1), $\lvert\rho(1)\rvert \le \frac12$, and find $\theta$ giving $\rho(1) = 0.4$. Why are there two answers?

### TS.3 🟡 Yule–Walker
For $X_t = 0.5X_{t-1} + 0.3X_{t-2} + \varepsilon_t$, compute $\rho(1), \rho(2), \rho(3)$ and $\gamma(0)/\sigma^2$.

### TS.4 🟡 Differencing a trend
If $X_t = a + bt + Y_t$ with $Y$ stationary, show that $\nabla X_t$ is stationary. What is $\nabla$ of white noise, and what is
its lag-1 autocorrelation?

### TS.5 🟡 The variance of the mean
For an AR(1) with $\phi = 0.5$ and $\sigma^2 = 1$, compute $\gamma(0)$, the long-run variance, and the effective sample size
of 100 observations for estimating the mean.

### TS.6 🟡 Halving the information
For which $\phi$ does an AR(1) series of length $n$ carry the information of $n/2$ independent observations about its
mean? What happens for negative $\phi$?

### TS.7 🟡 Reading plots
A series has sample ACF $0.82, 0.69, 0.55, 0.48, 0.40, \dots$ (slow decay) and its differences have ACF
$-0.05, 0.03, \dots$ (all within the bands). What model do you suggest? What if instead the ACF cut off after lag 2
and the PACF decayed?

### TS.8 🟣 Positive semidefiniteness
Prove that an autocovariance function is positive semidefinite, and deduce $\lvert\rho(h)\rvert \le 1$.

### TS.9 🟣 Variance of the sample mean
Prove $n\operatorname{Var}\bar X_n = \sum_{\lvert h\rvert < n}(1 - \lvert h\rvert/n)\gamma(h)$ and its limit when $\sum\lvert\gamma(h)\rvert < \infty$.

### TS.10 🟣 AR(1) solution
Show that if $\lvert\phi\rvert < 1$, $X_t = \sum_{j \ge 0}\phi^j\varepsilon_{t-j}$ converges in mean square, satisfies the AR(1) equation,
and has $\gamma(h) = \sigma^2\phi^{\lvert h\rvert}/(1 - \phi^2)$.

### TS.11 🟣 Random walk correlations
For a random walk from 0, show $\operatorname{Corr}(X_t, X_{t+h}) = \sqrt{t/(t + h)}$.

### TS.12 🔴 Over-differencing
Let $X_t$ be white noise. Show that $\nabla X_t$ is an MA(1) with $\theta = -1$, so it is not invertible. Why does that make
it hard to forecast from past values?

### TS.13 🔁 Markov chain view
An AR(1) with Gaussian noise is a Markov chain on $\mathbb R$. Find its stationary distribution, and show
that the chain started at $x_0$ has $X_t \mid X_0 = x_0 \sim N(\phi^tx_0, \sigma^2(1 - \phi^{2t})/(1 - \phi^2))$. How
fast does it forget its start?

### TS.14 💻 Decompose
Simulate 120 months of $0.05t + 2\sin(2\pi t/12) + Y_t$ with $Y$ an AR(1) with $\phi = 0.5$. Estimate the trend with
the 2×12 moving average and the seasonal pattern by month averages. Compare the lag-12 sample ACF before and after
seasonal differencing.

---

## Solutions

<details><summary>TS.1</summary>

(a) Yes, MA(1). (b) No: the mean grows. (c) Yes: constant mean 0, $\gamma(h) = \sigma^2$ for all $h$ (stationary, but not
ergodic, since time averages converge to $\varepsilon_1$, not to 0). (d) Yes: mean 0, variance $\sigma^2$, uncorrelated, so
white noise. (e) No: a random walk, variance growing with $t$.
</details>

<details><summary>TS.2</summary>

$\rho(1) = \theta/(1 + \theta^2)$, and $1 + \theta^2 \ge 2\lvert\theta\rvert$ gives $\lvert\rho(1)\rvert \le \frac12$. Solving $0.4\theta^2 - \theta + 0.4 = 0$:
$\theta = 0.5$ or $2$. The map $\theta \mapsto 1/\theta$ leaves $\rho(1)$ unchanged; the convention is to take the
invertible one, $\lvert\theta\rvert < 1$.
</details>

<details><summary>TS.3</summary>

$\rho(1) = 0.5/0.7 = 0.714$, $\rho(2) = 0.657$, $\rho(3) = 0.543$. From $\gamma(0) = 0.5\gamma(1) + 0.3\gamma(2) + \sigma^2$:
$\gamma(0)(1 - 0.5 \times 0.714 - 0.3 \times 0.657) = \sigma^2$, so $\gamma(0) = \sigma^2/0.446 = 2.24\sigma^2$.
</details>

<details><summary>TS.4</summary>

$\nabla X_t = b + Y_t - Y_{t-1}$: constant mean $b$, and the autocovariance of $Y_t - Y_{t-1}$ is
$2\gamma_Y(h) - \gamma_Y(h-1) - \gamma_Y(h+1)$, a function of $h$ only. For white noise, $\nabla\varepsilon_t$ has variance $2\sigma^2$,
lag-1 covariance $-\sigma^2$, so $\rho(1) = -0.5$.
</details>

<details><summary>TS.5</summary>

$\gamma(0) = 1/(1 - 0.25) = 1.333$. Long-run variance $\gamma(0)(1.5/0.5) = 4$. Effective $n = 100 \times 1.333/4 = 33$.
</details>

<details><summary>TS.6</summary>

$(1 - \phi)/(1 + \phi) = \frac12$ gives $\phi = \frac13$. For $\phi < 0$ the factor $(1 + \phi)/(1 - \phi) < 1$: alternating
values partly cancel in the mean, so it is estimated *better* than from $n$ independent values.
</details>

<details><summary>TS.7</summary>

Slow decay in levels and white-noise differences suggest a random walk (a unit root): model the differences.
ACF cutting off after 2 with decaying PACF suggests an MA(2).
</details>

<details><summary>TS.8</summary>

$0 \le \operatorname{Var}(\sum_ia_iX_{t_i}) = \sum_{i,j}a_ia_j\gamma(t_i - t_j)$. Taking two times and $a = (1, \pm 1)$:
$2\gamma(0) \pm 2\gamma(h) \ge 0$, so $\lvert\gamma(h)\rvert \le \gamma(0)$.
</details>

<details><summary>TS.9</summary>

$\operatorname{Var}\bar X_n = n^{-2}\sum_{s,t=1}^n\gamma(t - s)$, and lag $h$ occurs $n - \lvert h\rvert$ times. Multiply by $n$. The terms
$(1 - \lvert h\rvert/n)\gamma(h)\mathbb 1\{\lvert h\rvert < n\}$ are dominated by $\lvert\gamma(h)\rvert$ and converge to $\gamma(h)$, so the sum tends
to $\sum_h\gamma(h)$ by dominated convergence.
</details>

<details><summary>TS.10</summary>

The partial sums are Cauchy in $L^2$: $\mathbb E(\sum_{j=m}^M\phi^j\varepsilon_{t-j})^2 = \sigma^2\sum_{j=m}^M\phi^{2j} \to 0$.
Then $\phi X_{t-1} + \varepsilon_t = \sum_{j \ge 0}\phi^{j+1}\varepsilon_{t-1-j} + \varepsilon_t = X_t$. For $h \ge 0$,
$\gamma(h) = \sigma^2\sum_j\phi^j\phi^{j+h} = \sigma^2\phi^h/(1 - \phi^2)$.
</details>

<details><summary>TS.11</summary>

$\operatorname{Cov}(X_t, X_{t+h}) = \operatorname{Var}X_t = t\sigma^2$, since the later increments are independent of $X_t$. Divide by
$\sqrt{t\sigma^2 \cdot (t + h)\sigma^2}$.
</details>

<details><summary>TS.12</summary>

$\nabla X_t = \varepsilon_t - \varepsilon_{t-1}$, an MA(1) with $\theta = -1$. Invertibility ($\lvert\theta\rvert < 1$) is what lets
$\varepsilon_t$ be written as a convergent combination of past $X$'s; at $\theta = -1$ the coefficients don't decay, so
past values can't recover the current shock, and forecasts based on a finite past are poor.
</details>

<details><summary>TS.13</summary>

Iterating, $X_t = \phi^tx_0 + \sum_{j<t}\phi^j\varepsilon_{t-j}$, normal with the stated mean and variance. As $t \to \infty$ it tends to
$N(0, \sigma^2/(1 - \phi^2))$, the stationary distribution. The memory of $x_0$ decays like $\phi^t$: geometric
mixing at rate $\lvert\phi\rvert$.
</details>

<details><summary>TS.14</summary>

From `sims/time_series_basics.py` (seed 6): the 2×12 trend estimate has RMSE 0.54 against the true trend (the AR
noise is not averaged away completely). The lag-12 sample ACF is 0.68 before seasonal differencing and $-0.28$
after; the differenced series has mean 0.42, an estimate of $12 \times 0.05 = 0.6$.
</details>

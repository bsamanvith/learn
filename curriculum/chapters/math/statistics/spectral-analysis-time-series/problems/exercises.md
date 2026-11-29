# Exercises — Spectral analysis of time series

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SP.1 🟢 White noise and MA(1)
Find the spectral densities of white noise with variance $\sigma^2$ and of $x_t = \varepsilon_t - \varepsilon_{t-1}$. Which frequencies does differencing white noise emphasise?

### SP.2 🟢 Units
A monthly series has a periodogram peak at $\nu = 0.0833$ cycles per month. What is the period? If the same series were sampled quarterly, could the peak be seen?

### SP.3 🟢 Variance from the spectrum
Show that $\int_{-1/2}^{1/2}f(\nu)\,d\nu = \gamma(0)$ and that $f(0) = \sum_h\gamma(h)$. Why does $f(0)$ matter for the standard error of $\bar x$?

### SP.4 🟡 AR(1) spectrum
Show that an AR(1) has $f(\nu) = \sigma^2/(1 - 2\phi\cos2\pi\nu + \phi^2)$. Find $f(0)/f(\frac12)$ for $\phi = 0.8$.

### SP.5 🟡 Where the AR(2) peak is
For an AR(2) with $\phi_2 < 0$, show that $f$ has an interior maximum iff $\lvert\phi_1(1 - \phi_2)\rvert < -4\phi_2$, at $\cos2\pi\nu = \phi_1(\phi_2 - 1)/(4\phi_2)$. Compare it with the ACF's oscillation frequency for $\phi = (1, -0.5)$.

### SP.6 🟡 The periodogram of a sinusoid
For $x_t = A\cos(2\pi\nu_0t + \varphi)$ with $\nu_0 = k/n$, $0 < k < n/2$, compute $I(\nu_j)$ for every Fourier frequency.

### SP.7 🟡 Exponential ordinates
For Gaussian white noise with variance $\sigma^2$, show that $I(\nu_j)$, $0 < j < n/2$, are i.i.d. exponential with mean $\sigma^2$. What is $P(\max_jI(\nu_j) > 6\sigma^2)$ for $n = 1{,}024$?

### SP.8 🟡 A confidence interval
A Daniell estimate with $m = 4$ gives $\hat f(0.2) = 3.1$. Give a 95% interval for $f(0.2)$ ($\chi^2_{18}$ quantiles: 8.23 and 31.53).

### SP.9 🟡 Seasonal moving average
Show that the gain of the 12-term moving average $\frac1{12}\sum_{j=0}^{11}x_{t-j}$ is 0 at $\nu = k/12$ for $k = 1, \dots, 6$. What does the filter do to a fixed seasonal pattern?

### SP.10 🔁 Long-run variance
Use SP.3 to show $n\operatorname{Var}\bar x \to f(0)$, and evaluate it for AR(1) with $\phi = 0.5$, $\sigma = 1$. (This is the quantity that batch-means and HAC standard errors estimate.)

### SP.11 🔴 Coherence of a filtered series
Let $y_t = x_t + x_{t-1} + \eta_t$, with $x$ and $\eta$ independent white noises of variances 1 and $\tau^2$. Find $\rho^2_{xy}(\nu)$. Where is it zero, and why?

### SP.12 🟣 Herglotz from Fejér
Show that $f_n(\nu) = \sum_{\lvert h\rvert < n}(1 - \lvert h\rvert/n)\gamma(h)e^{-2\pi i\nu h}$ is non-negative, and that $f_n \to f$ uniformly if $\sum\lvert\gamma\rvert < \infty$.

### SP.13 🟣 Filters multiply spectra
Prove $f_y = \lvert A\rvert^2f_x$ for $y_t = \sum_ja_jx_{t-j}$, $\sum\lvert a_j\rvert < \infty$.

### SP.14 💻 Welch against Daniell
Simulate an AR(2) with $\phi = (1.4, -0.9)$ and $n = 2{,}048$. Estimate $f$ by Daniell with $m = 3, 10, 30$ and by Welch with segments of 64, 256, 1,024, and plot each against the truth. Which settings resolve the peak, and which have acceptable variance?

---

## Solutions

**SP.1** White noise: $f = \sigma^2$. $x_t = (1 - B)\varepsilon_t$: $f = \sigma^2\lvert1 - e^{-2\pi i\nu}\rvert^2 = 4\sigma^2\sin^2\pi\nu$, 0 at $\nu = 0$ and $4\sigma^2$ at $\nu = \frac12$: high frequencies.

**SP.2** Period $1/0.0833 = 12$ months. Quarterly sampling has Nyquist frequency $1/(2 \times 3) = 1/6$ cycles per month, which is above $1/12$, so yes, at $0.25$ cycles per quarter. (A 4-month cycle would not be: it aliases to zero.)

**SP.3** Put $h = 0$ in the inversion formula, and $\nu = 0$ in the definition. $\operatorname{Var}\bar x = \frac1n\sum_{\lvert h\rvert < n}(1 - \lvert h\rvert/n)\gamma(h) \approx f(0)/n$, so positive correlation (large $f(0)$) inflates it (SP.10).

**SP.4** $\lvert1 - \phi e^{-2\pi i\nu}\rvert^2 = 1 - 2\phi\cos2\pi\nu + \phi^2$. Ratio $(1 + \phi)^2/(1 - \phi)^2 = 81$ for $\phi = 0.8$.

**SP.5** $g(c) = \lvert\phi(e^{-2\pi i\nu})\rvert^2 = 1 + \phi_1^2 + \phi_2^2 - 2\phi_1(1 - \phi_2)c - 2\phi_2(2c^2 - 1)$. Its derivative in $c$ is $-2\phi_1(1 - \phi_2) - 8\phi_2c$, zero at $c^* = \phi_1(\phi_2 - 1)/(4\phi_2)$; since $\phi_2 < 0$ this is a minimum of $g$, hence a maximum of $f$, and it is interior iff $\lvert c^*\rvert < 1$. For $(1, -0.5)$: $c^* = 0.75$, $\nu = 0.115$, period 8.7, whereas the ACF $\propto r^h\cos(h\omega)$ has $\cos\omega = \phi_1/(2\sqrt{-\phi_2}) = 0.707$, period 8.

**SP.6** $d(\nu_j) = n^{-1/2}\frac A2\sum_t(e^{i(2\pi\nu_0t + \varphi)} + e^{-i(\cdots)})e^{-2\pi i\nu_jt}$, which by orthogonality is $n^{1/2}\frac A2e^{i\varphi}$ at $j = k$ and 0 at other $0 < j < n/2$. So $I(\nu_k) = nA^2/4$ and $I = 0$ elsewhere (no leakage, because $\nu_0$ is a Fourier frequency).

**SP.7** $\Re d$ and $\Im d$ are linear in the Gaussian $x$, with variances $\frac1n\sum\cos^2 = \frac12\sigma^2$, $\frac12\sigma^2$, and covariance $\frac1n\sum\cos\sin = 0$; different $j$ give orthogonal vectors, so independence. $I = (\Re d)^2 + (\Im d)^2 \sim \sigma^2\chi^2_2/2$. With 511 ordinates, $P(\max > 6\sigma^2) = 1 - (1 - e^{-6})^{511} = 0.72$.

**SP.8** 18 degrees of freedom: $[18 \times 3.1/31.53, 18 \times 3.1/8.23] = [1.77, 6.78]$.

**SP.9** $A(\nu) = \frac1{12}\frac{1 - e^{-24\pi i\nu}}{1 - e^{-2\pi i\nu}}$, whose numerator vanishes at $\nu = k/12$ while the denominator does not for $0 < k \le 6$. A fixed seasonal pattern of period 12 is a sum of sinusoids at exactly those frequencies (plus a constant), so the filter replaces it by its yearly mean: it deseasonalises.

**SP.10** $n\operatorname{Var}\bar x = \sum_{\lvert h\rvert < n}(1 - \lvert h\rvert/n)\gamma(h) \to \sum_h\gamma(h) = f(0)$ by dominated convergence. AR(1): $f(0) = 1/(1 - 0.5)^2 = 4$, four times the white-noise value.

**SP.11** $A(\nu) = 1 + e^{-2\pi i\nu}$, $\lvert A\rvert^2 = 4\cos^2\pi\nu$. $f_x = 1$, $f_y = 4\cos^2\pi\nu + \tau^2$, $\lvert f_{xy}\rvert^2 = 4\cos^2\pi\nu$, so $\rho^2 = 4\cos^2\pi\nu/(4\cos^2\pi\nu + \tau^2)$. It is 0 at $\nu = \frac12$, where the filter's gain is zero: none of $x$'s variance at that frequency reaches $y$.

**SP.12** $f_n(\nu) = \frac1nE\lvert\sum_{t=1}^n(x_t - \mu)e^{-2\pi i\nu t}\rvert^2 \ge 0$ (expand the square and count pairs with $t - s = h$). $\lvert f_n - f\rvert \le \sum_{\lvert h\rvert < n}\frac{\lvert h\rvert}n\lvert\gamma(h)\rvert + \sum_{\lvert h\rvert \ge n}\lvert\gamma(h)\rvert \to 0$ uniformly, the first term by dominated convergence (Kronecker).

**SP.13** $\gamma_y(h) = \sum_{j,k}a_ja_k\gamma_x(h - j + k) = \sum_{j,k}a_ja_k\int e^{2\pi i\nu(h - j + k)}f_x\,d\nu = \int e^{2\pi i\nu h}\big(\sum_ja_je^{-2\pi i\nu j}\big)\overline{\big(\sum_ka_ke^{-2\pi i\nu k}\big)}f_x\,d\nu$; swapping sum and integral is allowed by absolute summability. By uniqueness of Fourier coefficients, $f_y = \lvert A\rvert^2f_x$.

**SP.14** The peak is at $\cos2\pi\nu = 1.4 \times 1.9/3.6 = 0.739$, $\nu \approx 0.118$, and its full width at half maximum is only 0.017. Daniell $m = 30$ (bandwidth $61/2048 = 0.03$) and Welch with 64-point segments (resolution $1/64 = 0.016$, widened further by the taper) flatten it noticeably; $m = 3$ and 1,024-point segments are nearly unbiased but noisy (relative sd 0.38 and about 0.6). $m = 10$ or 256-point segments are a reasonable compromise.

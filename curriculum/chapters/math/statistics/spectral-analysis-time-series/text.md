# Spectral analysis of time series

The autocorrelation function describes a <Ref to="math/statistics/time-series-basics">stationary series</Ref> lag by lag. The spectrum describes it frequency by
frequency: split the series into sinusoids, and ask how much of its variance each frequency carries. The two descriptions are Fourier transforms of each other,
so they hold the same information, but some things are far easier to see in one of them. A cycle that the ACF barely registers is a sharp spike in the spectrum,
and a filter that is a messy convolution in time is a simple multiplication in frequency. This chapter defines the spectrum, estimates it with the
<Ref to="math/fourier/dft-and-fft">FFT</Ref>, and shows why the obvious estimate, the periodogram, has to be smoothed.

## 1. Hook: a cycle you can't see

Take 1,024 values of standard normal noise and add a cosine of amplitude 0.3 and period 16. The cosine carries 4.3% of the variance. Plotted, the series looks like
noise. Its autocorrelation at lag 16 averages 0.043, when noise alone moves autocorrelations by about $\pm0.031$: hardly a signal.

Now take the FFT and plot $\lvert\text{DFT}\rvert^2/n$ against frequency. Noise gives values that hover around 1, the largest of the 510 noise frequencies averaging
6.8. At frequency $1/16$ there is a spike of height about **24**. Over 2,000 repetitions the tallest value lands exactly on the true frequency in 99.9% of them.

Why does it work so well? The autocorrelation spreads the cycle's evidence across many lags, each of them noisy. The Fourier transform adds it all up, coherently,
at one frequency, while the noise adds up incoherently: the cycle's peak grows like $n$, the noise only stays put.

## 2. Intuition: a prism for variance

A prism splits light into colours and shows how bright each one is. The spectrum does the same for a stationary series.

- **White noise** has equal power at every frequency: a flat spectrum, like white light.
- A series that moves slowly, such as an AR(1) with $\phi = 0.8$, has most of its power at **low** frequencies: a red spectrum. One that flips sign every step,
  $\phi = -0.8$, is blue.
- A damped oscillation, such as an AR(2) with complex roots, has a **peak** at its preferred frequency, broader the more damped it is.
- A pure sinusoid puts all its power at one frequency: a spike, or in the limit a point mass.

The total area under the spectrum is the variance. A **filter** reshapes the spectrum: a moving average keeps low frequencies and kills high ones, a difference
does the opposite. And for two series, you can ask frequency by frequency how strongly they are related: that is the **coherence**.

## 3. Definitions

Let $x_t$ be stationary with mean $\mu$ and autocovariance $\gamma(h)$, and measure frequency $\nu$ in **cycles per time step**, so $\nu \in [-\frac12, \frac12]$ and the
period is $1/\nu$.

- If $\sum_h\lvert\gamma(h)\rvert < \infty$, the **spectral density** is

$$f(\nu) = \sum_{h=-\infty}^{\infty}\gamma(h)e^{-2\pi i\nu h}, \qquad \gamma(h) = \int_{-1/2}^{1/2}f(\nu)e^{2\pi i\nu h}\,d\nu.$$

It is real, even and non-negative, and $\int f = \gamma(0) = \operatorname{Var}x_t$.
- Given data $x_1, \dots, x_n$, the **Fourier frequencies** are $\nu_j = j/n$, the DFT is $d(\nu_j) = n^{-1/2}\sum_t(x_t - \bar x)e^{-2\pi i\nu_jt}$, and the **periodogram** is
  $I(\nu_j) = \lvert d(\nu_j)\rvert^2$.
- A **linear filter** $y_t = \sum_ja_jx_{t-j}$ has **frequency response** $A(\nu) = \sum_ja_je^{-2\pi i\nu j}$; $\lvert A\rvert^2$ is its **gain** (power transfer) and
  $\arg A$ its phase.
- For two jointly stationary series with cross-covariance $\gamma_{xy}(h) = \operatorname{Cov}(x_{t+h}, y_t)$, the **cross-spectrum** is
  $f_{xy}(\nu) = \sum_h\gamma_{xy}(h)e^{-2\pi i\nu h}$ and the **squared coherence** is $\rho^2_{xy}(\nu) = \lvert f_{xy}(\nu)\rvert^2/(f_x(\nu)f_y(\nu)) \in [0, 1]$.

Some books use angular frequency $\omega = 2\pi\nu$ and put $1/(2\pi)$ in front of $f$; nothing changes but the scale.

## 4. Worked examples

### (a) The spectrum of an AR(2)

For ARMA models, $\phi(B)x_t = \theta(B)\varepsilon_t$ is a filter applied to white noise, so (§7)

$$f(\nu) = \sigma^2\frac{\lvert\theta(e^{-2\pi i\nu})\rvert^2}{\lvert\phi(e^{-2\pi i\nu})\rvert^2}.$$

For the AR(2) $x_t = x_{t-1} - 0.5x_{t-2} + \varepsilon_t$ with $\sigma = 1$, writing $c = \cos2\pi\nu$,

$$\lvert1 - e^{-2\pi i\nu} + 0.5e^{-4\pi i\nu}\rvert^2 = 2.25 - 3c + \cos4\pi\nu = 1.25 - 3c + 2c^2.$$

It is smallest at $c = 0.75$, so the spectrum peaks at $\nu = \arccos(0.75)/2\pi = 0.115$, a period of **8.7**, with height $1/0.125 = 8$; it is 4 at $\nu = 0$ and
0.16 at $\nu = \frac12$. Numerically integrating, $\int f = 2.400 = \gamma(0)$. Note that the ACF's damped cosine has period exactly 8: the peak of the spectrum
and the oscillation of the ACF need not agree, because damping shifts the peak.

### (b) The periodogram doesn't settle down

For an AR(1) with $\phi = 0.5$, compare the periodogram with the true $f$ at every Fourier frequency, 400 times each:

| $n$ | mean of $I/f$ | sd of $I/f$ | $P(I/f < 0.1)$ | $P(I/f > 3)$ |
|---|---|---|---|---|
| 128 | 0.995 | 1.000 | 0.097 | 0.049 |
| 1,024 | 1.003 | 1.003 | 0.095 | 0.051 |
| 8,192 | 1.000 | 0.999 | 0.095 | 0.050 |

The exponential distribution with mean 1 predicts 1, 1, 0.095 and 0.050. More data gives **more** frequencies, not better estimates at each one: the periodogram is
unbiased but **inconsistent**, with an error as large as the thing it estimates.

### (c) Smoothing

For the AR(2) of (a) with $n = 1{,}024$, estimate $f$ at the peak (true value 8) in 400 series:

| estimate | mean | relative sd |
|---|---|---|
| periodogram | 7.94 | 0.96 |
| Daniell, $m = 2$ (5 ordinates) | 7.75 | 0.44 |
| Daniell, $m = 5$ (11 ordinates) | 7.91 | 0.30 |
| Daniell, $m = 25$ (51 ordinates) | 7.59 | 0.14 |
| Welch, segments of 256 | 7.95 | 0.37 |
| Welch, segments of 64 | 7.83 | 0.19 |

The relative sd follows $1/\sqrt{2m + 1}$ (0.45, 0.30, 0.14), and the bias at the peak grows as the averaging window widens past the peak's width. With $m = 5$,
$22\hat f/\chi^2_{22}$ gives a 95% interval $[0.60\hat f, 2.00\hat f]$, which covered the truth 96% of the time on the flat part of the spectrum and 93% at the
peak, where the bias bites.

### (d) Leakage and tapering

The data are finite, so the DFT sees the series through a rectangular window, whose Fourier transform has sidelobes only 13 dB below the main lobe. Take a unit
cosine at $\nu = 0.1013$ (between Fourier frequencies) plus one of amplitude 0.001 ($-60$ dB) at $\nu = 0.2$, with $n = 256$ and no noise. The raw periodogram's
leakage from the strong cosine sits at about $-49$ dB near $\nu = 0.17$ and swamps the weak one. Multiplying the data by a Hann taper $\sin^2(\pi t/n)$ first drops the
leakage to $-120$ dB, and the weak cosine appears at its true level, $-60$ dB.

### (e) Coherence and delay

Let $x$ be AR(1) with $\phi = 0.7$ and $y_t = 0.8x_{t-3} + \eta_t$ with independent unit noise. Then $f_y = 0.64f_x + 1$ and $f_{xy}(\nu) = 0.8e^{\pm2\pi i3\nu}f_x$, so

$$\rho^2_{xy}(\nu) = \frac{0.64f_x(\nu)}{0.64f_x(\nu) + 1}.$$

It is 0.86 at $\nu = 0.02$, where $x$ is strong, and 0.18 at $\nu = 0.45$, where $x$ is weak and $y$'s own noise dominates. Welch estimates from $n = 2{,}048$
(segments of 128) averaged 0.86, 0.63, 0.32 and 0.21 at $\nu = 0.02, 0.10, 0.25, 0.45$ against theory 0.86, 0.64, 0.30, 0.18; the small upward bias at low coherence
is typical. The cross-spectrum's phase is a straight line in $\nu$ with slope $2\pi \times 3$, recovering the delay $3.00 \pm 0.11$.

## 5. Faded example

An MA(1), $x_t = \varepsilon_t + 0.6\varepsilon_{t-1}$ with $\sigma^2 = 1$.

1. Its autocovariances are $\gamma(0) = 1 + 0.36 = $ ___ , $\gamma(\pm1) = $ ___ , and 0 beyond. *(1.36; 0.6)*
2. So $f(\nu) = 1.36 + 2 \times 0.6\cos2\pi\nu$, which at $\nu = 0$ is ___ and at $\nu = \frac12$ is ___ . *(2.56; 0.16)*
3. Check with the filter formula: $\lvert1 + 0.6e^{-2\pi i\nu}\rvert^2$ at $\nu = 0$ is $1.6^2 = $ ___ . *(2.56)*
4. The spectrum is largest at low frequencies, so the series is ___ (smooth or rough). *(smooth)*
5. The periodogram at $\nu = 0.25$, where $f = 1.36$, exceeds $3 \times 1.36$ with probability about $e^{-3} = $ ___ , whatever $n$ is. *(0.050)*

## 6. Quick checks

1. What is $\int_{-1/2}^{1/2}f(\nu)\,d\nu$? *(The variance $\gamma(0)$.)*
2. What is the spectrum of white noise with variance $\sigma^2$? *(Flat: $f = \sigma^2$.)*
3. Why is the periodogram not consistent? *(Each ordinate is roughly $f \cdot \chi^2_2/2$, with standard deviation $f$, whatever $n$; more data only adds frequencies.)*
4. What does a filter do to the spectrum? *(Multiplies it by the gain $\lvert A(\nu)\rvert^2$.)*
5. What does a taper buy? *(Much lower leakage from strong peaks into other frequencies, at the cost of a wider main lobe and some variance.)*

## 7. Theory

### Herglotz and Wiener–Khinchin

$\gamma$ is non-negative definite: $\sum_{j,k}a_j\bar a_k\gamma(j - k) = \operatorname{Var}(\sum_ja_jx_j) \ge 0$. **Herglotz's theorem** says a function $\gamma$ on the integers is
non-negative definite iff $\gamma(h) = \int_{(-1/2, 1/2]}e^{2\pi i\nu h}\,dF(\nu)$ for a unique bounded non-decreasing $F$, the **spectral distribution**. When
$\sum\lvert\gamma\rvert < \infty$, $F$ has the density $f$ of §3 (Wiener–Khinchin). Proof sketch: $f_n(\nu) = \frac1n\sum_{j,k \le n}\gamma(j - k)e^{-2\pi i\nu(j - k)} \ge 0$ by
non-negative definiteness; it equals $\sum_{\lvert h\rvert < n}(1 - \lvert h\rvert/n)\gamma(h)e^{-2\pi i\nu h}$; the measures $f_n\,d\nu$ have mass $\gamma(0)$, so a subsequence
converges weakly (Helly), and the limit reproduces $\gamma$. A sinusoid with random phase gives point masses at $\pm\nu_0$: this is the **line** part of a spectrum.

The **spectral representation** goes further: $x_t - \mu = \int e^{2\pi i\nu t}\,dZ(\nu)$ for a process $Z$ with orthogonal increments and $E\lvert dZ(\nu)\rvert^2 = dF(\nu)$. The
series really is a sum of uncorrelated sinusoids, one for each frequency.

### Filters

If $y_t = \sum_ja_jx_{t-j}$ with $\sum\lvert a_j\rvert < \infty$, then $\gamma_y(h) = \sum_{j,k}a_ja_k\gamma_x(h - j + k)$, and substituting the inversion formula for $\gamma_x$,

$$\gamma_y(h) = \int e^{2\pi i\nu h}\lvert A(\nu)\rvert^2f_x(\nu)\,d\nu, \qquad\text{so}\qquad f_y = \lvert A\rvert^2f_x.$$

An ARMA process is white noise filtered by $\theta(B)/\phi(B)$, which gives §4(a)'s formula; causality is the statement that $\phi(z)$ has no zeros on or inside
the unit circle, so $1/\phi(e^{-2\pi i\nu})$ is bounded and has a one-sided expansion. The difference filter $1 - B$ has gain $4\sin^2\pi\nu$, which is 0 at $\nu = 0$: it
removes trends and boosts high frequencies. The 12-term moving average has gain exactly 0 at $\nu = k/12$, $k = 1, \dots, 6$: it removes a monthly seasonal pattern
of any shape.

### The periodogram's distribution

The periodogram is the Fourier transform of the sample autocovariance: $I(\nu_j) = \sum_{\lvert h\rvert < n}\hat\gamma(h)e^{-2\pi i\nu_jh}$ for $j \ne 0$. Its mean is
$\sum_{\lvert h\rvert < n}(1 - \lvert h\rvert/n)\gamma(h)e^{-2\pi i\nu h} \to f(\nu)$, a convolution of $f$ with the **Fejér kernel**, which causes leakage at finite $n$.

**Theorem.** If $x_t = \sum_j\psi_j\varepsilon_{t-j}$ with i.i.d. $\varepsilon_t$ of finite variance and $\sum\lvert\psi_j\rvert\lvert j\rvert^{1/2} < \infty$, and $f > 0$, then for fixed
$0 < \nu_1 < \dots < \nu_m < \frac12$ and Fourier frequencies $\nu_{j(n)} \to \nu_k$,

$$\big(2I(\nu_{j(n)})/f(\nu_k)\big)_{k \le m} \xrightarrow{d} \text{i.i.d. } \chi^2_2.$$

For Gaussian white noise this is exact: the real and imaginary parts of $d(\nu_j)$ are independent $N(0, \sigma^2/2)$, since the vectors $\cos(2\pi\nu_jt)$ and
$\sin(2\pi\nu_jt)$ are orthogonal with squared norm $n/2$. For a linear process, $d_x(\nu) \approx \psi(e^{-2\pi i\nu})d_\varepsilon(\nu)$ up to $O_p(n^{-1/2})$, which carries the result
over. At $\nu = 0$ and $\frac12$ the limit is $\chi^2_1$.

**Fisher's test** for a hidden periodicity uses $g = \max_jI(\nu_j)/\sum_jI(\nu_j)$, whose exact null distribution for Gaussian white noise Fisher derived in 1929; the
naive alternative, comparing the largest of $N$ exponential ordinates with an exponential quantile, ignores the maximum over $N$ frequencies.

### Smoothing and the bias–variance trade-off

The Daniell estimate $\hat f(\nu_j) = \frac1{2m + 1}\sum_{\lvert k\rvert \le m}I(\nu_{j+k})$ averages $2m + 1$ nearly independent $f\chi^2_2/2$ variables, so approximately

$$\frac{2(2m + 1)\hat f(\nu)}{f(\nu)} \sim \chi^2_{2(2m + 1)}, \qquad \operatorname{sd}\hat f/f \approx (2m + 1)^{-1/2}.$$

Its **bandwidth** is $B = (2m + 1)/n$. Over that band $f$ changes, giving a bias of about $\frac{B^2}{24}f''(\nu)$ for the flat average, negative at a peak. Taking
$m \to \infty$ with $m/n \to 0$ gives consistency; balancing squared bias $\propto B^4$ against variance $\propto 1/(nB)$ gives the optimal $B \propto n^{-1/5}$, the same
rate as kernel density estimation. General **lag-window** estimators $\hat f(\nu) = \sum_{\lvert h\rvert < M}w(h/M)\hat\gamma(h)e^{-2\pi i\nu h}$ are the same idea seen in the time
domain.

**Welch's method** cuts the series into $K$ segments of length $L$ (often overlapping by half), multiplies each by a taper, and averages their periodograms. Its
resolution is about $1/L$, its variance about $f^2/K_{\text{eff}}$ with $K_{\text{eff}}$ a little below the number of segments because overlapping segments are
correlated. **Multitaper** estimates (Thomson) average periodograms of the whole series under several orthogonal tapers, getting low leakage and low variance at once.

### Tapers and leakage

Multiplying by a taper $h_t$ convolves the spectrum with $\lvert H(\nu)\rvert^2$. For the rectangle, $\lvert H\rvert^2$ is the Fejér kernel, with first sidelobe at $-13.3$ dB
and decay $\propto\nu^{-2}$; the Hann taper has its first sidelobe at $-31.5$ dB and decay $\propto\nu^{-6}$, at the cost of a main lobe twice as wide. The taper must be
normalised, $\sum h_t^2 = n$, to keep the estimate unbiased for a flat spectrum.

### Cross-spectra

For jointly stationary series, $f_{xy}$ is complex. If $y_t = \sum_ja_jx_{t-j} + \eta_t$ with $\eta$ uncorrelated with $x$, then $f_{xy} \propto A(\nu)f_x$ (up to the
conjugation convention) and $\rho^2_{xy} = \lvert A\rvert^2f_x/(\lvert A\rvert^2f_x + f_\eta)$: the share of $y$'s variance at $\nu$ explained by $x$. A pure delay of $d$ steps
gives $A = e^{-2\pi i\nu d}$, a linear phase. Coherence must be estimated from **smoothed** cross-periodograms; the raw one is identically 1.

## 8. Pitfalls

- **Reading single periodogram peaks**: among 500 noise ordinates, the largest is typically 6 to 7 times the mean. Use Fisher's test or a smoothed estimate.
- **Forgetting to detrend**: a trend puts huge power at the lowest frequencies, which leaks everywhere. Remove the mean and any trend first.
- **Over-smoothing**: a wide window flattens and widens peaks; two close peaks merge if they are less than a bandwidth apart.
- **No taper with a strong peak**: rectangular-window leakage can bury everything 50 dB below the peak.
- **Aliasing**: sampling every $\Delta$ folds frequencies above $1/(2\Delta)$ back into $[0, 1/(2\Delta)]$. A daily cycle sampled every 25 hours looks like a 25-day cycle.
- **Raw coherence**: the unsmoothed estimate is always 1.

## 9. Simulation

`sims/spectral.py` reproduces every number above: the hidden cycle, the exponential distribution of $I/f$ for three sample sizes, the AR(2) spectrum and its
variance, the bias and variance of Daniell and Welch estimates and the coverage of the $\chi^2$ interval, the leakage experiment, filter gains, and the coherence
and delay estimates. The tour's first figure shows a periodogram against the true spectrum as you vary the model, the length and the smoothing; the second
shows a filter's gain and what it does to a series and its spectrum.

## 12. Connections

- The spectrum is the Fourier transform of the autocovariance from <Ref to="math/statistics/time-series-basics">time-series basics</Ref>, computed with the
  <Ref to="math/fourier/dft-and-fft">FFT</Ref>.
- ARMA spectra are rational functions of $e^{-2\pi i\nu}$; [ARIMA models](/math/statistics/arima/) are the time-domain view of the same processes.
- Smoothing the periodogram is [kernel density estimation](/math/statistics/density-estimation/) in frequency, with the same $n^{-1/5}$ bandwidth rate.
- Filters and their frequency response are the subject of [LTI systems and filters](/math/fourier/lti-systems-and-filters/), and aliasing that of
  [sampling and aliasing](/math/fourier/sampling-and-aliasing/).

## Further reading

- Shumway and Stoffer, *Time Series Analysis and Its Applications*, ch. 4.
- Brockwell and Davis, *Introduction to Time Series and Forecasting*, ch. 4, for proofs.
- Percival and Walden, *Spectral Analysis for Physical Applications*, for tapers, Welch and multitaper methods in depth.

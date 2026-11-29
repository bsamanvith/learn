# Exercises — M-estimators and robust statistics

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### RB.1 🟢 Breakdown points
Give the breakdown points of the mean, the median, the 10% trimmed mean, the sample standard deviation and the MAD.

### RB.2 🟢 Masking
A sample of 20 has 18 values near 0 and two at 10. Compute the mean and standard deviation, and show that neither 10 lies more
than 3 standard deviations from the mean. Which rule would flag them?

### RB.3 🟢 Huber by hand
For the data 2, 3, 3, 4, 5, 40 with scale 1.48 and $k = 1.345$, carry out two iterations of reweighting from the median.

### RB.4 🟡 The median at the normal
Show that the median's asymptotic variance at $N(\theta, \sigma^2)$ is $\pi\sigma^2/(2n)$, so its efficiency relative to the mean is $2/\pi$.

### RB.5 🟡 Huber's efficiency
Show that Huber's $V(\psi_k, \Phi) = \dfrac{2\Phi(k) - 1 - 2k\varphi(k) + 2k^2\Phi(-k)}{(2\Phi(k) - 1)^2}$ and evaluate it at $k = 1.345$.

### RB.6 🟡 Influence of the trimmed mean
Sketch the influence function of the $\alpha$-trimmed mean at a symmetric $F$. How does it differ from Huber's?

### RB.7 🟡 Weights
Write the IRLS weights $w(r) = \psi(r)/r$ for least squares, least absolute deviations, Huber and the biweight, and sketch them.

### RB.8 🟡 Leverage
Explain, using the influence function $\propto\psi(r)x$, why Huber regression has breakdown point $1/n$. Construct a one-point example.

### RB.9 🟣 Influence function of an M-estimator
Derive $\mathrm{IF}(z; T, F) = \psi(z - \theta)/\mathbb E_F\psi'(X - \theta)$ by differentiating the estimating equation at the contaminated distribution.

### RB.10 🟣 Consistency
Show that if $\psi$ is odd, nondecreasing and not identically 0, and $F$ is symmetric about $\theta$, then any solution of $\sum\psi(x_i - t) = 0$ converges to $\theta$
almost surely.

### RB.11 🔴 Least favourable distribution
Show that the density $f_0(x) \propto e^{-x^2/2}$ for $\lvert x\rvert \le k$ and $\propto e^{k^2/2 - k\lvert x\rvert}$ beyond has score $-f_0'/f_0 = \psi_k$, so the MLE for $f_0$ is Huber's estimator.

### RB.12 🔴 Tukey's paradox
For $F = (1 - \varepsilon)N(0, 1) + \varepsilon N(0, 9)$, compute the asymptotic relative efficiency of the mean absolute deviation to the standard deviation as an
estimator of scale, and find the $\varepsilon$ at which it passes 1.

### RB.13 🔁 Choosing a loss
In [choosing a loss](/math/statistics/choosing-a-loss/), absolute error is the MLE for Laplace noise. Which noise model makes the Huber estimator the MLE,
and why is that the right model to design for?

### RB.14 💻 Robust lines
Generate 30 points on a line, replace 20% by vertical outliers and then by bad leverage points, and compare OLS, Huber IRLS,
least trimmed squares (elemental subsets plus concentration steps) and an MM-type refinement.

---

## Solutions

<details><summary>RB.1</summary>

Mean $1/n$; median about $1/2$; 10% trimmed mean about 0.1; standard deviation $1/n$ (one point to infinity); MAD about $1/2$.
</details>

<details><summary>RB.2</summary>

Say the 18 values are exactly 0: mean 1, sd $= \sqrt{(18 + 2 \times 81)/19} = 3.08$, so 10 is $9/3.08 = 2.9$ sd from the mean. The outliers inflate the sd
and hide. With the median 0 and MAD 0 (or, with a little noise, a tiny MAD), the rule $\lvert x - \mathrm{med}\rvert/\mathrm{MAD} > 3$ flags both.
</details>

<details><summary>RB.3</summary>

Cut-off $1.345 \times 1.48 = 1.99$. Iteration 1 from 3.5: weights 1, except $1.99/36.5 = 0.055$ for 40, giving 3.80. Iteration 2 from 3.80: the
residual of 2 is $-1.80$, still inside; 40 gets $1.99/36.2 = 0.055$; the estimate stays at 3.80 to two decimals.
</details>

<details><summary>RB.4</summary>

For the median, $\psi = \operatorname{sign}$, $\mathbb E\psi^2 = 1$, and $\frac{d}{dt}\mathbb E\operatorname{sign}(X - t) = -2f(t)$, so $V = 1/(4f(\theta)^2) = 2\pi\sigma^2/4 = \pi\sigma^2/2$ per
observation. The mean has $\sigma^2$, so the efficiency is $2/\pi = 0.637$.
</details>

<details><summary>RB.5</summary>

$\mathbb E\psi_k^2 = \int_{-k}^kx^2\varphi + 2k^2\Phi(-k) = (2\Phi(k) - 1) - 2k\varphi(k) + 2k^2\Phi(-k)$ and $\mathbb E\psi_k' = P(\lvert X\rvert \le k) = 2\Phi(k) - 1$. At $k = 1.345$: $V = 1.053$, efficiency 0.95.
</details>

<details><summary>RB.6</summary>

It is linear in the middle and constant beyond the $\alpha$ and $1 - \alpha$ quantiles: the same shape as Huber's $\psi$, with $k$ set by a quantile of $F$
rather than fixed in scale units. (Its IF is $(F^{-1}(\alpha) \vee (z \wedge F^{-1}(1 - \alpha)))/(1 - 2\alpha)$ at $F$ symmetric about 0.)
</details>

<details><summary>RB.7</summary>

Least squares: $w = 1$. LAD: $w = 1/\lvert r\rvert$. Huber: 1 for $\lvert r\rvert \le k$, $k/\lvert r\rvert$ beyond. Biweight: $(1 - r^2/c^2)^2$ inside $c$, 0 beyond. Only the biweight gives
zero weight to far outliers.
</details>

<details><summary>RB.8</summary>

The estimating equation is $\sum\psi(r_i)x_i = 0$; a point with huge $x_j$ contributes $\psi(r_j)x_j$, which can only be balanced if $r_j$ is near 0, so the line
passes near it. Example: 20 points on $y = x$ for $x \in [0, 1]$ plus one at $(1000, 0)$; the Huber fit's slope goes to about 0.
</details>

<details><summary>RB.9</summary>

$0 = \int\psi(x - T(F_\varepsilon))\,dF_\varepsilon = (1 - \varepsilon)\int\psi(x - T_\varepsilon)\,dF + \varepsilon\psi(z - T_\varepsilon)$. Differentiate at $\varepsilon = 0$: $-\int\psi\,dF - \mathrm{IF}\int\psi'(x - \theta)\,dF + \psi(z - \theta) = 0$,
and $\int\psi\,dF = 0$ at $\theta$.
</details>

<details><summary>RB.10</summary>

$g_n(t) = \frac1n\sum\psi(x_i - t)$ is nonincreasing in $t$, and $g_n(t) \to g(t) = \mathbb E\psi(X - t)$ almost surely for each $t$. By symmetry and oddness $g(\theta) = 0$;
monotonicity and $\psi \not\equiv 0$ give $g(\theta - \delta) > 0 > g(\theta + \delta)$ for each $\delta > 0$. Eventually $g_n(\theta - \delta) > 0 > g_n(\theta + \delta)$, so every root lies in $(\theta - \delta, \theta + \delta)$.
</details>

<details><summary>RB.11</summary>

For $\lvert x\rvert \le k$, $-\frac{d}{dx}\log f_0 = x$; beyond, $-\frac{d}{dx}(k^2/2 - k\lvert x\rvert) = k\operatorname{sign}(x)$. The two pieces join continuously at $\pm k$. So the score is $\psi_k$.
</details>

<details><summary>RB.12</summary>

With $s^2 = 1 + 8\varepsilon$, $\mu_4 = 3(1 + 80\varepsilon)$ and $d = \sqrt{2/\pi}(1 + 2\varepsilon)$: $\mathrm{ARE} = \frac{(\mu_4 - s^4)/(4s^4)}{(s^2 - d^2)/d^2}$. It is 0.876 at $\varepsilon = 0$ and passes 1 near
$\varepsilon = 0.002$ (1.016 there), reaching 2.0 at $\varepsilon = 0.05$.
</details>

<details><summary>RB.13</summary>

The density normal in the centre and Laplace-like in the tails (RB.11). It is the least favourable member of the contamination
neighbourhood, so designing for it guards against the worst case in that neighbourhood.
</details>

<details><summary>RB.14</summary>

`sims/m_estimation.py`: with vertical outliers the slopes are OLS 1.34, Huber 1.86, LTS 2.00, MM 1.93 (true 2); with bad leverage points
OLS −0.38, Huber −0.38, LTS 2.00, MM 1.93.
</details>

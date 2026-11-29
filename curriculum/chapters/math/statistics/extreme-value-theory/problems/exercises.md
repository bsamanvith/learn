# Exercises — Extreme value theory

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### EV.1 🟢 Maxima of exponentials
For i.i.d. Exp(1) variables, show that $P(M_n - \log n \le x) \to \exp(-e^{-x})$.

### EV.2 🟢 Return periods
A level has a 2% chance of being exceeded in any year. What is its return period, and the probability that it is exceeded at least once in 50 years?

### EV.3 🟢 Shapes and moments
Which moments of a GEV with $\xi = 0.3$ are finite? Which GEV shapes have a finite upper endpoint, and where is it?

### EV.4 🟡 Maxima of Pareto
For $P(X > x) = x^{-\alpha}$, $x \ge 1$, find $a_n$ with $P(M_n/a_n \le x) \to \exp(-x^{-\alpha})$.

### EV.5 🟡 Maxima of uniforms
Show that $n(M_n - 1)$ for i.i.d. $U(0, 1)$ converges to the reversed Weibull $G(x) = e^x$, $x < 0$. Which $\xi$ is this?

### EV.6 🟡 Max-stability of the Gumbel
Show that $G(x) = \exp(-e^{-x})$ satisfies $G^n(x + \log n) = G(x)$, and find the analogous relation for the Fréchet.

### EV.7 🟡 Threshold stability of the GPD
If $Y$ is GPD($\xi, \sigma$), show that $Y - v$ given $Y > v$ is GPD($\xi, \sigma + \xi v$), and deduce that the mean excess is linear in the threshold.

### EV.8 🟡 Return level by hand
Annual maximum wind speeds are GEV with $\mu = 30$, $\sigma = 4$ m/s, $\xi = -0.1$. Compute the 50- and 1,000-year return levels and the upper endpoint.

### EV.9 🔁 Normal maxima
Using Mills' ratio $1 - \Phi(x) \sim \varphi(x)/x$, show that $\sqrt{2\log n}$ is the right first-order scale for normal maxima, and explain why convergence is slow.

### EV.10 🟡 Hill is the Pareto MLE
Show that for exact Pareto data above a known threshold $u$, the MLE of $\xi = 1/\alpha$ is $\frac1k\sum\log(X_i/u)$, and that its variance is $\xi^2/k$.

### EV.11 🔴 POT to GEV
Suppose exceedances of $u$ occur as a Poisson process with rate $\lambda$ per year and excesses are GPD($\xi, \sigma$). Show that the annual maximum above $u$ has a GEV distribution and find its parameters.

### EV.12 🟣 Convergence of types
Show that if $F_n(a_nx + b_n) \to G(x)$ and $F_n(\alpha_nx + \beta_n) \to G^*(x)$ with both limits non-degenerate, then $\alpha_n/a_n \to A > 0$, $(\beta_n - b_n)/a_n \to B$ and $G^*(x) = G(Ax + B)$. (You may assume continuity of $G$.)

### EV.13 💻 Threshold choice
Simulate 10,000 values from a Student $t$ with 3 degrees of freedom. Plot the mean excess function and the GPD shape estimate against the threshold, and the Hill plot. Where do they agree on $\xi = 1/3$?

---

## Solutions

**EV.1** $P(M_n \le x + \log n) = (1 - e^{-x}/n)^n \to \exp(-e^{-x})$.

**EV.2** $T = 50$ years. $1 - 0.98^{50} = 0.64$.

**EV.3** Moments of order $< 1/0.3 = 3.33$: mean, variance and third moment, not the fourth. $\xi < 0$ has the endpoint $\mu - \sigma/\xi$.

**EV.4** $a_n = n^{1/\alpha}$: $P(M_n \le n^{1/\alpha}x) = (1 - x^{-\alpha}/n)^n \to \exp(-x^{-\alpha})$.

**EV.5** $P(n(M_n - 1) \le x) = (1 + x/n)^n \to e^x$ for $x < 0$. In GEV form, $\exp(-(1 + \xi y)^{-1/\xi})$ with $\xi = -1$ is $\exp(-(1 - y))$, i.e. $e^{x}$ with $x = y - 1$: $\xi = -1$.

**EV.6** $G^n(x + \log n) = \exp(-ne^{-x - \log n}) = \exp(-e^{-x})$. Fréchet: $G(x) = \exp(-x^{-\alpha})$ gives $G^n(n^{1/\alpha}x) = \exp(-nn^{-1}x^{-\alpha}) = G(x)$.

**EV.7** $P(Y > v + y \mid Y > v) = \frac{(1 + \xi(v + y)/\sigma)^{-1/\xi}}{(1 + \xi v/\sigma)^{-1/\xi}} = \big(1 + \frac{\xi y}{\sigma + \xi v}\big)^{-1/\xi}$. Mean of GPD($\xi, s$) is $s/(1 - \xi)$ for $\xi < 1$, so $e(v) = (\sigma + \xi v)/(1 - \xi)$, linear in $v$.

**EV.8** $y_{50} = -\log0.98 = 0.0202$, $y_{50}^{0.1} = 0.677$, $z_{50} = 30 + \frac4{-0.1}(0.677 - 1) = 30 + 12.9 = 42.9$ m/s. $y_{1000} = 0.0010005$, $y^{0.1} = 0.501$, $z_{1000} = 30 + 40 \times 0.499 = 50.0$ m/s. Endpoint $\mu - \sigma/\xi = 70$ m/s.

**EV.9** Solve $n(1 - \Phi(b_n)) = 1$: $\log n \approx b_n^2/2 + \log(b_n\sqrt{2\pi})$, so $b_n \approx \sqrt{2\log n}$, and $a_n = 1/b_n$ because $(1 - \Phi(b_n + x/b_n))/(1 - \Phi(b_n)) \to e^{-x}$. The corrections are of relative order $\log\log n/\log n$, which vanishes extremely slowly: the Gumbel approximation errs by about 0.04 even at $n = 10^4$.

**EV.10** Log-likelihood of $Z_i = \log(X_i/u) \sim$ Exp(rate $\alpha$): $k\log\alpha - \alpha\sum Z_i$, maximised at $1/\hat\alpha = \bar Z$. $\operatorname{Var}\bar Z = \xi^2/k$. With $u = X_{(k+1)}$ this is Hill's estimator.

**EV.11** $P(M \le u + y) = P(\text{no excess above } y) = \exp(-\lambda(1 + \xi y/\sigma)^{-1/\xi})$. Writing this as $\exp(-(1 + \xi(u + y - \mu)/\psi)^{-1/\xi})$ gives $\psi = \sigma\lambda^\xi$ and $\mu = u - \frac\sigma\xi(1 - \lambda^\xi)$.

**EV.12** This is Khintchine's convergence-of-types lemma. Pick continuity points $x_1 < x_2$ with $0 < G^*(x_1) < G^*(x_2) < 1$; then $(\alpha_nx_i + \beta_n - b_n)/a_n$ must converge (otherwise $F_n$ at those points would go to 0 or 1 along a subsequence, contradicting non-degeneracy), which forces the affine maps $x \mapsto ((\alpha_n/a_n)x + (\beta_n - b_n)/a_n)$ to converge, with a positive slope since $G^*$ is non-degenerate. Passing to the limit gives $G^*(x) = G(Ax + B)$.

**EV.13** The $t_3$ tail is $\propto x^{-3}$, so $\xi = 1/3$. Averaging 20 samples of 10,000: the GPD shape rises from 0.28 at threshold 2 to 0.30 at 3 and 0.33 at 5 (standard deviations 0.03 to 0.09), so it settles near 1/3 only above about 4. Hill's estimate is 0.35 at $k = 50$ and 100, then drifts up to 0.38 at $k = 500$ and 0.41 at $k = 1{,}000$: the flat stretch is at small $k$, and it sits slightly above 1/3 because the $t_3$ tail is Pareto only asymptotically.

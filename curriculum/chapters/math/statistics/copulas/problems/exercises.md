# Exercises — Copulas and dependence

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CO.1 🟢 Three copulas
Write the copulas of: (a) independent $X, Y$; (b) $Y = X^3$; (c) $Y = -X$. Check that each has uniform marginals.

### CO.2 🟢 Invariance
$(X, Y)$ has Spearman's $\rho_S = 0.6$. What is $\rho_S$ for $(\log X, Y)$ if $X > 0$? For $(-X, Y)$?

### CO.3 🟢 Reading a copula
For a copula $C$, express $P(U > u, V > v)$ in terms of $C$. Use it to show that the survival copula $\hat C(u, v) = u + v - 1 + C(1 - u, 1 - v)$ is a copula.

### CO.4 🟡 Fréchet–Hoeffding
Prove $\max(u + v - 1, 0) \le C(u, v) \le \min(u, v)$.

### CO.5 🟡 Attainable correlations
Show that for $X \sim$ LN(0, 1) and $Y \sim$ LN(0, $\sigma^2$), the maximal correlation is $(e^\sigma - 1)/\sqrt{(e - 1)(e^{\sigma^2} - 1)}$, and evaluate it for $\sigma = 3$.

### CO.6 🟡 Clayton by hand
For Clayton with $\theta = 3$: compute $C(0.1, 0.1)$, compare with independence, and find τ and $\lambda_L$.

### CO.7 🟡 Archimedean τ
Use $\tau = 1 + 4\int_0^1\varphi(t)/\varphi'(t)\,dt$ to derive $\tau = \theta/(\theta + 2)$ for Clayton and $\tau = 1 - 1/\theta$ for Gumbel.

### CO.8 🟡 Sampling a copula
Describe the conditional-inverse method for sampling from a bivariate copula, and derive the Clayton formula $v = ((w^{-\theta/(1+\theta)} - 1)u^{-\theta} + 1)^{-1/\theta}$.

### CO.9 🔁 Gaussian copula has no tail dependence
Using $Z_2 \mid Z_1 = z \sim N(\rho z, 1 - \rho^2)$, show that $P(Z_2 \le z \mid Z_1 = z) \to 0$ as $z \to -\infty$ when $\rho < 1$, and deduce $\lambda_L = 0$.

### CO.10 🟡 Robust correlation
Explain why $\hat\rho = \sin(\pi\hat\tau/2)$ is a robust estimator of the correlation parameter of an elliptical distribution. What does it estimate for non-elliptical data?

### CO.11 🔴 Kendall's τ of the Gaussian copula
Prove $\tau = \frac2\pi\arcsin\rho$ using $\tau = 2P((X_1 - X_2)(Y_1 - Y_2) > 0) - 1$ and the orthant probability $P(A > 0, B > 0) = \frac14 + \frac1{2\pi}\arcsin r$ for a standard bivariate normal with correlation $r$.

### CO.12 🟣 Sklar for continuous marginals
Prove that if $F$ is continuous then $F(X)$ is uniform, and complete the proof of Sklar's theorem for continuous marginals.

### CO.13 💻 Which copula?
Download two daily stock-index return series (or simulate from a $t_4$ copula with $\rho = 0.6$). Compute pseudo-observations, fit Gaussian, $t$, Clayton and Gumbel copulas by pseudo-likelihood, compare AIC, and plot the empirical $P(V < q \mid U < q)$ against each fit.

---

## Solutions

**CO.1** (a) $uv$. (b) $Y$ is an increasing function of $X$, so $\min(u, v)$. (c) Decreasing, so $\max(u + v - 1, 0)$. In each case $C(u, 1) = u$ and $C(1, v) = v$.

**CO.2** 0.6 (log is increasing); $-0.6$ (reversing one variable flips the sign of every rank correlation).

**CO.3** $P(U > u, V > v) = 1 - u - v + C(u, v)$. $\hat C$ is the CDF of $(1 - U, 1 - V)$: $P(1 - U \le u, 1 - V \le v) = P(U \ge 1 - u, V \ge 1 - v) = 1 - (1 - u) - (1 - v) + C(1 - u, 1 - v)$, which is a copula because $1 - U$ and $1 - V$ are uniform.

**CO.4** $C(u, v) = P(U \le u, V \le v) \le P(U \le u) = u$, likewise $\le v$. $P(U \le u, V \le v) \ge 1 - P(U > u) - P(V > v) = u + v - 1$, and $C \ge 0$.

**CO.5** The maximum is attained by comonotonicity, $Y = X^\sigma$ in law ($\log Y = \sigma\log X$). $E[XY] = Ee^{(1 + \sigma)Z} = e^{(1 + \sigma)^2/2}$, $EX = e^{1/2}$, $EY = e^{\sigma^2/2}$, so $\operatorname{Cov} = e^{(1 + \sigma^2)/2}(e^\sigma - 1)$, and $\operatorname{Var}X = e(e - 1)$, $\operatorname{Var}Y = e^{\sigma^2}(e^{\sigma^2} - 1)$; dividing gives the formula. For $\sigma = 3$: $19.09/\sqrt{1.718 \times 8102} = 0.162$.

**CO.6** $C = (2 \times 0.1^{-3} - 1)^{-1/3} = 1999^{-1/3} = 0.0794$, against 0.01 under independence. $\tau = 3/5 = 0.6$; $\lambda_L = 2^{-1/3} = 0.794$ (and indeed $C(0.1, 0.1)/0.1 = 0.794$ already).

**CO.7** Clayton: $\varphi = (t^{-\theta} - 1)/\theta$, $\varphi' = -t^{-\theta - 1}$, so $\varphi/\varphi' = (t^{\theta + 1} - t)/\theta$, integral $\frac1\theta(\frac1{\theta + 2} - \frac12) = -\frac1{2(\theta + 2)}$, and $\tau = 1 - \frac2{\theta + 2} = \frac\theta{\theta + 2}$. Gumbel: $\varphi = (-\log t)^\theta$, $\varphi/\varphi' = t\log t/\theta$, $\int_0^1t\log t\,dt = -\frac14$, so $\tau = 1 - \frac1\theta$.

**CO.8** Draw $U$ uniform, then $V$ from the conditional CDF $C_{2|1}(v \mid u) = \partial C/\partial u$ by inverting at an independent uniform $W$. Clayton: $\partial_uC = u^{-\theta - 1}(u^{-\theta} + v^{-\theta} - 1)^{-1/\theta - 1}$; setting it to $w$ and solving: $u^{-\theta} + v^{-\theta} - 1 = (wu^{\theta + 1})^{-\theta/(1 + \theta)}$, i.e. $v^{-\theta} = (w^{-\theta/(1 + \theta)} - 1)u^{-\theta} + 1$.

**CO.9** $P(Z_2 \le z \mid Z_1 = s) = \Phi\big((z - \rho s)/\sqrt{1 - \rho^2}\big)$. Given $Z_1 \le z$ with $z \to -\infty$, Mills' ratio shows the overshoot $z - Z_1$ is of order $1/\lvert z\rvert$, so $s = z + O_p(1/\lvert z\rvert)$ and the argument is $z\sqrt{(1 - \rho)/(1 + \rho)} + O_p(1/\lvert z\rvert) \to -\infty$ when $\rho < 1$. Averaging over $s$, $P(Z_2 \le z \mid Z_1 \le z) \to 0$, and with $q = \Phi(z)$ this is $C(q, q)/q \to 0$: $\lambda_L = 0$.

**CO.10** $\tau$ depends only on ranks, so outliers and heavy tails barely move it, and for every elliptical distribution $\tau = \frac2\pi\arcsin\rho$ with $\rho$ the shape-matrix correlation. For non-elliptical data it estimates the $\rho$ of the Gaussian copula with the same τ, a rank-based summary rather than a model parameter.

**CO.11** $(X_1 - X_2, Y_1 - Y_2)$ is bivariate normal with correlation $\rho$, so $P(\text{concordant}) = 2P(A > 0, B > 0) = \frac12 + \frac1\pi\arcsin\rho$ and $\tau = 2P - 1 = \frac2\pi\arcsin\rho$.

**CO.12** For continuous $F$ and $u \in (0, 1)$, the set $\{x : F(x) \le u\}$ is $(-\infty, x_u]$ with $F(x_u) = u$, so $P(F(X) \le u) = F(x_u) = u$. Then $C$, the CDF of $(F(X), G(Y))$, has uniform marginals and $H(x, y) = P(F(X) \le F(x), G(Y) \le G(y)) = C(F(x), G(y))$, because $\{X \le x\}$ and $\{F(X) \le F(x)\}$ differ by a null set. Uniqueness follows because $F$ and $G$ take every value in $(0, 1)$.

**CO.13** With simulated $t_4$ data, AIC selects the $t$ copula (in 200 of 200 runs in the chapter's simulation, median $\hat\nu = 3.9$); Gumbel and Clayton each fit only one tail, and the Gaussian fits the middle but its conditional crash curve falls to 0 while the empirical one levels off near 0.4. Real index returns usually behave similarly, with a $t$ copula with $\nu$ between 3 and 8.

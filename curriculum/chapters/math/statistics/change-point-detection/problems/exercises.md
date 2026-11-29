# Exercises — Change-point detection

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CP.1 🟢 Running CUSUM
With $k = 0.5$ and $h = 2$, run CUSUM on $0.3, 0.9, -0.4, 1.2, 1.0, 0.8$. When does it alarm, and where does it estimate the change?

### CP.2 🟢 Control-chart run length
A Shewhart chart alarms when $x_t > c$ for $N(\mu, 1)$ data. Show that its run length is geometric, and find $\text{ARL}_0$ for $c = 3$ and $\text{ARL}_1$ for a shift of 1.

### CP.3 🟢 Choosing k
You want to catch a drop of 2 standard deviations in a normal mean. Write the CUSUM, with its $k$.

### CP.4 🟡 CUSUM for a variance change
Derive the CUSUM increment for detecting a change from $N(0, 1)$ to $N(0, \sigma^2)$, $\sigma > 1$.

### CP.5 🟡 CUSUM for counts
Counts are Poisson with rate $\lambda_0$, and you want to detect a rise to $\lambda_1$. Derive the CUSUM, and give $k$ for $\lambda_0 = 4$, $\lambda_1 = 6$.

### CP.6 🟡 The max form
Show that $S_t = \max(0, S_{t-1} + \ell_t)$ with $S_0 = 0$ equals $\max_{1 \le j \le t+1}\sum_{i=j}^t\ell_i$ (the empty sum is 0).

### CP.7 🟡 Segment cost
For a change in mean with known unit variance, show that twice the negative maximised log-likelihood of a segment is $\sum(x_t - \bar x)^2$ plus a constant, and that the gain from splitting a segment of length $n$ at $m$ is $\frac{m(n - m)}{n}(\bar x_{1:m} - \bar x_{m+1:n})^2$.

### CP.8 🟡 Detecting a single change
For one change in mean at an unknown point in $n$ unit-variance normal observations, why does $\max_m$ of the CP.7 gain not have a $\chi^2_1$ null distribution? Roughly how does its typical size grow with $n$?

### CP.9 🔁 Penalty as a test
Show that adding a change point is worthwhile exactly when a likelihood-ratio statistic exceeds $\beta$. With $\beta = 2\log n$ and $n = 500$, what is the implied pointwise significance level if the statistic were $\chi^2_1$?

### CP.10 🔴 Siegmund's approximation
Use the approximation to find the $\text{ARL}_0$ of CUSUM with $k = 0.5$, $h = 5$, and its $\text{ARL}_1$ for $\delta = 1$.

### CP.11 🟣 PELT's pruning
Prove that if $C(A) + C(B) \le C(A \cup B)$ for adjacent segments and $F(s) + C(x_{s+1:t}) \ge F(t)$, then $s$ is never the optimal last change point before any $T > t$.

### CP.12 🟣 Lorden's lower bound, heuristically
Explain why any rule with $\text{ARL}_0 = \gamma$ needs a delay of about $\log\gamma/\operatorname{KL}(f_1\Vert f_0)$, using Wald's identity and the SPRT boundary.

### CP.13 💻 BOCPD
Implement BOCPD for a Gaussian mean with known variance and hazard 1/100, and run it on 150 points of $N(0, 1)$ followed by 150 of $N(\delta, 1)$. Plot the run-length posterior for $\delta = 0.5, 1, 2$ and record how long the MAP run length takes to reset.

---

## Solutions

**CP.1** $S$: 0, 0.4, 0, 0.7, 1.2, 1.5: no alarm with $h = 2$ (one more value above 1 would do it). The last zero is at $t = 3$, so the estimated change is just after $t = 3$.

**CP.2** Each step alarms independently with probability $p = P(x > c)$, so $T \sim$ Geometric($p$), $ET = 1/p$. $\text{ARL}_0 = 1/0.00135 = 741$; $\text{ARL}_1 = 1/P(Z > 2) = 1/0.0228 = 43.9$.

**CP.3** For a drop, use $-x$: $S_t = \max(0, S_{t-1} - x_t - 1)$, i.e. $k = 1$ on the negated data.

**CP.4** $\log\frac{f_1}{f_0} = -\log\sigma - \frac{x^2}{2\sigma^2} + \frac{x^2}{2} = \frac{x^2}2(1 - \sigma^{-2}) - \log\sigma$. Rescaled: $S_t = \max(0, S_{t-1} + x_t^2 - k)$ with $k = \frac{2\log\sigma}{1 - \sigma^{-2}}$.

**CP.5** $\ell = x\log(\lambda_1/\lambda_0) - (\lambda_1 - \lambda_0)$; rescaled $S_t = \max(0, S_{t-1} + x_t - k)$ with $k = \frac{\lambda_1 - \lambda_0}{\log(\lambda_1/\lambda_0)} = \frac2{\log1.5} = 4.93$.

**CP.6** Induction: if $S_{t-1} = \max_{j \le t}\sum_{i=j}^{t-1}\ell_i$, then $S_{t-1} + \ell_t = \max_{j \le t}\sum_{i=j}^t\ell_i$, and taking the max with 0 adds $j = t + 1$.

**CP.7** $-2\log L = \sum(x_t - \mu)^2 + n\log2\pi$, maximised at $\mu = \bar x$. The split gain is the between-groups sum of squares: $m(\bar x_1 - \bar x)^2 + (n - m)(\bar x_2 - \bar x)^2 = \frac{m(n - m)}n(\bar x_1 - \bar x_2)^2$.

**CP.8** For each fixed $m$ the gain is $\chi^2_1$, but the maximum over $n - 1$ correlated values is larger; the standardised process converges to a Brownian bridge statistic, and the maximum grows like $2\log\log n$ (Darling–Erdős), so fixed $\chi^2_1$ critical values give far too many false changes.

**CP.9** The cost drops by the gain $G$; the penalty is $\beta$; so add the change iff $G > \beta$, and $G$ is $-2\log$ of the likelihood ratio. $2\log500 = 12.4$; $P(\chi^2_1 > 12.4) = 0.0004$, which is about right to control the maximum over hundreds of positions.

**CP.10** $b = 6.166$. $\text{ARL}_0$: $m = -0.5$, $(e^{6.166} - 6.166 - 1)/0.5 \approx 938$. $\text{ARL}_1$: $m = 0.5$, $(e^{-6.166} + 6.166 - 1)/0.5 = 10.3$.

**CP.11** For any $T > t$: $F(s) + C(x_{s+1:T}) + \beta \ge F(s) + C(x_{s+1:t}) + C(x_{t+1:T}) + \beta \ge F(t) + C(x_{t+1:T}) + \beta$. So choosing $t$ as the last change before $T$ is at least as good as $s$, and $s$ can be dropped (ties don't matter for the minimum value).

**CP.12** To alarm with false-alarm rate about $1/\gamma$, the accumulated log-likelihood ratio since the change must reach about $\log\gamma$ (otherwise, by the martingale argument behind Ville's inequality, $H_0$ would trigger it too often). After the change each observation adds $\operatorname{KL}(f_1\Vert f_0)$ on average, so by Wald's identity the expected time to accumulate $\log\gamma$ is $\log\gamma/\operatorname{KL}$.

**CP.13** With prior $N(0, 2^2)$ on each segment's mean: in 100 runs each, the median number of points before the MAP run length resets was 3 for $\delta = 2$ (quartiles 2–4), 9.5 for $\delta = 1$ (6–16) and 43 for $\delta = 0.5$ (20–70); for small shifts the posterior can split its mass between the old and the new run for a long time.

# Exercises — Conformal prediction

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### CP.1 🟢 A threshold
Calibration scores 0.4, 2.1, 0.9, 1.5, 0.2, 3.0, 1.1, 0.7, 1.8, 0.5, 1.2. Find $\hat q$ for $\alpha = 0.25$ and $\alpha = 0.1$.

### CP.2 🟢 The smallest useful calibration set
For which $n$ is the $1 - \alpha$ split-conformal set finite? Evaluate for $\alpha = 0.1, 0.05, 0.01$.

### CP.3 🟢 From threshold to interval
With $\hat f(x) = 3 + 2x$ and scores $\lvert y - \hat f(x)\rvert/(0.5 + x)$ calibrated to $\hat q = 1.6$, write the interval at $x = 0$ and $x = 2$.

### CP.4 🟡 The coverage theorem
Prove $P(Y_{n + 1} \in \hat C(X_{n + 1})) \ge 1 - \alpha$ for split conformal, assuming exchangeable data and allowing ties.

### CP.5 🟡 The upper bound
Show that with almost surely distinct scores, coverage is exactly $\lceil (n + 1)(1 - \alpha)\rceil/(n + 1)$, hence at most $1 - \alpha + 1/(n + 1)$.

### CP.6 🟡 Conditional on calibration
Show that for continuous scores, coverage given the calibration data is $F(S_{(k)})$ and that this is $\mathrm{Beta}(k, n + 1 - k)$. How large must $n$ be for its sd to be below 0.01 at $\alpha = 0.1$?

### CP.7 🔁 Permutation p-value
Show that $y \in \hat C(x)$ iff the conformal p-value $p(y) = (1 + \#\{i : S_i \ge s(x, y)\})/(n + 1)$ exceeds $\alpha$ (no ties). Compare with the p-value of a permutation test.

### CP.8 🟡 Group-conditional coverage
A hospital calibrates separately for patients under and over 65, with 300 and 60 calibration patients. What coverage is guaranteed within each group, and how variable is it?

### CP.9 🟡 Weighted conformal
Calibration $x$ is uniform on $[0, 1]$; test $x$ has density $4x^3$. Write the weights, and explain why a test point at $x = 0.95$ gets a larger threshold than one at $x = 0.2$.

### CP.10 🟡 Adaptive conformal inference
Show that if $\alpha_t$ starts in $[0, 1]$ then $\alpha_t \in [-\gamma, 1 + \gamma]$ for all $t$ (sets are empty when $\alpha_t > 1$ and everything when $\alpha_t < 0$). Sum the update to deduce $\lvert\frac1T\sum\mathrm{err}_t - \alpha\rvert \le (1 + 2\gamma)/(\gamma T)$.

### CP.11 🔴 Why conditional coverage is impossible
Sketch why, if $\hat C$ has conditional coverage $1 - \alpha$ at a non-atom $x_0$ for every distribution, then its expected length at $x_0$ is infinite. (Hint: alter the distribution on a tiny ball around $x_0$ that no sample point is likely to hit.)

### CP.12 🔴 Jackknife+ coverage
Explain why the plain jackknife interval $\hat f(x) \pm$ quantile of $\lvert Y_i - \hat f_{-i}(X_i)\rvert$ can undercover for an unstable algorithm, and why centring each residual at its own $\hat f_{-i}(x)$ (the jackknife+) fixes it.

### CP.13 🟡 Classification sets
Probabilities at an input are $(0.55, 0.25, 0.12, 0.08)$. With LAC threshold $1 - \hat q = 0.2$, what is the set? With APS threshold $\hat q = 0.85$ (ignore randomisation), what is the set?

### CP.14 💻 Simulate
Run `sims/conformal_prediction.py`. Reduce the calibration set to 20 points and look at the spread of realised coverage; change the covariate shift to $\mathrm{Beta}(1, 4)$ and see whether plain conformal over- or undercovers.

---

## Solutions

<details><summary>CP.1</summary>

Sorted: 0.2, 0.4, 0.5, 0.7, 0.9, 1.1, 1.2, 1.5, 1.8, 2.1, 3.0 ($n = 11$). $\alpha = 0.25$: $k = \lceil 12 \times 0.75\rceil = 9$, $\hat q = 1.8$. $\alpha = 0.1$: $k = \lceil 10.8\rceil = 11$, $\hat q = 3.0$.
</details>

<details><summary>CP.2</summary>

Need $\lceil (n + 1)(1 - \alpha)\rceil \le n$, i.e. $(n + 1)(1 - \alpha) \le n$, i.e. $n \ge 1/\alpha - 1$: $n \ge 9$, $19$, $99$.
</details>

<details><summary>CP.3</summary>

$\lvert y - \hat f(x)\rvert \le 1.6(0.5 + x)$: at $x = 0$, $3 \pm 0.8 = [2.2, 3.8]$; at $x = 2$, $7 \pm 4 = [3, 11]$.
</details>

<details><summary>CP.4</summary>

Let $k = \lceil (n + 1)(1 - \alpha)\rceil$ (if $k > n$ the set is everything). $Y_{n + 1} \notin \hat C$ means $S_{n + 1} > S_{(k)}$, which requires $S_{n + 1}$ to be strictly greater than at least $k$ of the others, so it is one of the $n + 1 - k$ largest values with a strict margin. By exchangeability, each of the $n + 1$ scores has the same chance of being in that strict top group, which holds at most $n + 1 - k$ of them, so the probability is at most $(n + 1 - k)/(n + 1) \le \alpha$.
</details>

<details><summary>CP.5</summary>

Without ties, the rank $R$ of $S_{n + 1}$ is uniform on $\{1, \dots, n + 1\}$ and coverage is $P(R \le k) = k/(n + 1)$. Since $k < (n + 1)(1 - \alpha) + 1$, this is below $1 - \alpha + 1/(n + 1)$.
</details>

<details><summary>CP.6</summary>

Given the calibration data, $P(S_{n + 1} \le S_{(k)}) = F(S_{(k)})$. The $F(S_i)$ are iid uniform, so $F(S_{(k)}) = U_{(k)} \sim \mathrm{Beta}(k, n + 1 - k)$. The variance is about $(1 - \alpha)\alpha/(n + 2)$, so sd $< 0.01$ needs $n \gtrsim 0.09/10^{-4} = 900$.
</details>

<details><summary>CP.7</summary>

$y \in \hat C$ iff $s(x, y) \le S_{(k)}$ iff at least $n + 1 - k$ calibration scores are $\ge s(x, y)$ iff $p(y) \ge (n + 2 - k)/(n + 1) > \alpha$, using the definition of $k$. It is the permutation p-value for the statistic $s$, ranking the test point's score among all $n + 1$.
</details>

<details><summary>CP.8</summary>

$1 - \alpha$ within each group, since exchangeability holds within groups. Realised coverage has sd about $\sqrt{0.09/300} = 0.017$ for the larger group and $\sqrt{0.09/60} = 0.039$ for the smaller (at $\alpha = 0.1$), and the smaller group needs $n \ge 9$ even to be finite.
</details>

<details><summary>CP.9</summary>

$w(x) = 4x^3$, $p_i(x) = w(X_i)/(\sum_jw(X_j) + w(x))$. Calibration points with large $x_i$ (large noise, large scores) get almost all the weight, so the weighted quantile is a quantile of large scores; and a test point with large $w(x)$ puts more mass at $+\infty$, raising the quantile further. At $x = 0.2$, $w = 0.032$, so the test point's own mass is negligible.
</details>

<details><summary>CP.10</summary>

If $\alpha_t > 1$ the set is empty, $\mathrm{err}_t = 1$ and $\alpha_t$ decreases; if $\alpha_t < 0$ the set is everything, $\mathrm{err}_t = 0$ and it increases. Each step moves it by at most $\gamma$, so it never leaves $[-\gamma, 1 + \gamma]$. Summing, $\alpha_{T + 1} - \alpha_1 = \gamma\sum_t(\alpha - \mathrm{err}_t)$, so $\lvert\frac1T\sum_t(\mathrm{err}_t - \alpha)\rvert = \lvert\alpha_{T + 1} - \alpha_1\rvert/(\gamma T) \le (1 + 2\gamma)/(\gamma T)$.
</details>

<details><summary>CP.11</summary>

Take any distribution $P$ and a ball $B$ of tiny probability $\varepsilon$ around $x_0$. Replace $Y \mid X \in B$ by a distribution with mass far away, say at $\pm M$. The two distributions are within $\varepsilon$ in total variation, so the sample (of size $n$) looks the same with probability at least $1 - n\varepsilon$, and $\hat C(x_0)$ is about the same; but conditional coverage under the altered distribution requires $\hat C(x_0)$ to reach $\pm M$. Since $M$ is arbitrary and $\varepsilon \to 0$, the expected length is unbounded.
</details>

<details><summary>CP.12</summary>

The plain jackknife compares leave-one-out residuals (honest) with the full fit $\hat f$ at the test point. If $\hat f$ overfits differently from the $\hat f_{-i}$, the test residual's distribution differs and the ranks are not exchangeable. The jackknife+ compares $Y_{n + 1}$ with the same leave-one-out models, $\hat f_{-i}(X_{n + 1})$; a tournament argument over the $n + 1$ points (each pair's leave-two-out model is symmetric) shows that at most $2\alpha(n + 1)$ of them can "lose", giving $1 - 2\alpha$.
</details>

<details><summary>CP.13</summary>

LAC keeps labels with $p \ge 0.2$: $\{1, 2\}$ (the first two). APS adds labels in decreasing order until the mass reaches 0.85: $0.55 + 0.25 = 0.80 < 0.85$, then $+0.12 = 0.92$: $\{1, 2, 3\}$.
</details>

<details><summary>CP.14</summary>

With $n = 20$, realised coverage has sd about 0.06 and dips below 0.8 one time in twenty. Under $\mathrm{Beta}(1, 4)$ the test inputs are mostly small $x$, where the noise is small, so plain conformal overcovers (close to 100%) with intervals far too wide.
</details>

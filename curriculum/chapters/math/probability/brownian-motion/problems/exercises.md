# Exercises — Brownian motion

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### BR.1 🟢 Sums of values
Find the law of $W_3 + W_5$ and of $W_5 - 2W_1$.

### BR.2 🟢 Which are Brownian motions?
Let $W, W'$ be independent standard Brownian motions and $c > 0$. Which of these are standard Brownian
motions? (a) $cW_{t/c^2}$; (b) $\frac12(W_t + W'_t)$; (c) $\frac1{\sqrt2}(W_t + W'_t)$; (d) $W_t + W_{2t}$;
(e) $W_{t+1} - W_1$.

### BR.3 🟢 Positive twice
Find $P(W_1 > 0,\, W_2 > 0)$.

### BR.4 🟡 Conditioning on the future
Find the conditional law of $W_1$ given $W_3 = 3$. What is $P(W_1 < 0 \mid W_3 = 3)$?

### BR.5 🟡 The bridge is independent of the endpoint
Let $B_t = W_t - tW_1$ for $t \in [0, 1]$. Show that the process $B$ is independent of $W_1$, and compute
its covariance. Deduce that the law of $W$ on $[0, 1]$ given $W_1 = x$ is the law of $B_t + tx$.

### BR.6 🟡 The maximum and the endpoint
Find $P(\max_{s \le 9} W_s \ge 3)$ and $P(\max_{s \le 9} W_s \ge 3,\; W_9 \le 1)$.

### BR.7 🟡 Gambler's ruin in continuous time
Starting at 0, find the probability that $W$ hits $1$ before $-3$, and the expected time until it hits
one of them. Then do the same for the interval $(-2, 2)$.

### BR.8 🟡 Drift down, hit up
Let $X_t = W_t + \mu t$ with $\mu < 0$. Find $\theta$ that makes $e^{\theta X_t}$ a martingale, and use it
to show that $P(\sup_t X_t \ge a) = e^{2\mu a}$ for $a > 0$. Evaluate it for $\mu = -\frac12$, $a = 2$.

### BR.9 🟣 Invariances
Prove that (a) $\frac1{\sqrt c}W_{ct}$, (b) $W_{s+t} - W_s$ for fixed $s$, and (c) $tW_{1/t}$ (with value
0 at 0) have the same finite-dimensional laws as $W$. For (c), what extra fact is needed for continuity
at 0?

### BR.10 🟣 Quadratic variation
Let $\pi_n$ be partitions of $[0, t]$ with mesh tending to 0. Prove that
$\sum_i(W_{t_{i+1}} - W_{t_i})^2 \to t$ in $L^2$. If $\sum_n \lvert\pi_n\rvert < \infty$, show the
convergence is almost sure.

### BR.11 🔴 The hitting time of a level
Let $T_a = \inf\{t : W_t = a\}$ with $a > 0$. Use the reflection principle to find
$P(T_a \le t)$ and the density of $T_a$. Show that $P(T_a < \infty) = 1$ but $\mathbb E\,T_a = \infty$.
Evaluate $P(T_1 \le 1)$.

### BR.12 🔴 No zero in an interval
Show that $P(W \text{ has no zero in } (1, 4)) = \frac13$. (Hint: condition on $W_1 = x$, and use BR.11
with $a = \lvert x\rvert$ over a time of 3. The general answer for $(a, b)$ is
$\frac2\pi\arcsin\sqrt{a/b}$.)

### BR.13 🔁 Back to the random walk
For a simple random walk, compute exactly $P(S_{100} \ge 10)$ and $P(\max_{k \le 100}S_k \ge 10)$, and
compare them with the Brownian answers $1 - \Phi(1)$ and $2(1 - \Phi(1))$. Which correction fixes most
of the first gap? (Use the reflection principle for the walk:
$P(M_n \ge a) = 2P(S_n > a) + P(S_n = a)$ for integers $a > 0$.)

### BR.14 🔁 Where you evaluate matters
For a partition of $[0, 1]$, show that right-point sums $\sum_i W_{t_{i+1}}\Delta_i$ converge to
$\frac12(W_1^2 + 1)$, and that the average of left and right sums converges to $\frac12W_1^2$. Which
choice gives a martingale in the upper limit $t$, and why does that matter for SDEs?

### BR.15 💻 The arcsine law
Simulate 20,000 paths on a grid of 2,000 steps. Estimate the law of the fraction of time spent positive
on $[0, 1]$, and compare $P(A \le x)$ with $\frac2\pi\arcsin\sqrt x$ at $x = 0.1, 0.5, 0.9$. Then estimate
the probability that one sign holds for more than 90% of the time.

---

## Solutions

<details><summary>BR.1</summary>

$W_3 + W_5 = 2W_3 + (W_5 - W_3)$ with independent pieces, so it is $N(0, 4 \cdot 3 + 2) = N(0, 14)$.
$W_5 - 2W_1 = (W_5 - W_1) - W_1$, so it is $N(0, 4 + 1) = N(0, 5)$.

</details>

<details><summary>BR.2</summary>

All are centred Gaussian processes, so compare covariances. (a) $c^2\min(s/c^2, t/c^2) = \min(s, t)$: yes.
(b) Covariance $\frac14 \cdot 2\min(s, t) = \frac12\min(s, t)$: no. (c) $\frac12 \cdot 2\min(s, t)$: yes.
(d) Variance at $t$ is $t + 2t + 2t = 5t$: no. (e) Yes, by the simple Markov property.

</details>

<details><summary>BR.3</summary>

$(W_1, W_2)$ is Gaussian with correlation $\rho = 1/\sqrt2$. For a centred bivariate normal,
$P(X > 0, Y > 0) = \frac14 + \frac{\arcsin\rho}{2\pi} = \frac14 + \frac{\pi/4}{2\pi} = \frac38$.
Directly: $W_2 = W_1 + Z$; we need $W_1 > 0$ and $Z > -W_1$. In the plane of $(W_1, Z)$, a rotation-
invariant Gaussian, that is a wedge of angle $\frac\pi2 + \frac\pi4 = \frac{3\pi}4$, so the probability is
$\frac{3\pi/4}{2\pi} = \frac38$.

</details>

<details><summary>BR.4</summary>

$(W_1, W_3)$ is Gaussian with variances $1, 3$ and covariance 1. Given $W_3 = 3$, $W_1$ has mean
$\frac13 \cdot 3 = 1$ and variance $1 - \frac13 = \frac23$. So $P(W_1 < 0 \mid W_3 = 3) = \Phi(-1/\sqrt{2/3}) = \Phi(-1.225) = 0.110$.

</details>

<details><summary>BR.5</summary>

$(B, W_1)$ is jointly Gaussian, and $\operatorname{Cov}(B_t, W_1) = \min(t, 1) - t \cdot 1 = 0$. Zero covariance
between jointly Gaussian families means independence. The covariance is
$\operatorname{Cov}(B_s, B_t) = \min(s, t) - st - st + st = \min(s, t) - st$. Since $W_t = B_t + tW_1$ with $B$
independent of $W_1$, conditioning on $W_1 = x$ leaves $B$ unchanged and gives $B_t + tx$.

</details>

<details><summary>BR.6</summary>

$P(M_9 \ge 3) = 2P(W_9 \ge 3) = 2(1 - \Phi(1)) = 0.317$. By the reflection principle with $a = 3, b = 1$,
$P(M_9 \ge 3, W_9 \le 1) = P(W_9 \ge 5) = 1 - \Phi(5/3) = 0.048$.

</details>

<details><summary>BR.7</summary>

With $a = 3$, $b = 1$: $P(\text{hit } 1 \text{ first}) = a/(a + b) = \frac34$, and $\mathbb E\tau = ab = 3$. For
$(-2, 2)$ the probability is $\frac12$ and $\mathbb E\tau = 4$. Both follow by optional stopping for the
bounded martingales $W_{t \wedge \tau}$ and $W_{t \wedge \tau}^2 - t \wedge \tau$, letting $t \to \infty$.

</details>

<details><summary>BR.8</summary>

$e^{\theta W_t - \theta^2t/2}$ is a martingale, and $\theta X_t = \theta W_t + \theta\mu t$. Taking
$\theta = -2\mu > 0$ gives $\theta\mu = -\theta^2/2$, so $e^{-2\mu X_t}$ is a martingale. Stop at
$\tau = T_a \wedge T_{-b}$: optional stopping gives $1 = e^{-2\mu a}p + e^{2\mu b}(1 - p)$, where $p$ is the
probability of reaching $a$ first. As $b \to \infty$, $e^{2\mu b} \to 0$, so $p \to e^{2\mu a}$. For
$\mu = -\frac12$, $a = 2$: $e^{-2} = 0.135$.

</details>

<details><summary>BR.9</summary>

Each process is a centred Gaussian process, so it suffices to compute covariances. (a)
$\frac1c\min(cs, ct) = \min(s, t)$. (b) $\operatorname{Cov}(W_{s+u} - W_s, W_{s+v} - W_s) = \min(s + u, s + v) - s = \min(u, v)$.
(c) $st\min(1/s, 1/t) = st/\max(s, t) = \min(s, t)$. For (c), continuity at $t = 0$ is the statement
$W_u/u \to 0$ as $u \to \infty$, the strong law of large numbers for Brownian motion (apply the strong
law to $W_n = \sum_{k \le n}(W_k - W_{k-1})$ and control the fluctuation within each $[n, n+1]$).

</details>

<details><summary>BR.10</summary>

With $\Delta_i \sim N(0, h_i)$ independent, $\Delta_i^2 - h_i$ are independent with mean 0 and variance
$2h_i^2$, so $\mathbb E(Q_n - t)^2 = 2\sum h_i^2 \le 2t\lvert\pi_n\rvert \to 0$. By Chebyshev,
$P(\lvert Q_n - t\rvert > \varepsilon) \le 2t\lvert\pi_n\rvert/\varepsilon^2$, which is summable when
$\sum\lvert\pi_n\rvert < \infty$. Borel–Cantelli gives $\lvert Q_n - t\rvert \le \varepsilon$ eventually, for
every rational $\varepsilon$, hence almost sure convergence.

</details>

<details><summary>BR.11</summary>

$\{T_a \le t\} = \{M_t \ge a\}$, so $P(T_a \le t) = 2(1 - \Phi(a/\sqrt t))$. Differentiating in $t$:
$f(t) = \frac{a}{\sqrt{2\pi t^3}}e^{-a^2/(2t)}$. As $t \to \infty$, $\Phi(a/\sqrt t) \to \frac12$, so
$P(T_a < \infty) = 1$. For large $t$, $f(t) \approx \frac{a}{\sqrt{2\pi}}t^{-3/2}$, and
$\int^\infty t \cdot t^{-3/2}\,dt = \infty$, so $\mathbb E T_a = \infty$. $P(T_1 \le 1) = 2(1 - \Phi(1)) = 0.317$.

</details>

<details><summary>BR.12</summary>

Given $W_1 = x$, the path after time 1 is a Brownian motion started at $x$. It has no zero in $(1, 4)$ if
it does not hit 0 within time 3: probability $1 - 2(1 - \Phi(\lvert x\rvert/\sqrt3)) = 2\Phi(\lvert x\rvert/\sqrt3) - 1$.
Average over $x \sim N(0, 1)$: with $Z = W_1$ and $Z' \sim N(0, 1)$ independent,
$P(\lvert Z'\rvert\sqrt3 < \lvert Z\rvert)$. The pair $(Z, Z')$ is rotation-invariant, and
$\lvert Z'\rvert/\lvert Z\rvert < 1/\sqrt3$ is the set of directions within $30°$ of the horizontal axis:
four wedges of $30°$, total $120°$ out of $360°$. So the answer is $\frac13$. In general the angle is
$\arctan\sqrt{a/(b - a)} = \arcsin\sqrt{a/b}$, giving $\frac2\pi\arcsin\sqrt{a/b}$.

</details>

<details><summary>BR.13</summary>

Exactly, $P(S_{100} \ge 10) = 0.1841$, against $1 - \Phi(1) = 0.1587$. $S_{100}$ is even, so
$\{S_{100} \ge 10\} = \{S_{100} \ge 9\}$, and the continuity correction $1 - \Phi(0.9) = 0.1841$ fixes the
gap almost exactly. The maximum: $2P(S_{100} > 10) + P(S_{100} = 10) = 0.3197$, against the Brownian
$0.3173$.

</details>

<details><summary>BR.14</summary>

$b(b - a) = \frac12(b^2 - a^2) + \frac12(b - a)^2$, so right-point sums equal
$\frac12W_1^2 + \frac12\sum\Delta_i^2 \to \frac12(W_1^2 + 1)$. Averaging with the left-point limit
$\frac12(W_1^2 - 1)$ gives $\frac12W_1^2$, the Stratonovich integral, which obeys the ordinary chain
rule. The left-point (Itô) choice gives $\frac12(W_t^2 - t)$, a martingale: the integrand is decided
before the increment it multiplies, which is what makes SDE solutions non-anticipating and lets the
expectation of a stochastic integral be 0.

</details>

<details><summary>BR.15</summary>

[`sims/brownian_motion.py`](../sims/brownian_motion.py) gives $P(A \le x) = 0.202, 0.499, 0.794$ at
$x = 0.1, 0.5, 0.9$, against $0.205, 0.500, 0.795$. One sign holds for more than 90% of the time with
probability 0.408, against $2 \cdot \frac2\pi\arcsin\sqrt{0.1} = 0.410$.

</details>

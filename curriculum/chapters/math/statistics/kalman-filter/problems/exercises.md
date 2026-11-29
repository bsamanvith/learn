# Exercises — State-space models and the Kalman filter

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### KF.1 🟢 One step
Prior $N(2, 9)$; dynamics $x_t = 0.9x_{t-1} + w_t$ with $Q = 1$; measurement $y = 4$ with $R = 4$. Do one predict and one update.

### KF.2 🟢 Exponential smoothing constants
For the local level model, find the steady-state gain $K$ as a function of the ratio $\lambda = q/r$, and evaluate it for
$\lambda = 0.01, 0.125, 1, 10$.

### KF.3 🟡 Precision form
Show that the scalar update can be written $1/P = 1/P^- + 1/r$ and $m/P = m^-/P^- + y/r$. Interpret.

### KF.4 🟡 A constant, measured twice
Prior $N(0, 100)$, $F = 1$, $Q = 0$, $R = 1$, measurements 4.8 and 5.6. Run the filter, and show that with a flat prior
($P_0 \to \infty$) the filter's mean is the running sample mean.

### KF.5 🟡 Two sensors
A scalar state is measured at the same time by two sensors with variances 1 and 4. Show that updating with one and
then the other gives the same posterior as updating once with the stacked measurement vector.

### KF.6 🟡 Velocity from positions
In constant-velocity tracking, explain why the filter's velocity estimate improves even though velocity is never
measured. Which entry of $P^-$ makes this possible?

### KF.7 🟡 Missing data
How should the filter handle a missing $y_t$? What happens to $P_t$ over a run of missing observations in the local
level model?

### KF.8 🟣 The Kalman update
Prove the update step from the Gaussian conditioning formula, and show $(I - KH)P^-$ equals the Joseph form
$(I - KH)P^-(I - KH)^\top + KRK^\top$.

### KF.9 🟣 Innovations are independent
Show that $v_t$ is independent of $y_{1:t-1}$ and has covariance $S_t$, and deduce the prediction error
decomposition of the likelihood.

### KF.10 🟣 The RTS smoother
Derive the RTS smoother using $p(x_t \mid x_{t+1}, y_{1:n}) = p(x_t \mid x_{t+1}, y_{1:t})$.

### KF.11 🟣 Steady state of the local level model
Derive $P^- = (q + \sqrt{q^2 + 4qr})/2$ and show that the recursion for $P_t^-$ converges to it from any $P_0 > 0$.

### KF.12 🔴 ARMA in state space
Write an AR(2) process observed without noise as a state-space model with a 2-dimensional state. What are $F$, $H$, $Q$, $R$?

### KF.13 🔁 Conjugate priors
Explain how the Kalman filter with $F = I$, $Q = 0$ and $H$ the rows of a design matrix computes the Bayesian linear
regression posterior one observation at a time.

### KF.14 💻 Track and diagnose
Simulate the local level model with $q = 0.5$, $r = 4$ for 300 steps. Run the filter and smoother, plot both with bands,
then compute the log-likelihood over a grid of $q$. Re-run the filter with $q$ fifty times too small and examine the
innovations.

---

## Solutions

<details><summary>KF.1</summary>

Predict: $m^- = 1.8$, $P^- = 0.81 \times 9 + 1 = 8.29$. Update: $S = 12.29$, $K = 0.675$, $m = 1.8 + 0.675 \times 2.2 = 3.285$,
$P = 0.325 \times 8.29 = 2.698$.
</details>

<details><summary>KF.2</summary>

Scaling by $r$, $M/r = (\lambda + \sqrt{\lambda^2 + 4\lambda})/2$ and $K = M/(M + r)$:
$K = 0.0951, 0.2965, 0.6180, 0.9161$. Small $\lambda$ (slow drift, noisy sensor) gives heavy smoothing; large $\lambda$ follows the data.
</details>

<details><summary>KF.3</summary>

$P = (1 - K)P^- = P^-r/(P^- + r)$, so $1/P = 1/P^- + 1/r$. And $m = (rm^- + P^-y)/(P^- + r)$; divide by $P$. Precisions add, and the
mean is the precision-weighted average.
</details>

<details><summary>KF.4</summary>

$K_1 = 0.990$, $m_1 = 4.752$, $P_1 = 0.990$; $K_2 = 0.4975$, $m_2 = 5.174$, $P_2 = 0.4975$. With $P_0 = \infty$, $1/P_t = t$ and
$m_t = \frac1t\sum_{s \le t}y_s$ by KF.3.
</details>

<details><summary>KF.5</summary>

In precision form (KF.3), both routes give $1/P = 1/P^- + 1 + 1/4$ and $m/P = m^-/P^- + y_1 + y_2/4$: the independent measurements
contribute additively, in any order.
</details>

<details><summary>KF.6</summary>

The dynamics couple position and velocity: after a predict step $P^-$ has a non-zero off-diagonal entry (position and velocity
errors are correlated). The gain $K = P^-H^\top/S$ then has a non-zero velocity component, so position surprises update velocity.
</details>

<details><summary>KF.7</summary>

Skip the update: $m_t = m_t^-$, $P_t = P_t^-$. In the local level model $P$ then grows by $q$ per missing step, linearly.
</details>

<details><summary>KF.8</summary>

As in section 7. For the Joseph form, expand: $(I - KH)P^-(I - KH)^\top + KRK^\top = (I - KH)P^- - (I - KH)P^-H^\top K^\top + KRK^\top$,
and $(I - KH)P^-H^\top - KR = P^-H^\top - K(HP^-H^\top + R) = P^-H^\top - KS = 0$.
</details>

<details><summary>KF.9</summary>

$v_t = y_t - \mathbb E[y_t \mid y_{1:t-1}]$ is a prediction error; for jointly Gaussian variables it is uncorrelated with, hence
independent of, $y_{1:t-1}$, with covariance $\operatorname{Cov}(y_t \mid y_{1:t-1}) = HP_t^-H^\top + R$. Then
$p(y_{1:n}) = \prod_tp(y_t \mid y_{1:t-1}) = \prod_tN(v_t; 0, S_t)$.
</details>

<details><summary>KF.10</summary>

Given $y_{1:t}$, $(x_t, x_{t+1})$ has means $(m_t, m_{t+1}^-)$ and cross-covariance $P_tF^\top$. By the lemma,
$x_t \mid x_{t+1}, y_{1:t} \sim N(m_t + G_t(x_{t+1} - m_{t+1}^-), P_t - G_tP_{t+1}^-G_t^\top)$. By the Markov property this is also the
law given $y_{1:n}$. Average over $x_{t+1} \mid y_{1:n}$: the mean is $m_t + G_t(m_{t+1}^s - m_{t+1}^-)$ and the covariance
$P_t - G_tP_{t+1}^-G_t^\top + G_tP_{t+1}^sG_t^\top$.
</details>

<details><summary>KF.11</summary>

$P_{t+1}^- = g(P_t^-) = P_t^-r/(P_t^- + r) + q$. $g$ is increasing and concave with $g(0) = q > 0$ and $g'(M) < 1$ at the positive fixed
point $M$ (which solves $M^2 = qM + qr$). So the iteration is monotone and converges to $M$ from any start.
</details>

<details><summary>KF.12</summary>

State $x_t = (X_t, X_{t-1})^\top$, $F = \begin{pmatrix}\phi_1 & \phi_2\\1 & 0\end{pmatrix}$, $Q = \begin{pmatrix}\sigma^2 & 0\\0 & 0\end{pmatrix}$, $H = (1\ \ 0)$, $R = 0$.
</details>

<details><summary>KF.13</summary>

The state is the coefficient vector $\beta$, constant ($F = I$, $Q = 0$), with prior $N(m_0, P_0)$. Each observation $y_t = x_t^\top\beta + v_t$
has $H = x_t^\top$. The filter's $N(m_t, P_t)$ is the posterior after $t$ observations: Bayesian linear regression computed recursively
(recursive least squares when the prior is flat).
</details>

<details><summary>KF.14</summary>

See `sims/kalman_filter.py`: on that series the likelihood peaks at $q = 0.2$ on the grid with $q = 0.5$ close behind; with the true $q$ the
standardised innovations have sd 0.94 and lag-1 autocorrelation $-0.07$; with $q = 0.01$, sd 1.26 and lag-1 autocorrelation 0.37.
</details>

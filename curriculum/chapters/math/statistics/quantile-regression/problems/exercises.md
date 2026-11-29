# Exercises — Quantile regression

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### QR.1 🟢 Pinball by hand
Data 1, 2, 4, 7, 11. Compute $\sum\rho_{0.8}(y_i - q)$ at $q = 4, 7, 11$ and find its minimiser.

### QR.2 🟢 A sample quantile
Show that any $q$ with at most $n\tau$ points strictly below and at least $n\tau$ points at or below it minimises $\sum\rho_\tau(y_i - q)$.

### QR.3 🟢 Symmetry
Show $\rho_\tau(-u) = \rho_{1 - \tau}(u)$ and deduce $\hat\beta(\tau; -\boldsymbol y) = -\hat\beta(1 - \tau; \boldsymbol y)$.

### QR.4 🟡 The linear program
Write the linear program for median regression of $y$ on $(1, x)$ with $n = 3$ points, and its dual. Interpret the dual variables.

### QR.5 🟡 Balancing
Prove $N^- \le n\tau \le N^- + N^0$ for a model with an intercept.

### QR.6 🟡 Location–scale quantiles
For $y = 1 + 2x + (0.25 + 1.5x)\varepsilon$ with $\varepsilon \sim N(0, 1)$, find $Q(\tau \mid x)$, and the $\tau$ at which the slope is zero.

### QR.7 🟡 Efficiency
With iid errors, the median-regression slope has asymptotic variance $\frac{1}{4f(0)^2}$ times that of a slope with unit-variance errors fitted by least squares. Compute the ratio of variances (least squares / median) for normal, Laplace and $t_3$ errors.

### QR.8 🟡 Sparsity
For normal errors with $\sigma = 1$, compute $\tau(1 - \tau)/\varphi(z_\tau)^2$ for $\tau = 0.5, 0.9, 0.99$.

### QR.9 🔁 Equivariance and logs
A model for $\log(\text{wage})$ gives a 0.9-quantile of 3.2 at some $x$. What is the 0.9-quantile of the wage? Could you say the same about the mean?

### QR.10 🟣 Subgradient condition
Show that $\hat\beta$ minimises $\sum\rho_\tau(y_i - x_i^\top\beta)$ iff there are $a_i \in [\tau - 1, \tau]$ for zero residuals such that $\sum_{i:r_i \ne 0}x_i\psi_\tau(r_i) + \sum_{i:r_i = 0}x_ia_i = 0$, with $\psi_\tau(r) = \tau - \mathbf 1\{r < 0\}$.

### QR.11 🔴 Asymptotic normality, the scalar case
For $\hat q$ the sample $\tau$-quantile of iid data with density $f$ positive at $q_\tau$, show $\sqrt n(\hat q - q_\tau) \to N(0, \tau(1 - \tau)/f(q_\tau)^2)$, using $P(\hat q \le q_\tau + t/\sqrt n) = P(\#\{y_i \le q_\tau + t/\sqrt n\} \ge n\tau)$.

### QR.12 🔴 Rearrangement
At a fixed $x$, the fitted values for $\tau_1 < \tau_2$ are $a > b$ (crossed); the truths are $q_1 \le q_2$. Show that swapping them never increases $(a - q_1)^2 + (b - q_2)^2$.

### QR.13 🟡 Crossing
Two fitted lines $\hat Q(0.9 \mid x) = 1 + 3x$ and $\hat Q(0.95 \mid x) = 1.5 + 2x$. Where do they cross? Is that inside the data if $x \in [0, 1]$?

### QR.14 💻 Simulate
Run `sims/quantile_regression.py`. Change the noise to skewed and check the coverage by region; increase $n$ in the crossing experiment and watch crossings become rarer.

---

## Solutions

<details><summary>QR.1</summary>

At $q = 4$: above-residuals 3, 7 cost $0.8 \times 10 = 8$; below 3, 2 cost $0.2 \times 5 = 1$; total 9. At $q = 7$: $0.8 \times 4 + 0.2 \times (6 + 5 + 3) = 3.2 + 2.8 = 6$. At $q = 11$: $0.2 \times (10 + 9 + 7 + 4) = 6$. The loss is flat between 7 and 11 (four points below, $n\tau = 4$), so every $q \in [7, 11]$ minimises it.
</details>

<details><summary>QR.2</summary>

The right derivative at $q$ is $(1 - \tau)\#\{y_i \le q\} - \tau\#\{y_i > q\} = \#\{y_i \le q\} - n\tau \ge 0$ and the left derivative is $\#\{y_i < q\} - n\tau \le 0$; for a convex function this means $q$ is a minimiser.
</details>

<details><summary>QR.3</summary>

For $u \ge 0$: $\rho_\tau(-u) = (1 - \tau)u = \rho_{1 - \tau}(u)$; similarly for $u < 0$. So $\sum\rho_\tau(-y_i - x_i^\top\beta) = \sum\rho_{1 - \tau}(y_i - x_i^\top(-\beta))$, minimised at $-\beta = \hat\beta(1 - \tau; \boldsymbol y)$.
</details>

<details><summary>QR.4</summary>

Primal: minimise $\frac12\sum(u_i^+ + u_i^-)$ with $b_0 + b_1x_i + u_i^+ - u_i^- = y_i$, $u^\pm \ge 0$. Dual: maximise $\boldsymbol y^\top d$ subject to $\boldsymbol X^\top d = 0$, $d_i \in [-\frac12, \frac12]$ (in general $d_i \in [\tau - 1, \tau]$). The dual variables are the "regression rank scores": $\tau$ for points above the fit, $\tau - 1$ below, and in between for the interpolated points.
</details>

<details><summary>QR.5</summary>

Move the intercept up by $\delta > 0$: the change in loss is $\delta[(1 - \tau)(N^- + N^0) - \tau N^+]$, which must be $\ge 0$, giving $N^- + N^0 \ge n\tau$. Moving down: $\delta[\tau(N^+ + N^0) - (1 - \tau)N^-] \ge 0$, giving $N^- \le n\tau$.
</details>

<details><summary>QR.6</summary>

$Q(\tau \mid x) = 1 + 0.25z_\tau + (2 + 1.5z_\tau)x$. The slope is zero when $z_\tau = -4/3$, i.e. $\tau = \Phi(-1.333) = 0.091$.
</details>

<details><summary>QR.7</summary>

The ratio is $4f(0)^2\sigma^2$. Normal: $4 \times \frac{1}{2\pi} = 0.64$. Laplace with scale $b$: $f(0) = 1/(2b)$, $\sigma^2 = 2b^2$, ratio 2. $t_3$: $f(0) = 0.3676$, $\sigma^2 = 3$, ratio 1.62.
</details>

<details><summary>QR.8</summary>

$\tau = 0.5$: $0.25/0.3989^2 = 1.571$. $\tau = 0.9$: $0.09/0.1755^2 = 2.92$. $\tau = 0.99$: $0.0099/0.0267^2 = 13.9$.
</details>

<details><summary>QR.9</summary>

$e^{3.2} = 24.5$: quantiles commute with the increasing map $\exp$. For means, $\mathbb E[\text{wage}] = \mathbb E e^{\log\text{wage}} \ge e^{\mathbb E\log\text{wage}}$ by Jensen, so no.
</details>

<details><summary>QR.10</summary>

The objective is convex; $\hat\beta$ is optimal iff 0 is in its subdifferential. Each term contributes $-x_i\psi_\tau(r_i)$ when $r_i \ne 0$ and $-x_i[\tau - 1, \tau]$ when $r_i = 0$.
</details>

<details><summary>QR.11</summary>

$\#\{y_i \le q_\tau + t/\sqrt n\}$ is Binomial$(n, p_n)$ with $p_n = \tau + f(q_\tau)t/\sqrt n + o(n^{-1/2})$. By the CLT, $P(\text{Bin} \ge n\tau) \to P\big(Z \ge -f(q_\tau)t/\sqrt{\tau(1 - \tau)}\big) = \Phi\big(f(q_\tau)t/\sqrt{\tau(1 - \tau)}\big)$, the cdf of $N(0, \tau(1 - \tau)/f^2)$ at $t$.
</details>

<details><summary>QR.12</summary>

$(b - q_1)^2 + (a - q_2)^2 - (a - q_1)^2 - (b - q_2)^2 = 2(a - b)(q_1 - q_2) \le 0$, since $a > b$ and $q_1 \le q_2$.
</details>

<details><summary>QR.13</summary>

$1 + 3x = 1.5 + 2x$ at $x = 0.5$, inside the data: for $x > 0.5$ the 0.9 line is above the 0.95 line. Rearrange, or fit jointly.
</details>

<details><summary>QR.14</summary>

With skewed noise, least squares covers 98.7% for $x < 1/3$ and 88.6% for $x > 2/3$, while quantile regression covers 89.6% and 89.3%. Crossings fall as $n$ grows because the gap between the true lines stays fixed while the estimation error shrinks like $n^{-1/2}$.
</details>

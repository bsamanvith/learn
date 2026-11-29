# Exercises — Regression diagnostics and model checking

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### RD.1 🟢 Leverages by hand
Simple regression on $x = 1, 2, 3, 4, 10$. Compute the leverages, and check they sum to 2.

### RD.2 🟢 Read the plot
Match each residual-against-fitted pattern to a remedy: (a) a U shape; (b) a fan opening to the right; (c) one point
with studentised residual 6; (d) runs of positive then negative residuals in time order.

### RD.3 🟢 What a VIF costs
Predictor $j$ has $R_j^2 = 0.8$ on the other predictors. By what factor are the variance and the standard error of $\hat\beta_j$
inflated? What correlation between two predictors gives the same VIF?

### RD.4 🟡 Leverage in simple regression
Show that $h_{ii} = 1/n + (x_i - \bar x)^2/S_{xx}$. Which points have the smallest leverage?

### RD.5 🟡 Anscombe's fourth dataset
Ten points have $x = 8$ and one has $x = 19$. Show that the point at 19 has leverage exactly 1, that its residual is 0
whatever its $y$, and explain why Cook's distance can't be computed for it. What is the slope's standard error really
measuring?

### RD.6 🟡 When classical errors are too small
In simple regression with $\operatorname{Var}\varepsilon_i = \sigma_i^2$, show $\operatorname{Var}\hat\beta_1 = \sum_i(x_i - \bar x)^2\sigma_i^2/S_{xx}^2$. If $\sigma_i^2 = c(x_i - \bar x)^2$, show that the ratio of
this to $\bar\sigma^2/S_{xx}$ (the classical formula with the average variance $\bar\sigma^2$) is the kurtosis of the design,
$n\sum_i(x_i - \bar x)^4/S_{xx}^2$. Evaluate it for exponential $x$.

### RD.7 🟡 An outlier test
In a regression with $n = 20$ and $p = 2$, the largest internally studentised residual is 3.2. Compute the externally
studentised residual and test it at 5% with a Bonferroni correction.

### RD.8 🟡 Added-variable plots
Show that the least-squares slope in the added-variable plot for $x_j$ (residuals of $y$ on the other predictors against
residuals of $x_j$ on the other predictors) equals $\hat\beta_j$ from the full regression, and that its residuals are the full
regression's residuals.

### RD.9 🟣 Cook's distance
From the leave-one-out lemma, derive $D_i = r_i^2h_{ii}/(p(1 - h_{ii}))$.

### RD.10 🟣 Properties of leverage
Prove $0 \le h_{ii} \le 1$ and $\sum_ih_{ii} = p$, and that $h_{ii} \ge 1/n$ when the model has an intercept.

### RD.11 🟣 The externally studentised residual is t
Under Gaussian errors, show that $t_i = e_i/(s_{(i)}\sqrt{1 - h_{ii}}) \sim t_{n-p-1}$, using the deleted residual.

### RD.12 🔴 Masking
Two identical observations sit far from the rest at high leverage and off the line. Explain why each has a small
Cook's distance, and propose a diagnostic that would catch the pair.

### RD.13 🔁 Leave-one-out for free
For any linear smoother $\hat y = Sy$ that is refitted without point $i$ by the same rule (ridge regression, for example),
show that the leave-one-out residual is $e_i/(1 - S_{ii})$, so LOOCV costs one fit.

### RD.14 💻 Coverage
Simulate $y = 1 + 2x + \varepsilon$, $\operatorname{sd}(\varepsilon) = x$, $x \sim \mathrm{Exp}(1)$, for $n = 50$ and $n = 500$. Estimate the coverage of the 95% interval for the
slope with classical, HC0 and HC3 standard errors.

---

## Solutions

<details><summary>RD.1</summary>

$\bar x = 4$, $S_{xx} = 9 + 4 + 1 + 0 + 36 = 50$, $h_i = 0.2 + (x_i - 4)^2/50$: 0.38, 0.28, 0.22, 0.20, 0.92. Sum 2.00. The point at 10 has
nearly all the leverage there is.
</details>

<details><summary>RD.2</summary>

(a) Add a quadratic term or transform $x$. (b) Transform $y$ (log, square root), use weighted least squares, or at
least HC3 standard errors. (c) Check the observation; fit with and without it, or use robust regression. (d) The errors are
autocorrelated: model the dependence, or use autocorrelation-robust (Newey–West) standard errors.
</details>

<details><summary>RD.3</summary>

VIF $= 1/0.2 = 5$; standard error $\times\sqrt5 = 2.24$. Two predictors with $1/(1 - \rho^2) = 5$: $\rho = \sqrt{0.8} = 0.894$.
</details>

<details><summary>RD.4</summary>

With $X = (\mathbf 1, x)$, $X^\top X = \begin{pmatrix}n & n\bar x\\ n\bar x & \sum x^2\end{pmatrix}$, determinant $nS_{xx}$. Then
$h_{ii} = (\sum x^2 - 2n\bar xx_i + nx_i^2)/(nS_{xx}) = (S_{xx} + n(x_i - \bar x)^2)/(nS_{xx})$. The smallest are those nearest $\bar x$, with $h = 1/n$.
</details>

<details><summary>RD.5</summary>

$\bar x = 9$, $S_{xx} = 10 \times 1 + 100 = 110$, so $h = 1/11 + 100/110 = 1$. The line must pass through the mean of the ten
points at $x = 8$ and through the eleventh point exactly, so its residual is 0. Deleting it leaves all $x$ equal, so the slope
is undefined; $D$ has $1 - h = 0$ in the denominator. The slope's standard error reflects only the scatter of the ten
points at $x = 8$, not any evidence about the slope, which rests on one observation.
</details>

<details><summary>RD.6</summary>

$\hat\beta_1 = \sum_i(x_i - \bar x)y_i/S_{xx}$ with independent $y_i$, so $\operatorname{Var}\hat\beta_1 = \sum(x_i - \bar x)^2\sigma_i^2/S_{xx}^2$. With $\sigma_i^2 = cd_i^2$: $c\sum d^4/S_{xx}^2$, against
$\bar\sigma^2/S_{xx} = cS_{xx}/(nS_{xx})$. The ratio is $n\sum d^4/S_{xx}^2$, the kurtosis. For exponential $x$ it is 9: the true standard error is 3 times
the classical one. For a uniform design it is 1.8, for a normal design 3.
</details>

<details><summary>RD.7</summary>

$t = 3.2\sqrt{17/(18 - 10.24)} = 4.74$. Bonferroni cut-off: $t_{17}$ at $0.05/40$, 3.54. It rejects: adjusted $p = 0.004$.
</details>

<details><summary>RD.8</summary>

Write $X = (Z, x_j)$ and $M = I - Z(Z^\top Z)^{-1}Z^\top$. Then $y = Z\hat\gamma + x_j\hat\beta_j + e$ with $Me = e$ (since $e \perp Z$) and $MZ = 0$, so
$My = (Mx_j)\hat\beta_j + e$. Since $e \perp x_j$ and $e = Me$, $e \perp Mx_j$, so regressing $My$ on $Mx_j$ gives slope $\hat\beta_j$ and residuals $e$. This is the
Frisch–Waugh–Lovell theorem.
</details>

<details><summary>RD.9</summary>

$\hat\beta - \hat\beta_{(i)} = Ax_ie_i/(1 - h_{ii})$ with $A = (X^\top X)^{-1}$, so $(\hat\beta - \hat\beta_{(i)})^\top X^\top X(\hat\beta - \hat\beta_{(i)}) = e_i^2x_i^\top Ax_i/(1 - h_{ii})^2 = e_i^2h_{ii}/(1 - h_{ii})^2$.
Divide by $ps^2$ and use $r_i^2 = e_i^2/(s^2(1 - h_{ii}))$.
</details>

<details><summary>RD.10</summary>

$H$ is symmetric and idempotent, so $h_{ii} = (H^2)_{ii} = \sum_jh_{ij}^2 \ge h_{ii}^2$, giving $0 \le h_{ii} \le 1$. $\sum_ih_{ii} = \operatorname{tr}H = \operatorname{tr}((X^\top X)^{-1}X^\top X) = p$.
With an intercept, $\mathbf 1$ is in the column space, so $H = \mathbf 1\mathbf 1^\top/n + H_c$ with $H_c$ the projection onto the centred columns,
which is positive semidefinite; hence $h_{ii} \ge 1/n$.
</details>

<details><summary>RD.11</summary>

The deleted residual $d_i = y_i - x_i^\top\hat\beta_{(i)} = e_i/(1 - h_{ii})$ is $N(0, \sigma^2(1 + x_i^\top(X_{(i)}^\top X_{(i)})^{-1}x_i))$, and
$1 + x_i^\top(X_{(i)}^\top X_{(i)})^{-1}x_i = 1/(1 - h_{ii})$ by Sherman–Morrison. It depends on $y_i$ and $\hat\beta_{(i)}$, while $(n - p - 1)s_{(i)}^2/\sigma^2 \sim \chi^2_{n-p-1}$ comes
from the residuals of the fit without $i$, independent of both. So $d_i\sqrt{1 - h_{ii}}/s_{(i)} = e_i/(s_{(i)}\sqrt{1 - h_{ii}}) \sim t_{n-p-1}$.
</details>

<details><summary>RD.12</summary>

Delete one and the other is still there, holding the fit where both put it, so $\hat\beta_{(i)} \approx \hat\beta$ and $D_i$ is small; the
pair also inflates $s$, shrinking everyone's studentised residuals. Group deletion (Cook's distance for deleting
both), robust fits such as least trimmed squares that can ignore a whole cluster, or simply plotting the data would
catch it.
</details>

<details><summary>RD.13</summary>

Same Sherman–Morrison argument as for OLS when $S = X(X^\top X + \lambda I)^{-1}X^\top$: removing row $i$ changes the inverse by a rank-one
update, and $y_i - \hat y_{(i)} = e_i/(1 - S_{ii})$. Generalised cross-validation replaces each $S_{ii}$ by the average $\operatorname{tr}S/n$.
</details>

<details><summary>RD.14</summary>

See `sims/regression_diagnostics.py`. At $n = 50$: 60.6%, 83.7%, 90.9%. At $n = 500$: 55.4%, 93.0%, 93.9%. The classical
interval does not improve with $n$, because its error is a bias in the variance, not noise. The sandwich intervals
converge to 95% as the theorem promises, slowly with a design this skewed.
</details>

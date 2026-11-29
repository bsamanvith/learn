# Exercises — Ridge, lasso and sparse regression

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### RR.1 🟢 Orthonormal shrinkage
For orthonormal $X$, least-squares coefficients $(2.4, -0.9, 0.3)$ and $\lambda = 0.6$, give the ridge (penalty $\frac\lambda2\|\beta\|^2$), lasso and best-subset (keep if $|\hat\beta_j| > \sqrt{2\lambda}$) estimates.

### RR.2 🟢 One coefficient
With $X^\top X = 1$, $\sigma^2 = 4$ and true $\beta = 1$, compute the MSE of ridge, $\hat\beta/(1 + \lambda)$, for $\lambda = 0, 1, 4, 10$. Which $\lambda$ is optimal?

### RR.3 🟡 Two correlated predictors
Suppose (on the standardised, $\frac1n$ scale) $X^\top X = \begin{pmatrix}1 & 0.9\\0.9 & 1\end{pmatrix}$ and $X^\top y = (1, 0.8)$. Compute least squares and ridge with $\lambda = 0.5$ (penalty $\frac\lambda2\|\beta\|^2$). What happened to the sign of $\hat\beta_2$?

### RR.4 🟡 A two-coefficient lasso
For the same data and the lasso with $\lambda = 0.3$ (objective $\frac12\beta^\top X^\top X\beta - \beta^\top X^\top y + \lambda\|\beta\|_1$), run coordinate descent by hand from $\beta = 0$ and verify the KKT conditions at the answer.

### RR.5 🟡 Degrees of freedom
Show the ridge fit's effective degrees of freedom are $\sum_jd_j^2/(d_j^2 + \lambda)$. For eigenvalues of $X^\top X$ equal to 190 and 10, find $\lambda$ giving 1.5 degrees of freedom.

### RR.6 🟡 Ridge as data augmentation
Show ridge regression equals least squares on augmented data: append $p$ rows $\sqrt\lambda I$ to $X$ and $p$ zeros to $y$.

### RR.7 🟡 Group soft-thresholding
For orthonormal $X$ and one group $g$ with least-squares coefficients $z_g$, show the group-lasso solution is $(1 - \lambda/\|z_g\|)_+z_g$. Apply it to $z_g = (0.6, 0.8)$ with $\lambda = 0.5$ and $\lambda = 1.2$.

### RR.8 🟣 Hoerl–Kennard
Prove that for any $\beta$, $\frac{d}{d\lambda}\mathbb E\|\hat\beta^R_\lambda - \beta\|^2 < 0$ at $\lambda = 0$, so some $\lambda > 0$ beats least squares.

### RR.9 🟣 The lasso's KKT conditions
Derive the KKT conditions for $\min\frac12\|y - X\beta\|^2 + \lambda\|\beta\|_1$ using subgradients, and deduce that $\beta = 0$ is optimal iff $\lambda \ge \max_j|x_j^\top y|$.

### RR.10 🟣 Soft-thresholding
Solve $\min_b\frac12(z - b)^2 + \lambda|b|$ by cases and show the solution is $S(z, \lambda)$.

### RR.11 🟣 Ridge is a posterior mean
With $y \mid \beta \sim N(X\beta, \sigma^2I)$ and $\beta \sim N(0, \tau^2I)$, show the posterior is normal with mean $(X^\top X + \frac{\sigma^2}{\tau^2}I)^{-1}X^\top y$.

### RR.12 🔴 Identical twins
If $x_1 = x_2$ exactly, show the lasso objective is minimised by any split of the total coefficient with the same signs, while the elastic net (any $\alpha < 1$) gives $\beta_1 = \beta_2$.

### RR.13 🔁 Stein, again
In point estimation, James–Stein shrinks $X \sim N(\theta, I_d)$ by the factor $1 - (d-2)/\|X\|^2$. Compare with ridge's fixed factor $1/(1 + \lambda)$ for an orthonormal design. Which one chooses its amount of shrinkage from the data, and how would you choose $\lambda$ for ridge?

### RR.14 💻 Paths and CV
Implement coordinate descent with warm starts. For Tibshirani's example ($\beta = (3, 1.5, 0, 0, 2, 0, 0, 0)$, correlation $0.5^{|i-j|}$, $\sigma = 3$, $n = 40$), plot the lasso path and 5-fold CV error. Over 100 datasets, how often does the 1-SE choice contain exactly the true support? And the CV-minimum choice?

---

## Solutions

<details><summary>RR.1</summary>

Ridge: divide by 1.6: $(1.5, -0.5625, 0.1875)$. Lasso: subtract 0.6 from each magnitude: $(1.8, -0.3, 0)$. Best subset: threshold $\sqrt{1.2} = 1.095$: $(2.4, 0, 0)$.
</details>

<details><summary>RR.2</summary>

$\mathrm{MSE} = (\sigma^2 + \lambda^2\beta^2)/(1 + \lambda)^2 = (4 + \lambda^2)/(1 + \lambda)^2$: 4, 1.25, 0.8, 0.86. Optimal $\lambda^* = \sigma^2/\beta^2 = 4$, MSE $\sigma^2\beta^2/(\sigma^2 + \beta^2) = 0.8$, a fifth of least squares'.
</details>

<details><summary>RR.3</summary>

Least squares: $(1.474, -0.526)$. Ridge: $(X^\top X + 0.5I)^{-1}X^\top y = (0.542, 0.208)$. Both predictors correlate positively with $y$ (0.8 and above), but least squares, splitting a poorly determined difference, gives $x_2$ a negative coefficient. Ridge shrinks the badly-measured difference direction hardest and the sign comes back positive.
</details>

<details><summary>RR.4</summary>

Update $\beta_1 = S(1 - 0.9\beta_2, 0.3)$, $\beta_2 = S(0.8 - 0.9\beta_1, 0.3)$. From 0: $\beta_1 = 0.7$, then $\beta_2 = S(0.17, 0.3) = 0$, then $\beta_1 = 0.7$ again: converged at $(0.7, 0)$. KKT: for $j = 1$, $x_1^\top r = 1 - 0.7 = 0.3 = \lambda$ ✓; for $j = 2$, $|0.8 - 0.63| = 0.17 \le 0.3$ ✓.
</details>

<details><summary>RR.5</summary>

The ridge hat matrix is $X(X^\top X + \lambda I)^{-1}X^\top = UD(D^2 + \lambda)^{-1}DU^\top$, trace $\sum d_j^2/(d_j^2 + \lambda)$. Solve $\frac{190}{190 + \lambda} + \frac{10}{10 + \lambda} = 1.5$: $\lambda \approx 8.4$ (the text found 1.45 at $\lambda = 10$).
</details>

<details><summary>RR.6</summary>

$\|y - X\beta\|^2 + \|0 - \sqrt\lambda\beta\|^2 = \|y - X\beta\|^2 + \lambda\|\beta\|^2$, the ridge objective. So ridge is least squares with $p$ fake observations that pull each coefficient towards 0.
</details>

<details><summary>RR.7</summary>

The objective is $\frac12\|z_g - b\|^2 + \lambda\|b\|$. The solution is parallel to $z_g$ (any perpendicular component raises both terms), so $b = cz_g/\|z_g\|$ with $c \ge 0$ minimising $\frac12(\|z_g\| - c)^2 + \lambda c$: $c = (\|z_g\| - \lambda)_+$. With $\|z_g\| = 1$: $\lambda = 0.5$ gives $(0.3, 0.4)$; $\lambda = 1.2$ gives $(0, 0)$, the whole group dropped.
</details>

<details><summary>RR.8</summary>

In rotated coordinates $\mathbb E\|\hat\beta^R_\lambda - \beta\|^2 = \sum_j\frac{\sigma^2d_j^2 + \lambda^2\gamma_j^2}{(d_j^2 + \lambda)^2}$. Differentiate: $\sum_j\frac{2\lambda\gamma_j^2(d_j^2 + \lambda) - 2(\sigma^2d_j^2 + \lambda^2\gamma_j^2)}{(d_j^2 + \lambda)^3}$, which at $\lambda = 0$ is $-2\sigma^2\sum_jd_j^{-4} < 0$.
</details>

<details><summary>RR.9</summary>

$0 \in -X^\top(y - X\beta) + \lambda\,\partial\|\beta\|_1$, i.e. $x_j^\top(y - X\beta) = \lambda s_j$ with $s_j = \operatorname{sign}\beta_j$ if $\beta_j \ne 0$, $s_j \in [-1, 1]$ otherwise. At $\beta = 0$ this reads $|x_j^\top y| \le \lambda$ for all $j$. The objective is convex, so KKT is sufficient.
</details>

<details><summary>RR.10</summary>

For $b > 0$ the derivative $b - z + \lambda$ vanishes at $b = z - \lambda$, valid if $z > \lambda$. For $b < 0$, $b = z + \lambda$, valid if $z < -\lambda$. Otherwise neither applies and the minimum is at the kink $b = 0$, where the subgradient condition $z \in [-\lambda, \lambda]$ holds. Together: $S(z, \lambda)$.
</details>

<details><summary>RR.11</summary>

$\log p(\beta \mid y) = -\frac{1}{2\sigma^2}\|y - X\beta\|^2 - \frac{1}{2\tau^2}\|\beta\|^2 + c$, a quadratic in $\beta$ with Hessian $-(X^\top X/\sigma^2 + I/\tau^2)$. Setting the gradient to zero gives the mean (= mode) $(X^\top X + \frac{\sigma^2}{\tau^2}I)^{-1}X^\top y$, and the covariance is the inverse negative Hessian.
</details>

<details><summary>RR.12</summary>

The fit depends only on $\beta_1 + \beta_2 = s$, and $|\beta_1| + |\beta_2| \ge |s|$ with equality iff the signs agree, so any such split is optimal for the lasso. The elastic net adds $\frac{1-\alpha}{2}(\beta_1^2 + \beta_2^2)$, which for fixed sum is uniquely minimised by $\beta_1 = \beta_2 = s/2$.
</details>

<details><summary>RR.13</summary>

James–Stein's factor depends on $\|X\|^2$: it shrinks a lot when the data look like noise and little when the signal is large, i.e. it estimates the shrinkage from the data (an empirical-Bayes estimate of $\lambda$). Ridge's $\lambda$ is fixed; choosing it by cross-validation (or by marginal likelihood) plays the same role.
</details>

<details><summary>RR.14</summary>

Use `lasso_cd` and `cv_path` from `sims/regularised_regression.py`. In our run over 100 datasets (seeds 500–599), the 1-SE choice selected exactly $\{1, 2, 5\}$ in 40 of them and the CV minimum in only 13: the minimum is tuned for prediction and usually adds a small false positive or two. Neither is reliable at $n = 40$ with $\sigma = 3$; $\beta_2 = 1.5$ is sometimes dropped.
</details>

# Exercises — Choosing a loss

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### CL.1 🟢 One typo
For the data 2, 3, 5, 6, 9, 50, find the minimisers of the squared, absolute and worst-case losses.
Which is closest to the centre of the five honest points?

### CL.2 🟢 A delivery promise
Delivery times are 20 minutes plus an Exponential delay with mean 10. Which loss should a model
minimise to predict a time met 90% of the time? What is that time?

### CL.3 🟢 Adjusted R²
A model with $p = 5$ features fitted to $n = 50$ points has $R^2 = 0.40$. Compute the adjusted $R^2$,
$1 - (1 - R^2)\frac{n-1}{n-p-1}$. Why does adjusting make sense?

### CL.4 🟢 Read the noise model off the loss
Which noise densities make these losses maximum likelihood: $\rho(r) = \log(1 + r^2)$, $\rho(r) = r^4$,
and $\rho_\tau$, the pinball loss?

### CL.5 🟡 The pinball loss
Prove that $\sum_i\rho_\tau(y_i - c)$ is minimised by any $c$ with at most $\tau n$ data points below
it and at most $(1 - \tau)n$ above.

### CL.6 🟡 Ridge's sweet spot
For $\hat w_\lambda = \sum x_iy_i/(s + \lambda)$, derive the bias, the variance and $\lambda^\ast$.
Show that $\mathrm{MSE}(\lambda^\ast) = \sigma^2/(s + \lambda^\ast)$, and evaluate it for $s = 10$,
$\sigma = 2$, $w = 1$.

### CL.7 🟡 Huber in practice
Write the estimating equation of Huber's location estimator and the iteratively reweighted mean that
solves it. Find the estimate for 2, 3, 5, 6, 9, 50 with $\delta = 2$ and scale 1. What is the
breakdown point of the mean and of the median for five points?

### CL.8 🟡 Proper and improper
Show that the Brier score is strictly proper for a binary event and the absolute score is not. Which
is the score that a forecaster under absolute error reports when $p = 0.7$?

### CL.9 🟣 Gauss–Markov
Prove that for any vector $\mathbf c$, $\mathbf c^\top\hat{\mathbf w}_{\mathrm{LS}}$ has the smallest
variance among linear unbiased estimators of $\mathbf c^\top\mathbf w$.

### CL.10 🟣 The median's efficiency
Using the M-estimator asymptotic variance $\mathbb E\psi^2/(\mathbb E\psi')^2$, show that the sample
median has asymptotic variance $1/(4nf(0)^2)$ and relative efficiency $2/\pi$ against the mean under
Gaussian noise.

### CL.11 🟣 Bregman divergences target the mean
Prove that for any strictly convex differentiable $\phi$, $c \mapsto \mathbb ED_\phi(Y, c)$ is
minimised at $c = \mathbb EY$. Show that $\phi(y) = y\log y$ gives the Poisson deviance.

### CL.12 🔴 Surrogate losses
For each of the logistic, exponential, squared and hinge losses, find the minimiser $f^\ast(\eta)$ of
$\eta\phi(f) + (1 - \eta)\phi(-f)$. Check that each has the sign of $2\eta - 1$, and explain why an
SVM's scores are not probabilities.

### CL.13 🔴 When the median wins
Compute the asymptotic variance ratio $\operatorname{Var}(\text{mean})/\operatorname{Var}(\text{median})$
for Laplace and for $t_3$ noise.

### CL.14 🔁 R² is a cosine
Show that for least squares with an intercept, $R^2 = \operatorname{corr}(\mathbf y, \hat{\mathbf y})^2$,
using the projection picture of
<a href="/math/linalg/least-squares-projection/">least squares as projection</a>. Show by example that
it can fail without an intercept.

### CL.15 💻 The race
Simulate 25 measurements of a centre under Gaussian, Laplace, $t_3$ and 10%-contaminated noise.
Compare the standard deviations of the mean, the median and Huber's estimate over many datasets.

---

## Solutions

<details><summary>CL.1</summary>

Mean 12.5, median 5.5 and midrange 26. The honest centre is 5, and the median is closest. It moved
by half a step because the outlier counts only as "one more point above".

</details>

<details><summary>CL.2</summary>

The pinball loss with $\tau = 0.9$. The 0.9-quantile solves $1 - e^{-(t - 20)/10} = 0.9$, so
$t = 20 + 10\ln 10 = 43.0$ minutes. The mean, 30, would be met only $1 - e^{-1} = 63\%$ of the time.

</details>

<details><summary>CL.3</summary>

$1 - 0.6 \times 49/44 = 0.332$. Training $R^2$ can only rise as features are added, even useless
ones. The adjustment replaces SSE/$n$ and SST/$n$ by the unbiased variance estimates
SSE/$(n - p - 1)$ and SST/$(n - 1)$, so a feature must reduce the residual variance by enough to pay
for its degree of freedom.

</details>

<details><summary>CL.4</summary>

$e^{-\log(1 + r^2)} = 1/(1 + r^2)$ is the Cauchy density, so the loss is robust: its influence
$2r/(1 + r^2)$ goes to 0 for far points. $e^{-r^4}$ has lighter tails than a Gaussian, so it chases
outliers even harder. The pinball loss corresponds to the asymmetric Laplace density
$\propto e^{-\rho_\tau(r)}$.

</details>

<details><summary>CL.5</summary>

The function is convex and piecewise linear. Between data points its slope is
$(1-\tau)\#\{y_i < c\} - \tau\#\{y_i > c\}$. Moving right past a point changes the slope from
$\le 0$ to $\ge 0$ exactly when $\#\{y_i < c\} \le \tau n$ and $\#\{y_i > c\} \le (1 - \tau)n$ hold
on the appropriate sides, which is the stated condition.

</details>

<details><summary>CL.6</summary>

$\mathbb E\hat w_\lambda = \frac{s}{s + \lambda}w$, so the bias is $-\frac{\lambda w}{s + \lambda}$.
The variance is $\frac{\sigma^2s}{(s + \lambda)^2}$. See section 7, "Bias for variance", for
$\lambda^\ast = \sigma^2/w^2$. Substituting $\lambda^\ast w^2 = \sigma^2$,
$\mathrm{MSE} = \frac{\lambda^{\ast2}w^2 + \sigma^2s}{(s + \lambda^\ast)^2} = \frac{\sigma^2(\lambda^\ast + s)}{(s + \lambda^\ast)^2} = \frac{\sigma^2}{s + \lambda^\ast}$.
Here $\lambda^\ast = 4$ and the MSE is $4/14 = 0.286$, against 0.400 for least squares.

</details>

<details><summary>CL.7</summary>

The equation is $\sum_i\psi(y_i - c) = 0$ with $\psi(r) = \operatorname{clip}(r, -\delta, \delta)$.
Writing $\psi(r) = w(r)r$ with $w(r) = \min(1, \delta/|r|)$, it says $c = \sum w_iy_i/\sum w_i$, which is
iterated from the median. The estimate converges to 5.50. There the points 2, 3, 9 and 50 are more than 2 from the
centre, so each pulls with the capped force 2: two pull left and two right. The points 5 and 6 pull
with $-0.5$ and $+0.5$, so the forces balance. The 50 counts no more than the 9. For five points the mean breaks with one bad point
(breakdown 0). The median survives two and breaks with three.

</details>

<details><summary>CL.8</summary>

$\mathbb E_p(Y - q)^2 = p(1 - q)^2 + (1 - p)q^2 = p(1-p) + (p - q)^2$, uniquely minimised at $q = p$.
$\mathbb E_p|Y - q| = p(1 - q) + (1 - p)q = p + (1 - 2p)q$ is linear in $q$. For $p = 0.7$ its slope
is $-0.4$, so the best report is $q = 1$.

</details>

<details><summary>CL.9</summary>

See section 7, "The Gauss–Markov theorem". Any linear unbiased estimator of $\mathbf c^\top\mathbf w$
is $\mathbf a^\top\mathbf y$ with $X^\top\mathbf a = \mathbf c$. Write
$\mathbf a = X(X^\top X)^{-1}\mathbf c + \mathbf d$ with $X^\top\mathbf d = 0$. The two parts are
orthogonal, so $\operatorname{Var} = \sigma^2(\mathbf c^\top(X^\top X)^{-1}\mathbf c + \lVert\mathbf d\rVert^2)$,
which is smallest at $\mathbf d = 0$.

</details>

<details><summary>CL.10</summary>

With $\psi = \operatorname{sign}$, $\mathbb E\psi^2 = 1$. The function
$\lambda(t) = \mathbb E\operatorname{sign}(\varepsilon - t) = 1 - 2F(t)$ has $\lambda'(0) = -2f(0)$, which
plays the role of $-\mathbb E\psi'$. So the variance is $1/(4nf(0)^2)$. For $N(0, \sigma^2)$,
$f(0)^2 = 1/(2\pi\sigma^2)$, which gives $\pi\sigma^2/(2n)$. The efficiency is
$(\sigma^2/n)/(\pi\sigma^2/2n) = 2/\pi$.

</details>

<details><summary>CL.11</summary>

See section 7, "Targets". For $\phi(y) = y\log y$, $\phi'(c) = \log c + 1$, so
$D_\phi(y, c) = y\log y - c\log c - (\log c + 1)(y - c) = y\log(y/c) - y + c$, the Poisson deviance
(up to a factor of 2).

</details>

<details><summary>CL.12</summary>

Set the derivative of the pointwise risk to zero. Logistic: $\eta\sigma(-f) = (1-\eta)\sigma(f)$ gives
$f^\ast = \log\frac{\eta}{1-\eta}$. Exponential: $\eta e^{-f} = (1-\eta)e^f$ gives half that. Squared:
$-\eta(1-f) + (1-\eta)(1+f) = 0$ gives $f^\ast = 2\eta - 1$. Hinge: the risk is piecewise linear with
minimum at $f = 1$ if $\eta > 1/2$ and $f = -1$ if $\eta < 1/2$. All have the sign of $2\eta - 1$.
The hinge minimiser takes only two values, so it can't be inverted to recover $\eta$: an SVM finds the
decision boundary, not the probability. To get probabilities, fit a calibration map (Platt scaling)
on held-out data.

</details>

<details><summary>CL.13</summary>

Laplace with scale $b$: $\operatorname{Var}\varepsilon = 2b^2$ and $f(0) = 1/(2b)$, so the median's
asymptotic variance is $b^2/n$ and the ratio is 2. For $t_3$: $\operatorname{Var}\varepsilon = 3$ and
$f(0) = \frac{\Gamma(2)}{\sqrt{3\pi}\,\Gamma(3/2)} = 0.368$, so the median's variance is $1.85/n$ and
the ratio is 1.62. At $n = 25$ the simulation gives 1.54 and 1.64.

</details>

<details><summary>CL.14</summary>

See section 7, "R² and what it measures". In the simulation with 40 points and an intercept, both
sides equal 0.532. Without an intercept and with $\mathbf y$ shifted by 5, $R^2 = -3.40$ while
$\operatorname{corr}^2 = 0.466$: the fit is forced through the origin, which is worse than predicting
$\bar y$.

</details>

<details><summary>CL.15</summary>

| Noise | mean | median | Huber |
|---|---|---|---|
| Gaussian | 0.199 | 0.249 | 0.204 |
| Laplace | 0.202 | 0.163 | 0.183 |
| $t_3$ | 0.353 | 0.275 | 0.251 |
| contaminated | 0.655 | 0.274 | 0.244 |

The ratios match the asymptotic theory already at $n = 25$.

</details>

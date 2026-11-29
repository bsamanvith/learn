# Exercises — Model selection: cross-validation, AIC and BIC

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### MS.1 🟢 Optimism in numbers
A regression with $n = 40$ and $p = 8$ has training MSE 2.0. Assuming the model is correct, estimate $\sigma^2$ and the expected in-sample prediction MSE.

### MS.2 🟢 AIC and BIC disagree
With $n = 100$, model 1 has log-likelihood $-120$ with 2 parameters; model 2 has $-117$ with 4. Which does AIC prefer? BIC?

### MS.3 🟢 Mallows' Cp
With $n = 50$ and $\hat\sigma^2 = 4$ from the largest model, model A ($p = 3$) has RSS 230 and model B ($p = 6$) has RSS 200. Compute $C_p = \mathrm{RSS}/n + 2p\hat\sigma^2/n$ for both. Which is chosen? Would BIC (using $n\log(\mathrm{RSS}/n) + (p+1)\log n$) agree?

### MS.4 🟡 Akaike weights
Three models have AIC differences 0, 1.5 and 4 from the best. Compute the Akaike weights $w_m \propto e^{-\Delta_m/2}$. How would you use them to predict?

### MS.5 🟡 The LOOCV shortcut
Prove $y_i - \hat f^{-i}(x_i) = e_i/(1 - h_{ii})$ for least squares. (Hint: the Sherman–Morrison formula for $(X^\top X - x_ix_i^\top)^{-1}$, or show that adding the point $(x_i, \hat f^{-i}(x_i))$ to the reduced data leaves the fit unchanged.)

### MS.6 🟡 Degrees of freedom of ridge
For ridge regression $\hat y = X(X^\top X + \lambda I)^{-1}X^\top y$, show the effective degrees of freedom are $\sum_j\frac{d_j^2}{d_j^2 + \lambda}$, with $d_j$ the singular values of $X$. What are the limits as $\lambda \to 0$ and $\lambda \to \infty$?

### MS.7 🟡 Doing CV wrong
With $n = 50$ samples, 5,000 noise features and a balanced random binary label, a researcher picks the 100 features most correlated with the label using all the data, then reports 5-fold CV error of a classifier on those 100. What error do they find, roughly, and what is the true error? Describe the correct procedure.

### MS.8 🟡 The winner's curse
Ten effects are estimated independently as $Z_j \sim N(\theta_j, 1)$ with all $\theta_j = 0$. You report the largest $|Z_j|$ and its naive 95% interval. Show the coverage is $(2\Phi(1.96) - 1)^{10} = 0.95^{10}$, about 0.60.

### MS.9 🟣 Optimism for linear smoothers
Prove $\mathbb E\|y^* - \hat y\|^2 - \mathbb E\|y - \hat y\|^2 = 2\sigma^2\operatorname{tr}H$ for $\hat y = Hy$, $H$ fixed.

### MS.10 🟣 BIC from Laplace's method
For a one-parameter model, use a second-order expansion of $\ell_n$ around $\hat\theta$ to show $\log\int e^{\ell_n(\theta)}\pi(\theta)\,d\theta = \ell_n(\hat\theta) - \frac12\log n + O_P(1)$.

### MS.11 🟣 AIC is not consistent
Two nested Gaussian regressions differ by one coefficient that is truly zero. Show that AIC chooses the larger model with probability tending to $P(\chi^2_1 > 2) = 0.157$, and BIC with probability tending to 0.

### MS.12 🔴 AIC and LOOCV
For a Gaussian linear model with known $\sigma^2$, show that LOOCV and $C_p$ differ by $O_P(1/n^2)$ when the leverages are all $O(1/n)$. (Hint: expand $(1 - h_{ii})^{-2}$.)

### MS.13 🔁 Robust standard errors meet AIC
In MLE asymptotics, the sandwich $J^{-1}KJ^{-1}$ replaced $J^{-1}$ under misspecification. Show that the same matrices give Takeuchi's penalty $\operatorname{tr}(J^{-1}K)$ in place of $p$, and compute it for a Poisson model fitted to counts with variance/mean ratio 2.5.

### MS.14 💻 Freedman's paradox
Reproduce the hook: $n = 100$, 50 noise predictors, screen at $p < 0.25$, refit. Over 1,000 runs, record the overall $F$-test $p$-value and the number of coefficients with $p < 0.05$. Then add sample splitting (screen on 50, refit on the other 50) and show the $F$-test's $p$-values become uniform.

---

## Solutions

<details><summary>MS.1</summary>

$\mathbb E[\text{train}] = \sigma^2(1 - p/n)$, so $\hat\sigma^2 = 2.0/(1 - 0.2) = 2.5$. Expected in-sample prediction MSE $\sigma^2(1 + p/n) = 2.5 \times 1.2 = 3.0$: 50% above the training error.
</details>

<details><summary>MS.2</summary>

AIC: $240 + 4 = 244$ versus $234 + 8 = 242$: model 2. BIC: $240 + 2\log 100 = 249.2$ versus $234 + 4\log 100 = 252.4$: model 1. A gain of 3 in log-likelihood for 2 extra parameters passes AIC's bar of 2 but not BIC's $\log(100) = 4.6$.
</details>

<details><summary>MS.3</summary>

$C_p$: A $= 4.6 + 0.48 = 5.08$, B $= 4.0 + 0.96 = 4.96$: B. BIC: A $= 50\log 4.6 + 4\log 50 = 92.0$, B $= 50\log 4 + 7\log 50 = 96.7$: A. BIC's heavier penalty prefers the smaller model.
</details>

<details><summary>MS.4</summary>

$e^0, e^{-0.75}, e^{-2} = 1, 0.472, 0.135$; normalised $0.62, 0.29, 0.08$. Predict with the weighted average of the three models' predictions (model averaging), which accounts for uncertainty about which model is right instead of betting everything on the first.
</details>

<details><summary>MS.5</summary>

Let $\tilde y$ equal $y$ except $\tilde y_i = \hat f^{-i}(x_i)$. The fit to the reduced data also fits $\tilde y$ perfectly at point $i$, so it minimises $\|\tilde y - X\beta\|^2$ too: $\hat f^{-i} = H\tilde y$. Then $\hat f^{-i}(x_i) = \sum_jh_{ij}\tilde y_j = \hat y_i - h_{ii}y_i + h_{ii}\hat f^{-i}(x_i)$. Rearranging: $\hat f^{-i}(x_i)(1 - h_{ii}) = \hat y_i - h_{ii}y_i$, so $y_i - \hat f^{-i}(x_i) = \frac{y_i - \hat y_i}{1 - h_{ii}}$.
</details>

<details><summary>MS.6</summary>

With $X = UDV^\top$, $H_\lambda = UD(D^2 + \lambda I)^{-1}DU^\top$, whose trace is $\sum_jd_j^2/(d_j^2 + \lambda)$. As $\lambda \to 0$ it tends to the rank $p$ (least squares); as $\lambda \to \infty$ to 0 (everything shrunk away). Each direction counts as a fraction of a parameter according to how much ridge shrinks it.
</details>

<details><summary>MS.7</summary>

They will find a CV error far below 50% (Hastie, Tibshirani and Friedman report about 3% in a similar setup), because the 100 features were chosen for their correlation with the labels in all 50 samples, including each held-out fold. The true error is 50%: the features are noise. Correct procedure: within each fold, choose the 100 features using only the training part, fit, and evaluate on the held-out part. (Hastie, Tibshirani and Friedman, §7.10.2.)
</details>

<details><summary>MS.8</summary>

The interval for the winner covers 0 iff $\max_j|Z_j| < 1.96$, iff every $|Z_j| < 1.96$, which has probability $0.95^{10} = 0.599$. Selection picks the estimate most inflated by noise.
</details>

<details><summary>MS.9</summary>

See section 7: $\mathbb E\|y^* - \hat y\|^2 = n\sigma^2 + \mathbb E\|\mu - \hat y\|^2$ by independence; $\mathbb E\|y - \hat y\|^2 = n\sigma^2 + \mathbb E\|\mu - \hat y\|^2 - 2\mathbb E[\varepsilon^\top(H\varepsilon + H\mu - \mu)] = \dots - 2\sigma^2\operatorname{tr}H$.
</details>

<details><summary>MS.10</summary>

$\ell_n(\theta) \approx \ell_n(\hat\theta) - \frac12\hat J_n(\theta - \hat\theta)^2$ with $\hat J_n = -\ell_n''(\hat\theta) \approx nI$. Then $\int e^{\ell_n}\pi \approx e^{\ell_n(\hat\theta)}\pi(\hat\theta)\sqrt{2\pi/\hat J_n}$, whose log is $\ell_n(\hat\theta) - \frac12\log n + \big[\log\pi(\hat\theta) + \frac12\log(2\pi/I)\big]$, the bracket being $O_P(1)$.
</details>

<details><summary>MS.11</summary>

AIC picks the larger model iff $2(\ell_1 - \ell_0) > 2$. Under the null, $2(\ell_1 - \ell_0) \rightsquigarrow \chi^2_1$ (Wilks), so the probability tends to $P(\chi^2_1 > 2) = 0.157$. BIC needs $2(\ell_1 - \ell_0) > \log n \to \infty$, a probability tending to 0.
</details>

<details><summary>MS.12</summary>

$(1 - h_{ii})^{-2} = 1 + 2h_{ii} + O(h_{ii}^2)$, so $\mathrm{LOOCV} = \frac1n\sum e_i^2 + \frac2n\sum h_{ii}e_i^2 + O_P(n^{-2})$. Replacing $e_i^2$ by its mean $\sigma^2(1 - h_{ii}) \approx \sigma^2$ in the middle term gives $\frac{2\sigma^2}{n}\sum h_{ii} = \frac{2p\sigma^2}{n}$, the $C_p$ penalty; the replacement error is of smaller order.
</details>

<details><summary>MS.13</summary>

The optimism of $\frac1n\ell_n(\hat\theta)$ is $\frac1n\operatorname{tr}(J^{-1}K)$ in general; it equals $p/n$ only when $K = J$. For the Poisson model, $J = 1/\mu$ and $K = v/\mu^2$, so $\operatorname{tr}(J^{-1}K) = v/\mu = 2.5$: the one-parameter model should be penalised as if it had 2.5 parameters.
</details>

<details><summary>MS.14</summary>

```python
import numpy as np
from scipy import stats
def fit(X, y):
    n, p = X.shape; b, *_ = np.linalg.lstsq(X, y, rcond=None); e = y - X @ b; s2 = e @ e / (n - p)
    se = np.sqrt(s2 * np.diag(np.linalg.inv(X.T @ X))); return b, 2 * stats.t.sf(abs(b / se), n - p), e @ e
def F_p(X, y):
    n, q = X.shape[0], X.shape[1] - 1; rss = fit(X, y)[2]; tss = ((y - y.mean())**2).sum()
    return stats.f.sf(((tss - rss) / q) / (rss / (n - q - 1)), q, n - q - 1)
rng = np.random.default_rng(0); same, split = [], []
for _ in range(1000):
    X = rng.normal(size=(100, 50)); y = rng.normal(size=100); one = np.ones((100, 1))
    keep = np.where(fit(np.c_[one, X], y)[1][1:] < .25)[0]
    if len(keep): same.append(F_p(np.c_[one, X[:, keep]], y))
    keep = np.where(fit(np.c_[one[:50], X[:50]][:, :26], y[:50])[1][1:] < .25)[0]   # screen 25 on the first half
    if len(keep): split.append(F_p(np.c_[one[50:], X[50:, keep]], y[50:]))
print(np.mean(np.array(same) < .05), np.mean(np.array(split) < .05))
```
On the same data the $F$-test rejects about 94% of the time; with splitting about 5%, as it should. (With 50 observations per half you can't screen all 50 predictors at once, so the sketch screens 25; any screening rule works as long as the second half is untouched.)
</details>

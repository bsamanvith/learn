# Exercises — Linear models: Gauss–Markov and inference

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### LM.1 🟢 Simple regression
Show that for $y_i = \beta_0 + \beta_1x_i + \varepsilon_i$, $\hat\beta_1 = S_{xy}/S_{xx}$ and $\operatorname{Var}\hat\beta_1 = \sigma^2/S_{xx}$. How should you choose 10 design points in $[0, 1]$ to estimate the slope as precisely as possible? What's the catch?

### LM.2 🟢 Leverage
For simple regression, show $h_{ii} = \frac1n + \frac{(x_i - \bar x)^2}{S_{xx}}$. Which points have the most leverage?

### LM.3 🟢 Reading output
A regression with $n = 24$ and $p = 4$ reports $\hat\beta_2 = 1.8$ with SE 0.75. Give a 95% interval ($t_{20, 0.975} = 2.086$) and the two-sided p-value for $\beta_2 = 0$, roughly.

### LM.4 🟡 Residuals sum to zero
Show that if $X$ contains a column of ones then $\sum_i e_i = 0$, and that $\sum_i \hat y_i e_i = 0$. Derive $\mathrm{TSS} = \mathrm{ESS} + \mathrm{RSS}$.

### LM.5 🟡 Variance of a residual
Show $\operatorname{Var}e_i = \sigma^2(1 - h_{ii})$ and $\operatorname{Cov}(e_i, e_j) = -\sigma^2h_{ij}$. Why does this make raw residuals bad at detecting outliers at high-leverage points?

### LM.6 🟡 F from R²
Show that the $F$-statistic for "all slopes are zero" is $\frac{R^2/(p-1)}{(1 - R^2)/(n-p)}$. For $n = 50$, $p = 4$, find the smallest $R^2$ that is significant at 5% ($F_{3,46,0.95} = 2.807$).

### LM.7 🟣 Frisch–Waugh–Lovell
Prove that the coefficient of $x_j$ in the full regression equals the slope of the regression of $(I - H_{-j})y$ on $(I - H_{-j})x_j$. Use it to explain "controlling for" a variable.

### LM.8 🟣 Gauss–Markov for a contrast
Prove directly that among all linear unbiased estimators $a^\top y$ of $c^\top\beta$, the one with least variance is $c^\top\hat\beta$, by minimising $\|a\|^2$ subject to $X^\top a = c$.

### LM.9 🟡 VIF
In a regression with three predictors, regressing $x_1$ on $x_2, x_3$ gives $R^2 = 0.9$. By what factor is the SE of $\hat\beta_1$ inflated compared with uncorrelated predictors? How many times more data would you need to get the same SE without the correlation?

### LM.10 🟡 An omitted variable
The truth is $y = \beta_1x_1 + \beta_2x_2 + \varepsilon$ but you regress $y$ on $x_1$ alone. Show $\mathbb E\tilde\beta_1 = \beta_1 + \beta_2\frac{S_{x_1x_2}}{S_{x_1x_1}}$. When is the short regression unbiased?

### LM.11 🔴 Adding a useless predictor
Show that adding a predictor never decreases $R^2$, and find $\mathbb E R^2$ when $y$ is pure noise and there are $p - 1$ random predictors. Why is adjusted $R^2$ defined as $1 - \frac{\mathrm{RSS}/(n-p)}{\mathrm{TSS}/(n-1)}$?

### LM.12 🟣 Prediction intervals
Show that a new observation $y_0 = x_0^\top\beta + \varepsilon_0$ satisfies $\frac{y_0 - x_0^\top\hat\beta}{s\sqrt{1 + x_0^\top(X^\top X)^{-1}x_0}} \sim t_{n-p}$ in the normal model. What does the interval tend to as $n \to \infty$?

### LM.13 🔁 Paired comparison as a regression
Two models answer the same 500 benchmark questions (the hook of <a href="/math/statistics/confidence-and-testing/">confidence intervals and tests</a>). Write the comparison as a linear model with question fixed effects and a model indicator. Show that the $t$-test for the indicator is the paired $t$-test.

### LM.14 💻 Heteroscedasticity
Simulate $y = 1 + 0.7x + \varepsilon$ with $x \in \{1, \dots, 8\}$ repeated 5 times and $\operatorname{SD}(\varepsilon) = x/4$. Compare the coverage of the 95% interval for the slope using (a) the usual SE, (b) White's sandwich SE, (c) weighted least squares.

---

## Solutions

<details><summary>LM.1</summary>

Centre: $\hat\beta_1 = \sum(x_i - \bar x)y_i/S_{xx} = S_{xy}/S_{xx}$, a linear combination of the $y_i$ with coefficients $(x_i - \bar x)/S_{xx}$, so $\operatorname{Var} = \sigma^2\sum(x_i - \bar x)^2/S_{xx}^2 = \sigma^2/S_{xx}$. To maximise $S_{xx}$ put five points at 0 and five at 1 ($S_{xx} = 2.5$, against 0.92 for equal spacing). The catch: with only two distinct $x$ values you can't check whether the relationship is linear.

</details>

<details><summary>LM.2</summary>

$H = X(X^\top X)^{-1}X^\top$ with rows $(1, x_i)$. $(X^\top X)^{-1} = \frac{1}{nS_{xx}}\begin{pmatrix}\sum x^2 & -\sum x \\ -\sum x & n\end{pmatrix}$, so $h_{ii} = \frac{\sum x^2 - 2x_i\sum x + nx_i^2}{nS_{xx}} = \frac{S_{xx} + n(x_i - \bar x)^2}{nS_{xx}}$. The points far from $\bar x$ have the most leverage.

</details>

<details><summary>LM.3</summary>

$1.8 \pm 2.086 \times 0.75 = 1.8 \pm 1.56 = (0.24, 3.36)$. $t = 2.4$ on 20 df gives $p \approx 0.026$.

</details>

<details><summary>LM.4</summary>

$X^\top e = 0$, and the row of $X^\top$ for the ones column gives $\sum e_i = 0$. $\hat y^\top e = \hat\beta^\top X^\top e = 0$. Then $y - \bar y\mathbf 1 = (\hat y - \bar y\mathbf 1) + e$, the two pieces are orthogonal (since $e \perp \hat y$ and $e \perp \mathbf 1$), and Pythagoras gives TSS = ESS + RSS.

</details>

<details><summary>LM.5</summary>

$e = (I - H)\varepsilon$, so $\operatorname{Cov}e = \sigma^2(I - H)(I - H)^\top = \sigma^2(I - H)$. The diagonal is $\sigma^2(1 - h_{ii})$, the off-diagonal $-\sigma^2h_{ij}$. A point with $h_{ii}$ near 1 forces the fit through itself and has a residual near 0, even if it's an outlier; standardise by $\sqrt{1 - h_{ii}}$, or better use leave-one-out (studentised) residuals.

</details>

<details><summary>LM.6</summary>

$\mathrm{RSS}_0 = \mathrm{TSS}$, $\mathrm{RSS}_1 = (1 - R^2)\mathrm{TSS}$, $q = p - 1$: $F = \frac{R^2\mathrm{TSS}/(p-1)}{(1-R^2)\mathrm{TSS}/(n-p)}$. Solve $\frac{R^2/3}{(1 - R^2)/46} = 2.807$: $R^2/(1 - R^2) = 0.1831$, $R^2 = 0.155$.

</details>

<details><summary>LM.7</summary>

Write $y = X_{-j}\hat\beta_{-j} + x_j\hat\beta_j + e$ (the full fit). Multiply by $M = I - H_{-j}$: $My = Mx_j\hat\beta_j + Me$, and $Me = e$ because $e \perp \mathcal C(X) \supseteq \mathcal C(X_{-j})$. Then $(Mx_j)^\top My = \|Mx_j\|^2\hat\beta_j + (Mx_j)^\top e$, and $(Mx_j)^\top e = x_j^\top Me = x_j^\top e = 0$. So $\hat\beta_j = (Mx_j)^\top(My)/\|Mx_j\|^2$. "Controlling for" $X_{-j}$ means removing from both $y$ and $x_j$ the parts that $X_{-j}$ explains linearly, and regressing what's left.

</details>

<details><summary>LM.8</summary>

$\mathbb E a^\top y = a^\top X\beta = c^\top\beta$ for all $\beta$ iff $X^\top a = c$. The variance is $\sigma^2\|a\|^2$. The minimum-norm solution of $X^\top a = c$ is the one in the row space of $X^\top$, i.e. $a = X(X^\top X)^{-1}c$ (any other solution adds a component orthogonal to $\mathcal C(X)$, which only adds length). Then $a^\top y = c^\top(X^\top X)^{-1}X^\top y = c^\top\hat\beta$.

</details>

<details><summary>LM.9</summary>

VIF $= 1/(1 - 0.9) = 10$, so the SE is $\sqrt{10} = 3.16$ times larger. Variance scales like $1/n$, so you'd need 10 times as much data to compensate.

</details>

<details><summary>LM.10</summary>

$\tilde\beta_1 = \frac{\sum(x_{1i} - \bar x_1)y_i}{S_{x_1x_1}}$, and $\mathbb E y_i = \beta_1x_{1i} + \beta_2x_{2i}$ (with centred variables), giving $\beta_1 + \beta_2S_{x_1x_2}/S_{x_1x_1}$. Unbiased iff $\beta_2 = 0$ or $x_1$ and $x_2$ are uncorrelated in the sample. This omitted-variable bias is confounding in regression language.

</details>

<details><summary>LM.11</summary>

The bigger model's least-squares fit can always reproduce the smaller one's (set the new coefficient to 0), so RSS can't increase. For pure noise, $\mathrm{ESS}/\sigma^2 \sim \chi^2_{p-1}$ and $\mathrm{RSS}/\sigma^2 \sim \chi^2_{n-p}$, independent, so $R^2 \sim \mathrm{Beta}(\frac{p-1}{2}, \frac{n-p}{2})$ with mean $\frac{p-1}{n-1}$. Adjusted $R^2$ uses unbiased variance estimates in numerator and denominator, so its expectation is about 0 for pure noise.

</details>

<details><summary>LM.12</summary>

$y_0 - x_0^\top\hat\beta = \varepsilon_0 - x_0^\top(\hat\beta - \beta)$, a sum of independent normals with variance $\sigma^2(1 + x_0^\top(X^\top X)^{-1}x_0)$, independent of $s^2$ (because $\varepsilon_0$ is new and $\hat\beta \perp \mathrm{RSS}$). Divide by $s$ to get $t_{n-p}$. As $n \to \infty$, $x_0^\top(X^\top X)^{-1}x_0 \to 0$ and $s \to \sigma$, so the interval tends to $x_0^\top\beta \pm 1.96\sigma$: estimation error vanishes, but the noise in the new observation never does.

</details>

<details><summary>LM.13</summary>

Model $y_{iq} = \alpha_q + \delta\cdot\mathbf 1\{i = A\} + \varepsilon_{iq}$ for question $q$ and model $i$. By Frisch–Waugh–Lovell, residualising on the question effects replaces each $y_{iq}$ by its deviation from the question mean, so $\hat\delta = \bar D$, the mean of the per-question differences $D_q = y_{Aq} - y_{Bq}$, and the residual variance estimates $\operatorname{Var}D/2$ with $500 - 1$ degrees of freedom. The $t$-statistic is $\bar D/(s_D/\sqrt{500})$: the paired $t$-test.

</details>

<details><summary>LM.14</summary>

```python
import numpy as np
from scipy import stats
rng = np.random.default_rng(0)
x = np.tile(np.arange(1, 9), 5).astype(float); n = len(x); X = np.c_[np.ones(n), x]; sd = x / 4
XtXi = np.linalg.inv(X.T @ X); W = np.diag(1 / sd**2); A = np.linalg.inv(X.T @ W @ X)
cov = {"usual": 0, "sandwich": 0, "wls": 0}; q = stats.t.ppf(0.975, n - 2); R = 20000
for _ in range(R):
    y = 1 + 0.7 * x + rng.normal(0, sd)
    b = XtXi @ X.T @ y; e = y - X @ b; s2 = e @ e / (n - 2)
    se_u = np.sqrt(s2 * XtXi[1, 1])
    se_h = np.sqrt((XtXi @ (X.T * e**2) @ X @ XtXi)[1, 1])
    bw = A @ X.T @ W @ y; ew = (y - X @ bw) / sd; se_w = np.sqrt(ew @ ew / (n - 2) * A[1, 1])
    cov["usual"] += abs(b[1] - 0.7) <= q * se_u
    cov["sandwich"] += abs(b[1] - 0.7) <= q * se_h
    cov["wls"] += abs(bw[1] - 0.7) <= q * se_w
print({k: v / R for k, v in cov.items()})
```

The usual interval under-covers (0.933). White's sandwich is no better at $n = 40$ (0.928): it is only right asymptotically and is biased downward in small samples, which the HC3 variant (dividing each $e_i^2$ by $(1 - h_{ii})^2$) largely fixes. WLS covers 0.951 with a narrower interval, because it is the BLUE when the variances are known.

</details>

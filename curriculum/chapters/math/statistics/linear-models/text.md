# Linear models: Gauss–Markov and inference

Least squares, seen as geometry, is the projection of a data vector onto a subspace
(<Ref to="math/linalg/least-squares-projection">least squares as projection</Ref>). Seen as
statistics, it's an estimator in a model with noise, and we can ask the usual questions of it: is it
unbiased, how variable is it, is it the best, and how do we put error bars on what it reports? This
chapter answers all four for the linear model $y = X\beta + \varepsilon$. The answers are among the
most used results in statistics: the Gauss–Markov theorem, the exact $t$- and $F$-tests under
Gaussian errors, and the variance inflation that collinear predictors cause. Every proof is the same
proof underneath: orthogonal projections onto orthogonal subspaces, and the rotation invariance of
the Gaussian from <Ref to="math/statistics/sampling-distributions">sampling distributions</Ref>.

## 1. Hook: two useless predictors that aren't

You regress $y$ on two predictors from 40 observations and get

| | estimate | SE | $t$ | $p$ |
|---|---|---|---|---|
| intercept | 1.098 | 0.183 | 5.99 | $< 0.001$ |
| $x_1$ | 0.966 | 1.110 | 0.87 | 0.39 |
| $x_2$ | 0.178 | 1.065 | 0.17 | 0.87 |

Neither slope is significant. But the $F$-test that both slopes are zero gives $F = 14.6$ on
$(2, 37)$ degrees of freedom, $p = 2 \times 10^{-5}$, and $R^2 = 0.44$; regressing $y$ on $x_1$
alone gives slope 1.15 with $t = 5.5$, and on $x_2$ alone 1.09 with $t = 5.4$. The predictors have
correlation 0.98. The data say clearly that $y$ rises with $x_1 + x_2$ (that sum's coefficient is
estimated at 1.145 with SE 0.214), and almost nothing about how to divide the effect between them.
Section 7 shows exactly how much collinearity costs, and why each $t$-test and the $F$-test answer
different questions.

## 2. Intuition: one projection, two orthogonal pieces

Think of $y$ as a point in $\mathbb R^n$ and the columns of $X$ as spanning a $p$-dimensional
subspace $\mathcal C(X)$. The model says the mean $X\beta$ lies in that subspace and the noise
$\varepsilon$ points in a random direction, the same spread in every direction (that's
$\operatorname{Cov}\varepsilon = \sigma^2 I$). Least squares drops a perpendicular from $y$ to the
subspace. The foot is $\hat y = Hy$; the perpendicular is the residual $e$.

The noise splits into two orthogonal pieces: a $p$-dimensional piece inside $\mathcal C(X)$, which
jiggles $\hat y$ (and so $\hat\beta$), and an $(n - p)$-dimensional piece outside it, which is the
residual. Because the noise is spherical, the two pieces are uncorrelated, and if it's Gaussian,
independent. So the residual measures the noise level without being contaminated by the fit, and
it has $n - p$ dimensions' worth of information about $\sigma^2$. The $t$-statistic is the fit's
piece in one direction divided by the residual's average size. The $F$-statistic compares a
$q$-dimensional piece with the residual. That is the whole theory.

## 3. Definitions

- **The linear model.** $y = X\beta + \varepsilon$, with $y \in \mathbb R^n$ observed, $X \in
  \mathbb R^{n \times p}$ fixed (or conditioned on) with full column rank $p < n$,
  $\beta \in \mathbb R^p$ unknown, and errors with $\mathbb E\varepsilon = 0$,
  $\operatorname{Cov}\varepsilon = \sigma^2 I_n$. The **normal linear model** adds
  $\varepsilon \sim N(0, \sigma^2 I_n)$.
- **OLS**: $\hat\beta = \arg\min_b\|y - Xb\|^2 = (X^\top X)^{-1}X^\top y$. **Fitted values**
  $\hat y = X\hat\beta = Hy$ with the **hat matrix** $H = X(X^\top X)^{-1}X^\top$. **Residuals**
  $e = y - \hat y = (I - H)y$. **Residual sum of squares** $\mathrm{RSS} = \|e\|^2$.
- **Leverage** of observation $i$: $h_{ii}$, the $i$-th diagonal entry of $H$.
- $s^2 = \mathrm{RSS}/(n - p)$; the **standard error** of $\hat\beta_j$ is
  $\widehat{\mathrm{se}}_j = s\sqrt{[(X^\top X)^{-1}]_{jj}}$.
- $R^2 = 1 - \mathrm{RSS}/\mathrm{TSS}$ with $\mathrm{TSS} = \|y - \bar y\mathbf 1\|^2$, when $X$
  contains an intercept.
- A **linear hypothesis** is $H_0: R\beta = r$ for a $q \times p$ matrix $R$ of rank $q$.
- An estimator $\tilde\beta$ is **linear unbiased** if $\tilde\beta = Ay$ for a fixed $A$ and
  $\mathbb E\tilde\beta = \beta$ for all $\beta$. It's **BLUE** if its covariance is smallest (in
  the positive semidefinite order) among all of them.

## 4. Worked examples

### (a) A simple regression by hand

Eight points: $x = 1, \dots, 8$ and $y = 2.1, 2.9, 3.2, 4.8, 5.1, 5.3, 6.8, 7.4$. Then $\bar x =
4.5$, $\bar y = 4.7$, $S_{xx} = \sum(x_i - \bar x)^2 = 42$, $S_{xy} = 31.6$, so
$\hat\beta_1 = S_{xy}/S_{xx} = 0.7524$ and $\hat\beta_0 = \bar y - \hat\beta_1\bar x = 1.3143$.
$\mathrm{RSS} = 0.7048$, so $s = \sqrt{0.7048/6} = 0.3427$ and
$\mathrm{se}(\hat\beta_1) = s/\sqrt{S_{xx}} = 0.0529$. The $t$-statistic for zero slope is 14.2 on
6 degrees of freedom ($p = 7.5 \times 10^{-6}$), and with $t_{6, 0.975} = 2.447$ the 95% interval is
$(0.623, 0.882)$.

At a new $x_0 = 10$: $\hat y_0 = 8.838$. The interval for the *mean* response is
$\hat y_0 \pm t\,s\sqrt{\frac1n + \frac{(x_0 - \bar x)^2}{S_{xx}}} = 8.838 \pm 0.771$; for a *new
observation* add 1 under the root: $\pm 1.139$. The leverages $h_{ii} = \frac1n + \frac{(x_i -
\bar x)^2}{S_{xx}}$ run from 0.131 in the middle to 0.417 at the ends, and sum to 2.

### (b) Gauss–Markov in action

For the same design, the slope from the two end points, $(y_8 - y_1)/7$, is linear and unbiased
with variance $2\sigma^2/49 = 0.0408\sigma^2$. OLS has $\sigma^2/S_{xx} = 0.0238\sigma^2$.
Simulated (200,000 datasets): 0.0408 and 0.0238. Now make the errors heteroscedastic, with SD
$x/4$. OLS is still unbiased but no longer best: its variance is 0.0437 while weighted least
squares (weights $1/\sigma_i^2$) has 0.0196. Worse, the usual formula $s^2/S_{xx}$ averages 0.0361,
underestimating the real variance by 17%.

### (c) The collinear hook

With predictors correlated $r = 0.981$, the variance inflation factor is $1/(1 - r^2) = 27.2$, so
each slope's SE is $\sqrt{27.2} = 5.2$ times what it would be with uncorrelated predictors of the
same spread. The two estimates are strongly negatively correlated: the confidence ellipse is a thin
sliver along $\beta_1 + \beta_2 = \text{const}$. Its shadows on the two axes both contain zero,
but the ellipse itself is far from the origin. The tour's sixth figure lets you vary the
correlation.

### (d) An F-test for groups

Three groups of five measurements, with means 5.16, 6.04 and 5.32. Code the groups by an intercept
and two indicator columns ($p = 3$). The full model has $\mathrm{RSS}_1 = 0.972$; the model with
only an intercept has $\mathrm{RSS}_0 = 3.169$. With $q = 2$ and $n - p = 12$:

$$F = \frac{(3.169 - 0.972)/2}{0.972/12} = 13.56, \qquad p = 0.0008,$$

against the 95% point 3.885 of $F_{2,12}$. This is one-way <a href="/math/statistics/anova/">ANOVA</a>,
which is the linear model with categorical predictors.

## 5. Faded example

A regression of $y$ on an intercept and three predictors ($p = 4$) with $n = 50$ has $R^2 = 0.20$.
Test whether all three slopes are zero.

1. The reduced model is intercept-only, so $\mathrm{RSS}_0 = \mathrm{TSS}$ and $\mathrm{RSS}_1 =
   (1 - R^2)\mathrm{TSS}$.
2. Then $F = \frac{(\mathrm{TSS} - \mathrm{RSS}_1)/3}{\mathrm{RSS}_1/46} = \frac{R^2/3}{(1 -
   R^2)/46}$.
3. With $R^2 = 0.2$: $F = \_\_\_$.
4. Your turn: the p-value from $F_{3,46}$, and whether $R^2 = 0.2$ is "small".

<details><summary>Answers</summary>

3: $(0.2/3)/(0.8/46) = 3.83$. 4: $p = 0.016$. Significant at 5%: an $R^2$ of 0.2 can be strong
evidence of a real relationship, even though most of the variation is unexplained.

</details>

## 6. Quick checks

1. Show that $H$ is symmetric and idempotent.
2. What is $\operatorname{Cov}\hat\beta$ in the linear model?
3. What is $\mathbb E\,\mathrm{RSS}$?
4. Why is a prediction interval wider than a confidence interval for the mean?
5. What is the $F$-statistic for one restriction, in terms of a $t$-statistic?

<details><summary>Answers</summary>

1. $H^\top = X(X^\top X)^{-1}X^\top = H$; $H^2 = X(X^\top X)^{-1}X^\top X(X^\top X)^{-1}X^\top = H$.
2. $\sigma^2(X^\top X)^{-1}$.
3. $(n - p)\sigma^2$.
4. A new observation adds its own noise $\varepsilon_0$, of variance $\sigma^2$, to the uncertainty in the fitted mean.
5. $F = t^2$.

</details>

## 7. Theory

### Unbiasedness and covariance

**Proposition 1.** In the linear model, $\mathbb E\hat\beta = \beta$ and $\operatorname{Cov}\hat\beta
= \sigma^2(X^\top X)^{-1}$.

*Proof.* $\hat\beta = (X^\top X)^{-1}X^\top(X\beta + \varepsilon) = \beta + (X^\top X)^{-1}
X^\top\varepsilon$. The expectation is $\beta$; the covariance is $(X^\top X)^{-1}X^\top(\sigma^2
I)X(X^\top X)^{-1} = \sigma^2(X^\top X)^{-1}$. $\square$

With Gaussian errors this is exactly the inverse <a href="/math/statistics/fisher-information/">Fisher
information</a> for $\beta$, so OLS attains the Cramér–Rao bound. Gauss–Markov says it's optimal
among linear unbiased estimators *without* Gaussianity.

### The Gauss–Markov theorem

**Theorem 2.** Under $\mathbb E\varepsilon = 0$ and $\operatorname{Cov}\varepsilon = \sigma^2 I$,
for any linear unbiased $\tilde\beta = Ay$, $\operatorname{Cov}\tilde\beta - \operatorname{Cov}
\hat\beta \succeq 0$. Hence for every $c \in \mathbb R^p$, $\operatorname{Var}(c^\top\tilde\beta)
\ge \operatorname{Var}(c^\top\hat\beta)$.

*Proof.* Unbiasedness for all $\beta$ means $AX\beta = \beta$ for all $\beta$, i.e. $AX = I$. Write
$A = (X^\top X)^{-1}X^\top + D$; then $DX = 0$. So
$\operatorname{Cov}\tilde\beta = \sigma^2AA^\top = \sigma^2\big[(X^\top X)^{-1} + (X^\top X)^{-1}
X^\top D^\top + DX(X^\top X)^{-1} + DD^\top\big] = \sigma^2(X^\top X)^{-1} + \sigma^2DD^\top$, and
$DD^\top \succeq 0$. $\square$

The assumptions matter. If $\operatorname{Cov}\varepsilon = \sigma^2\Omega$ with $\Omega \ne I$,
the BLUE is **generalised least squares**, $(X^\top\Omega^{-1}X)^{-1}X^\top\Omega^{-1}y$ (apply the
theorem after whitening by $\Omega^{-1/2}$), which is weighted least squares for diagonal $\Omega$.
And "linear unbiased" is a restriction: biased estimators like ridge regression, or nonlinear ones
like the lasso, can have smaller mean squared error (see
<a href="/math/statistics/regularised-regression/">regularised regression</a>).

### The residuals and s²

**Proposition 3.** $H$ and $I - H$ are orthogonal projections of ranks $p$ and $n - p$; $e =
(I - H)\varepsilon$; $\mathbb E\,\mathrm{RSS} = (n - p)\sigma^2$; and $\operatorname{Cov}(\hat\beta,
e) = 0$.

*Proof.* Symmetry and idempotence are quick check 1; the trace of a projection is its rank, and
$\operatorname{tr}H = \operatorname{tr}((X^\top X)^{-1}X^\top X) = \operatorname{tr}I_p = p$. Since
$(I - H)X = 0$, $e = (I - H)(X\beta + \varepsilon) = (I - H)\varepsilon$. Then
$\mathbb E\|e\|^2 = \mathbb E\,\varepsilon^\top(I - H)\varepsilon = \sigma^2\operatorname{tr}(I - H)
= (n - p)\sigma^2$. And $\operatorname{Cov}(\hat\beta, e) = (X^\top X)^{-1}X^\top\sigma^2 I(I - H)
= 0$ because $X^\top(I - H) = 0$. $\square$

Each residual has variance $\sigma^2(1 - h_{ii})$, smaller than $\sigma^2$: high-leverage points
drag the fit toward themselves and so have small residuals, which is why raw residuals are bad at
spotting them. <a href="/math/statistics/regression-diagnostics/">Regression diagnostics</a> uses
standardised residuals $e_i/(s\sqrt{1 - h_{ii}})$ instead.

### Exact distributions under Gaussian errors

**Theorem 4.** In the normal linear model:
(i) $\hat\beta \sim N(\beta, \sigma^2(X^\top X)^{-1})$;
(ii) $\mathrm{RSS}/\sigma^2 \sim \chi^2_{n-p}$;
(iii) $\hat\beta$ and $\mathrm{RSS}$ are independent;
(iv) $\frac{\hat\beta_j - \beta_j}{\widehat{\mathrm{se}}_j} \sim t_{n-p}$.

*Proof.* (i) $\hat\beta$ is a linear function of the Gaussian $\varepsilon$. For (ii) and (iii),
choose an orthonormal basis of $\mathbb R^n$ whose first $p$ vectors span $\mathcal C(X)$, and let
$Q$ be the orthogonal matrix with these as rows. Then $W = Q\varepsilon/\sigma \sim N(0, I_n)$, and
$(I - H)\varepsilon = \sigma Q^\top(0, \dots, 0, W_{p+1}, \dots, W_n)^\top$, so $\mathrm{RSS}/\sigma^2
= \sum_{i > p}W_i^2 \sim \chi^2_{n-p}$, a function of $W_{p+1}, \dots, W_n$ only. Meanwhile
$\hat\beta - \beta = (X^\top X)^{-1}X^\top\varepsilon$ depends on $\varepsilon$ only through
$H\varepsilon$, a function of $W_1, \dots, W_p$. Independence follows. (iv) is the definition of
$t_{n-p}$: $(\hat\beta_j - \beta_j)/(\sigma\sqrt{v_{jj}}) \sim N(0, 1)$ divided by the independent
$\sqrt{(\mathrm{RSS}/\sigma^2)/(n-p)}$, where $v_{jj} = [(X^\top X)^{-1}]_{jj}$. $\square$

This is Theorem 3 of the sampling-distributions chapter with $\mathbf 1$ replaced by the columns
of $X$. A 95% interval for $c^\top\beta$ is $c^\top\hat\beta \pm t_{n-p,0.975}\,s\sqrt{c^\top(X^\top
X)^{-1}c}$; for the mean at a new $x_0$ take $c = x_0$, and for a new observation add $s^2$ to the
variance.

### Collinearity and the variance inflation factor

**Proposition 5.** Let $x_j$ be column $j$ and $X_{-j}$ the other columns (including the
intercept). Then

$$[(X^\top X)^{-1}]_{jj} = \frac{1}{\|(I - H_{-j})x_j\|^2} = \frac{1}{S_{x_jx_j}(1 - R_j^2)},$$

where $H_{-j}$ projects onto $\mathcal C(X_{-j})$, $S_{x_jx_j} = \sum_i(x_{ij} - \bar x_j)^2$, and
$R_j^2$ is the $R^2$ of regressing $x_j$ on the other predictors.

*Proof.* By the **Frisch–Waugh–Lovell theorem**, $\hat\beta_j$ equals the slope from regressing
$y$ on the residualised predictor $\tilde x_j = (I - H_{-j})x_j$:
$\hat\beta_j = \tilde x_j^\top y/\|\tilde x_j\|^2$. (Proof: write $y = X_{-j}\hat\beta_{-j} +
x_j\hat\beta_j + e$ and multiply by $\tilde x_j^\top$; $\tilde x_j \perp X_{-j}$ and $\tilde x_j
\perp e$ since $\tilde x_j \in \mathcal C(X)$, leaving $\tilde x_j^\top y = \tilde x_j^\top x_j
\hat\beta_j = \|\tilde x_j\|^2\hat\beta_j$.) So $\operatorname{Var}\hat\beta_j = \sigma^2/
\|\tilde x_j\|^2$. Finally $\|\tilde x_j\|^2$ is the residual sum of squares of regressing $x_j$
on $X_{-j}$, which is $(1 - R_j^2)S_{x_jx_j}$ when $X_{-j}$ contains an intercept. $\square$

So $\hat\beta_j$ uses only the part of $x_j$ that the other predictors can't explain. If that part
is small, $\hat\beta_j$ is noisy. The factor $\mathrm{VIF}_j = 1/(1 - R_j^2)$ is the price; it is
27 in the hook. Collinearity doesn't bias anything and doesn't hurt predictions inside the range of
the data. It only makes the individual coefficients hard to interpret.

### The F-test

**Theorem 6.** In the normal linear model, let $\mathrm{RSS}_1$ be the residual sum of squares of the
full model and $\mathrm{RSS}_0$ that of the model fitted under $H_0: R\beta = r$ ($q$ independent
restrictions). Under $H_0$,

$$F = \frac{(\mathrm{RSS}_0 - \mathrm{RSS}_1)/q}{\mathrm{RSS}_1/(n - p)} \sim F_{q,\,n-p}, \qquad \mathrm{RSS}_0 - \mathrm{RSS}_1 = (R\hat\beta - r)^\top\big[R(X^\top X)^{-1}R^\top\big]^{-1} (R\hat\beta - r).$$

*Proof sketch (for $r = 0$ and restrictions that set coefficients to zero).* The reduced model's
column space $\mathcal C_0$ is a $(p - q)$-dimensional subspace of $\mathcal C(X)$. By Pythagoras,
$\mathrm{RSS}_0 - \mathrm{RSS}_1 = \|(H - H_0)y\|^2$, and $H - H_0$ is the projection onto the
$q$-dimensional orthogonal complement of $\mathcal C_0$ inside $\mathcal C(X)$. Under $H_0$ the mean
$X\beta$ lies in $\mathcal C_0$, so $(H - H_0)y = (H - H_0)\varepsilon$. In a basis adapted to the
three orthogonal pieces $\mathcal C_0$, $\mathcal C(X) \ominus \mathcal C_0$ and $\mathcal C(X)^\perp$,
the numerator is $\sigma^2\chi^2_q$ and the denominator $\sigma^2\chi^2_{n-p}$, built from disjoint
sets of independent coordinates (Cochran's theorem). The general $R\beta = r$ case follows by a
change of parameters, and the closed form by Lagrange multipliers. $\square$

With $q = 1$ and $R = e_j^\top$, $F$ is $t_j^2$: the $t$-test for $\beta_j$ is the $F$-test of
dropping $x_j$ *with everything else kept in*. That's the resolution of the hook. Each $t$-test asks
whether one predictor adds anything given the other, and with 98% correlation neither does; the
$F$-test of both slopes asks whether the predictors together add anything, and they add a lot.

### Going deeper

- **Robust (sandwich) standard errors.** Without equal variances, $\operatorname{Cov}\hat\beta =
  (X^\top X)^{-1}X^\top\operatorname{diag}(\sigma_i^2)X(X^\top X)^{-1}$; replacing $\sigma_i^2$ by
  $e_i^2$ gives White's heteroscedasticity-consistent estimator, valid as $n \to \infty$. See
  <a href="/math/statistics/m-estimation-and-robustness/">M-estimation</a>.
- **Non-normal errors.** If $\max_i h_{ii} \to 0$, the CLT makes $\hat\beta$ asymptotically normal
  for any i.i.d. errors with finite variance, so $t$- and $F$-tests are asymptotically valid. With
  high-leverage points they may not be.
- **Random X.** If the rows $(x_i, y_i)$ are i.i.d., all results hold conditionally on $X$. When the
  true regression function isn't linear, OLS estimates the best linear approximation, and the sandwich
  is needed even with equal variances.
- **When $p > n$.** $X^\top X$ is singular, the least-squares solution isn't unique, and the minimum-norm
  one interpolates. See <a href="/math/statistics/high-dimensional-statistics/">high-dimensional
  statistics</a> and <a href="/ml/theory/double-descent/">double descent</a>.

## 8. Pitfalls

- **Dropping predictors because their $t$-tests fail.** With correlated predictors, a set can matter
  when no member does individually. Use an $F$-test for the group.
- **Reading a coefficient as "the effect of $x_j$".** $\beta_j$ is the change in the mean of $y$ per
  unit of $x_j$ *holding the other predictors fixed*, in this model. That's not a causal effect
  unless the other predictors include every confounder (see
  <a href="/math/causal/observational-methods/">observational methods</a>).
- **Trusting the SEs under heteroscedasticity or dependence.** In example (b) the formula
  understated the variance by 17%. Clustered or serially correlated errors can do much worse.
- **Extrapolating.** Both bands widen like $|x_0 - \bar x|$ away from the data, and outside the
  data the linearity assumption itself is untested.
- **Equating $R^2$ with usefulness.** A small $R^2$ can be highly significant (the faded example);
  a large one can come from a time trend or one high-leverage point.

## 9. Simulation

[`sims/linear_models.py`](sims/linear_models.py) recomputes every number above:
- the hook's regression table, the $F$-test, the single-predictor fits and the VIF;
- the simple regression by hand, its intervals and leverages;
- OLS against the end-point estimator and against weighted least squares, and the bias of the naive SE;
- $\mathbb E\,\mathrm{RSS}$, the χ² variance, the coverage of the $t$-interval (0.950) and the
  independence of $\hat\beta$ and RSS;
- the three-group $F$-test, checked against `scipy.stats.f_oneway`, and the exercise numbers.

## 12. Connections

- ← OLS is <Ref to="math/linalg/least-squares-projection">the orthogonal projection</Ref> onto the
  column space; the $t$- and $F$-distributions and the rotation argument come from
  <Ref to="math/statistics/sampling-distributions">sampling distributions</Ref>.
- ↔ <Ref to="ml/classical/linear-regression">Linear regression in ML</Ref> fits the same model and
  judges it by prediction error; $\sigma^2(X^\top X)^{-1}$ is the inverse
  <Ref to="math/statistics/fisher-information">Fisher information</Ref>.
- → <a href="/math/statistics/anova/">ANOVA</a> is the $F$-test for categorical predictors;
  <a href="/math/statistics/regression-diagnostics/">regression diagnostics</a> checks the
  assumptions; <a href="/math/statistics/glms-in-practice/">GLMs</a> extend the model to counts and
  binary outcomes; <a href="/math/statistics/regularised-regression/">ridge and the lasso</a> trade
  bias for variance when predictors are many or collinear.

## Further reading

- Seber and Lee, *Linear Regression Analysis*, ch. 3–4: the matrix theory in full.
- Gelman, Hill and Vehtari, *Regression and Other Stories*, ch. 6–10: regression on real data.
- Wasserman, *All of Statistics*, ch. 13: a fast rigorous summary.
- Hastie, Tibshirani and Friedman, *The Elements of Statistical Learning*, §3.2: the same results
  from the machine-learning side.

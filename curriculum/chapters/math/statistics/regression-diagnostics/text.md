# Regression diagnostics and model checking

Least squares never refuses. Give it any table of numbers and it returns coefficients, standard errors and
$p$-values, all computed under assumptions it never checks: a linear mean, constant variance, independent errors,
and no single observation running the show (<Ref to="math/statistics/linear-models">linear models</Ref>). This
chapter is about checking. Residuals show whether the mean is right and whether the variance is constant. The hat
matrix shows which observations have the power to move the fit, and Cook's distance shows which ones used it.
Sandwich standard errors keep inference honest when the variance isn't constant. Variance inflation factors
measure what correlated predictors cost.

## 1. Hook: four datasets, one regression

Anscombe (1973) built four datasets of 11 points each. Fit a straight line to each and you get the same summary
for all four, to two or three decimals:

| | mean of $x$ | variance of $x$ | mean of $y$ | variance of $y$ | correlation | fitted line | $R^2$ |
|---|---|---|---|---|---|---|---|
| all four | 9.00 | 11.00 | 7.50 | 4.12–4.13 | 0.816 | $3.00 + 0.500x$ | 0.67 |

Plot them and they have nothing in common. I is a noisy straight line, where the regression is appropriate. II is a
smooth curve: the line is the wrong model. III is an exact straight line, $y = 4.01 + 0.345x$, plus one outlier that
tilts the fit. IV has ten points at $x = 8$ and one at $x = 19$: the slope is determined entirely by that one point,
whose leverage is exactly 1. Every number in the regression table is the same, and only one of the four tables
means anything. The diagnostics below are ways of seeing these differences in numbers, for when there are too many
predictors to plot.

## 2. Intuition: what the residuals know

The fit splits $y$ into two orthogonal pieces, $\hat y = Hy$ and $e = (I - H)y$, where $H = X(X^\top X)^{-1}X^\top$ is the hat
matrix. If the model is right, $e = (I - H)\varepsilon$: the residuals are the errors with the fitted directions projected out.
They should look like noise, with no relation to the fitted values or to any predictor. Any structure left in
them is structure the model missed:

- a **curve** in residuals against fitted values or a predictor: the mean isn't linear in that variable;
- a **fan** (spread growing with the fitted value): the variance isn't constant;
- **one point far from the rest**: an outlier, or a recording error;
- **runs** of same-signed residuals in time order: correlated errors.

Some points matter more than others. A point whose $x$ is far from the other $x$s sits at the end of a lever: the
line must pass close to it, so its residual is small even when the point is wrong. That's why outliers in $x$ are
dangerous and hard to see in the residuals. **Leverage** $h_{ii}$ measures how far out on the lever a point is.
**Influence** is what happens when leverage meets a point that doesn't fit: delete it and the line moves.

## 3. Definitions

Take $y = X\beta + \varepsilon$ with $X$ an $n \times p$ design including the intercept, $\hat\beta = (X^\top X)^{-1}X^\top y$, $e = y - X\hat\beta$ and
$s^2 = e^\top e/(n - p)$.

- **Hat matrix** $H = X(X^\top X)^{-1}X^\top$; **leverage** $h_{ii} = x_i^\top(X^\top X)^{-1}x_i$.
- **Internally studentised residual** $r_i = e_i/(s\sqrt{1 - h_{ii}})$.
- **Externally studentised residual** $t_i = e_i/(s_{(i)}\sqrt{1 - h_{ii}})$, where $s_{(i)}$ is computed without observation $i$.
- **Cook's distance** $D_i = (\hat\beta - \hat\beta_{(i)})^\top X^\top X(\hat\beta - \hat\beta_{(i)})/(ps^2)$, where $\hat\beta_{(i)}$ is the fit without observation $i$.
- **Heteroscedasticity**: $\operatorname{Var}(\varepsilon_i) = \sigma_i^2$ not constant. **Sandwich** (heteroscedasticity-consistent) covariance:
  $\widehat{\operatorname{Cov}}_{\mathrm{HC}}(\hat\beta) = (X^\top X)^{-1}X^\top\operatorname{diag}(\omega_i)X(X^\top X)^{-1}$, with $\omega_i = e_i^2$ (HC0) or $\omega_i = e_i^2/(1 - h_{ii})^2$ (HC3).
- **Variance inflation factor** $\mathrm{VIF}_j = 1/(1 - R_j^2)$, where $R_j^2$ is the $R^2$ of regressing predictor $j$ on the others.

## 4. Worked examples

### (a) A point with leverage

Twenty points follow $y = 2 + 0.5x + \varepsilon$ with $x$ spread over $[0, 10]$; the fitted line is $2.92 + 0.313x$. Add one point
at $(25, 5)$, far to the right and below the line's extrapolation $2.92 + 0.313 \times 25 = 10.7$.

- Its leverage is $h = 0.772$; the average leverage is $p/n = 2/21 = 0.095$, and the usual flag is $2p/n = 0.19$.
- Its raw residual in the new fit is only $-1.31$: the line has bent to meet it. Studentising undoes the disguise:
  $r = -1.31/(s\sqrt{1 - 0.772}) = -2.32$, and $t = -2.67$ without the point in $s$.
- Its Cook's distance is $D = r^2h/(p(1 - h)) = 9.1$. The next largest of the 21 is 0.10.
- The slope drops from 0.313 to 0.098. One point in 21 has cut it by two thirds.

Move the same point onto the line, to $(25, 11.0)$: its leverage is still 0.772 but its Cook's distance is 0.035 and the
slope barely moves (0.324). High leverage is only potential influence; a high-leverage point that agrees with the
rest *improves* the fit, since it pins down the slope.

### (b) A fan of residuals

Simulate $y = 1 + 2x + \varepsilon$ with $\operatorname{sd}(\varepsilon) = x$ and $x$ exponential with mean 1, $n = 50$. The residual plot fans out to
the right. On one such sample the OLS slope is 1.32, with classical standard error 0.196, so the classical 95% interval
$(0.93, 1.71)$ excludes the true 2. The HC3 standard error is 0.468, giving $(0.38, 2.26)$. The Breusch–Pagan test in
Koenker's form, $n$ times the $R^2$ of regressing $e_i^2$ on $x$, is 25.5 on 1 degree of freedom, $p = 4 \times 10^{-7}$.

Over 20,000 samples, the nominal 95% intervals cover the true slope:

| standard error | coverage |
|---|---|
| classical $s^2(X^\top X)^{-1}$ | 60.6% |
| HC0 (White) | 83.7% |
| HC3 | 90.9% |

The classical errors are, in the median, half the size they should be. They average the variance over all points,
but the slope is decided by the points with extreme $x$, which here are also the noisiest. HC0 helps but is still too
small in samples this size, because squared residuals underestimate $\sigma_i^2$ by the factor $1 - h_{ii}$ exactly where leverage is
high. If you know the variance is proportional to $x^2$, weighted least squares with weights $1/x_i^2$ does much better:
slope 2.12, standard error 0.139.

### (c) A missed curve

Fit a line to $y = x^2 + \varepsilon$ on $[0, 3]$. $R^2$ is 0.913, which looks fine. The residuals average $+0.90$ at the left end, $-0.75$
in the middle and $+0.97$ at the right: a U. Adding $x^2$ raises $R^2$ to 0.972 and flattens the residual plot. A high $R^2$
says the line explains most of the variance; it says nothing about whether the line is the right shape.

## 5. Faded example

In a regression with $n = 30$ and $p = 3$, one observation has leverage $h = 0.4$ and internally studentised residual $r = 2.5$.

1. Is its leverage high? (Compare with $2p/n$.)
2. Cook's distance: $D = r^2h/(p(1 - h)) = 6.25 \times 0.4/(3 \times 0.6) = \dots$
3. Externally studentised residual: $t = r\sqrt{(n - p - 1)/(n - p - r^2)} = 2.5\sqrt{26/20.75} = \dots$
4. Is it a significant outlier after a Bonferroni correction for 30 observations? The two-sided cut-off is
   $t_{26}$ at $0.05/60$, which is 3.51.

<details><summary>Answers</summary>

1. Yes: $2p/n = 0.2$, so 0.4 is twice the flag and four times the average $p/n = 0.1$.
2. $D = 1.39$, above the conventional 1: deleting this point moves $\hat\beta$ outside its own 50% confidence region,
   whose boundary is at the median of $F_{3, 27}$, 0.80.
3. $t = 2.80$.
4. No: $2.80 < 3.51$. The point is influential without being a convincing outlier. That combination is common, and the
   right response is to check the observation and report the fit with and without it, not to delete it silently.
</details>

## 6. Quick checks

1. What do a curve and a fan in a residual-against-fitted plot each suggest?
2. What do the leverages sum to?
3. Why can an outlier in $x$ have a small raw residual?
4. When is a high-leverage point harmless?
5. What does $\mathrm{VIF}_j = 10$ mean for the standard error of $\hat\beta_j$?

<details><summary>Answers</summary>

1. A curve: a missing non-linear term or interaction. A fan: variance that grows with the mean.
2. $p$, the number of columns of $X$ ($\operatorname{tr}H = \operatorname{rank}X$).
3. The fit is pulled towards it; its residual variance is $\sigma^2(1 - h_{ii})$, small when $h_{ii}$ is near 1.
4. When it agrees with the model fitted to the other points: then it reduces the slope's variance without moving it.
5. Its variance is 10 times what it would be with uncorrelated predictors, so its standard error is $\sqrt{10} \approx 3.2$ times larger.
</details>

## 7. Theory

### Residuals and leverage

$H$ is the orthogonal projection onto the column space of $X$: symmetric, idempotent, with trace $p$. So $0 \le h_{ii} \le 1$
(since $h_{ii} = \sum_jh_{ij}^2 \ge h_{ii}^2$), $\sum_ih_{ii} = p$, and the average leverage is $p/n$. With an intercept, $h_{ii} \ge 1/n$ and

$$h_{ii} = \frac1n + \frac{d_i^2}{n - 1},$$

where $d_i$ is the Mahalanobis distance of the $i$th row of predictors from their mean, in the sample covariance. In simple
regression this is $h_{ii} = 1/n + (x_i - \bar x)^2/S_{xx}$. Leverage depends on $X$ only, never on $y$.

Since $e = (I - H)\varepsilon$, $\operatorname{Cov}(e) = \sigma^2(I - H)$: residuals are correlated, and $\operatorname{Var}(e_i) = \sigma^2(1 - h_{ii})$. When $h_{ii} = 1$ the
fit passes through the point whatever $y_i$ is, as in Anscombe's IV. Dividing by $s\sqrt{1 - h_{ii}}$ gives every residual
the same scale.

### Deleting one observation

**Lemma.** With $e_i$ and $h_{ii}$ from the full fit,

$$\hat\beta - \hat\beta_{(i)} = \frac{(X^\top X)^{-1}x_ie_i}{1 - h_{ii}}, \qquad y_i - x_i^\top\hat\beta_{(i)} = \frac{e_i}{1 - h_{ii}}.$$

*Proof.* $X_{(i)}^\top X_{(i)} = X^\top X - x_ix_i^\top$, and Sherman–Morrison gives $(X_{(i)}^\top X_{(i)})^{-1} = A + Ax_ix_i^\top A/(1 - h_{ii})$ with
$A = (X^\top X)^{-1}$. Multiply by $X_{(i)}^\top y_{(i)} = X^\top y - x_iy_i$ and simplify:
$\hat\beta_{(i)} = \hat\beta - Ax_i(y_i - x_i^\top\hat\beta)/(1 - h_{ii})$. The second identity follows by applying $x_i^\top$. $\square$

So every leave-one-out fit comes from one fit, at no extra cost. The sum of squared deleted residuals
$\sum_i(e_i/(1 - h_{ii}))^2$ is the PRESS statistic, which is exactly leave-one-out cross-validation
([model selection](/math/statistics/model-selection/)).

**Cook's distance.** Substituting the lemma into the definition,

$$D_i = \frac{e_i^2\,x_i^\top(X^\top X)^{-1}x_i}{ps^2(1 - h_{ii})^2} = \frac{r_i^2}{p}\cdot\frac{h_{ii}}{1 - h_{ii}}:$$

the squared studentised residual (lack of fit) times $h/(1 - h)$ (leverage). $D_i$ is the squared distance $\hat\beta$ moves on
deletion, in the metric of its own confidence ellipsoid. Comparing $D_i$ with $F_{p, n-p}$ quantiles: $D_i$ near the median, about 1 or a
little less, puts $\hat\beta_{(i)}$ on the boundary of a 50% confidence region.
Common flags are $D_i > 1$ or $D_i > 4/n$; better, look at the largest few. DFBETAS (the change in each coefficient, in its
standard error) tells you *which* coefficients a point moves.

**Outlier test.** Under Gaussian errors, the externally studentised residual has an exact $t_{n-p-1}$ distribution: the
numerator is the deleted residual $e_i/(1 - h_{ii})$, which is independent of $s_{(i)}$ because $s_{(i)}$ is computed without $y_i$. The
two versions are linked by $t_i = r_i\sqrt{(n - p - 1)/(n - p - r_i^2)}$, so $t_i$ grows without bound as $r_i^2 \to n - p$, the largest value
$r_i^2$ can take. Testing the largest $\lvert t_i\rvert$ needs a multiple-testing correction; Bonferroni over $n$ is standard. In
Anscombe's III the other ten points are collinear to two decimals, so $s_{(i)}$ is almost 0 and $t = 1204$.

### Heteroscedasticity and the sandwich

OLS stays unbiased when the variances differ, since unbiasedness uses only $\mathbb E\varepsilon = 0$. Its covariance is

$$\operatorname{Cov}(\hat\beta) = (X^\top X)^{-1}X^\top\Sigma X(X^\top X)^{-1}, \qquad \Sigma = \operatorname{diag}(\sigma_i^2),$$

which equals $\sigma^2(X^\top X)^{-1}$ only when $\Sigma = \sigma^2I$. In simple regression $\operatorname{Var}\hat\beta_1 = \sum_i(x_i - \bar x)^2\sigma_i^2/S_{xx}^2$: a weighted average of the
variances, with weight on the points far from $\bar x$. The classical formula uses the unweighted average, so it is too
small when the variance grows with $\lvert x - \bar x\rvert$ and too large in the opposite case.

**Theorem** (Eicker, Huber, White). If the rows are independent with bounded moments and $X^\top X/n$ converges to a positive
definite limit, then $n$ times the HC0 estimator is consistent for $n\operatorname{Cov}(\hat\beta)$, without any model for $\sigma_i^2$.

The idea: $X^\top\Sigma X/n = \frac1n\sum_i\sigma_i^2x_ix_i^\top$ is an average, and $\frac1n\sum_ie_i^2x_ix_i^\top$ estimates it, since each $e_i^2$ is an unbiased-ish estimate of
$\sigma_i^2$ and the average of $n$ such terms concentrates even though no single term does. The small-sample bias is
$\mathbb Ee_i^2 = \sigma_i^2(1 - h_{ii})$ under homoscedasticity; HC2 divides by $1 - h_{ii}$ and HC3 by $(1 - h_{ii})^2$, which approximates the jackknife
and overcorrects slightly, a good trade in small samples (Long and Ervin 2000). The same sandwich, with the score in
place of $x_ie_i$, is the robust covariance of any M-estimator
([M-estimation and robustness](/math/statistics/m-estimation-and-robustness/)) and of a misspecified MLE.

**Testing.** Breusch–Pagan regresses $e_i^2$ on the predictors; in Koenker's studentised form $nR^2 \to \chi^2_{q}$ under constant variance,
with $q$ the number of predictors in that auxiliary regression. White's test adds squares and cross-products. In practice the residual
plot is more informative than the test, and HC3 standard errors are cheap insurance whether or not the test rejects.

**Remedies.** If you can model the variance, weighted least squares with weights $1/\sigma_i^2$ is BLUE (Gauss–Markov after
rescaling each row by $1/\sigma_i$). A log or square-root transform often stabilises variance that grows with the mean,
and a GLM with the right variance function does the same job on the original scale
([GLMs in practice](/math/statistics/glms-in-practice/)).

### Collinearity

For predictor $j$, the Frisch–Waugh–Lovell theorem gives $\operatorname{Var}\hat\beta_j = \sigma^2/\big(S_{jj}(1 - R_j^2)\big)$, where $S_{jj} = \sum_i(x_{ij} - \bar x_j)^2$. Compared with
uncorrelated predictors, the variance is inflated by $\mathrm{VIF}_j = 1/(1 - R_j^2)$. Two predictors with correlation $\rho$ have
$\mathrm{VIF} = 1/(1 - \rho^2)$: 1.33 at $\rho = 0.5$, 5.3 at 0.9, 10.3 at 0.95, 50 at 0.99.

VIFs are diagonal entries of the inverse correlation matrix of the predictors. Its eigen-decomposition shows *which*
combination is nearly constant: in a simulated design with $z_1, z_2$ at correlation 0.95 and an independent $z_3$, the
VIFs are 10.6, 10.6 and 1.0, and the smallest eigenvalue of the correlation matrix, 0.048, has eigenvector
$\approx (-0.71, 0.71, 0)$: the difference $z_2 - z_1$ is the poorly determined direction. The condition number, the square
root of the ratio of extreme eigenvalues (here 6.4), summarises it, and Belsley, Kuh and Welsch's condition indices and
variance-decomposition proportions extend this to several near-dependencies at once.

Collinearity is a property of the design, not a violation of any assumption. Estimates stay unbiased and their
standard errors are correct; they are just large. Predictions inside the range of the data are unaffected, since the
fit is well determined along the directions the data span. The remedies are more data, a different design, dropping or
combining predictors, or shrinkage ([regularised regression](/math/statistics/regularised-regression/)).

### Other plots

- **Normal Q-Q plot of studentised residuals.** Heavy tails or skew matter for prediction intervals and for small-$n$
  tests; for coefficient intervals with large $n$ the central limit theorem covers it.
- **Scale-location plot**: $\sqrt{\lvert r_i\rvert}$ against fitted values, which turns a fan into a trend.
- **Added-variable (partial regression) plot** for predictor $j$: residuals of $y$ on the other predictors against residuals of
  $x_j$ on the other predictors. Its least-squares slope is exactly $\hat\beta_j$ (Frisch–Waugh–Lovell), so it shows the data that
  determine $\hat\beta_j$, including the points that drive it.
- **Component-plus-residual plot**: $e + \hat\beta_jx_j$ against $x_j$, for the shape of a non-linear effect.
- **Residuals in time order** and their autocorrelation, for dependent errors
  ([time series basics](/math/statistics/time-series-basics/)).

### Going deeper

- **Robust regression** down-weights large residuals automatically (Huber, bisquare, least trimmed squares);
  see [M-estimation and robustness](/math/statistics/m-estimation-and-robustness/).
- **Cluster-robust standard errors** extend the sandwich to errors correlated within groups.
- **The wild bootstrap** resamples residual signs to get heteroscedasticity-robust intervals with better small-sample
  coverage ([bootstrap](/math/statistics/bootstrap/)).
- **Posterior predictive checks** are the Bayesian counterpart: simulate replicated data from the fitted model and see
  whether the observed data look like them.

## 8. Pitfalls

- **Reading $R^2$ as a check.** All four Anscombe datasets have $R^2 = 0.67$.
- **Looking for outliers in raw residuals.** High-leverage points hide; studentise.
- **Deleting influential points to improve the fit.** Investigate them; report results with and without, and say why.
- **Testing normality of $y$** instead of the residuals. The model assumes normal errors, not a normal response.
- **Trusting classical standard errors when the residual plot fans out**, especially with skewed predictors. Use HC3.
- **Masking.** Two nearby outliers can each have a small Cook's distance because deleting one leaves the other to hold the
  fit. Look at plots, not only one-at-a-time measures.
- **Treating a VIF threshold as a rule.** A VIF of 10 on a control variable you don't interpret is harmless.

## 9. Simulation

`sims/regression_diagnostics.py` recomputes every number above: Anscombe's summaries, the leverage and Cook's distance of
the added point and the leave-one-out identity, the coverage of the classical, HC0 and HC3 intervals over 20,000
heteroscedastic samples, the Breusch–Pagan statistic and the weighted fit, the VIFs and condition number, the missed
curve, and the exercises' values. The tour's figures let you drag a point around a regression to watch leverage turn into
influence, and switch between datasets whose residual plots show a curve, a fan or an outlier.

## 12. Connections

- Everything here diagnoses the model of <Ref to="math/statistics/linear-models">linear models</Ref>: the hat matrix, the
  residual covariance and the standard errors being checked are all from there.
- The same leverage, Cook's distance and residual plots, with deviance or Pearson residuals, check
  [GLMs](/math/statistics/glms-in-practice/).
- The sandwich is the robust covariance of [M-estimators](/math/statistics/m-estimation-and-robustness/); PRESS is
  leave-one-out cross-validation ([model selection](/math/statistics/model-selection/)); shrinkage is the remedy for
  collinearity in [regularised regression](/math/statistics/regularised-regression/).
- Plotting the data first is the habit of [exploratory data analysis](/computing/data-science/exploratory-data-analysis/).

## Further reading

- Seber and Lee, *Linear Regression Analysis*, ch. 10: the theory of residuals, influence and collinearity.
- Gelman and Hill, *Data Analysis Using Regression and Multilevel/Hierarchical Models*, ch. 3–4: checking a regression in
  practice.
- Anscombe (1973): four pages and four pictures.
- Long and Ervin (2000): why to use HC3.

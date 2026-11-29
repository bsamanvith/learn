# Generalised linear models in practice

Linear regression models a mean that can be any real number, with constant variance. Many responses are not like
that. A probability lives in $[0, 1]$, a count is non-negative, and for both the variance changes with the mean.
A generalised linear model keeps what is good about linear regression, a linear predictor $\eta = X\beta$ with
interpretable coefficients and the machinery of <Ref to="math/statistics/linear-models">linear models</Ref>, and
changes two things. The response comes from an exponential family, whose variance is a known function of the mean
(<Ref to="math/statistics/exponential-families">exponential families</Ref>). And the mean is connected to $\eta$ through a
link function that maps it onto the whole real line. One algorithm fits them all, one statistic compares them, and one
correction handles their most common failure.

## 1. Hook: beetles and a probability above 1

In 1935 Chester Bliss exposed groups of about 60 flour beetles to eight doses of carbon disulphide and counted the
dead:

| log dose | 1.691 | 1.724 | 1.755 | 1.784 | 1.811 | 1.837 | 1.861 | 1.884 |
|---|---|---|---|---|---|---|---|---|
| killed / exposed | 6/59 | 13/60 | 18/62 | 28/56 | 52/63 | 53/59 | 61/62 | 60/60 |

A straight line fitted to the proportions (weighted by group size) predicts a death rate of **108.5%** at the highest
dose. A logistic regression can't do that: it models $\log\frac{p}{1 - p} = \beta_0 + \beta_1x$, giving $\hat\beta_1 = 34.3$, a dose killing half
the beetles at log dose 1.772, and an odds ratio of 1.41 for each 0.01 increase in log dose. Its deviance, 11.2 on 6
degrees of freedom ($p = 0.08$), hints at a misfit: the fitted counts are too low at the lowest doses (3.5 against 6,
9.8 against 13). Swap the logit for the asymmetric complementary log-log link and the deviance drops to **3.4**
($p = 0.75$). Same data, same linear predictor, a different link, and a much better model.

## 2. Intuition: three choices

A GLM is three decisions.

1. **A family for the response**, which fixes how the variance depends on the mean: binomial ($V(\mu) = \mu(1 - \mu)$ per
   trial), Poisson ($V = \mu$), Gamma ($V = \mu^2$, constant coefficient of variation), normal ($V = 1$).
2. **A linear predictor** $\eta_i = x_i^\top\beta$, exactly as in linear regression: dummies, interactions, splines.
3. **A link** $g(\mu_i) = \eta_i$ that stretches the range of the mean onto the real line: logit or probit for probabilities,
   log for counts and rates.

The coefficients act additively on the link scale and multiplicatively, through $e^{\beta_j}$, on the odds (logit link) or
the mean (log link). That is why logistic regression reports odds ratios and Poisson regression rate ratios.

Fitting can't be a single least-squares solve, because the variance depends on the unknown mean. But near the current
guess the link is nearly linear and the variances are nearly known, so do weighted least squares on a linearised
response, update the mean, and repeat. That is iteratively reweighted least squares (IRLS), and it is Newton's method in
disguise.

## 3. Definitions

- **Exponential dispersion family**: $f(y; \theta, \phi) = \exp\{(y\theta - b(\theta))/\phi + c(y, \phi)\}$, with mean $\mu = b'(\theta)$ and variance
  $\phi b''(\theta) = \phi V(\mu)$. $V$ is the **variance function**, $\phi$ the **dispersion** (1 for binomial and Poisson).
- **GLM**: independent $y_i$ from such a family, with $g(\mu_i) = x_i^\top\beta$ for a smooth monotone **link** $g$.
- **Canonical link**: the $g$ with $g(\mu) = \theta$; logit for binomial, log for Poisson, identity for normal, inverse for Gamma.
- **Offset**: a term in $\eta$ with coefficient fixed at 1, such as $\log(\text{exposure})$ in a rate model.
- **Deviance**: $D = 2\phi[\ell(\text{saturated}) - \ell(\hat\beta)]$, where the saturated model fits each $\mu_i = y_i$. For Poisson,
  $D = 2\sum_i[y_i\log(y_i/\hat\mu_i) - (y_i - \hat\mu_i)]$.
- **Pearson residual** $(y_i - \hat\mu_i)/\sqrt{V(\hat\mu_i)}$; **deviance residual** $\operatorname{sign}(y_i - \hat\mu_i)\sqrt{d_i}$, where $d_i$ is observation $i$'s contribution to $D$.
- **Overdispersion**: $\operatorname{Var}(y_i) > \phi V(\mu_i)$ for the family's nominal $\phi$.

## 4. Worked examples

### (a) Reading the beetle fit

The logistic fit is $\operatorname{logit}\hat p = -60.72 + 34.27x$, with standard errors 5.18 and 2.91. IRLS, started from the
observed proportions, gives $(-58.32, 32.92)$ after one step, $(-60.63, 34.22)$ after two, and agrees to two decimals from the
third.

- **LD50**: $\hat p = 1/2$ where $\eta = 0$, at $x = 60.72/34.27 = 1.772$.
- **Odds ratio**: one unit of log dose is huge here; per 0.01, the odds of death multiply by $e^{0.3427} = 1.41$.
- **Dose matters**: the null model (one common $p$) has deviance 284.2 on 7 degrees of freedom; adding dose removes
  273 of it, an LR statistic on 1 degree of freedom
  ([likelihood ratio tests](/math/statistics/likelihood-ratio-tests/)).
- **Fit**: the residual deviance 11.23 on 6 degrees of freedom is a goodness-of-fit test, valid here because every group
  has about 60 trials. The probit link gives 10.12 and the complementary log-log $\log(-\log(1 - p)) = \eta$ gives 3.45.

### (b) Rates with exposure

30 events in 10 units of exposure against 18 in 10. Fit a Poisson GLM with log link, a group dummy, and offset
$\log(\text{exposure})$: $\log\mu_i = \log t_i + \beta_0 + \beta_1\mathbb 1\{\text{group A}\}$. Then $e^{\hat\beta_1} = 30/18 = 1.67$ is the rate ratio, with standard
error $\sqrt{1/30 + 1/18} = 0.298$ on the log scale and 95% interval $(0.93, 2.99)$. The deviance drops by 3.03 when the dummy is
added, the same LR statistic as in the likelihood-ratio chapter. The Wald statistic on this log scale is 2.94, not the
3.00 computed on the rate scale: Wald depends on the parameterisation, LR doesn't.

### (c) Too much variation

Simulate 100 counts with mean $\exp(1 + 0.5x)$ but negative binomial variation (variance $\mu + \mu^2/2$), and fit a Poisson GLM.
The coefficients are fine, $(1.009, 0.502)$, but the Pearson statistic is 230.7 on 98 degrees of freedom: the variance is
$\hat\phi = 2.35$ times what the Poisson model assumes. The Poisson standard error of the slope, 0.108, is too small by
$\sqrt{2.35}$. The quasi-Poisson correction gives 0.166, and a negative binomial fit gives 0.163 with size $\hat k = 2.1$. Over
4,000 such datasets, the Poisson 95% interval covers the true slope 79.4% of the time; the quasi-Poisson interval 95.1%.

## 5. Faded example

Three counts $y = (2, 4, 9)$ with an intercept-only Poisson model, so $\hat\mu_i = \bar y = 5$.

1. Pearson statistic: $\sum(y_i - 5)^2/5 = (9 + 1 + 16)/5 = \dots$
2. Deviance: $2\sum[y_i\log(y_i/5) - (y_i - 5)]$. The second part sums to 0 (why?), and the first is
   $2[2\log0.4 + 4\log0.8 + 9\log1.8] = \dots$
3. Estimated dispersion $\hat\phi = X^2/(n - p) = \dots$
4. Is there evidence of overdispersion with three observations?

<details><summary>Answers</summary>

1. 5.2.
2. $\sum(y_i - \hat\mu_i) = 0$ is the score equation for the intercept under the canonical link. $2[-1.833 - 0.893 + 5.290] = 5.13$.
3. $5.2/2 = 2.6$.
4. Weak: $P(\chi^2_2 > 5.2) = 0.074$, and with expected counts of 5 the $\chi^2$ approximation is rough. Three points can suggest
   overdispersion but not establish it.
</details>

## 6. Quick checks

1. What is the canonical link for Poisson data, and what does $e^{\beta_j}$ mean under it?
2. What working response and weights does IRLS use?
3. What does the deviance replace from linear regression?
4. How do you compare two nested GLMs?
5. The Pearson statistic is 300 on 100 degrees of freedom. What happens to the standard errors under quasi-likelihood?

<details><summary>Answers</summary>

1. The log; $e^{\beta_j}$ is the multiplicative change in the mean (a rate ratio) per unit of $x_j$.
2. $z_i = \eta_i + (y_i - \mu_i)g'(\mu_i)$ with weights $w_i = 1/(V(\mu_i)g'(\mu_i)^2)$.
3. The residual sum of squares: it is $\sum e_i^2/\sigma^2$ for the normal model.
4. By the difference of their deviances, approximately $\chi^2$ with degrees of freedom equal to the number of extra
   parameters (an $F$ test after dividing by $\hat\phi$ when the dispersion is estimated).
5. $\hat\phi = 3$, so every standard error is multiplied by $\sqrt3 = 1.73$.
</details>

## 7. Theory

### Score equations

For an exponential dispersion family, $\partial\ell_i/\partial\theta_i = (y_i - \mu_i)/\phi$ and $d\mu_i/d\theta_i = V(\mu_i)$. With $\eta_i = g(\mu_i) = x_i^\top\beta$, the chain rule
gives the score

$$U(\beta) = \frac1\phi\sum_i\frac{(y_i - \mu_i)}{V(\mu_i)g'(\mu_i)}x_i = \frac1\phi X^\top WG(y - \mu),$$

with $W = \operatorname{diag}(1/(V(\mu_i)g'(\mu_i)^2))$ and $G = \operatorname{diag}(g'(\mu_i))$. The Fisher information is $I(\beta) = X^\top WX/\phi$. For the canonical
link, $g' = 1/V$, so $U = X^\top(y - \mu)/\phi$: the fitted values reproduce the totals $X^\top y$ (with an intercept, $\sum\hat\mu_i = \sum y_i$), and
$X^\top y$ is sufficient.

### IRLS is Fisher scoring

A Fisher scoring step is $\beta_{\text{new}} = \beta + I^{-1}U = \beta + (X^\top WX)^{-1}X^\top WG(y - \mu)$. Writing $\beta = (X^\top WX)^{-1}X^\top W\eta$,

$$\beta_{\text{new}} = (X^\top WX)^{-1}X^\top Wz, \qquad z = \eta + G(y - \mu):$$

a weighted least-squares fit of the working response $z$ on $X$. $z$ is the first-order Taylor expansion of $g(y)$ around $\mu$,
and $W$ is its inverse variance. For the canonical link, the observed information $-\partial^2\ell/\partial\beta\partial\beta^\top = X^\top\operatorname{diag}(V(\mu_i))X/\phi$
doesn't depend on $y$, so Fisher scoring is Newton's method and the log-likelihood is concave: if the MLE exists it is
unique and IRLS converges quickly. The MLE's covariance is estimated by $\phi(X^\top\hat WX)^{-1}$, the last iteration's weighted
least-squares covariance ([MLE asymptotics](/math/statistics/mle-asymptotics/)).

**When the MLE doesn't exist.** In logistic regression, if a hyperplane separates the 0s from the 1s, the likelihood
increases forever as $\lVert\beta\rVert \to \infty$: IRLS drifts off, the fitted probabilities go to 0 and 1, and the standard errors
explode. Remedies are penalisation (Firth's bias-reduced estimator, ridge, a weakly informative prior) or reporting the
separation as the finding it is.

### Deviance

For the normal model $D = \sum(y_i - \hat\mu_i)^2$, the residual sum of squares. In general $D/\phi$ is the LR statistic of the
model against the saturated one, so for two nested models with $p_0 < p_1$ parameters,

$$\frac{D_0 - D_1}{\phi} = 2[\ell(\hat\beta_1) - \ell(\hat\beta_0)] \xrightarrow{d} \chi^2_{p_1 - p_0}$$

by Wilks' theorem. When $\phi$ is estimated, use $F = \frac{(D_0 - D_1)/(p_1 - p_0)}{\hat\phi}$ against $F_{p_1 - p_0, n - p_1}$, as in the linear model. The
**analysis of deviance** table generalises ANOVA.

$D$ itself is approximately $\chi^2_{n-p}$ only when every observation carries a lot of information: grouped binomial data with
large $m_i$, or Poisson counts with large means. For ungrouped binary data the saturated model has one parameter per
observation, the asymptotics fail, and the deviance says nothing about fit. Group, or use a Hosmer–Lemeshow-style test
or calibration plots instead.

**Residuals and diagnostics.** Pearson and deviance residuals, standardised by $\sqrt{1 - h_{ii}}$ with $h_{ii}$ the leverages of the final
weighted fit, play the roles of studentised residuals. Cook's distance and residual plots carry over
([regression diagnostics](/math/statistics/regression-diagnostics/)). For discrete data, residuals against fitted values
show artificial bands; binned residual plots or randomised quantile residuals avoid that.

### Overdispersion and quasi-likelihood

Counts vary more than Poisson whenever the rate itself varies between units in ways the predictors don't capture.
If $y \mid \lambda \sim \mathrm{Poisson}(\lambda)$ and $\lambda$ has mean $\mu$ and variance $\tau^2$, then $\operatorname{Var}y = \mu + \tau^2$. A Gamma-distributed $\lambda$ gives the
**negative binomial**, with $\operatorname{Var}y = \mu + \mu^2/k$; for proportions, a Beta-distributed $p$ gives the beta-binomial.

**Quasi-likelihood** (Wedderburn 1974) needs only the mean model and $\operatorname{Var}y_i = \phi V(\mu_i)$. The estimating equations
$X^\top WG(y - \mu) = 0$ are unchanged, so $\hat\beta$ is the same as the Poisson or binomial MLE; it remains consistent as long as the
mean model is right. Only the covariance changes, to $\hat\phi(X^\top\hat WX)^{-1}$, with $\hat\phi = X^2/(n - p)$ from the Pearson statistic. The
sandwich estimator is the alternative that doesn't even assume the variance is proportional to $V(\mu)$.

### Choosing a link

The canonical link is mathematically convenient, not compulsory. For binary data, logit and probit agree closely in the
middle (logit coefficients are about 1.6 to 1.8 times probit ones; 1.74 for the beetles) and differ in the tails. The complementary log-log is
asymmetric, approaching 1 faster than it leaves 0, which suits the beetle data and arises from a Poisson process: if
deaths follow a Poisson count with mean $e^\eta$, then $P(\text{at least one}) = 1 - \exp(-e^\eta)$. For positive continuous data, a
Gamma GLM with log link models multiplicative effects without log-transforming $y$, so it estimates $\log\mathbb E y$ rather than
$\mathbb E\log y$.

### Going deeper

- **Generalised linear mixed models** add random effects to $\eta$ for clustered data
  ([mixed-effects models](/math/statistics/mixed-effects-models/)).
- **Generalised additive models** replace $x^\top\beta$ by a sum of smooth functions, fitted by penalised IRLS.
- **Zero-inflated and hurdle models** handle more zeros than any Poisson or negative binomial allows.
- **Survival models**: a piecewise-exponential hazard model is a Poisson GLM with log exposure time as offset, and Cox's
  model is fitted by the same Newton iterations ([survival analysis](/math/statistics/survival-analysis/)).
- **The ML view**: logistic regression with cross-entropy loss is the binomial GLM
  ([logistic regression](/ml/classical/logistic-regression/)); softmax regression is the multinomial one.

## 8. Pitfalls

- **Interpreting logistic coefficients as changes in probability.** They change log odds. The largest change in $p$ per
  unit of $x_j$ is $\beta_j/4$, at $p = 1/2$; elsewhere it is smaller.
- **Forgetting the offset** in rate models: without $\log(\text{exposure})$ you model counts, and units observed for longer look
  riskier.
- **Using the residual deviance of binary data as a goodness-of-fit test.**
- **Ignoring overdispersion.** Standard errors too small by $\sqrt\phi$, and $p$-values far too small. Check $X^2/(n - p)$ for every
  Poisson and grouped binomial fit.
- **Quasi-likelihood with AIC.** There is no likelihood, so no AIC; use QAIC or a negative binomial model.
- **Separation.** Huge coefficients with huge standard errors are a symptom, not a finding to report as is.

## 9. Simulation

`sims/glms_in_practice.py` implements IRLS from scratch for binomial and Poisson families with logit, probit, complementary
log-log and log links, and recomputes every number above: the beetle fits, their deviances and iteration path, the
rate ratio with exposure, the overdispersed counts with Poisson, quasi-Poisson and negative binomial fits and the
coverage of their intervals over 4,000 datasets, and the exercises' values. The tour's figures run IRLS step by step on
the beetle data and let you push overdispersion into Poisson counts.

## 12. Connections

- The families and their variance functions come from <Ref to="math/statistics/exponential-families">exponential
  families</Ref>; the linear predictor and weighted least squares from <Ref to="math/statistics/linear-models">linear
  models</Ref>.
- Standard errors come from [MLE asymptotics](/math/statistics/mle-asymptotics/), and deviance differences are
  [likelihood ratio tests](/math/statistics/likelihood-ratio-tests/).
- Leverage and residual diagnostics carry over from [regression diagnostics](/math/statistics/regression-diagnostics/).
- Random effects in $\eta$ give [mixed-effects models](/math/statistics/mixed-effects-models/); the same likelihood machinery
  fits [survival models](/math/statistics/survival-analysis/).

## Further reading

- McCullagh and Nelder, *Generalized Linear Models*: the theory, in full.
- Agresti, *Categorical Data Analysis*, ch. 4–7: binary and count models with many examples.
- Gelman and Hill, ch. 5–6: interpreting and checking logistic and Poisson regressions.
- Nelder and Wedderburn (1972): the unifying paper.

# Missing data and imputation

Almost every real data set has holes: survey questions skipped, lab values not ordered, sensors offline, patients who left
a trial. The default in most software is to drop every row with a missing value, and the next most common habit is to fill
holes with the column mean. Whether either is harmless depends on one thing, **why** the values are missing, and Rubin's
taxonomy makes that precise. When the missingness depends only on what we did observe, the
<Ref to="math/statistics/likelihood">likelihood</Ref> of the observed data is all we need: we can maximise it with the EM
algorithm, or draw the missing values from their predictive distribution several times and combine the results. When it
depends on the missing values themselves, no method can rescue us without assumptions the data cannot check.

## 1. Hook: a test score with holes

Two exams: everyone sat the first ($x$), but 40% of students are missing the second ($y$), and those who did well on the first
were more likely to skip the second. Scores are standardised: the true mean of $y$ is 0 and the correlation between the
exams is 0.6. Over 2,000 simulated classes of 200:

| method | bias of the mean of $y$ | coverage of the 95% interval |
|---|---|---|
| complete cases | −0.27 | 14% |
| impute the mean | −0.27 | 2% |
| impute the regression prediction | 0.00 | 80% |
| impute prediction plus noise, once | 0.00 | 83% |
| multiple imputation (10 draws) | 0.00 | **95%** |

Dropping rows loses the strong students, so the mean is too low. Imputing the mean keeps that bias and makes the interval
narrower, which is worse. Imputing from a regression on $x$ removes the bias, because $x$ tells us who the missing students
were, but it treats guesses as data and the intervals are too short. Only multiple imputation gets both right.

## 2. Intuition: what does missingness depend on?

Write $R$ for the indicator of which values are observed. Three situations:

- **Missing completely at random (MCAR).** A lab tube was dropped. $R$ is independent of everything. The complete cases are a
  random subsample: smaller, but unbiased.
- **Missing at random (MAR).** Missingness depends on observed variables. Good first-exam students skipped the second. Within a
  level of $x$, the students with and without $y$ are alike, so a model for $y$ given $x$, fitted to the complete cases, applies to
  the incomplete ones too.
- **Missing not at random (MNAR).** Missingness depends on the missing value itself: students who would have done badly on the
  second exam skipped it. Nothing observed distinguishes them, so no method based only on the observed data removes the bias.

MAR is the assumption under which principled methods work. It can't be tested from the data (the evidence would be in the values
we don't have), so it is made plausible by measuring the variables that predict missingness and including them.

## 3. Definitions

Let the full data be $Y = (Y_{\mathrm{obs}}, Y_{\mathrm{mis}})$ and the response indicators $R$, with $Y \sim f(y \mid \theta)$ and $R \mid Y \sim g(r \mid y, \phi)$.

- **MCAR**: $g(r \mid y, \phi) = g(r \mid \phi)$.
- **MAR**: $g(r \mid y_{\mathrm{obs}}, y_{\mathrm{mis}}, \phi) = g(r \mid y_{\mathrm{obs}}, \phi)$ for all $y_{\mathrm{mis}}$.
- **MNAR**: neither.

**Observed-data likelihood.**

$$L(\theta, \phi \mid y_{\mathrm{obs}}, r) = \int f(y_{\mathrm{obs}}, y_{\mathrm{mis}} \mid \theta)\,g(r \mid y_{\mathrm{obs}}, y_{\mathrm{mis}}, \phi)\,dy_{\mathrm{mis}}.$$

**Ignorability.** If the data are MAR and $\theta$ and $\phi$ are distinct (variation independent, or a priori independent), then
$L(\theta, \phi) = g(r \mid y_{\mathrm{obs}}, \phi)\cdot\int f(y_{\mathrm{obs}}, y_{\mathrm{mis}} \mid \theta)\,dy_{\mathrm{mis}}$, so likelihood and Bayesian inference for $\theta$ can use
$L(\theta \mid y_{\mathrm{obs}}) = f(y_{\mathrm{obs}} \mid \theta)$ and ignore the missingness model.

**Complete-case analysis.** Analyse only units with every variable observed.

**Single imputation.** Replace each missing value by one number: the mean, a regression prediction, or a prediction plus a
random residual (stochastic imputation).

**Multiple imputation (MI).** Create $m$ completed data sets by drawing $Y_{\mathrm{mis}}^{(l)} \sim p(y_{\mathrm{mis}} \mid y_{\mathrm{obs}})$, the posterior predictive
distribution, for $l = 1, \dots, m$. Compute the estimate $\hat Q_l$ and its variance $U_l$ in each.

**Rubin's rules.**

$$\bar Q = \frac1m\sum_l\hat Q_l, \qquad \bar U = \frac1m\sum_lU_l, \qquad B = \frac{1}{m - 1}\sum_l(\hat Q_l - \bar Q)^2,$$

$$T = \bar U + \Big(1 + \frac1m\Big)B,$$

with reference distribution $t_\nu$, $\nu = (m - 1)\big(1 + \bar U/((1 + 1/m)B)\big)^2$. The **fraction of missing information** is approximately
$\lambda = (1 + 1/m)B/T$.

**EM algorithm.** From $\theta^{(t)}$:

- E-step: $Q(\theta \mid \theta^{(t)}) = \mathbb E\big[\log f(Y_{\mathrm{obs}}, Y_{\mathrm{mis}} \mid \theta) \,\big|\, y_{\mathrm{obs}}, \theta^{(t)}\big]$.
- M-step: $\theta^{(t + 1)} = \arg\max_\theta Q(\theta \mid \theta^{(t)})$.

## 4. Worked examples

### (a) Why each single imputation fails

In one simulated class of 500 with 43% of $y$ missing under MAR:

| | sd of $y$ | correlation with $x$ |
|---|---|---|
| full data (unseen) | 1.00 | 0.62 |
| complete cases | | 0.62 |
| mean imputation | 0.75 | 0.42 |
| regression imputation | 0.91 | 0.75 |
| stochastic regression imputation | 1.08 | 0.64 |

Mean imputation piles 43% of the values at one point: the spread shrinks and the correlation is diluted. Regression imputation
puts the imputed values exactly on the regression line: the correlation is exaggerated, and the spread still too small.
Adding a random residual restores the distribution, so point estimates of means, spreads and correlations are right. But
the completed data set is analysed as if all 500 values had been observed, and the standard error ignores that 43% of them
were invented. The coverage is 83%, not 95%.

### (b) Complete cases for a regression

Under MAR on $x$, the complete-case regression of $y$ on $x$ is unbiased: conditioning on $x$, the complete and incomplete
cases have the same distribution of $y$. Here it gives slope 0.67 (true 0.6, standard error about 0.05). Complete-case
analysis fails for the *marginal* mean of $y$, because the complete cases have the wrong distribution of $x$.

### (c) Rubin's rules

Suppose $m = 5$ imputations give within-imputation variance $\bar U = 0.04$ and between-imputation variance $B = 0.01$. Then
$T = 0.04 + 1.2 \times 0.01 = 0.052$, the fraction of missing information is $0.012/0.052 = 0.23$, and the degrees of freedom are
$4(1 + 0.04/0.012)^2 = 75$. The standard error is $\sqrt{0.052} = 0.228$, 14% larger than the $\sqrt{0.04} = 0.2$ a single imputation would report.

### (d) EM for a bivariate normal

With $x$ complete and $y$ partly missing, the E-step replaces the sufficient statistics involving $y_i$ by their conditional
expectations, $\mathbb E[y_i \mid x_i] = \beta_0 + \beta_1x_i$ and $\mathbb E[y_i^2 \mid x_i] = (\beta_0 + \beta_1x_i)^2 + \sigma^2_{y \mid x}$, using the current parameters; the
M-step computes means, variances and the covariance from the completed statistics. Starting from the complete-case
values in a class of 500, the estimate of the mean of $y$ moves from −0.28 after one iteration to −0.08 after five and settles
at −0.018, exactly the maximum likelihood estimate: the complete-case regression of $y$ on $x$, averaged over all 500 values of $x$.
The error shrinks by a factor of about 0.69 per iteration.

## 5. Faded example

A 10-question survey has 1,000 respondents; income is missing for 300 of them.

1. Missingness is more common among the young, and age is recorded for everyone. Which mechanism is plausible? ___ *(MAR,
   given age)*
2. Is the complete-case mean income unbiased? ___ *(No, unless income is unrelated to age.)*
3. Is a complete-case regression of income on age unbiased? ___ *(Yes, since missingness depends only on the covariate.)*
4. For MI, the imputation model for income should include ___ . *(age, and every variable in the analysis, including the
   outcome if income will be a predictor)*
5. With $m = 20$ imputations, $\bar U = 4$ and $B = 1$, $T = $ ___ and $\lambda \approx$ ___ . *(5.05; 0.21)*

## 6. Quick checks

1. Define MAR in one sentence. *(The probability of missingness depends only on observed values.)*
2. When is complete-case analysis unbiased? *(Under MCAR always; for a regression, when missingness depends only on its
   covariates.)*
3. What is wrong with mean imputation? *(It biases means under MAR, shrinks variances and correlations, and gives intervals
   that are too narrow.)*
4. Why does MI need several imputations? *(The spread between them, $B$, measures the uncertainty due to the missing values.)*
5. What sets the speed of EM? *(The fraction of missing information: the more is missing, the slower it converges.)*

## 7. Theory

### Ignorability

Under MAR, $g(r \mid y_{\mathrm{obs}}, y_{\mathrm{mis}}, \phi)$ doesn't involve $y_{\mathrm{mis}}$, so it comes out of the integral:

$$L(\theta, \phi) = g(r \mid y_{\mathrm{obs}}, \phi)\int f(y_{\mathrm{obs}}, y_{\mathrm{mis}} \mid \theta)\,dy_{\mathrm{mis}} = g(r \mid y_{\mathrm{obs}}, \phi)\,f(y_{\mathrm{obs}} \mid \theta).$$

If $(\theta, \phi)$ range over a product space, the maximiser in $\theta$ doesn't depend on $\phi$, and with independent priors the posterior of $\theta$
factorises the same way. This is Rubin's (1976) result. It is about likelihood and Bayesian inference only: frequentist methods
that use the sampling distribution, such as a complete-case $t$-test under MAR, can still be biased, because the sampling
distribution does depend on $g$.

### Why multiple imputation works

Think of the estimand $Q$ in Bayesian terms. If $\hat Q(Y)$ and $U(Y)$ are the complete-data posterior mean and variance of $Q$,

$$\mathbb E[Q \mid y_{\mathrm{obs}}] = \mathbb E\big[\hat Q(Y) \mid y_{\mathrm{obs}}\big], \qquad \operatorname{Var}(Q \mid y_{\mathrm{obs}}) = \mathbb E\big[U(Y) \mid y_{\mathrm{obs}}\big] + \operatorname{Var}\big(\hat Q(Y) \mid y_{\mathrm{obs}}\big),$$

by the laws of total expectation and variance, with $Y_{\mathrm{mis}}$ drawn from its posterior predictive distribution. $\bar Q$, $\bar U$ and $B$ are
Monte Carlo estimates of these three terms, and the factor $1 + 1/m$ accounts for using finitely many draws. The imputations
must be **proper**: they must reflect uncertainty about the imputation model's parameters too, by drawing $(\beta, \sigma^2)$ from their
posterior before drawing $y_{\mathrm{mis}}$. Imputing from the fitted parameters alone understates $B$.

Few imputations suffice for point estimates: the efficiency relative to $m = \infty$ is $(1 + \lambda/m)^{-1}$, which is 0.94 for $\lambda = 0.3$ and $m = 5$.
For stable standard errors and $p$-values, 20 or more is the modern advice.

**Congeniality.** The imputation model must be at least as rich as the analysis: if the analysis regresses $y$ on $x$ and $z$, the
imputation model must include $z$, or the imputed values will have no relation to $z$ and its estimated effect will be pulled
towards 0. Include the outcome when imputing a predictor.

**Chained equations (MICE)** handle many incomplete variables by cycling: impute each variable from a regression on all others,
using the current imputations, and repeat. It is a Gibbs sampler for a joint model that may not exist, but works well in practice.

### EM

For any distribution $q$ of $Y_{\mathrm{mis}}$, Jensen's inequality gives

$$\log f(y_{\mathrm{obs}} \mid \theta) \ge \mathbb E_q\big[\log f(y_{\mathrm{obs}}, Y_{\mathrm{mis}} \mid \theta)\big] + H(q),$$

with equality when $q$ is the conditional distribution $p(y_{\mathrm{mis}} \mid y_{\mathrm{obs}}, \theta)$. The E-step chooses that $q$ at $\theta^{(t)}$, touching the bound; the M-step
maximises the bound over $\theta$. So

$$\log f(y_{\mathrm{obs}} \mid \theta^{(t + 1)}) \ge Q(\theta^{(t + 1)} \mid \theta^{(t)}) + H \ge Q(\theta^{(t)} \mid \theta^{(t)}) + H = \log f(y_{\mathrm{obs}} \mid \theta^{(t)}).$$

The likelihood never decreases. For exponential families the E-step just computes expected sufficient statistics, as in the
bivariate normal example.

**Rate.** Near the maximum, $\theta^{(t + 1)} - \hat\theta \approx J(\theta^{(t)} - \hat\theta)$ with $J = I_{\mathrm{com}}^{-1}I_{\mathrm{mis}}$, the ratio of missing to complete information. Its largest
eigenvalue is the worst fraction of missing information over directions in parameter space, and EM is slow exactly when a lot is
missing. In the example the ratio of successive steps settles at 0.69. EM does not produce standard errors directly; the
observed information $I_{\mathrm{obs}} = I_{\mathrm{com}} - I_{\mathrm{mis}}$ can be recovered by the supplemented EM algorithm or by Louis's formula.

### MNAR and sensitivity analysis

Under MNAR, the observed data cannot identify the distribution of the missing values: different MNAR models fit the observed
data equally well and give different answers. Two standard approaches:

- **Selection models** specify $f(y)$ and $g(r \mid y)$, e.g. Heckman's model with a probit for $R$ correlated with the outcome's error.
  Identification comes from functional form or an exclusion restriction.
- **Pattern-mixture models** specify $f(y \mid r)$; the distribution of the missing $y$ is linked to the observed by an unidentified
  parameter, such as "the missing values are on average $\delta$ lower than MAR imputation would predict".

Varying $\delta$ over a plausible range and reporting how the conclusion changes is a sensitivity analysis. In the hook's MNAR
version (missingness driven by $y$), every method that assumes MAR is biased by about −0.32 to −0.46 and covers the truth at most 3% of
the time.

## 8. Pitfalls

- **Mean imputation or "missing indicator" dummies** in a regression: both bias coefficients even under MCAR in most settings.
- **Single imputation analysed as complete data**: correct estimates, overconfident intervals.
- **Imputing without the outcome**, which attenuates the imputed variable's association with it.
- **Last observation carried forward** in longitudinal trials: it assumes no change after dropout, which is rarely MAR and
  biases both estimates and standard errors.
- **Treating MAR as testable**: tests comparing complete and incomplete cases on observed variables can reject MCAR, never
  confirm MAR.

## 9. Simulation

`sims/missing_data.py` generates the two-exam data under MCAR, MAR and MNAR, compares complete cases, mean, regression and
stochastic imputation with proper multiple imputation (Rubin's rules) over 2,000 classes, shows what each single imputation
does to spreads and correlations, and runs EM for the bivariate normal, checking it against the observed-data MLE and measuring
its rate. The tour's figures show the imputed values of each method under each mechanism, and step EM by hand.

## 12. Connections

- Ignorability is a factorisation of the observed-data <Ref to="math/statistics/likelihood">likelihood</Ref>; EM maximises it.
- EM for Gaussian mixtures treats component labels as missing data ([clustering and EM](/ml/classical/clustering-and-em/)).
- Causal inference is a missing-data problem: for each unit one potential outcome is missing, and randomisation makes it MCAR
  ([observational methods](/math/causal/observational-methods/)).
- Matrix completion and recommender systems impute a mostly missing matrix under a low-rank model, usually assuming MCAR,
  which ratings are not.

## Further reading

- Little and Rubin, *Statistical Analysis with Missing Data*, ch. 1–3 and 6–10.
- van Buuren, *Flexible Imputation of Missing Data*, ch. 1–2 and 4 (free online).
- Rubin (1976), "Inference and missing data".
- Dempster, Laird and Rubin (1977), §1–3.

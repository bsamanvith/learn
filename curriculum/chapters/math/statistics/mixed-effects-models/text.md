# Mixed-effects models

Most real data come in groups. A sleep study measures each volunteer on ten days; an education survey tests pupils in
classes in schools; a clinical trial follows patients across visits. Observations in the same group share something
unmeasured, so they are correlated, and the ordinary <Ref to="math/statistics/linear-models">linear model</Ref>, which
assumes independent errors, gets the standard errors wrong. A linear mixed model adds a random effect for each group: a
group-specific intercept or slope drawn from a population. This is the normal
<Ref to="math/statistics/hierarchical-models">hierarchical model</Ref> again, now fitted by (restricted) maximum likelihood,
with covariates, and in the form that every statistics package provides as `lmer` or `MixedLM`.

## 1. Hook: eighteen subjects, ten days each

Eighteen people are kept short of sleep and their reaction time is measured on days 0 to 9. (The numbers here are simulated
to resemble the well-known sleepstudy data: people differ in baseline by about 25 ms and in how fast they deteriorate by
about 6 ms a day, with day-to-day noise of 26 ms.) How fast does reaction time grow, and how sure are we?

Fit a straight line to all 180 points, ignoring who is who: slope **9.28 ms per day, standard error 1.06**. Fit a mixed model
with a random intercept and slope per subject: slope **9.28, standard error 1.49**. Same estimate, a standard error 40% larger.

Which is right? Repeat the experiment 1,000 times. The pooled least-squares interval covers the true slope **87.4%** of the
time; the mixed model's interval covers it **95.1%**. Pooled OLS treats 180 points as 180 independent pieces of evidence about
the slope, when in fact the subject-to-subject variation in slopes means there are effectively only 18.

## 2. Intuition: two sources of variation

Write subject $i$'s reaction time on day $t$ as

$$y_{it} = (\beta_0 + b_{0i}) + (\beta_1 + b_{1i})\,t + \varepsilon_{it}.$$

The **fixed effects** $\beta_0, \beta_1$ describe the average subject. The **random effects** $b_{0i}, b_{1i}$ describe how subject
$i$ departs from it, and are modelled as draws from $N(0, \Psi)$. The residual $\varepsilon_{it} \sim N(0, \sigma^2)$ is day-to-day noise.

Two things follow.

- **Correlation within a group.** Two measurements on the same subject share $b_{0i}$ and $b_{1i}$, so they are correlated. An
  estimate of the average slope can't average away the between-subject variation $\operatorname{Var}(b_{1i})$ by taking more days per
  subject; only more subjects help. That is why the honest standard error is larger.
- **Partial pooling.** To predict subject $i$'s own slope we can use its 10 points alone (no pooling), the average slope (complete
  pooling), or a compromise that pulls the subject's own estimate towards the average, more so when its data are few or noisy.
  In the hook the compromise has mean squared error 4.52 against 5.5 for the subjects' own least-squares slopes.

"Fixed" and "random" are words about the model, not about the world. A factor is treated as random when its levels are a sample
from a population we want to generalise over (subjects, schools, batches) and when there are enough levels to estimate the
population's variance, typically five or more.

## 3. Definitions

**Linear mixed model** (Laird–Ware form). For group $i = 1, \dots, n$ with $m_i$ observations,

$$y_i = X_i\beta + Z_ib_i + \varepsilon_i, \qquad b_i \sim N(0, \Psi), \quad \varepsilon_i \sim N(0, \sigma^2I_{m_i}),$$

independently across groups and of each other. $X_i$ ($m_i \times p$) holds the fixed-effect covariates, $Z_i$ ($m_i \times q$) the
random-effect covariates (usually a subset of the columns of $X_i$). Stacking all groups, $y = X\beta + Zb + \varepsilon$ with $Z$
block-diagonal.

**Marginal model.** Integrating out $b_i$,

$$y_i \sim N(X_i\beta,\ V_i), \qquad V_i = Z_i\Psi Z_i^\top + \sigma^2I.$$

So a mixed model is a linear model with a structured, block-diagonal error covariance $V$, parameterised by the **variance
components** $\theta = (\Psi, \sigma^2)$.

**Intra-class correlation.** With a random intercept only ($Z_i = \mathbf 1$, $\Psi = \tau^2$), every pair in the same group has

$$\operatorname{Corr}(y_{ij}, y_{ik}) = \rho = \frac{\tau^2}{\tau^2 + \sigma^2}.$$

**Design effect.** For a cluster mean of $m$ observations, $\operatorname{Var}(\bar y) = \dfrac{\sigma^2 + \tau^2}{nm}\big(1 + (m - 1)\rho\big)$. The factor
$\mathrm{deff} = 1 + (m - 1)\rho$ is how much the naive variance understates the truth.

**GLS and BLUP.** Given $\theta$,

$$\hat\beta = (X^\top V^{-1}X)^{-1}X^\top V^{-1}y, \qquad \operatorname{Cov}(\hat\beta) = (X^\top V^{-1}X)^{-1},$$

$$\hat b_i = \Psi Z_i^\top V_i^{-1}(y_i - X_i\hat\beta).$$

$\hat b_i$ is the **best linear unbiased predictor** (BLUP) of $b_i$: the conditional mean $\mathbb E[b_i \mid y_i]$ with $\hat\beta$ plugged in.

**REML.** The variance components are estimated by maximising the restricted log-likelihood

$$\ell_R(\theta) = -\tfrac12\Big(\log\lvert V\rvert + \log\lvert X^\top V^{-1}X\rvert + (y - X\hat\beta)^\top V^{-1}(y - X\hat\beta)\Big),$$

which is the log-likelihood of $n - p$ error contrasts $K^\top y$ with $K^\top X = 0$. Plain ML omits the middle term.

## 4. Worked examples

### (a) Random intercept: the BLUP is a shrunk group mean

Take $y_{ij} = \mu + b_i + \varepsilon_{ij}$ with $m_i$ observations in group $i$. Then $V_i = \sigma^2I + \tau^2\mathbf 1\mathbf 1^\top$, and by the
Sherman–Morrison formula

$$V_i^{-1} = \frac{1}{\sigma^2}\Big(I - \frac{\tau^2}{\sigma^2 + m_i\tau^2}\mathbf 1\mathbf 1^\top\Big).$$

So $\tau^2\mathbf 1^\top V_i^{-1}(y_i - \mu\mathbf 1) = \dfrac{\tau^2m_i}{\sigma^2 + m_i\tau^2}(\bar y_i - \mu)$, that is,

$$\hat b_i = w_i(\bar y_i - \hat\mu), \qquad w_i = \frac{\tau^2}{\tau^2 + \sigma^2/m_i}.$$

This is the eight-schools formula with $\sigma_j^2 = \sigma^2/m_i$. With $\tau^2 = 4$ and $\sigma^2 = 1$, a group with $m = 4$ keeps 94% of its
deviation from the mean, a group with $m = 1$ only 80%. Groups with little data are pulled hardest.

### (b) Random intercept: the fixed effect

For the same model, $\mathbf 1^\top V_i^{-1}\mathbf 1 = m_i/(\sigma^2 + m_i\tau^2)$, so

$$\hat\mu = \frac{\sum_i \bar y_i/(\tau^2 + \sigma^2/m_i)}{\sum_i 1/(\tau^2 + \sigma^2/m_i)}, \qquad \operatorname{Var}(\hat\mu) = \Big(\sum_i\frac{1}{\tau^2 + \sigma^2/m_i}\Big)^{-1}.$$

Each group mean is weighted by its precision as an estimate of $\mu$. If $\tau^2 = 0$ this is the overall mean of all observations;
if $\tau^2$ is large, every group counts equally whatever its size. With equal sizes $m$, $\operatorname{Var}(\hat\mu) = (\tau^2 + \sigma^2/m)/n$, which
falls to $\tau^2/n$ but no further however large $m$ becomes.

### (c) The hook, fitted

REML on the simulated sleep data gives $\hat\sigma = 27.1$, intercept sd 17.2, slope sd 5.59, and correlation $-0.23$ between
them (the truth: 26, 25, 6 and 0.1; eighteen subjects pin down the intercept sd poorly). The fixed slope is 9.28 with
standard error 1.49.

In a balanced design (every subject measured on the same days) GLS gives exactly the average of the 18 per-subject
least-squares slopes, and its standard error equals the "two-stage" one, the sd of those 18 slopes over $\sqrt{18}$. The
variance of each per-subject slope is $\psi_{11} + \sigma^2/S_{tt}$ with $S_{tt} = \sum_t(t - \bar t)^2 = 82.5$; here
$36 + 676/82.5 = 44.19$, so the true standard error is $\sqrt{44.19/18} = 1.57$. Pooled OLS uses only $\sigma^2/(18\,S_{tt})$ plus a
share of $\psi_{11}$ that it has mistaken for noise, and reports 1.06.

## 5. Faded example

A survey samples 20 schools and 10 pupils in each, with intra-class correlation $\rho = 0.2$ for test scores. Someone reports a
95% interval for the mean score as $\bar y \pm 1.96\,s/\sqrt{200}$.

1. The design effect is $1 + (10 - 1)(0.2) = $ ___ . *(2.8)*
2. So the naive standard error is too small by a factor $\sqrt{\text{\_\_\_}}$ = ___ . *(2.8, 1.67)*
3. The naive interval really has half-width $1.96/1.67 = 1.17$ true standard errors, so its coverage is
   $2\Phi(1.17) - 1 = $ ___ . *(0.759; a simulation of 20,000 surveys gives 0.754)*
4. The effective sample size is $200/\mathrm{deff} = $ ___ pupils. *(71)*
5. With $m = 100$ pupils per school and $\rho = 0.01$, the design effect is ___ , although the correlation is tiny. *(1.99)*

## 6. Quick checks

1. In $y_i \sim N(X_i\beta, Z_i\Psi Z_i^\top + \sigma^2I)$, which parameters are the variance components? *($\Psi$ and $\sigma^2$.)*
2. A random intercept with $\tau = 25$, $\sigma = 26$: what is the intra-class correlation? *(625/1301 = 0.48.)*
3. Ignoring the grouping: biased estimates or wrong standard errors? *(In a balanced design, the estimates are unbiased and the
   standard errors are too small for between-group effects.)*
4. Why does REML differ from ML? *(It accounts for the degrees of freedom used to estimate $\beta$, like dividing by $n - p$.)*
5. Which groups' BLUPs are shrunk most? *(Those with the fewest or noisiest observations.)*

## 7. Theory

### GLS is the best linear unbiased estimator

With $V$ known, $V^{-1/2}y = V^{-1/2}X\beta + V^{-1/2}e$ has independent unit-variance errors, so by the Gauss–Markov theorem
least squares on the transformed problem, which is $\hat\beta_{\mathrm{GLS}}$, has the smallest covariance among linear unbiased
estimators. Ordinary least squares, $\hat\beta_{\mathrm{OLS}} = (X^\top X)^{-1}X^\top y$, is still unbiased, but its true covariance is the
sandwich $(X^\top X)^{-1}X^\top VX(X^\top X)^{-1}$, not the $\sigma^2(X^\top X)^{-1}$ that the software reports. The two estimators coincide when
the column space of $X$ is invariant under $V$, which is what happens in the balanced hook; their reported standard errors don't.

### Henderson's mixed-model equations

Treat $b$ as a parameter with a penalty and maximise the joint density $p(y \mid b)\,p(b)$ over $(\beta, b)$:

$$\begin{pmatrix} X^\top X & X^\top Z \\ Z^\top X & Z^\top Z + \sigma^2\Psi_{\mathrm{blk}}^{-1}\end{pmatrix}\begin{pmatrix}\hat\beta\\ \hat b\end{pmatrix} = \begin{pmatrix}X^\top y\\ Z^\top y\end{pmatrix}.$$

Eliminating $\hat b$ from the second row and applying the Woodbury identity to $(Z^\top Z + \sigma^2\Psi_{\mathrm{blk}}^{-1})^{-1}$ recovers
$\hat\beta_{\mathrm{GLS}}$ and $\hat b = \Psi_{\mathrm{blk}}Z^\top V^{-1}(y - X\hat\beta)$. So the BLUP is the solution of a ridge-penalised least-squares problem
with penalty matrix $\sigma^2\Psi^{-1}$. This is how `lme4` computes it: one sparse penalised least-squares solve per
evaluation of the profiled likelihood.

**BLUP is best.** Among predictors $a^\top y$ of $b_i$ with $\mathbb E[a^\top y] = \mathbb E[b_i] = 0$ for every $\beta$, the BLUP minimises
$\mathbb E(a^\top y - b_i)^2$. For known $\beta$ this is just the normal conditional mean $\mathbb E[b_i \mid y] = \Psi Z_i^\top V_i^{-1}(y_i - X_i\beta)$; the
unbiasedness constraint replaces $\beta$ by its GLS estimate.

### Why REML

For a single sample, $\hat\sigma^2_{\mathrm{ML}} = \frac1n\sum(y_i - \bar y)^2$ has expectation $\frac{n - 1}{n}\sigma^2$: ML ignores that $\bar y$ was fitted. In a mixed
model the same bias hits $\tau^2$, and with few groups it is large. Choose $K$ ($N \times (N - p)$, full rank) with $K^\top X = 0$. Then
$K^\top y \sim N(0, K^\top VK)$ does not involve $\beta$, and its log-likelihood is, up to a constant not depending on $\theta$, exactly
$\ell_R(\theta)$ above (Harville 1974); the result doesn't depend on which $K$ is chosen.

For a random intercept with 6 groups of 5, $\tau^2 = 4$ and $\sigma^2 = 1$, the average estimate of $\tau^2$ over 2,000 datasets is
**3.26 by ML and 3.95 by REML**. In a balanced one-way layout REML reproduces the ANOVA estimator
$(\mathrm{MS}_B - \mathrm{MS}_W)/m$ whenever that is positive.

Two cautions. REML likelihoods for models with different fixed effects are not comparable, because the contrasts $K^\top y$ differ;
compare fixed effects with ML fits. And testing $\tau^2 = 0$ puts the null on the boundary of the parameter space, so the
likelihood ratio statistic has the mixture $\frac12\chi^2_0 + \frac12\chi^2_1$ as its null distribution, not $\chi^2_1$
([likelihood ratio tests](/math/statistics/likelihood-ratio-tests/)).

### Inference for fixed effects

$\operatorname{Cov}(\hat\beta) = (X^\top V^{-1}X)^{-1}$ treats $\theta$ as known. Plugging in $\hat\theta$ makes Wald tests anti-conservative in
small samples. The Kenward–Roger correction inflates the covariance and uses an $F$ reference distribution with
Satterthwaite-style denominator degrees of freedom; the parametric bootstrap is the general alternative. With 18 subjects
and a between-subject effect, the effective degrees of freedom are close to 17, not 178.

### Going deeper

- **Generalised linear mixed models** put random effects inside a GLM link: $g(\mathbb E[y \mid b]) = X\beta + Zb$. The likelihood needs an
  integral over $b$ that is no longer Gaussian, done by Laplace approximation or adaptive Gauss–Hermite quadrature. Fixed effects
  then have a *conditional* (subject-specific) meaning, which differs from the *marginal* (population-averaged) effect that
  generalised estimating equations target: for a logistic random intercept the marginal log-odds ratio is attenuated by roughly
  $1/\sqrt{1 + 0.346\tau^2}$.
- **Crossed random effects** (subjects × items in psycholinguistics) give a non-nested $Z$; sparse Cholesky factorisation
  makes them fit quickly.
- **Bayesian fitting** puts priors on $\Psi$ and $\sigma$ and averages over them, which avoids boundary estimates of zero variance
  and singular $\hat\Psi$, common with few groups.

## 8. Pitfalls

- **Ignoring the grouping.** Standard errors for between-group quantities are too small, by the square root of the design
  effect; this is pseudo-replication, and it is the commonest error in applied work on repeated measures.
- **Random effects correlated with covariates.** If $b_i$ is correlated with $x_{ij}$ (richer schools both spend more and have better
  pupils), the random-effects estimate of the covariate's effect is biased. The fixed-effects (within-group) estimator, or
  adding the group mean $\bar x_i$ as a covariate (Mundlak), removes the bias.
- **Too few groups.** With fewer than about five levels the variance component is barely estimable; treat the factor as fixed
  or use a Bayesian prior.
- **Singular fits.** An estimated variance of exactly 0 or a correlation of $\pm1$ means the random-effects structure is too
  rich for the data; simplify it rather than report it.
- **Comparing REML fits with different fixed effects**, or using $\chi^2_1$ for testing a variance component.

## 9. Simulation

`sims/mixed_effects_models.py` fits linear mixed models by REML from scratch (Nelder–Mead on a Cholesky parameterisation of
$\Psi$) and recomputes every number above: the hook's pooled and mixed-model fits and BLUPs, coverage over 1,000 simulated
studies, ML against REML with few groups, and the design-effect table with a coverage simulation. The tour's figures show
partial pooling of subject lines as the variance components change, and the coverage of naive intervals as the intra-class
correlation and cluster size grow.

## 12. Connections

- A mixed model is a <Ref to="math/statistics/linear-models">linear model</Ref> with block-diagonal covariance; GLS, the
  Gauss–Markov theorem and the hat matrix carry over.
- Random effects are the normal <Ref to="math/statistics/hierarchical-models">hierarchical model</Ref> with the hyperparameters
  estimated by REML; that plug-in step is [empirical Bayes](/math/statistics/empirical-bayes/), and the BLUP is the
  James–Stein-type shrinkage estimator with covariates.
- Henderson's equations are ridge regression with a penalty set by the data, and the random-effects covariance
  $Z\Psi Z^\top$ is a kernel: Gaussian-process regression is a mixed model with a continuous index.
- Clustered event times use a random effect in the hazard, the frailty model of
  <Ref to="math/statistics/survival-analysis">survival analysis</Ref>.

## Further reading

- Gelman and Hill, *Data Analysis Using Regression and Multilevel/Hierarchical Models*, ch. 11–13: varying intercepts and slopes in practice.
- Pinheiro and Bates, *Mixed-Effects Models in S and S-PLUS*, ch. 1–2: the theory and computation behind `nlme`.
- Bates, Mächler, Bolker and Walker (2015), "Fitting linear mixed-effects models using lme4".
- Laird and Ware (1982), the longitudinal random-effects model; Robinson (1991), "That BLUP is a good thing".

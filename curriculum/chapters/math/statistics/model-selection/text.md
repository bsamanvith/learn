# Model selection: cross-validation, AIC and BIC

Which predictors belong in the regression? What degree of polynomial? How many clusters, lags, layers?
Every such choice compares models of different size, and the obvious score, how well each fits the
data, is useless for it: a bigger model always fits at least as well. What you want is how well each
model will predict data it hasn't seen. This chapter gives three ways to estimate that:
**cross-validation**, which measures it by holding data out; **AIC**, which corrects the
<Ref to="math/statistics/likelihood">log-likelihood</Ref> by a penalty that estimates the optimism; and
**BIC**, which asks a different question, which model is true, and answers it with a larger penalty. It
ends with the price of choosing: inference after selection is biased.

## 1. Hook: a significant model made of noise

Generate $n = 100$ responses and 50 predictors, all independent standard normal noise. Nothing predicts
anything. Now do what a hurried analyst might: regress $y$ on all 50, keep the predictors with
$p < 0.25$, and refit with just those.

In one run, 14 predictors survive. The refitted model has $R^2 = 0.27$, its overall $F$-test has
$p = 0.013$, and 4 of the 14 coefficients are significant at 5%. Over 2,000 repetitions the overall
$F$-test rejects 94% of the time, and on average 5.6 noise predictors come out "significant".

Every $p$-value in the second fit was computed as if the model had been chosen before seeing the data.
It wasn't, and that is the whole problem. This is Freedman's paradox (1983). The cure is to separate
choosing a model from evaluating it, which is what this chapter is about.

## 2. Intuition: training error is graded on the answers it was shown

A fitted model is tuned to the noise in its own data. Least squares in particular chooses $\hat\beta$ to
make the training residuals as small as possible, so they are smaller than the errors the same model
will make on fresh data. With $p$ coefficients, the fit spends $p$ dimensions of the $n$-dimensional data
on chasing noise (<Ref to="math/statistics/linear-models">linear models</Ref>: the residual lives in
$n - p$ dimensions). Precisely, with fixed $X$ and noise variance $\sigma^2$:

$$\mathbb E[\text{training MSE}] = \sigma^2\Big(1 - \frac pn\Big), \qquad \mathbb E[\text{in-sample prediction MSE}] = \sigma^2\Big(1 + \frac pn\Big)$$

(the second is for new responses at the same $x$'s, when the model is correct). The gap,
$2p\sigma^2/n$, is the **optimism**. At $n = 20$ and $p = 10$ the training error is $0.5\sigma^2$ and the
prediction error $1.5\sigma^2$, three times bigger.

So there are two strategies. **Measure** prediction error directly by predicting data the fit didn't
use (cross-validation). Or **estimate** the optimism and add it back (Mallows' $C_p$, AIC). Both turn the
falling training-error curve into a U-shaped estimate of test error, whose minimum is the choice.

## 3. Definitions

- **Training error**: $\overline{\mathrm{err}} = \frac1n\sum_iL(y_i, \hat f(x_i))$.
- **Test (generalisation) error**: $\mathrm{Err} = \mathbb E\,L(Y, \hat f(X))$ for a new $(X, Y)$, with
  $\hat f$ fixed.
- **$k$-fold cross-validation**: split the data into $k$ folds; for each fold, fit on the others and
  compute the loss on it; average:
  $\mathrm{CV}_k = \frac1n\sum_iL\big(y_i, \hat f^{-\kappa(i)}(x_i)\big)$ where $\kappa(i)$ is $i$'s fold.
  $k = n$ is **leave-one-out** (LOOCV).
- **AIC**: $-2\ell(\hat\theta) + 2p$, with $p$ the number of estimated parameters.
- **AICc**, the small-sample correction: $\mathrm{AIC} + \frac{2p(p+1)}{n - p - 1}$. Burnham and Anderson
  recommend it whenever $n/p$ is below about 40.
- **BIC**: $-2\ell(\hat\theta) + p\log n$.
- **Mallows' $C_p$** (regression, $\sigma^2$ known or estimated from a big model):
  $\frac1n\mathrm{RSS} + \frac{2p\hat\sigma^2}{n}$.

For Gaussian regression with unknown $\sigma^2$, $-2\ell(\hat\theta) = n\log(\mathrm{RSS}/n) + \text{const}$,
so $\mathrm{AIC} = n\log(\mathrm{RSS}/n) + 2(p + 1)$, counting $\sigma^2$ as a parameter. Smaller is better
for all of these.

## 4. Worked examples

### (a) Choosing a polynomial degree

Twenty points with $x$ uniform on $[-1, 1]$ and $y = \sin(3x) + \varepsilon$, $\sigma = 0.3$. Fit polynomials
of degree 0 to 10. Selected rows:

| degree | training MSE | LOOCV | AIC | test error |
|---|---|---|---|---|
| 1 | 0.217 | 0.285 | $-24.5$ | 0.308 |
| 3 | 0.052 | **0.122** | **$-49.1$** | 0.148 |
| 5 | 0.049 | 0.164 | $-46.5$ | 0.134 |
| 8 | 0.040 | 646 | $-44.5$ | 3.60 |

Training error falls at every step. LOOCV, AIC and BIC all pick degree 3. The test error (computed
from the known truth) is lowest at degree 6 (0.121), so the selected model is close to the best but
not exactly it: selection criteria are noisy estimates too. LOOCV explodes for high degrees because the
outermost points have leverage close to 1, and a polynomial fitted without them extrapolates wildly. That
is honest: it is what those models would do on new points near the edges.

### (b) The leave-one-out shortcut

For any linear smoother $\hat y = Hy$ that is refitted by the same rule without point $i$ (least squares
is one), the leave-one-out residual is the ordinary residual inflated by its leverage:

$$y_i - \hat f^{-i}(x_i) = \frac{e_i}{1 - h_{ii}}, \qquad \mathrm{LOOCV} = \frac1n\sum_i\Big(\frac{e_i}{1 - h_{ii}}\Big)^2.$$

One fit gives all $n$ held-out errors. Generalised CV replaces each $h_{ii}$ by the average
$\operatorname{tr}(H)/n$.

### (c) AIC versus BIC

Simulate a cubic truth, $y = x - 1.5x^3 + \varepsilon$, and choose a degree from 0 to 8 by each criterion,
over 2,000 datasets:

| | $n = 30$: picks 3 | too big | too small | $n = 300$: picks 3 | too big |
|---|---|---|---|---|---|
| AIC | 0.56 | 0.41 | 0.03 | 0.74 | 0.26 |
| LOOCV | 0.63 | 0.32 | 0.06 | 0.74 | 0.26 |
| BIC | 0.70 | 0.14 | 0.17 | 0.98 | 0.02 |

AIC and LOOCV behave alike (Stone's theorem). They keep a fixed chance of adding superfluous terms
however large $n$ is, because each extra parameter is accepted when its likelihood-ratio statistic, about
$\chi^2_1$, exceeds 2: probability 0.157. BIC's threshold $\log n$ grows, so its chance of overfitting
vanishes (0.017 per term at $n = 300$), but at small $n$ it underfits more often. Which is better depends
on the goal: prediction (AIC, CV) or identifying a true finite model (BIC).

### (d) Freedman, revisited

Split the hook's 100 observations into two halves. Screen on the first half, refit the kept predictors
on the second. The second-half $p$-values are now honest: under the null they are uniform, and the
overall $F$-test rejects at its nominal 5% rate. The price is power, since each stage uses half the data.

## 5. Faded example

Five points: $x = 1, 2, 3, 4, 5$, $y = 1.2, 1.9, 3.2, 3.8, 5.6$. The least-squares line has residuals
$e = (0.20, -0.17, 0.06, -0.41, 0.32)$.

1. The leverages for simple regression are $h_{ii} = \frac1n + \frac{(x_i - \bar x)^2}{S_{xx}}$ with
   $S_{xx} = 10$. So $h = (\dots)$.
2. The leave-one-out residuals $e_i/(1 - h_{ii})$ are $\dots$
3. LOOCV $= \dots$, against the training MSE $\frac15\sum e_i^2 = 0.077$.

<details><summary>Answers</summary>

1. $h = (0.6, 0.3, 0.2, 0.3, 0.6)$; they sum to 2, the number of coefficients.
2. $(0.50, -0.24, 0.075, -0.59, 0.80)$. The end points' residuals are multiplied by 2.5.
3. $\frac15(0.25 + 0.059 + 0.006 + 0.343 + 0.64) = 0.26$, more than three times the training MSE.
   Refitting five times without each point gives the same numbers.
</details>

## 6. Quick checks

1. Why can't training error choose between nested models?
2. Give the expected optimism of least squares with $p$ coefficients.
3. What does LOOCV cost for least squares, and why?
4. What different questions do AIC and BIC answer?
5. Why are $p$-values after stepwise selection too small?

<details><summary>Answers</summary>

1. The bigger model's training error is never larger, since it can reproduce the smaller model's fit.
2. $2p\sigma^2/n$.
3. One fit: the held-out residuals are $e_i/(1 - h_{ii})$.
4. AIC: which model predicts best (minimises estimated KL risk). BIC: which model is most probable a
   posteriori, consistent for the true model if it's a candidate.
5. The same data chose the predictors because they looked strong, so their apparent strength is partly
   selected noise; the reference distributions ignore the selection.
</details>

## 7. Theory

### The optimism of least squares

Let $y = \mu + \varepsilon$ with $\operatorname{Cov}\varepsilon = \sigma^2I$, and $\hat y = Hy$ for a
fixed linear smoother. Let $y^*$ be an independent copy of $y$ at the same $x$'s. Then

$$\mathbb E\|y^* - \hat y\|^2 - \mathbb E\|y - \hat y\|^2 = 2\sum_i\operatorname{Cov}(y_i, \hat y_i) = 2\sigma^2\operatorname{tr}H.$$

*Proof.* Expand both: $\mathbb E\|y^* - \hat y\|^2 = n\sigma^2 + \mathbb E\|\mu - \hat y\|^2$ because $y^*$
is independent of $\hat y$, while
$\mathbb E\|y - \hat y\|^2 = n\sigma^2 + \mathbb E\|\mu - \hat y\|^2 - 2\mathbb E[\varepsilon^\top(\hat y - \mu)]$,
and $\mathbb E[\varepsilon^\top(\hat y - \mu)] = \mathbb E[\varepsilon^\top H\varepsilon] = \sigma^2\operatorname{tr}H$. $\square$

For least squares $\operatorname{tr}H = p$, giving $2p\sigma^2$ and Mallows' $C_p$. For other linear
smoothers (ridge, splines, kernel smoothers) $\operatorname{tr}H$ is the **effective degrees of freedom**,
a non-integer measure of complexity. The covariance form,
$\mathrm{df} = \sigma^{-2}\sum_i\operatorname{Cov}(y_i, \hat y_i)$, defines degrees of freedom for any
fitting procedure, and is how the lasso's degrees of freedom are computed.

### Why AIC's penalty is 2p

Let the data come from $f_0$ and the model $f_\theta$ have $p$ parameters, with $\theta^*$ its KL projection.
A good model maximises the expected log-likelihood of new data,
$Q(\hat\theta) = \mathbb E_0\log f_{\hat\theta}(X^*)$. The in-sample estimate $\frac1n\ell_n(\hat\theta)$
is optimistic. Using the expansions from <Ref to="math/statistics/mle-asymptotics">MLE asymptotics</Ref>,

$$\mathbb E\Big[\tfrac1n\ell_n(\hat\theta) - Q(\hat\theta)\Big] \approx \frac1n\operatorname{tr}(J^{-1}K),$$

half from $\hat\theta$ fitting the sample better than $\theta^*$ does, half from $\theta^*$ fitting the
population better than $\hat\theta$ does. When the model is correct, $K = J$ and the trace is $p$. So
$-2\ell_n(\hat\theta) + 2p$ estimates $-2n\,\mathbb E\,Q(\hat\theta)$, the expected out-of-sample deviance:
that is AIC, an estimate of KL risk up to a constant. If the model may be wrong, $\operatorname{tr}(\hat J^{-1}\hat K)$
replaces $p$ (Takeuchi's TIC). Stone (1977) showed LOOCV of the log-likelihood is asymptotically
equivalent to AIC.

### Why BIC's penalty is p log n

From the Bayesian side, compare models by their marginal likelihood
$p(y \mid M) = \int f_\theta(y)\,\pi(\theta \mid M)\,d\theta$. For large $n$ the integrand is a narrow peak
of height $f_{\hat\theta}(y)$ and width about $(n\,\det I)^{-1/2}$ in each of $p$ directions (Laplace's
method), so

$$\log p(y \mid M) = \ell_n(\hat\theta) - \frac p2\log n + O(1),$$

and $-2\log p(y \mid M) \approx \mathrm{BIC}$. The $\log n$ is the cost of specifying $p$ parameters to
precision $1/\sqrt n$: an Occam factor. Because the penalty grows with $n$ while a true term's
likelihood gain grows linearly in $n$, BIC is **consistent**: if the true model is among finitely many
candidates, BIC picks it with probability tending to 1. AIC is not consistent but is **efficient**: when
the truth is not in the list (the usual case), its choice predicts asymptotically as well as the best
candidate. No criterion has both properties (Yang, 2005).

### Cross-validation: what it estimates

$k$-fold CV estimates the expected test error of a model fitted on $n(1 - 1/k)$ points, so it is biased
upward a little when learning curves are still falling; LOOCV has almost no such bias. Its variance is
another matter: the $n$ LOO fits are nearly identical, so their errors are highly correlated, and LOOCV
can be more variable than 5- or 10-fold CV. Ten folds is the common compromise. CV estimates the error
of the *procedure*, averaged over training sets, better than the error of the particular fitted model.

Rules for doing it right:

- **Everything that looks at $y$ goes inside the folds**: variable screening, tuning, feature scaling
  that uses outcomes. Screening on all the data and then cross-validating the chosen model reproduces
  Freedman's paradox with a CV number attached.
- **Respect the dependence structure**: block by time for time series, by group for clustered data.
- **Report the CV error of the selected model honestly**: the minimum CV error over many models is itself
  optimistic; nested CV estimates the error of the whole selection procedure.

### Inference after selection

Let a procedure choose model $\hat M$ from data $y$, then report a $t$-interval for a coefficient in
$\hat M$, computed from the same $y$. The interval's coverage is
$P(\theta \in C \mid \hat M = M)$ averaged over the selection, and conditioning on having been selected
changes the distribution. A simple version: two estimates $Z_1, Z_2 \sim N(0, 1)$ of two zero effects;
report the larger $|Z_j|$ with the naive interval $Z_j \pm 1.96$. It covers 0 only 90% of the time; with
10 candidates, 60%.

Remedies:

- **Sample splitting**: select on one part, infer on the other. Valid and simple, costs power.
- **Selective inference**: compute the distribution of the estimate conditional on the selection event
  (for the lasso and forward stepwise this is a truncated normal; Lee et al., 2016).
- **Simultaneous inference over all models** (PoSI, Berk et al., 2013): wider intervals valid whatever
  selection rule was used.
- **Don't select**: fit a larger model with regularisation, or average models with AIC weights
  $\propto e^{-\Delta\mathrm{AIC}/2}$ (Burnham and Anderson).

### Going deeper

- **Bootstrap estimates of optimism** (Efron's .632+) are an alternative to CV for small samples.
- **Minimum description length** gives BIC-like penalties from coding theory: the best model is the
  shortest description of the data.
- **Regularisation paths** turn the discrete choice of predictors into a continuous choice of $\lambda$,
  chosen by CV (<Ref to="math/statistics/regularised-regression">regularised regression</Ref>).
- In machine learning, the same ideas appear as train/validation/test splits, early stopping and the
  **generalisation gap** of <Ref to="ml/classical/generalisation">generalisation</Ref>; overparameterised
  models complicate the U-shape (double descent), but held-out error remains the arbiter.

## 8. Pitfalls

- **Selecting and then testing on the same data.** The headline error of applied statistics; see the hook.
- **Screening outside cross-validation.** Choosing features with all the data, then cross-validating,
  leaks the outcome into every fold.
- **Reading AIC differences as tests.** $\Delta\mathrm{AIC} < 2$ means the models are hard to tell apart,
  not that the smaller is true.
- **Comparing AIC across different data.** All models must be fitted to the same observations (watch
  out for missing values dropped differently) and the same response scale ($\log y$ versus $y$).
- **Plain AIC with few observations per parameter.** With $p$ close to $n$ the training error is
  nearly zero and AIC's $2p$ penalty can't keep up; AICc's extra term grows without bound as $p \to n - 1$.
- **Counting parameters wrong.** A variance parameter counts; the lasso's effective degrees of freedom is
  its number of non-zero coefficients, not $p$.
- **Random CV splits for dependent data.** Time series and grouped data need blocked CV, or the error is
  badly underestimated.

## 9. Simulation

`sims/model_selection.py` recomputes every number above: Freedman's paradox (one run and 2,000 runs),
the optimism table, the polynomial example with LOOCV, 5-fold CV, AIC, BIC and the true test error, the
AIC/BIC/LOOCV comparison over 2,000 datasets at two sample sizes, the five-point LOOCV shortcut checked
against brute force, and the coverage of naive intervals after selecting the largest of 2 or 10 effects.
The tour's figures run the polynomial selection and Freedman's experiment live.

## 12. Connections

- AIC and BIC penalise the <Ref to="math/statistics/likelihood">log-likelihood</Ref>; AIC's penalty comes
  from <Ref to="math/statistics/mle-asymptotics">MLE asymptotics</Ref>.
- The optimism formula and the LOOCV shortcut use the hat matrix of
  <Ref to="math/statistics/linear-models">linear models</Ref>.
- Cross-validation chooses $\lambda$ in <Ref to="math/statistics/regularised-regression">ridge and the lasso</Ref>.
- The ML version of all this is <Ref to="ml/classical/generalisation">generalisation</Ref>.

## Further reading

- Hastie, Tibshirani and Friedman, *The Elements of Statistical Learning*, ch. 7: the best single
  treatment of optimism, effective degrees of freedom and CV, including how to do CV wrong.
- James, Witten, Hastie and Tibshirani, *An Introduction to Statistical Learning*, ch. 5 and §6.1: the
  gentle version.
- Burnham and Anderson, *Model Selection and Multimodel Inference*: the AIC school, including model
  averaging.
- Freedman (1983): four pages that every analyst should read once.

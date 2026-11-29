# Ridge, lasso and sparse regression

Least squares is unbiased and, by Gauss–Markov, the best among unbiased linear estimators
(<Ref to="math/statistics/linear-models">linear models</Ref>). With many predictors, or correlated ones,
"best unbiased" can still be terrible: the variance $\sigma^2(X^\top X)^{-1}$ explodes along directions
the data barely explore. Giving up unbiasedness buys a lot. Penalise the size of the coefficients and
they shrink towards zero, accepting some bias for a large cut in variance. With a squared penalty
(**ridge**) every coefficient shrinks smoothly. With an absolute-value penalty (**lasso**) many become
exactly zero, so the method also selects predictors. This chapter derives both, shows why one gives zeros
and the other doesn't, solves the lasso by coordinate descent, and chooses the penalty by
cross-validation.

## 1. Hook: 30 predictors, 5 that matter

Sixty observations, 30 correlated predictors (correlation $0.6^{|i-j|}$), only 5 with non-zero
coefficients, noise variance 4. Fit four ways and measure the error in predicting a new observation
beyond the irreducible 4, averaged over 40 datasets:

| method | excess prediction error | non-zero coefficients |
|---|---|---|
| least squares | 3.88 | 30 |
| ridge, λ by CV | 1.99 | 30 |
| lasso, λ by CV | 1.10 | 12 (4.6 of the true 5) |
| least squares on the true 5 (oracle) | 0.36 | 5 |

Least squares nearly doubles the prediction error. Ridge halves its excess; the lasso cuts it by
almost three quarters and also says which predictors matter, mostly correctly. Neither knows which 5
are real. The rest of this chapter is why.

## 2. Intuition: buy variance with bias

Mean squared error is bias squared plus variance. Least squares sets bias to zero and accepts whatever
variance $(X^\top X)^{-1}$ dictates. Shrinking an estimate towards zero adds bias proportional to the
true value but cuts variance by the square of the shrinkage factor. With one coefficient $\beta$ and
an orthonormal design, ridge reports $\hat\beta/(1 + \lambda)$, with

$$\mathrm{MSE}(\lambda) = \frac{\sigma^2 + \lambda^2\beta^2}{(1 + \lambda)^2},$$

which at $\lambda = 0$ is $\sigma^2$ and has derivative $-2\sigma^2$ there, so a little shrinkage always
helps. The optimum is $\lambda^* = \sigma^2/\beta^2$: for $\sigma = \beta = 1$, $\lambda = 1$ halves the
MSE. The less signal relative to noise, the more shrinkage pays. This is the same phenomenon as Stein's
paradox in <Ref to="math/statistics/point-estimation">point estimation</Ref>.

Why do the two penalties behave differently? Draw the level sets. Penalised least squares is equivalent
to minimising RSS subject to a budget on the coefficients: $\|\beta\|_2 \le t$ (a disc) or
$\|\beta\|_1 \le t$ (a diamond). The solution is where the smallest RSS ellipse around the least-squares
point first touches the region. A disc is smooth, so the touching point is generically off the axes.
A diamond has corners on the axes, and an ellipse usually hits a corner first: one coefficient is then
exactly zero. In high dimensions the $\ell_1$ ball is almost all corners and edges, so many coefficients
are zero at once.

## 3. Definitions

Standardise each predictor to mean 0 and variance 1 and centre $y$, so the intercept is $\bar y$ and isn't
penalised.

- **Ridge**: $\hat\beta^R_\lambda = \arg\min_\beta\ \|y - X\beta\|^2 + \lambda\|\beta\|_2^2 = (X^\top X + \lambda I)^{-1}X^\top y$.
- **Lasso**: $\hat\beta^L_\lambda = \arg\min_\beta\ \frac12\|y - X\beta\|^2 + \lambda\|\beta\|_1$.
- **Elastic net**: $\arg\min_\beta\ \frac12\|y - X\beta\|^2 + \lambda\big(\alpha\|\beta\|_1 + \frac{1-\alpha}{2}\|\beta\|_2^2\big)$.
- **Group lasso**: with predictors in groups $g$, penalty $\lambda\sum_g\sqrt{p_g}\,\|\beta_g\|_2$.
- **Soft-thresholding**: $S(z, \lambda) = \operatorname{sign}(z)\max(|z| - \lambda, 0)$.
- The **regularisation path** is $\lambda \mapsto \hat\beta_\lambda$ for $\lambda$ from $\lambda_{\max}$
  (where every coefficient is zero) down to near 0.

(Software often scales the RSS by $\frac{1}{2n}$; this only rescales $\lambda$.)

## 4. Worked examples

### (a) Orthonormal predictors: shrink, threshold, or both

If $X^\top X = I$, everything is coordinate-wise. With least-squares coefficients
$\hat\beta = (3, 1.2, 0.4, -0.1)$ and $\lambda = 0.5$:

| method | rule | result |
|---|---|---|
| ridge (penalty $\tfrac\lambda2\sum_j\beta_j^2$) | $\hat\beta_j/(1 + \lambda)$ | $(2, 0.8, 0.27, -0.07)$ |
| lasso | $S(\hat\beta_j, \lambda)$ | $(2.5, 0.7, 0, 0)$ |
| best subset (penalty $\lambda$ per non-zero) | keep if $\lvert\hat\beta_j\rvert > \sqrt{2\lambda}$ | $(3, 1.2, 0, 0)$ |

Ridge shrinks proportionally and never zeroes. Best subset keeps or kills but doesn't shrink what it
keeps (hard thresholding). The lasso does both: it subtracts $\lambda$ from every magnitude and zeroes
what goes negative.

### (b) Ridge in the singular directions

Write $X = UDV^\top$ (<Ref to="math/linalg/svd">SVD</Ref>). Then

$$X\hat\beta^R_\lambda = \sum_j u_j\,\frac{d_j^2}{d_j^2 + \lambda}\,u_j^\top y.$$

Least squares projects $y$ onto each $u_j$; ridge multiplies each projection by $d_j^2/(d_j^2 + \lambda)$.
Directions with small singular values, where the data barely vary and least squares is noisiest, are
shrunk most. For two standardised predictors with correlation 0.9 and $n = 100$, the eigenvalues of
$X^\top X$ are 190 and 10. At $\lambda = 10$ the factors are 0.95 along $x_1 + x_2$ and 0.5 along
$x_1 - x_2$: ridge leaves the well-measured sum almost alone and halves the poorly-measured difference.
The effective degrees of freedom $\sum_jd_j^2/(d_j^2 + \lambda)$ are 1.45.

### (c) Tibshirani's example

Tibshirani's 1996 paper used $\beta = (3, 1.5, 0, 0, 2, 0, 0, 0)$, predictors with correlation
$0.5^{|i-j|}$ and $\sigma = 3$. One dataset with $n = 40$:

| | $\beta_1$ | $\beta_2$ | $\beta_3$ | $\beta_4$ | $\beta_5$ | $\beta_6$ | $\beta_7$ | $\beta_8$ |
|---|---|---|---|---|---|---|---|---|
| least squares | 2.69 | 1.90 | 0.33 | $-0.13$ | 2.16 | $-0.36$ | $-0.94$ | 0.42 |
| lasso, CV minimum ($\lambda = 0.30$) | 2.50 | 1.77 | 0 | 0 | 1.88 | 0 | $-0.49$ | 0.05 |
| lasso, 1-SE rule ($\lambda = 1.48$) | 1.91 | 1.04 | 0 | 0 | 0.98 | 0 | 0 | 0 |

(Here $\lambda$ is on the $\frac{1}{2n}$ scale.) The CV-minimising lasso keeps the three true predictors
and two small false ones; the one-standard-error rule keeps exactly the true three, shrunk harder.

## 5. Faded example

Coordinate descent for the lasso (standardised $X$, $\frac{1}{2n}$ scaling) updates one coefficient at a
time: compute the partial residual's correlation
$z_j = \frac1nx_j^\top(y - \sum_{k \ne j}x_k\beta_k)$, then set $\beta_j = S(z_j, \lambda)$.

1. With $\lambda = 0.3$ and $z_j = 0.83$: $\beta_j = \dots$
2. With $z_j = -0.2$: $\beta_j = \dots$
3. With $z_j = -0.65$: $\beta_j = \dots$
4. Why is $\lambda_{\max} = \max_j|x_j^\top y|/n$ the smallest $\lambda$ at which every coefficient is zero?

<details><summary>Answers</summary>

1. $0.83 - 0.3 = 0.53$.
2. $|{-0.2}| < 0.3$, so 0.
3. $-0.65 + 0.3 = -0.35$.
4. At $\beta = 0$ the partial residual is $y$, so $z_j = x_j^\top y/n$; every update returns 0 exactly when
   all $|z_j| \le \lambda$. That is also the KKT condition for $\beta = 0$ (section 7).
</details>

## 6. Quick checks

1. Give the ridge estimator in closed form.
2. Why does the lasso produce exact zeros and ridge doesn't?
3. What does ridge do to a direction with singular value $d$?
4. What is soft-thresholding, and where does it appear?
5. What is the one-standard-error rule?

<details><summary>Answers</summary>

1. $(X^\top X + \lambda I)^{-1}X^\top y$.
2. The $\ell_1$ penalty is not differentiable at 0, so the optimality condition allows a range of
   gradients there; geometrically, the $\ell_1$ ball has corners on the axes.
3. Multiplies the least-squares fit along it by $d^2/(d^2 + \lambda)$.
4. $S(z, \lambda) = \operatorname{sign}(z)(|z| - \lambda)_+$: the lasso solution for orthonormal $X$ and
   the coordinate-descent update in general.
5. Choose the largest $\lambda$ whose CV error is within one standard error of the minimum: a simpler
   model that is statistically indistinguishable from the best.
</details>

## 7. Theory

### Ridge: existence of a better λ, and the Bayesian view

**Theorem (Hoerl and Kennard, 1970).** For any $\beta$ and $\sigma^2$ there is $\lambda > 0$ with
$\mathbb E\|\hat\beta^R_\lambda - \beta\|^2 < \mathbb E\|\hat\beta^{\mathrm{OLS}} - \beta\|^2$.

*Proof.* In the rotated coordinates $\gamma = V^\top\beta$, ridge's MSE separates:
$\sum_j\frac{\sigma^2d_j^2 + \lambda^2\gamma_j^2}{(d_j^2 + \lambda)^2}$. Its derivative at $\lambda = 0$ is
$\sum_j\big(-2\sigma^2/d_j^4\big) < 0$, so the MSE decreases for small $\lambda > 0$. $\square$

The best $\lambda$ depends on the unknown $\beta$, which is why it must be estimated (section on choosing).

Ridge is also the posterior mode, and here the posterior mean, under the prior $\beta \sim N(0, \tau^2I)$
with $\lambda = \sigma^2/\tau^2$: completing the square as in
<Ref to="math/statistics/bayes-and-map">Bayes and MAP</Ref>. The lasso is the posterior mode under
independent Laplace priors $\propto e^{-\lambda|\beta_j|/\sigma^2}$, but not the posterior mean, which is
never exactly zero.

### The lasso: optimality conditions

The lasso objective is convex but not differentiable where some $\beta_j = 0$. Its optimality
(KKT) conditions use the subgradient of $|\cdot|$, which is $\operatorname{sign}(\beta_j)$ if
$\beta_j \ne 0$ and any value in $[-1, 1]$ if $\beta_j = 0$
(<Ref to="math/optimisation/convexity-and-constraints">convexity and constraints</Ref>):

$$x_j^\top(y - X\hat\beta) = \lambda\operatorname{sign}(\hat\beta_j)\ \text{ if } \hat\beta_j \ne 0, \qquad |x_j^\top(y - X\hat\beta)| \le \lambda\ \text{ if } \hat\beta_j = 0.$$

Read them aloud: every active predictor has the same absolute correlation $\lambda$ with the residual,
and every inactive one has less. A predictor enters the model only when its correlation with the current
residual reaches $\lambda$. At $\lambda \ge \lambda_{\max} = \max_j|x_j^\top y|$, $\beta = 0$ satisfies them.

For orthonormal $X$ the conditions decouple into $\hat\beta^{\mathrm{OLS}}_j - \beta_j \in \lambda\,\partial|\beta_j|$,
whose solution is soft-thresholding.

**Penalised and constrained forms.** For every $\lambda \ge 0$ there is $t$ such that the lasso solution
also minimises RSS subject to $\|\beta\|_1 \le t$ (Lagrange duality for convex problems). That is what
justifies the ellipse-and-diamond picture.

### Coordinate descent and the path

Minimising over $\beta_j$ with the others fixed is a one-dimensional lasso:

$$\beta_j \leftarrow \frac{S\big(\tfrac1nx_j^\top r^{(j)}, \lambda\big)}{\tfrac1n\|x_j\|^2},\qquad r^{(j)} = y - \sum_{k \ne j}x_k\beta_k.$$

Because the non-smooth part is separable, cycling through coordinates converges to the global minimum
(Tseng, 2001). Friedman, Hastie and Tibshirani's glmnet makes it fast: start at $\lambda_{\max}$, decrease
$\lambda$ along a grid, and start each fit from the previous solution (**warm starts**). Since most
coefficients stay zero, each update is cheap, and the whole path costs about as much as one least-squares
fit.

The lasso path is piecewise linear in $\lambda$ (least-angle regression computes it exactly). The number of
non-zero coefficients is an unbiased estimate of the lasso's degrees of freedom (Zou, Hastie and
Tibshirani, 2007), so $C_p$-type formulas work with it in place of $p$.

### Correlated predictors: elastic net and group lasso

If two predictors are nearly identical, the lasso tends to pick one arbitrarily and drop the other, and
which one changes from sample to sample. Ridge splits the effect between them evenly. The **elastic
net** mixes the penalties: its $\ell_1$ part still gives zeros, and its $\ell_2$ part makes the objective
strictly convex, so strongly correlated predictors get similar coefficients and enter together (Zou and
Hastie's grouping effect). It is also well defined when $p > n$ and selects more than $n$ predictors if
needed.

When predictors come in natural groups (the dummy variables of one categorical predictor, the basis
functions of one smooth term), the **group lasso** penalises each group's $\ell_2$ norm. The penalty is
non-differentiable only at $\beta_g = 0$, so whole groups are in or out; the update for one group is
block soft-thresholding, $\beta_g \leftarrow (1 - \lambda/\|z_g\|)_+z_g$.

### Choosing λ

Fit the path on a grid of about 100 values, compute $K$-fold CV error at each (the fold fits also use warm
starts), and choose either:

- $\lambda_{\min}$, the CV minimiser, best for prediction; or
- $\lambda_{1\mathrm{SE}}$, the largest $\lambda$ with CV error within one standard error of the minimum,
  a sparser model with essentially the same estimated error.

Everything that looks at $y$ must be inside the folds, as in
[model selection](/math/statistics/model-selection/); and the standardisation should use only
each fold's training part. Inference after choosing $\lambda$ inherits the problems of post-selection
inference.

### Going deeper

- **When does the lasso find the true support?** With $s$ true non-zeros of size well above
  $\sigma\sqrt{\log p/n}$, it recovers the support with high probability if the design satisfies an
  *irrepresentable* condition: no inactive predictor is too well explained by the active ones. Its
  prediction error is $O(s\log p/n)$ under a restricted-eigenvalue condition: almost as good as knowing the
  support, paying only $\log p$ for searching (Hastie, Tibshirani and Wainwright, ch. 11).
- **Lasso bias.** Large coefficients are shrunk by $\lambda$ too. Refitting least squares on the selected
  set (relaxed lasso) or using non-convex penalties (SCAD, MCP) reduces it.
- **Ridge in high dimensions.** With $p > n$ ridge still works, and as $\lambda \to 0$ it converges to the
  minimum-norm interpolator, the object behind double descent.
- **Weight decay** in neural networks is ridge on the weights; for plain gradient descent the two are the
  same up to step-size scaling (<Ref to="ml/classical/regularisation">regularisation</Ref>).

## 8. Pitfalls

- **Not standardising.** Penalties compare coefficient sizes, which depend on units. Standardise the
  predictors (and report coefficients on the original scale), and never penalise the intercept.
- **Reading lasso zeros as "no effect".** Among correlated predictors, which one the lasso keeps is
  partly luck; a zero means "not needed given the others at this λ".
- **Using λ chosen by CV for inference.** The selected coefficients' naive standard errors and $p$-values
  are invalid; see post-selection inference.
- **CV leakage.** Standardising, screening or imputing with all the data before CV leaks information into
  the held-out folds.
- **Comparing λ across software.** Some scale the RSS by $1/2$, some by $1/(2n)$, some multiply the
  penalty by $n$; $\lambda$ values aren't portable.

## 9. Simulation

`sims/regularised_regression.py` recomputes every number above with a hand-written coordinate-descent
lasso (no scikit-learn): the 30-predictor comparison of least squares, ridge, lasso (CV minimum and 1-SE)
and the oracle over 40 datasets, the orthonormal-design table, the one-coefficient MSE curve, the SVD
shrinkage factors, Tibshirani's example with its CV-chosen $\lambda$'s, and the faded example's updates.
The tour's figures show the disc-and-diamond geometry with a draggable least-squares point, and live paths
with cross-validation for Tibshirani's example.

## 12. Connections

- Ridge and the lasso modify the least squares of <Ref to="math/statistics/linear-models">linear
  models</Ref>, and ridge acts on the <Ref to="math/linalg/svd">singular values</Ref>.
- Shrinkage is the bias–variance trade-off of <Ref to="math/statistics/point-estimation">point
  estimation</Ref>, Stein's paradox included.
- The lasso's optimality conditions are subgradient KKT conditions from
  <Ref to="math/optimisation/convexity-and-constraints">convexity and constraints</Ref>.
- $\lambda$ is chosen by the cross-validation of [model selection](/math/statistics/model-selection/).
- Ridge is a Gaussian-prior MAP estimate (<Ref to="math/statistics/bayes-and-map">Bayes and MAP</Ref>),
  and in ML it is weight decay (<Ref to="ml/classical/regularisation">regularisation</Ref>).

## Further reading

- James, Witten, Hastie and Tibshirani, *An Introduction to Statistical Learning*, §6.2: the gentle version
  with code.
- Hastie, Tibshirani and Friedman, *The Elements of Statistical Learning*, §3.4 and 3.8: the geometry, the
  paths and least-angle regression.
- Hastie, Tibshirani and Wainwright, *Statistical Learning with Sparsity*: everything about the lasso,
  including when it works.
- Friedman, Hastie and Tibshirani (2010): the coordinate-descent algorithm, short and practical.

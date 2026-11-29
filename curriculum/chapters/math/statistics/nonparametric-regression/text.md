# Nonparametric regression: splines and GAMs

<Ref to="math/statistics/linear-models">Linear models</Ref> assume the regression function $m(x) = \mathbb E[y \mid x]$ is a straight line, or a
combination of a few chosen functions. Often nobody knows its shape. Nonparametric regression estimates $m$ assuming only
that it is smooth. There are two ways to do it. **Local** methods average the responses of nearby points. **Penalised** methods fit a
very flexible curve and charge it for wiggling. Both turn out to be linear in $y$, both have one smoothing knob, and that knob
trades bias against variance exactly as the bandwidth does in <Ref to="math/statistics/density-estimation">density estimation</Ref>.
With many features, fitting one smooth function per feature and adding them up, a generalised additive model, keeps the
flexibility without the curse of dimension.

## 1. Hook: how flexible?

Take 150 points with $x$ uniform on $[0, 1]$ and $y = m(x) + \varepsilon$, where $m(x) = \sin(12(x + 0.2))/(x + 0.2)$ and $\varepsilon \sim N(0, 0.5^2)$. The curve swings fast on the left
and slowly on the right. Fit it, and measure the mean squared error against the true $m$ over $[0, 1]$.

- A cubic polynomial: MSE **1.63**. It can't bend enough.
- A degree-20 polynomial: MSE **9.9**, with an error of 43 near an end. It bends everywhere, mostly at the edges where there is little data.
- A degree-10 polynomial happens to do well (0.032), but nothing in the data told you to stop at 10.
- A smoothing spline whose roughness penalty is chosen by generalised cross-validation: MSE **0.029**, using the equivalent of 12.3 parameters.

A global polynomial has one knob, the degree, and turning it changes the fit everywhere at once. Local and penalised smoothers
also have one knob, but it acts locally and continuously, and it can be set from the data.

## 2. Intuition: local averages

To guess $m(x)$, average the $y$ values of the points whose $x_i$ are near $x$. That is the whole idea; the rest is about doing it well.

- **How near?** A window of half-width about $h$, the bandwidth. A wide window averages many points (low variance) but mixes in
  values of $m$ far from $m(x)$ (bias). A narrow one is faithful but noisy.
- **Weighted how?** Give closer points more weight with a kernel $K((x_i - x)/h)$, so the fit changes smoothly as $x$ moves.
- **Average, or fit a line?** A plain weighted average is biased wherever the points are lopsided around $x$, for instance at the
  edge of the data, where all the neighbours lie on one side. Fitting a weighted straight line through the neighbours and reading
  off its height at $x$ corrects for the lopsidedness. This is local linear regression.

Splines reach the same place from the other direction. Start from a curve flexible enough to pass through every point, and
penalise its curvature $\int g''^2$. A large penalty forces a straight line; a zero penalty allows interpolation; in between, the fit
behaves like a local average whose window is set by the penalty.

## 3. Definitions

Data $(x_1, y_1), \dots, (x_n, y_n)$ with $y_i = m(x_i) + \varepsilon_i$, $\mathbb E\varepsilon_i = 0$, $\operatorname{Var}\varepsilon_i = \sigma^2$, and $x_i$ drawn from a density $p$ (random design) or fixed.
Write $K_h(u) = K(u/h)/h$ for a kernel $K$ as in density estimation, with $\sigma_K^2 = \int u^2K$ and $R(K) = \int K^2$.

**Nadaraya–Watson (local constant) estimator.**

$$\hat m_{\mathrm{NW}}(x) = \frac{\sum_iK_h(x - x_i)y_i}{\sum_iK_h(x - x_i)} = \frac{\text{kernel estimate of } \int y\,p(x, y)\,dy}{\text{kernel estimate of } p(x)}.$$

**Local linear estimator.** At each $x$, solve the weighted least-squares problem

$$(\hat a, \hat b) = \arg\min_{a, b}\sum_iK_h(x - x_i)\big(y_i - a - b(x_i - x)\big)^2, \qquad \hat m_{\mathrm{LL}}(x) = \hat a.$$

With $s_k = \sum_iK_h(x - x_i)(x_i - x)^k$, the solution is $\hat m_{\mathrm{LL}}(x) = \sum_iw_i(x)y_i$ with $w_i(x) \propto K_h(x - x_i)\big(s_2 - (x_i - x)s_1\big)$, normalised to sum to 1.
Local polynomials of degree $p$ fit a degree-$p$ polynomial instead. **LOESS** is local linear (or quadratic) regression with
a tricube kernel, a nearest-neighbour bandwidth (the window holds a fixed fraction of the data) and optional robustness weights.

**Regression spline.** Fix knots $\xi_1 < \dots < \xi_k$. A cubic spline is a function that is a cubic polynomial between knots and has
two continuous derivatives at them; the cubic splines with these knots form a vector space of dimension $k + 4$, spanned for
example by B-splines. Fitting one is ordinary least squares on that basis. A **natural** cubic spline is linear beyond the boundary
knots (dimension $k$).

**Smoothing spline.** For $\lambda > 0$,

$$\hat m_\lambda = \arg\min_g\ \sum_{i = 1}^n\big(y_i - g(x_i)\big)^2 + \lambda\int g''(t)^2\,dt$$

over all $g$ with square-integrable second derivative. $\lambda \to 0$ interpolates; $\lambda \to \infty$ gives the least-squares line.

**Linear smoother.** An estimator whose fitted values are $\hat{\boldsymbol y} = S\boldsymbol y$ for a matrix $S$ depending on the $x_i$ and the smoothing
parameter but not on $y$. All of the above are linear smoothers. The **effective degrees of freedom** are $\operatorname{df} = \operatorname{tr}S$; for least squares on
$p$ basis functions, $S$ is the hat matrix and $\operatorname{tr}S = p$.

**Additive model.** For $x \in \mathbb R^d$, $m(x) = \alpha + \sum_{j = 1}^dg_j(x_j)$, with each $g_j$ smooth and $\mathbb E g_j(x_j) = 0$ for identifiability. A **generalised
additive model** (GAM) puts the sum through a link: $\eta(\mathbb E[y \mid x]) = \alpha + \sum_jg_j(x_j)$, as a <Ref to="math/statistics/linear-models">linear model</Ref> becomes a GLM.

## 4. Worked examples

### (a) Bias and variance of local linear regression

Take $m$ twice continuously differentiable, $p$ continuous and positive at an interior $x$, $h \to 0$ and $nh \to \infty$. Then

$$\mathbb E[\hat m_{\mathrm{LL}}(x) \mid x_{1:n}] - m(x) \approx \frac{h^2}{2}\sigma_K^2m''(x), \qquad \operatorname{Var}[\hat m_{\mathrm{LL}}(x) \mid x_{1:n}] \approx \frac{\sigma^2R(K)}{nh\,p(x)}.$$

The bias is the density-estimation bias with $m''$ in place of $f''$: peaks are cut, troughs filled. The variance is $\sigma^2$ divided by the
effective number of points in the window, $nhp(x)$ (up to the constant $1/R(K)$), so it is largest where data are sparse.

In the hook's setting with $n = 200$, $h = 0.05$ and a Gaussian kernel, at $x = 0.5$ we have $m''(0.5) = -145.4$, so the predicted bias is
$\frac{0.05^2}{2}(-145.4) = -0.182$; over 1,000 simulated samples it is $-0.172$. The predicted standard deviation is $\sqrt{0.25 \times 0.282/(200 \times 0.05)} = 0.084$; simulated, $0.089$.

### (b) The boundary, and why local *linear*

For Nadaraya–Watson the interior bias has an extra term,

$$\frac{h^2}{2}\sigma_K^2\Big(m''(x) + 2\frac{m'(x)p'(x)}{p(x)}\Big),$$

the **design bias**: if more points lie to the right of $x$ and $m$ is rising, the average is pulled up. At a boundary it is worse.
At $x = 0$ all neighbours lie to the right, the weighted average of $x_i - x$ is of order $h$, not 0, and the bias is of order $hm'(0)$.

In the hook's curve, $m'(0) = -61$. With $h = 0.05$ and $n = 200$:

| | bias at $x = 0$ | at $x = 0.02$ | at $x = 0.5$ | sd at $x = 0.5$ |
|---|---|---|---|---|
| Nadaraya–Watson | $-2.19$ | $-1.36$ | $-0.17$ | 0.103 |
| local linear | $-0.30$ | $-0.10$ | $-0.17$ | 0.089 |

Local linear regression fits the slope, so the lopsided design no longer matters: its bias stays of order $h^2$ at the boundary and has
no design term inside. Its variance at a boundary is somewhat larger (it is extrapolating a line), a price worth paying. Fan (1993) showed
that local linear regression is the best linear smoother, in a minimax sense, among all choices of weights. Nadaraya–Watson's extra
spread at $x = 0.5$ comes from the same design term: the slope $m'(0.5) \approx -10.6$ times a random imbalance of the neighbours.

### (c) Degrees of freedom and cross-validation

Because $\hat{\boldsymbol y} = S\boldsymbol y$, the leave-one-out residual needs no refitting:

$$y_i - \hat m_{-i}(x_i) = \frac{y_i - \hat m(x_i)}{1 - S_{ii}}, \qquad \mathrm{CV} = \frac1n\sum_i\Big(\frac{y_i - \hat m(x_i)}{1 - S_{ii}}\Big)^2.$$

(Proof for local polynomials, splines and least squares: refitting with $y_i$ replaced by $\hat m_{-i}(x_i)$ leaves the fit unchanged, since that point lies on it;
writing this out row $i$ of $S$ gives the identity.) **Generalised cross-validation** replaces each $S_{ii}$ by their average $\operatorname{tr}S/n$:

$$\mathrm{GCV} = \frac{\frac1n\sum_i(y_i - \hat m(x_i))^2}{(1 - \operatorname{tr}S/n)^2}.$$

For one sample of the hook ($n = 150$), local linear fits give:

| $h$ | df $= \operatorname{tr}S$ | CV | GCV | true MSE $+ \sigma^2$ |
|---|---|---|---|---|
| 0.01 | 40.6 | 0.270 | 0.273 | 0.319 |
| 0.02 | 20.9 | 0.241 | 0.244 | 0.292 |
| 0.04 | 11.2 | 0.239 | 0.240 | 0.315 |
| 0.08 | 6.3 | 0.395 | 0.385 | 0.486 |
| 0.16 | 3.8 | 1.006 | 0.969 | 1.244 |

CV and GCV estimate the prediction error of a new response, which is the true MSE plus $\sigma^2 = 0.25$. Both track it, both rise steeply once the fit
is too smooth, and both are flat over a range of small $h$. CV chose $h = 0.031$ (MSE 0.053); the best $h$ for this sample, known only to an oracle, was 0.017 (MSE 0.040).

### (d) Smoothing splines are ridge regressions

The smoothing-spline problem is over infinitely many functions, yet its solution is a **natural cubic spline with knots at the distinct $x_i$**.
Proof sketch: given any $g$, let $\tilde g$ be the natural cubic spline interpolating $g$ at the $x_i$. Then $\tilde g$ has the same residuals, and an integration by parts
shows $\int\tilde g''^2 \le \int g''^2$, with equality only if $g = \tilde g$ (exercise NR.7).

So write $g = \sum_k\theta_kN_k$ in a basis of natural splines, $\boldsymbol N_{ik} = N_k(x_i)$, $\Omega_{jk} = \int N_j''N_k''$. The criterion becomes
$\lVert \boldsymbol y - \boldsymbol N\theta\rVert^2 + \lambda\theta^\top\Omega\theta$, a generalised ridge regression:

$$\hat\theta = (\boldsymbol N^\top\boldsymbol N + \lambda\Omega)^{-1}\boldsymbol N^\top\boldsymbol y, \qquad S_\lambda = \boldsymbol N(\boldsymbol N^\top\boldsymbol N + \lambda\Omega)^{-1}\boldsymbol N^\top.$$

In the Reinsch form $S_\lambda = (I + \lambda\mathcal K)^{-1}$ for a fixed positive semi-definite $\mathcal K$ with eigenvalues $0 = d_1 = d_2 < d_3 \le \dots$. The eigenvectors are a
sequence of increasingly wiggly "Demmler–Reinsch" functions, and the spline shrinks the $k$-th by $1/(1 + \lambda d_k)$: lines pass untouched,
wiggles are damped. Hence $\operatorname{df}(\lambda) = \sum_k1/(1 + \lambda d_k)$, falling from $n$ to 2.

In practice one uses fewer knots than data points. **P-splines** take 20 to 40 evenly spaced B-splines and penalise second differences of
neighbouring coefficients, which is nearly the same fit at a fraction of the cost; the figures in this chapter use them.

## 5. Faded example

A running mean takes, at each $x_i$, the average of the $k = 5$ responses with the nearest $x$ values (itself included). $n = 100$.

1. Row $i$ of $S$ has five entries equal to ___ , one of them on the diagonal, so $S_{ii} = $ ___ . *(1/5; 1/5)*
2. The effective degrees of freedom are $\operatorname{tr}S = $ ___ . *(20)*
3. If the residual sum of squares is 18, the average squared residual is 0.18 and GCV is $0.18/(1 - 20/100)^2 = $ ___ . *(0.281)*
4. Here every $S_{ii}$ equals $\operatorname{tr}S/n$, so CV and GCV ___ . *(agree)*
5. With $k = 10$, the variance of each fitted value is $\sigma^2/10$ instead of $\sigma^2/5$, but the bias grows roughly like the square of the window width, so
   by a factor of about ___ . *(4)*

## 6. Quick checks

1. Why is Nadaraya–Watson biased at the edge of the data even when $m$ is linear? *(The neighbours are all on one side, so it averages values
   of $m$ from one side only; local linear fits the slope and is exact for linear $m$.)*
2. What does $\operatorname{tr}S$ measure? *(The effective number of parameters, for counting degrees of freedom in a linear smoother.)*
3. As $\lambda \to \infty$, what does a smoothing spline become? *(The least-squares line, which has zero penalty.)*
4. How do you get leave-one-out residuals of a linear smoother from one fit? *(Divide each residual by $1 - S_{ii}$.)*
5. Why do additive models escape the curse of dimension? *(Each component is a one-dimensional smooth, estimated at the one-dimensional
   rate $n^{-4/5}$.)*

## 7. Theory

### Rates

Balancing $h^4$ against $1/(nh)$ exactly as in density estimation, the integrated mean squared error of local linear regression,
$\int\big(\frac{h^4}{4}\sigma_K^4m''(x)^2 + \frac{\sigma^2R(K)}{nhp(x)}\big)p(x)\,dx$ over an interior region, is minimised at $h^* \propto n^{-1/5}$ with error of order $n^{-4/5}$. For
the hook's curve, the best error over $h$ falls from 0.044 at $n = 100$ to 0.0013 at $n = 6{,}400$, a fitted rate of $n^{-0.85}$, and the best $h$ shrinks like
$n^{-0.22}$. Stone (1982) proved that, over functions with $s$ bounded derivatives in $d$ dimensions, no estimator does better than $n^{-2s/(2s + d)}$, and
that local polynomials of degree $s - 1$ attain it. For $s = 2$, $d = 1$ that is $n^{-4/5}$; for $d = 10$ it is $n^{-2/7}$.

The smoothing spline behaves like a kernel smoother with a variable bandwidth. Silverman (1984) showed that its weights are
approximately an "equivalent kernel" $\frac{1}{h(x)}\kappa\big(\frac{x_i - x}{h(x)}\big)$ with

$$\kappa(u) = \tfrac12e^{-\lvert u\rvert/\sqrt2}\sin\big(\tfrac{\lvert u\rvert}{\sqrt2} + \tfrac\pi4\big), \qquad h(x) = \Big(\frac{\lambda}{np(x)}\Big)^{1/4}.$$

The window widens where data are sparse, automatically, and $h \propto n^{-1/5}$ corresponds to $\lambda/n \propto n^{-4/5}$. The kernel has small negative side lobes, which
is why spline fits can overshoot a little near sharp changes.

### Choosing the smoothing parameter

- **CV and GCV** estimate prediction error; GCV, proposed by Craven and Wahba (1979) for splines, is invariant to rotations of the data and
  slightly more stable. Both target $\mathbb E(\text{new }y - \hat m(x))^2$ and, like density cross-validation, the minimiser converges slowly and sometimes
  undersmooths.
- **Mallows' $C_p$ / unbiased risk**: $\frac1n\lVert \boldsymbol y - S\boldsymbol y\rVert^2 + \frac{2\sigma^2}{n}\operatorname{tr}S$, an unbiased estimate of the in-sample prediction error when $\sigma^2$ is known. Here $\operatorname{tr}S$ plays
  exactly the role of the parameter count.
- **REML / marginal likelihood**: treat the penalised coefficients as random effects with variance $\sigma^2/\lambda$, as in <a href="/math/statistics/mixed-effects-models/">mixed models</a>, and estimate
  $\lambda$ by restricted maximum likelihood. This is the method recommended for modern GAM software and is less prone to undersmoothing than GCV.

### Additive models and backfitting

If $m(x) = \alpha + \sum_jg_j(x_j)$, then $g_j(x_j) = \mathbb E[y - \alpha - \sum_{k \ne j}g_k(x_k) \mid x_j]$: each component is the regression of the partial residual on its own feature.
**Backfitting** turns this into an algorithm. Start with $g_j = 0$; repeatedly, for $j = 1, \dots, d$, set

$$\hat g_j \leftarrow S_j\Big(\boldsymbol y - \hat\alpha - \sum_{k \ne j}\hat g_k\Big), \qquad\text{then centre } \hat g_j.$$

This is Gauss–Seidel iteration for the linear system that characterises the penalised fit. Buja, Hastie and Tibshirani (1989) showed that it
converges when each $S_j$ is symmetric with eigenvalues in $[0, 1]$, as smoothing splines are. Correlated features slow it down, the same way
correlated predictors slow coordinate descent: in the simulation with four features, backfitting converges in 6 sweeps when the features are
independent, 14 at correlation 0.5 and 71 at 0.9.

Each component is estimated at the one-dimensional rate (Stone, 1985). With $d = 4$ smooth components and $n = 500$, the additive fit has test error
**0.014** against the true regression function; the best full four-dimensional kernel smoother has **0.146**, ten times worse. The price is the assumption:
an additive model can't represent interactions such as $x_1x_2$ unless you add a two-dimensional term for them. For a GAM with a link, backfitting
runs inside the IRLS loop of a GLM ("local scoring"); modern software instead writes all components in one penalised spline basis and fits
them jointly by penalised IRLS, with one $\lambda_j$ per component chosen by REML.

### Going deeper

- **Wavelets and local adaptivity.** A single bandwidth can't suit a function that is flat in one place and spiky in another. Wavelet thresholding
  and locally adaptive splines (trend filtering) adapt, attaining minimax rates over Besov classes where linear smoothers can't.
- **Reproducing kernel Hilbert spaces.** The smoothing spline is the minimiser of a penalised loss in the RKHS with norm $\int g''^2$ (plus a null space of lines).
  Replacing that norm by another gives kernel ridge regression, and the Kimeldorf–Wahba correspondence identifies the fit with the posterior mean of a
  [Gaussian process](/ml/classical/gaussian-processes/).
- **Inference.** Pointwise intervals from $\hat m \pm 2\hat\sigma\lVert S_{x\cdot}\rVert$ cover $\mathbb E\hat m(x)$, not $m(x)$: the bias is of the same order as the standard error at the optimal $h$.
  Remedies are undersmoothing, bias correction, or Bayesian intervals from the GP view, which Nychka (1988) showed have good average coverage.

## 8. Pitfalls

- **Global polynomials of high degree**: they oscillate wildly near the ends of the data (the Runge phenomenon in statistical form).
- **Nadaraya–Watson at the edges**: its boundary bias is of order $h$; prefer local linear.
- **Intervals that ignore bias**: a band of $\pm 2$ standard errors around a smoother can systematically miss peaks.
- **Extrapolation**: a smoother says nothing beyond the data, and a natural spline continues linearly, which is a guess.
- **Ignoring interactions in a GAM**: check residuals against pairs of features, or add tensor-product terms.
- **Counting parameters wrongly**: after choosing $\lambda$ from the data, compare models by effective degrees of freedom, not by the number of knots.

## 9. Simulation

`sims/nonparametric_regression.py` fits polynomials, Nadaraya–Watson, local linear and smoothing splines to the hook's data, measures bias and
variance at the boundary and inside over 1,000 samples, finds the best error over the bandwidth for $n$ from 100 to 6,400 and fits the rate, tabulates
degrees of freedom with CV and GCV, and compares backfitted additive models with a four-dimensional kernel smoother. The tour's figures let you
switch smoother, drag the smoothing parameter, see the weights each fitted value puts on the data, and step backfitting by hand.

## 12. Connections

- Linear smoothers are <Ref to="math/statistics/linear-models">linear models</Ref> on a basis: hat matrices, degrees of freedom and $C_p$ come from there.
- Kernels, bandwidths and rates are those of <Ref to="math/statistics/density-estimation">density estimation</Ref>; Nadaraya–Watson is a ratio of two kernel estimates.
- Penalised splines are random-effects models ([mixed-effects models](/math/statistics/mixed-effects-models/)) and Gaussian-process posteriors
  ([Gaussian processes](/ml/classical/gaussian-processes/)).
- $k$-nearest-neighbour regression is a local average with an adaptive window ([nearest neighbours and kernels](/ml/classical/knn-and-kernels/)), and
  [quantile regression](/math/statistics/quantile-regression/) replaces the squared loss with the pinball loss.

## Further reading

- Wasserman, *All of Nonparametric Statistics*, ch. 5.
- Hastie, Tibshirani and Friedman, *The Elements of Statistical Learning*, ch. 5–6 and 9.1.
- Green and Silverman, *Nonparametric Regression and Generalized Linear Models*.
- Wood, *Generalized Additive Models: An Introduction with R*, for practice.
- Fan and Gijbels, *Local Polynomial Modelling and Its Applications*, for the theory of local regression.

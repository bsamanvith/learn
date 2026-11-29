# Quantile regression

Least squares estimates the conditional mean $\mathbb E[y \mid x]$. Often the question is about something else: the price a house will
sell for at worst, the delivery time you can promise 90% of the time, or whether a drug helps the sickest patients and not only the
average one. These are questions about **conditional quantiles**. In <Ref to="math/statistics/choosing-a-loss">choosing a loss</Ref> the pinball loss turned out
to target a quantile. Fitting a <Ref to="math/statistics/linear-models">linear model</Ref> with that loss gives quantile regression: one line for
each quantile level, which together describe the whole conditional distribution.

## 1. Hook: an interval that is wrong in both places

Take 300 points with $x$ uniform on $[0, 1]$ and $y = 1 + 2x + (0.25 + 1.5x)\varepsilon$, $\varepsilon \sim N(0, 1)$: the noise grows with $x$. You want a 90% prediction interval for a new $y$.

The textbook interval from least squares, $\hat y \pm t\,s$, has the same width everywhere. Over 1,000 simulated data sets, each tested on
fresh points, it covers **89.6%** of new responses overall, which looks fine. But for $x < 1/3$ it covers 99.7%, too wide to be useful, and for $x > 2/3$
it covers only **76.9%**.

Fit two quantile regressions instead, at $\tau = 0.05$ and $\tau = 0.95$, and use the band between them. It covers 89.4% overall, 89.1% for $x < 1/3$ and
89.4% for $x > 2/3$. The band is 1.65 wide on the left and 4.92 on the right, following the noise.

## 2. Intuition: tilting the absolute value

The median of a sample minimises $\sum\lvert y_i - q\rvert$: moving $q$ up by a little adds to the loss for each point below $q$ and subtracts for each point above,
so the best $q$ has as many points on each side.

Now tilt the loss: charge a point above $q$ at rate $\tau$ and a point below at rate $1 - \tau$. Moving $q$ up changes the loss at rate
$(1 - \tau)\cdot\#\{\text{below}\} - \tau\cdot\#\{\text{above}\}$, which is zero when a fraction $\tau$ of the points lie below $q$. So the tilted loss is minimised at the sample
$\tau$-quantile. With $\tau = 0.9$, the loss makes it nine times cheaper to sit above a point than below it, and the minimiser climbs until 90% of
the points are underneath.

Replace the constant $q$ by a line $x^\top\beta$, and the same balancing happens for the residuals: the fitted line has about a fraction $\tau$ of the
points below it. If the noise spreads out as $x$ grows, the 0.9 line must rise faster than the 0.1 line to keep 90% and 10% beneath it. The
quantile lines fan out, and their slopes tell you how $x$ changes the spread as well as the centre.

## 3. Definitions

**Pinball (check) loss.** For $\tau \in (0, 1)$,

$$\rho_\tau(u) = u\big(\tau - \mathbf 1\{u < 0\}\big) = \begin{cases}\tau u, & u \ge 0,\\ (\tau - 1)u, & u < 0.\end{cases}$$

**Conditional quantile.** $Q_y(\tau \mid x) = \inf\{q : F_{y \mid x}(q) \ge \tau\}$. It minimises $\mathbb E[\rho_\tau(y - q) \mid x]$ over $q$.

**Linear quantile regression.** Assume $Q_y(\tau \mid x) = x^\top\beta(\tau)$ (the vector $x$ includes a 1). The regression quantile is

$$\hat\beta(\tau) = \arg\min_{\beta \in \mathbb R^p}\sum_{i = 1}^n\rho_\tau\big(y_i - x_i^\top\beta\big).$$

At $\tau = 1/2$ this is least absolute deviations, **median regression**.

**Linear program.** Split each residual into positive and negative parts, $y_i - x_i^\top\beta = u_i^+ - u_i^-$ with $u_i^\pm \ge 0$:

$$\min_{\beta, u^+, u^-}\ \tau\boldsymbol 1^\top u^+ + (1 - \tau)\boldsymbol 1^\top u^- \quad\text{subject to}\quad \boldsymbol X\beta + u^+ - u^- = \boldsymbol y,\ u^\pm \ge 0.$$

**Location–scale model.** $y = x^\top\beta + (x^\top\gamma)\varepsilon$ with $\varepsilon \sim F$ independent of $x$ and $x^\top\gamma > 0$. Then $Q_y(\tau \mid x) = x^\top\big(\beta + \gamma F^{-1}(\tau)\big)$: linear in $x$ for every $\tau$, with slopes
that change with $\tau$ unless $\gamma$ is a multiple of the intercept direction.

## 4. Worked examples

### (a) The fanning lines

In the hook's model, $\beta = (1, 2)$ and $\gamma = (0.25, 1.5)$, so $Q(\tau \mid x) = 1 + 0.25z_\tau + (2 + 1.5z_\tau)x$ with $z_\tau = \Phi^{-1}(\tau)$. On one sample of 300:

| $\tau$ | true intercept | estimated | true slope | estimated | residuals $< 0$ | $n\tau$ |
|---|---|---|---|---|---|---|
| 0.05 | 0.59 | 0.67 | $-0.47$ | $-0.59$ | 14 | 15 |
| 0.25 | 0.83 | 0.79 | 0.99 | 1.21 | 74 | 75 |
| 0.50 | 1.00 | 0.98 | 2.00 | 2.19 | 149 | 150 |
| 0.75 | 1.17 | 1.14 | 3.01 | 3.19 | 224 | 225 |
| 0.95 | 1.41 | 1.38 | 4.47 | 4.44 | 284 | 285 |

Least squares gives slope 2.11: an average effect. Quantile regression shows that $x$ barely moves the bottom of the distribution (slope near 0 at
$\tau = 0.05$) and moves the top a lot (4.4 at $\tau = 0.95$). In every fit exactly two residuals are zero, and the count of negative residuals sits just below $n\tau$.

### (b) Five points by hand

Data: $(1, 2), (2, 1), (3, 4), (4, 3), (5, 7)$. The objective is convex and piecewise linear in $\beta$, so its minimum is at a vertex: a line through two data points.
Checking all ten:

- $\tau = 0.8$: the best line passes through $(1, 2)$ and $(5, 7)$, $y = 0.75 + 1.25x$. Residuals $0, -2.25, -0.5, -2.75, 0$; loss $0.2(2.25 + 0.5 + 2.75) = 1.1$. Three residuals are
  negative, and $3 \le n\tau = 4 \le 5$ nonpositive, as the balancing condition requires.
- $\tau = 0.5$: two lines tie with loss 2.5, through $(1, 2), (3, 4)$ and through $(3, 4), (5, 7)$, and so does every line "between" them. The median regression is
  **not unique** here. With continuous data this happens with probability 0 for most $\tau$, but small or discrete data sets show it.

### (c) Robustness and efficiency

Median regression ignores how far a point lies from the line, only which side it is on, so an outlier in $y$ can't drag it. The price is efficiency
under normal noise. With homoscedastic errors of density $f$, the asymptotic variance of $\hat\beta(1/2)$ is $\frac{1}{4f(0)^2}(\boldsymbol X^\top\boldsymbol X)^{-1}$ against $\sigma^2(\boldsymbol X^\top\boldsymbol X)^{-1}$
for least squares. Simulating the slope with $n = 200$ (2,000 samples):

| errors | sd, least squares | sd, median regression | variance ratio LS / median | theory $4f(0)^2\sigma^2$ |
|---|---|---|---|---|
| normal | 0.243 | 0.306 | 0.63 | $2/\pi = 0.64$ |
| $t_3$ | 0.423 | 0.338 | 1.57 | 1.62 |
| Cauchy | 103 | 0.399 | huge | $\infty$ |

Median regression loses 36% efficiency with normal noise, wins with $t_3$ noise, and is the only one that works with Cauchy noise.

## 5. Faded example

A 95% interval for the conditional quantile slope, by the formula for iid errors. Normal errors with $\sigma = 1$, $\tau = 0.9$, and $(\boldsymbol X^\top\boldsymbol X)^{-1}_{22} = 0.06$ for the slope.

1. The quantile of the noise is $z_{0.9} = $ ___ , and the density there is $\varphi(1.2816) = $ ___ . *(1.2816; 0.1755)*
2. The variance factor is $\tau(1 - \tau)/f^2 = 0.09/0.1755^2 = $ ___ . *(2.92)*
3. The slope's standard error is $\sqrt{2.92 \times 0.06} = $ ___ . *(0.419)*
4. For least squares it would be $\sqrt{0.06} = 0.245$, so the 0.9-quantile slope is ___ times as uncertain. *(1.71)*
5. At $\tau = 0.99$ the density at the quantile is 0.0267 and the factor is $0.0099/0.0267^2 \approx$ ___ : extreme quantiles are hard to estimate. *(13.9)*

## 6. Quick checks

1. What does the pinball loss with $\tau = 0.75$ target? *(The 0.75-quantile.)*
2. Why is quantile regression a linear program? *(The loss is piecewise linear; splitting residuals into positive and negative parts makes the
   objective and constraints linear.)*
3. Under what noise do all quantile lines have the same slope? *(Homoscedastic noise, $y = x^\top\beta + \varepsilon$ with $\varepsilon$ independent of $x$; the lines are parallel.)*
4. If $\hat Q(\tau \mid x)$ is the conditional quantile of $y > 0$, what is the conditional quantile of $\log y$? *($\log\hat Q(\tau \mid x)$: quantiles commute with increasing maps; means
   don't.)*
5. What does quantile regression need from the noise distribution? *(Nothing parametric; its standard errors depend on the density at the quantile.)*

## 7. Theory

### Why the loss targets the quantile

For a random $Y$ with cdf $F$, $\frac{d}{dq}\mathbb E\rho_\tau(Y - q) = -\tau P(Y > q) + (1 - \tau)P(Y < q) = F(q) - \tau$ (at continuity points). The function is convex, so it is minimised where $F(q)$
crosses $\tau$. Conditioning on $x$ gives the conditional version, and a linear model for $Q(\tau \mid x)$ makes the population criterion $\mathbb E\rho_\tau(y - x^\top\beta)$ minimised at
$\beta(\tau)$ whenever the model is correct.

### Properties of the solution (Koenker and Bassett, 1978)

- **Interpolation.** The linear program has a basic optimal solution: a $\hat\beta$ that fits some $p$ observations exactly. So at least $p$ residuals are zero.
- **Balancing.** If $N^-$, $N^0$, $N^+$ count negative, zero and positive residuals, then $N^- \le n\tau \le N^- + N^0$. Proof: move $\beta$ in the direction that raises the fit
  everywhere by a constant; the directional derivative of the objective is $(1 - \tau)(N^- + N^0) - \tau N^+$ upward and $\tau(N^+ + N^0) - (1 - \tau)N^-$ downward, and both must be $\ge 0$.
- **Equivariance.** $\hat\beta(\tau; a\boldsymbol y + \boldsymbol X\gamma) = a\hat\beta(\tau; \boldsymbol y) + \gamma$ for $a > 0$; $\hat\beta(\tau; -\boldsymbol y) = -\hat\beta(1 - \tau; \boldsymbol y)$; reparametrising $\boldsymbol X \to \boldsymbol XA$ gives $A^{-1}\hat\beta$. And for any increasing $h$,
  $Q_{h(y)}(\tau \mid x) = h(Q_y(\tau \mid x))$; a model fitted to $\log y$ transforms back exactly, which is false for means.
- **Robustness in $y$.** Moving an observation further out along the side it is already on does not change the fit. Quantile regression is not robust to
  outliers in $x$: a high-leverage point can pull the line through itself.

### Asymptotics

Let $f_i$ be the conditional density of $y_i$ at $x_i^\top\beta(\tau)$, and

$$D_0 = \lim\frac1n\sum_ix_ix_i^\top, \qquad D_1 = \lim\frac1n\sum_if_ix_ix_i^\top.$$

Under regularity conditions,

$$\sqrt n\big(\hat\beta(\tau) - \beta(\tau)\big) \xrightarrow{d} N\big(0,\ \tau(1 - \tau)D_1^{-1}D_0D_1^{-1}\big).$$

The proof sketch: the subgradient condition $\frac1n\sum_ix_i\psi_\tau(y_i - x_i^\top\hat\beta) \approx 0$, with $\psi_\tau(u) = \tau - \mathbf 1\{u < 0\}$, has mean $-D_1(\beta - \beta(\tau))$ near the truth and a
central limit theorem with variance $\tau(1 - \tau)D_0$ (each $\psi_\tau$ is a centred Bernoulli). For iid errors, $f_i = f(F^{-1}(\tau))$ and the variance is $\frac{\tau(1 - \tau)}{f(F^{-1}(\tau))^2}D_0^{-1}$, the
variance of a sample quantile in the role of $\sigma^2$. The factor $\tau(1 - \tau)/f^2$, called the sparsity, grows quickly in the tails.

**Inference in practice** needs the unknown $f_i$. Options are a difference quotient of the fitted quantile function ("Hendricks–Koenker" sandwich),
rank-score tests that avoid estimating the density, and the bootstrap (pairs, or the wild/gradient bootstrap).

### Crossing, and what to do about it

The population quantile lines can't cross, but fitted ones can, especially for close $\tau$ and small $n$, or when extrapolating. In simulations with $n = 50$
and mild heteroscedasticity, the lines for $\tau = 0.9$ and $0.95$ crossed somewhere in $[0, 1]$ in **48%** of samples. Fixes:

- **Rearrangement** (Chernozhukov, Fernández-Val and Galichon, 2010): at each $x$, sort the fitted values $\hat Q(\tau_1 \mid x), \dots, \hat Q(\tau_k \mid x)$. This never makes the estimate worse in
  $L^p$ distance to the truth.
- **Joint fitting with non-crossing constraints**, or a location–scale model fitted for all $\tau$ at once.

### Beyond linear

- **Nonparametric quantile regression**: replace $x^\top\beta$ by a spline with a penalty (quantile smoothing splines use a total-variation penalty, which keeps
  the problem a linear program), or by local linear fits with the pinball loss, as in [nonparametric regression](/math/statistics/nonparametric-regression/).
- **Quantile regression forests** keep all training responses in each leaf and report the weighted empirical quantile, giving every $\tau$ at once.
- **Neural networks** trained with the pinball loss, one output per $\tau$, are standard for probabilistic forecasting; the sum of pinball losses over a grid of
  $\tau$ approximates the continuous ranked probability score.

### Coverage of quantile intervals

The interval $[\hat Q(\alpha/2 \mid x), \hat Q(1 - \alpha/2 \mid x)]$ has coverage tending to $1 - \alpha$ if the model is correct, but no finite-sample guarantee, and it undercovers when the
model is misspecified or overfitted. **Conformalised quantile regression** (Romano, Patterson and Candès, 2019) fits the two quantiles on one half of
the data, measures on the other half how far outside the band points fall, and widens the band by the $(1 - \alpha)$ empirical quantile of those
excesses: exact finite-sample coverage, with the adaptive width kept. See [conformal prediction](/math/statistics/conformal-prediction/).

## 8. Pitfalls

- **Reading a quantile slope as an effect on individuals.** $\beta(0.9)$ describes how the 0.9-quantile of the distribution shifts with $x$, not what happens to the
  person who was at the 0.9-quantile; people can change rank.
- **Ignoring crossing**: report rearranged curves, or check the fitted quantiles are ordered on the region of interest.
- **Extreme $\tau$ with small $n$**: with 100 points, the 0.99 line is determined by one or two observations, and its standard error is huge.
- **Trusting naive standard errors**: the iid formula is wrong under heteroscedasticity, which is usually why you used quantile regression in the first place.
  Use a sandwich or the bootstrap.
- **Outliers in $x$**: quantile regression is robust in $y$ only.

## 9. Simulation

`sims/quantile_regression.py` solves quantile regression as a linear program, fits the hook's heteroscedastic model at five levels, measures the
coverage of least-squares and quantile intervals by region over 1,000 data sets (normal and skewed noise), compares the efficiency of median
regression and least squares under normal, $t_3$ and Cauchy noise, counts crossings, and solves the five-point example. The tour's figures let you tilt
the loss and watch its minimiser move, and fit quantile lines to data whose noise you control.

## 12. Connections

- The pinball loss and why it targets quantiles: <Ref to="math/statistics/choosing-a-loss">choosing a loss</Ref>.
- Median regression is the $L^1$ cousin of <Ref to="math/statistics/linear-models">least squares</Ref>, and the robust regressions of
  [M-estimation](/math/statistics/m-estimation-and-robustness/) sit between them.
- Conformal calibration turns quantile fits into guaranteed intervals ([conformal prediction](/math/statistics/conformal-prediction/)), and quantile forecasts
  are the standard output of [forecasting](/math/statistics/forecasting/) models.

## Further reading

- Koenker and Hallock, "Quantile regression", *Journal of Economic Perspectives* (2001): the short introduction.
- Koenker, *Quantile Regression*, ch. 1–4.
- Koenker and Bassett, "Regression quantiles", *Econometrica* (1978).
- Chernozhukov, Fernández-Val and Galichon (2010) on crossing; Meinshausen (2006) on quantile forests.

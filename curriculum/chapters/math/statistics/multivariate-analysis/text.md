# Multivariate analysis

Most data sets record several things about each unit: height and weight, ten blood markers, the pixels of an image. One
can analyse each variable on its own, but that throws away how they move together, and how they move together is often the
whole story. Multivariate analysis does inference on the mean *vector* and the covariance *matrix* of a
<Ref to="math/probability/the-gaussian">multivariate normal</Ref>. Its tools are matrix versions of familiar ones: a distance that
measures in the covariance's own units, a t-test for a whole vector, an analysis of variance for vectors, and canonical
correlation, which finds the most strongly related pair of combinations of two sets of variables by an
<Ref to="math/linalg/svd">SVD</Ref>.

## 1. Hook: two non-results that add up to a strong one

Two groups of 30 people each have two measurements, strongly correlated ($\rho = 0.9$, unit variances). In the population, group A is 0.3 standard deviations
higher on the first measurement and 0.3 lower on the second. On one simulated sample:

- A t-test on the first measurement gives $p = 0.15$.
- A t-test on the second gives $p = 0.20$.
- Hotelling's $T^2$, which tests both means at once, gives $T^2 = 39.9$ and $p = 3 \times 10^{-7}$.

This isn't luck. Over 5,000 samples, the t-test on one variable detects the difference 21% of the time, Bonferroni-corrected t-tests on both 28%, and
Hotelling's test **99.7%**. The reason is geometric. Because the two measurements usually move together, a person who is high on one and low on the
other is unusual, and the groups differ exactly in that unusual direction. Seen one variable at a time, the difference is small next to the spread. Seen in
the direction across the correlation, the spread is small and the difference is large.

## 2. Intuition: measure in the data's own units

A scatter of correlated data looks like a tilted ellipse. Along its long axis, a step of 1 unit is ordinary; along the short axis, the same step is
extraordinary. The right ruler stretches the short axis and shrinks the long one until the ellipse becomes a circle, and then measures ordinary
distance. That is **whitening**: multiply by $\Sigma^{-1/2}$. Distances after whitening are **Mahalanobis distances**.

Everything else follows from the same move:

- Hotelling's $T^2$ is the squared Mahalanobis distance between the sample mean and the hypothesised mean, in units of the mean's own covariance.
- It is also the largest squared t-statistic over all linear combinations $a^\top x$: the test looks in every direction and reports the best one, and its null
  distribution accounts for that search.
- Canonical correlation whitens *two* sets of variables separately, then finds the directions in which they agree most.

## 3. Definitions

Let $x_1, \dots, x_n$ be iid $N_p(\mu, \Sigma)$, $\bar x = \frac1n\sum x_i$ and $S = \frac{1}{n - 1}\sum(x_i - \bar x)(x_i - \bar x)^\top$.

**Wishart distribution.** If $z_1, \dots, z_m$ are iid $N_p(0, \Sigma)$, then $\sum_iz_iz_i^\top \sim W_p(\Sigma, m)$. It is the matrix version of $\sigma^2\chi^2_m$, with mean $m\Sigma$.

**Sampling theorem.** $\bar x \sim N_p(\mu, \Sigma/n)$, $(n - 1)S \sim W_p(\Sigma, n - 1)$, and $\bar x$ and $S$ are independent.

**Mahalanobis distance.** $d_\Sigma(x, y) = \sqrt{(x - y)^\top\Sigma^{-1}(x - y)}$. If $x \sim N_p(\mu, \Sigma)$ then $d_\Sigma(x, \mu)^2 \sim \chi^2_p$.

**Hotelling's $T^2$ (one sample).** For $H_0 : \mu = \mu_0$,

$$T^2 = n(\bar x - \mu_0)^\top S^{-1}(\bar x - \mu_0), \qquad \frac{n - p}{p(n - 1)}T^2 \sim F_{p, n - p}\ \text{ under } H_0.$$

**Two samples** of sizes $n_1, n_2$ with common $\Sigma$ and pooled covariance $S_p$: $T^2 = \frac{n_1n_2}{n_1 + n_2}(\bar x_1 - \bar x_2)^\top S_p^{-1}(\bar x_1 - \bar x_2)$, and
$\frac{n_1 + n_2 - p - 1}{p(n_1 + n_2 - 2)}T^2 \sim F_{p, n_1 + n_2 - p - 1}$.

**MANOVA.** With $g$ groups, the within-group and between-group scatter matrices are $W = \sum_k\sum_{i \in k}(x_i - \bar x_k)(x_i - \bar x_k)^\top$ and $B = \sum_kn_k(\bar x_k - \bar x)(\bar x_k - \bar x)^\top$.
**Wilks' lambda** is $\Lambda = \det W/\det(W + B) = \prod_j(1 + \lambda_j)^{-1}$, with $\lambda_j$ the eigenvalues of $W^{-1}B$. Small $\Lambda$ rejects equal means.

**Canonical correlation.** For random vectors $x \in \mathbb R^p$, $y \in \mathbb R^q$ with covariance blocks $\Sigma_{xx}, \Sigma_{yy}, \Sigma_{xy}$, the canonical correlations $\rho_1 \ge \rho_2 \ge \dots$ are the
singular values of

$$K = \Sigma_{xx}^{-1/2}\Sigma_{xy}\Sigma_{yy}^{-1/2},$$

and with singular vectors $u_j, v_j$ the canonical variates are $a_j^\top x$, $b_j^\top y$ with $a_j = \Sigma_{xx}^{-1/2}u_j$, $b_j = \Sigma_{yy}^{-1/2}v_j$.

## 4. Worked examples

### (a) Mahalanobis distance

Take $\Sigma = \begin{pmatrix}1 & 0.9\\ 0.9 & 1\end{pmatrix}$, so $\Sigma^{-1} = \frac{1}{0.19}\begin{pmatrix}1 & -0.9\\ -0.9 & 1\end{pmatrix}$. Two points at the same Euclidean distance 2.83 from the mean:

- $(2, 2)$: $d^2 = (4 + 4 - 2 \times 0.9 \times 4)/0.19 = 0.8/0.19 = 4.2$, so $d = 2.05$. Along the ellipse's long axis: unremarkable ($\chi^2_2$ tail probability 0.12).
- $(2, -2)$: $d^2 = (8 + 7.2)/0.19 = 80$, so $d = 8.94$. Across the ellipse: essentially impossible ($4 \times 10^{-18}$).

Even $(1, -1)$, at Euclidean distance 1.41, has Mahalanobis distance 4.47.

### (b) The hook, by the numbers

The population difference $\delta = (0.3, -0.3)$ has $\delta^\top\Sigma^{-1}\delta = (0.09 + 0.09 + 2 \times 0.9 \times 0.09)/0.19 = 1.8$, so the groups are $D = 1.34$ standard deviations apart in the
whitened space, against 0.3 on each variable alone. Hotelling's test has noncentrality $\frac{n_1n_2}{n_1 + n_2}D^2 = 15 \times 1.8 = 27$, and its power is $P(F'_{2, 57}(27) > F_{0.95}) = 0.997$, matching
the simulation. A univariate t-test sees noncentrality $15 \times 0.09 = 1.35$ and has power about 0.2.

### (c) MANOVA

Three groups of 20, three variables, group means $(0, 0, 0)$, $(0.5, 0, 0)$, $(0, 0.5, 0)$, identity covariance. One sample gives eigenvalues of $W^{-1}B$ of 0.196 and 0.116 (at most
$\min(p, g - 1) = 2$ are nonzero), so $\Lambda = 1/(1.196 \times 1.116) = 0.749$. Bartlett's approximation $-(N - 1 - (p + g)/2)\log\Lambda = 56 \times 0.288 = 16.15$ on $p(g - 1) = 6$ degrees of
freedom gives $p = 0.013$. Under the null, the test rejected 5.0% of 3,000 simulated data sets. Other summaries of the same eigenvalues are Pillai's trace
$\sum\lambda_j/(1 + \lambda_j)$, the Hotelling–Lawley trace $\sum\lambda_j$ and Roy's largest root $\lambda_1$; with two groups all four reduce to $T^2$.

### (d) Canonical correlation, and its optimism

Let $z$ be a shared factor and $x = (z + e_1, e_2, e_3)$, $y = (z + e_4, e_5)$ with all $e$'s independent standard normal. The only relation is through $z$: the first canonical
correlation is $\operatorname{corr}(z + e_1, z + e_4) = 0.5$ and the second is 0. Sample canonical correlations average:

| $n$ | first | second |
|---|---|---|
| 20 | 0.625 | 0.266 |
| 50 | 0.549 | 0.172 |
| 200 | 0.512 | 0.086 |
| 2000 | 0.501 | 0.028 |

CCA maximises a correlation over $p + q - 2$ free directions, so it overfits. With ten pure-noise variables on each side and $n = 30$, the first sample canonical
correlation averages **0.92**.

## 5. Faded example

A one-sample $T^2$ test with $p = 3$, $n = 25$ and $T^2 = 12$.

1. The scaled statistic is $\frac{n - p}{p(n - 1)}T^2 = \frac{22}{72} \times 12 = $ ___ . *(3.67)*
2. It has an $F$ distribution with ___ and ___ degrees of freedom. *(3; 22)*
3. The 5% critical value of $F_{3, 22}$ is 3.05, so the test ___ $H_0$. *(rejects)*
4. If $\Sigma$ were known, $T^2 = n(\bar x - \mu_0)^\top\Sigma^{-1}(\bar x - \mu_0) \sim \chi^2_3$, whose 5% critical value is 7.81; the $F$ version's critical value on the $T^2$ scale is $3.05 \times 72/22 = $ ___ , larger because $S$ is estimated. *(9.98)*
5. With $p = 24$ and $n = 25$ the denominator degrees of freedom are $n - p = $ ___ ; with $p \ge n$, $S$ is singular and $T^2$ is ___ . *(1; undefined)*

## 6. Quick checks

1. Why does Mahalanobis distance call $(2, -2)$ far but $(2, 2)$ near, when $\rho = 0.9$? *(The first goes across the correlation, where the spread is small.)*
2. What is the distribution of $(x - \mu)^\top\Sigma^{-1}(x - \mu)$ for $x \sim N_p(\mu, \Sigma)$? *($\chi^2_p$.)*
3. Why can Hotelling's test reject when every univariate test fails to? *(It looks in the best direction $a$, which may be a contrast between correlated variables.)*
4. What are canonical correlations, in linear-algebra terms? *(Singular values of the whitened cross-covariance $\Sigma_{xx}^{-1/2}\Sigma_{xy}\Sigma_{yy}^{-1/2}$.)*
5. What goes wrong with $S$ when $p$ is close to $n$? *(Its eigenvalues spread far from the true ones, and it is singular when $p \ge n$.)*

## 7. Theory

### The sampling theorem

Choose an orthogonal $n \times n$ matrix $H$ whose first row is $\boldsymbol 1^\top/\sqrt n$, and set $Z = H\boldsymbol X$ (rows are observations). The rows of $Z$ are independent $N_p(\cdot, \Sigma)$, because
an orthogonal mixing of iid Gaussian rows is iid Gaussian. The first row is $\sqrt n\bar x$; the other $n - 1$ have mean 0. And $\sum_i(x_i - \bar x)(x_i - \bar x)^\top = \sum_{i \ge 2}z_iz_i^\top$, a sum of $n - 1$ outer
products of iid $N_p(0, \Sigma)$ vectors, independent of $z_1$. That is the Wishart law and the independence, exactly as for $\bar x$ and $s^2$ in one dimension.

### Hotelling's $T^2$ as a union of t-tests

For any fixed $a \ne 0$, the t-statistic for $H_0 : a^\top\mu = a^\top\mu_0$ is $t(a) = \sqrt n\,a^\top(\bar x - \mu_0)/\sqrt{a^\top Sa}$. By the Cauchy–Schwarz inequality in the inner product $S$,

$$\max_{a \ne 0}t(a)^2 = n(\bar x - \mu_0)^\top S^{-1}(\bar x - \mu_0) = T^2,$$

attained at $a \propto S^{-1}(\bar x - \mu_0)$. So rejecting when $T^2 > c$ rejects whenever *some* linear combination is significant at the inflated threshold $c$, which gives simultaneous
confidence intervals for every $a^\top\mu$ (Scheffé-type). The distribution follows from two facts. With $v = \bar x - \mu_0$, $nv^\top\Sigma^{-1}v \sim \chi^2_p$ under $H_0$; and, for any fixed $v$, $v^\top\Sigma^{-1}v/v^\top S^{-1}v \sim \chi^2_{n - p}/(n - 1)$, independently of $v$ (a property of the Wishart distribution). The ratio of the two is $T^2$, which gives the $F$ law. $T^2$ is also the likelihood-ratio test, and it is invariant under $x \mapsto Ax + b$ for invertible $A$: the
units and the coordinate system don't matter.

### Canonical correlation as an SVD

We want to maximise $\operatorname{corr}(a^\top x, b^\top y) = a^\top\Sigma_{xy}b/\sqrt{a^\top\Sigma_{xx}a\,b^\top\Sigma_{yy}b}$. Substitute $u = \Sigma_{xx}^{1/2}a$, $v = \Sigma_{yy}^{1/2}b$: the objective becomes $u^\top Kv/(\lVert u\rVert\lVert v\rVert)$,
maximised by the top singular pair of $K$, with value $\rho_1$. Later pairs maximise subject to being uncorrelated with the earlier ones, which in $u, v$ coordinates is orthogonality: the
remaining singular pairs. Special cases: with $q = 1$, $\rho_1$ is the multiple correlation $R$ of regressing $y$ on $x$; with $y$ a one-hot group indicator, CCA is linear discriminant analysis
([Fisher's discriminant](/ml/classical/generative-classifiers/)). Bartlett's test of $\rho_{k + 1} = \dots = 0$ uses $-(n - 1 - (p + q + 1)/2)\sum_{j > k}\log(1 - \hat\rho_j^2) \approx \chi^2_{(p - k)(q - k)}$.

### When $p$ grows with $n$

The classical theory fixes $p$ and lets $n \to \infty$. When $p/n \to \gamma \in (0, 1)$, even with $\Sigma = I$ the eigenvalues of $S$ do not concentrate at 1: their histogram converges to the
**Marchenko–Pastur** law on $[(1 - \sqrt\gamma)^2, (1 + \sqrt\gamma)^2]$. For $p = 50$, $n = 100$, the eigenvalues spread from 0.10 to 2.71 (edges 0.09 and 2.91). Consequences:

- $S^{-1}$ greatly magnifies noise in the small-eigenvalue directions; Hotelling's test keeps its size (5.0% at $p = 20$, $n = 60$ in the simulation) but loses power fast, and fails once $p \ge n - 1$.
- **Shrinkage** estimators $\hat\Sigma = (1 - w)S + wT$ towards a target $T$ (Ledoit–Wolf) or sparse inverse covariances
  ([Gaussian graphical models](/math/statistics/gaussian-graphical-models/)) are needed for stable Mahalanobis distances and discriminants.
- CCA must be regularised (ridge CCA, sparse CCA), as example (d) showed.

See [high-dimensional statistics](/math/statistics/high-dimensional-statistics/) for the general picture.

### Assumptions

The $F$ and $\chi^2$ laws need multivariate normality and, for two samples, equal covariances. $T^2$ is fairly robust to non-normality for moderate $n$ (by the multivariate CLT), less so to
unequal covariances with unequal sample sizes; the Welch-type James or Yao corrections, or permutation versions of $T^2$, handle that. Box's M test for equal covariances is very
sensitive to non-normality and is rarely worth trusting.

## 8. Pitfalls

- **Running $p$ separate tests instead of one multivariate test**: you lose power against differences across correlated variables and must correct for multiplicity.
- **Euclidean distance on correlated or differently scaled variables**: outliers across the correlation hide; use Mahalanobis distance, with a robust covariance if outliers may distort $S$.
- **Reading canonical correlations from small samples**: they are biased upwards, and with $p + q$ close to $n$ they can be near 1 for pure noise.
- **Inverting $S$ when $p$ is comparable to $n$**: shrink it first.
- **Interpreting canonical weights $a_j$ as importance**: with correlated variables they are unstable; look at structure correlations $\operatorname{corr}(x_k, a_j^\top x)$ instead.

## 9. Simulation

`sims/multivariate_analysis.py` reproduces the hook and the power comparison against the noncentral $F$, checks the size of $T^2$ for $p = 2, 5, 20$, computes Mahalanobis
distances, compares sample-covariance eigenvalues with the Marchenko–Pastur edges, runs a three-group MANOVA and its size, and measures the bias of sample canonical
correlations. The tour's figures let you change the correlation and the direction of a group difference and watch univariate and multivariate tests disagree, and grow
the number of variables in a CCA until it finds correlation in noise.

## 12. Connections

- The model is the <Ref to="math/probability/the-gaussian">multivariate Gaussian</Ref>; whitening, canonical correlations and principal axes are <Ref to="math/linalg/svd">SVDs</Ref>.
- Covariance structure is modelled by [factor analysis](/math/statistics/factor-analysis/) and estimated sparsely by [Gaussian graphical models](/math/statistics/gaussian-graphical-models/).
- MANOVA generalises [ANOVA](/math/statistics/anova/); Mahalanobis distance drives LDA ([generative classifiers](/ml/classical/generative-classifiers/)) and
  [anomaly detection](/ml/classical/anomaly-detection/).

## Further reading

- Johnson and Wichern, *Applied Multivariate Statistical Analysis*, ch. 4–6 and 10, for practice.
- Anderson, *An Introduction to Multivariate Statistical Analysis*, for the full theory.
- Mardia, Kent and Bibby, *Multivariate Analysis*, for a compact mathematical treatment.

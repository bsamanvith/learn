# Joint, marginal and conditional distributions

Almost nothing interesting involves one random variable alone. A feature and a label, a noisy
image and a clean one, a parent's height and a child's: the question is always how two (or a million)
quantities relate. This chapter builds the language for that. One object, the **joint distribution**,
holds everything; **marginals** sum it, **conditionals** slice it, **covariance** summarises its tilt,
and **conditional expectation** turns it into the best possible prediction. We finish with the two
computations used everywhere in machine learning: conditioning a Gaussian, and changing variables.

It assumes <Ref to="math/probability/random-variables">random variables</Ref>, expectation and variance
of one variable (also surveyed in <Ref to="math/probability/probability-for-ml">probability for ML</Ref>),
and <Ref to="math/probability/conditional-probability">conditional probability</Ref> for events.

## 1. Hook: regression to the mean

Parents' and adult children's heights both average 170 cm with standard deviation 7 cm, and the
correlation between a parent's height and their child's is 0.5. A parent is 184 cm. Predict the child.

Most people say "tall, maybe 184". The best prediction in mean squared error is 177 cm, with
standard deviation 6.06 cm around it; there's only a 12% chance the child is at least as tall as the parent.
And the same holds backwards: the parents of a 184 cm child average 177 cm. Nothing about heredity
is "pulling" anyone; §4(b) shows it is forced by the shape of a joint distribution.

## 2. Intuition: a landscape, its shadows and its slices

Picture the joint density $p(x, y)$ as a landscape over the plane (the heat map in the tour).

- The **marginal** $p_X$ is the landscape's *shadow* on the $x$-axis: total up everything above each $x$.
- The **conditional** $p(y \mid x)$ is a *slice*: cut the landscape along the vertical line at $x$, and
  rescale the cross-section to have area 1.
- **Independence** means every slice has the same shape: knowing $x$ tells you nothing about $y$.
- The **regression function** $x \mapsto \mathbb E[Y \mid X = x]$ traces the balance point of each slice.

For a Gaussian landscape (an elliptical hill), every slice is a Gaussian bump, the balance points lie
on a straight line whose slope is less steep than the hill's long axis, and every slice has the same width.
That line being less steep is regression to the mean.

> 🎛 **Play:** in the tour, drag the orange line across three landscapes: a tilted Gaussian, a parabola and a ring.
> The last two have zero correlation, yet their slices change completely.

The picture's limit: for a continuous $X$, $P(X = x) = 0$, so "conditioning on $X = x$" divides by zero.
The slice-and-rescale recipe is a *definition*, consistent with the event version, and §7 says what
makes it legitimate.

## 3. Definition

**Joint law.** For discrete $X, Y$, the joint pmf is $p(x, y) = P(X = x, Y = y)$. A pair has a joint
density $p(x, y) \ge 0$ if $P((X, Y) \in A) = \iint_A p(x, y)\,dx\,dy$ for every (Borel) set $A \subseteq \mathbb R^2$.
The joint CDF $F(x, y) = P(X \le x, Y \le y)$ determines the law in every case.

**Marginals.** $p_X(x) = \sum_y p(x, y)$, or $p_X(x) = \int p(x, y)\,dy$.

**Conditionals.** For $x$ with $p_X(x) > 0$,

$$
p(y \mid x) = \frac{p(x, y)}{p_X(x)}, \qquad p(x, y) = p_X(x)\,p(y \mid x) = p_Y(y)\,p(x \mid y).
$$

The second identity, rearranged, is Bayes' rule for densities: $p(x \mid y) = p(y \mid x)p_X(x)/p_Y(y)$.

**Independence.** $X \perp Y$ if $p(x, y) = p_X(x)p_Y(y)$ for all $x, y$ (equivalently $F(x,y) = F_X(x)F_Y(y)$).

**Expectation of a function of both.** $\mathbb E[h(X, Y)] = \sum_{x,y}h(x,y)p(x,y)$ or $\iint h\,p$.

**Covariance and correlation.**
$\operatorname{Cov}(X, Y) = \mathbb E[(X - \mu_X)(Y - \mu_Y)] = \mathbb E[XY] - \mu_X\mu_Y$ and
$\rho(X, Y) = \operatorname{Cov}(X,Y)/(\sigma_X\sigma_Y)$. For a random vector $X \in \mathbb R^d$, the
**covariance matrix** is $\Sigma = \mathbb E[(X - \mu)(X - \mu)^\top]$, with $\Sigma_{ij} = \operatorname{Cov}(X_i, X_j)$.

**Conditional expectation.** $\mathbb E[Y \mid X = x] = \sum_y y\,p(y \mid x)$ (or $\int y\,p(y \mid x)\,dy$) is a
number for each $x$. Calling it $m(x)$, the random variable $\mathbb E[Y \mid X] = m(X)$. Likewise
$\operatorname{Var}(Y \mid X) = \mathbb E[(Y - m(X))^2 \mid X]$.

**Multivariate Gaussian.** $X \sim N(\mu, \Sigma)$ in $\mathbb R^d$, with $\Sigma$ symmetric positive definite, has density

$$
p(x) = \frac{1}{(2\pi)^{d/2}(\det\Sigma)^{1/2}}\exp\Big(-\tfrac12(x - \mu)^\top\Sigma^{-1}(x - \mu)\Big).
$$

Equivalently, $X = \mu + AZ$ with $Z$ a vector of independent $N(0,1)$s and $AA^\top = \Sigma$.

## 4. Worked examples

### (a) The table

Take $X \in \{0, 1, 2\}$, $Y \in \{0, 1\}$ with joint pmf

| | $y = 0$ | $y = 1$ | $p_X$ |
|---|---|---|---|
| $x = 0$ | 0.10 | 0.20 | 0.30 |
| $x = 1$ | 0.25 | 0.15 | 0.40 |
| $x = 2$ | 0.05 | 0.25 | 0.30 |
| $p_Y$ | 0.40 | 0.60 | 1 |

- **Conditionals:** $P(Y = 1 \mid X = x) = 0.20/0.30,\ 0.15/0.40,\ 0.25/0.30 = 0.667,\ 0.375,\ 0.833$.
- **Moments:** $\mathbb E X = 0.4 + 0.6 = 1.0$, $\mathbb E Y = 0.6$, $\mathbb E[XY] = 1 \cdot 0.15 + 2 \cdot 0.25 = 0.65$.
- **Covariance:** $0.65 - 1.0 \times 0.6 = 0.05$. With $\operatorname{Var} X = 1.6 - 1 = 0.6$ and $\operatorname{Var} Y = 0.24$,
  $\rho = 0.05/\sqrt{0.144} = 0.132$.
- **Adam's law:** $\mathbb E[\mathbb E[Y \mid X]] = 0.3(0.667) + 0.4(0.375) + 0.3(0.833) = 0.6 = \mathbb E Y$. ✓
- **Eve's law:** within-slice variance $\mathbb E[\operatorname{Var}(Y \mid X)] = \sum_x p_X(x)q_x(1 - q_x) = 0.2021$;
  between-slice variance $\operatorname{Var}(\mathbb E[Y \mid X]) = \sum_x p_X(x)(q_x - 0.6)^2 = 0.0379$. Sum: $0.2400 = \operatorname{Var} Y$. ✓
- **Not independent:** $p(0, 0) = 0.10$ but $p_X(0)p_Y(0) = 0.12$.

### (b) Heights

Let $(X, Y)$ be bivariate Gaussian with means 170, standard deviations 7 and correlation 0.5. By the
conditioning formula (proved in §7), $Y \mid X = x \sim N\big(170 + 0.5(x - 170),\ 49(1 - 0.25)\big)$. At $x = 184$:
mean $177$, standard deviation $7\sqrt{0.75} = 6.06$, and $P(Y > 184 \mid X = 184) = P(Z > 7/6.06) = 0.124$.
In a simulation of two million pairs, the 15,209 with $X$ within 0.5 cm of 184 had children averaging
176.95 cm with standard deviation 6.06.

### (c) A transformation

$X \sim N(0, 1)$ and $Y = e^X$. The inverse is $g^{-1}(y) = \log y$ with derivative $1/y$, so

$$
p_Y(y) = \varphi(\log y)\cdot\frac1y = \frac{1}{y\sqrt{2\pi}}e^{-(\log y)^2/2}, \qquad y > 0,
$$

the **log-normal** density. At $y = 2$ it is $0.1569$; a histogram of two million samples gives 0.1590
in a bin of width 0.02. Its mean is $\mathbb E e^X = e^{1/2} = 1.6487$, not $e^{\mathbb E X} = 1$, a first
glimpse of Jensen's inequality.

## 5. Faded example

For the table in §4(a), find $\operatorname{Var}(X + Y)$ and $\operatorname{Var}(X - Y)$.

1. Expand: $\operatorname{Var}(X + Y) = \operatorname{Var} X + \operatorname{Var} Y + 2\,\_\_\_$.
2. Plug in: $0.6 + 0.24 + 2(\_\_\_) = \_\_\_$.
3. For the difference the cross term changes sign: $\_\_\_$.

<details><summary>Answers</summary>

1. $\operatorname{Cov}(X, Y)$. (Expand $\mathbb E[((X - \mu_X) + (Y - \mu_Y))^2]$.)
2. $0.6 + 0.24 + 0.10 = 0.94$.
3. $0.6 + 0.24 - 0.10 = 0.74$. Both match a direct computation over the six cells.

</details>

## 6. Quick checks

1. Two variables are independent. What is their covariance?
2. What's the law of $Y$ given $X = x$ for a standard bivariate Gaussian with correlation $\rho$?
3. If $\mathbb E[Y \mid X] = 3X + 1$ and $\mathbb E X = 2$, what is $\mathbb E Y$?
4. $X \sim \text{Uniform}(0,1)$. What's the density of $Y = 2X + 3$?

<details><summary>Answers</summary>

1. Zero, since $\mathbb E[XY] = \mathbb E X\,\mathbb E Y$.
2. $N(\rho x, 1 - \rho^2)$.
3. $7$, by Adam's law.
4. $\tfrac12$ on $[3, 5]$.

</details>

## 7. Theory

### Covariance is an inner product

**Properties.** Covariance is symmetric and bilinear: $\operatorname{Cov}(aX + bZ, Y) = a\operatorname{Cov}(X, Y) + b\operatorname{Cov}(Z, Y)$, and
$\operatorname{Cov}(X, X) = \operatorname{Var} X \ge 0$. Hence

$$
\operatorname{Var}\Big(\sum_i a_iX_i\Big) = \sum_{i,j}a_ia_j\operatorname{Cov}(X_i, X_j) = a^\top\Sigma a \ge 0,
$$

so every covariance matrix is symmetric positive semidefinite, and by the
<Ref to="math/linalg/spectral-theorem">spectral theorem</Ref> it has an orthonormal eigenbasis with
eigenvalues $\ge 0$: the variances along the principal axes. A zero eigenvalue means some linear
combination of the $X_i$ is constant.

**Theorem.** $|\rho(X, Y)| \le 1$, with equality iff $Y = aX + b$ almost surely for some $a \ne 0$.

*Proof.* Let $U = (X - \mu_X)/\sigma_X$ and $V = (Y - \mu_Y)/\sigma_Y$, so $\rho = \mathbb E[UV]$ and
$\mathbb E U^2 = \mathbb E V^2 = 1$. Then $0 \le \mathbb E(U \mp V)^2 = 2 \mp 2\rho$, so $-1 \le \rho \le 1$.
Equality $\rho = \pm 1$ forces $\mathbb E(U \mp V)^2 = 0$, so $U = \pm V$ almost surely, which is a linear relation. ∎

**Independence ⇒ uncorrelated, not conversely.** If $X \perp Y$, then
$\mathbb E[XY] = \sum_{x,y}xy\,p_X(x)p_Y(y) = \mathbb E X\,\mathbb E Y$. For the converse fails: take $X \sim N(0,1)$ and $Y = X^2$. Then
$\operatorname{Cov}(X, Y) = \mathbb E X^3 - \mathbb E X\,\mathbb E X^2 = 0$, yet $Y$ is a function of $X$.

### Conditional expectation

**Theorem (best predictor).** If $\mathbb E Y^2 < \infty$, then $m(X) = \mathbb E[Y \mid X]$ minimises
$\mathbb E[(Y - g(X))^2]$ over all functions $g$ with $\mathbb E g(X)^2 < \infty$.

*Proof.* First, the error $Y - m(X)$ is uncorrelated with every function of $X$: for any $h$,

$$
\mathbb E\big[(Y - m(X))h(X)\big] = \sum_x p_X(x)h(x)\Big(\sum_y y\,p(y \mid x) - m(x)\Big) = 0
$$

(the same computation with integrals for densities). Now write $Y - g(X) = (Y - m(X)) + (m(X) - g(X))$
and expand the square. The cross term is $2\mathbb E[(Y - m(X))h(X)]$ with $h = m - g$, which is 0, so

$$
\mathbb E[(Y - g(X))^2] = \mathbb E[(Y - m(X))^2] + \mathbb E[(m(X) - g(X))^2] \ge \mathbb E[(Y - m(X))^2],
$$

with equality iff $g(X) = m(X)$ almost surely. ∎

Geometrically, $m(X)$ is the orthogonal projection of $Y$ onto the space of square-integrable
functions of $X$: the same picture as least squares, in an infinite-dimensional space.

**Theorem (Adam's law, tower property).** $\mathbb E[\mathbb E[Y \mid X]] = \mathbb E Y$.

*Proof.* Take $h \equiv 1$ in the orthogonality identity: $\mathbb E[Y - m(X)] = 0$. ∎

**Theorem (Eve's law).** $\operatorname{Var} Y = \mathbb E[\operatorname{Var}(Y \mid X)] + \operatorname{Var}(\mathbb E[Y \mid X])$.

*Proof.* Write $Y - \mu_Y = (Y - m(X)) + (m(X) - \mu_Y)$. Square and take expectations; the cross term vanishes by
orthogonality with $h = m - \mu_Y$. The first square has expectation $\mathbb E[\mathbb E[(Y - m(X))^2 \mid X]] = \mathbb E[\operatorname{Var}(Y \mid X)]$
by Adam's law; the second is $\mathbb E[(m(X) - \mathbb E m(X))^2] = \operatorname{Var}(m(X))$. ∎

The ratio $\operatorname{Var}(\mathbb E[Y \mid X])/\operatorname{Var} Y$ is the fraction of variance "explained" by $X$,
the population version of $R^2$.

### The multivariate Gaussian

**Linear maps.** If $X \sim N(\mu, \Sigma)$ and $Y = AX + b$, then $Y \sim N(A\mu + b, A\Sigma A^\top)$. (Write
$X = \mu + LZ$; then $Y = (A\mu + b) + (AL)Z$, and $(AL)(AL)^\top = A\Sigma A^\top$.) In particular every marginal
of a Gaussian vector is Gaussian: take $A$ to select coordinates.

**Uncorrelated Gaussians are independent.** If $\Sigma$ is diagonal, the density factorises into a product
of one-dimensional densities. (This needs *joint* Gaussianity: $X \sim N(0,1)$ and $Y = SX$ with an
independent random sign $S$ are each $N(0,1)$ and uncorrelated, but not independent.)

**Theorem (Gaussian conditioning).** Split $x = (x_a, x_b)$ with
$\mu = \begin{pmatrix}\mu_a \\ \mu_b\end{pmatrix}$, $\Sigma = \begin{pmatrix}\Sigma_{aa} & \Sigma_{ab}\\ \Sigma_{ba} & \Sigma_{bb}\end{pmatrix}$ and $\Sigma_{bb}$ invertible. Then

$$
x_a \mid x_b \sim N\big(\mu_a + \Sigma_{ab}\Sigma_{bb}^{-1}(x_b - \mu_b),\ \Sigma_{aa} - \Sigma_{ab}\Sigma_{bb}^{-1}\Sigma_{ba}\big).
$$

*Proof.* Let $K = \Sigma_{ab}\Sigma_{bb}^{-1}$ and $R = x_a - \mu_a - K(x_b - \mu_b)$. $(R, x_b)$ is a linear function of
$x$, so it is jointly Gaussian, and

$$
\operatorname{Cov}(R, x_b) = \Sigma_{ab} - K\Sigma_{bb} = 0 .
$$

Uncorrelated parts of a Gaussian vector are independent, so $R \perp x_b$. Its mean is 0 and its covariance is
$\Sigma_{aa} - K\Sigma_{ba} - \Sigma_{ab}K^\top + K\Sigma_{bb}K^\top = \Sigma_{aa} - \Sigma_{ab}\Sigma_{bb}^{-1}\Sigma_{ba}$ (the **Schur complement**).
Given $x_b$, $x_a = \mu_a + K(x_b - \mu_b) + R$ is a constant plus the independent Gaussian $R$. ∎

The proof shows the structure: conditioning a Gaussian is a linear regression with an independent Gaussian residual.
For three variables with $\mu = (1, 0, -1)$ and

$$
\Sigma = \begin{pmatrix}2 & 0.8 & 0.5\\ 0.8 & 1 & 0.3\\ 0.5 & 0.3 & 1.5\end{pmatrix},
$$

conditioning on $x_2 = 1$, $x_3 = 0$ gives mean $1.9291$ and variance $1.3121$; regressing $x_1$ on $(1, x_2, x_3)$
over four million samples gives $1.9271$ and $1.3111$. Each formula above is used verbatim in
<Ref to="ml/classical/gaussian-processes">Gaussian processes</Ref> (with $\Sigma$ a kernel matrix) and in
<Ref to="ml/generative/diffusion">diffusion models</Ref>, whose forward-process posterior
$q(x_{t-1} \mid x_t, x_0)$ is a Gaussian conditional.

### Change of variables

**Theorem (one dimension).** If $X$ has density $p_X$ and $g$ is differentiable and strictly monotone on an interval
containing the support, then $Y = g(X)$ has density $p_Y(y) = p_X(g^{-1}(y))\,|(g^{-1})'(y)|$ on $g$'s image.

*Proof.* For increasing $g$, $F_Y(y) = P(g(X) \le y) = P(X \le g^{-1}(y)) = F_X(g^{-1}(y))$. Differentiate with the chain rule.
For decreasing $g$, $F_Y(y) = 1 - F_X(g^{-1}(y))$ and the derivative picks up a minus sign, which the absolute value absorbs. ∎

**Theorem ($n$ dimensions).** If $g: U \to V$ is a $C^1$ bijection between open subsets of $\mathbb R^n$ with
$C^1$ inverse, then $p_Y(y) = p_X(g^{-1}(y))\,|\det Dg^{-1}(y)|$.

*Proof sketch.* $P(Y \in B) = P(X \in g^{-1}(B)) = \int_{g^{-1}(B)}p_X(x)\,dx = \int_B p_X(g^{-1}(y))|\det Dg^{-1}(y)|\,dy$ by the
substitution rule for multiple integrals: a small box near $y$ of volume $dy$ pulls back to a parallelepiped of volume
$|\det Dg^{-1}(y)|\,dy$. ∎

**Box–Muller.** Let $U_1, U_2$ be independent Uniform(0,1), $R = \sqrt{-2\log U_1}$, $\Theta = 2\pi U_2$, and
$(Z_1, Z_2) = (R\cos\Theta, R\sin\Theta)$. Going the other way, $u_1 = e^{-(z_1^2 + z_2^2)/2}$ and
$u_2 = \operatorname{atan2}(z_2, z_1)/2\pi$, and the Jacobian of $(z_1, z_2) \mapsto (u_1, u_2)$ has absolute determinant
$\frac{1}{2\pi}e^{-(z_1^2+z_2^2)/2}$. So $p_Z(z) = 1 \cdot \frac{1}{2\pi}e^{-|z|^2/2} = \varphi(z_1)\varphi(z_2)$: two independent standard Gaussians.
(A million pairs give means within 0.002 of 0, variances within 0.002 of 1, correlation 0.0000.)

### Going deeper

**Conditioning on a σ-algebra.** In measure-theoretic probability $\mathbb E[Y \mid \mathcal G]$ is *defined* as the
$\mathcal G$-measurable random variable $M$ with $\mathbb E[M\mathbf 1_G] = \mathbb E[Y\mathbf 1_G]$ for all $G \in \mathcal G$. It exists
by the Radon–Nikodym theorem and is unique almost surely. For $Y \in L^2$ it is the orthogonal projection onto
$L^2(\mathcal G)$, which is exactly the best-predictor theorem above. $\mathbb E[Y \mid X]$ is the case $\mathcal G = \sigma(X)$.

**The Borel–Kolmogorov paradox.** Conditioning on a probability-zero event depends on *how* you approach it.
Pick a uniform point on a sphere and condition on it lying on a great circle: if the circle is the equator,
the conditional law is uniform along it; if it's a meridian (approached as a limit of thin wedges between
longitudes), the conditional law has density $\propto \cos(\text{latitude})$. The slice formula $p(x,y)/p_X(x)$ is unambiguous only once
you fix the variable $X$ you condition on.

**Sklar's theorem.** Any joint CDF can be written $F(x, y) = C(F_X(x), F_Y(y))$ for a *copula* $C$, a joint CDF on $[0,1]^2$
with uniform marginals. Marginals and dependence separate completely: this is the precise sense in which marginals
"forget" how variables relate.

**Non-invertible maps.** If $g$ is many-to-one, sum over branches: $p_Y(y) = \sum_{x:\,g(x) = y}p_X(x)/|g'(x)|$. For $Y = X^2$ with
$X \sim N(0,1)$, $p_Y(y) = \varphi(\sqrt y)/\sqrt y$, the $\chi^2_1$ density.

## 8. Pitfalls

- **Zero correlation is not independence.** Correlation sees only linear association; $Y = X^2$ has
  correlation 0 with symmetric $X$. Mutual information is the measure that is zero only for independence.
- **Gaussian marginals don't make a Gaussian vector.** The random-sign example above has Gaussian marginals and no joint density.
- **Forgetting the Jacobian.** Transforming a density by substituting $x = g^{-1}(y)$ without the $|dg^{-1}/dy|$
  factor gives a function that doesn't integrate to 1. A density is not invariant under reparametrisation; a
  probability is. (The mode moves too: the log-normal's mode is $e^{-1} \approx 0.37$, not $e^0$.)
- **Confusing $p(y \mid x)$ with $p(x \mid y)$.** In the table $P(Y = 1 \mid X = 2) = 0.833$ but $P(X = 2 \mid Y = 1) = 0.417$.
- **Reading regression to the mean as a causal force.** It is a property of any imperfectly correlated pair,
  in both directions, and appears every time you select on an extreme value (the "Sports Illustrated cover jinx").

## 9. Simulation

[`sims/joint_and_conditional.py`](sims/joint_and_conditional.py) recomputes the table's marginals, conditionals,
covariance and both of Adam's and Eve's laws; simulates the heights example; checks that $\operatorname{corr}(X, X^2) \approx 0$;
compares the log-normal formula with a histogram; tests Box–Muller; and checks the three-variable Gaussian conditioning
against a least-squares fit on four million draws.

## 12. Connections

- ← <Ref to="math/probability/conditional-probability">Conditional probability</Ref> for events becomes a whole conditional law here.
- ← Expectation and variance from <Ref to="math/probability/random-variables">random variables</Ref>; covariance matrices
  are diagonalised by the <Ref to="math/linalg/spectral-theorem">spectral theorem</Ref>.
- → <Ref to="ml/classical/gaussian-processes">Gaussian processes</Ref>: prediction is Gaussian conditioning.
- → <Ref to="ml/generative/diffusion">Diffusion</Ref>: forward marginals and posteriors are Gaussian.
- → <Ref to="ml/generative/normalising-flows">Normalising flows</Ref>: the change-of-variables formula with a learned $g$.
- → <a href="/math/information/mutual-information/">Mutual information</a>: dependence beyond correlation.

## Further reading

- Blitzstein and Hwang, *Introduction to Probability*, ch. 7 and 9: joint distributions, covariance, and Adam's and Eve's laws, with story proofs.
- Grimmett and Stirzaker, *Probability and Random Processes*, ch. 3–4: joint laws, conditional expectation and transformations, with many exercises.
- Bishop, *Pattern Recognition and Machine Learning*, §2.3: the multivariate Gaussian, its conditionals and marginals, derived by completing the square.

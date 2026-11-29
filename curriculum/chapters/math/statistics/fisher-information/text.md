# Fisher information and the Cramér–Rao bound

When you fit a model by <Ref to="math/statistics/likelihood">maximum likelihood</Ref>, the
log-likelihood rises to a peak. A sharp peak means the data rule out all but a narrow range of
parameters; a flat one means they don't. **Fisher information** is the expected sharpness of that
peak, per observation. This chapter defines it in its two equivalent forms (the variance of the
score, and the expected curvature), proves the **Cramér–Rao bound** that turns it into a floor on
the variance of any unbiased estimator, extends both to several parameters, where unknown nuisance
parameters cost information, and shows that the same matrix is the local curvature of KL divergence,
the metric of information geometry.

## 1. Hook: which prevalence is easier to measure?

You test $n = 10{,}000$ people for two conditions, one with prevalence 1% and one with 50%. The
estimate is the sample fraction $\hat p$, with standard error $\sqrt{p(1-p)/n}$: 0.0010 for the
rare condition and 0.0050 for the common one. So the rare one is measured five times more
precisely?

In absolute terms, yes. Each observation carries Fisher information $I(p) = 1/(p(1-p))$ about $p$:
101 at $p = 0.01$ against 4 at $p = 0.5$. But a 0.001 error on a 0.01 prevalence is 10%, while a
0.005 error on 0.5 is 1%. Ask about the log-odds $\eta = \log\frac{p}{1-p}$ instead, and each
observation carries information $p(1-p)$, 0.0099 against 0.25: the rare condition's log-odds has
standard error 0.10, five times the common one's 0.02. Information is not a property of the data
alone. It's a property of the data *and the question*, and the chapter makes the rule for changing
questions precise.

## 2. Intuition: a sharp peak, and slopes that disagree

Draw a sample from $P_\theta$ and plot its log-likelihood $\ell(\vartheta)$ as a function of the
candidate parameter $\vartheta$. Its peak is the MLE, near but not at the truth $\theta$. Draw
another sample: another curve, another peak. The tour's third figure shows 25 such curves.

Two things are visible. First, at the true $\theta$ the curves have slopes that scatter around
zero, sometimes rising, sometimes falling: the slope is the **score**, and it has mean zero. Second,
the curves all bend downward at about the same rate. The more they bend, the more the peaks are
pinned near $\theta$, and the smaller the MLE's error. The variance of the slopes and the average
bend turn out to be the same number, $I_n(\theta)$, and the peak's location wobbles by about
$1/\sqrt{I_n(\theta)}$. Why should any estimator, not just the MLE, be limited by that? Because to
be unbiased, an estimator has to track $\theta$, and the only part of the data that responds to
$\theta$ (to first order) is the score.

## 3. Definitions

Let $\{f_\theta : \theta \in \Theta\}$ be densities (or mass functions) with $\Theta \subseteq
\mathbb R^k$ open. The model is **regular** if the support $\{x : f_\theta(x) > 0\}$ doesn't depend
on $\theta$, $\theta \mapsto f_\theta(x)$ is twice differentiable, and differentiation under
$\int dx$ is allowed for $f_\theta$ and its first two derivatives (dominated convergence gives
sufficient conditions).

- The **score** of one observation is $s_\theta(x) = \nabla_\theta\log f_\theta(x)$. For
  $X = (X_1, \dots, X_n)$ i.i.d., $s_\theta(X) = \sum_i s_\theta(X_i)$.
- The **Fisher information** is $I(\theta) = \mathbb E_\theta[s_\theta(X_1)s_\theta(X_1)^\top]$, a
  $k \times k$ positive semidefinite matrix (a number when $k = 1$), and $I_n(\theta) = nI(\theta)$
  for $n$ i.i.d. observations.
- The **observed information** is $J_n(\vartheta) = -\nabla^2_\vartheta\ell_n(\vartheta)$, the
  negative Hessian of the log-likelihood of the sample you have.
- An unbiased estimator whose variance equals the Cramér–Rao bound is **efficient**. The
  **efficiency** of an unbiased $\hat\theta$ is $\frac{1/I_n(\theta)}{\operatorname{Var}\hat\theta}
  \le 1$.

## 4. Worked examples

### (a) Bernoulli

$\log f_p(x) = x\log p + (1-x)\log(1-p)$, so $s_p(x) = \frac{x}{p} - \frac{1-x}{1-p} =
\frac{x - p}{p(1-p)}$ and $I(p) = \frac{\operatorname{Var}X}{p^2(1-p)^2} = \frac{1}{p(1-p)}$. The
second derivative is $-\frac{x}{p^2} - \frac{1-x}{(1-p)^2}$, with expectation $-\frac1p -
\frac1{1-p}$: the same number. The bound for unbiased estimators of $p$ is $p(1-p)/n$, and $\bar X$
attains it. With $p = 0.3$ and $n = 20$, simulated scores have mean 0.03 and variance 95.4, the
mean curvature is 95.3, and $nI(p) = 95.2$.

### (b) The normal, two parameters

With $\theta = (\mu, v)$, $v = \sigma^2$: $\log f = -\frac12\log(2\pi v) - \frac{(x - \mu)^2}{2v}$.
The second derivatives are $-\frac1v$, $-\frac{x - \mu}{v^2}$ and $\frac{1}{2v^2} -
\frac{(x - \mu)^2}{v^3}$, so

$$I(\mu, v) = \begin{pmatrix} 1/v & 0 \\ 0 & 1/(2v^2)\end{pmatrix}.$$

The bound for $v$ is $2\sigma^4/n$. $S^2$ is unbiased with variance $2\sigma^4/(n-1)$, efficiency
$(n-1)/n$: 0.80 at $n = 5$, 0.95 at $n = 20$, 0.99 at $n = 100$. No unbiased estimator of $\sigma^2$
attains the bound when $\mu$ is unknown, though $S^2$ is the best unbiased one.

### (c) Estimating a probability, not a parameter

$X_i$ i.i.d. Poisson($\lambda$), and we want $\psi(\lambda) = e^{-\lambda} = P(X = 0)$. Here
$I(\lambda) = 1/\lambda$, so the bound is $\psi'(\lambda)^2/I_n = \lambda e^{-2\lambda}/n$. At
$\lambda = 2$, $n = 50$: $7.33 \times 10^{-4}$.

| estimator | variance (simulated) | efficiency |
|---|---|---|
| fraction of zeros (unbiased) | $2.35 \times 10^{-3}$ | 0.31 |
| $(1 - 1/n)^{\sum X_i}$ (best unbiased) | $7.54 \times 10^{-4}$ | 0.97 |
| $e^{-\bar X}$ (MLE, biased by $+0.0027$) | $7.69 \times 10^{-4}$ | n/a |

Counting zeros throws away the information in the nonzero counts. The best unbiased estimator
comes close but can't reach the bound, because $\psi$ isn't linear in the sufficient statistic
(Theorem 3 below says when equality is possible).

### (d) The price of a nuisance parameter

For a Gamma with shape $\alpha$ and rate $\beta$, $\log f = \alpha\log\beta - \log\Gamma(\alpha) +
(\alpha - 1)\log x - \beta x$, so

$$I(\alpha, \beta) = \begin{pmatrix} \psi_1(\alpha) & -1/\beta \\ -1/\beta & \alpha/\beta^2 \end{pmatrix},$$

with $\psi_1$ the trigamma function. At $\alpha = 3$, $\beta = 2$: if $\beta$ were known, the bound
for $\alpha$ is $1/(n\psi_1(3)) = 2.53/n$. With $\beta$ unknown, it's $(I^{-1})_{\alpha\alpha}/n =
\frac{\alpha}{\alpha\psi_1(\alpha) - 1}\cdot\frac1n = 16.2/n$, six and a half times larger.
Simulation at $n = 500$ gives $n\operatorname{Var}\hat\alpha = 2.54$ and 16.6. Shape and rate are
strongly confounded: a sample with large values could be large shape or small rate.

## 5. Faded example

Exponential lifetimes with rate $\lambda$: $f_\lambda(x) = \lambda e^{-\lambda x}$.

1. $\log f = \log\lambda - \lambda x$, so $s_\lambda(x) = 1/\lambda - x$.
2. $\partial^2_\lambda\log f = -1/\lambda^2$, so $I(\lambda) = \_\_\_$.
3. The bound for unbiased estimators of the mean lifetime $\mu = 1/\lambda$ is
   $\psi'(\lambda)^2/(nI(\lambda))$ with $\psi'(\lambda) = -1/\lambda^2$, which is $\_\_\_$.
4. Your turn: $\bar X$ is unbiased for $\mu$. Is it efficient?

<details><summary>Answers</summary>

2: $1/\lambda^2$. 3: $\frac{1/\lambda^4}{n/\lambda^2} = \frac{1}{n\lambda^2} = \mu^2/n$.
4: $\operatorname{Var}\bar X = \mu^2/n$, so yes: efficient, because $\mu$ is linear in the
sufficient statistic $\sum X_i$.

</details>

## 6. Quick checks

1. Give the two formulas for $I(\theta)$ and say when they agree.
2. What is the Fisher information in $n$ i.i.d. observations?
3. State the Cramér–Rao bound for an unbiased estimator of $\psi(\theta)$.
4. If $\eta = 2\theta$, how is $I(\eta)$ related to $I(\theta)$?
5. Why does the bound fail for Uniform$(0, \theta)$?

<details><summary>Answers</summary>

1. $\operatorname{Var}s_\theta(X)$ and $-\mathbb E\,\partial^2_\theta\log f_\theta(X)$; they agree in a regular model (differentiate $\int f_\theta = 1$ twice).
2. $nI(\theta)$: independent scores add, so their variances add.
3. $\operatorname{Var}\hat\psi \ge \psi'(\theta)^2/I_n(\theta)$.
4. $\theta = \eta/2$, so $I(\eta) = (1/2)^2 I(\theta) = I(\theta)/4$.
5. The support depends on $\theta$, so you can't differentiate under the integral; the "score" doesn't have mean zero.

</details>

## 7. Theory

### The score and the information identity

**Proposition 1.** In a regular model, $\mathbb E_\theta s_\theta(X) = 0$ and
$\operatorname{Cov}_\theta s_\theta(X) = -\mathbb E_\theta\nabla^2_\theta\log f_\theta(X)$.

*Proof.* Differentiate $\int f_\theta(x)\,dx = 1$: $0 = \int\nabla_\theta f_\theta =
\int(\nabla_\theta\log f_\theta)f_\theta = \mathbb E s_\theta$. Differentiate again:
$0 = \int\nabla_\theta\big[(\nabla_\theta\log f_\theta) f_\theta\big]^\top =
\int(\nabla^2\log f_\theta)f_\theta + \int(\nabla\log f_\theta)(\nabla\log f_\theta)^\top f_\theta$.
$\square$

The likelihood chapter proved the scalar case; the point here is that the matrix identity holds
entry by entry, and that both sides need regularity. Additivity: for independent $X_1, \dots, X_n$
the scores are independent with mean zero, so $\operatorname{Cov}\sum_i s_\theta(X_i) = nI(\theta)$.

**Proposition 2 (reparametrisation).** If $\theta = h(\eta)$ with $h$ differentiable and $J =
\partial\theta/\partial\eta$ its Jacobian, then $I_\eta(\eta) = J^\top I_\theta(h(\eta))J$.

*Proof.* By the chain rule, $\nabla_\eta\log f = J^\top\nabla_\theta\log f$, so
$\operatorname{Cov}(\nabla_\eta\log f) = J^\top\operatorname{Cov}(\nabla_\theta\log f)J$. $\square$

In one dimension, $I(\eta) = h'(\eta)^2 I(\theta)$. For the log-odds $p = \sigma(\eta)$,
$h'(\eta) = p(1-p)$, so $I(\eta) = p^2(1-p)^2/(p(1-p)) = p(1-p)$: the hook's numbers. This is the
transformation law of a Riemannian metric (or of a <Ref to="math/calculus/jacobians-and-hessians">Hessian
at a critical point</Ref>), which is the first hint of the geometry in the last section.

### The Cramér–Rao bound

**Theorem 3 (Cramér–Rao).** In a regular one-parameter model, let $T = T(X)$ satisfy
$\mathbb E_\theta T = \psi(\theta)$ with $\psi$ differentiable, $\mathbb E_\theta T^2 < \infty$, and
$\partial_\theta\int T f_\theta = \int T\,\partial_\theta f_\theta$. If $0 < I_n(\theta) < \infty$,
then

$$\operatorname{Var}_\theta T \ge \frac{\psi'(\theta)^2}{I_n(\theta)}.$$

Equality holds for all $\theta$ if and only if $s_\theta(X) = a(\theta)(T - \psi(\theta))$ for some
function $a$, which happens if and only if the model is a one-parameter exponential family
$f_\theta(x) = h(x)\exp(\eta(\theta)T(x) - A(\theta))$ and $T$ is (an affine function of) its
sufficient statistic.

*Proof.* Differentiate $\psi(\theta) = \int T(x)f_\theta(x)\,dx$:
$\psi'(\theta) = \int T\,s_\theta f_\theta = \mathbb E[T s_\theta] = \operatorname{Cov}(T, s_\theta)$,
the last step because $\mathbb E s_\theta = 0$. By Cauchy–Schwarz,
$\psi'(\theta)^2 = \operatorname{Cov}(T, s_\theta)^2 \le \operatorname{Var}T\cdot\operatorname{Var}
s_\theta = \operatorname{Var}T\cdot I_n(\theta)$. Equality in Cauchy–Schwarz holds iff
$s_\theta - 0$ and $T - \psi(\theta)$ are proportional almost surely, $s_\theta =
a(\theta)(T - \psi(\theta))$. Integrating $\partial_\theta\log f_\theta(x) = a(\theta)(T(x) -
\psi(\theta))$ in $\theta$ gives $\log f_\theta(x) = \eta(\theta)T(x) - A(\theta) + \log h(x)$ with
$\eta' = a$ and $A' = a\psi$, an exponential family; conversely, an exponential family has score
$\eta'(\theta)(T - A'(\theta)/\eta'(\theta))$ of that form. $\square$

The proof is short enough to remember: **an unbiased estimator must covary with the score, and
covariance is bounded by the product of standard deviations.** Two corollaries are worth stating.
For an estimator with bias $b(\theta)$, apply the theorem with $\psi(\theta) = \theta + b(\theta)$:
$\mathrm{MSE} \ge (1 + b'(\theta))^2/I_n(\theta) + b(\theta)^2$. A shrinkage estimator has
$b' < 0$ and can go below $1/I_n$; there's no contradiction with the
<a href="/math/statistics/point-estimation/">point estimation</a> chapter's James–Stein result.
And the bound is about variance at a single $\theta$; an estimator constant at $\theta_0$ has
variance 0 there, but it isn't unbiased.

### Several parameters

**Theorem 4.** In a regular model with $\theta \in \mathbb R^k$ and $I_n(\theta)$ invertible, any
unbiased estimator $T$ of $\psi(\theta) \in \mathbb R^m$ with Jacobian $D = \partial\psi/
\partial\theta$ ($m \times k$) satisfies $\operatorname{Cov}T \succeq D\,I_n(\theta)^{-1}D^\top$.
In particular $\operatorname{Cov}\hat\theta \succeq I_n(\theta)^{-1}$ for unbiased $\hat\theta$.

*Proof.* Differentiating $\psi(\theta) = \int T f_\theta$ as before gives
$\operatorname{Cov}(T, s_\theta) = D$. For any $u \in \mathbb R^m$, let $c = I_n^{-1}D^\top u$
and expand $0 \le \operatorname{Var}(u^\top T - c^\top s_\theta) = u^\top\operatorname{Cov}T\,u
- 2u^\top D c + c^\top I_n c = u^\top\operatorname{Cov}T\,u - u^\top D I_n^{-1}D^\top u$.
(The choice of $c$ is the regression coefficient of $u^\top T$ on the score.) $\square$

**Corollary 5 (nuisance parameters).** Partition $\theta = (\theta_1, \theta_2)$ with $\theta_1$
scalar. Then $(I^{-1})_{11} = \big(I_{11} - I_{12}I_{22}^{-1}I_{21}\big)^{-1} \ge 1/I_{11}$, with
equality iff $I_{12} = 0$.

*Proof.* The first equality is the block-inverse (Schur complement) formula, and
$I_{12}I_{22}^{-1}I_{21} \ge 0$ because $I_{22}^{-1} \succ 0$. $\square$

$1/I_{11}$ is the bound if $\theta_2$ were known; $(I^{-1})_{11}$ is the bound when it must be
estimated too. The **efficient information** $I_{11} - I_{12}I_{22}^{-1}I_{21}$ is the information
in the part of the score for $\theta_1$ that can't be explained by the score for $\theta_2$, a
residual, as in regression. When the parameters are **orthogonal** ($I_{12} = 0$, like $\mu$ and
$\sigma^2$ for the normal), there's no price. In the Gamma example the price is a factor of 6.4.

### Information is the curvature of KL

**Proposition 6.** In a regular model (with the third derivatives dominated),

$$\mathrm{KL}(P_\theta \,\|\, P_{\theta+\delta}) = \tfrac12\delta^\top I(\theta)\delta + O(\|\delta\|^3).$$

*Proof.* $\mathrm{KL}(\delta) = \mathbb E_\theta[\log f_\theta(X) - \log f_{\theta+\delta}(X)]$.
Taylor-expand $\log f_{\theta+\delta}$ in $\delta$: $\log f_\theta + \delta^\top s_\theta +
\frac12\delta^\top\nabla^2\log f_\theta\,\delta + O(\|\delta\|^3)$. Taking expectations, the linear
term vanishes ($\mathbb E s_\theta = 0$) and the quadratic one gives $-\frac12\delta^\top I\delta$.
$\square$

So KL is locally a quadratic form with matrix $I(\theta)$. The KL divergence doesn't depend on how
the parameters are labelled, which is why $I$ transforms like a metric (Proposition 2). Rao (1945)
proposed this metric on families of distributions; Chentsov later proved it's the only metric (up
to scale) invariant under sufficient statistics. That's
<Ref to="math/functional/information-geometry">information geometry</Ref>. Two consequences used in
ML:

- **Fisher scoring and the natural gradient.** Steepest descent of a loss $L(\theta)$ with steps of
  fixed KL size solves $\min_\delta \nabla L^\top\delta$ subject to $\frac12\delta^\top I\delta =
  \epsilon$, giving $\delta \propto -I^{-1}\nabla L$. For maximum likelihood, $I$ is the expected
  Hessian of the negative log-likelihood, so this is Newton's method with the Hessian replaced by its
  expectation: **Fisher scoring**, which is how GLMs are fitted. Approximations to $I^{-1}$ (K-FAC,
  Shampoo) are among the <Ref to="math/optimisation/second-order-methods">second-order methods</Ref>
  for neural networks.
- **The empirical Fisher.** Practitioners often use $\frac1n\sum_i s(x_i)s(x_i)^\top$ with the
  *observed* labels. That's not the Fisher information of the model (which averages over labels drawn
  from the model) except at a well-specified optimum, and it can behave quite differently.

### Going deeper

- **The MLE attains the bound asymptotically.** Under regularity, $\sqrt n(\hat\theta_{\text{MLE}} -
  \theta) \to N(0, I(\theta)^{-1})$; see <a href="/math/statistics/mle-asymptotics/">MLE
  asymptotics</a>. The **Hájek–Le Cam convolution theorem** says no regular estimator does better in
  the limit, which makes "efficient" a property of the MLE, not only of rare exact cases.
- **Observed or expected?** For standard errors, Efron and Hinkley (1978) argued for the observed
  information $J_n(\hat\theta)$, which conditions on how informative this particular sample was.
- **Bayesian bounds.** The van Trees inequality gives a Cramér–Rao bound for the Bayes risk that
  holds for every estimator, biased or not: $\mathbb E(\hat\theta - \theta)^2 \ge 1/(\mathbb E
  I_n(\theta) + I(\pi))$, with $I(\pi)$ the information of the prior.
- **Non-regular models.** When the support moves with $\theta$, rates faster than $1/\sqrt n$ are
  possible (the uniform's $1/n$). Hammersley–Chapman–Robbins replaces the derivative by a finite
  difference and still gives a bound.

## 8. Pitfalls

- **Treating information as coordinate-free.** "Which parameter is better estimated" depends on the
  scale; compare bounds for the same $\psi(\theta)$.
- **Using the bound on biased estimators.** The MLE of $e^{-\lambda}$ and shrinkage estimators can
  have MSE below $\psi'^2/I_n$ at some $\theta$. The bound governs unbiased estimators (and, in the
  limit, regular ones).
- **Ignoring nuisance parameters.** Quoting $1/I_{11}$ when other parameters were also estimated
  understates the uncertainty, by a factor of 6.4 in the Gamma example.
- **Applying it to non-regular models**: uniforms, change points, models with boundaries.
- **Confusing the empirical Fisher with the Fisher.** They coincide only for a well-specified model
  at the true parameter.

## 9. Simulation

[`sims/fisher_information.py`](sims/fisher_information.py) recomputes every number above:
- the hook's standard errors on both scales;
- the mean and variance of the Bernoulli score and its average curvature;
- the efficiency of $S^2$ at three sample sizes;
- three estimators of $e^{-\lambda}$ against the bound;
- the Gamma information matrix, the nuisance factor, and a simulation of $\hat\alpha$ with $\beta$
  known and unknown;
- the Cauchy information and the median's efficiency (0.81), and KL against its quadratic
  approximation.

## 12. Connections

- ← The score and the information identity come from
  <Ref to="math/statistics/likelihood">likelihood</Ref>; the matrix version and the change of
  variables use <Ref to="math/calculus/jacobians-and-hessians">Jacobians and Hessians</Ref>. The
  bound is a floor under the variance term of
  <Ref to="math/statistics/point-estimation">point estimation</Ref>'s decomposition.
- → <Ref to="math/functional/information-geometry">Information geometry</Ref> studies the Fisher
  metric; <Ref to="math/optimisation/second-order-methods">second-order methods</Ref> use it as a
  preconditioner.
- → <a href="/math/statistics/mle-asymptotics/">MLE asymptotics</a> shows the bound is attained in
  the limit; <a href="/math/statistics/sufficiency/">sufficiency</a> explains when it's attained
  exactly.

## Further reading

- Wasserman, *All of Statistics*, ch. 9: information and the efficiency of the MLE, briefly.
- Casella and Berger, *Statistical Inference*, §7.3: the bound, its conditions, and attainment.
- Lehmann and Casella, *Theory of Point Estimation*, §2.5–2.7: the multiparameter and nuisance cases.
- Amari, *Information Geometry and Its Applications*: the Fisher metric and the natural gradient.

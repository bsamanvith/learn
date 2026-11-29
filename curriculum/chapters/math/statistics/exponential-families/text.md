# Exponential families and generalised linear models

Most of the distributions used in statistics and machine learning are special cases of one form. This
chapter writes them in that form and draws out what follows. Facts that otherwise have to be proved
separately for each distribution then become one-line consequences of a single convex function.

This chapter covers:
- the canonical form, natural parameters, sufficient statistics and the log-partition function;
- why the derivatives of the log-partition are the moments, and why it is convex;
- maximum likelihood as moment matching, and the Fisher information;
- the mean parametrisation, duality, and KL divergence as a Bregman divergence;
- generalised linear models and Newton's method (IRLS);
- conjugate priors;
- the maximum-entropy characterisation.

## 1. Hook: the same loss, three times

Linear regression minimises squared error. Logistic regression minimises log loss. Poisson
regression, used for counts like clicks or insurance claims, minimises $\sum_i(e^{w^\top x_i} - y_iw^\top x_i)$.
Three different-looking losses, and yet all three have the same gradient:

$$\nabla_w = -\sum_i\big(y_i - \mu_i\big)x_i, \qquad \mu_i = \mathbb E[y_i \mid x_i] .$$

The prediction error times the features, with $\mu_i = w^\top x_i$, $\sigma(w^\top x_i)$ or $e^{w^\top x_i}$. That is
not a coincidence. All three models are the same model with a different exponential family for the
response, and the gradient formula is a property of the family.

## 2. Intuition: exponential tilting

Start from any base distribution $h(x)$ and a statistic $T(x)$. Multiply $h$ by $e^{\eta T(x)}$ and
renormalise. For $\eta > 0$ this reweights towards outcomes with large $T$, and for $\eta < 0$ towards
small $T$. That operation is called **exponential tilting**, and the family of all tilts of $h$ is an
exponential family.

- Tilt the counting measure with weights $1/x!$ by $e^{\eta x}$: you get the Poisson with $\lambda = e^\eta$.
- Tilt a fair coin by $e^{\eta x}$: you get a Bernoulli with log-odds $\eta$.
- Tilt a standard Gaussian by $e^{\eta x}$: it shifts to mean $\eta$ without changing shape.

The normaliser $e^{A(\eta)} = \int h(x)e^{\eta T(x)}\,dx$ is the moment-generating function of $T$
under $h$, so $A$ is a cumulant-generating function. Its derivatives are the cumulants of $T$: mean,
variance, and so on. That one fact explains most of what follows.

## 3. Definition

A family of densities (or pmfs) on a space $\mathcal X$ is an **exponential family** if it can be written

$$p(x \mid \eta) = h(x)\exp\big(\eta^\top T(x) - A(\eta)\big), \qquad A(\eta) = \log\int_{\mathcal X}h(x)e^{\eta^\top T(x)}\,dx ,$$

where:
- $T : \mathcal X \to \mathbb R^d$ is the **sufficient statistic**;
- $\eta \in \mathbb R^d$ is the **natural (canonical) parameter**, ranging over the **natural
  parameter space** $\Omega = \{\eta : A(\eta) < \infty\}$, which is convex;
- $h \ge 0$ is the **base measure**, and does not depend on $\eta$;
- $A$ is the **log-partition function**.

The family is **minimal** if the components of $T$ are not affinely dependent (no $a \ne 0$ with
$a^\top T(x)$ constant), and **regular** if $\Omega$ is open. In a minimal family, $\eta$ is identifiable.

| distribution | $T(x)$ | $\eta$ | $A(\eta)$ | $h(x)$ |
|---|---|---|---|---|
| Bernoulli($p$) | $x$ | $\log\frac{p}{1-p}$ | $\log(1 + e^\eta)$ | $1$ |
| Binomial($n$, $p$), $n$ known | $x$ | $\log\frac{p}{1-p}$ | $n\log(1 + e^\eta)$ | $\binom nx$ |
| Poisson($\lambda$) | $x$ | $\log\lambda$ | $e^\eta$ | $1/x!$ |
| Exponential($\lambda$) | $x$ | $-\lambda$ | $-\log(-\eta)$ | $1$ on $x > 0$ |
| Gaussian($\mu$, 1) | $x$ | $\mu$ | $\eta^2/2$ | $e^{-x^2/2}/\sqrt{2\pi}$ |
| Gaussian($\mu$, $\sigma^2$) | $(x, x^2)$ | $(\frac{\mu}{\sigma^2}, -\frac{1}{2\sigma^2})$ | $-\frac{\eta_1^2}{4\eta_2} - \frac12\log(-2\eta_2)$ | $1/\sqrt{2\pi}$ |
| Gamma($\alpha$, $\beta$) | $(\log x, x)$ | $(\alpha - 1, -\beta)$ | $\log\Gamma(\eta_1 + 1) - (\eta_1 + 1)\log(-\eta_2)$ | $1$ on $x > 0$ |
| Categorical($\pi$) | one-hot $x$ | $\log\pi_k$ | $\log\sum_ke^{\eta_k}$ | $1$ |

The categorical row is not minimal, since the one-hot coordinates sum to 1. Adding a constant to every
$\eta_k$ changes nothing, which is why softmax logits are only defined up to a shift.

**Not exponential families:** the uniform on $[0, \theta]$ and any family whose support depends on the
parameter; the Student $t$ and Cauchy with unknown scale; mixtures; the Laplace with unknown location.

## 4. Worked examples

### (a) Moments of the Poisson and Bernoulli from $A$

Poisson: $A(\eta) = e^\eta$, so $A'(\eta) = A''(\eta) = e^\eta = \lambda$. The mean and variance are both
$\lambda$, with no sums over $x$.

Bernoulli: $A(\eta) = \log(1 + e^\eta)$, so $A'(\eta) = \frac{e^\eta}{1 + e^\eta} = \sigma(\eta) = p$ and
$A''(\eta) = \sigma(\eta)(1 - \sigma(\eta)) = p(1 - p)$. At $\eta = 0.8$, both formulas and a numerical
derivative give mean $0.690$ and variance $0.214$.

### (b) The full Gaussian

With $T = (x, x^2)$ and $\mu = 1$, $\sigma^2 = 4$: $\eta = (0.25, -0.125)$ and $A(\eta) = 0.818$. Then
$\partial A/\partial\eta_1 = -\eta_1/(2\eta_2) = 1 = \mathbb E[X]$ and
$\partial A/\partial\eta_2 = \eta_1^2/(4\eta_2^2) - 1/(2\eta_2) = 1 + 4 = 5 = \mathbb E[X^2]$. Maximum
likelihood therefore matches the sample mean and the sample second moment, which gives the familiar
$\hat\mu = \bar x$ and $\hat\sigma^2 = \frac1n\sum(x_i - \bar x)^2$.

### (c) Poisson regression

Simulate 200 points with $y_i \sim \text{Poisson}(e^{0.5 + 0.8x_i})$ and fit $\eta_i = w_0 + w_1x_i$ by
Newton's method from $w = 0$. The steps shrink from 2.3 to $4 \times 10^{-5}$ in 8 iterations, reaching
$\hat w = (0.451, 0.796)$. At the optimum, $\sum_iy_i = \sum_i\hat\mu_i = 463$ exactly, and
$\sum_ix_iy_i = \sum_ix_i\hat\mu_i$: the model reproduces the data's sufficient statistics. The inverse
Hessian gives standard errors $(0.063, 0.042)$.

### (d) Beta–Bernoulli

The Beta($a$, $b$) density is $\propto p^{a-1}(1-p)^{b-1}$. Written as a density for the natural
parameter $\eta = \log\frac{p}{1-p}$, which multiplies by the Jacobian $dp/d\eta = p(1-p)$, it becomes
$p^a(1-p)^b = \exp\big(a\eta - (a + b)\log(1 + e^\eta)\big)$: the conjugate shape
$\exp(\eta\tau - \nu A(\eta))$ with $\tau = a$ and $\nu = a + b$. A Beta(2, 2) prior and 7 heads
in 10 flips give Beta(9, 5): posterior mean $0.643$ and mode $0.667$, against the maximum likelihood
estimate $0.7$.

## 5. Faded example

Put the exponential distribution with rate $\lambda$, $p(x) = \lambda e^{-\lambda x}$ for $x > 0$, in
canonical form, and find its mean and variance from $A$.

1. $\lambda e^{-\lambda x} = \exp(-\lambda x + \log\lambda)$, so $T(x) = x$ and $\eta = -\lambda$.
2. Then $A(\eta) = -\log\lambda = \_\_\_$ as a function of $\eta$.
3. $A'(\eta) = \_\_\_$ and $A''(\eta) = \_\_\_$.
4. Your turn: given data $x_1, \dots, x_n$, what is the maximum likelihood estimate of $\lambda$?

<details><summary>Answers</summary>

2: $A(\eta) = -\log(-\eta)$, defined for $\eta < 0$.
3: $A'(\eta) = -1/\eta = 1/\lambda$ and $A''(\eta) = 1/\eta^2 = 1/\lambda^2$.
4: Moment matching sets $1/\hat\lambda = \bar x$, so $\hat\lambda = 1/\bar x$.

</details>

## 6. Quick checks

1. What is $\nabla A(\eta)$? What is $\nabla^2A(\eta)$?
2. Why is $\sum_iT(x_i)$ sufficient for $\eta$?
3. Give the canonical link for Bernoulli and for Poisson responses.
4. Is the Student $t$ with unknown scale an exponential family?
5. What does a conjugate prior's parameter $\nu$ count?
6. Among distributions on $\mathbb R$ with mean 0 and variance 1, which has the largest entropy?

<details><summary>Answers</summary>

1. $\mathbb E_\eta[T(X)]$ and $\operatorname{Cov}_\eta[T(X)]$.
2. The likelihood is $\prod h(x_i)\cdot\exp(\eta^\top\sum T(x_i) - nA(\eta))$, which factors into a part
   free of $\eta$ and a part that depends on the data only through $\sum T(x_i)$. That is the
   factorisation criterion.
3. The logit $\eta = \log\frac{\mu}{1-\mu}$, and the log $\eta = \log\mu$.
4. No. Its log-density has a $\log(1 + x^2/\nu\sigma^2)$ term that isn't linear in any fixed
   statistic.
5. Pseudo-observations: the posterior has $\nu + n$.
6. The standard Gaussian.

</details>

## 7. Theory

### The log-partition generates the moments

Assume $\eta$ is in the interior of $\Omega$. Then $e^{A(\eta)} = \int he^{\eta^\top T}$ is finite in a
neighbourhood, and dominated convergence allows differentiating under the integral:

$$\nabla A(\eta) = \frac{\int T(x)h(x)e^{\eta^\top T(x)}\,dx}{\int h(x)e^{\eta^\top T(x)}\,dx} = \mathbb E_\eta[T(X)] .$$

Differentiating again, $\nabla^2A(\eta) = \mathbb E_\eta[TT^\top] - \mathbb E_\eta[T]\,\mathbb E_\eta[T]^\top = \operatorname{Cov}_\eta[T(X)]$.
A covariance matrix is positive semi-definite, so $A$ is convex, and strictly convex if the family is
minimal: $a^\top\operatorname{Cov}(T)a = \operatorname{Var}(a^\top T) > 0$ unless $a^\top T$ is constant. Convexity of $A$ also
follows directly from Hölder's inequality, without any differentiability, and that shows $\Omega$ is
convex.

### Maximum likelihood is moment matching

For i.i.d. data the average log-likelihood is $\frac1n\ell(\eta) = \eta^\top\bar T - A(\eta) + \text{const}$,
with $\bar T = \frac1n\sum_iT(x_i)$. It is concave, with gradient $\bar T - \nabla A(\eta)$, so any
stationary point is the global maximum, and it satisfies $\nabla A(\hat\eta) = \bar T$. In a minimal
family $\nabla A$ is injective, so the maximum is unique when it exists. It exists exactly when $\bar T$
lies in the interior of the convex hull of the possible values of $T$. For a Bernoulli, $\bar x = 0$
or $1$ gives no finite $\hat\eta$: the log-odds run off to $\pm\infty$. That is the same failure as
logistic regression on separable data.

The Fisher information is $I(\eta) = -\mathbb E[\nabla^2\log p] = \nabla^2A(\eta)$, so the asymptotic
covariance of $\hat\eta$ is $(n\nabla^2A(\hat\eta))^{-1}$. In an exponential family the observed and
expected information coincide, because $\nabla^2\ell$ does not involve the data.

### Mean parameters and duality

The map $\eta \mapsto \mu = \nabla A(\eta)$ is a bijection from $\Omega$ to the interior of the set of
achievable means, in a minimal regular family. So the family can be parametrised by its mean
$\mu = \mathbb E[T]$ as well as by $\eta$. The two are linked by convex duality. Let
$A^*(\mu) = \sup_\eta\{\eta^\top\mu - A(\eta)\}$ be the convex conjugate. Then:
- $\nabla A^*(\mu) = \eta$, the inverse map;
- $A^*(\mu) = -H(p_\eta) + \mathbb E_\eta[\log h(X)]$: up to the base measure, the conjugate of the
  log-partition is the negative entropy.

Wainwright and Jordan build variational inference on this duality: $A(\eta) = \sup_\mu\{\eta^\top\mu - A^*(\mu)\}$,
and approximating either the set of $\mu$ or $A^*$ gives mean-field and belief-propagation methods.

### KL divergence is a Bregman divergence

For two members of the same family,

$$\mathrm{KL}(p_{\eta_1}\Vert p_{\eta_2}) = \mathbb E_{\eta_1}\big[(\eta_1 - \eta_2)^\top T\big] - A(\eta_1) + A(\eta_2) = A(\eta_2) - A(\eta_1) - \nabla A(\eta_1)^\top(\eta_2 - \eta_1) .$$

That is the gap between $A$ at $\eta_2$ and its tangent at $\eta_1$: the **Bregman divergence** of $A$.
For Poissons with $\lambda = 2$ and $3$, both the closed form $\lambda_1\log\frac{\lambda_1}{\lambda_2} - \lambda_1 + \lambda_2$
and the Bregman formula give $0.18907$. The tour's tangent line makes it visible: the KL is how far
the curve rises above the tangent.

### Sufficiency

By the factorisation theorem, $\sum_iT(x_i)$ is sufficient, and in a minimal family it is minimal
sufficient. The **Pitman–Koopman–Darmois theorem** gives a converse: among families whose support
doesn't depend on the parameter, only exponential families have a sufficient statistic of fixed
dimension for every sample size. If you want to summarise any amount of data in $d$ numbers without
loss, you are in an exponential family.

### Generalised linear models

A GLM has three parts: an exponential family for $y$ given $x$ (often with a dispersion parameter
$\phi$, $p(y) = h(y, \phi)\exp((\eta y - A(\eta))/\phi)$), a linear predictor $w^\top x$, and a link $g$
with $g(\mu) = w^\top x$. The **canonical link** sets $\eta = w^\top x$ directly: identity for the
Gaussian, logit for the Bernoulli, log for the Poisson. With the canonical link,

$$\ell(w) = \sum_i\big[y_iw^\top x_i - A(w^\top x_i)\big], \qquad \nabla\ell = \sum_i(y_i - \mu_i)x_i, \qquad \nabla^2\ell = -\sum_iA''(w^\top x_i)\,x_ix_i^\top .$$

The negative log-likelihood is convex in $w$, the score is residuals times features, and the
optimality condition $X^\top(y - \hat\mu) = 0$ is moment matching for each feature. With an intercept,
the fitted means sum to the observed total. Newton's method,

$$w \leftarrow w + (X^\top WX)^{-1}X^\top(y - \mu), \qquad W = \operatorname{diag}(A''(\eta_i)),$$

can be rewritten as a weighted least-squares problem at each step, which is why it is called
**iteratively reweighted least squares**. With a non-canonical link (probit, or log link for a
Bernoulli), the Hessian also involves the data, and Fisher scoring replaces it by its expectation.
Practical GLM fitting, overdispersion and deviance are in
[GLMs in practice](/math/statistics/glms-in-practice/), and the categorical case is
<Ref to="ml/classical/softmax-regression">softmax regression</Ref>.

The negative log-likelihoods of these models are the losses of
<Ref to="math/statistics/choosing-a-loss">choosing a loss</Ref>: squared error for the Gaussian, log
loss for the Bernoulli, cross-entropy for the categorical.

### Conjugate priors

Given the likelihood $\exp(\eta^\top\sum T(x_i) - nA(\eta))$, a prior $\pi(\eta \mid \tau, \nu) \propto \exp(\eta^\top\tau - \nu A(\eta))$
gives the posterior $\pi(\eta \mid \tau + \sum T(x_i), \nu + n)$. Diaconis and Ylvisaker (1979) showed
that under this prior, the posterior mean of $\nabla A(\eta) = \mathbb E[T]$ is linear in the data:

$$\mathbb E[\mu \mid x_{1:n}] = \frac{\tau + \sum_iT(x_i)}{\nu + n},$$

a weighted average of the prior guess $\tau/\nu$ and the sample mean $\bar T$, with weights $\nu$ and $n$.
For the Gamma–Poisson pair, a Gamma(2, rate 1) prior and counts $(3, 5, 4, 2, 6)$ give
Gamma(22, rate 6), with posterior mean $22/6 = 3.67$ between the prior mean 2 and the sample mean 4. More
on this in [conjugate priors](/math/statistics/conjugate-priors/) and
<Ref to="math/statistics/bayes-and-map">Bayes and MAP</Ref>.

### Maximum entropy

Fix a statistic $T$, a base measure $h$, and a target $t$. Among densities $q$ with $\mathbb E_q[T] = t$,
which maximises the entropy relative to $h$, $-\int q\log(q/h)$? Let $p_\eta$ be the family member with
$\nabla A(\eta) = t$. For any feasible $q$,

$$0 \le \mathrm{KL}(q\Vert p_\eta) = \int q\log\frac qh - \eta^\top\mathbb E_q[T] + A(\eta) = -H_h(q) - \eta^\top t + A(\eta),$$

and the right-hand side equals $H_h(p_\eta) - H_h(q)$, because $p_\eta$ has the same $\mathbb E[T]$. So
$H_h(q) \le H_h(p_\eta)$, with equality iff $q = p_\eta$. The exponential family is the
maximum-entropy distribution with those moment constraints. Examples:

- **Jaynes' die.** On $\{1, \dots, 6\}$ with mean 4.5, $p(x) \propto e^{0.371x}$:
  $(0.054, 0.079, 0.114, 0.165, 0.240, 0.347)$, with entropy 2.328 bits. The die that puts mass
  $\frac12$ on 4 and 5 also has mean 4.5, but only 1 bit: it claims knowledge you don't have.
- On $(0, \infty)$ with fixed mean, the exponential. With mean 2 its entropy is $1 + \ln2 = 1.693$
  nats, against 1.577 for a Gamma(2, 1) with the same mean.
- On $\mathbb R$ with fixed mean and variance, the Gaussian: entropy 1.419 nats at variance 1, against
  1.347 for a Laplace with the same variance.
- On the states of a physical system with fixed average energy, the Boltzmann distribution
  $p(s) \propto e^{-\beta E(s)}$. Jaynes (1957) derived statistical mechanics this way, as inference
  (<Ref to="physics/thermal/boltzmann-distribution">the Boltzmann distribution</Ref>). The
  log-partition $A$ is then $\log Z$, and $-\partial\log Z/\partial\beta = \langle E\rangle$ is the
  same identity as $\nabla A = \mathbb E[T]$, which is the subject of
  [partition functions](/physics/thermal/partition-functions/).

The <Ref to="math/optimisation/convexity-and-constraints">Lagrangian</Ref> derivation gives the same
answer: maximise $-\sum q\log q + \eta^\top(\sum qT - t) + \lambda(\sum q - 1)$, and stationarity forces
$\log q(x) = \eta^\top T(x) + \text{const}$.

### Going deeper

- **Natural gradient.** The Fisher information in $\eta$ is $\nabla^2A$, and the Jacobian of
  $\eta \mapsto \mu$ is also $\nabla^2A$. So a natural-gradient step in $\eta$ equals an ordinary
  gradient step with respect to $\mu$. This is what makes natural-gradient variational inference
  cheap for exponential-family approximations (Hoffman et al., 2013, stochastic variational inference).
- **Information geometry.** $\eta$ and $\mu$ are dual flat coordinate systems; the Pythagorean
  theorem for KL divergence holds along "e-flat" and "m-flat" families (Amari).
- **Exponential tilting in Monte Carlo.** Importance sampling for rare events uses a tilted
  proposal $\propto p(x)e^{\theta x}$, and large-deviation rates are Legendre transforms of $A$
  (Cramér's theorem). The Gaussian tail example in
  [Monte Carlo](/math/statistics/monte-carlo/) is a tilt.
- **Energy-based models.** $p(x) \propto \exp(-E_\theta(x))$ with a neural $E_\theta$ is an exponential
  family only if $E$ is linear in $\theta$. Without that, the log-partition loses its convexity, and
  computing it becomes the central difficulty.

## 8. Pitfalls

- **Forgetting the base measure.** The Poisson's $1/x!$ and the Gaussian's $e^{-x^2/2}$ matter for
  normalisation and entropy, though not for the maximum-likelihood equations.
- **Over-parametrised families.** The categorical with $K$ logits has a singular Hessian: one
  direction, adding a constant to every logit, is flat. Fix one logit or regularise.
- **Non-existent MLEs.** If $\bar T$ is on the boundary of the achievable means (all successes,
  separable classes, a zero count with a log link and an indicator feature), the MLE is at infinity.
- **Mixing up link and family.** The canonical link is a convenience, not a requirement. A probit or
  log-binomial model is still a GLM but loses the simple score and the convexity guarantees.
- **Assuming Poisson variance.** Real count data are often overdispersed, with variance above the
  mean. The point estimates may still be fine, but standard errors from $\nabla^2A$ will be too small.

## 9. Simulation

[`sims/exponential_families.py`](sims/exponential_families.py) recomputes every number above:
- numerical derivatives of $A$ against the moment formulas for four families;
- the full Gaussian;
- Jaynes' die and the maximum-entropy comparisons;
- Beta–Bernoulli and Gamma–Poisson updates;
- the Poisson KL as a Bregman divergence, checked by Monte Carlo;
- Poisson and logistic regression by Newton's method, with the moment-matching check;
- the answers to the exercises.

## 12. Connections

- ← Maximum likelihood is from <Ref to="math/statistics/likelihood">likelihood</Ref>, convex duality and
  Lagrange multipliers from <Ref to="math/optimisation/convexity-and-constraints">convexity and constraints</Ref>,
  and the losses from <Ref to="math/statistics/choosing-a-loss">choosing a loss</Ref>.
- → <Ref to="ml/classical/softmax-regression">Softmax regression</Ref> is the categorical GLM, and
  [GLMs in practice](/math/statistics/glms-in-practice/) fits the rest.
- → Conjugacy feeds <Ref to="math/statistics/bayes-and-map">Bayes and MAP</Ref> and
  [conjugate priors](/math/statistics/conjugate-priors/); the factorisation is the main example in
  [sufficiency](/math/statistics/sufficiency/).
- → <Ref to="physics/thermal/boltzmann-distribution">The Boltzmann distribution</Ref> is the
  maximum-entropy family for energy.

## Further reading

- Wasserman, *All of Statistics*, section 9.13 and ch. 13: exponential families and GLMs, briefly.
- Wainwright and Jordan, *Graphical Models, Exponential Families, and Variational Inference* (2008),
  ch. 3: the log-partition, mean parameters and duality, in depth.
- Murphy, *Probabilistic Machine Learning: An Introduction*, sections 3.4 and 12: the same ideas in
  machine-learning notation.
- McCullagh and Nelder, *Generalized Linear Models* (1989): the standard reference on GLMs.
- Jaynes, "Information theory and statistical mechanics" (1957): maximum entropy as inference.

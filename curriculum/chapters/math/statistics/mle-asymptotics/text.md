# Asymptotics of maximum likelihood and the delta method

<Ref to="math/statistics/likelihood">Maximum likelihood</Ref> gives an estimate. To report it honestly you
also need its uncertainty, and for almost every model in use that uncertainty comes from one theorem:
with enough data the MLE is approximately normal, centred on the truth, with variance
$1/(nI(\theta))$, the bound from <Ref to="math/statistics/fisher-information">Fisher information</Ref>.
This chapter proves that theorem, shows how to carry it to any smooth function of the parameter with
the delta method, and asks what survives when the model is wrong. It also shows that "approximately
normal" can be a poor approximation at the sample sizes people actually have, and that a change of
scale can repair it.

## 1. Hook: one theorem, two intervals

A clinic records complications in 30 operations. The true rate is $p = 0.1$. The MLE is
$\hat p = k/30$, the asymptotic theory says $\hat p \approx N(p, p(1-p)/n)$, and the textbook 95%
interval is

$$\hat p \pm 1.96\sqrt{\hat p(1 - \hat p)/n}.$$

Exactly, summing over the binomial distribution of $k$, this interval contains the true $p = 0.1$
only **80.9%** of the time. Now apply the same theorem to the log-odds $\log\frac{p}{1-p}$ instead,
which the delta method says has variance about $1/(np(1-p))$; build the interval there and transform
back. Its coverage is **93.2%**. Same data, same theorem, same nominal 95%. The theorem is true in
every smooth parameterisation, but the normal approximation is much better in some than others. By
$n = 1000$ both intervals are fine (95.3% and 94.9%). The question this chapter answers is what the
theorem says, why it holds, and how to tell when $n$ is large enough.

## 2. Intuition: near its peak, every log-likelihood is a parabola

Three facts do all the work.

**The log-likelihood peaks near the truth.** The average log-likelihood
$\frac1n\ell_n(\theta) = \frac1n\sum_i\log f_\theta(X_i)$ is an average, so by the
<Ref to="math/probability/limit-theorems">law of large numbers</Ref> it converges to
$\mathbb E_{\theta_0}\log f_\theta(X)$. That expectation is largest at $\theta = \theta_0$: it falls
short by exactly the KL divergence $\mathrm{KL}(f_{\theta_0}\,\|\,f_\theta) \ge 0$. So the maximiser
of the random curve heads to the maximiser of the limit curve: **consistency**.

**The slope at the truth is a sum of noise.** The score $\ell_n'(\theta_0) = \sum_i s_{\theta_0}(X_i)$ is a
sum of $n$ independent mean-zero terms with variance $I(\theta_0)$ each, so it is about
$N(0, nI(\theta_0))$ by the CLT.

**The curvature is predictable.** $-\ell_n''(\theta_0)$ is also a sum, so it is about
$nI(\theta_0)$, now by the LLN, with relative error $O(1/\sqrt n)$.

Near the peak the log-likelihood is a parabola with a random slope and a fixed curvature, and the peak
of a parabola is at slope divided by curvature:

$$\hat\theta - \theta_0 \approx \frac{\ell_n'(\theta_0)}{-\ell_n''(\theta_0)} \approx \frac{N(0, nI)}{nI} = N\!\Big(0, \frac{1}{nI(\theta_0)}\Big).$$

That's the whole theorem. What goes wrong at small $n$ is that the parabola is only an approximation:
if the log-likelihood is lopsided in $\theta$, the distribution of $\hat\theta$ is skewed. A different
parameter $\phi = g(\theta)$ reshapes the curve, and a good choice makes it more symmetric. For the
Bernoulli the log-likelihood in $p$ is badly skewed near 0; in the log-odds it is much closer to a
parabola.

## 3. Definitions

Let $X_1, \dots, X_n$ be i.i.d. with density $f_{\theta_0}$ from a family $\{f_\theta : \theta \in \Theta\}$,
$\ell_n(\theta) = \sum_i\log f_\theta(X_i)$, and $\hat\theta_n$ a maximiser.

- $\hat\theta_n$ is **consistent** if $\hat\theta_n \to \theta_0$ in probability, under every
  $\theta_0$.
- It is **asymptotically normal** with asymptotic variance $v(\theta_0)$ if
  $\sqrt n(\hat\theta_n - \theta_0) \rightsquigarrow N(0, v(\theta_0))$ (convergence in distribution,
  from <Ref to="math/probability/modes-of-convergence">modes of convergence</Ref>).
- It is **asymptotically efficient** if $v(\theta_0) = 1/I(\theta_0)$, the Cramér–Rao bound for one
  observation.
- The **expected information** is $I(\theta)$; the **observed information** is
  $\hat J_n = -\ell_n''(\hat\theta_n)$. Both $1/\sqrt{nI(\hat\theta)}$ and $1/\sqrt{\hat J_n}$ are
  standard errors for $\hat\theta$.
- The **Wald interval** is $\hat\theta \pm z_{\alpha/2}\,\widehat{\mathrm{se}}$.
- The **model is misspecified** if the data's true density $f_0$ is not any $f_\theta$. Then
  $\theta^* = \arg\min_\theta\mathrm{KL}(f_0\,\|\,f_\theta)$ is the **KL projection**, and with
  $J = -\mathbb E_0[\partial_\theta^2\log f_{\theta^*}(X)]$ and $K = \operatorname{Var}_0[\partial_\theta\log f_{\theta^*}(X)]$
  the **sandwich variance** is $J^{-1}KJ^{-1}$.

## 4. Worked examples

### (a) Exponential lifetimes

25 components fail after an average of 4.0 hours; model $X_i \sim \mathrm{Exp}(\lambda)$. Then
$\ell(\lambda) = n\log\lambda - \lambda\sum x_i$, so $\hat\lambda = 1/\bar x = 0.25$ per hour. The
information is $I(\lambda) = 1/\lambda^2$, so $\widehat{\mathrm{se}} = \hat\lambda/\sqrt n = 0.05$ and
the Wald interval is $(0.152, 0.348)$.

On the log scale, $g(\lambda) = \log\lambda$ has $g'(\lambda) = 1/\lambda$, so
$\operatorname{Var}\log\hat\lambda \approx \frac{1}{\lambda^2}\cdot\frac{\lambda^2}{n} = \frac1n$, the same
for every $\lambda$. The interval $\log\hat\lambda \pm 1.96/5$, exponentiated, is $(0.169, 0.370)$.
The exact interval, from $2\lambda\sum X_i \sim \chi^2_{50}$, is $(0.162, 0.357)$. Both approximate
intervals are close; the log one is asymmetric in the right direction. Note also that $\hat\lambda$
is biased: $\mathbb E\hat\lambda = \frac{n}{n-1}\lambda$, 4% high here. Asymptotic theory says the bias
is $O(1/n)$, smaller than the $O(1/\sqrt n)$ standard error, not that it is zero.

### (b) From a proportion to an odds

60 of 200 customers renew: $\hat p = 0.3$, $\widehat{\mathrm{se}}(\hat p) = \sqrt{0.3\cdot 0.7/200} = 0.0324$.
The odds $g(p) = p/(1-p)$ has $g'(p) = 1/(1-p)^2 = 2.04$, so $\widehat{\text{odds}} = 0.429$ with
$\widehat{\mathrm{se}} = 2.04 \times 0.0324 = 0.066$ and a Wald interval $(0.299, 0.558)$. Through the
log-odds instead: $\widehat{\mathrm{se}}(\log\widehat{\text{odds}}) = 1/\sqrt{n\hat p(1-\hat p)} = 0.154$,
interval $-0.847 \pm 0.302$, exponentiated $(0.317, 0.580)$. Odds are positive and right-skewed, and
the log-scale interval respects both. This is why logistic regression reports coefficients on the
log-odds scale.

### (c) A function of two parameters

Heights are $N(\mu, \sigma^2)$, $n = 50$, $\hat\sigma = 10$. Estimate the 90th percentile
$q = \mu + 1.2816\,\sigma$. The MLEs $\hat\mu$ and $\hat\sigma$ are asymptotically independent with
variances $\sigma^2/n$ and $\sigma^2/(2n)$ (inverse of the information matrix
$\operatorname{diag}(1/\sigma^2, 2/\sigma^2)$). With $\nabla q = (1, 1.2816)$:

$$\operatorname{Var}\hat q \approx \frac{\sigma^2}{n} + 1.2816^2\frac{\sigma^2}{2n} = 1.821\,\frac{\sigma^2}{n},\qquad \widehat{\mathrm{se}} = 10\sqrt{1.821/50} = 1.91.$$

A simulation of 20,000 samples gives 1.92. Estimating a tail quantile costs 35% more standard error
than estimating the mean, because $\hat\sigma$'s error is magnified by 1.28.

### (d) A Poisson model for overdispersed counts

Daily counts of support tickets over $n = 100$ days have mean 4.0 and variance 10.0. A Poisson model
gives $\hat\lambda = \bar x = 4$ and model-based $\widehat{\mathrm{se}} = \sqrt{\hat\lambda/n} = 0.20$.
But $\bar x$'s real variance is $\operatorname{Var}X/n$, whatever the model, so the honest SE is
$\sqrt{10/100} = 0.32$. In simulation (negative binomial counts with mean 4 and variance 10), the
model-based 95% interval covers 79% of the time and the sandwich interval 94%. Section 7 shows that
the sandwich formula gives exactly $\operatorname{Var}X/n$ here.

## 5. Faded example

The number of attempts until a first success is geometric: $P(X = x) = (1-p)^{x-1}p$, $x = 1, 2, \dots$
40 people take an average of 5 attempts.

1. The log-likelihood is $\ell(p) = n\log p + (\sum x_i - n)\log(1-p)$, so $\hat p = 1/\bar x = 0.2$.
2. $-\ell''(p) = n/p^2 + (\sum x_i - n)/(1-p)^2$, and $\mathbb E X = 1/p$ gives $I(p) = \dots$
3. So $\widehat{\mathrm{se}}(\hat p) = \dots$
4. The mean number of attempts is $1/p$. Its SE by the delta method is $\dots$, and you can check it
   directly from $\operatorname{Var}X = (1-p)/p^2$.

<details><summary>Answers</summary>

2. $I(p) = \frac{1}{p^2} + \frac{1/p - 1}{(1-p)^2} = \frac{1}{p^2} + \frac{1}{p(1-p)} = \frac{1}{p^2(1-p)} = 31.25$ at $p = 0.2$.
3. $\sqrt{p^2(1-p)/n} = \sqrt{0.04 \times 0.8/40} = 0.0283$.
4. $g(p) = 1/p$, $|g'(p)| = 1/p^2 = 25$, so $\mathrm{se} = 25 \times 0.0283 = 0.707$. Directly,
   $\sqrt{(1-p)/(p^2n)} = \sqrt{0.8/(0.04 \times 40)} = 0.707$. They agree exactly because
   $1/\hat p = \bar x$, and the delta method is exact for the variance of a mean.
</details>

## 6. Quick checks

1. What does the MLE converge to when the model is right? When it's wrong?
2. What's the asymptotic variance of $\sqrt n(\hat\theta - \theta_0)$, and why is that "efficient"?
3. Give the delta-method variance of $g(\hat\theta)$.
4. Why is $\log\hat\lambda$ for exponential data a good scale to build an interval on?
5. In the Poisson example with variance/mean ratio 2.5, which interval undercovers and by how much?

<details><summary>Answers</summary>

1. The true $\theta_0$; the KL projection $\theta^*$, the member of the model closest to the truth in
   $\mathrm{KL}(f_0\,\|\,f_\theta)$.
2. $1/I(\theta_0)$, the Cramér–Rao bound for unbiased estimators, so asymptotically nothing regular
   does better.
3. $g'(\theta)^2\operatorname{Var}\hat\theta$, or $\nabla g^\top\Sigma\nabla g$ in several dimensions.
4. Its asymptotic variance is $1/n$ whatever $\lambda$ is (variance stabilising), and its distribution
   is much less skewed than $\hat\lambda$'s.
5. The model-based one: about $2\Phi(1.96/\sqrt{2.5}) - 1 = 0.785$ instead of 0.95.
</details>

## 7. Theory

Throughout, $X_1, X_2, \dots$ are i.i.d. from $f_{\theta_0}$, the support of $f_\theta$ doesn't depend
on $\theta$, and the model is identifiable: $f_\theta = f_{\theta_0}$ only if $\theta = \theta_0$.

### Consistency

Let $M_n(\theta) = \frac1n\ell_n(\theta)$ and $M(\theta) = \mathbb E_{\theta_0}\log f_\theta(X)$. Then

$$M(\theta_0) - M(\theta) = \mathbb E_{\theta_0}\log\frac{f_{\theta_0}(X)}{f_\theta(X)} = \mathrm{KL}(f_{\theta_0}\,\|\,f_\theta) \ge 0,$$

with equality only at $\theta_0$ by identifiability and the strictness of Jensen's inequality. For each
$\theta$, $M_n(\theta) \to M(\theta)$ almost surely by the strong LLN.

**Theorem (consistency).** Suppose $\Theta$ is compact, $\theta \mapsto \log f_\theta(x)$ is continuous
for every $x$, and $\mathbb E_{\theta_0}\sup_\theta|\log f_\theta(X)| < \infty$. Then any maximiser
$\hat\theta_n$ of $M_n$ satisfies $\hat\theta_n \to \theta_0$ almost surely.

*Proof.* The conditions give a uniform LLN: $\sup_\theta|M_n(\theta) - M(\theta)| \to 0$ a.s. (a
standard bracketing argument). $M$ is continuous, so for any $\varepsilon > 0$,
$\eta = M(\theta_0) - \sup_{|\theta - \theta_0| \ge \varepsilon}M(\theta) > 0$ by compactness and
uniqueness of the maximum. Once the uniform error is below $\eta/2$, any $\theta$ with
$|\theta - \theta_0| \ge \varepsilon$ has $M_n(\theta) < M(\theta) + \eta/2 \le M(\theta_0) - \eta/2 < M_n(\theta_0)$,
so it isn't a maximiser. $\square$

When $\ell_n$ is concave, as in every exponential family in its natural parameter, compactness is
unnecessary: pointwise convergence of concave functions is automatically uniform on compacts, and a
concave function that is lower on a sphere around $\theta_0$ than at $\theta_0$ is lower everywhere
outside it.

Consistency can fail when the conditions do. In the **Neyman–Scott problem** each pair
$X_{i1}, X_{i2} \sim N(\mu_i, \sigma^2)$ has its own mean, so the number of parameters grows with the
data. The MLE is $\hat\sigma^2 = \frac{1}{2m}\sum_i\sum_j(X_{ij} - \bar X_i)^2$, and each pair
contributes $\sigma^2/2$ in expectation: $\hat\sigma^2 \to \sigma^2/2$. (Simulated with 10,000 pairs
and $\sigma^2 = 1$: 0.501.) The LLN averages over pairs, but each $\hat\mu_i$ never gets more than two
observations.

### Asymptotic normality

**Theorem.** In addition, suppose $\theta_0$ is interior, $\log f_\theta(x)$ is three times
differentiable in $\theta$ with $|\partial^3_\theta\log f_\theta(x)| \le H(x)$ near $\theta_0$ where
$\mathbb E H(X) < \infty$, $0 < I(\theta_0) < \infty$, and differentiation under the integral is allowed
twice. Then

$$\sqrt n(\hat\theta_n - \theta_0) \rightsquigarrow N\big(0, I(\theta_0)^{-1}\big).$$

*Proof.* Since $\hat\theta_n$ is interior with probability tending to 1, $\ell_n'(\hat\theta_n) = 0$.
Taylor-expand around $\theta_0$ with a mean-value point $\tilde\theta_n$ between them:

$$0 = \ell_n'(\theta_0) + (\hat\theta_n - \theta_0)\,\ell_n''(\theta_0) + \tfrac12(\hat\theta_n - \theta_0)^2\,\ell_n'''(\tilde\theta_n).$$

Rearranging,

$$\sqrt n(\hat\theta_n - \theta_0) = \frac{n^{-1/2}\ell_n'(\theta_0)}{-n^{-1}\ell_n''(\theta_0) - \tfrac12(\hat\theta_n - \theta_0)\,n^{-1}\ell_n'''(\tilde\theta_n)}.$$

The numerator is $n^{-1/2}\sum_i s_{\theta_0}(X_i)$, a normalised sum of i.i.d. terms with mean 0 and
variance $I(\theta_0)$, so it tends to $N(0, I(\theta_0))$ by the CLT. In the denominator,
$-n^{-1}\ell_n''(\theta_0) \to I(\theta_0)$ by the LLN and the information identity; the last term is
bounded by $\tfrac12|\hat\theta_n - \theta_0|\cdot\frac1n\sum H(X_i)$, which is
$o_P(1)\cdot O_P(1) \to 0$ by consistency. Slutsky's lemma finishes:
$N(0, I)/I = N(0, 1/I)$. $\square$

The same proof in $d$ dimensions gives $\sqrt n(\hat\theta_n - \theta_0) \rightsquigarrow N(0, I(\theta_0)^{-1})$
with the information matrix. Replacing $I(\theta_0)$ by $I(\hat\theta_n)$ or by the observed information
$\frac1n\hat J_n$ is legitimate, again by Slutsky, so

$$\frac{\hat\theta_n - \theta_0}{\widehat{\mathrm{se}}} \rightsquigarrow N(0, 1),\qquad \widehat{\mathrm{se}} = \frac{1}{\sqrt{nI(\hat\theta_n)}}\ \text{or}\ \frac{1}{\sqrt{\hat J_n}},$$

which is what makes the Wald interval an asymptotic 95% interval. Efron and Hinkley (1978) argued that
the observed information is usually the better choice, because it reflects the sample at hand.

**Three asymptotically equivalent intervals.** The Wald interval uses the parabola at $\hat\theta$. The
**score interval** collects $\theta$ with $|\ell_n'(\theta)| \le z\sqrt{nI(\theta)}$; for the
Bernoulli this is the Wilson interval, which needs no estimate in the variance. The
**likelihood-ratio interval** collects $\theta$ with $2(\ell_n(\hat\theta) - \ell_n(\theta)) \le z^2$;
<Ref to="math/statistics/likelihood-ratio-tests">Wilks' theorem</Ref> says this statistic is
asymptotically $\chi^2_1$, proved by expanding $\ell_n$ to second order around $\hat\theta$, the same
parabola. All three agree to first order; at $n = 30$, $p = 0.1$ their coverages are 81%, 97% and 93%.
The score and LR intervals are invariant to reparameterisation in a way the Wald interval isn't, which is
why they behave better.

### The delta method

**Theorem.** If $\sqrt n(T_n - \theta) \rightsquigarrow N(0, \sigma^2)$ and $g$ is differentiable at
$\theta$, then $\sqrt n(g(T_n) - g(\theta)) \rightsquigarrow N(0, g'(\theta)^2\sigma^2)$. In
$\mathbb R^d$, with $\Sigma$ the limiting covariance and $g: \mathbb R^d \to \mathbb R$,
the limit is $N(0, \nabla g(\theta)^\top\Sigma\,\nabla g(\theta))$.

*Proof.* $g(T_n) - g(\theta) = g'(\theta)(T_n - \theta) + r(T_n)(T_n - \theta)$ with $r(t) \to 0$ as
$t \to \theta$. Multiply by $\sqrt n$: the first term tends to $g'(\theta)N(0, \sigma^2)$, and the
second is $r(T_n)\cdot\sqrt n(T_n - \theta) = o_P(1)\cdot O_P(1)$ because $T_n \to \theta$. Slutsky. $\square$

Combined with **invariance**, that the MLE of $g(\theta)$ is $g(\hat\theta)$, this says the MLE of
any smooth function of the parameter is also asymptotically efficient: $g'(\theta)^2/I(\theta)$ is
exactly the Cramér–Rao bound for $g(\theta)$.

**Variance stabilisation.** If $\operatorname{Var}T_n \approx v(\theta)/n$, choosing $g$ with
$g'(\theta) = 1/\sqrt{v(\theta)}$ makes $\operatorname{Var}g(T_n) \approx 1/n$, free of $\theta$:

| model | $v(\theta)$ | stabilising $g$ |
|---|---|---|
| exponential rate | $\lambda^2$ | $\log\lambda$ |
| Poisson mean | $\lambda$ | $2\sqrt\lambda$ |
| Bernoulli | $p(1-p)$ | $2\arcsin\sqrt p$ |
| correlation (Gaussian) | $(1-\rho^2)^2$ | $\operatorname{artanh}\rho$ (Fisher's $z$) |

Stabilising the variance usually also reduces skewness. For exponential samples of size 5, the
skewness of $\sqrt n(\hat\lambda - \lambda)$ is 3.5, while that of $\log\hat\lambda$ is 0.5.

**When $g'(\theta) = 0$.** The first-order limit is degenerate, and the next term takes over:
$n(g(T_n) - g(\theta)) \rightsquigarrow \tfrac12 g''(\theta)\sigma^2\chi^2_1$. Example: $\bar X^2$ when
$\mu = 0$.

### Misspecification and the sandwich

Drop the assumption that $f_0$ is in the model. The same LLN gives
$M_n(\theta) \to \mathbb E_0\log f_\theta(X) = -\mathrm{KL}(f_0\,\|\,f_\theta) + \text{const}$, so
$\hat\theta_n \to \theta^*$, the KL projection. The Taylor expansion goes through unchanged, but the
two forms of information no longer agree: the score's variance is $K$, the expected curvature is $J$,
and the information identity $K = J$ held only because the model was right. So

$$\sqrt n(\hat\theta_n - \theta^*) \rightsquigarrow N(0, J^{-1}KJ^{-1}).$$

The **sandwich estimator** replaces $J$ and $K$ by their sample versions,
$\hat J = -\frac1n\sum_i\partial^2_\theta\log f_{\hat\theta}(X_i)$ and
$\hat K = \frac1n\sum_i(\partial_\theta\log f_{\hat\theta}(X_i))^2$.

For the Poisson model, $\partial_\lambda\log f = x/\lambda - 1$ and $\partial^2_\lambda\log f = -x/\lambda^2$,
so $J = 1/\lambda^*$ and $K = \operatorname{Var}X/\lambda^{*2}$, with $\lambda^* = \mathbb E X$. The
sandwich is $J^{-1}KJ^{-1} = \operatorname{Var}X$, the truth, while the model-based $J^{-1} = \lambda^*$
is the truth only when variance equals mean. The model-based interval's coverage is
$2\Phi(1.96/\sqrt d) - 1$ for variance/mean ratio $d$: 83% at $d = 2$, 74% at $d = 3$.

Applied to least squares, the sandwich is
$(X^\top X)^{-1}X^\top\operatorname{diag}(e_i^2)X(X^\top X)^{-1}$, the heteroscedasticity-robust
(HC0) standard error from <Ref to="math/statistics/linear-models">linear models</Ref>. The same
estimator is reported as "robust" or "Huber–White" standard errors in every regression package.

Two warnings. The sandwich fixes the standard error, not the target: $\theta^*$ is still the
KL-closest parameter, which may not be what you care about. And $\hat K$ is noisy in small samples;
the coverage gains are asymptotic too.

### Going deeper

- **Superefficiency.** Hodges' estimator sets $\bar X$ to 0 when $|\bar X| < n^{-1/4}$. At
  $\theta = 0$ its asymptotic variance is 0, beating $1/I$, and elsewhere it equals $1/I$. Le Cam showed
  that superefficiency is possible only on a set of measure zero, and the price is visible at
  $\theta_n = n^{-1/4}$: $n\cdot\mathrm{MSE}$ is about $\sqrt n/2$, so 5 at $n = 100$ and 50 at
  $n = 10{,}000$, against 1 for $\bar X$. The **Hájek–Le Cam convolution and local asymptotic
  minimax theorems** make "the MLE is asymptotically optimal" precise in a way Hodges can't break.
- **Local asymptotic normality.** Under the conditions above, the log-likelihood ratio
  $\ell_n(\theta_0 + h/\sqrt n) - \ell_n(\theta_0)$ is asymptotically $hZ - \tfrac12h^2I$ with
  $Z \sim N(0, I)$: every regular model looks, locally, like a single normal observation. This is the
  modern frame for all of the above (van der Vaart, ch. 7).
- **Non-regular models.** For $\mathrm{Uniform}(0, \theta)$ the support depends on $\theta$, the
  score theory fails, and the MLE $\max X_i$ converges at rate $1/n$, not $1/\sqrt n$, to an
  exponential limit. Boundary parameters (a variance component at 0) give half-normal limits and
  mixtures of $\chi^2$s.
- **Bernstein–von Mises.** The Bayesian posterior is also asymptotically $N(\hat\theta, (nI)^{-1})$,
  so credible and confidence intervals agree to first order in regular models.

## 8. Pitfalls

- **"Asymptotically normal" isn't a sample size.** At $n = 30$ the Wald interval for $p = 0.1$ covers
  81%. Check skewness by simulation, or use a scale where the log-likelihood is closer to a parabola
  (log, logit, Fisher's $z$), or use score or LR intervals.
- **Zero cells.** If all 30 outcomes are 0 (probability 4.2% when $p = 0.1$), the Wald interval is
  the single point $\{0\}$ and the log-odds MLE is $-\infty$. Asymptotics say nothing about this
  event; score and exact intervals handle it.
- **Parameters that grow with $n$.** Neyman–Scott shows the MLE can be inconsistent. Fixed-effects
  panel models and many nuisance parameters are the modern versions; condition them out or use
  random effects.
- **Model-based SEs under misspecification.** Overdispersed counts, heteroscedastic errors and
  clustered data all make $J^{-1}$ too small. Robust SEs are cheap insurance.
- **Delta method far from linear.** If $g$ curves strongly over the width of $\hat\theta$'s
  distribution (odds near $p = 1$, a ratio with a denominator near 0), the linearisation fails.

## 9. Simulation

`sims/mle_asymptotics.py` recomputes every number above: the exact coverages of the Wald, log-odds
and Wilson intervals for the Bernoulli, the exponential example's three intervals, the percentile
standard error (formula and 20,000-sample simulation), the overdispersed Poisson coverages, the
geometric faded example, Neyman–Scott, Hodges, and the shrinking skewness of
$\sqrt n(\hat\lambda - \lambda)$ as $n$ grows. The two figures in the tour are live versions of the
coverage calculation and the sandwich.

## 12. Connections

- The asymptotic variance $1/I(\theta)$ is the Cramér–Rao bound from
  <Ref to="math/statistics/fisher-information">Fisher information</Ref>; this chapter shows the MLE
  attains it in the limit.
- The proofs are the <Ref to="math/probability/limit-theorems">CLT and LLN</Ref> plus Slutsky's lemma.
- <Ref to="ml/classical/logistic-regression">Logistic regression</Ref> reports
  $\hat\beta_j \pm 1.96\,\widehat{\mathrm{se}}_j$ with standard errors from the inverse observed
  information $(X^\top\hat WX)^{-1}$, and odds ratios $e^{\hat\beta_j}$ with intervals built on the
  log scale, both straight from this chapter.
- Wilks' theorem in <Ref to="math/statistics/likelihood-ratio-tests">likelihood-ratio tests</Ref>
  uses the same quadratic expansion.
- The sandwich is the robust standard error of
  <Ref to="math/statistics/linear-models">linear models</Ref>, and the heart of M-estimation and GEE.

## Further reading

- Wasserman, *All of Statistics*, ch. 9: the main results in the right order and length.
- Casella and Berger, *Statistical Inference*, §10.1–10.3: the delta method and asymptotic intervals with
  many examples.
- van der Vaart, *Asymptotic Statistics*, ch. 3, 5, 7: the rigorous modern version, including
  misspecification and local asymptotic normality.
- White (1982), "Maximum Likelihood Estimation of Misspecified Models": the sandwich.
- Brown, Cai and DasGupta (2001), "Interval Estimation for a Binomial Proportion": why the Wald
  interval fails and what to use instead.

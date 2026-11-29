# Likelihood and maximum likelihood

A probability model goes from parameters to data: if the coin has bias $p$, how probable is this
sequence? The **likelihood** reads the same formula the other way. The data are fixed, and the
parameter varies. **Maximum likelihood** picks the parameter that made the observed data most
probable.

That one idea produces least squares, logistic regression, softmax classifiers and the pretraining
loss of every language model. This chapter covers:
- the definitions: likelihood, score and Fisher information;
- the identities connecting them, with proofs;
- why the MLE is consistent, asymptotically normal and efficient (the Cramér–Rao bound);
- what changes when the model is wrong;
- the ways it breaks: tiny samples, separable data, unbounded likelihoods, non-regular models.

## 1. Hook: counting German tanks

In the Second World War, captured German tanks carried serial numbers. Suppose the tanks are
numbered $1, \dots, N$ and four captured ones show 19, 40, 42 and 60. How many tanks are there?
Guess before reading on.

If each set of 4 serial numbers is equally likely, a particular set has probability
$1/\binom N4$ when $N \ge 60$, and 0 when $N < 60$. Read as a function of $N$, this likelihood is
largest at the **smallest** $N$ allowed, so the MLE is $\hat N = 60$. That's surely too small: the
largest of four draws rarely hits the top. The unbiased estimator
$\max\cdot(1 + \tfrac1k) - 1 = 74$ corrects for this.

In a simulation with $N = 250$, the MLE averages 201 and the corrected estimator 250. The corrected
one also has the smaller mean-squared error (RMSE 51 against 64). Allied statisticians did this for
real, estimating 246 tanks a month against intelligence reports of 1,400. German records later
showed 245.

The MLE is a superb default, but this example breaks the "regularity" its guarantees need. The
parameter sets the *support* of the data, and section 7 explains why that matters.

## 2. Intuition: a model is a bet, and the likelihood is its score

A model with parameter $\theta$ is a way of betting on outcomes: it spreads one unit of probability
over everything that could happen. When the data come in, the likelihood is the stake it placed on
what actually happened. MLE picks the bettor who did best.

Two consequences follow:
- **Logs.** The data are many independent outcomes, so the likelihood is a product of many numbers
  below 1. That's numerically hopeless ($0.7^{1000}$ underflows), but its log is a sum. The log
  turns the problem into maximising an average,
  $\frac1n\sum_i\log f_\theta(x_i)$. By the law of large numbers that average converges to
  $\mathbb E\log f_\theta(X)$, and maximising this is minimising a KL divergence to the truth.
- **Curvature.** If the log-likelihood has a sharp peak, nearby parameters predicted the data much
  worse, so the data pin $\theta$ down. If it's flat, many parameters did about as well. The
  curvature at the peak is the information, and one over its square root is the standard error.

## 3. Definition: likelihood, score, information

Let $X_1, \dots, X_n$ be i.i.d. with density or pmf $f_\theta$, $\theta \in \Theta \subseteq \mathbb R^d$.

- The **likelihood** is $\mathcal L(\theta) = \prod_i f_\theta(x_i)$, and the **log-likelihood** is
  $\ell(\theta) = \sum_i\log f_\theta(x_i)$. They are functions of $\theta$, not densities over
  $\theta$, and their absolute scale means nothing. Only ratios $\mathcal L(\theta_1)/\mathcal L(\theta_2)$
  carry information.
- The **maximum likelihood estimate** is $\hat\theta = \arg\max_\theta\ell(\theta)$. Minimising the
  **negative log-likelihood** (NLL) $-\ell$ is the same thing.
- The **score** is $s_\theta(x) = \nabla_\theta\log f_\theta(x)$, and the **Fisher information**
  per observation is $I(\theta) = \operatorname{Var}_\theta\,s_\theta(X)$. The **observed
  information** is $J_n(\theta) = -\nabla^2\ell(\theta)$, the curvature of the sample
  log-likelihood.
- The model is **regular** if the support of $f_\theta$ doesn't depend on $\theta$, $\theta$ is
  interior to $\Theta$, and you can differentiate under the integral twice. The German-tank model
  fails the first condition.

Standard maximum-likelihood fits:

| model | MLE | Fisher information $I(\theta)$ |
|---|---|---|
| Bernoulli($p$) | $\hat p = h/n$ | $1/(p(1-p))$ |
| Poisson($\lambda$) | $\hat\lambda = \bar x$ | $1/\lambda$ |
| Exponential($\lambda$) | $\hat\lambda = 1/\bar x$ | $1/\lambda^2$ |
| $N(\mu, \sigma^2)$ | $\hat\mu = \bar x$, $\hat\sigma^2 = \frac1n\sum(x_i - \bar x)^2$ | $\operatorname{diag}(1/\sigma^2, 1/(2\sigma^4))$ in $(\mu, \sigma^2)$ |
| Uniform($0, \theta$) | $\hat\theta = \max_i x_i$ | not regular |

## 4. Worked examples

### (a) Poisson counts with a standard error

The data are 3, 5, 2, 4, 6, 1, 4, 3, 5, 7 arrivals per minute. Then
$\ell(\lambda) = \sum_i(x_i\log\lambda - \lambda) + \text{const}$, $\ell'(\lambda) = \sum x_i/\lambda - n = 0$,
and $\hat\lambda = \bar x = 4.0$.

The observed information is $-\ell''(\hat\lambda) = \sum x_i/\hat\lambda^2 = n/\hat\lambda$, so
$\operatorname{se} = \sqrt{\hat\lambda/n} = 0.632$, and a 95% interval is $4.0 \pm 1.24 = (2.76, 5.24)$.

### (b) Likelihood-ratio interval for a coin

With 7 heads in 10, the Wald interval $\hat p \pm 1.96\sqrt{\hat p(1-\hat p)/n}$ is
$(0.416, 0.984)$. The **likelihood-ratio** interval keeps every $p$ with
$2[\ell(\hat p) - \ell(p)] \le 3.84$, and gives $(0.393, 0.915)$. The log-likelihood is skewed (it
falls off a cliff toward $p = 1$), and the LR interval follows that shape. The symmetric Wald
interval doesn't. For 70 in 100 the two nearly agree, because the log-likelihood becomes a parabola
as $n$ grows. Tests and intervals built this way are in
<a href="/math/statistics/confidence-and-testing/">confidence intervals and tests</a>.

### (c) Separable data: the MLE runs away

In 1-D logistic regression, take points $-2, -1, -0.5$ with label 0 and $0.5, 1, 2$ with label 1.
With $q = \sigma(wx)$, the NLL is 1.83 at $w = 1$, 0.17 at $w = 5$, 0.0135 at $w = 10$ and
$3 \times 10^{-11}$ at $w = 50$. It decreases forever, so no MLE exists. The model becomes infinitely
confident. In practice this is fixed by a prior or weight decay
(<a href="/math/statistics/bayes-and-map/">MAP</a>) or by early stopping. The same runaway
confidence happens in overparametrised networks on separable training data.

### (d) Exponential waiting times: bias that fades

With i.i.d. Exponential($\lambda$) data, $\hat\lambda = 1/\bar X$. Since $\bar X$ is a Gamma
variable, $\mathbb E\hat\lambda = \frac{n}{n-1}\lambda$, which is biased upward.

In simulations with $\lambda = 2$, the mean of $\hat\lambda$ is 2.50 at $n = 5$ and 2.02 at
$n = 100$. The sd times $\sqrt n$ is 3.24, 2.22, 2.04 and 2.01 for $n = 5, 20, 100, 1000$. It
approaches the Cramér–Rao value $\lambda = 2$ from section 7. Bias and excess variance are
small-sample effects, and they vanish at rate $1/n$.

## 5. Faded example

Find the MLE and its standard error for a Geometric($p$) model, where each $x_i \ge 1$ is the
number of trials until the first success.

1. $f_p(x) = (1-p)^{x-1}p$, so $\ell(p) = \sum_i\big[(x_i - 1)\log(1-p) + \log p\big]$.
2. $\ell'(p) = -\frac{\sum(x_i - 1)}{1-p} + \frac np = 0$ gives $\hat p = \frac{n}{\sum x_i} = 1/\bar x$.
3. $-\ell''(p) = \frac{\sum(x_i - 1)}{(1-p)^2} + \frac{n}{p^2}$. At $\hat p$ this equals $\frac{n}{\hat p^2(1-\hat p)}$, so $\operatorname{se} = \_\_\_$.
4. Your turn: the waits 3, 1, 4, 2, 6, 1, 1, 3, 2, 7. Give $\hat p$ and its standard error.

<details><summary>Answers</summary>

3: $\hat p\sqrt{(1-\hat p)/n}$.
4: $\bar x = 3$, so $\hat p = 1/3$ and $\operatorname{se} = \frac13\sqrt{(2/3)/10} = 0.086$.

</details>

## 6. Quick checks

1. Is $\mathcal L(\theta)$ a probability distribution over $\theta$?
2. Why maximise $\log\mathcal L$ instead of $\mathcal L$?
3. What is the mean of the score at the true parameter?
4. How does the MLE's standard error scale with $n$?
5. Which loss is the NLL of a Laplace noise model?
6. Name a model where the MLE doesn't exist, and one where it is not asymptotically normal.

<details><summary>Answers</summary>

1. No. It need not integrate to 1 over $\theta$, and only ratios matter.
2. It has the same maximiser, turns products into sums, is numerically stable, and its gradient is an average over examples.
3. Zero.
4. Like $1/\sqrt{n\,I(\theta)}$.
5. Absolute error, whose minimiser is the median.
6. Logistic regression on separable data (no MLE). Uniform($0, \theta$): the MLE converges at rate $1/n$ and $n(\theta - \hat\theta)$ is asymptotically exponential.

</details>

## 7. Theory

### The score identities

**Theorem.** In a regular model, $\mathbb E_\theta[s_\theta(X)] = 0$ and
$I(\theta) = \mathbb E_\theta[s_\theta s_\theta^\top] = -\mathbb E_\theta[\nabla^2\log f_\theta(X)]$.

*Proof.* Differentiate $\int f_\theta = 1$ under the integral:
$0 = \int\nabla f_\theta = \int f_\theta\nabla\log f_\theta = \mathbb E[s_\theta]$. Differentiate
again: $0 = \int\nabla(f_\theta s_\theta^\top) = \int f_\theta\,s_\theta s_\theta^\top + \int f_\theta\nabla^2\log f_\theta$. $\square$

So the Fisher information is both the variance of the score and the expected curvature. For a
Bernoulli($p$), the score is $x/p - (1-x)/(1-p)$, its mean is 0, and its variance is
$1/(p(1-p)) = 4.76$ at $p = 0.3$.

### MLE as KL minimisation

Let $p^\ast$ be the true distribution and $\hat p_n$ the empirical distribution of the sample. Then

$$-\frac1n\ell(\theta) = -\mathbb E_{\hat p_n}\log f_\theta = H(\hat p_n, f_\theta) = H(\hat p_n) + \mathrm{KL}(\hat p_n\Vert f_\theta).$$

So maximum likelihood minimises the **cross-entropy** of the model against the data, which is
minimising $\mathrm{KL}(\hat p_n\Vert f_\theta)$. As $n \to \infty$ it minimises
$\mathrm{KL}(p^\ast\Vert f_\theta)$ (see <a href="/math/information/entropy-and-kl/">entropy and KL</a>).

For a die rolled 80 times with counts 12, 9, 11, 8, 10, 30, the MLE is the empirical frequencies,
and the minimum NLL per roll is the empirical entropy, 1.661 nats. A uniform model would pay
$\log 6 = 1.792$. This is why the cross-entropy loss of a classifier, or of a language model's next
token, is maximum likelihood (<Ref to="ml/classical/softmax-regression">softmax regression</Ref>,
<Ref to="ml/llm/language-modelling">language modelling</Ref>).

### Consistency

**Theorem (finite parameter set).** Suppose $\Theta$ is finite, the model is identifiable
($f_\theta \ne f_{\theta^\ast}$ for $\theta \ne \theta^\ast$), and
$\mathbb E|\log f_\theta(X)| < \infty$. Then $P(\hat\theta_n = \theta^\ast) \to 1$.

*Proof.* For each $\theta \ne \theta^\ast$, the law of large numbers gives

$$\frac1n\big[\ell(\theta) - \ell(\theta^\ast)\big] = \frac1n\sum_i\log\frac{f_\theta(X_i)}{f_{\theta^\ast}(X_i)} \;\to\; -\mathrm{KL}(f_{\theta^\ast}\Vert f_\theta) < 0$$

almost surely. So eventually $\ell(\theta) < \ell(\theta^\ast)$ for each of the finitely many
$\theta$. $\square$

For continuous $\Theta$, you need uniform convergence of $\frac1n\ell$ over $\Theta$ (for example,
compact $\Theta$ and continuity), or concavity of $\ell$ as in exponential families. These are
Wald's conditions.

### Asymptotic normality

**Theorem.** In a regular model with $I(\theta^\ast)$ positive definite and $\hat\theta$
consistent,

$$\sqrt n(\hat\theta - \theta^\ast) \to N\big(0, I(\theta^\ast)^{-1}\big).$$

*Sketch.* Expand the score around $\theta^\ast$:
$0 = \nabla\ell(\hat\theta) \approx \nabla\ell(\theta^\ast) + \nabla^2\ell(\theta^\ast)(\hat\theta - \theta^\ast)$.
Solve:

$$\sqrt n(\hat\theta - \theta^\ast) \approx \Big[-\tfrac1n\nabla^2\ell(\theta^\ast)\Big]^{-1}\frac{1}{\sqrt n}\nabla\ell(\theta^\ast).$$

The score sum has mean 0 and variance $nI$, so by the
<a href="/math/probability/limit-theorems/">CLT</a> $\frac{1}{\sqrt n}\nabla\ell \to N(0, I)$. By the
LLN, $-\frac1n\nabla^2\ell \to I$. Slutsky's lemma combines the two:
$I^{-1}N(0, I) = N(0, I^{-1})$. Making the "$\approx$" rigorous needs a bound on the third
derivative. $\square$

In practice, $\hat\theta \pm 1.96/\sqrt{J_n(\hat\theta)}$ is the standard 95% interval, using the
observed information. For a coin, $J_n(\hat p) = n/(\hat p(1-\hat p))$, which recovers the textbook
standard error.

### The Cramér–Rao bound

**Theorem.** If $T(X)$ is an unbiased estimator of $\theta$ (scalar) from $n$ i.i.d. observations
in a regular model, then $\operatorname{Var}T \ge 1/(nI(\theta))$.

*Proof.* Let $S = \sum_i s_\theta(X_i)$, the total score, with mean 0 and variance $nI(\theta)$.
Differentiate $\mathbb E_\theta T = \theta$:
$1 = \int T\,\nabla_\theta\prod f_\theta = \mathbb E[TS] = \operatorname{Cov}(T, S)$. By
Cauchy–Schwarz, $1 = \operatorname{Cov}(T, S)^2 \le \operatorname{Var}T\cdot nI(\theta)$. $\square$

The MLE attains this bound asymptotically, so it is **asymptotically efficient**. In the
exponential example, $\sqrt n\,\operatorname{sd}(\hat\lambda) \to \lambda = 1/\sqrt{I(\lambda)}$. For
a vector parameter, $\operatorname{Cov}T \succeq (nI)^{-1}$ in the positive-semidefinite order.

### Invariance

If $\eta = g(\theta)$ for a bijection $g$, the likelihood in $\eta$ is $\mathcal L(g^{-1}(\eta))$,
so $\hat\eta = g(\hat\theta)$. For example, the MLE of $\sigma$ is $\sqrt{\hat\sigma^2}$, and the
MLE of the log-odds is $\log(\hat p/(1-\hat p))$. Standard errors transform by the **delta method**:
$\operatorname{se}(g(\hat\theta)) \approx |g'(\hat\theta)|\operatorname{se}(\hat\theta)$.

### When the model is wrong

If the data come from $p^\ast$, which isn't in the model, $\hat\theta$ still converges. It converges
to $\theta^\dagger = \arg\min_\theta\mathrm{KL}(p^\ast\Vert f_\theta)$, the model's best
approximation. But its variance is the **sandwich**
$A^{-1}BA^{-1}/n$, with $A = -\mathbb E\nabla^2\log f_{\theta^\dagger}$ and
$B = \operatorname{Var}\nabla\log f_{\theta^\dagger}$. The usual $1/(nI)$ can then be badly off.

Example: fit an exponential to Gamma(2, 1) data. The fit gives $\hat\lambda \to 1/\mathbb E X = 0.5$.
At $n = 50$ its actual sd is 0.051. The sandwich formula gives 0.050, while the model-based
$\lambda/\sqrt n$ gives 0.071.

### Going deeper

- **Exponential families.** For $f_\theta(x) = h(x)e^{\theta^\top T(x) - A(\theta)}$, the
  log-likelihood is concave, and the MLE solves $\nabla A(\hat\theta) = \frac1n\sum T(x_i)$. It
  matches the expected sufficient statistics to the observed ones. See
  <a href="/math/statistics/exponential-families/">exponential families</a>.
- **EM.** When some variables are unobserved (mixture labels), maximise a lower bound instead, the
  ELBO. Each EM step raises the likelihood. See <a href="/ml/classical/clustering-and-em/">clustering and EM</a>.
- **Flows.** A normalising flow is a model whose exact likelihood is computable via the
  change-of-variables formula, so it can be trained by plain MLE. See
  <a href="/ml/generative/normalising-flows/">normalising flows</a>.
- **Non-regular models.** In Uniform($0, \theta$), $\hat\theta = \max x_i$ converges at rate
  $1/n$, faster than $1/\sqrt n$. Its error, rescaled, is exponential, not Gaussian. Cramér–Rao
  doesn't apply, because the support moves with $\theta$.
- **Unbounded likelihoods.** In a two-component Gaussian mixture, centre one component on a data
  point and shrink its $\sigma$. The likelihood goes to $\infty$: the log-likelihood is $-9.6$ at
  $\sigma = 1$, $-5.7$ at $0.01$ and $-3.4$ at $0.001$ on five points. The "MLE" is a degenerate
  spike. Practical EM codes put a floor on variances or use a prior.

## 8. Pitfalls

- **Reading the likelihood as $P(\theta \mid \text{data})$.** That needs a prior. With a flat prior,
  the posterior is proportional to the likelihood, but "flat" depends on the parametrisation.
- **Trusting small-sample MLEs.** Three heads in three flips gives $\hat p = 1$, with NLL $+\infty$
  on the next tail. Add a prior (Laplace smoothing is MAP with a Beta(2, 2) prior).
- **Training-set likelihood as a model-selection score.** A bigger model always fits the training
  data at least as well. Compare held-out likelihood, or penalise with AIC/BIC.
- **Wald intervals near the edge.** When the log-likelihood is skewed (small $n$, or $p$ near 0 or 1),
  use likelihood-ratio or score intervals.
- **Variance estimates that ignore misspecification.** Use the sandwich, or the
  <a href="/math/statistics/bootstrap/">bootstrap</a>.
- **Confusing densities with probabilities.** A continuous likelihood can exceed 1 and can blow
  up, as in the mixture example. Only comparisons on the same data are meaningful.

## 9. Simulation

[`sims/likelihood.py`](sims/likelihood.py) recomputes every number above:
- the German-tank estimators and their bias and RMSE by simulation;
- the coin's Wald and likelihood-ratio intervals;
- the Poisson fit;
- the exponential MLE's bias and its approach to the Cramér–Rao bound;
- the score identities;
- MLE as minimum cross-entropy;
- the runaway separable logistic fit;
- the unbounded mixture likelihood;
- the biased variance MLE;
- the misspecified-model sandwich.

## 12. Connections

- ← Expectation and standard errors come from <Ref to="math/probability/random-variables">random variables</Ref>.
  The Gaussian fit uses <Ref to="math/probability/the-gaussian">the Gaussian</Ref>.
- → <Ref to="ml/classical/linear-regression">Linear regression</Ref> is Gaussian MLE,
  <Ref to="ml/classical/logistic-regression">logistic regression</Ref> is Bernoulli MLE, and
  <Ref to="ml/classical/softmax-regression">softmax regression</Ref> is categorical MLE.
- → <Ref to="ml/llm/language-modelling">Language-model pretraining</Ref> is next-token maximum
  likelihood. Its loss in bits per token is a compression rate.
- → Priors fix small-sample and separable-data failures in <a href="/math/statistics/bayes-and-map/">Bayes and MAP</a>.
  Intervals and likelihood-ratio tests are in <a href="/math/statistics/confidence-and-testing/">confidence intervals and tests</a>.

## Further reading

- Wasserman, *All of Statistics*, ch. 9: the whole theory of the MLE in thirty pages.
- Casella and Berger, *Statistical Inference*, ch. 7 and 10: Cramér–Rao, efficiency and asymptotics
  with full proofs.
- Bishop, *Pattern Recognition and Machine Learning*, §1.2 and §2.3: MLE in ML notation, including
  the biased variance.
- Aldrich, "R. A. Fisher and the making of maximum likelihood 1912–1922", *Statistical Science* 12
  (1997): how the idea and the word were born.

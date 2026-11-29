# Bayes, priors and MAP

Maximum likelihood asks one question: which parameter made the data most probable? It ignores
everything you knew before the data arrived. That's fine with a lot of data. With a little, it
produces absurd answers: three heads in three flips "prove" that the coin never lands tails.

**Bayesian inference** treats the unknown parameter as uncertain, puts a probability distribution
on it (the **prior**), and updates that distribution with Bayes' rule when data arrive (the
**posterior**). This chapter covers:
- Bayes' rule and its odds form, and why base rates dominate rare events;
- conjugate priors, which make the update a matter of adding counts;
- point estimates from the posterior (mean, median, MAP) and the loss each one minimises;
- why a regulariser is a prior: ridge is Gaussian, lasso is Laplace;
- predictive distributions, the evidence, and Occam's razor;
- what happens with lots of data (Bernstein–von Mises), and how empirical Bayes learns the prior.

## 1. Hook: one glowing review against two hundred

Restaurant A has one review, and it's positive. Restaurant B has 200 reviews, and 180 are positive.
Which would you pick?

Maximum likelihood says A: its estimated rate of happy customers is $1/1 = 100\%$, against B's 90%.
Almost nobody believes that. One review is weak evidence, and you know something before reading any
reviews: on this platform about 80% of reviews are positive.

Encode that as a prior on each restaurant's true rate $\theta$: a Beta(8, 2), which has mean 0.8 and
is worth about 10 reviews. After the data the posteriors are Beta(9, 2) for A and Beta(188, 22) for B:

| | MLE | posterior mean | MAP | 90% credible interval |
|---|---|---|---|---|
| A (1 of 1) | 1.000 | 0.818 | 0.889 | (0.606, 0.963) |
| B (180 of 200) | 0.900 | 0.895 | 0.899 | (0.859, 0.928) |

A's interval is wide because one review says little. B's is narrow, and its estimate hardly moved
from the MLE, because 200 reviews swamp a prior worth 10. The posterior probability that B is
better is $P(\theta_B > \theta_A \mid \text{data}) = 0.717$. This is how the prior earns its place:
it matters when data are scarce and fades when they are plentiful.

## 2. Intuition: belief as a distribution, updated by reweighting

Think of the prior as a population of hypotheses, each with a weight. Data arrive. Each hypothesis
is reweighted by how well it predicted the data (its likelihood), and the weights are renormalised.
That's all Bayes' rule does.

Three consequences follow from that picture:
- **Base rates.** If a hypothesis starts with tiny weight, it needs a big likelihood ratio to end up
  on top. A rare disease stays fairly unlikely after one positive test.
- **Order doesn't matter.** Reweighting by test 1 and then test 2 is the same as reweighting by
  both at once. Yesterday's posterior is today's prior.
- **Data swamp the prior.** Each observation multiplies the weights again. After $n$ observations,
  wrong hypotheses have been penalised $n$ times, so whatever prior weight they had stops mattering,
  unless it was exactly zero.

## 3. Definition: prior, likelihood, posterior, evidence

A **Bayesian model** has two parts: a prior density $p(\theta)$ on the parameter and a
likelihood $p(D \mid \theta)$ for the data given the parameter, as in
<Ref to="math/statistics/likelihood">likelihood</Ref>. Together they define a joint distribution
of $(\theta, D)$. Conditioning on the observed $D$ gives the **posterior**

$$p(\theta \mid D) = \frac{p(D \mid \theta)\,p(\theta)}{p(D)}, \qquad p(D) = \int p(D \mid \theta)\,p(\theta)\,d\theta .$$

- The **evidence** or **marginal likelihood** $p(D)$ is the probability the model as a whole gave
  to the data, averaged over the prior. It doesn't depend on $\theta$, so for inference about
  $\theta$ we often write $p(\theta \mid D) \propto p(D \mid \theta)p(\theta)$.
- For two hypotheses, divide the two versions of Bayes' rule. The evidence cancels, and you get the
  **odds form**:
  $$\underbrace{\frac{P(H_1 \mid D)}{P(H_0 \mid D)}}_{\text{posterior odds}} = \underbrace{\frac{P(D \mid H_1)}{P(D \mid H_0)}}_{\text{likelihood ratio (Bayes factor)}} \times \underbrace{\frac{P(H_1)}{P(H_0)}}_{\text{prior odds}} .$$
- A **point estimate** summarises the posterior: the **posterior mean** $\mathbb E[\theta \mid D]$,
  the **posterior median**, or the **MAP** (maximum a posteriori) estimate
  $\hat\theta_{\mathrm{MAP}} = \arg\max_\theta p(\theta \mid D) = \arg\min_\theta[-\log p(D\mid\theta) - \log p(\theta)]$.
- A **$1-\alpha$ credible interval** is an interval with posterior probability $1-\alpha$. The
  equal-tailed one cuts $\alpha/2$ from each side of the posterior.
- The **posterior predictive** distribution of a new observation is
  $p(\tilde x \mid D) = \int p(\tilde x \mid \theta)\,p(\theta \mid D)\,d\theta$.
- A prior family is **conjugate** to a likelihood if the posterior is in the same family. Then the
  update changes only the family's parameters.

The standard conjugate pairs, each derived in section 7:

| Likelihood | Prior | Posterior after data |
|---|---|---|
| Bernoulli, $h$ successes in $n$ | Beta$(a, b)$ | Beta$(a + h,\ b + n - h)$ |
| Categorical, counts $n_1, \dots, n_K$ | Dirichlet$(\alpha_1, \dots, \alpha_K)$ | Dirichlet$(\alpha_k + n_k)$ |
| Poisson, counts $x_1, \dots, x_n$ | Gamma$(a, \text{rate } b)$ | Gamma$(a + \sum x_i,\ b + n)$ |
| Normal, known $\sigma^2$ | $N(\mu_0, \tau^2)$ | $N(\mu_n, \tau_n^2)$, precisions add: $\tau_n^{-2} = \tau^{-2} + n\sigma^{-2}$ |

## 4. Worked examples

### (a) Two tests in odds form

Prevalence 1%, sensitivity 0.9, specificity 0.95. The prior odds of being sick are
$0.01/0.99 = 0.0101$. A positive test has likelihood ratio $0.9/0.05 = 18$, so the posterior odds are
$0.182$ and $P(\text{sick} \mid +) = 0.182/1.182 = 0.154$.

A second, independent positive multiplies the odds by 18 again, to $3.27$, which is a probability of
$0.766$. In odds form, independent evidence multiplies, and log-odds add. Each positive test is
worth $\log 18 = 2.9$ nats of evidence.

### (b) A normal mean, shrunk towards the prior

You measure a quantity four times with noise $\sigma^2 = 4$ and get mean $\bar x = 2$. The prior is
$N(0, 1)$. The precision (inverse variance) of the prior is 1, and the data contribute
$n/\sigma^2 = 1$. The posterior precision is their sum, 2, so the posterior variance is 0.5. The
posterior mean is the precision-weighted average:

$$\mu_n = \frac{1\cdot 0 + 1 \cdot 2}{2} = 1 .$$

The estimate is shrunk halfway from the data towards the prior mean, because here the prior and the
data are equally informative. Collect 40 measurements instead of 4, and the data's precision rises
to 10. The weight on the prior falls to $1/11$.

### (c) Poisson counts and a predictive distribution

Daily counts 3, 5, 2, 4, 6 with a Gamma(2, rate 1) prior on the Poisson rate $\lambda$. The
posterior is Gamma$(2 + 20, 1 + 5)$ = Gamma(22, 6). Its mean is $22/6 = 3.667$, its mode (the MAP)
is $21/6 = 3.5$, and the MLE is 4. The prior, with mean 2, pulls the estimate down.

What about tomorrow's count? Integrating the Poisson against the Gamma posterior gives a **negative
binomial**: $P(\tilde x = 0 \mid D) = (6/7)^{22} = 0.0337$. Its mean is 3.667, but its variance is
4.278, larger than the variance 3.667 of a Poisson with the same mean. The extra spread is the
uncertainty about $\lambda$, which the plug-in "Poisson(3.667)" forecast ignores.

### (d) Comparing models with the evidence

Is a coin fair? Compare $M_0$, where $p = 1/2$ exactly, with $M_1$, where $p$ is uniform on $[0, 1]$.
For $h$ heads in $n$ flips (in a particular order), $p(D \mid M_0) = 2^{-n}$ and
$p(D \mid M_1) = \int_0^1 p^h(1-p)^{n-h}dp = \frac{h!(n-h)!}{(n+1)!}$.

| Data | Bayes factor $M_0 : M_1$ | two-sided p-value for $p = 1/2$ |
|---|---|---|
| 7 heads in 10 | 1.29 | 0.344 |
| 55 in 100 | 4.90 | 0.368 |
| 60 in 100 | 1.10 | 0.057 |
| 70 in 100 | 0.002 | 0.0001 |

With 55 of 100, the evidence favours the fair coin by almost 5 to 1. $M_1$ spread its probability
over every bias, so it wasted most of it on biases far from 0.55. That built-in penalty for
flexibility is **Bayesian Occam's razor**. Note also that a p-value near 0.05 (60 of 100) is roughly
even evidence here, not strong evidence against the null.

## 5. Faded example

A Beta(2, 2) prior and 7 heads in 10 flips. Find the posterior, its mean and MAP, and the predictive
probability that the next flip is heads.

1. The posterior is Beta$(2 + 7, 2 + 3)$ = Beta(9, 5).
2. The posterior mean of Beta$(\alpha, \beta)$ is $\frac{\alpha}{\alpha + \beta}$, here $9/14 = 0.643$.
3. The mode of Beta$(\alpha, \beta)$ for $\alpha, \beta > 1$ is $\frac{\alpha - 1}{\alpha + \beta - 2}$, here $\_\_\_$.
4. Your turn: $P(\text{next is heads} \mid D) = \int\theta\,p(\theta \mid D)\,d\theta = \_\_\_$. Why is it the same number as one of the above?

<details><summary>Answers</summary>

3: $8/12 = 0.667$.
4: $0.643$. The predictive probability of heads is $\mathbb E[\theta \mid D]$, the posterior mean, because $P(\text{heads} \mid \theta) = \theta$.

</details>

## 6. Quick checks

1. Why does the evidence $p(D)$ not affect the MAP estimate?
2. A test has likelihood ratio 18. Starting from prior odds 1:99, what are the posterior odds?
3. Under a Beta(1, 1) prior, what are the MAP and posterior mean after $h$ heads in $n$ flips?
4. Which Bayes estimator minimises posterior expected absolute loss?
5. A Gaussian prior $N(0, \tau^2)$ on regression weights with noise variance $\sigma^2$ gives which ridge $\lambda$?
6. Why is the posterior predictive of a Poisson model over-dispersed?

<details><summary>Answers</summary>

1. It doesn't depend on $\theta$, so it is a constant factor in the posterior.
2. $18:99$, a probability of $18/117 = 0.154$.
3. MAP $= h/n$ (the MLE), and posterior mean $= (h+1)/(n+2)$ (Laplace's rule of succession).
4. The posterior median.
5. $\lambda = \sigma^2/\tau^2$, for the loss $\lVert\mathbf y - X\mathbf w\rVert^2 + \lambda\lVert\mathbf w\rVert^2$.
6. By the law of total variance, $\operatorname{Var}\tilde x = \mathbb E[\lambda \mid D] + \operatorname{Var}(\lambda \mid D)$: the Poisson noise plus the uncertainty about $\lambda$.

</details>

## 7. Theory

### Bayes estimators

A **loss** $L(\theta, a)$ measures the cost of reporting $a$ when the truth is $\theta$. The
**Bayes estimator** minimises the posterior expected loss $\rho(a) = \mathbb E[L(\theta, a) \mid D]$.

**Squared loss gives the posterior mean.** Let $m = \mathbb E[\theta \mid D]$. Expanding the square,
$$\mathbb E[(\theta - a)^2 \mid D] = \mathbb E[(\theta - m)^2 \mid D] + (m - a)^2 ,$$
because the cross term $2(m - a)\mathbb E[\theta - m \mid D]$ vanishes. This is minimised at $a = m$,
and the minimum is the posterior variance.

**Absolute loss gives the posterior median.** For a continuous posterior with cdf $F$,
$$\rho(a) = \int_{-\infty}^a (a - \theta)\,dF(\theta) + \int_a^\infty(\theta - a)\,dF(\theta), \qquad \rho'(a) = F(a) - (1 - F(a)) = 2F(a) - 1 .$$
So $\rho$ is convex and is minimised where $F(a) = 1/2$.

**0–1 loss gives the MAP, in the limit.** Take $L = \mathbb 1\{|\theta - a| > \epsilon\}$. Then
$\rho(a) = 1 - P(|\theta - a| \le \epsilon \mid D)$, which is minimised by the centre of the
$\epsilon$-window with the most posterior mass. As $\epsilon \to 0$ that centre tends to the mode,
for a continuous unimodal posterior.

For the posterior Beta(3, 9) these are 0.250 (mean), 0.236 (median) and 0.200 (mode). They differ
because the posterior is skewed. Which one to report is a choice of loss, not a property of the data.

### Conjugacy for exponential families

Write an exponential-family likelihood as $f_\theta(x) = h(x)\exp(\theta^\top T(x) - A(\theta))$
(see <a href="/math/statistics/exponential-families/">exponential families</a>). Take the prior
$$p(\theta) \propto \exp\big(\theta^\top\chi - \nu A(\theta)\big).$$
Multiplying by the likelihood of $x_1, \dots, x_n$ gives
$$p(\theta \mid D) \propto \exp\Big(\theta^\top\big(\chi + \textstyle\sum_i T(x_i)\big) - (\nu + n)A(\theta)\Big),$$
which has the same form with $\chi \to \chi + \sum_i T(x_i)$ and $\nu \to \nu + n$. So every
exponential family has a conjugate prior, and the prior behaves like $\nu$ pseudo-observations whose
sufficient statistics total $\chi$. The Beta, Dirichlet and Gamma rows of the table are special
cases. In the Bernoulli case, with $\theta$ the log-odds, mapping back to $p$ gives the
Beta$(\chi, \nu - \chi)$ density.

### The normal–normal update

Data $x_i \sim N(\mu, \sigma^2)$ with $\sigma^2$ known, and prior $\mu \sim N(\mu_0, \tau^2)$. The
log-posterior is, up to a constant,
$$-\frac{(\mu - \mu_0)^2}{2\tau^2} - \sum_i\frac{(x_i - \mu)^2}{2\sigma^2} = -\frac12\Big(\frac{1}{\tau^2} + \frac{n}{\sigma^2}\Big)\mu^2 + \Big(\frac{\mu_0}{\tau^2} + \frac{n\bar x}{\sigma^2}\Big)\mu + \text{const}.$$
A quadratic in $\mu$ with leading coefficient $-\frac12\kappa$ is the log of a Gaussian with
precision $\kappa$. Completing the square (as in <Ref to="math/probability/the-gaussian">the Gaussian</Ref>):
$$\mu \mid D \sim N(\mu_n, \tau_n^2), \qquad \frac{1}{\tau_n^2} = \frac{1}{\tau^2} + \frac{n}{\sigma^2}, \qquad \mu_n = \tau_n^2\Big(\frac{\mu_0}{\tau^2} + \frac{n\bar x}{\sigma^2}\Big).$$
Precisions add, and the mean is the precision-weighted average of the prior mean and $\bar x$. The
same algebra with matrices gives Bayesian linear regression, $\mathbf w \mid D \sim N(\mathbf m, S)$
with $S^{-1} = \tau^{-2}I + \sigma^{-2}X^\top X$ and $\mathbf m = \sigma^{-2}SX^\top\mathbf y$. Its mean
is the ridge solution with $\lambda = \sigma^2/\tau^2$. Here MAP and the posterior mean coincide,
because a Gaussian's mode is its mean.

### A regulariser is a prior

For any prior, $-\log p(\mathbf w \mid D) = -\log p(D \mid \mathbf w) - \log p(\mathbf w) + \text{const}$.
With Gaussian noise the first term is $\frac{1}{2\sigma^2}\lVert\mathbf y - X\mathbf w\rVert^2$.
- A Gaussian prior $N(0, \tau^2 I)$ adds $\frac{1}{2\tau^2}\lVert\mathbf w\rVert^2$. Multiplying by
  $2\sigma^2$ gives ridge, $\lVert\mathbf y - X\mathbf w\rVert^2 + \frac{\sigma^2}{\tau^2}\lVert\mathbf w\rVert^2$.
  In gradient descent, the penalty's gradient shrinks each weight by a fixed fraction per step, which
  is why it is called weight decay.
- A Laplace prior $\propto e^{-|w_j|/b}$ adds $\frac1b\lVert\mathbf w\rVert_1$, giving the lasso with
  $\lambda = 2\sigma^2/b$ in the same scaling. The Laplace density has a kink at 0, so the
  penalised objective has a kink there too. For a single weight the minimiser is soft
  thresholding, $\hat w = \operatorname{sign}(z)\max(|z| - \lambda/2, 0)$ after scaling, and it is
  exactly 0 whenever the data's pull $|z|$ is below the threshold.

In the simulation, five weights with truth $(2, 0, 0, -1, 0)$ are fitted from 50 noisy points. Ridge
gives $(1.54, 0.09, -0.09, -0.98, 0.06)$: everything shrinks, nothing is 0. The lasso gives
$(1.51, 0, 0, -0.83, 0)$: the three null weights are exactly 0. The lasso is the MAP under a Laplace
prior, but it is **not** the posterior mean, which is never exactly 0. Sparsity is a property of the
point estimate, not of the belief.

### MAP depends on the parametrisation

If $\phi = g(\theta)$ for a smooth bijection $g$, densities transform with a Jacobian:
$$p_\phi(\phi) = p_\theta\big(g^{-1}(\phi)\big)\,\Big|\frac{d g^{-1}}{d\phi}\Big| .$$
The Jacobian factor moves the maximum unless it is constant, so in general
$\hat\phi_{\mathrm{MAP}} \ne g(\hat\theta_{\mathrm{MAP}})$.

Take the posterior Beta(3, 2) on $\theta$, with MAP $2/3$. In the log-odds
$\phi = \log\frac{\theta}{1-\theta}$, we have $d\theta/d\phi = \theta(1-\theta)$, so
$p_\phi \propto \theta^3(1-\theta)^2$, whose peak is at $\theta = 3/5$. The same belief gives MAP 0.667
in one coordinate system and 0.600 in another.

The likelihood has no Jacobian, because it is a function of $\theta$, not a density over $\theta$.
That's why the MLE is invariant, as shown in <Ref to="math/statistics/likelihood">likelihood</Ref>.
The posterior median is also invariant under increasing $g$, because quantiles map to quantiles.

### The evidence and Occam's razor

By the chain rule of probability, the evidence factorises into one-step-ahead predictions:
$$\log p(D \mid M) = \sum_{i=1}^n \log p(x_i \mid x_{1:i-1}, M) .$$
So the log-evidence is the total log-loss of a model that predicts each point from the ones before
it. A flexible model has to spread its prior over many datasets, so it can't predict any of them
sharply until the data pin it down. A model that is too simple predicts confidently and wrongly. The
evidence is largest for the model in between.

### The Laplace approximation

Write $\Psi(\theta) = \log p(D \mid \theta) + \log p(\theta)$, maximised at $\hat\theta = \hat\theta_{\mathrm{MAP}}$,
with $H = -\nabla^2\Psi(\hat\theta)$. A second-order Taylor expansion gives
$\Psi(\theta) \approx \Psi(\hat\theta) - \frac12(\theta - \hat\theta)^\top H(\theta - \hat\theta)$. So
$$p(\theta \mid D) \approx N(\hat\theta, H^{-1}), \qquad \log p(D) \approx \Psi(\hat\theta) + \frac d2\log 2\pi - \frac12\log\det H .$$
For 7 heads in 10 flips with a uniform prior, the exact evidence is $B(8, 4) = 7.576\times10^{-4}$ and
the Laplace approximation gives $8.077\times10^{-4}$, 6.6% too high, because the true posterior is
skewed.

For i.i.d. data $H \approx nI(\hat\theta)$, so $\log\det H = d\log n + O(1)$. Dropping the $O(1)$ terms
gives the **Bayesian information criterion**:
$$\log p(D) \approx \ell(\hat\theta) - \frac d2\log n .$$
Each parameter costs $\frac12\log n$ nats of evidence.

### Posterior consistency on a finite set

Let $\Theta$ be finite, the model identifiable, the data i.i.d. from $f_{\theta^\ast}$, and
$p(\theta^\ast) > 0$. For $\theta \ne \theta^\ast$,
$$\frac1n\log\frac{p(\theta \mid D)}{p(\theta^\ast \mid D)} = \frac1n\log\frac{p(\theta)}{p(\theta^\ast)} + \frac1n\sum_i\log\frac{f_\theta(x_i)}{f_{\theta^\ast}(x_i)} \to -\mathrm{KL}(f_{\theta^\ast}\Vert f_\theta) < 0$$
almost surely, by the strong law and Gibbs' inequality. So each wrong $\theta$'s posterior weight
falls exponentially fast relative to $\theta^\ast$, and $p(\theta^\ast \mid D) \to 1$. The prior's
only role is the first term, which is $O(1/n)$. But a prior of exactly 0 on $\theta^\ast$ can never
be overturned. That's Cromwell's rule: never give probability 0 to anything you could be convinced
of.

### Bernstein–von Mises

**Theorem (informal).** In a regular parametric model with a prior that is continuous and positive
at $\theta^\ast$,
$$\big\lVert p(\theta \mid X_{1:n}) - N\big(\hat\theta_n, (nI(\theta^\ast))^{-1}\big)\big\rVert_{\mathrm{TV}} \to 0$$
in probability. Here $\hat\theta_n$ is the MLE and "regular" means the same conditions as for the
MLE's asymptotic normality.

The consequence: in large samples the posterior is the MLE's sampling distribution, centred on the
data. Credible intervals become confidence intervals, and the prior stops mattering. For a coin with
true bias 0.3 and a Beta(2, 2) prior:

| $n$ | posterior mean | posterior sd | MLE | MLE standard error |
|---|---|---|---|---|
| 10 | 0.357 | 0.124 | 0.300 | 0.145 |
| 100 | 0.308 | 0.045 | 0.300 | 0.046 |
| 1000 | 0.301 | 0.0145 | 0.300 | 0.0145 |

The theorem fails exactly where the MLE theory fails: when the number of parameters grows with $n$,
when the parameter sits on a boundary, and in non-regular models. Deep networks are in the first
case, which is one reason why priors and regularisers still matter at scale.

### Empirical Bayes and the James–Stein estimator

Suppose you have $k$ related problems: $\theta_i \sim N(0, A)$ and one noisy observation each,
$y_i \mid \theta_i \sim N(\theta_i, 1)$. If $A$ were known, the posterior mean would be
$(1 - B)y_i$ with $B = 1/(1 + A)$, by the normal–normal update.

$A$ is unknown, but the data estimate it. Marginally $y_i \sim N(0, 1 + A)$, so
$\sum_i y_i^2/(1+A) \sim \chi^2_k$, and $\mathbb E\big[(k - 2)/\sum_iy_i^2\big] = B$. Plugging in gives
the **James–Stein estimator**
$$\hat\theta_i^{\mathrm{JS}} = \Big(1 - \frac{k - 2}{\sum_j y_j^2}\Big)y_i .$$
Stein's lemma shows that for every fixed $\boldsymbol\theta$ and $k \ge 3$,
$$\mathbb E\lVert\hat{\boldsymbol\theta}^{\mathrm{JS}} - \boldsymbol\theta\rVert^2 = k - (k - 2)^2\,\mathbb E\Big[\frac{1}{\lVert\mathbf y\rVert^2}\Big] < k = \mathbb E\lVert\mathbf y - \boldsymbol\theta\rVert^2 .$$
So the MLE $\mathbf y$ is inadmissible in three or more dimensions. In the simulation with $k = 50$
and $A = 1$, the MLE's mean squared error per coordinate is 1.008 and James–Stein's is 0.521, close
to the Bayes optimum 0.5 that knows $A$.

This is **empirical Bayes**: use the population of problems to learn the prior, then shrink each
estimate towards it. It explains why pooling helps and why shrinkage towards a group mean is so
often right.

### Going deeper

- **Why probabilities at all?** Cox's theorem says that any system of plausibility that is
  consistent and agrees with logic in the limit must obey the rules of probability. De Finetti's
  Dutch-book argument says that a bettor whose beliefs break those rules can be made to lose for
  sure. De Finetti's representation theorem says that exchangeable data behave as if i.i.d. given a
  parameter with some prior, which is a justification for the Bayesian model itself.
- **Objective priors.** The Jeffreys prior $p(\theta) \propto \sqrt{\det I(\theta)}$ is invariant
  under reparametrisation. For a coin it is Beta(1/2, 1/2). Improper priors such as "flat on
  $\mathbb R$" can still give proper posteriors, but their evidence is undefined.
- **Lindley's paradox.** Hold the z-statistic at 2 (so $p \approx 0.046$) and let $n$ grow. The Bayes
  factor for the fair coin against a uniform alternative grows like $\sqrt n$: it is 1.1 at
  $n = 100$, 11 at $n = 10^4$ and 108 at $n = 10^6$. A "significant" result can be strong evidence
  for the null. Exercise B.12 works it out.
- **When the integral is hard.** Most posteriors have no closed form. Sample from them with
  <a href="/math/statistics/mcmc/">MCMC</a>, or fit an approximation by maximising the ELBO
  (variational inference). Hierarchical models, where the prior's parameters get a prior of
  their own, are the full Bayesian version of empirical Bayes.
- **Tweedie's formula.** For $y = \theta + \varepsilon$ with Gaussian noise, the posterior mean is
  $\mathbb E[\theta \mid y] = y + \sigma^2\nabla\log p(y)$, using only the marginal density of $y$.
  This is the denoising identity behind diffusion models, covered in
  <a href="/math/probability/the-gaussian/">the Gaussian</a>.

## 8. Pitfalls

- **Base-rate neglect.** $P(D \mid H)$ is not $P(H \mid D)$. A 90%-sensitive test for a 1% condition
  gives 15%, not 90%.
- **Zero prior probability.** Nothing in the data can rescue a hypothesis the prior excluded. Use
  priors with full support over anything plausible.
- **Reporting MAP as "the Bayesian answer".** MAP is one point, chosen by 0–1 loss, and depends on
  the parametrisation. It throws away the width, which is often the point of being Bayesian.
- **Confusing credible and confidence intervals.** A 95% credible interval contains $\theta$ with
  posterior probability 0.95 given this data. A 95% confidence interval comes from a procedure that
  covers $\theta$ in 95% of repetitions. They agree in large regular samples, by Bernstein–von Mises.
- **Bayes factors with vague priors.** The evidence depends on the whole prior, not just its
  shape near the data. Widen a vague prior tenfold and the evidence for the complex model drops by
  about tenfold per parameter. Posteriors are robust to such changes. Bayes factors are not.
- **Double-dipping.** Choosing the prior after looking at the data, then treating the posterior as
  if it were honest. Empirical Bayes does this in a controlled way, with many problems and a
  principled estimate.

## 9. Simulation

[`sims/bayes_and_map.py`](sims/bayes_and_map.py) recomputes every number above:
- the restaurant posteriors and $P(\theta_B > \theta_A)$;
- the medical test in odds form;
- the three Bayes estimators of Beta(3, 9), checked by minimising expected loss numerically;
- MAP in two parametrisations;
- the normal–normal and Gamma–Poisson updates and the negative-binomial predictive;
- the Bayes-factor table and Lindley's paradox;
- Bernstein–von Mises for the coin;
- the Laplace approximation to the evidence;
- ridge against lasso;
- James–Stein by simulation;
- Thompson sampling against a greedy bandit (exercise B.15).

## 12. Connections

- ← The likelihood and its curvature come from <Ref to="math/statistics/likelihood">likelihood</Ref>.
  Completing the square uses <Ref to="math/probability/the-gaussian">the Gaussian</Ref>. Bayes'
  rule for events is in <a href="/math/probability/conditional-probability/">conditional probability</a>.
- → <Ref to="ml/classical/regularisation">Regularisation</Ref>: ridge, lasso and weight decay are
  MAP estimates.
- → <Ref to="ml/classical/evaluating-classifiers">Evaluating classifiers</Ref>: precision with a rare
  positive class is the base-rate calculation.
- → <Ref to="rl/foundations/bandits">Bandits</Ref>: Thompson sampling keeps a Beta posterior for each
  arm, samples from it and pulls the arm whose sample is best.
- → <Ref to="ml/classical/gaussian-processes">Gaussian processes</Ref> put a Gaussian prior on
  functions, and the normal–normal update gives their posterior.
- → Conjugate priors for every exponential family are in
  <a href="/math/statistics/exponential-families/">exponential families</a>, and sampling from
  posteriors without conjugacy is <a href="/math/statistics/mcmc/">MCMC</a>.

## Further reading

- Gelman et al., *Bayesian Data Analysis*, ch. 1–4: conjugate models, predictive checks and
  large-sample theory. Free online.
- Bishop, *Pattern Recognition and Machine Learning*, §2.1–2.3 and §3.3–3.4: conjugate priors,
  Bayesian linear regression and the evidence, in ML notation.
- MacKay, *Information Theory, Inference, and Learning Algorithms*, ch. 28: Occam's razor from the
  evidence, with pictures. Free online.
- Efron and Hastie, *Computer Age Statistical Inference*, ch. 6–7: empirical Bayes and James–Stein.
- Efron and Morris, "Stein's paradox in statistics", *Scientific American* (1977): the baseball
  example that made shrinkage famous.

# Conjugate priors and posterior summaries

<Ref to="math/statistics/bayes-and-map">Bayes' rule for parameters</Ref> says the posterior is the
prior times the likelihood, renormalised. Usually the renormalising integral has no closed form and you
need sampling. For a handful of models it does, because the prior is chosen to have the same shape as
the likelihood. Then updating is arithmetic: add the data's counts to the prior's. These **conjugate**
models are worth knowing well. They are the building blocks of larger Bayesian models, they make the
role of the prior visible as "pseudo-data", and they give closed-form answers to the questions a
posterior is for: where is the parameter, how sure are we, and what will happen next.

## 1. Hook: 3 out of 3, or 95 out of 100?

Two sellers. A has 3 reviews, all positive; B has 100, of which 95 are positive. Ranking by the
fraction of positive reviews puts A first, 100% against 95%. Almost nobody believes that.

Treat each seller's true positive rate $p$ as unknown with a uniform prior, Beta(1, 1). After the
data, the posteriors are Beta(4, 1) for A and Beta(96, 6) for B:

| | posterior mean | 95% credible interval | $P(p > 0.9)$ |
|---|---|---|---|
| A (3/3) | 0.800 | (0.398, 0.994) | 0.344 |
| B (95/100) | 0.941 | (0.888, 0.978) | 0.946 |

And $P(p_A > p_B \mid \text{data}) = 0.21$. The arithmetic behind each line is a single addition, and
the answer matches intuition: three reviews say little. This chapter is about when that arithmetic is
available, what the prior's numbers mean, and how to summarise and use a posterior.

## 2. Intuition: the prior is pretend data

Suppose the prior for a coin's $p$ is $\mathrm{Beta}(a, b) \propto p^{a-1}(1-p)^{b-1}$, and you see
$k$ heads in $n$ flips, with likelihood $p^k(1-p)^{n-k}$. Multiply:

$$p^{a-1}(1-p)^{b-1}\cdot p^k(1-p)^{n-k} = p^{a+k-1}(1-p)^{b+n-k-1}.$$

That is $\mathrm{Beta}(a + k, b + n - k)$ without doing a single integral. The prior behaves exactly as
if you had already seen $a - 1$ heads and $b - 1$ tails (or, in the parameterisation used for the
mean, $a$ and $b$ "pseudo-counts"). The posterior mean

$$\frac{a + k}{a + b + n} = \underbrace{\frac{a + b}{a + b + n}}_{\text{prior weight}}\cdot\frac{a}{a + b} + \underbrace{\frac{n}{a + b + n}}_{\text{data weight}}\cdot\frac kn$$

is a weighted average of the prior mean and the observed fraction, with weights proportional to the
prior's pseudo-sample size $a + b$ and the real sample size $n$. As $n$ grows the data win; with few
data the prior does. That is shrinkage, and it is why seller A's 100% becomes 80%.

The same pattern holds for every conjugate pair: the prior is a likelihood from imaginary earlier data,
and the posterior pools imaginary and real data.

## 3. Definitions

- A family $\mathcal P$ of priors is **conjugate** to a likelihood $f_\theta(x)$ if, for every prior in
  $\mathcal P$ and every dataset, the posterior is also in $\mathcal P$.
- The **Beta**$(a, b)$ density on $[0, 1]$ is $p^{a-1}(1-p)^{b-1}/B(a, b)$, mean $a/(a+b)$, variance
  $\frac{ab}{(a+b)^2(a+b+1)}$.
- The **Gamma**$(\alpha, \beta)$ density (shape $\alpha$, rate $\beta$) on $(0, \infty)$ is
  $\frac{\beta^\alpha}{\Gamma(\alpha)}\lambda^{\alpha-1}e^{-\beta\lambda}$, mean $\alpha/\beta$, variance
  $\alpha/\beta^2$.
- A $100(1-\alpha)\%$ **credible interval** is any $C$ with $P(\theta \in C \mid x) = 1 - \alpha$. The
  **equal-tailed** interval runs between the $\alpha/2$ and $1 - \alpha/2$ posterior quantiles; the
  **highest posterior density (HPD)** interval is $\{\theta : p(\theta \mid x) \ge c\}$, the shortest
  such set.
- The **posterior predictive** distribution is $p(\tilde x \mid x) = \int f_\theta(\tilde x)\,p(\theta \mid x)\,d\theta$.

The three workhorse pairs:

| data | prior | posterior | predictive for one new $\tilde x$ |
|---|---|---|---|
| $k$ successes in $n$ | Beta$(a, b)$ | Beta$(a + k, b + n - k)$ | Bernoulli$\big(\frac{a+k}{a+b+n}\big)$; $m$ new trials: beta-binomial |
| $x_1..x_n \sim N(\mu, \sigma^2)$, $\sigma$ known | $N(\mu_0, \tau_0^2)$ | $N(\mu_n, \tau_n^2)$, $\frac{1}{\tau_n^2} = \frac{1}{\tau_0^2} + \frac{n}{\sigma^2}$, $\mu_n = \tau_n^2\big(\frac{\mu_0}{\tau_0^2} + \frac{n\bar x}{\sigma^2}\big)$ | $N(\mu_n, \tau_n^2 + \sigma^2)$ |
| $x_1..x_n \sim$ Poisson$(\lambda)$ | Gamma$(\alpha, \beta)$ | Gamma$(\alpha + \sum x_i, \beta + n)$ | negative binomial, mean $\frac{\alpha'}{\beta'}$, variance $\frac{\alpha'}{\beta'}\big(1 + \frac{1}{\beta'}\big)$ |

## 4. Worked examples

### (a) A success rate with an informative prior

Earlier studies suggest a treatment works for about 30% of patients, with the weight of about 20
patients: prior Beta(6, 14). A new study has 9 successes in 20. The posterior is
$\mathrm{Beta}(15, 25)$, mean $0.375 = \frac{20}{40}(0.30) + \frac{20}{40}(0.45)$: prior and data
weigh equally because they're worth the same number of patients. The 95% equal-tailed interval is
$(0.234, 0.528)$ and the HPD interval $(0.230, 0.524)$, nearly the same because the posterior is
nearly symmetric. $P(p > 0.3 \mid \text{data}) = 0.84$.

### (b) A measurement with a normal prior

An instrument has noise $\sigma = 8$. Before measuring, you believe the quantity is around 50, give or
take 10: prior $N(50, 10^2)$. Four measurements average 62. Precisions add:

$$\frac{1}{\tau_4^2} = \frac{1}{100} + \frac{4}{64} = 0.0725,\qquad \tau_4 = 3.71,\qquad \mu_4 = \frac{0.01 \times 50 + 0.0625 \times 62}{0.0725} = 60.3.$$

The data get weight $0.0625/0.0725 = 86\%$. The 95% credible interval is $(53.1, 67.6)$. A fifth
measurement is predicted as $N(60.3,\ 3.71^2 + 8^2)$, standard deviation 8.82: wider than the
instrument's 8, because the true value is also uncertain. $P(\text{next} > 70) = 0.137$.

### (c) Accident counts

A junction averages about 2 accidents a month in similar places: prior Gamma(4, 2), mean 2, worth "2
months of data with 4 accidents". Six months bring 21 accidents (MLE 3.5 a month). The posterior is
Gamma(25, 8): mean $3.125 = 0.75 \times 3.5 + 0.25 \times 2$, 95% interval $(2.02, 4.46)$.

Next month's count is negative binomial with mean 3.125 and variance $3.125 \times 1.125 = 3.52$,
overdispersed relative to a Poisson. $P(\text{6 or more}) = 0.109$, against 0.097 from the plug-in
Poisson(3.125). The tails are where ignoring parameter uncertainty misleads most.

### (d) Predicting the next 10 patients

From the posterior Beta(15, 25) of (a), the number of successes among the next 10 patients is
beta-binomial(10, 15, 25): mean 3.75, standard deviation 1.69, and $P(\ge 6) = 0.153$. The plug-in
Binomial(10, 0.375) has standard deviation 1.53 and gives $P(\ge 6) = 0.128$.

## 5. Faded example

A website's conversion rate has historically been about 5%, which you encode with the weight of 100
visitors. A redesign gets 12 conversions from 150 visitors.

1. Prior: Beta$(\dots, \dots)$.
2. Posterior: Beta$(\dots, \dots)$, mean $\dots$, against the raw rate $\dots$
3. The 95% interval is $(0.040, 0.102)$. $P(p > 0.05 \mid \text{data}) = \dots$ (use software).
4. How much weight does the prior carry in the posterior mean?

<details><summary>Answers</summary>

1. Beta(5, 95): mean 0.05, $a + b = 100$.
2. Beta(17, 233), mean $17/250 = 0.068$, raw $12/150 = 0.080$.
3. 0.878.
4. $100/250 = 40\%$: $0.4 \times 0.05 + 0.6 \times 0.08 = 0.068$.
</details>

## 6. Quick checks

1. Prior Beta(2, 2), data 7 of 10. Posterior?
2. What does a Beta(1, 1) prior mean in pseudo-counts, and what is the posterior mean after $k$ of $n$?
3. In the Normal–normal model, what adds: variances or precisions?
4. Why is the posterior predictive wider than the plug-in prediction?
5. When do equal-tailed and HPD intervals differ much?

<details><summary>Answers</summary>

1. Beta(9, 5), mean 9/14 = 0.643.
2. Uniform, one pseudo-success and one pseudo-failure in the mean's terms; $(k+1)/(n+2)$, Laplace's
   rule of succession.
3. Precisions: $1/\tau_n^2 = 1/\tau_0^2 + n/\sigma^2$.
4. It averages over the posterior uncertainty in $\theta$; the plug-in pretends $\theta = \hat\theta$
   exactly. By the law of total variance the predictive variance is
   $\mathbb E[\operatorname{Var}(\tilde x \mid \theta)] + \operatorname{Var}(\mathbb E[\tilde x \mid \theta])$.
5. When the posterior is skewed, e.g. a rate near 0 or 1 with few data.
</details>

## 7. Theory

### Why conjugacy exists: exponential families

Suppose the likelihood is an <Ref to="math/statistics/exponential-families">exponential family</Ref>,
$f_\eta(x) = h(x)\exp(\eta^\top t(x) - A(\eta))$. For $n$ observations it is
$\exp(\eta^\top\sum t(x_i) - nA(\eta))$ times a factor free of $\eta$. Take the prior

$$\pi(\eta \mid \chi, \nu) \propto \exp(\eta^\top\chi - \nu A(\eta)).$$

The posterior is $\propto \exp(\eta^\top(\chi + \sum t(x_i)) - (\nu + n)A(\eta))$, the same family with
$\chi \to \chi + \sum t(x_i)$ and $\nu \to \nu + n$. So **$\chi$ is the prior's total of the sufficient
statistic and $\nu$ its sample size**, which is the pseudo-data reading made exact. Every pair in the
table above is this construction: Bernoulli in its natural parameter $\eta = \log\frac{p}{1-p}$ gives the
Beta, Poisson in $\eta = \log\lambda$ gives the Gamma, normal with known variance gives the normal.
Only the sufficient statistic enters the update, as sufficiency promises.

**The posterior mean of the mean is linear in the data.** In the conjugate family, the posterior mean
of $\mathbb E[t(X) \mid \eta] = \nabla A(\eta)$ is

$$\mathbb E[\nabla A(\eta) \mid x] = \frac{\chi + \sum t(x_i)}{\nu + n} = \frac{\nu}{\nu + n}\cdot\frac\chi\nu + \frac{n}{\nu + n}\cdot\bar t$$

(Diaconis–Ylvisaker, 1979; the identity follows by integrating $\nabla_\eta$ of the prior density, which
vanishes at the boundary). Linear shrinkage of the sample mean towards the prior mean is exactly
conjugacy.

### The Normal–normal update

With $\sigma$ known, the log-posterior is, up to a constant,

$$-\frac{(\mu - \mu_0)^2}{2\tau_0^2} - \sum_i\frac{(x_i - \mu)^2}{2\sigma^2} = -\frac12\Big(\frac{1}{\tau_0^2} + \frac{n}{\sigma^2}\Big)\mu^2 + \Big(\frac{\mu_0}{\tau_0^2} + \frac{n\bar x}{\sigma^2}\Big)\mu + \text{const}.$$

A quadratic in $\mu$ with coefficient $-\frac12\tau_n^{-2}$ is a normal density with variance $\tau_n^2$,
and its maximiser is the mean $\mu_n$: completing the square, as for
<Ref to="math/probability/the-gaussian">the Gaussian</Ref>. With both $\mu$ and $\sigma^2$ unknown, the
conjugate prior is normal-inverse-gamma, the marginal posterior of $\mu$ is a $t$ distribution, and with
the non-informative limit it reproduces the classical $t$ interval exactly.

### Credible intervals and their frequentist behaviour

A credible interval answers "where is $\theta$, given these data?" A confidence interval answers "how
often does this procedure cover $\theta$, over repeated data?" They are different statements, but in
regular models they agree as $n$ grows: by the Bernstein–von Mises theorem the posterior is
approximately $N(\hat\theta, (nI(\hat\theta))^{-1})$, the same normal that
<Ref to="math/statistics/mle-asymptotics">MLE asymptotics</Ref> gives the estimator. At small $n$ the
prior matters and the frequentist coverage of a credible interval depends on it. For $n = 30$ and
$p = 0.1$, where the Wald interval covers 81%, the equal-tailed interval from the uniform prior covers
97.4% and the one from the Jeffreys prior Beta(½, ½) covers 93.2%. The Jeffreys interval is one of those
Brown, Cai and DasGupta recommend.

The HPD interval is the shortest set with the right posterior mass, but it isn't invariant under
reparameterisation (the HPD interval for $\log\lambda$, transformed back, isn't the HPD interval for
$\lambda$); equal-tailed intervals are, because quantiles are.

### Posterior predictive

By the law of total variance,

$$\operatorname{Var}(\tilde x \mid x) = \mathbb E[\operatorname{Var}(\tilde x \mid \theta) \mid x] + \operatorname{Var}(\mathbb E[\tilde x \mid \theta] \mid x),$$

the noise in a new observation plus the uncertainty about its mean. The plug-in keeps only the first
term. For Gamma–Poisson the second term is $\alpha'/\beta'^2$, giving the negative binomial's
overdispersion $\frac{\alpha'}{\beta'}(1 + \frac{1}{\beta'})$; as $n \to \infty$, $\beta' \to \infty$ and
the predictive tends to the Poisson. This is how a Bayesian model "knows" that a rate estimated from six
months is less certain than one estimated from sixty.

### Going deeper

- **Choosing the prior's strength.** Writing the prior as pseudo-data makes its strength auditable:
  "worth 20 patients" can be defended or criticised. Sensitivity analysis (refit under a few priors)
  is routine: for 3 positive reviews of 3, the posterior mean is 0.80 under Beta(1, 1), 0.875 under
  Jeffreys Beta(½, ½), 0.867 under an optimistic Beta(10, 2).
- **Empirical Bayes.** With many sellers, estimate $a$ and $b$ from all of them, then shrink each one
  towards the common mean: <Ref to="math/statistics/empirical-bayes">empirical Bayes</Ref>.
- **Thompson sampling.** For a multi-armed bandit, keep a Beta posterior per arm, draw one $p$ from
  each, and play the arm with the largest draw. Arms are tried in proportion to the probability that
  they're best, an elegant and near-optimal answer to exploration in
  <Ref to="rl/foundations/bandits">bandits</Ref>.
- **Mixtures of conjugate priors** are still conjugate (the posterior is a mixture with updated
  weights) and can approximate any prior, so conjugacy is less restrictive than it looks.
- **Dirichlet–multinomial** generalises Beta–binomial to $K$ categories: add counts to the Dirichlet's
  parameters. It is the conjugate model behind additive smoothing of word counts in language models.

## 8. Pitfalls

- **"Non-informative" priors aren't.** Beta(1, 1) is uniform in $p$ but not in the log-odds; with
  3 reviews, the choice between Beta(1, 1) and Beta(½, ½) moves the posterior mean from 0.80 to 0.875.
  With little data, report the prior.
- **Improper limits.** Beta(0, 0) or Gamma(0, 0) give improper priors; the posterior is proper only
  once there is at least one success and one failure (or one event). With 3 of 3, Beta(0, 0) gives an
  improper posterior.
- **Confusing credible with confidence.** A 95% credible interval is a probability statement about
  $\theta$ given the data, conditional on the prior being right; its long-run coverage can be far from
  95% if the prior is wrong.
- **Conjugacy for convenience.** A conjugate prior is chosen for algebra, not because it describes
  your beliefs. If a Beta can't express what you know (say, "p is either near 0.1 or near 0.6"), use a
  mixture or sample.
- **Plug-in predictions.** Predicting with $\hat\theta$ underestimates spread, most in the tails and with
  small samples.

## 9. Simulation

`sims/conjugate_priors.py` recomputes every number above: the two sellers' posteriors and
$P(p_A > p_B)$ (exactly and by 2 million draws), the clinical example's equal-tailed and HPD intervals,
the Normal–normal and Gamma–Poisson updates and predictives, the beta-binomial prediction, the faded
example, the coverage of the uniform and Jeffreys intervals, and the prior-sensitivity table. The tour's
figures let you set the prior and the data and watch the posterior, the intervals and the predictive move.

## 12. Connections

- The posterior is <Ref to="math/statistics/bayes-and-map">Bayes' rule</Ref> applied in closed form; its
  mode is MAP.
- Conjugate priors exist exactly for <Ref to="math/statistics/exponential-families">exponential
  families</Ref>, and the update uses only the sufficient statistic.
- Normal–normal is completing the square for <Ref to="math/probability/the-gaussian">Gaussians</Ref>,
  and it is the one-step version of the Kalman filter.
- Credible intervals meet confidence intervals through Bernstein–von Mises and
  <Ref to="math/statistics/mle-asymptotics">MLE asymptotics</Ref>.
- Thompson sampling in <Ref to="rl/foundations/bandits">bandits</Ref> and
  <Ref to="math/statistics/empirical-bayes">empirical Bayes</Ref> both run on these updates.

## Further reading

- Gelman et al., *Bayesian Data Analysis* (3rd ed.), ch. 2–3: the standard applied introduction, free
  online.
- Murphy, *Probabilistic Machine Learning: An Introduction*, §3.4 and 4.6: the same in ML notation,
  with the Dirichlet and the multivariate normal.
- Wasserman, *All of Statistics*, ch. 11: Bayesian inference compared with frequentist, briefly and
  critically.

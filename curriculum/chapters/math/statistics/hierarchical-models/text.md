# Hierarchical Bayesian models

Eight schools ran the same coaching programme; a hundred hospitals report the same surgery's survival rate; a
thousand counties measure radon. Analysing each group alone wastes what the others say, and pooling them all pretends
the groups are identical. A hierarchical model takes the middle road. It gives each group its own parameter $\theta_j$, draws
the $\theta_j$ from a common population distribution, and learns that distribution's parameters from all the groups at once.
Each group then borrows strength from the rest, by an amount the data decide. The building blocks are the one-level
updates of <Ref to="math/statistics/conjugate-priors">conjugate priors</Ref>, and the computation, beyond the simplest
cases, is <Ref to="math/statistics/mcmc">MCMC</Ref>. Compared with empirical Bayes, which plugs in an estimate of the
population spread ([empirical Bayes](/math/statistics/empirical-bayes/)), the hierarchical model also averages over
its uncertainty, which matters most when there are few groups.

## 1. Hook: eight schools

An Educational Testing Service study estimated the effect of SAT coaching in eight high schools, each from its own
randomised experiment:

| school | A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|---|
| estimated effect $y_j$ | 28 | 8 | −3 | 7 | −1 | 1 | 18 | 12 |
| standard error $\sigma_j$ | 15 | 10 | 16 | 11 | 9 | 11 | 10 | 18 |

What is the effect in school A? Taken alone, 28 points, with a 95% interval from −1 to 57. Pool all eight and the
precision-weighted average is 7.7 ± 4.1 for every school. The pooled answer has some support: a $\chi^2$ test of equal
effects gives 4.7 on 7 degrees of freedom ($p = 0.70$), so the data can't reject that all eight are the same. But a test
that fails to reject is not evidence of equality, and schools do differ.

The hierarchical model says: school A's effect is most likely about **11**, with posterior standard deviation 8. That is
far below 28 because school A's estimate is noisy and the other seven schools suggest effects of around 8. It is above 7.7
because the data leave room for real differences between schools.

## 2. Intuition: a dial between two extremes

Model the true effects as draws from a population: $\theta_j \sim N(\mu, \tau^2)$. The population sd $\tau$ is a dial.

- $\tau = 0$: all schools have the same effect. **Complete pooling**: every estimate is $\hat\mu$.
- $\tau = \infty$: the schools have nothing in common. **No pooling**: each estimate is its own $y_j$.
- In between, each school's estimate is a weighted average of $y_j$ and $\mu$, with weight $\tau^2/(\tau^2 + \sigma_j^2)$ on its own data.
  Schools with large standard errors lean more on the population.

Empirical Bayes would estimate $\tau$ and set the dial there. For the eight schools that estimate is 0, which declares
the schools identical. The hierarchical model instead puts a prior on $\tau$ and lets the data produce a posterior for it.
That posterior is highest at 0 but has a long tail: the median is 5.2 and the 95% upper limit 17. Every school's estimate
is then an average over the dial's plausible settings.

Why is putting a common distribution on the $\theta_j$ reasonable at all? Because before seeing the data we have no reason to
think school A's effect is larger than school B's. Beliefs that are symmetric under relabelling the groups are called
exchangeable, and de Finetti's theorem says they can always be written as "independent draws from a distribution with
unknown parameters". The hierarchical model is not an extra assumption; it is what exchangeability means.

## 3. Definitions

- **Exchangeable**: $p(\theta_1, \dots, \theta_J)$ is invariant under permutations of the indices.
- **Hierarchical model**: data $y_j \mid \theta_j \sim p(y_j \mid \theta_j)$; group parameters $\theta_j \mid \phi \sim p(\theta \mid \phi)$ independently; **hyperparameters** $\phi$ with
  a **hyperprior** $p(\phi)$. The joint posterior is $p(\theta, \phi \mid y) \propto p(\phi)\prod_jp(\theta_j \mid \phi)p(y_j \mid \theta_j)$.
- **Normal hierarchical model**: $y_j \mid \theta_j \sim N(\theta_j, \sigma_j^2)$ with $\sigma_j$ known, $\theta_j \sim N(\mu, \tau^2)$, hyperprior $p(\mu, \tau)$.
- **Shrinkage factor** $B_j(\tau) = \sigma_j^2/(\sigma_j^2 + \tau^2)$, the weight on the population mean.
- **Centred parameterisation**: sample $(\mu, \tau, \theta)$. **Non-centred**: write $\theta_j = \mu + \tau\eta_j$ with $\eta_j \sim N(0, 1)$, and sample $(\mu, \tau, \eta)$.

## 4. Worked examples

### (a) Conditional on τ

Fix $\tau$. Integrating out the $\theta_j$, $y_j \mid \mu, \tau \sim N(\mu, \sigma_j^2 + \tau^2)$. With a flat prior on $\mu$, its posterior is normal with mean
$\hat\mu(\tau) = \sum_jy_j/(\sigma_j^2 + \tau^2)\big/\sum_j1/(\sigma_j^2 + \tau^2)$, and each school's posterior mean is

$$\mathbb E[\theta_j \mid \tau, y] = (1 - B_j)y_j + B_j\hat\mu(\tau).$$

For school A ($\sigma_A = 15$):

| $\tau$ | 0 | 5 | 10 | 20 | 40 |
|---|---|---|---|---|---|
| $\hat\mu(\tau)$ | 7.7 | 7.9 | 8.1 | 8.5 | 8.7 |
| $\mathbb E[\theta_A \mid \tau, y]$ | 7.7 | 9.9 | 14.2 | 21.0 | 25.6 |

The whole question is therefore what $\tau$ is.

### (b) The posterior of τ

With a uniform prior on $\tau$ and $\mu$ integrated out,

$$p(\tau \mid y) \propto p(\tau)\,V_\mu(\tau)^{1/2}\prod_j(\sigma_j^2 + \tau^2)^{-1/2}\exp\Big(-\frac{(y_j - \hat\mu(\tau))^2}{2(\sigma_j^2 + \tau^2)}\Big),$$

where $V_\mu(\tau) = 1/\sum_j(\sigma_j^2 + \tau^2)^{-1}$. Computed on a grid, its mode is at 0, its median 5.2, its mean 6.5 and its 95% point 17.0.
$P(\tau < 5 \mid y) = 0.48$. The density at 0 is only 2.5 times that at $\tau = 10$: the data are compatible with no variation and with
quite a lot.

### (c) The answer

Averaging $\mathbb E[\theta_j \mid \tau, y]$ over $p(\tau \mid y)$ gives the posterior means, with standard deviations that include the uncertainty in $\tau$:

| school | A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|---|
| observed | 28 | 8 | −3 | 7 | −1 | 1 | 18 | 12 |
| posterior mean | 11.4 | 7.9 | 6.1 | 7.6 | 5.1 | 6.1 | 10.7 | 8.5 |
| posterior sd | 8.3 | 6.3 | 7.7 | 6.5 | 6.4 | 6.7 | 6.8 | 7.9 |

Every estimate moves towards 8. The order is mostly kept (A and G, the two largest, stay on top), but the spread shrinks
from a range of 31 to one of 6. The posterior sds, 6 to 8, are smaller than every $\sigma_j$, because each school borrows
information, but larger than the 4.1 of complete pooling, because they allow for real differences.

## 5. Faded example

Fix $\tau = 10$ and $\mu = 7.7$.

1. School A's shrinkage factor: $B_A = 15^2/(15^2 + 10^2) = 225/325 = \dots$
2. Its estimate: $(1 - B_A) \times 28 + B_A \times 7.7 = \dots$
3. School E ($\sigma_E = 9$, $y_E = -1$): $B_E = 81/181 = \dots$, estimate $\dots$
4. Which school is shrunk more, and why?

<details><summary>Answers</summary>

1. 0.692.
2. $0.308 \times 28 + 0.692 \times 7.7 = 13.95$.
3. $B_E = 0.448$; estimate $0.552 \times (-1) + 0.448 \times 7.7 = 2.90$.
4. School A: its standard error is larger, so its own data deserve less weight. A noisy extreme is shrunk more than a precise
   moderate one.
</details>

## 6. Quick checks

1. What do complete pooling and no pooling correspond to in the normal hierarchical model?
2. What weight does school $j$'s own estimate get, given $\tau$?
3. Why is $p(\tau) \propto 1/\tau$ a bad hyperprior here?
4. What problem does the non-centred parameterisation solve?
5. How does a hierarchical model differ from empirical Bayes?

<details><summary>Answers</summary>

1. $\tau = 0$ and $\tau = \infty$.
2. $1 - B_j = \tau^2/(\tau^2 + \sigma_j^2)$.
3. The likelihood stays positive as $\tau \to 0$, so the posterior behaves like $1/\tau$ near 0 and is not integrable: it is improper.
4. The funnel: when $\tau$ is small the $\theta_j$ are forced close to $\mu$, and a sampler that moves $\theta$ and $\tau$ separately gets stuck.
   With $\theta_j = \mu + \tau\eta_j$ the $\eta_j$ are a priori independent of $\tau$.
5. Empirical Bayes plugs in a point estimate of the hyperparameters; the hierarchical model averages over their posterior,
   so its uncertainty statements include the uncertainty about $\tau$.
</details>

## 7. Theory

### Exchangeability and de Finetti's theorem

**Theorem** (de Finetti). If $X_1, X_2, \dots$ is an infinite exchangeable sequence of 0–1 variables, there is a distribution $G$ on $[0, 1]$
such that for every $n$,

$$P(X_1 = x_1, \dots, X_n = x_n) = \int_0^1p^{s}(1 - p)^{n - s}\,dG(p), \qquad s = \textstyle\sum_ix_i.$$

So exchangeable beliefs are mixtures of iid models, and $G$ is the prior on the unknown parameter; moreover $G$ is the law of the
limiting frequency $\lim_n\frac1n\sum X_i$. Hewitt and Savage extended the theorem to general spaces. For finite sequences it holds
only approximately: the first $k$ of $n$ exchangeable variables are within $O(k/n)$ in total variation of a mixture of iid
sequences (Diaconis and Freedman). Exchangeable does not mean
independent: under a uniform $G$, $P(X_2 = 1 \mid X_1 = 1) = 2/3$, because the first success is evidence of a high $p$.

Applied to group parameters, exchangeability of $\theta_1, \dots, \theta_J$ justifies $\theta_j \mid \phi$ iid with $\phi$ unknown. When groups are *not*
exchangeable a priori (schools differ in size, or some are urban), put the known differences into the model, $\theta_j \sim N(x_j^\top\beta, \tau^2)$,
and require exchangeability only of what is left: conditional exchangeability.

### The posterior, factored

For the normal hierarchical model the posterior factors as

$$p(\theta, \mu, \tau \mid y) = p(\tau \mid y)\,p(\mu \mid \tau, y)\prod_jp(\theta_j \mid \mu, \tau, y),$$

with $\theta_j \mid \mu, \tau, y \sim N\big((1 - B_j)y_j + B_j\mu,\ (1 - B_j)\sigma_j^2\big)$ and $\mu \mid \tau, y \sim N(\hat\mu(\tau), V_\mu(\tau))$. So one can sample exactly: draw $\tau$ from its
one-dimensional posterior on a grid, then $\mu$, then each $\theta_j$. The posterior variance of $\theta_j$ splits, by the law of total
variance, into the within-$\tau$ part $\mathbb E[(1 - B_j)\sigma_j^2 + B_j^2V_\mu]$ and the between-$\tau$ part $\operatorname{Var}(\mathbb E[\theta_j \mid \tau, y])$. The second is what empirical
Bayes leaves out.

**Shrinkage reduces error.** By the argument of James and Stein, the estimates $(1 - B_j)y_j + B_j\hat\mu$ have smaller total squared
error than the raw $y_j$ when $J \ge 4$ (one dimension is used up estimating $\mu$). For a single group this is not guaranteed:
a genuinely exceptional school is pulled the wrong way.

### Hyperpriors for scale parameters

With $J$ groups the data carry about $J - 1$ "observations" of $\tau$, and when $J$ is small or $\tau$ is small compared with the $\sigma_j$, the
hyperprior matters.

- **$p(\tau) \propto 1/\tau$** (uniform on $\log\tau$, the usual "non-informative" prior for a scale) gives an improper posterior: the
  marginal likelihood $p(y \mid \tau)$ tends to a positive constant as $\tau \to 0$ (all schools equal is a perfectly good model), so
  $p(\tau \mid y) \sim c/\tau$ near 0.
- **Inverse-gamma($\varepsilon, \varepsilon$) on $\tau^2$**, a proper approximation to it, is therefore not non-informative at all: as $\varepsilon \to 0$ the
  posterior piles up near $\tau = 0$, and results depend on $\varepsilon$ (Gelman 2006).
- **Uniform on $\tau$** gives a proper posterior when $J \ge 3$ and is a reasonable default for moderate $J$.
- **Half-Cauchy or half-normal on $\tau$**, with a scale chosen from what effects are plausible (say 25 points on the SAT), is
  weakly informative: it is flat near 0, so it doesn't force shrinkage, and its tails rule out absurd values when $J$ is
  very small.

Always check sensitivity to the hyperprior when $J$ is small. For the eight schools, a half-Cauchy(0, 25) prior instead of the
uniform moves the posterior median of $\tau$ from 5.2 to 4.8 and school A's estimate from 11.4 to 10.9.

### Computation: the funnel

In the centred parameterisation the joint posterior of $(\log\tau, \theta_j)$ is shaped like a funnel: when $\tau$ is large the $\theta_j$ spread
widely, and when $\tau$ is small they are squeezed against $\mu$. A Gibbs sampler that updates $\theta$ given $\tau$ and then $\tau$ given $\theta$
moves slowly into the neck, because once the $\theta_j$ are close together the conditional for $\tau$ concentrates on small values,
and vice versa. Hamiltonian Monte Carlo, with one step size for the whole space, takes steps too large for the neck and
reports **divergent transitions**, a warning that part of the posterior is not being explored
([MCMC](/math/statistics/mcmc/)).

The **non-centred** parameterisation $\theta_j = \mu + \tau\eta_j$, $\eta_j \sim N(0, 1)$, makes $\eta$ and $\tau$ independent a priori, so the funnel is gone
from the prior and remains only to the extent the data inform $\theta$. On the eight schools, 20,000 Gibbs iterations give an
effective sample size for $\tau$ of about 950 centred and 7,000 non-centred; both agree with the exact grid answer
($P(\tau < 1 \mid y) = 0.10$). The rule (Papaspiliopoulos, Roberts and Sköld 2007): non-centre when the data per group are weak
relative to the population spread ($\sigma_j$ large compared with $\tau$), centre when they are strong. Groups can be treated
differently within one model.

### Going deeper

- **Multilevel regression**: $y_{ij} = x_{ij}^\top\beta + \alpha_j + \varepsilon_{ij}$, $\alpha_j \sim N(0, \tau^2)$, the Bayesian version of a mixed model
  ([mixed-effects models](/math/statistics/mixed-effects-models/)); with group-level predictors, MRP (multilevel regression and
  poststratification) estimates opinion in small areas from national polls.
- **Non-normal levels**: binomial or Poisson data with a normal prior on the logit or log scale (hospital mortality, disease
  maps), fitted by MCMC since nothing is conjugate.
- **Deeper hierarchies**: students in classes in schools in districts, each level with its own variance.
- **Nonparametric population distributions**: replace $N(\mu, \tau^2)$ by a Dirichlet process mixture when the groups may form
  clusters ([Bayesian nonparametrics](/math/statistics/bayesian-nonparametrics/)).

## 8. Pitfalls

- **Treating "no significant heterogeneity" as $\tau = 0$.** With eight noisy groups the test has little power; the posterior of
  $\tau$ shows what the data actually say.
- **Using $1/\tau$ or inverse-gamma($\varepsilon, \varepsilon$) priors** on a group-level scale.
- **Ignoring divergences.** They mean the sampler missed part of the posterior, typically the small-$\tau$ region.
- **Pooling groups that are not exchangeable.** If some groups are known to differ, model the difference with predictors.
- **Reading shrunk estimates as rankings.** Shrinkage changes estimates, but ranking uncertainty remains large: in the eight
  schools the posterior probability that A has the largest effect is only 0.25 (G: 0.20).

## 9. Simulation

`sims/hierarchical_models.py` recomputes every number above: the pooled and unpooled estimates and the homogeneity test,
the grid posterior of $\tau$, the conditional and fully Bayesian school estimates, two Gibbs samplers (centred and
non-centred) with their effective sample sizes, and the exercises' values. The tour's figures show the eight estimates as
functions of $\tau$ beside the posterior of $\tau$, and run both samplers live on the funnel.

## 12. Connections

- Each level is a <Ref to="math/statistics/conjugate-priors">conjugate</Ref> normal update; plugging in a point estimate of the
  hyperparameters instead gives [empirical Bayes](/math/statistics/empirical-bayes/).
- Beyond the normal case the posterior is computed by <Ref to="math/statistics/mcmc">MCMC</Ref>, where the funnel is a standard
  test of a sampler.
- Maximising over variance components instead of integrating gives [mixed-effects models](/math/statistics/mixed-effects-models/);
  replacing the normal population by a random measure gives [Bayesian nonparametrics](/math/statistics/bayesian-nonparametrics/).

## Further reading

- Gelman et al., *Bayesian Data Analysis*, ch. 5: exchangeability, the normal hierarchical model, and the eight schools in full.
- Gelman and Hill, ch. 11–13: multilevel models in practice.
- Gelman (2006), on priors for variance parameters.
- Betancourt, "A conceptual introduction to Hamiltonian Monte Carlo", §6.2, on funnels.

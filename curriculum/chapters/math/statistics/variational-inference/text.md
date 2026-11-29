# Variational inference

Bayesian inference needs the posterior $p(z \mid x) = p(x, z)/p(x)$
(<Ref to="math/statistics/bayes-and-map">Bayes and MAP</Ref>), and the evidence $p(x) = \int p(x, z)\,dz$ is
an integral over every latent variable, usually intractable. MCMC answers by sampling: exact in the
limit, but slow and hard to scale. Variational inference answers by optimising. Pick a family of simple
distributions $q(z)$, and find the member closest to the posterior. "Closest" means smallest KL
divergence (<Ref to="math/information/entropy-and-kl">entropy and KL</Ref>), and a simple identity turns
that into maximising a quantity we *can* compute, the **evidence lower bound**. The result is fast, scales
to millions of data points with stochastic gradients, and with a neural network predicting $q$ it becomes
the variational autoencoder. The price is bias: VI approximations are systematically overconfident, and
it matters to know why.

## 1. Hook: a confident wrong answer

The posterior over two parameters is Gaussian with unit variances and correlation 0.9. Approximate it with
the standard mean-field family, independent Gaussians for each coordinate, chosen by VI.

VI's answer for each coordinate is a normal with standard deviation **0.44**. The truth is **1.0**. Its 95%
interval for $z_1$ contains only **61%** of the true posterior mass. The means are exactly right. The
uncertainty is less than half what it should be, and nothing in the optimisation warns you: the ELBO
converged happily. This chapter explains how VI works, and why this is the direction it errs in.

## 2. Intuition: inference as optimisation

Think of the posterior as a target shape. We can't write it down, but we can evaluate $p(x, z)$ (prior
times likelihood) at any $z$, which is the posterior up to the unknown constant $p(x)$. Choose a family of
shapes we *can* handle, say Gaussians, and slide and stretch one until it matches the target as well as
possible.

To score a match we use $\mathrm{KL}(q \,\|\, p(\cdot \mid x)) = \mathbb E_q[\log q(z) - \log p(z \mid x)]$. It needs
expectations only under $q$, which we control, and the unknown constant separates off:

$$\log p(x) = \underbrace{\mathbb E_q[\log p(x, z) - \log q(z)]}_{\mathrm{ELBO}(q)} + \mathrm{KL}\big(q \,\|\, p(\cdot \mid x)\big).$$

The left side doesn't depend on $q$. So pushing the ELBO up pushes the KL down by exactly the same amount,
and the ELBO only involves $p(x, z)$.

The direction of the KL matters. $\mathrm{KL}(q \,\|\, p)$ averages $\log(q/p)$ over $q$: it is huge wherever $q$ puts
mass and $p$ doesn't, and it barely cares where $p$ has mass and $q$ doesn't. So VI's $q$ hides inside the
posterior. For the correlated Gaussian, the only independent Gaussian that stays inside the narrow diagonal
ridge is a small one: hence standard deviation 0.44.

## 3. Definitions

Data $x$, latent variables and parameters $z$, joint density $p(x, z)$, variational family $\mathcal Q$.

- **ELBO**: $\mathcal L(q) = \mathbb E_q[\log p(x, z)] - \mathbb E_q[\log q(z)] = \mathbb E_q[\log p(x \mid z)] - \mathrm{KL}(q \,\|\, p(z))$.
- **Variational inference**: $q^* = \arg\max_{q \in \mathcal Q}\mathcal L(q)$, equivalently $\arg\min_{q \in \mathcal Q}\mathrm{KL}(q \,\|\, p(\cdot \mid x))$.
- **Mean-field family**: $q(z) = \prod_jq_j(z_j)$, each factor free.
- **CAVI** (coordinate ascent VI): cycle through $j$, setting $q_j(z_j) \propto \exp\{\mathbb E_{-j}[\log p(x, z)]\}$, where
  $\mathbb E_{-j}$ averages over all other factors.
- **Score-function gradient**: $\nabla_\phi\mathcal L = \mathbb E_{q_\phi}\big[(\log p(x, z) - \log q_\phi(z))\nabla_\phi\log q_\phi(z)\big]$.
- **Reparameterisation gradient**: if $z = g_\phi(\varepsilon)$ with $\varepsilon \sim r$ fixed, then
  $\nabla_\phi\mathcal L = \mathbb E_r\big[\nabla_\phi\big(\log p(x, g_\phi(\varepsilon)) - \log q_\phi(g_\phi(\varepsilon))\big)\big]$.
- **Amortised inference**: $q_\phi(z_i \mid x_i)$ with parameters output by an encoder network $\phi$ shared across
  data points.

## 4. Worked examples

### (a) The identity, by numbers

Prior $z \sim N(0, 1)$, likelihood $x \mid z \sim N(z, 1)$, observation $x = 2$. The posterior is $N(1, \frac12)$ and
$\log p(x) = \log N(2; 0, 2) = -2.266$. For three choices of $q$:

| $q$ | ELBO | KL to posterior | sum |
|---|---|---|---|
| $N(0, 1)$, the prior | $-3.419$ | $1.153$ | $-2.266$ |
| $N(1.5, 0.25)$ | $-2.612$ | $0.347$ | $-2.266$ |
| $N(1, 0.5)$, the posterior | $-2.266$ | $0$ | $-2.266$ |

The sum is always $\log p(x)$, and the ELBO reaches it exactly when $q$ is the posterior.

### (b) Mean-field for a correlated Gaussian

Target $N(\mu, \Lambda^{-1})$ with precision matrix $\Lambda$. The CAVI update for factor 1 is
$\log q_1(z_1) = \mathbb E_{q_2}[-\frac12(z - \mu)^\top\Lambda(z - \mu)] + c$, a quadratic in $z_1$, so $q_1$ is Gaussian with

$$\operatorname{Var}_{q_1} = \frac1{\Lambda_{11}}, \qquad \mathbb E_{q_1}z_1 = \mu_1 - \frac{\Lambda_{12}}{\Lambda_{11}}(\mathbb E_{q_2}z_2 - \mu_2).$$

At convergence the means are exact. The variances are $1/\Lambda_{11}$, the *conditional* variance of $z_1$ given
$z_2$, not the marginal variance $\Sigma_{11}$. For unit variances and correlation $\rho$, $1/\Lambda_{11} = 1 - \rho^2$:
0.19 for $\rho = 0.9$, standard deviation 0.44. Each CAVI sweep shrinks the error in the means by the factor
$\rho^2 = 0.81$, so strong correlation also makes CAVI slow.

### (c) Unknown mean and precision

Data $x_1, \dots, x_{20}$ from a normal with unknown mean $\mu$ and precision $\tau$; prior
$\mu \mid \tau \sim N(0, 1/\tau)$, $\tau \sim \mathrm{Gamma}(1, 1)$. With $q(\mu, \tau) = q(\mu)q(\tau)$, CAVI alternates

$$q(\mu) = N\Big(\frac{N\bar x}{1 + N},\ \frac{1}{(1 + N)\mathbb E\tau}\Big), \qquad q(\tau) = \mathrm{Gamma}\Big(1 + \frac{N + 1}2,\ 1 + \frac12\mathbb E_\mu\Big[\sum_n(x_n - \mu)^2 + \mu^2\Big]\Big).$$

On a simulated dataset ($\bar x = 0.634$) it converges in about three sweeps to posterior mean 0.604 for $\mu$
and $\mathbb E\tau = 0.365$, both matching the exact Normal–Gamma posterior. The posterior standard deviation of $\mu$
is 0.361 against the exact 0.379: 5% too small, because the factorisation drops the dependence between $\mu$
and $\tau$ (and the heavier $t$ tails of the exact marginal).

## 5. Faded example

Score-function versus reparameterisation, for $q = N(m, 1)$ at $m = 0$ and an unnormalised target
$\log p(z) = -\frac12(z - 3)^2$. The true gradient of the ELBO in $m$ is 3.

1. With $z = m + \varepsilon$, the reparameterised integrand is $\frac{d}{dz}[\log p(z) - \log q(z)] \cdot \frac{dz}{dm}$
   $= -(z - 3) + (z - m) = \dots$
2. The score-function integrand is $(\log p(z) - \log q(z))(z - m)$. Its mean is 3; a simulation gives
   standard deviation $\dots$
3. How many samples does each need for a standard error of 0.1?
4. Why is the reparameterised estimator so much better here?

<details><summary>Answers</summary>

1. $3 - m = 3$ exactly, for every sample: zero variance, because $q$'s family contains the target's shape.
2. About 6.2 (from `sims/variational_inference.py`).
3. Score function: $(6.2/0.1)^2 \approx 3900$. Reparameterisation: one.
4. It uses the gradient of $\log p$, information about which direction improves the fit, while the
   score-function estimator only sees values of $\log p$ and must discover the direction by correlation. In a
   less ideal case (target $N(3, \frac12)$) the standard deviations were 13.6 against 1.0.
</details>

## 6. Quick checks

1. Write the ELBO identity.
2. Why does maximising the ELBO not require $p(x)$?
3. What is the CAVI update for factor $j$?
4. When can you use the reparameterisation gradient, and when only the score function?
5. Which way does mean-field VI usually err about posterior variance, and why?

<details><summary>Answers</summary>

1. $\log p(x) = \mathbb E_q[\log p(x, z) - \log q(z)] + \mathrm{KL}(q \,\|\, p(z \mid x))$.
2. The ELBO involves only the joint $p(x, z)$; the constant $\log p(x)$ is on the other side of the identity.
3. $q_j(z_j) \propto \exp\{\mathbb E_{-j}[\log p(x, z)]\}$.
4. Reparameterisation needs $z = g_\phi(\varepsilon)$ differentiable in $\phi$ and $\log p$ differentiable in $z$ (continuous
   latents). The score function works for discrete latents and black-box $\log p$.
5. It underestimates it: reverse KL heavily penalises $q$ for mass where the posterior has little, so $q$ stays
   inside, and factorising discards correlations that widen the marginals.
</details>

## 7. Theory

### The ELBO identity and the lower bound

For any $q$ with $q(z) > 0$ where needed,

$$\log p(x) = \mathbb E_q[\log p(x)] = \mathbb E_q\Big[\log\frac{p(x, z)}{q(z)} + \log\frac{q(z)}{p(z \mid x)}\Big] = \mathcal L(q) + \mathrm{KL}(q \,\|\, p(\cdot \mid x)),$$

using $p(x) = p(x, z)/p(z \mid x)$ for every $z$. Since $\mathrm{KL} \ge 0$ (Gibbs' inequality), $\mathcal L(q) \le \log p(x)$, with
equality iff $q = p(\cdot \mid x)$. The same bound follows from Jensen: $\log\mathbb E_q[p(x, z)/q(z)] \ge \mathbb E_q\log[p(x, z)/q(z)]$.
The gap is the KL, which is why maximising over a richer family can only help. The ELBO also serves as a
model-comparison score, an approximation to $\log p(x)$ from below.

### CAVI

Fix all factors except $q_j$. Writing $\tilde p_j(z_j) \propto \exp\{\mathbb E_{-j}\log p(x, z)\}$,

$$\mathcal L(q) = \mathbb E_{q_j}\big[\mathbb E_{-j}\log p(x, z)\big] - \mathbb E_{q_j}\log q_j + \text{const} = -\mathrm{KL}(q_j \,\|\, \tilde p_j) + \text{const},$$

maximised by $q_j = \tilde p_j$. Each update therefore increases the ELBO, which is bounded by $\log p(x)$, so CAVI
converges, though only to a local optimum: the ELBO is not concave in general.

**Conditional conjugacy.** If each complete conditional $p(z_j \mid z_{-j}, x)$ is in an exponential family with natural
parameter $\eta_j(z_{-j}, x)$, then $\log p(x, z) = \eta_j(z_{-j}, x)^\top t(z_j) + \dots$ in $z_j$, and the CAVI update is the same
family with natural parameter $\mathbb E_{-j}[\eta_j(z_{-j}, x)]$: the conjugate update with expected sufficient statistics
(<Ref to="math/statistics/conjugate-priors">conjugate priors</Ref>). Worked example (c) is this pattern for the
Normal–Gamma model; mixture models, topic models (LDA) and hidden Markov models all have such updates.

**Variance underestimation.** For a Gaussian target, worked example (b) shows mean-field returns the
conditional variances $1/\Lambda_{jj} \le \Sigma_{jj}$, with equality only without correlation. More generally,
minimising $\mathrm{KL}(q \,\|\, p)$ forces $q = 0$ wherever $p = 0$ ("zero-forcing"), and for log-concave posteriors mean-field
variances are typically too small. Linear-response corrections and full-rank Gaussian families recover
covariances when the means are trusted.

### Stochastic gradients

For non-conjugate models, $\mathcal L(q_\phi)$ has no closed form. Write $f(z) = \log p(x, z) - \log q_\phi(z)$.

**Score function (REINFORCE).** Since $\nabla_\phi q_\phi = q_\phi\nabla_\phi\log q_\phi$ and $\mathbb E_q[\nabla_\phi\log q_\phi] = 0$,

$$\nabla_\phi\mathcal L = \mathbb E_{q_\phi}\big[f(z)\nabla_\phi\log q_\phi(z)\big],$$

estimated by averaging over samples $z^{(s)} \sim q_\phi$. It needs only evaluations of $\log p$, so it works for discrete
latents and simulators, which makes it "black-box" (Ranganath et al. 2014). Its variance is often large; control
variates (subtracting a baseline $b$ from $f$, legitimate because the score has mean zero) and Rao–Blackwellisation
reduce it.

**Reparameterisation.** If $z = g_\phi(\varepsilon)$ with $\varepsilon \sim r$ independent of $\phi$ (for a Gaussian, $z = m + s\varepsilon$), then
$\mathcal L = \mathbb E_r[f(g_\phi(\varepsilon))]$ and the gradient passes inside:
$\nabla_\phi\mathcal L = \mathbb E_r[\nabla_zf(g_\phi(\varepsilon))\nabla_\phi g_\phi(\varepsilon)]$. It uses the gradient of $\log p$ and usually has far
lower variance (worked example in section 5: standard deviation 1.0 against 13.6). It needs continuous latents
and differentiable $\log p$, which automatic differentiation supplies.

**Stochastic VI.** For $p(x, z) = p(\beta)\prod_{i=1}^Np(x_i, z_i \mid \beta)$, the ELBO is a sum over data points, so a minibatch
gives an unbiased gradient estimate. With step sizes satisfying $\sum\rho_t = \infty$, $\sum\rho_t^2 < \infty$, this is Robbins–Monro
stochastic approximation and converges to a local optimum
(<Ref to="math/optimisation/stochastic-approximation">stochastic approximation</Ref>). Hoffman et al. (2013) use the
natural gradient, which for conditionally conjugate models is simply "move part of the way towards the CAVI
update computed from the minibatch as if it were the whole dataset".

### Amortised inference and the VAE

Local latent variables $z_i$ need their own variational parameters, $N$ sets of them, each re-optimised for a new
data point. Amortisation replaces them with a function: an encoder network outputs
$q_\phi(z_i \mid x_i) = N(\mu_\phi(x_i), \operatorname{diag}\sigma^2_\phi(x_i))$. With a decoder $p_\theta(x \mid z)$, maximising

$$\sum_i\Big(\mathbb E_{q_\phi(z \mid x_i)}[\log p_\theta(x_i \mid z)] - \mathrm{KL}(q_\phi(z \mid x_i) \,\|\, p(z))\Big)$$

jointly in $\theta$ and $\phi$, with the reparameterisation gradient, is the **variational autoencoder**
(<Ref to="ml/generative/vaes">VAEs</Ref>). The error now has two parts: the **approximation gap** (the best Gaussian is
not the posterior) and the **amortisation gap** (the encoder doesn't output the best Gaussian for each $x_i$).

### What VI gets wrong, and the other KL

Reverse KL, $\mathrm{KL}(q \,\|\, p)$, is mode-seeking. Forward KL, $\mathrm{KL}(p \,\|\, q)$, is mass-covering: it heavily penalises $q$ for
missing mass where $p$ has it, and minimising it over an exponential family matches moments (the basis of
expectation propagation). For a bimodal target $\frac12N(-3, 1) + \frac12N(3, 1)$ and a single Gaussian:

- reverse KL is minimised by sitting on one mode, $q \approx N(\pm 2.98, 1.02^2)$ (KL 0.69), while a broad fit at the centre is
  a worse local optimum (KL 0.84). Which mode you get depends on initialisation, and the other mode is
  invisible;
- forward KL gives $N(0, 10)$, the moment match, spreading mass across the empty valley between the modes.

Neither is right; they fail in opposite directions. For well-separated modes VI silently reports one of them,
and for strongly correlated posteriors it reports intervals that are too narrow. The pragmatic checks are to
compare with MCMC on a subset (<Ref to="math/statistics/mcmc">MCMC</Ref>), to run from several initialisations, and
to use importance-sampling diagnostics that weight $q$'s samples by $p/q$ (Pareto-smoothed importance sampling
reports a shape $\hat k$; values above 0.7 mean $q$ is unreliable).

### Going deeper

- **Richer families**: full-rank Gaussians, mixtures, and normalising flows (invertible networks that push a
  simple density into a complex one) shrink the approximation gap.
- **Tighter bounds**: the importance-weighted ELBO $\mathbb E\log\frac1K\sum_k p(x, z_k)/q(z_k)$ increases to $\log p(x)$ as $K \to \infty$.
- **Other divergences**: $\alpha$-divergences and the $\chi^2$ divergence interpolate between mode-seeking and
  mass-covering.
- **The exponential-family view**: Wainwright and Jordan write $\log p(x)$ as a maximum over mean parameters of a
  concave function; mean-field restricts the domain, and belief propagation relaxes it differently.
- **Diffusion models** are trained by maximising an ELBO of a hierarchical latent-variable model with a fixed
  encoder.

## 8. Pitfalls

- **Trusting VI's uncertainty.** Means are often good; variances and tail probabilities are often too small.
  Check against MCMC or importance sampling when the uncertainty matters.
- **One run, one mode.** Reverse KL can lock onto one mode; restart from several initialisations.
- **Comparing ELBOs across families as if they were evidences.** The ELBO is a lower bound with a gap that
  depends on the family; a higher ELBO from a richer $q$ doesn't mean a better model.
- **Score-function gradients without variance reduction.** They can be so noisy that optimisation stalls. Use
  control variates, or reparameterise when possible.
- **Posterior collapse in VAEs.** A powerful decoder can ignore $z$, driving $\mathrm{KL}(q \,\|\, p(z))$ to 0 and making $q$ equal
  the prior: a local optimum of the ELBO, not a sign of good inference.

## 9. Simulation

`sims/variational_inference.py` recomputes every number above: the mean-field variances and coverage for the
correlated Gaussian, the ELBO identity table, CAVI for the Normal–Gamma model against the exact posterior, the
variance of the two gradient estimators, the reverse- and forward-KL fits to a bimodal target at several
separations, and the CAVI convergence rate. The tour's first figure runs CAVI on a correlated Gaussian and
compares reverse- and forward-KL fits; the second fits a Gaussian to a bimodal target by each divergence.

## 12. Connections

- VI minimises a divergence from <Ref to="math/information/entropy-and-kl">entropy and KL</Ref>, and Gibbs'
  inequality makes the ELBO a lower bound.
- The target is the posterior of <Ref to="math/statistics/bayes-and-map">Bayes and MAP</Ref>; CAVI updates are
  <Ref to="math/statistics/conjugate-priors">conjugate updates</Ref> with expected statistics.
- <Ref to="math/statistics/mcmc">MCMC</Ref> is the exact-but-slow alternative, and the check on VI.
- Stochastic VI is <Ref to="math/optimisation/stochastic-approximation">stochastic approximation</Ref>.
- Amortised VI with a neural decoder is the <Ref to="ml/generative/vaes">VAE</Ref>.

## Further reading

- Blei, Kucukelbir and McAuliffe, "Variational Inference: A Review for Statisticians": the place to start.
- Bishop, *Pattern Recognition and Machine Learning*, ch. 10: mean-field VI worked carefully, with the variance
  underestimation made visible.
- Murphy, *Probabilistic Machine Learning: Advanced Topics*, ch. 10: the modern landscape.
- Kingma and Welling (2014): the reparameterisation trick and the VAE in eight pages.

# Bayesian model comparison and checking

A posterior distribution answers questions *within* a model. Choosing between models, or asking whether any of them fits, needs more. The Bayesian answer is
to compute how probable each model made the observed data, its **marginal likelihood** or **evidence**. It has a built-in Occam's razor, it's closed-form
for the <Ref to="math/statistics/conjugate-priors">conjugate models</Ref>, and <Ref to="math/calculus/asymptotics">Laplace's method</Ref> approximates it everywhere
else. It also depends heavily on the prior, sometimes absurdly so. That is why applied Bayesians also check models by simulating from them, and compare them by how
well they predict, with leave-one-out cross-validation and WAIC.

## 1. Hook: a significant result that favours the null

Toss a coin 10,000 times and see 5,100 heads. The usual test of $p = \frac12$ gives $z = 2.0$ and a two-sided p-value of 0.046: "significant".

Now compare two models. $M_0$ says $p = \frac12$. $M_1$ says $p$ is unknown, uniform on $[0, 1]$. The probability each assigns to 5,100 heads is

$$p(x \mid M_0) = \binom{10000}{5100}2^{-10000}, \qquad p(x \mid M_1) = \int_0^1\binom{10000}{5100}p^{5100}(1 - p)^{4900}dp = \frac1{10001}.$$

Their ratio, the **Bayes factor**, is $B_{01} = 10.8$: the data favour the fair coin by almost 11 to 1. With 100 tosses and 60 heads ($z = 2$ again) it is 1.1, and with
100,000 tosses and $z = 1.96$ it is 37.

Both calculations are right. They answer different questions. The p-value asks whether 5,100 is surprising if $p = \frac12$; a little. The Bayes factor asks which
model predicted 5,100 better. $M_1$ spread its bets over every count from 0 to 10,000, and put only $1/10001$ on each. $M_0$ concentrated near 5,000, and 5,100
is close enough to still get more. This is **Lindley's paradox**, and it is the evidence's Occam's razor in its starkest form.

## 2. Intuition: a model is a bet on the data

Think of a model, prior included, as a probability distribution over possible data sets, before seeing any. A simple model puts its mass on a few data sets; a
flexible one spreads it thinly over many. When the data arrive, each model is scored by the mass it put there.

- If the data are of the kind the simple model predicts, it wins, because it didn't waste mass elsewhere.
- If they aren't, the simple model put almost nothing there, and the flexible model wins.

So the evidence prefers the simplest model that can explain the data. No penalty is added by hand: it comes from probabilities adding to 1. The same view
explains the weakness. A vague prior spreads a model's bets over data sets nobody would ever see, and it pays for every one of them.

## 3. Definitions

For models $M_1, \dots, M_K$ with parameters $\theta_k$, priors $p(\theta_k \mid M_k)$ and likelihoods $p(y \mid \theta_k, M_k)$:

- The **marginal likelihood** or **evidence** is $p(y \mid M_k) = \int p(y \mid \theta_k, M_k)\,p(\theta_k \mid M_k)\,d\theta_k$.
- The **Bayes factor** is $B_{jk} = p(y \mid M_j)/p(y \mid M_k)$, and

$$\frac{p(M_j \mid y)}{p(M_k \mid y)} = B_{jk}\cdot\frac{p(M_j)}{p(M_k)}.$$

- The **Occam factor**: writing the evidence as best-fit likelihood times a remainder,

$$p(y \mid M) = p(y \mid \hat\theta, M)\times\underbrace{\frac{p(y \mid M)}{p(y \mid \hat\theta, M)}}_{\text{Occam factor}} \approx p(y \mid \hat\theta, M)\times p(\hat\theta \mid M)\,(2\pi)^{k/2}\det(H)^{-1/2},$$

roughly the ratio of posterior to prior volume.
- **BIC**: $\log p(y \mid M) \approx \log p(y \mid \hat\theta) - \frac k2\log n$ (conventionally reported as $-2$ times this).
- The **posterior predictive distribution** is $p(y^{\text{rep}} \mid y) = \int p(y^{\text{rep}} \mid \theta)\,p(\theta \mid y)\,d\theta$. For a test statistic $T$, the
  **posterior predictive p-value** is $\mathbb P\big(T(y^{\text{rep}}) \ge T(y) \mid y\big)$.
- The **expected log predictive density** of a new point is estimated by **leave-one-out**,
  $\widehat{\text{elpd}}_{\text{loo}} = \sum_i\log p(y_i \mid y_{-i})$, or by **WAIC**,

$$\widehat{\text{elpd}}_{\text{waic}} = \underbrace{\sum_i\log\mathbb E_{\theta \mid y}\,p(y_i \mid \theta)}_{\text{lppd}} - \underbrace{\sum_i\operatorname{var}_{\theta \mid y}\log p(y_i \mid \theta)}_{p_{\text{waic}}}.$$

## 4. Worked examples

### (a) Laplace and BIC for the coin

For $M_1$ with a uniform prior, the exact log evidence is $-\log(n + 1)$. Laplace's method expands the log integrand around $\hat p = x/n$ with curvature
$H = n/(\hat p(1 - \hat p))$:

| $n$, $x$ | exact | Laplace | $\log p(x \mid \hat p) - \frac12\log n$ |
|---|---|---|---|
| 20, 14 | −3.045 | −3.011 | −3.150 |
| 100, 60 | −4.615 | −4.608 | −4.813 |
| 10,000, 5,100 | −9.210 | −9.210 | −9.436 |

Laplace is accurate already at $n = 20$. BIC's error doesn't shrink: it drops the $O(1)$ terms $\log p(\hat\theta) + \frac12\log(2\pi\hat p(1 - \hat p))$, which
matter for a Bayes factor but not for which model wins as $n \to \infty$.

### (b) How many polynomial terms?

Thirty points from a cubic plus $N(0, 0.25^2)$ noise, fitted by polynomials of degree 0 to 9 in the Legendre basis, with prior $w \sim N(0, I)$ and known
$\sigma$. Every quantity is exact, since the model is Gaussian.

| degree | max log lik | log evidence | elpd (LOO) | elpd (WAIC) |
|---|---|---|---|---|
| 2 | −17.3 | −25.9 | −22.8 | −22.5 |
| **3** | 4.0 | **−7.2** | **0.5** | **0.5** |
| 4 | 4.1 | −9.2 | −0.4 | −0.3 |
| 5 | 4.2 | −11.0 | −1.5 | −1.2 |
| 9 | 5.9 | −16.4 | −4.8 | −3.2 |

The best-fit likelihood rises with every term. The evidence and both predictive scores peak at the truth. For degree 3 the log evidence is $4.0 - 11.2$: a
log-likelihood of 4.0 and a log Occam factor of $-11.2$. Degree 9 fits a little better, 5.9, but its Occam factor is $-22.2$.

Over 300 data sets, the evidence picks degree 3 in 93%, BIC in 91%, and leave-one-out in only 71%, choosing a larger model the rest of the time. That is
expected: cross-validation targets prediction, and an extra coefficient near 0 barely hurts prediction.

### (c) Prior sensitivity

Now vary the prior precision $\alpha$ and compare degree 3 with degree 5:

| $\alpha$ | $\log B_{35}$ | $\text{elpd}_3 - \text{elpd}_5$ |
|---|---|---|
| 100 | −0.4 | 0.3 |
| 1 | 3.8 | 2.0 |
| $10^{-2}$ | 8.4 | 2.1 |
| $10^{-4}$ | 13.0 | 2.1 |
| $10^{-6}$ | 17.6 | 2.1 |

Each factor of 100 in vagueness adds $2 \times \frac12\log 100 = 4.6$ to the log Bayes factor, because the larger model has two more coefficients each paying
$\frac12\log(\text{prior variance})$. With an improper flat prior the Bayes factor isn't defined at all. The leave-one-out difference doesn't move once the prior
stops constraining the fit.

### (d) A posterior predictive check

Sixty counts are modelled as Poisson with a $\text{Gamma}(1, 0.1)$ prior on the rate. For data that really are Poisson(4), the variance-to-mean ratio is 0.95, and
56% of replicated data sets have a larger one (posterior predictive p-value 0.56). For overdispersed counts (negative binomial, mean 4, size 1.5) the ratio is
2.10 and the p-value is 0.000: in 4,000 replications from the fitted Poisson model, none is that dispersed. The proportion of zeros fails too (13% observed, $p =
0.001$). The check doesn't say what's wrong, only where to look: here, a model with extra variation between units.

## 5. Faded example

A normal mean: $\bar x = 0.2$ from $n = 100$ observations with $\sigma = 1$, so $z = 2$. Compare $M_0: \mu = 0$ with $M_1: \mu \sim N(0, \tau^2)$.

1. Under $M_0$, $\bar x \sim N(0, \sigma^2/n) = N(0, $ ___ $)$. *(0.01)*
2. Under $M_1$, integrating out $\mu$, $\bar x \sim N(0, 0.01 + \tau^2)$. So $B_{01} = \dfrac{\phi(0.2; 0, 0.01)}{\phi(0.2; 0, 0.01 + \tau^2)}$.
3. The numerator is $\frac{1}{0.1}\phi(2) = $ ___ . *(0.540)*
4. With $\tau = 1$, the denominator is $\frac1{1.005}\phi(0.199) = 0.389$, so $B_{01} = $ ___ . *(1.39)*
5. With $\tau = 10$, $B_{01} = $ ___ ; with $\tau = 100$, ___ . *(13.5; 135)*

As $\tau \to \infty$, $B_{01} \approx 10\tau\,\phi(2)/\phi(0)$ grows without bound: the vaguer the alternative, the more the same data favour the null.

## 6. Quick checks

1. Why does the evidence penalise complexity without an explicit penalty? *(A flexible model spreads its prior predictive probability over more data sets, so it puts less on any one.)*
2. What is the Occam factor, approximately? *(Prior density at $\hat\theta$ times posterior volume $(2\pi)^{k/2}\det H^{-1/2}$: the fraction of prior volume consistent with the data.)*
3. What does BIC drop from the Laplace approximation? *(The $O(1)$ terms: the prior density at $\hat\theta$, $(2\pi)^{k/2}$ and the per-observation curvature.)*
4. Why can a vague prior make the Bayes factor favour the smaller model arbitrarily strongly? *(The larger model's evidence scales like $1/\tau$ per extra parameter.)*
5. What do LOO and WAIC estimate? *(The expected log predictive density for a new observation.)*

## 7. Theory

### Laplace's method and BIC

Let $h(\theta) = \log p(y \mid \theta) + \log p(\theta)$, maximised at $\tilde\theta$ with $-\nabla^2h(\tilde\theta) = H$. Expanding to second order,

$$p(y \mid M) = \int e^{h(\theta)}d\theta \approx e^{h(\tilde\theta)}\int e^{-\frac12(\theta - \tilde\theta)^\top H(\theta - \tilde\theta)}d\theta = e^{h(\tilde\theta)}(2\pi)^{k/2}\det H^{-1/2},$$

with relative error $O(n^{-1})$ for regular models. For iid data, $H \approx nI_1(\tilde\theta)$ with $I_1$ the per-observation Fisher information, so
$\log\det H = k\log n + \log\det I_1$ and

$$\log p(y \mid M) = \log p(y \mid \hat\theta) - \frac k2\log n + \underbrace{\log p(\hat\theta) + \frac k2\log 2\pi - \frac12\log\det I_1(\hat\theta)}_{O(1)} + o_p(1).$$

Keeping only the first two terms is BIC. Comparing two nested regular models, the log-likelihood ratio is $O_p(1)$ if the smaller is true and grows like $n$ if it is
false, while the penalty difference grows like $\log n$. So BIC picks the true model with probability tending to 1: it is **consistent**. AIC, whose penalty is
$k$, is not; it is tuned for prediction instead.

### The evidence as sequential prediction

By the chain rule,

$$\log p(y_1, \dots, y_n \mid M) = \sum_{i=1}^n\log p(y_i \mid y_1, \dots, y_{i-1}, M).$$

The evidence scores a model by how well it predicts each observation from the ones before, starting from the prior. That makes its two faces clear. It penalises
complexity because a flexible model predicts poorly until it has seen enough data to settle down. And it is prior-sensitive because the first few terms, predicted
from the prior alone, can be arbitrarily bad. Leave-one-out uses $n - 1$ observations for every prediction, so the prior barely matters.

### Lindley's paradox

Fix the z-statistic at $z$ and let $n$ grow. For the normal mean with $M_1: \mu \sim N(0, \tau^2)$,

$$B_{01} = \sqrt{1 + n\tau^2/\sigma^2}\,\exp\Big(-\frac{z^2}2\cdot\frac{n\tau^2}{\sigma^2 + n\tau^2}\Big) \approx \frac{\sqrt n\tau}\sigma e^{-z^2/2} \to \infty.$$

A fixed p-value corresponds to an ever smaller effect $\bar x = z\sigma/\sqrt n$, and a fixed alternative prior puts ever less mass that close to 0. The two
approaches calibrate evidence differently, and neither is wrong: the p-value controls error rates, the Bayes factor compares two specific predictions.

### Posterior predictive p-values

If $T$ is a function of the data alone, the posterior predictive p-value uses the data twice, once to fit and once to check, so under the true model it is not
uniform but concentrated near $\frac12$: it is **conservative**. Small values are still meaningful, as in (d), but a p-value of 0.3 is weak evidence of fit.
Checks are best chosen to target features the model was not built to match, such as dispersion when the model fixes the variance to the mean, or extremes when
it is fitted to the centre.

### Importance-sampling LOO and WAIC

LOO needs $n$ posteriors, but one is enough: since $p(\theta \mid y_{-i}) \propto p(\theta \mid y)/p(y_i \mid \theta)$,

$$p(y_i \mid y_{-i}) = \Big(\mathbb E_{\theta \mid y}\frac1{p(y_i \mid \theta)}\Big)^{-1} \approx \Big(\frac1S\sum_s\frac1{p(y_i \mid \theta^{(s)})}\Big)^{-1}.$$

These importance weights can have infinite variance when $y_i$ is influential. Pareto-smoothed importance sampling (PSIS) fits a generalised Pareto to the largest
weights, stabilises them, and reports the tail shape $\hat k$ as a diagnostic: above about 0.7 the estimate for that point is unreliable and it should be refit.

WAIC replaces this by a penalty: lppd overstates predictive accuracy because each $y_i$ is in the posterior, and the overstatement is approximately
$p_{\text{waic}} = \sum_i\operatorname{var}_{\theta \mid y}\log p(y_i \mid \theta)$. In regular models $p_{\text{waic}} \approx k$, the number of parameters, and WAIC
reduces to AIC. Watanabe proved that WAIC and Bayesian LOO are asymptotically equivalent even for singular models such as mixtures and neural networks, where
neither AIC nor BIC is justified. In (b), $p_{\text{waic}}$ is 2.6 for degree 3, less than its 4 coefficients, because the prior shrinks them.

## 8. Pitfalls

- **Bayes factors with vague or improper priors**: they are arbitrary or undefined; use proper priors on the scale of plausible effects, or predictive measures.
- **Reading a Bayes factor as a posterior probability**: it updates prior odds; it is not $p(M \mid y)$ unless the models were equally likely beforehand.
- **Using BIC for a Bayes factor's size**: BIC's $O(1)$ error makes its exponentiated value a poor approximation; use it to rank models at large $n$.
- **Treating a passed predictive check as validation**: the p-values are conservative and only check the statistic chosen.
- **Using LOO to find the true model**: it picks slightly too large models even with infinite data; it estimates predictive accuracy.
- **Ignoring PSIS-LOO's $\hat k$ warnings**: they flag points where the estimate is unreliable.

## 9. Simulation

`sims/model_comparison.py` computes exact Bayes factors for the coin and checks Lindley's paradox, compares exact, Laplace and BIC evidence, fits polynomial
models of every degree with exact evidence, exact LOO and sampled WAIC, counts how often each criterion picks the true degree, varies the prior to show the Bayes
factor's sensitivity, and runs posterior predictive checks on Poisson and overdispersed counts. The tour's figures redo the polynomial comparison live as you change
the sample size, the noise and the prior, and run a posterior predictive check on counts you can make more or less dispersed.

## 12. Connections

- The exact evidence and predictive distributions come from <Ref to="math/statistics/conjugate-priors">conjugate models</Ref>; the approximations from
  <Ref to="math/calculus/asymptotics">Laplace's method</Ref>.
- Evidence maximisation over hyperparameters is [empirical Bayes](/math/statistics/empirical-bayes/); predictive comparison is
  [cross-validation](/ml/classical/generalisation/) seen from the Bayesian side.
- The p-value versus Bayes factor tension is a theme of [sequential testing](/math/statistics/sequential-testing/), where likelihood ratios become e-values.

## Further reading

- Gelman et al., *Bayesian Data Analysis*, ch. 6–7, for checking and predictive comparison.
- MacKay, *Information Theory, Inference, and Learning Algorithms*, ch. 28, for the Occam factor.
- Kass and Raftery (1995), for Bayes factors; Vehtari, Gelman and Gabry (2017), for PSIS-LOO and WAIC in practice.

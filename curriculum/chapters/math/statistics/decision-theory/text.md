# Statistical decision theory

<Ref to="math/statistics/point-estimation">Point estimation</Ref> judged estimators by bias, variance and mean squared error, and found that
the best one depends on where the true parameter is. Decision theory makes that the general rule. A statistical procedure is a
way of turning data into an action: an estimate, an accept-or-reject, a prediction. Each action has a loss. A procedure's quality is its
expected loss at each possible value of the parameter, a whole function rather than a number. Since these functions usually cross,
choosing a procedure needs one more principle: average over a prior, as in <Ref to="math/games/decision-theory">expected-utility decision theory</Ref>,
or guard against the worst case. The framework also says when a procedure can be thrown away outright, and its most famous result is
that the sample mean can be in three dimensions.

## 1. Hook: which estimate of a proportion?

You toss a coin 16 times and see $X$ heads. Three estimates of $p$:

- the sample proportion $X/16$;
- Laplace's rule $(X + 1)/18$, which pulls towards $1/2$;
- $(X + 2)/20$, which pulls a little harder.

Under squared error, their expected losses as functions of $p$ cross. At $p = 0.05$ the sample proportion has expected loss **0.0030**, Laplace's rule
0.0049 and the third **0.0100**. At $p = 1/2$ it is the other way round: 0.0156, 0.0123 and 0.0100. The third estimator has expected loss exactly
0.0100 *whatever $p$ is*, and no estimator has a smaller worst case. None of the three is best everywhere; they are best by different criteria.

## 2. Intuition: a game against Nature

Nature picks $\theta$; you see data $X$ drawn from $P_\theta$ and pick an action; you pay $L(\theta, a)$. Before seeing data, your strategy is a rule $\delta$ from data to
actions, and what you expect to pay depends on Nature's choice: $R(\theta, \delta)$. Plot $R(\cdot, \delta)$ for several rules and you have the whole story.

- If one curve is below another everywhere, the higher one is **inadmissible**: never use it.
- If they cross, you need to weigh different $\theta$. A **Bayesian** puts a prior on $\theta$ and minimises the average height. A cautious player assumes Nature
  is an adversary and minimises the maximum height: the **minimax** rule.

The two meet: a minimax rule is usually a Bayes rule for the prior that makes Nature's choice hardest, the **least favourable prior**, and its risk curve
is flat on that prior's support. That is why the third coin estimator has constant risk.

## 3. Definitions

A statistical model $\{P_\theta : \theta \in \Theta\}$ for data $X$, an action space $\mathcal A$, and a **loss** $L : \Theta \times \mathcal A \to [0, \infty)$. Examples: squared error $(\theta - a)^2$;
absolute error $\lvert\theta - a\rvert$; 0–1 loss for testing, $\mathbf 1\{a \text{ is the wrong hypothesis}\}$.

**Decision rule.** A (measurable) map $\delta : \mathcal X \to \mathcal A$; randomised rules choose an action at random given $x$.

**Risk.** $R(\theta, \delta) = \mathbb E_\theta L(\theta, \delta(X))$. Under squared error, $R(\theta, \delta) = \mathrm{MSE}_\theta(\delta) = \mathrm{bias}^2 + \mathrm{variance}$.

**Domination and admissibility.** $\delta'$ dominates $\delta$ if $R(\theta, \delta') \le R(\theta, \delta)$ for all $\theta$, with strict inequality for some. $\delta$ is **admissible** if nothing dominates it.

**Bayes risk and Bayes rule.** For a prior $\pi$, $r(\pi, \delta) = \int R(\theta, \delta)\,\pi(d\theta)$. A Bayes rule $\delta_\pi$ minimises $r(\pi, \cdot)$.

**Posterior risk.** $\rho(\pi, a \mid x) = \int L(\theta, a)\,\pi(d\theta \mid x)$. By Fubini, $r(\pi, \delta) = \int\rho(\pi, \delta(x) \mid x)\,m(dx)$ with $m$ the marginal of $X$, so choosing $\delta(x)$ to minimise the
posterior risk for each $x$ gives a Bayes rule.

**Minimax.** $\delta^*$ is minimax if $\sup_\theta R(\theta, \delta^*) = \inf_\delta\sup_\theta R(\theta, \delta)$, the **minimax risk**.

## 4. Worked examples

### (a) The coin, exactly

All three hook estimators have the form $\delta_a = (X + a)/(n + 2a)$, $n = 16$. Bias is $a(1 - 2p)/(n + 2a)$ and variance $np(1 - p)/(n + 2a)^2$, so

$$R(p, \delta_a) = \frac{np(1 - p) + a^2(1 - 2p)^2}{(n + 2a)^2}.$$

The coefficient of $p^2$ in the numerator is $-n + 4a^2$, which vanishes at $a = \sqrt n/2 = 2$; then $R = n/(4(n + \sqrt n)^2) = 1/(4(\sqrt n + 1)^2) = 0.01$ for every $p$.

| estimator | max risk | Bayes risk, uniform prior | risk at $p = 0.05$ |
|---|---|---|---|
| $X/n$ ($a = 0$) | 0.0156 | 0.0104 | 0.0030 |
| $(X + 1)/(n + 2)$ ($a = 1$) | 0.0123 | **0.0093** | 0.0049 |
| $(X + 2)/(n + 4)$ ($a = 2$) | **0.0100** | 0.0100 | 0.0100 |

$\delta_1$ is the posterior mean under the uniform prior, so it has the smallest uniform-prior Bayes risk of all estimators. $\delta_2$ is the posterior mean under the
$\mathrm{Beta}(2, 2)$ prior and has constant risk, so (Theorem below) it is minimax. The sample proportion beats it for $p < 0.2$ or $p > 0.8$. As $n$ grows the gap closes: the
minimax risk is 64% of the sample proportion's maximum risk at $n = 16$ and 98% at $n = 10{,}000$.

### (b) Bayes rules for three losses

Given the posterior of $\theta$, minimise $\int L(\theta, a)\,\pi(d\theta \mid x)$ over $a$:

- **Squared error**: $\frac{d}{da}\mathbb E[(\theta - a)^2 \mid x] = 2(a - \mathbb E[\theta \mid x])$, so the posterior **mean**.
- **Absolute error**: the derivative is $P(\theta < a \mid x) - P(\theta > a \mid x)$, so the posterior **median** (the pinball loss gives other posterior quantiles).
- **0–1 loss** for choosing between hypotheses $H_0$ and $H_1$: pick the one with the larger posterior probability. With $X \sim N(\theta, 1)$, $H_0 : \theta = 0$ against $H_1 : \theta = 1$
  and prior $P(H_0) = \pi_0$, reject when $x > \frac12 + \log\frac{\pi_0}{1 - \pi_0}$. For $\pi_0 = 0.8$ the cut-off is 1.886, with type I error 0.030 and type II error 0.812. Neyman–Pearson
  tests are exactly the Bayes rules for some prior, which is why they are admissible.

### (c) The normal mean: Bayes rules are not minimax, but their limit is

$X \sim N(\theta, 1)$, squared error, prior $N(0, \tau^2)$. The Bayes rule is $cX$ with $c = \tau^2/(1 + \tau^2)$, risk $c^2 + (1 - c)^2\theta^2$, and Bayes risk $c$. Its risk is unbounded in $\theta$,
so it isn't minimax. But $X$ has constant risk 1, and the Bayes risks $\tau^2/(1 + \tau^2) \to 1$ as $\tau \to \infty$. No rule can have maximum risk below 1, since its Bayes risk under each
prior is at most its maximum risk and at least $c$. So $X$ is minimax, with no least favourable prior, only a least favourable *sequence*.

## 5. Faded example

The minimax estimator of a binomial proportion with $n = 100$.

1. The constant-risk choice is $a = \sqrt n/2 = $ ___ , so $\delta = (X + 5)/110$. *(5)*
2. Its risk is $1/(4(\sqrt n + 1)^2) = 1/(4 \times 121) = $ ___ . *(0.00207)*
3. The sample proportion's maximum risk, at $p = 1/2$, is $1/(4n) = $ ___ . *(0.0025)*
4. So the minimax estimator's worst case is ___ % of the sample proportion's. *(83)*
5. At $p = 0.01$ the sample proportion's risk is $p(1 - p)/n = $ ___ , about ___ times smaller than the minimax rule's. *(0.000099; 21)*

## 6. Quick checks

1. Why is the risk a function and not a number? *(It is the expected loss at each possible true value $\theta$.)*
2. What does the Bayes rule under absolute-error loss report? *(The posterior median.)*
3. How can you recognise a minimax rule without computing every rule's maximum risk? *(A Bayes rule with constant risk is minimax.)*
4. Is every admissible rule a good idea? *(No: $\delta(x) = 3$ is admissible for a normal mean, since nothing beats it at $\theta = 3$.)*
5. In how many dimensions is the sample mean of a normal vector inadmissible under squared error? *(Three or more.)*

## 7. Theory

### Bayes rules are admissible

**Theorem.** If $\delta_\pi$ is the unique Bayes rule for a proper prior $\pi$ (unique up to sets of probability 0 for all $\theta$), it is admissible. If instead $\Theta$ is finite and $\pi$ puts positive mass on every point, or $\Theta$ is
open, $\pi$ has positive density everywhere and every rule has continuous risk, any Bayes rule with finite Bayes risk is admissible.

*Proof of the first part.* If $\delta'$ dominated $\delta_\pi$, integrating $R(\theta, \delta') \le R(\theta, \delta_\pi)$ against $\pi$ would give $r(\pi, \delta') \le r(\pi, \delta_\pi)$, so $\delta'$ would also be Bayes, hence equal
to $\delta_\pi$, contradicting strict improvement somewhere. $\square$

Conversely, **complete class theorems** (Wald) say that, under compactness conditions, every admissible rule is Bayes or a limit of Bayes rules. So up to limits, the
Bayes rules *are* the admissible rules: a frequentist who insists only on admissibility ends up choosing among Bayes procedures.

### Recognising minimax rules

**Theorem.** (i) If $\delta_\pi$ is Bayes for $\pi$ and $R(\theta, \delta_\pi) \le r(\pi, \delta_\pi)$ for all $\theta$, then $\delta_\pi$ is minimax and $\pi$ is least favourable. In particular, a Bayes rule with constant risk is minimax.
(ii) If $\delta$ has $\sup_\theta R(\theta, \delta) = \lim_kr(\pi_k, \delta_{\pi_k})$ for some sequence of priors, it is minimax.

*Proof of (i).* For any $\delta'$: $\sup_\theta R(\theta, \delta') \ge r(\pi, \delta') \ge r(\pi, \delta_\pi) \ge \sup_\theta R(\theta, \delta_\pi)$. Part (ii) is the same with limits. $\square$

Wald's version of von Neumann's minimax theorem says that, under compactness, $\inf_\delta\sup_\pi r(\pi, \delta) = \sup_\pi\inf_\delta r(\pi, \delta)$: the minimax risk equals the largest Bayes risk, and the game
has a value.

**Lower bounds.** Minimax risk is the benchmark for what any procedure can achieve. Le Cam's two-point method bounds it from below by testing $\theta_0$ against $\theta_1$:
for squared error, $\inf_\delta\max_{j}R(\theta_j, \delta) \ge \frac{(\theta_1 - \theta_0)^2}{8}\big(1 - \mathrm{TV}(P_{\theta_0}, P_{\theta_1})\big)$. Fano's inequality does the same with many hypotheses
([information inequalities](/math/information/information-inequalities/)). These give the minimax rates quoted in density estimation and nonparametric regression.

### Stein's paradox

Let $X \sim N_d(\theta, I)$ and the loss be $\lVert\delta - \theta\rVert^2$. The estimator $X$ has risk $d$ for every $\theta$; it is the MLE, unbiased, minimax, and the best equivariant estimator.

**Theorem (Stein 1956; James and Stein 1961).** For $d \ge 3$, $\delta^{\mathrm{JS}}(X) = \big(1 - \frac{d - 2}{\lVert X\rVert^2}\big)X$ satisfies

$$R(\theta, \delta^{\mathrm{JS}}) = d - (d - 2)^2\,\mathbb E_\theta\frac{1}{\lVert X\rVert^2} < d \qquad\text{for every } \theta.$$

So $X$ is inadmissible.

*Proof via Stein's lemma.* If $Z \sim N(\mu, 1)$ and $g$ is weakly differentiable with $\mathbb E\lvert g'(Z)\rvert < \infty$, then $\mathbb E[(Z - \mu)g(Z)] = \mathbb E g'(Z)$ (integrate by parts against the normal
density). Write $\delta = X - g(X)$ with $g(x) = (d - 2)x/\lVert x\rVert^2$. Then

$$\mathbb E\lVert X - g(X) - \theta\rVert^2 = d - 2\,\mathbb E\sum_i(X_i - \theta_i)g_i(X) + \mathbb E\lVert g(X)\rVert^2 = d - 2\,\mathbb E\,\nabla\!\cdot g(X) + \mathbb E\lVert g(X)\rVert^2.$$

Here $\nabla\cdot g = (d - 2)\big(\frac{d}{\lVert x\rVert^2} - \frac{2\lVert x\rVert^2}{\lVert x\rVert^4}\big) = \frac{(d - 2)^2}{\lVert x\rVert^2}$ and $\lVert g\rVert^2 = \frac{(d - 2)^2}{\lVert x\rVert^2}$, so the risk is $d - (d - 2)^2\mathbb E\lVert X\rVert^{-2}$. The expectation is finite exactly when
$d \ge 3$. $\square$

How big is the gain? At $\theta = 0$, $\lVert X\rVert^2 \sim \chi^2_d$ and $\mathbb E[1/\chi^2_d] = 1/(d - 2)$, so the risk is $2$ whatever $d$ is: for $d = 10$, a fifth of the risk of $X$. The gain fades as
$\lVert\theta\rVert$ grows (simulated, $d = 10$):

| $\lVert\theta\rVert$ | 0 | 1 | 2 | 4 | 8 |
|---|---|---|---|---|---|
| risk of $X$ | 10 | 10 | 10 | 10 | 10 |
| James–Stein | 1.99 | 2.74 | 4.39 | 7.17 | 9.06 |
| positive part | 1.25 | 2.09 | 4.00 | 7.15 | 9.06 |

The **positive-part** estimator $\big(1 - \frac{d - 2}{\lVert X\rVert^2}\big)_+X$, which never flips the sign, dominates James–Stein, and is itself inadmissible (it is not smooth enough to be a
generalised Bayes rule), though no practical improvement on it is known.

Why does shrinking help when the coordinates are unrelated? $\lVert X\rVert^2$ overestimates $\lVert\theta\rVert^2$ by $d$ on average, so $X$ is too long as a vector: shrinking it towards the origin
trades a little bias for a large reduction in variance, and with $d \ge 3$ coordinates the data can estimate how much shrinkage pays. There is nothing special about the origin;
any fixed point, or the grand mean (with $d - 3$ in place of $d - 2$), works. The empirical-Bayes reading, in which $\theta_i \sim N(0, \tau^2)$ and $(d - 2)/\lVert X\rVert^2$ estimates the shrinkage
factor $1/(1 + \tau^2)$, is in [empirical Bayes](/math/statistics/empirical-bayes/), with Efron and Morris's baseball data.

**Admissibility in one and two dimensions.** For $d = 1$, Blyth's method shows $X$ is admissible: if $\delta$ dominated $X$, its Bayes risks under $N(0, \tau^2)$ would beat $\tau^2/(1 + \tau^2)$ by an
amount that, as $\tau \to \infty$, shrinks more slowly than the prior mass near the improvement. For $d = 2$ the same argument works with a more delicate sequence of priors. Brown
(1971) tied admissibility to the recurrence of Brownian motion in $d$ dimensions, which explains why the boundary falls between 2 and 3.

### Unbiasedness and invariance as restrictions

Before decision theory, estimators were chosen by restricting the class: best unbiased, or best equivariant. Both can give inadmissible answers. The unbiased
estimator of $e^{-2\lambda}$ from one Poisson observation is $(-1)^X$, which estimates a probability by $\pm 1$; the best equivariant estimator of a normal mean vector is $X$, which Stein
dominates. Decision theory keeps the restrictions as tools, not criteria.

## 8. Pitfalls

- **Comparing rules at one $\theta$**: a rule that is best at the true value you happen to simulate can be terrible elsewhere. Compare whole risk functions.
- **Minimax as a recipe for practice**: minimax rules guard against an adversarial Nature and can be needlessly conservative where you have real prior knowledge.
- **"Admissible" as praise**: constant estimators are admissible. Admissibility rules things out; it doesn't pick a winner.
- **Using James–Stein for one coordinate you care about**: the guarantee is for the *total* squared error; an individual coordinate, especially an extreme one, can be
  hurt.
- **Forgetting the loss**: the best rule changes with the loss. The posterior mean is optimal for squared error only.

## 9. Simulation

`sims/decision_theory.py` computes risk functions, maximum risks and uniform-prior Bayes risks for the binomial estimators $(X + a)/(n + 2a)$, checks that the
minimax rule has constant risk and how the gap closes with $n$, tabulates Bayes rules for a normal mean, simulates James–Stein and positive-part risks against
$\lVert\theta\rVert$ for $d = 3$ and 10 and checks Stein's formula, and works out Bayes tests under 0–1 loss. The tour's figures let you drag the shrinkage of the binomial
estimator and watch its maximum and average risk, and compare $X$ with James–Stein in any dimension.

## 12. Connections

- Mean squared error and the failure of unbiasedness come from <Ref to="math/statistics/point-estimation">point estimation</Ref>; the expected-utility principle
  from <Ref to="math/games/decision-theory">decision theory and expected utility</Ref>.
- Stein shrinkage becomes practical in [empirical Bayes](/math/statistics/empirical-bayes/), [regularised regression](/math/statistics/regularised-regression/) and
  [hierarchical models](/math/statistics/hierarchical-models/).
- Minimax lower bounds come from [information inequalities](/math/information/information-inequalities/), and loss choices from
  [choosing a loss](/math/statistics/choosing-a-loss/).

## Further reading

- Wasserman, *All of Statistics*, ch. 12, for a short introduction.
- Lehmann and Casella, *Theory of Point Estimation*, ch. 4–5.
- Berger, *Statistical Decision Theory and Bayesian Analysis*.
- Efron and Morris, "Stein's paradox in statistics", *Scientific American* (1977).

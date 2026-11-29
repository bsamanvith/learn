# Likelihood ratio tests and Wilks' theorem

A test needs two things: a statistic that measures evidence against the null, and the null distribution of
that statistic (<Ref to="math/statistics/confidence-and-testing">confidence and testing</Ref>). The
likelihood ratio supplies the first in the most natural way. It asks how much better the data are
explained under the alternative than under the null. For two simple hypotheses this is provably the best
possible test. For composite hypotheses we maximise the likelihood under each and compare. Wilks' theorem
supplies the second: in large samples, $-2\log\Lambda$ is approximately $\chi^2$, whatever the model. The
theorem rests on the asymptotic normality of the MLE
(<Ref to="math/statistics/mle-asymptotics">MLE asymptotics</Ref>), and so do its two cousins, the Wald and
score tests. All three agree in the limit and can disagree badly in small samples.

## 1. Hook: three tests, three answers

Test $H_0: p = 0.1$ from 30 Bernoulli trials at nominal level 5%, with each of the three classical
large-sample tests. Their exact sizes, the actual probability of rejecting when $p = 0.1$, are:

| test | statistic | exact size |
|---|---|---|
| Wald | $(\hat p - p_0)^2/(\hat p(1 - \hat p)/n)$ | **19.2%** |
| likelihood ratio | $2[\ell(\hat p) - \ell(p_0)]$ | 6.8% |
| score | $(\hat p - p_0)^2/(p_0(1 - p_0)/n)$ | 2.6% |

All three are compared with the same $\chi^2_1$ cut-off 3.84 and are asymptotically identical. At $n = 30$
the Wald test rejects almost four times as often as it claims, mostly because with 0 or 1 successes its
estimated standard error is tiny. By $n = 1000$ all three are between 4.5% and 5.1%. Which test you use
matters exactly when the sample is small or the parameter is near a boundary.

## 2. Intuition: compare explanations

Suppose the data could have come from one of two fully specified distributions, $f_0$ (the null) or $f_1$.
Each observation either favours $f_1$ (if $f_1(x) > f_0(x)$) or $f_0$. The total evidence is the product
$\prod_if_1(x_i)/f_0(x_i)$, the likelihood ratio. A test of size $\alpha$ must choose a rejection region with
probability $\alpha$ under $f_0$. To maximise power, fill that region with the outcomes that are most likely
under $f_1$ relative to $f_0$, the ones with the biggest likelihood ratio, first. That greedy argument is the
Neyman–Pearson lemma.

With composite hypotheses ("$p = 0.1$" against "$p$ is anything"), replace each likelihood by its best case:
$\Lambda = \max_{\Theta_0}L/\max_\Theta L \le 1$. If restricting to the null costs little likelihood, $\Lambda$ is close to 1;
if it costs a lot, the null is implausible.

Plot the log-likelihood $\ell(\theta)$ near its peak. Three ways to measure how far the null value $\theta_0$ is from
the peak $\hat\theta$:

- **LR**: how far $\ell$ *drops*, $\ell(\hat\theta) - \ell(\theta_0)$ (vertical);
- **Wald**: how far $\hat\theta$ is from $\theta_0$, in units of the curvature at $\hat\theta$ (horizontal);
- **score**: how steep $\ell$ is at $\theta_0$, in units of the curvature at $\theta_0$ (slope).

For a parabola they are identical. Log-likelihoods are only approximately parabolic, which is why the three
tests differ.

## 3. Definitions

Let $L(\theta) = \prod_if(x_i; \theta)$, $\ell = \log L$, score $U(\theta) = \ell'(\theta)$, observed information $J(\theta) = -\ell''(\theta)$
and Fisher information $I_n(\theta) = \mathbb EJ(\theta)$.

- **Simple vs composite**: a hypothesis is simple if it specifies the distribution completely.
- **Most powerful (MP) test** of size $\alpha$: among all tests with size at most $\alpha$, it has the largest power at
  the alternative. **Uniformly most powerful (UMP)**: MP at every alternative in a set.
- **Likelihood ratio test (LRT)** for simple hypotheses: reject when $L(\theta_1)/L(\theta_0) > k$.
- **Generalised likelihood ratio**: $\Lambda = \sup_{\theta \in \Theta_0}L(\theta)/\sup_{\theta \in \Theta}L(\theta)$; reject when $-2\log\Lambda$ is large.
- **Wald statistic**: $W = (\hat\theta - \theta_0)^\top I_n(\hat\theta)(\hat\theta - \theta_0)$.
- **Score (Rao) statistic**: $S = U(\theta_0)^\top I_n(\theta_0)^{-1}U(\theta_0)$.
- **Monotone likelihood ratio** in $T(x)$: for $\theta_1 > \theta_0$, $L(\theta_1)/L(\theta_0)$ is increasing in $T$.

## 4. Worked examples

### (a) A most powerful test

$X_1, \dots, X_{10} \sim N(\mu, 1)$, $H_0: \mu = 0$ against $H_1: \mu = 1$. The likelihood ratio is
$\exp\{n\bar x - n/2\}$, increasing in $\bar x$, so the MP test rejects for large $\bar x$: at 5%, when
$\bar x > 1.645/\sqrt{10} = 0.520$. Its power is $P_{\mu=1}(\bar X > 0.520) = 0.935$. The two-sided test at the same
size has power 0.885: it wastes part of its 5% on large negative $\bar x$, which never favours $\mu = 1$. Since the
same test is MP for every $\mu_1 > 0$, it is UMP for the one-sided alternative.

### (b) The $t$-test is a likelihood ratio test

$X_i \sim N(\mu, \sigma^2)$, $H_0: \mu = 0$ with $\sigma$ unknown. Maximising, $\hat\sigma_0^2 = \frac1n\sum x_i^2$ under the null and
$\hat\sigma^2 = \frac1n\sum(x_i - \bar x)^2$ in general, and

$$\Lambda = \Big(\frac{\hat\sigma^2}{\hat\sigma_0^2}\Big)^{n/2} = \Big(1 + \frac{t^2}{n - 1}\Big)^{-n/2},$$

a decreasing function of $\lvert t\rvert$. So the GLRT rejects for large $\lvert t\rvert$: it is the $t$-test. On a sample of 12 with
$t = 2.93$, $-2\log\Lambda = 6.92$ gives a $\chi^2_1$ $p$-value of 0.0085, while the exact $t_{11}$ $p$-value is 0.014.
Wilks' approximation is optimistic here; when the exact null distribution is known, use it.

### (c) Comparing two Poisson rates

30 events in 10 units of exposure against 18 in 10. Under $H_0$ (equal rates) the MLE is
$\hat\lambda_0 = 48/20 = 2.4$; under the alternative, 3.0 and 1.8. Then
$-2\log\Lambda = 2\big(30\log\frac{3.0}{2.4} + 18\log\frac{1.8}{2.4}\big) = 3.03$, $p = 0.08$ against $\chi^2_1$. The Wald and score
statistics here are both 3.00. With 48 events the three agree well.

## 5. Faded example

Test $H_0: p = 0.1$ from $n = 30$ trials with $x = 7$ successes, $\hat p = 0.233$, $\ell(p) = x\log p + (n - x)\log(1 - p)$.

1. Score statistic: $(\hat p - 0.1)^2/(0.1 \times 0.9/30) = 0.01778/0.003 = \dots$
2. Wald statistic: $(\hat p - 0.1)^2/(\hat p(1 - \hat p)/30) = 0.01778/0.005963 = \dots$
3. LR statistic: $2\big[7\log\frac{0.233}{0.1} + 23\log\frac{0.767}{0.9}\big] = \dots$
4. Which reject at 5% ($> 3.84$)?

<details><summary>Answers</summary>

1. 5.93.
2. 2.98.
3. $2[7 \times 0.847 + 23 \times (-0.160)] = 2(5.931 - 3.679) = 4.50$.
4. Score and LR reject; Wald doesn't. Here Wald uses $\hat p$'s larger variance, which makes it *less* likely to reject;
   near $x = 0$ the opposite happens.
</details>

## 6. Quick checks

1. State the Neyman–Pearson lemma in one sentence.
2. What are the degrees of freedom in Wilks' theorem?
3. Which of the three tests needs only the fit under the null?
4. Which is not invariant to reparameterisation?
5. Why does Wilks' theorem fail for testing a variance component equal to 0?

<details><summary>Answers</summary>

1. For simple hypotheses, rejecting when the likelihood ratio exceeds a constant is the most powerful test of its
   size.
2. The number of restrictions: $\dim\Theta - \dim\Theta_0$.
3. The score test.
4. The Wald test: testing $\theta = \theta_0$ and $g(\theta) = g(\theta_0)$ give different statistics.
5. The null value is on the boundary of the parameter space, so the MLE can't fall on both sides of it; the limit
   becomes $\frac12\chi^2_0 + \frac12\chi^2_1$.
</details>

## 7. Theory

### The Neyman–Pearson lemma

**Lemma.** Let $\phi^*$ reject $H_0: f_0$ when $f_1(x) > kf_0(x)$ (and accept when $<$), with size $\alpha$. Then every test $\phi$
with size $\le \alpha$ has power $\le$ that of $\phi^*$.

*Proof.* Write tests as functions $\phi(x) \in [0, 1]$ (probability of rejecting). For every $x$,
$(\phi^*(x) - \phi(x))(f_1(x) - kf_0(x)) \ge 0$: where $f_1 > kf_0$, $\phi^* = 1 \ge \phi$; where $f_1 < kf_0$, $\phi^* = 0 \le \phi$.
Integrating,

$$\int(\phi^* - \phi)f_1 \ge k\int(\phi^* - \phi)f_0 = k(\alpha - \mathbb E_0\phi) \ge 0.$$

So $\mathbb E_1\phi^* \ge \mathbb E_1\phi$. $\square$

(For discrete data an exact size $\alpha$ may need randomising on the boundary $f_1 = kf_0$.) If the family has a monotone
likelihood ratio in $T$, the MP test against any $\theta_1 > \theta_0$ is "reject for large $T$", which doesn't depend on $\theta_1$:
**Karlin–Rubin** gives a UMP one-sided test. One-parameter exponential families have this property with $T$
their sufficient statistic. Two-sided UMP tests generally don't exist, since the best tests against $\theta_1 > \theta_0$ and
$\theta_1 < \theta_0$ differ; restricting to unbiased tests restores optimality.

### Wilks' theorem

**Theorem** (Wilks 1938). Under the regularity conditions of MLE asymptotics, with $\theta_0$ in the interior of $\Theta \subseteq \mathbb R^p$,
$-2\log\Lambda = 2[\ell(\hat\theta) - \ell(\theta_0)] \to \chi^2_p$ for a simple null. For nested composite hypotheses where $\Theta_0$ is a smooth
$(p - r)$-dimensional subset, the limit is $\chi^2_r$.

*Proof sketch (simple null).* Expand $\ell(\theta_0)$ about $\hat\theta$, where $U(\hat\theta) = 0$:

$$\ell(\theta_0) = \ell(\hat\theta) - \tfrac12(\hat\theta - \theta_0)^\top J(\tilde\theta)(\hat\theta - \theta_0),$$

with $\tilde\theta$ between them. So $-2\log\Lambda = (\hat\theta - \theta_0)^\top J(\tilde\theta)(\hat\theta - \theta_0)$. Now $J(\tilde\theta)/n \to I(\theta_0)$ and
$\sqrt n(\hat\theta - \theta_0) \to N(0, I(\theta_0)^{-1})$, so this is a quadratic form $Z^\top I Z$ with $Z \sim N(0, I^{-1})$, which is $\chi^2_p$. $\square$

For a composite null, the same expansion applies to both maxima; the difference of the two quadratic forms is the
squared length of a projection of a standard normal vector onto an $r$-dimensional subspace, hence $\chi^2_r$.

The same quadratic approximation gives the **Wald** statistic directly (replace $J(\tilde\theta)$ by $I_n(\hat\theta)$) and the **score**
statistic (expand $U(\theta_0)$ about $\hat\theta$: $U(\theta_0) \approx J(\hat\theta - \theta_0)$, so $U^\top I^{-1}U \approx$ the same form). All three differ
by $o_p(1)$ under the null and under local alternatives $\theta_0 + h/\sqrt n$, where they share the same noncentral $\chi^2$
power.

**How fast?** The $\chi^2$ approximation to $-2\log\Lambda$ is often good even for moderate $n$, and a **Bartlett correction**
(dividing by $\mathbb E[-2\log\Lambda]/r$) improves its error from $O(n^{-1})$ to $O(n^{-2})$. For testing $\sigma^2 = 1$ from 10 normal
observations, the nominal 5% test rejects 7.4% of the time; at $n = 50$, 5.5%.

### When Wilks fails

- **Boundary nulls.** Testing $\tau^2 = 0$ for a random-effect variance, or a mixture weight equal to 0: the estimate
  can't go below the boundary, so half the time $\hat\tau^2 = 0$ and $\Lambda = 1$. Self and Liang (1987) showed the limit is
  $\frac12\chi^2_0 + \frac12\chi^2_1$ for one boundary parameter, so the 5% critical value is 2.71, not 3.84. Using 3.84 halves the size.
- **Unidentified parameters under the null.** Testing the number of mixture components, or a change point's existence:
  the nuisance parameter (where the change is) has no meaning when there is no change, and the limit is the
  supremum of a Gaussian process, not $\chi^2$.
- **Non-nested models.** The LRT compares nested models only; for non-nested ones use information criteria or
  Vuong's test ([model selection](/math/statistics/model-selection/)).
- **Misspecified models.** If the model is wrong, $-2\log\Lambda$ converges to a weighted sum of $\chi^2_1$ variables; the
  sandwich-based Wald and score tests remain valid.

### The trinity in practice

| | needs | invariant to reparameterisation | typical use |
|---|---|---|---|
| LR | both fits | yes | nested model comparison, deviance tests in GLMs |
| Wald | the full fit | no | coefficient tables, $\hat\theta \pm 1.96\,\mathrm{SE}$ |
| score | the null fit | yes (with expected information) | adding a variable, diagnostics, $\chi^2$ tests |

Inverting each test gives a confidence interval. The Wald interval is the familiar symmetric one; inverting the score
test for a binomial proportion gives the Wilson interval; inverting the LR test gives the likelihood interval
$\{\theta : 2[\ell(\hat\theta) - \ell(\theta)] \le 3.84\}$. For $n = 30$ and $p = 0.1$ their exact coverages are 80.9%, 97.4% and 93.2%.
The LR and score intervals respect boundaries and asymmetry; the Wald interval doesn't. The score statistic is
also the Fisher-information-weighted squared score
(<Ref to="math/statistics/fisher-information">Fisher information</Ref>), and Pearson's $\chi^2$ test of fit is the score test
of a multinomial, while the $G$-test is its LR test.

### Going deeper

- **Likelihood ratio as evidence**: the likelihood principle says $\Lambda$ itself, not a $p$-value, carries the evidence
  (<Ref to="math/statistics/likelihood">likelihood</Ref>).
- **Sequential probability ratio test**: accumulate the log-likelihood ratio observation by observation and stop when
  it crosses one of two boundaries; it minimises expected sample size (Wald and Wolfowitz), the basis of
  [sequential testing](/math/statistics/sequential-testing/).
- **Higher-order asymptotics**: the signed root $r = \operatorname{sign}(\hat\theta - \theta_0)\sqrt{-2\log\Lambda}$ and its modification $r^*$
  give $p$-values accurate to $O(n^{-3/2})$.
- **GLMs**: differences of deviances between nested GLMs are LR statistics
  (<Ref to="math/statistics/glms-in-practice">GLMs in practice</Ref>).

## 8. Pitfalls

- **Trusting Wald near a boundary.** Proportions near 0 or 1, rates near 0 and large odds ratios make the Wald test
  anticonservative and its intervals absurd (negative probabilities). Prefer LR or score.
- **Boundary nulls with $\chi^2_1$.** Testing a variance component with the 3.84 cut-off gives size about 2.5%. Use the
  mixture.
- **Comparing non-nested models with an LRT.** The theory needs $\Theta_0 \subset \Theta$.
- **Different datasets.** Both fits must use the same observations; dropping rows with missing values in the larger
  model changes the likelihood.
- **Wilks for small samples.** When an exact distribution exists ($t$, $F$), use it.

## 9. Simulation

`sims/likelihood_ratio_tests.py` recomputes every number above: the exact sizes of the three binomial tests for
$n = 30, 100, 1000$, the Neyman–Pearson power and the two-sided comparison, the $t$-test as a GLRT, the Poisson rate
comparison, the finite-sample size of Wilks' test for a normal variance, the boundary critical value, the exact
coverage of the three intervals, and the exercises' values. The tour's first figure shows the Neyman–Pearson region
on the two sampling distributions; the second simulates the three statistics under the null against the $\chi^2_1$
density.

## 12. Connections

- Tests, power and interval inversion come from <Ref to="math/statistics/confidence-and-testing">confidence and
  testing</Ref>.
- Wilks, Wald and score all follow from <Ref to="math/statistics/mle-asymptotics">MLE asymptotics</Ref>, and the score
  test is weighted by <Ref to="math/statistics/fisher-information">Fisher information</Ref>.
- The likelihood ratio is the evidence measure of <Ref to="math/statistics/likelihood">likelihood</Ref>.
- Deviance tests in <Ref to="math/statistics/glms-in-practice">GLMs</Ref> are LR tests; the sequential version is in
  [sequential testing](/math/statistics/sequential-testing/), and change-point tests are LR tests with a nuisance
  parameter ([change-point detection](/math/statistics/change-point-detection/)).

## Further reading

- Casella and Berger, *Statistical Inference*, §8.2–8.3 and 10.3: the lemma, LR tests and the asymptotic trinity, with
  many exercises.
- Wasserman, *All of Statistics*, ch. 10: the compact version.
- Lehmann and Romano, *Testing Statistical Hypotheses*: the full theory of optimal tests.
- Wilks (1938): the theorem in three pages.

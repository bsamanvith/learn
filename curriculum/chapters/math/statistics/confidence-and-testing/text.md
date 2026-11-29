# Confidence intervals and hypothesis tests

A number estimated from data is one draw from a distribution of numbers you could have got. Statistics
turns that into two kinds of honest statement. A **confidence interval** is a range built by a
procedure that captures the true value in a stated fraction of repeated experiments. A
**hypothesis test** asks whether the data would be surprising if there were no effect. This
chapter builds both from the sampling distribution of an estimator, proves why they work (the $t$
distribution, the uniformity of p-values, the Neyman–Pearson lemma, Benjamini–Hochberg), and
spends time on the ways they mislead, because in machine learning they mislead often.

## 1. Hook: is model A really better?

Two models answer the same 500 benchmark questions. Model A gets 410 right (82.0%), model B 398
(79.6%). Before reading on, decide: how sure are you that A would beat B on another 500 questions
of the same kind?

Treat the two accuracies as independent estimates and the standard error of the difference is
$\sqrt{0.82\cdot0.18/500 + 0.796\cdot0.204/500} = 0.0249$, as large as the 0.024 lead, so the
p-value is 0.34. But they answered the *same* questions. On 452 of them the two models agree, and
those say nothing about which is better. On the other 48, A alone was right 30 times and B alone 18.
The paired analysis has standard error 0.0138 and p-value 0.08 (exactly 0.11 by a binomial test on
the 48). That's sharper, but still not convincing. Section 4(a) works through it.

## 2. Intuition: the spread of an estimate, and inverting it

Imagine rerunning the whole experiment many times. Each run gives a different $\bar X$, and their
histogram is the **sampling distribution**. You never see it, but you can compute it: by the
<Ref to="math/probability/limit-theorems">central limit theorem</Ref>, $\bar X$ is close to
$N(\mu, \sigma^2/n)$. So in 95% of runs, $\bar X$ lands within $1.96\,\sigma/\sqrt n$ of $\mu$.

Now flip the sentence around. If $\bar X$ is within $1.96\,\sigma/\sqrt n$ of $\mu$, then $\mu$
is within $1.96\,\sigma/\sqrt n$ of $\bar X$. So the interval $\bar X \pm 1.96\,\sigma/\sqrt n$
contains $\mu$ in 95% of runs. The probability belongs to the *procedure*. Once you've computed
$[9.84, 10.56]$, $\mu$ is either in it or not. A test reverses the question. Suppose $\mu$ had some
specific value $\mu_0$: would an $\bar X$ this far away be rare? If so, doubt $\mu_0$.

Everything else in the chapter refines these two moves: what to do when $\sigma$ is unknown, when
the normal approximation is poor, when there are many questions at once, and how much data you
need before you start.

## 3. Definition: standard errors, intervals, tests, power

Let $X_1, \dots, X_n$ be data from a model with parameter $\theta$, and $\hat\theta$ an estimator
(see <Ref to="math/statistics/choosing-a-loss">choosing a loss</Ref> for where estimators come
from).

- The **standard error** of $\hat\theta$ is its standard deviation across repetitions,
  $\operatorname{se}(\hat\theta) = \sqrt{\operatorname{Var}\hat\theta}$. For a mean it is
  $\sigma/\sqrt n$, estimated by $S/\sqrt n$ with $S^2 = \frac1{n-1}\sum_i(X_i - \bar X)^2$. For a
  maximum-likelihood estimate it is about $1/\sqrt{I_n(\hat\theta)}$, the inverse square root of
  the observed information (the curvature of the log-likelihood, from
  <Ref to="math/statistics/likelihood">likelihood</Ref>).
- A **$1 - \alpha$ confidence interval** is a pair of statistics $L(X) \le U(X)$ with
  $P_\theta\big(L(X) \le \theta \le U(X)\big) \ge 1 - \alpha$ for every $\theta$. This probability
  is the **coverage**.
- A **pivot** is a function $Q(X, \theta)$ whose distribution doesn't depend on $\theta$. For
  example, $(\bar X - \mu)/(S/\sqrt n)$ for Gaussian data. Solving $q_{\alpha/2} \le Q \le q_{1-\alpha/2}$
  for $\theta$ gives an interval.
- A **test** of $H_0: \theta \in \Theta_0$ against $H_1: \theta \in \Theta_1$ is a rule that rejects
  $H_0$ when a statistic $T(X)$ falls in a rejection region. Its **size** is
  $\sup_{\theta \in \Theta_0} P_\theta(\text{reject})$. Its **power** at $\theta \in \Theta_1$ is
  $P_\theta(\text{reject})$.
- The **p-value** of an observed $t$ is $p = \sup_{\theta\in\Theta_0}P_\theta(T \ge t)$, the
  smallest level at which the data would lead to rejection.
- Rejecting a true null is a **type I error**, and its rate is at most $\alpha$. Failing to reject
  a false null is a **type II error**, with rate $\beta$, so power is $1 - \beta$.

| | $H_0$ true | $H_0$ false |
|---|---|---|
| reject | type I error (rate $\le \alpha$) | correct: power $1 - \beta$ |
| don't reject | correct | type II error (rate $\beta$) |

## 4. Worked examples

### (a) Comparing two models, unpaired and paired

Score each question $i$ as $A_i, B_i \in \{0, 1\}$ and let $D_i = A_i - B_i \in \{-1, 0, 1\}$. The
quantity of interest is $\mathbb E D = p_A - p_B$, estimated by $\bar D = 0.024$. As
<Ref to="math/probability/joint-and-conditional">joint distributions</Ref> showed,

$$\operatorname{Var} D = \operatorname{Var} A + \operatorname{Var} B - 2\operatorname{Cov}(A, B).$$

The **unpaired** analysis drops the covariance term. That gives
$\operatorname{se} = \sqrt{(0.1476 + 0.1624)/500} = 0.0249$, $z = 0.96$, $p = 0.34$, and a 95%
interval of $(-0.025, 0.073)$. But the two models agree on 90% of questions, so $A$ and $B$ are
strongly positively correlated.

The **paired** analysis uses the sample variance of the $D_i$ directly. 30 of them are $+1$, 18 are
$-1$ and 452 are 0, so $S_D = 0.309$, $\operatorname{se} = 0.309/\sqrt{500} = 0.0138$, $z = 1.74$,
$p = 0.083$, and the interval is $(-0.003, 0.051)$.

Conditional on the 48 discordant questions, under $H_0$ each is equally likely to favour A or B. So
the count favouring A is $\text{Binomial}(48, \tfrac12)$, and $P(|\text{count} - 24| \ge 6) = 0.111$
exactly. This is **McNemar's test**, and its $\chi^2$ form $(30-18)^2/48 = 3.0$ gives $p = 0.083$.

The paired analysis is the correct one, and it is twice as precise. Even so, the data don't
establish that A is better.

### (b) Zero errors in 20 trials

A system passes 20 of 20 tests. What can you say about its failure rate $p$? The Wald interval
$\hat p \pm 1.96\sqrt{\hat p(1-\hat p)/n}$ is $[0, 0]$, which is absurd. Use the exact
calculation instead: $P(\text{0 failures}) = (1-p)^{20}$, so the values of $p$ not rejected at 5%
are those with $(1-p)^{20} \ge 0.05$, i.e. $p \le 1 - 0.05^{1/20} = 0.139$.

The **rule of three** approximates this. Since $(1-p)^n \approx e^{-np}$, the bound is
$p \le \ln 20/n \approx 3/n = 0.15$. The Wilson interval, which inverts the score test, gives
$[0, 0.161]$. Twenty clean runs only rule out a failure rate above about one in seven.

### (c) Eight measurements and Student's $t$

The data are 9.8, 10.4, 10.1, 9.6, 10.9, 10.3, 9.9 and 10.6, so $\bar x = 10.200$, $s = 0.434$ and
$s/\sqrt 8 = 0.1535$. With 7 degrees of freedom $t^\ast = 2.365$, and the 95% interval is
$10.200 \pm 0.363 = (9.837, 10.563)$. Using 1.96 instead would give $(9.899, 10.501)$, which covers
only 91% of the time at $n = 8$ (simulated: 0.910 against 0.950 for $t$).

To test $\mu = 10$: $t = 0.2/0.1535 = 1.30$, and the two-sided $p = 0.234$. The value 10 is inside
the interval, as it must be when $p > 0.05$.

### (d) How big a benchmark?

You want to detect 82% against 80% accuracy with $\alpha = 0.05$ and power 0.8. Scored
independently, the variance of a difference per question is
$0.8\cdot0.2 + 0.82\cdot0.18 = 0.3076$, so

$$n = \frac{(z_{0.975} + z_{0.8})^2\cdot 0.3076}{0.02^2} = \frac{(1.960 + 0.842)^2 \cdot 0.3076}{0.0004} = 6{,}036 \text{ questions per model.}$$

Paired, with 10% of questions discordant, $\operatorname{Var} D = 0.10 - 0.02^2$ and $n = 1{,}954$.
The 500-question benchmark of the hook had power only 0.12 against this effect (unpaired).

## 5. Faded example

A one-sided $z$-test of $H_0: \mu = 0$ against $\mu > 0$ with known $\sigma = 1$ rejects when
$\sqrt n\,\bar X > 1.645$. Suppose the truth is $\mu = 0.3$.

1. Under the truth, $\sqrt n\,\bar X \sim N(0.3\sqrt n, 1)$, so the power is
   $P(N(0.3\sqrt n, 1) > 1.645) = \Phi(0.3\sqrt n - 1.645)$.
2. At $n = 25$: $\Phi(1.5 - 1.645) = \Phi(-0.145) = 0.442$. At $n = 100$: $\Phi(1.355) = 0.912$.
3. For power 0.8, set $0.3\sqrt n - 1.645 = z_{0.8} = 0.842$, giving $n = (2.487/0.3)^2 = \_\_\_$.
4. Your turn: what $n$ gives power 0.9? ($z_{0.9} = 1.282$.)

<details><summary>Answers</summary>

3: $n = 68.7$, so 69. 4: $n = ((1.645 + 1.282)/0.3)^2 = 95.2$, so 96.

</details>

## 6. Quick checks

1. Why does the confidence interval for a mean shrink like $1/\sqrt n$ and not $1/n$?
2. A 95% interval for a difference excludes 0. What can you say about the two-sided p-value for "no difference"?
3. Why does "$\bar x \pm 1.96\,s/\sqrt n$" under-cover at $n = 5$?
4. What is the distribution of the p-value when the null is true and $T$ is continuous?
5. Name the two quantities that, with $\alpha$, determine the power of a $z$-test.
6. Twenty independent true nulls are each tested at 0.05. What's the chance of at least one rejection?

<details><summary>Answers</summary>

1. Variances of independent terms add, so $\operatorname{Var}\bar X = \sigma^2/n$ and the standard deviation is $\sigma/\sqrt n$.
2. $p < 0.05$: the interval is exactly the set of values not rejected at level 0.05.
3. $S$ is a noisy estimate of $\sigma$, and dividing by it fattens the tails: $(\bar X - \mu)/(S/\sqrt n) \sim t_4$, whose 97.5% point is 2.78, not 1.96.
4. Uniform on $[0, 1]$.
5. The standardised effect $\delta/\sigma$ and the sample size $n$, through $\delta\sqrt n/\sigma$.
6. $1 - 0.95^{20} = 0.64$.

</details>

## 7. Theory: sampling distributions, pivots and optimal tests

### The sampling distribution of a Gaussian sample

**Theorem.** If $X_1, \dots, X_n \overset{\text{iid}}{\sim} N(\mu, \sigma^2)$, then (i)
$\bar X \sim N(\mu, \sigma^2/n)$, (ii) $(n-1)S^2/\sigma^2 \sim \chi^2_{n-1}$, (iii) $\bar X$ and $S^2$
are independent, and therefore (iv) $T = (\bar X - \mu)/(S/\sqrt n) \sim t_{n-1}$.

*Proof.* Let $Z_i = (X_i - \mu)/\sigma$, so $Z \sim N(0, I_n)$. Choose an orthogonal matrix $Q$
whose first row is $(1, \dots, 1)/\sqrt n$, and let $Y = QZ$. A standard Gaussian vector is
rotation-invariant: $Y \sim N(0, QQ^\top) = N(0, I_n)$, so $Y_1, \dots, Y_n$ are independent
$N(0, 1)$. Now $Y_1 = \sqrt n\,\bar Z$, and since $Q$ preserves length,

$$\sum_{i=2}^n Y_i^2 = \sum_{i=1}^n Z_i^2 - n\bar Z^2 = \sum_{i=1}^n (Z_i - \bar Z)^2 = \frac{(n-1)S^2}{\sigma^2}.$$

So $(n-1)S^2/\sigma^2$ is a sum of $n-1$ independent squared standard Gaussians, which is
$\chi^2_{n-1}$, and it depends only on $Y_2, \dots, Y_n$, while $\bar X$ depends only on $Y_1$.
That proves (i)–(iii). For (iv), write
$T = \sqrt n\,\bar Z / \sqrt{(n-1)S^2/\sigma^2/(n-1)}$. It is a standard Gaussian divided by the
square root of an independent $\chi^2_{n-1}/(n-1)$, which is the definition of $t_{n-1}$. $\square$

The $t_\nu$ density is $\propto (1 + t^2/\nu)^{-(\nu+1)/2}$. Its tails are polynomial, so it is
heavier than the Gaussian, and it tends to $N(0, 1)$ as $\nu \to \infty$ because
$S \to \sigma$. For non-Gaussian data, (iv) holds approximately for large $n$. By the CLT and
Slutsky's lemma, $(\bar X - \mu)/(S/\sqrt n) \to N(0, 1)$ in distribution whenever
$\sigma^2 < \infty$.

### Confidence intervals by pivots and by inverting tests

**Pivot method.** If $Q(X, \theta)$ is a pivot with $P(a \le Q \le b) = 1 - \alpha$, then
$C(X) = \{\theta : a \le Q(X, \theta) \le b\}$ has coverage exactly $1 - \alpha$ for every
$\theta$. The $t$-interval comes from the pivot $T$ above.

**Duality.** Suppose that for each $\theta_0$ you have a level-$\alpha$ test of
$H_0: \theta = \theta_0$, with acceptance region $A(\theta_0)$, so that
$P_{\theta_0}(X \in A(\theta_0)) \ge 1 - \alpha$. Then $C(X) = \{\theta_0 : X \in A(\theta_0)\}$
is a $1-\alpha$ confidence set, because

$$P_\theta(\theta \in C(X)) = P_\theta(X \in A(\theta)) \ge 1 - \alpha.$$

Conversely, every confidence set gives tests: reject $\theta_0$ when $\theta_0 \notin C(X)$.

**Wald against Wilson for a proportion.** For $k$ successes in $n$ trials, the Wald interval plugs
$\hat p$ into the standard error. The Wilson interval instead inverts the score test, accepting
$p_0$ when $|\hat p - p_0| \le z\sqrt{p_0(1-p_0)/n}$. Squaring gives a quadratic in $p_0$ whose
roots are

$$\frac{\hat p + \frac{z^2}{2n}}{1 + \frac{z^2}{n}} \;\pm\; \frac{z}{1 + \frac{z^2}{n}}\sqrt{\frac{\hat p(1-\hat p)}{n} + \frac{z^2}{4n^2}} .$$

This interval is pulled toward $\tfrac12$ and never has zero width. The exact coverages, from
summing the binomial, are:

| $n$, $p$ | 20, 0.5 | 20, 0.1 | 20, 0.05 | 100, 0.05 | 100, 0.01 | 1000, 0.01 |
|---|---|---|---|---|---|---|
| Wald | 0.959 | 0.876 | **0.639** | 0.877 | **0.633** | 0.927 |
| Wilson | 0.959 | 0.957 | 0.925 | 0.966 | 0.921 | 0.964 |

The Wald interval needs $np(1-p)$ to be large, and that fails exactly in the regime ML cares
about: rare errors, rare classes, high accuracies.

**Likelihood intervals.** For a smooth model,
$\hat\theta \approx N(\theta, I_n(\theta)^{-1})$, so $\hat\theta \pm z/\sqrt{I_n(\hat\theta)}$ is
the Wald interval of any MLE. The likelihood-ratio interval
$\{\theta : 2(\ell(\hat\theta) - \ell(\theta)) \le \chi^2_{1, 1-\alpha}\}$ inverts the LR test
below. It respects the parameter's range and is invariant to reparametrisation.

### Tests and p-values

**Lemma (p-values are uniform under the null).** Suppose $T$ has a continuous distribution function
$F$ under a simple null, and $p = 1 - F(T)$. Then $P_{H_0}(p \le u) = u$ for every $u \in [0, 1]$.

*Proof.* For continuous $F$, $F(T)$ is uniform: $P(F(T) \le v) = v$. This is the probability
integral transform, because $\{F(T) \le v\}$ is $\{T \le t_v\}$ up to a null set, where
$F(t_v) = v$. So $P(p \le u) = P(F(T) \ge 1-u) = u$. $\square$

For a discrete $T$, the same argument gives $P(p \le u) \le u$ ("super-uniform"). Either way,
rejecting when $p \le \alpha$ has size at most $\alpha$. When the null is false, p-values pile up
near 0. How fast they do is the power.

**What a p-value is not.** It is not $P(H_0 \mid \text{data})$. By Bayes' rule, that also needs the
prior $P(H_0)$ and the distribution of $p$ under $H_1$. If 10% of tested hypotheses are real and the
power is 0.8, then

$$P(H_0 \mid p \le 0.05) = \frac{0.9 \cdot 0.05}{0.9 \cdot 0.05 + 0.1 \cdot 0.8} = 0.36.$$

**Likelihood-ratio tests and Wilks' theorem.** For nested models, let

$$\lambda = 2\big(\sup_\Theta \ell - \sup_{\Theta_0}\ell\big).$$

Under regularity conditions and $H_0$, $\lambda \to \chi^2_k$ in distribution, where $k$ is the
difference in the number of free parameters. In one dimension, expand $\ell$ to second order around
$\hat\theta$: $\lambda \approx I_n(\hat\theta)(\hat\theta - \theta_0)^2$, which is the square of an
approximately standard Gaussian.

Example: 60 heads in 100 tosses. Then $\lambda = 2[60\ln 1.2 + 40\ln 0.8] = 4.03$, $p = 0.045$. The
score test gives $z^2 = 4.00$, $p = 0.046$, and the exact binomial gives $p = 0.057$.

### Errors, power and Neyman–Pearson

**Neyman–Pearson lemma.** Test $H_0: X \sim f_0$ against $H_1: X \sim f_1$. Let
$\phi^\ast(x) = \mathbf 1\{f_1(x) > k f_0(x)\}$, with $k$ chosen so that
$\mathbb E_0\phi^\ast = \alpha$. Then every test $\phi$ (with values in $[0, 1]$) that has
$\mathbb E_0\phi \le \alpha$ satisfies $\mathbb E_1\phi \le \mathbb E_1\phi^\ast$. The
likelihood-ratio test is the most powerful test of its size.

*Proof.* Pointwise, $(\phi^\ast - \phi)(f_1 - k f_0) \ge 0$. Where $f_1 > kf_0$ we have
$\phi^\ast = 1 \ge \phi$, and where $f_1 \le k f_0$ we have $\phi^\ast = 0 \le \phi$. Integrating,

$$\mathbb E_1\phi^\ast - \mathbb E_1\phi \;\ge\; k\big(\mathbb E_0\phi^\ast - \mathbb E_0\phi\big) \;\ge\; k(\alpha - \alpha) = 0 . \qquad\square$$

Example: $N(0, 1)$ against $N(1, 1)$ with $n = 9$. The likelihood ratio is increasing in $\bar x$,
so the best test rejects when $\bar x > 1.645/3 = 0.548$. Its power is
$P(N(1, 1/9) > 0.548) = 0.912$. Because the cutoff doesn't depend on the alternative mean (as long
as it is above 0), this one test is **uniformly most powerful** against every $\mu > 0$.

**Power of the $z$-test.** If the true effect is $\delta$, then
$Z = \sqrt n(\bar X - \mu_0)/\sigma \sim N(\delta\sqrt n/\sigma, 1)$, and the two-sided test has

$$\text{power} = \Phi\Big(\frac{\delta\sqrt n}{\sigma} - z_{\alpha/2}\Big) + \Phi\Big(-\frac{\delta\sqrt n}{\sigma} - z_{\alpha/2}\Big) \approx \Phi\Big(\frac{\delta\sqrt n}{\sigma} - z_{\alpha/2}\Big).$$

Setting this to $1 - \beta$ gives $n = (z_{\alpha/2} + z_\beta)^2\sigma^2/\delta^2$. The sample size
grows with the inverse square of the effect: half the effect costs four times the data.

### Multiple comparisons

Test $m$ hypotheses, $m_0$ of them true nulls. Let $V$ be the number of false rejections and $R$
the total number of rejections.

**Bonferroni.** Testing each at $\alpha/m$ gives family-wise error
$P(V \ge 1) \le \sum_{i \in H_0} P(p_i \le \alpha/m) \le m_0\alpha/m \le \alpha$, by the
union bound. No independence is needed.

**Benjamini–Hochberg.** Sort the p-values $p_{(1)} \le \dots \le p_{(m)}$, let
$R = \max\{i : p_{(i)} \le qi/m\}$ (0 if none), and reject the $R$ smallest. The **false discovery
rate** is $\mathrm{FDR} = \mathbb E[V/\max(R, 1)]$.

**Theorem.** If the null p-values are independent of each other and of the non-nulls, and uniform,
then $\mathrm{FDR} = m_0 q/m \le q$.

*Proof.* Fix a null $i$. Let $R_i^0$ be the number of rejections when $p_i$ is replaced by 0. This is
a function of the other p-values only, so it is independent of $p_i$.

*Claim:* $\{i \text{ rejected}\} = \{p_i \le qR_i^0/m\}$, and on this event $R = R_i^0$.

- Suppose $i$ is rejected. Then $p_i$ is among the $R$ smallest, so moving it to 0 leaves every
  order statistic $p_{(k)}$ with $k \ge R$ unchanged. The largest $k$ passing the threshold is
  unchanged, so $R_i^0 = R$, and $p_i \le p_{(R)} \le qR/m$.
- Conversely, suppose $p_i \le qr/m$ with $r = R_i^0$. In the modified data the $r$-th smallest
  value, the $(r-1)$-th smallest of the others, is $\le qr/m$. In the original data, the $r$-th
  smallest is at most the larger of that value and $p_i$, so it is also $\le qr/m$. Hence $R \ge r$,
  and $p_i \le qR/m$ is rejected.

Therefore

$$\mathbb E\Big[\frac{\mathbf 1\{i\text{ rejected}\}}{\max(R, 1)}\Big] = \mathbb E\Big[\frac{\mathbf 1\{p_i \le qR_i^0/m\}}{R_i^0}\Big] = \mathbb E\Big[\frac{qR_i^0/m}{R_i^0}\Big] = \frac qm,$$

conditioning on $R_i^0$ and using the uniformity of $p_i$. Summing over the $m_0$ nulls gives
$\mathrm{FDR} = m_0q/m$. $\square$

In the sim with $m = 1000$, 100 real effects of $3\sigma$ and $q = 0.05$:

| | false-error control | power |
|---|---|---|
| unadjusted | 45 false discoveries on average, FDR 0.33 | 0.91 |
| Bonferroni | family-wise error 0.043 | 0.19 |
| BH | FDR 0.046 (theory: 0.045) | 0.61 |

### Going deeper

- **Permutation tests.** Under $H_0$ the group labels are exchangeable. Recompute the statistic over
  all (or many random) relabellings, and the fraction at least as extreme is an exact p-value with
  no distributional assumption. Comparing two models on the same questions with random sign flips
  of the $D_i$ is the paired version.
- **The <a href="/math/statistics/bootstrap/">bootstrap</a>** estimates a sampling distribution by
  resampling the data. It gives intervals for medians, F1 scores and other statistics whose
  standard error has no formula.
- **Berry–Esseen.** The normal approximation behind $z$-intervals has error at most
  $C\rho/(\sigma^3\sqrt n)$ in distribution function. Skewed data, such as rare events, needs
  larger $n$, which is the Wald failure above.
- **Anytime-valid inference.** Peeking breaks fixed-$n$ tests (section 8). Use a nonnegative
  martingale $M_t$ with $M_0 = 1$ under $H_0$ (a likelihood ratio, say). **Ville's inequality**
  $P(\sup_t M_t \ge 1/\alpha) \le \alpha$ gives a test you may check after every observation and
  stop whenever you like. These "e-processes" now underlie sequential A/B testing.
- **Credible against confidence.** A Bayesian 95% credible interval has posterior probability 0.95
  given the data. A confidence interval has coverage 0.95 over repetitions. For a Gaussian mean with
  a flat prior the two coincide. With strong priors, or near a boundary, they differ.
- **Conformal prediction** turns any model's residuals on held-out data into prediction sets with
  guaranteed finite-sample coverage. It relies on exchangeability, the same idea as the permutation
  test.

## 8. Pitfalls

- **"There is a 95% probability that $\mu$ is in $[9.84, 10.56]$."** Not in the frequentist
  sense: $\mu$ is fixed. The 95% describes the procedure.
- **"$p = 0.03$, so the null has a 3% chance of being true."** No. See the base-rate calculation:
  with low prior plausibility or low power, most significant results can be false.
- **"Not significant, so there's no effect."** Absence of evidence is not evidence of absence when
  power is low. The hook's 500-question comparison had power 0.12 against a 2-point gap. Report the
  interval, which shows what effects remain plausible.
- **Peeking and optional stopping.** Testing a null A/B experiment after every 10 users up to
  1,000 and stopping at the first $p < 0.05$ gives a false-positive rate of 0.37 (simulated). Even
  two looks give 0.083. Fix $n$ in advance, use a corrected sequential design, or use anytime-valid
  methods.
- **Forking paths.** Choosing the metric, the subset or the outlier rule after seeing the data is
  multiple testing that nobody counts. A leaderboard where many models are tuned against one test
  set is the same problem at scale.
- **Unpaired analysis of paired data.** In the hook this doubled the standard error. When two models
  answer the same questions, always analyse the per-question differences (see
  <Ref to="ml/classical/evaluating-classifiers">evaluating classifiers</Ref>).
- **Statistical against practical significance.** With $10^6$ users a 0.01% lift can be
  "significant". The interval tells you whether the effect is big enough to matter.

## 9. Simulation

[`sims/confidence_and_testing.py`](sims/confidence_and_testing.py) recomputes every number above:
- the hook, unpaired, paired, McNemar and exact;
- the exact coverage table for Wald and Wilson;
- the zero-failure bounds, the $t$ interval and its simulated coverage against the 1.96 version;
- the sample sizes and the faded-example powers;
- the uniformity of null p-values;
- the peeking simulation with 1 to 100 looks;
- the multiple-testing comparison with 1,000 tests;
- the Neyman–Pearson and Wilks examples, and the numbers in the exercises.

It runs in about two seconds.

## 12. Connections

- ← The sampling distribution is the <Ref to="math/probability/limit-theorems">CLT</Ref>, and
  standard errors of MLEs come from <Ref to="math/statistics/likelihood">likelihood</Ref> (the
  Fisher information).
- ← Paired comparisons need the variance of a difference, from
  <Ref to="math/probability/joint-and-conditional">joint distributions</Ref>. Estimators themselves
  come from <Ref to="math/statistics/choosing-a-loss">choosing a loss</Ref>.
- → <Ref to="ml/classical/evaluating-classifiers">Evaluating classifiers</Ref> and
  <a href="/ml/llm/evaluation/">LLM evaluation</a> are this chapter applied to accuracy, F1 and
  benchmark scores.
- → The <a href="/math/statistics/bootstrap/">bootstrap</a> gives intervals when no formula exists.
  <a href="/math/statistics/causal-inference/">Causal inference</a> uses tests on randomised
  experiments.
- ↔ The base-rate argument is Bayes' rule from
  <a href="/math/probability/conditional-probability/">conditional probability</a>. The Bayesian
  alternative to intervals is in <a href="/math/statistics/bayes-and-map/">Bayes and MAP</a>.

## Further reading

- Wasserman, *All of Statistics*, ch. 6 and 10: intervals, Wald and LR tests, permutation tests and
  the FDR, all in a few dozen pages.
- Casella and Berger, *Statistical Inference*, ch. 8–9: Neyman–Pearson, uniformly most powerful
  tests, and building intervals by inverting tests.
- Brown, Cai and DasGupta, "Interval estimation for a binomial proportion", *Statistical Science*
  16 (2001): the paper that showed how erratic the Wald interval's coverage is.
- Benjamini and Hochberg, "Controlling the false discovery rate", *J. R. Statist. Soc. B* 57
  (1995).

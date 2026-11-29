# The law of large numbers and the central limit theorem

Probability makes almost no promises about a single draw. It makes very strong promises about
averages of many draws. This chapter proves the two strongest: the average of independent draws
converges to the mean (the **law of large numbers**), and its error, magnified by $\sqrt n$, has a
Gaussian shape that doesn't depend on what was drawn (the **central limit theorem**). Along the way
we need two inequalities, Markov's and Chebyshev's, and three precise meanings of "converges".

## 1. Hook: a bet on 10,000 coin flips

A fair coin is tossed 10,000 times. You win if the number of heads $H$ is between 4,900 and 5,100.
Before reading on, guess your chance of winning.

The window holds 201 of the 10,001 possible counts, about 2%. But the counts near 5,000 are where
nearly all the probability is: the exact answer is $P(4900 \le H \le 5100) = 0.9556$. We'll get
this number three ways, a crude guaranteed bound (0.75), a Gaussian approximation (0.956), and the
exact binomial sum, and see why the second is so good.

## 2. Intuition: errors cancel, but only like a square root

Write $H = X_1 + \dots + X_n$ with $X_i = 1$ for heads and 0 for tails. Each term has mean $\tfrac12$
and variance $\tfrac14$. If you add $n$ independent terms, their **means add** to $n/2$ and their
**variances add** to $n/4$, so the standard deviation is only $\sqrt n/2$. Here that's 50: the count
typically misses $5{,}000$ by a few dozen, and the window is two standard deviations wide each side.

Variances add because independent errors partly cancel. If every flip pushed in the same direction,
the spread would grow like $n$. Independent pushes in random directions grow like $\sqrt n$, the
distance covered by a random walk. Divide by $n$ and the **average** has spread
$\sigma/\sqrt n \to 0$, which is the law of large numbers. Multiply that error by $\sqrt n$ instead
and it stays of size $\sigma$; the central limit theorem says what shape it has.

> 🎛 **Play:** in the tour, the running-means figure draws 40 independent sequences at once. Each
> line settles into the band (the strong law). Switch to Cauchy draws, which have no mean, and watch
> the law fail.

The intuition has limits. "Errors cancel" needs independence (or at least weak dependence) and
finite variance. Without either, both theorems can fail, and §8 shows how.

## 3. Definition: the sample mean and three modes of convergence

Throughout, $X_1, X_2, \dots$ are random variables on one probability space, and

$$
S_n = \sum_{i=1}^n X_i, \qquad \bar X_n = \frac{S_n}{n}.
$$

"i.i.d." means independent and identically distributed. When they exist, $\mu = \mathbb E X_1$ and
$\sigma^2 = \operatorname{Var} X_1$.

A sequence $Y_n$ can approach $Y$ in three standard senses:

- **Almost surely** ($Y_n \xrightarrow{\text{a.s.}} Y$): $P(\{\omega : Y_n(\omega) \to Y(\omega)\}) = 1$.
- **In probability** ($Y_n \xrightarrow{P} Y$): for every $\varepsilon > 0$, $P(|Y_n - Y| > \varepsilon) \to 0$.
- **In distribution** ($Y_n \xrightarrow{d} Y$): $F_{Y_n}(y) \to F_Y(y)$ at every $y$ where $F_Y$ is continuous.

The first is about each sample path, the second about each fixed large $n$, and the third only about
the laws (the $Y_n$ need not even be defined on the same space). The theorems we prove are:

| Theorem | Hypothesis | Conclusion |
|---|---|---|
| Weak law (WLLN) | i.i.d., $\sigma^2 < \infty$ | $\bar X_n \xrightarrow{P} \mu$ |
| Strong law (SLLN) | i.i.d., $\mathbb E\lvert X_1\rvert < \infty$ | $\bar X_n \xrightarrow{\text{a.s.}} \mu$ |
| Central limit theorem | i.i.d., $0 < \sigma^2 < \infty$ | $\sqrt n(\bar X_n - \mu)/\sigma \xrightarrow{d} N(0,1)$ |

We prove the WLLN as stated, the SLLN under a finite fourth moment, and the CLT when the moment
generating function exists near 0. The general cases are sketched in "Going deeper".

## 4. Worked examples

### (a) The coin bet, three ways

$H \sim \text{Binomial}(10000, \tfrac12)$, with $\mathbb E H = 5000$ and $\operatorname{sd}(H) = 50$.

- **Chebyshev** (proved in §7): the event $|H - 5000| \le 100$ is the same as $|H - 5000| < 101$,
  and $P(|H - 5000| \ge 101) \le (50/101)^2 = 0.245$. So you win with probability **at least 0.755**,
  using nothing but the variance.
- **CLT**: $H$ takes integer values, so treat the window as $[4899.5, 5100.5]$ (the continuity
  correction). Standardising, $P(|Z| \le 100.5/50) = \Phi(2.01) - \Phi(-2.01) = \mathbf{0.9556}$.
- **Exact**: $\sum_{h=4900}^{5100}\binom{10000}{h}2^{-10000} = 0.9556$ to four places. A simulation
  of 200,000 runs of the bet gives 0.9553.

### (b) How big should a poll be?

A fraction $p$ of voters support a measure. You ask $n$ at random and report $\bar X_n$. How large
must $n$ be so that $|\bar X_n - p| \le 0.03$ with probability at least 0.95, whatever $p$ is?

Each answer has variance $p(1-p) \le \tfrac14$.

- **Chebyshev:** $P(|\bar X_n - p| > 0.03) \le \frac{1/4}{n \cdot 0.03^2}$. Setting this to 0.05 gives
  $n \ge 5{,}556$.
- **CLT:** $P(|\bar X_n - p| \le 0.03) \approx P\big(|Z| \le 0.03\sqrt n/\tfrac12\big)$, and this is 0.95
  when $0.06\sqrt n = 1.96$, that is $n \ge 1{,}068$. Simulating 20,000 polls of 1,068 people with
  $p = \tfrac12$ gives coverage 0.953.

That's why national polls ask about a thousand people, and why the population size never enters.

### (c) Monte Carlo $\pi$

Throw $n$ uniform points in the unit square and count the fraction inside the quarter disc
$x^2 + y^2 < 1$; four times that fraction estimates $\pi$. Each throw contributes
$Y = 4 \cdot \mathbf 1\{\text{inside}\}$, a scaled Bernoulli$(\pi/4)$ with standard deviation
$4\sqrt{(\pi/4)(1 - \pi/4)} = 1.642$. The standard error is $1.642/\sqrt n$:

| $n$ | estimate (one run) | standard error |
|---|---|---|
| 100 | 3.24000 | 0.164 |
| 10,000 | 3.13160 | 0.0164 |
| 1,000,000 | 3.14316 | 0.00164 |

Each extra digit costs a factor of 100 in samples.

## 5. Faded example

A server handles 100 requests in a row. Each takes an independent Exponential(1) time in
milliseconds, so mean 1 and standard deviation 1. Estimate $P(\text{total} > 110)$.

1. The total $S$ has mean ___ and standard deviation ___.
2. Standardise: $P(S > 110) = P\big(Z > \_\_\_\big)$.
3. The CLT gives approximately ___.
4. The exact law of $S$ is Gamma$(100, 1)$. Is the CLT answer too big or too small, and why?

<details><summary>Answers</summary>

1. Mean 100, standard deviation $\sqrt{100} = 10$.
2. $P(Z > (110 - 100)/10) = P(Z > 1)$.
3. $1 - \Phi(1) = 0.1587$.
4. The exact tail is 0.1583, a hair smaller. The Gamma law is right-skewed (skewness $2/\sqrt{100} = 0.2$),
   which puts slightly more mass just above the mean and a longer far tail; at one standard deviation the
   two effects nearly cancel. Chebyshev, by contrast, gives the useless bound $\le 1$ at one standard deviation.

</details>

## 6. Quick checks

1. $X \ge 0$ with $\mathbb E X = 3$. What can you say about $P(X \ge 12)$?
2. What is $\operatorname{Var}\bar X_n$ for i.i.d. draws with variance $\sigma^2$?
3. Which mode of convergence does the CLT assert?
4. By what factor must $n$ grow to halve a Monte Carlo error?

<details><summary>Answers</summary>

1. At most $3/12 = 0.25$ (Markov).
2. $\sigma^2/n$.
3. Convergence in distribution.
4. Four.

</details>

## 7. Theory: inequalities, the two laws and the CLT

### Markov and Chebyshev

**Theorem (Markov).** If $X \ge 0$ and $a > 0$, then $P(X \ge a) \le \mathbb E X / a$.

*Proof.* Pointwise, $a\,\mathbf 1\{X \ge a\} \le X$: if $X \ge a$ the left side is $a \le X$, and
otherwise it is $0 \le X$. Take expectations: $a\,P(X \ge a) \le \mathbb E X$. ∎

**Theorem (Chebyshev).** If $\operatorname{Var} X = \sigma^2 < \infty$ and $k > 0$, then
$P(|X - \mu| \ge k\sigma) \le 1/k^2$.

*Proof.* Apply Markov to $(X - \mu)^2 \ge 0$ with $a = k^2\sigma^2$:
$P(|X - \mu| \ge k\sigma) = P((X-\mu)^2 \ge k^2\sigma^2) \le \sigma^2/(k^2\sigma^2)$. ∎

**Both are sharp.** For $k \ge 1$, let $X$ take values $-k, 0, k$ with probabilities
$\frac1{2k^2}, 1 - \frac1{k^2}, \frac1{2k^2}$. Then $\mu = 0$, $\sigma^2 = 1$ and
$P(|X| \ge k) = 1/k^2$ exactly. So no inequality using only the mean and variance can do better.
The tour's "worst case" button is this law with $k = 2$. (Concentration inequalities do better by
using more than the variance; see <Ref to="math/probability/concentration">concentration</Ref>.)

The same trick, Markov applied to a well-chosen function $g(X)$, gives
$P(X \ge a) \le \mathbb E g(X)/g(a)$ for any increasing $g \ge 0$. With $g(x) = e^{\lambda x}$ this is
the Chernoff method, the starting point of the next chapter.

### The weak law

**Theorem (WLLN, $L^2$ version).** If $X_1, X_2, \dots$ are pairwise uncorrelated with common mean $\mu$
and variances at most $\sigma^2 < \infty$, then $\bar X_n \xrightarrow{P} \mu$. Quantitatively,
$P(|\bar X_n - \mu| \ge \varepsilon) \le \sigma^2/(n\varepsilon^2)$.

*Proof.* Uncorrelated terms have additive variance:
$\operatorname{Var} S_n = \sum_i \operatorname{Var} X_i + 2\sum_{i<j}\operatorname{Cov}(X_i, X_j) \le n\sigma^2$.
So $\operatorname{Var}\bar X_n \le \sigma^2/n$, and Chebyshev with $k\sigma$ replaced by $\varepsilon$ finishes. ∎

Independence was used only through zero covariances. The <Ref to="math/probability/random-variables">random variables</Ref>
chapter met the same computation as "the variance of a mean shrinks like $1/n$".

### The strong law

The weak law says the bad event $\{|\bar X_n - \mu| \ge \varepsilon\}$ becomes rare. The strong law
says that, almost surely, only finitely many of these bad events happen. The tool for "only finitely
many" is:

**Lemma (Borel–Cantelli).** Let $A_1, A_2, \dots$ be events and $\{A_n \text{ i.o.}\} = \bigcap_{m}\bigcup_{n \ge m}A_n$
the event that infinitely many occur.

1. If $\sum_n P(A_n) < \infty$, then $P(A_n \text{ i.o.}) = 0$.
2. If the $A_n$ are independent and $\sum_n P(A_n) = \infty$, then $P(A_n \text{ i.o.}) = 1$.

*Proof.* (1) For every $m$, $\{A_n \text{ i.o.}\} \subseteq \bigcup_{n\ge m}A_n$, so by the union bound
$P(A_n \text{ i.o.}) \le \sum_{n \ge m}P(A_n)$, the tail of a convergent series, which tends to 0.

(2) The complement is $\bigcup_m\bigcap_{n \ge m}A_n^c$. For fixed $m$ and any $N > m$, independence
and $1 - x \le e^{-x}$ give
$P\big(\bigcap_{n=m}^{N}A_n^c\big) = \prod_{n=m}^N(1 - P(A_n)) \le \exp\big(-\sum_{n=m}^N P(A_n)\big) \to 0$
as $N \to \infty$. So each $\bigcap_{n\ge m}A_n^c$ has probability 0, and so does their countable union. ∎

**Theorem (SLLN with a fourth moment).** If $X_i$ are i.i.d. with $\mathbb E X_1^4 < \infty$, then
$\bar X_n \xrightarrow{\text{a.s.}} \mu$.

*Proof.* Replace $X_i$ by $X_i - \mu$, so $\mu = 0$. Expand
$\mathbb E S_n^4 = \sum_{i,j,k,l}\mathbb E[X_iX_jX_kX_l]$. Any term with an index appearing exactly once
vanishes, by independence and $\mathbb E X_i = 0$. What remains are the $n$ terms $\mathbb E X_i^4$ and
the $3n(n-1)$ terms $\mathbb E X_i^2X_j^2$ with $i \ne j$ (choose which two of the four slots match). So

$$
\mathbb E S_n^4 = n\,\mathbb E X_1^4 + 3n(n-1)\sigma^4 \le Cn^2 .
$$

Markov applied to $S_n^4$: $P(|\bar X_n| \ge \varepsilon) = P(S_n^4 \ge n^4\varepsilon^4) \le C/(n^2\varepsilon^4)$,
which is summable. By Borel–Cantelli (1), almost surely $|\bar X_n| \ge \varepsilon$ only finitely often.
Take $\varepsilon = 1/k$ for $k = 1, 2, \dots$; a countable intersection of probability-1 events has
probability 1, and on it $\limsup_n|\bar X_n| \le 1/k$ for every $k$, so $\bar X_n \to 0$. ∎

The second moment alone gives only $P(|\bar X_n| \ge \varepsilon) \le C/n$, which is not summable;
the fourth moment buys the extra factor of $n$.

### The central limit theorem

We need two facts about moment generating functions $M_X(t) = \mathbb E e^{tX}$.

- If $X$ and $Y$ are independent, $M_{X+Y}(t) = \mathbb E e^{tX}e^{tY} = M_X(t)M_Y(t)$.
- **Continuity theorem (Curtiss, 1942).** If $M_{Y_n}(t) \to M_Y(t)$ for all $t$ in an open interval
  around 0, then $Y_n \xrightarrow{d} Y$. (We use it without proof; it is the MGF version of Lévy's
  continuity theorem for characteristic functions.)

**Lemma.** If $a_n \to a$, then $(1 + a_n/n)^n \to e^a$.

*Proof.* For large $n$, $|a_n/n| < \tfrac12$, and $|\log(1+x) - x| \le x^2$ for $|x| \le \tfrac12$.
So $n\log(1 + a_n/n) = a_n + O(a_n^2/n) \to a$; exponentiate. ∎

**Theorem (CLT, MGF version).** Let $X_i$ be i.i.d. with mean $\mu$, variance $\sigma^2 \in (0, \infty)$,
and an MGF that is finite on a neighbourhood of 0. Then $Z_n = (S_n - n\mu)/(\sigma\sqrt n) \xrightarrow{d} N(0,1)$.

*Proof.* Let $Y_i = (X_i - \mu)/\sigma$, so $\mathbb E Y = 0$, $\mathbb E Y^2 = 1$, and $Z_n = \frac1{\sqrt n}\sum_i Y_i$.
By independence, $M_{Z_n}(t) = M_Y(t/\sqrt n)^n$. An MGF finite near 0 is smooth there, with
$M_Y'(0) = \mathbb E Y = 0$ and $M_Y''(0) = \mathbb E Y^2 = 1$, so by <Ref to="math/calculus/taylor-series">Taylor's theorem</Ref>
$M_Y(s) = 1 + \tfrac12 s^2 + r(s)$ with $r(s)/s^2 \to 0$. Then

$$
M_{Z_n}(t) = \Big(1 + \frac{t^2/2 + n\,r(t/\sqrt n)}{n}\Big)^n, \qquad n\,r(t/\sqrt n) = t^2\,\frac{r(t/\sqrt n)}{(t/\sqrt n)^2} \to 0,
$$

so by the lemma $M_{Z_n}(t) \to e^{t^2/2}$, the MGF of $N(0,1)$ (see <Ref to="math/probability/the-gaussian">the Gaussian</Ref>).
The continuity theorem finishes. ∎

The proof shows *why* the limit is universal: after rescaling by $\sqrt n$, the third and higher
cumulants of $Z_n$ scale like $n^{1 - k/2} \to 0$, and only the first two survive. The Gaussian is
the one law whose cumulants beyond the second are all zero.

### Going deeper

**Modes of convergence.** *A.s. ⇒ in probability.* Fix $\varepsilon$ and let
$B_n = \{\sup_{m \ge n}|Y_m - Y| > \varepsilon\}$. These decrease to a subset of $\{Y_n \not\to Y\}$, which
has probability 0, so by continuity of probability $P(B_n) \to 0$, and $P(|Y_n - Y| > \varepsilon) \le P(B_n)$.
*In probability ⇒ in distribution.* For any $\varepsilon > 0$,
$P(Y_n \le y) \le P(Y \le y + \varepsilon) + P(|Y_n - Y| > \varepsilon)$ and
$P(Y \le y - \varepsilon) \le P(Y_n \le y) + P(|Y_n - Y| > \varepsilon)$. Let $n \to \infty$ then
$\varepsilon \to 0$ at a continuity point $y$ of $F_Y$. *Neither converse holds.* Independent
$Y_n \sim \text{Bernoulli}(1/n)$ go to 0 in probability, but $\sum 1/n = \infty$, so by Borel–Cantelli (2)
$Y_n = 1$ infinitely often almost surely. (Simulated over 200 paths: 49.5% had a 1 somewhere in
$(50000, 100000]$; the exact chance is $1 - \prod_{n=50001}^{100000}(1 - 1/n) = \tfrac12$, however far out you look.) And if $Z \sim N(0,1)$,
the constant sequence $Y_n = -Z$ converges in distribution to $Z$ but $|Y_n - Z| = 2|Z|$ never shrinks.

**The strong law with only a mean.** Etemadi (1981) proved $\bar X_n \to \mu$ a.s. for pairwise
independent, identically distributed $X_i$ with $\mathbb E|X_1| < \infty$, by truncating
$X_i\mathbf 1\{|X_i| \le i\}$, applying the variance argument along the subsequence $n_k = \lfloor\alpha^k\rfloor$,
and filling the gaps by monotonicity (Durrett §2.4). The condition is necessary: if $\mathbb E|X_1| = \infty$,
then $|X_n| > n$ infinitely often a.s. (Borel–Cantelli 2 again), so $\bar X_n$ cannot converge.

**Characteristic functions.** $\varphi_X(t) = \mathbb E e^{itX}$ always exists, and Lévy's continuity theorem
says $\varphi_{Y_n} \to \varphi_Y$ pointwise iff $Y_n \xrightarrow{d} Y$. The proof above goes through with
$\varphi$ in place of $M$, using $\varphi_Y(s) = 1 - \tfrac12 s^2 + o(s^2)$, which needs only $\mathbb E Y^2 < \infty$.
That gives the CLT exactly as stated in §3.

**Lindeberg–Feller.** Independent but not identical terms still give a Gaussian limit if no single term
matters: with $s_n^2 = \sum_i\operatorname{Var}X_i$ and centred $X_i$, the condition
$\frac1{s_n^2}\sum_i\mathbb E[X_i^2\mathbf 1\{|X_i| > \varepsilon s_n\}] \to 0$ for all $\varepsilon$ implies
$S_n/s_n \xrightarrow{d} N(0,1)$.

**How fast? Berry–Esseen.** If $\rho = \mathbb E|X - \mu|^3 < \infty$, then
$\sup_z|P(Z_n \le z) - \Phi(z)| \le C\rho/(\sigma^3\sqrt n)$ with $C \le 0.4748$ (Shevtsova, 2011). For
Exponential(1) draws $\rho = 2.415$, so the bound is 0.209 at $n = 30$, while the true distance is 0.024: the rate
$1/\sqrt n$ is right, the constant is pessimistic.

**Slutsky and the delta method.** If $Y_n \xrightarrow{d} Y$ and $c_n \xrightarrow{P} c$ (a constant), then
$c_nY_n \xrightarrow{d} cY$ and $Y_n + c_n \xrightarrow{d} Y + c$. That justifies replacing $\sigma$ by the sample
standard deviation in a confidence interval. And if $\sqrt n(\bar X_n - \mu) \xrightarrow{d} N(0, \sigma^2)$ and
$g$ is differentiable at $\mu$, then $\sqrt n(g(\bar X_n) - g(\mu)) \xrightarrow{d} N(0, g'(\mu)^2\sigma^2)$: Taylor
expand $g$ to first order and apply Slutsky.

**Many dimensions.** For i.i.d. random vectors with covariance $\Sigma$,
$\sqrt n(\bar X_n - \mu) \xrightarrow{d} N(0, \Sigma)$. The Cramér–Wold device reduces it to the
one-dimensional CLT applied to every projection $a^\top X_i$.

## 8. Pitfalls

- **"The law of averages" (the gambler's fallacy).** After ten tails, the next flip is still 50/50.
  The law of large numbers works by *swamping* early imbalances with many new flips, not by correcting
  them: after ten extra tails, the expected excess of tails stays 10 forever, but $10/n \to 0$.
- **Forgetting the hypotheses.** Cauchy draws have no mean; their sample mean is Cauchy for every $n$,
  and $P(|\bar X_n| > 1) = \tfrac12$ always (simulated: 0.496, 0.497, 0.500 at $n = 10, 10^3, 10^5$).
  Heavy-tailed data (file sizes, wealth, some gradient noise) can have infinite variance, and then the
  CLT's $\sqrt n$ rate and Gaussian shape both fail.
- **"$n \ge 30$ is enough."** The approximation error depends on skewness. For Bernoulli$(0.01)$ draws,
  $n = 30$ gives a sum that is 0 with probability 0.74, nothing like a bell.
- **Reading the CLT as convergence of densities.** It is about CDFs. A sum of Bernoullis never has a density
  at all; its histogram only looks Gaussian when binned at the lattice spacing.
- **Dependence.** Averaging 1,000 highly correlated measurements is not worth 1,000 independent ones. For
  a stationary sequence the variance of the mean is $\frac{\sigma^2}{n}\big(1 + 2\sum_{k\ge1}\rho_k\big)$ asymptotically, which is
  the effective-sample-size correction used for MCMC.

## 9. Simulation

[`sims/limit_theorems.py`](sims/limit_theorems.py) recomputes every number above: the coin bet three ways
plus a simulation, the sharpness of Markov and Chebyshev, the poll sizes and their simulated coverage,
the Monte Carlo $\pi$ table, the Gamma tails for the faded example, the Berry–Esseen bound against the
true distance, the Cauchy failure, the Bernoulli$(1/n)$ counterexample and the MGF limit
$\cosh(1/\sqrt n)^n \to e^{1/2}$.

## 12. Connections

- ← Expectation, variance and the variance of a mean come from <Ref to="math/probability/random-variables">random variables</Ref>
  and the survey <Ref to="math/probability/probability-for-ml">probability for ML</Ref>.
- ← The limit law is <Ref to="math/probability/the-gaussian">the Gaussian</Ref>, and the proof is a second-order <Ref to="math/calculus/taylor-series">Taylor expansion</Ref>.
- → <Ref to="math/statistics/monte-carlo">Monte Carlo</Ref> error bars are the CLT's $\sigma/\sqrt n$.
- → <Ref to="math/statistics/confidence-and-testing">Confidence intervals and tests</Ref> are the CLT plus Slutsky.
- → <Ref to="math/probability/concentration">Concentration inequalities</Ref> give non-asymptotic, exponentially small tails.
- → Stochastic gradient descent averages noisy gradients; its noise scale $\sigma/\sqrt{B}$ for batch size $B$ is the
  same square root (see <Ref to="ml/classical/gradient-descent">gradient descent</Ref>).

## Further reading

- Blitzstein and Hwang, *Introduction to Probability*, ch. 10: inequalities, both laws and the CLT, with simulations and intuition first.
- Grimmett and Stirzaker, *Probability and Random Processes*, ch. 5 and 7: generating functions and a careful treatment of the modes of convergence.
- Durrett, *Probability: Theory and Examples*, ch. 2–3: Etemadi's strong law, Lindeberg–Feller and the proofs we only sketched.

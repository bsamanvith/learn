# Large deviations

The law of large numbers says that $\bar X_n$ is close to $\mu$. The central limit theorem says how close
it typically is: within a few multiples of $\sigma/\sqrt n$. Neither says how unlikely a deviation of a
*fixed* size is, such as an average of $\mu + 0.1$, or 60% heads. Those probabilities decay exponentially
in $n$, and large deviations theory computes the exponent. It is a theory of rare events with a
remarkably clean answer: the exponent is a convex function, obtained from the moment generating function
by a Legendre transform, and equal to a relative entropy.

This chapter covers:
- the Chernoff bound and Cramér's theorem for sample means;
- the rate function as a Legendre transform, its properties, and standard examples;
- exponential tilting: the proof of the lower bound, how rare events happen, and importance sampling;
- the method of types, Sanov's theorem and the Gibbs conditioning principle;
- the contraction principle, Varadhan's lemma and Laplace's method;
- error exponents in hypothesis testing;
- the dictionary with statistical mechanics.

## 1. Hook: 60% heads

Flip a fair coin $n$ times. The chance of at least 60% heads is

| $n$ | exact | $e^{-nI(0.6)}$ | CLT | $-\frac1n\log(\text{exact})$ |
|---|---|---|---|---|
| 10 | 0.377 | 0.818 | 0.264 | 0.098 |
| 100 | 0.0284 | 0.134 | 0.0228 | 0.036 |
| 1000 | $1.36 \times 10^{-10}$ | $1.80 \times 10^{-9}$ | $1.27 \times 10^{-10}$ | 0.023 |

where $I(0.6) = 0.6\log 1.2 + 0.4\log 0.8 = 0.0201$. The last column creeps down towards $0.0201$: the
probability is $e^{-0.0201n}$ up to factors that are small on the exponential scale. That is Cramér's
theorem. The CLT column looks good here, but only because $0.6$ is close to $0.5$. For 80% heads in 100
flips the CLT gives $9.9 \times 10^{-10}$ against the exact $5.6 \times 10^{-10}$, and for 800 heads in 1000 flips
it gives $1.4 \times 10^{-80}$ against $8.2 \times 10^{-86}$.

## 2. Intuition: counting, and the least unlikely way

On the exponential scale, probabilities of rare events are dominated by their *most likely* member. A sum of
$e^{-n c_1} + e^{-n c_2}$ is $e^{-n\min(c_1, c_2) + o(n)}$. So to find how unlikely $\bar X_n \ge a$ is, find the
cheapest way for it to happen and price that.

For a coin there are $\binom{n}{k} \approx e^{nH(k/n)}$ sequences with $k$ heads, where $H$ is the entropy in nats,
and each has probability $2^{-n}$. So $P(k \text{ heads}) \approx e^{-n(\log 2 - H(k/n))} = e^{-n\,\mathrm{KL}(k/n\,\|\,1/2)}$. Among all
$k \ge na$, the cheapest is $k = na$, the boundary. So $P(\bar X_n \ge a) \approx e^{-n\,\mathrm{KL}(a\|1/2)}$.

Two lessons carry over to general distributions. The exponent is an entropy-like quantity. And, given that
the rare event happens, it almost certainly happens in the cheapest way: just barely, and spread evenly
over all the variables.

## 3. Definitions

Let $X, X_1, X_2, \dots$ be i.i.d. real random variables with mean $\mu$, and $\bar X_n = \frac1n\sum_{i \le n}X_i$.

**The log-moment generating function** (cumulant generating function) is
$\Lambda(\lambda) = \log\mathbb E\,e^{\lambda X} \in (-\infty, \infty]$. It is convex (Hölder's inequality), $\Lambda(0) = 0$,
and where finite near 0, $\Lambda'(0) = \mu$ and $\Lambda''(0) = \sigma^2$.

**The rate function** is its Legendre–Fenchel transform (convex conjugate):

$$I(a) = \Lambda^*(a) = \sup_{\lambda \in \mathbb R}\big(\lambda a - \Lambda(\lambda)\big).$$

Properties: $I$ is convex and lower semicontinuous, $I \ge 0$ (take $\lambda = 0$), $I(\mu) = 0$ (Jensen gives
$\Lambda(\lambda) \ge \lambda\mu$), $I$ is non-increasing on $(-\infty, \mu]$ and non-decreasing on $[\mu, \infty)$. Where the
supremum is attained at an interior point $\lambda^*(a)$, it solves $\Lambda'(\lambda^*) = a$, and then $I'(a) = \lambda^*(a)$
and $I''(a) = 1/\Lambda''(\lambda^*)$. In particular $I(a) = \frac{(a - \mu)^2}{2\sigma^2} + O((a - \mu)^3)$: near the mean, the rate
function is the Gaussian one. See [convex analysis](/math/optimisation/convex-analysis/) for conjugates.

**Large deviation principle.** More generally, random elements $Z_n$ of a space $\mathcal X$ satisfy an LDP with
rate function $I : \mathcal X \to [0, \infty]$ (lower semicontinuous) if for every closed $F$ and open $G$,

$$\limsup_{n}\frac1n\log P(Z_n \in F) \le -\inf_{F} I, \qquad \liminf_{n}\frac1n\log P(Z_n \in G) \ge -\inf_{G} I .$$

The rate function is *good* if its sublevel sets $\{I \le c\}$ are compact. The two inequalities are the
analogue of the portmanteau theorem in [modes of convergence](/math/probability/modes-of-convergence/), on a
logarithmic scale.

**Exponential tilting.** For $\lambda$ with $\Lambda(\lambda) < \infty$, the tilted law $P_\lambda$ has density
$\frac{dP_\lambda}{dP}(x) = e^{\lambda x - \Lambda(\lambda)}$. Its log-MGF is $\Lambda(\lambda + \cdot) - \Lambda(\lambda)$, so its mean is
$\Lambda'(\lambda)$. Tilting a coin with bias $p$ gives a coin with bias $\frac{pe^\lambda}{pe^\lambda + 1 - p}$; tilting $N(\mu, \sigma^2)$
gives $N(\mu + \lambda\sigma^2, \sigma^2)$; tilting Exp(1) gives Exp($1 - \lambda$). These are
[exponential families](/math/statistics/exponential-families/), and $\Lambda$ is the log-partition function.

## 4. Worked examples

### Example 1: rate functions

| $X$ | $\Lambda(\lambda)$ | $I(a)$ |
|---|---|---|
| Bernoulli($p$) | $\log(1 - p + pe^\lambda)$ | $a\log\frac ap + (1 - a)\log\frac{1 - a}{1 - p}$ on $[0, 1]$ |
| $N(\mu, \sigma^2)$ | $\mu\lambda + \frac12\sigma^2\lambda^2$ | $\frac{(a - \mu)^2}{2\sigma^2}$ |
| Exp(1) | $-\log(1 - \lambda)$, $\lambda < 1$ | $a - 1 - \log a$ for $a > 0$ |
| Poisson($\nu$) | $\nu(e^\lambda - 1)$ | $a\log\frac a\nu - a + \nu$ for $a \ge 0$ |

For the coin: $\lambda a - \log(1 - p + pe^\lambda)$ is maximised where $\frac{pe^\lambda}{1 - p + pe^\lambda} = a$, which gives
$e^{\lambda^*} = \frac{a(1 - p)}{(1 - a)p}$, and substituting back gives $\mathrm{KL}(\mathrm{Bern}(a)\,\|\,\mathrm{Bern}(p))$. The rate is $+\infty$ outside
$[0, 1]$, correctly: averages of coins can't exceed 1.

For Exp(1), $I(2) = 1 - \log 2 = 0.307$. The exact probability that the mean of 50 exponentials exceeds 2
is $1.18 \times 10^{-8}$, and $-\frac1{50}\log$ of it is $0.365$. The extra $0.058$ is the polynomial prefactor
spread over $n = 50$; it disappears as $n$ grows, but slowly, like $\frac{\log n}{2n}$.

### Example 2: the sharp asymptotics

Cramér's theorem gets the exponent; Bahadur and Rao (1960) got the prefactor. For a non-lattice
distribution, $P(\bar X_n \ge a) \sim \frac{e^{-nI(a)}}{\lambda^*\sigma_a\sqrt{2\pi n}}$, where $\sigma_a^2 = \Lambda''(\lambda^*)$ is the variance of the
tilted law. For a lattice distribution with span 1 in $S_n$ (such as a coin), the factor $\lambda^*$ becomes
$1 - e^{-\lambda^*}$. For the fair coin at $a = 0.6$: $\lambda^* = \log 1.5 = 0.405$ and $\sigma_a = \sqrt{0.24}$, giving
$0.0326$ at $n = 100$ (exact $0.0284$) and $1.39 \times 10^{-10}$ at $n = 1000$ (exact $1.36 \times 10^{-10}$).

### Example 3: importance sampling a rare event

Estimate $p = P(S_{100} \ge 60) = 0.02844$ for a fair coin. Naive Monte Carlo averages $\mathbf 1\{S \ge 60\}$, whose
relative standard deviation per sample is $\sqrt{(1 - p)/p} = 5.8$. Instead, flip a coin with bias $q$ and
average $w\,\mathbf 1\{S \ge 60\}$ with $w = (0.5/q)^S(0.5/(1 - q))^{100 - S}$, the likelihood ratio. This is unbiased for
any $q$. With the Cramér tilt $q = 0.6$ the simulation gave a relative standard deviation per sample of
1.46 against 6.0 for naive sampling. The exact relative variances are 2.11 and 34.2, a ratio of 16: the
tilted estimator needs 16 times fewer samples for the same accuracy. The gain grows exponentially with $n$: naive sampling needs about $1/p = e^{nI}$ samples, while
the tilted estimator's relative variance grows only polynomially. A tilt that is too large overshoots
and the variance rises again (try it in the tour's explorer).

### Example 4: a die conditioned on a high average

Roll a fair die $n = 60$ times and condition on an average of at least 4 (instead of 3.5). Which faces do the
rolls show? The tilted die $q_k \propto e^{\lambda k}$ with mean 4 has $\lambda = 0.175$ and

$$q = (0.103,\ 0.123,\ 0.146,\ 0.174,\ 0.207,\ 0.247).$$

Rejection sampling (keep the runs of 60 rolls whose average is at least 4) gave face frequencies
$(0.095, 0.117, 0.143, 0.175, 0.213, 0.257)$, slightly more tilted because the conditional average is a
little above 4. The rate is $\mathrm{KL}(q\,\|\,\text{uniform}) = 0.0433$; the exact probability is $0.0127$, whose
$-\frac1{60}\log$ is $0.073$. At $n = 60$ the prefactor is still a large part of the answer.

## 5. Faded example

The number of customers arriving in an hour is Poisson with mean 1, independently across hours. Estimate the
chance that 100 hours bring at least 200 customers.

1. The per-hour count has $\Lambda(\lambda) = e^\lambda - 1$. The supremum of $2\lambda - (e^\lambda - 1)$ is at $\lambda^* =$ ____.
2. So $I(2) = 2\log 2 - 2 + 1 =$ ____.
3. Cramér gives $P \approx e^{-100 I(2)} =$ ____, up to a polynomial factor.
4. The tilted law that makes 2 per hour typical is Poisson(____). Under it, the event is about as likely as not.

(Answers: $\log 2$; $0.386$; about $1.7 \times 10^{-17}$; 2. The exact Poisson(100) tail $P(N \ge 200)$ is
$9.3 \times 10^{-19}$, 18 times smaller. The lattice Bahadur–Rao prefactor
$1/\big((1 - e^{-\lambda^*})\sigma_a\sqrt{2\pi n}\big)$ with $\sigma_a^2 = 2$, the variance of the tilted Poisson(2), is $1/17.7$, and
gives $9.4 \times 10^{-19}$.)

## 6. Quick checks

1. Why must $I(\mu) = 0$? *(By the weak law, $P(\lvert\bar X_n - \mu\rvert < \varepsilon) \to 1$, which is not exponentially small.)*
2. What is $I$ for a Cauchy variable? *($\Lambda = \infty$ for every $\lambda \ne 0$, so $I \equiv 0$: averages of Cauchy variables are again Cauchy and never concentrate.)*
3. Does $I(a) < \infty$ for all $a$ when $X$ is bounded? *(No: $I = \infty$ outside the convex hull of the support.)*
4. Is the rate for $P(\bar X_n \le a)$, $a < \mu$, the same function? *(Yes, the same $I$, now evaluated below the mean, with $\lambda^* < 0$.)*
5. What does Cramér say about $P(\bar X_n \in (a, b))$ with $\mu < a < b$? *(Rate $\inf_{(a, b)} I = I(a)$: the cheapest point is the one closest to the mean.)*

## 7. Theory

### 7.1 Cramér's theorem

**Theorem (Cramér).** Suppose $\Lambda(\lambda) < \infty$ for $\lambda$ in a neighbourhood of 0. Then $\bar X_n$ satisfies the
LDP with the good, convex rate function $I = \Lambda^*$. In particular, for $a > \mu$,

$$\lim_{n \to \infty}\frac1n\log P(\bar X_n \ge a) = -I(a)$$

(when $I$ is continuous at $a$, which holds inside the interior of the support of $X$).

*Upper bound.* For $\lambda \ge 0$, by Markov's inequality and independence,

$$P(\bar X_n \ge a) = P\big(e^{\lambda S_n} \ge e^{\lambda na}\big) \le e^{-\lambda na}\big(\mathbb E e^{\lambda X}\big)^n = e^{-n(\lambda a - \Lambda(\lambda))}.$$

For $a > \mu$ and $\lambda < 0$, $\lambda a - \Lambda(\lambda) \le \lambda a - \lambda\mu < 0$ (Jensen), so the supremum over $\lambda \ge 0$ equals
the supremum over all $\lambda$, and $P(\bar X_n \ge a) \le e^{-nI(a)}$ for every $n$, not just asymptotically. This is
the **Chernoff bound**; [concentration inequalities](/math/probability/concentration/) such as Hoeffding's come from
bounding $\Lambda$ by a quadratic in it.

*Lower bound.* Assume the supremum defining $I(a + \delta)$ is attained at some $\lambda^*$ with
$\Lambda'(\lambda^*) = a + \delta$ (the general case needs a truncation argument). Under the tilted law $P_{\lambda^*}$, the
$X_i$ are i.i.d. with mean $a + \delta$. Let $A_n = \{\bar X_n \in [a, a + 2\delta]\}$. Changing measure,

$$P(A_n) = \mathbb E_{\lambda^*}\Big[\mathbf 1_{A_n}\,e^{-\lambda^* S_n + n\Lambda(\lambda^*)}\Big] \ge e^{-n(\lambda^*(a + 2\delta) - \Lambda(\lambda^*))}\,P_{\lambda^*}(A_n).$$

By the weak law under $P_{\lambda^*}$, $P_{\lambda^*}(A_n) \to 1$. So

$$\liminf_n\frac1n\log P(\bar X_n \ge a) \ge -\big(\lambda^*(a + \delta) - \Lambda(\lambda^*)\big) - \lambda^*\delta = -I(a + \delta) - \lambda^*\delta,$$

and letting $\delta \to 0$ gives $-I(a)$ when $I$ is continuous at $a$. $\square$

The lower bound's proof is the whole theory in miniature. Change to the measure that makes the rare event
typical, and pay the likelihood ratio, which on the event is $e^{-nI + o(n)}$.

### 7.2 Gibbs conditioning: how the rare event happens

**Theorem.** Under the conditions above, for fixed $k$ and $a > \mu$ with $\lambda^*$ attained,

$$\mathcal L\big(X_1, \dots, X_k \,\big|\, \bar X_n \ge a\big) \to P_{\lambda^*}^{\otimes k} \quad \text{as } n \to \infty .$$

The conditioned variables are asymptotically i.i.d. from the tilted law. Conditioned on 60% heads, each
flip is a 60% coin. Conditioned on a high average energy, each particle of an ideal gas has the
Boltzmann distribution $\propto e^{-\beta E}$ at the matching temperature. The finite-alphabet version is
Theorem 11.6.2 of Cover and Thomas, and follows from Sanov's theorem below.

**Heavy tails behave oppositely.** If $X$ has no exponential moments, such as a Pareto variable with
$P(X > x) \sim cx^{-\alpha}$, then $\Lambda(\lambda) = \infty$ for all $\lambda > 0$, $I \equiv 0$ above the mean, and the decay is
polynomial: $P(S_n - n\mu > nx) \sim n\,P(X > nx)$. The rare event is caused by **one big jump**, not by many
small conspiracies. Insurance claims, file sizes and wealth behave like this, and the distinction
between the two regimes matters for risk.

### 7.3 The method of types and Sanov's theorem

Let $\mathcal X$ be a finite alphabet with $\lvert\mathcal X\rvert = m$ and $P$ a distribution on it with full support. The
**type** of a sequence $x^n$ is its empirical distribution $\hat P_{x^n}$. Write $\mathcal P_n$ for the set of possible
types and $T(Q) = \{x^n : \hat P_{x^n} = Q\}$ for the type class of $Q \in \mathcal P_n$. Three counting facts:

1. $\lvert\mathcal P_n\rvert \le (n + 1)^m$: each count is in $\{0, \dots, n\}$. Polynomially many types.
2. For $x^n \in T(Q)$, $P^n(x^n) = \prod_a P(a)^{nQ(a)} = e^{-n(H(Q) + \mathrm{KL}(Q\|P))}$. Every sequence of the same type
   is equally likely.
3. $(n + 1)^{-m}e^{nH(Q)} \le \lvert T(Q)\rvert \le e^{nH(Q)}$. (The multinomial coefficient. For $n = 100$ and
   $Q = (0.5, 0.3, 0.2)$: $\log\lvert T(Q)\rvert = 98.27$, between $nH(Q) - 3\log 101 = 89.12$ and $nH(Q) = 102.97$.)

Multiplying 2 and 3:

$$(n + 1)^{-m}e^{-n\,\mathrm{KL}(Q\|P)} \le P^n\big(T(Q)\big) \le e^{-n\,\mathrm{KL}(Q\|P)} .$$

**Theorem (Sanov).** For any set $A$ of distributions on $\mathcal X$,

$$P(\hat P_n \in A) \le (n + 1)^m\,e^{-n\inf_{Q \in A}\mathrm{KL}(Q\|P)},$$

and if $A$ is the closure of its interior, $\frac1n\log P(\hat P_n \in A) \to -\inf_{Q \in A}\mathrm{KL}(Q\,\|\,P)$.

*Proof.* Sum the upper bound over at most $(n + 1)^m$ types in $A$. For the lower bound, types are dense, so
for large $n$ there is a type in $A$ within $o(1)$ of the minimiser; use the lower bound for that single type
class. $\square$

Sanov holds for general Polish spaces with the weak topology (the proof then uses Cramér in infinite
dimensions). Cramér's theorem for finite alphabets is the special case $A = \{Q : \sum_a aQ(a) \ge t\}$, by the
**contraction principle** below, and the minimiser of KL over a linear constraint is the exponential tilt, by
a Lagrange multiplier calculation. This is the information-theoretic face of tilting:

$$\inf\big\{\mathrm{KL}(Q\,\|\,P) : \mathbb E_Q X = a\big\} = I(a), \text{ attained at } Q = P_{\lambda^*}.$$

**Maximum entropy, derived.** If $P$ is uniform, $\mathrm{KL}(Q\,\|\,P) = \log m - H(Q)$, so the most likely empirical
distribution under a constraint is the one of **maximum entropy**. Jaynes (1957) proposed maximum entropy as
a principle of inference; Sanov and Gibbs conditioning show it is what conditioning on an observed average
actually does.

### 7.4 Contraction, Gärtner–Ellis and Varadhan

**Contraction principle.** If $Z_n$ satisfies an LDP with good rate function $I$ and $f$ is continuous, then $f(Z_n)$
satisfies an LDP with rate $J(y) = \inf\{I(x) : f(x) = y\}$. The cheapest way to make $f(Z_n) = y$ is the cheapest
$x$ that maps to $y$.

**Gärtner–Ellis.** Independence is not essential. If $\Lambda(\lambda) = \lim\frac1n\log\mathbb E e^{\lambda S_n}$ exists and is
differentiable, then $S_n/n$ satisfies an LDP with rate $\Lambda^*$. For a finite ergodic Markov chain and a function
$f$, $\Lambda(\lambda)$ is the log of the Perron–Frobenius eigenvalue of the matrix $P(x, y)e^{\lambda f(y)}$, which
gives large deviations for time averages of [Markov chains](/math/probability/markov-chains/).

**Varadhan's lemma.** If $Z_n$ satisfies an LDP with good rate $I$ and $F$ is continuous and bounded above, then

$$\lim_{n \to \infty}\frac1n\log\mathbb E\,e^{nF(Z_n)} = \sup_x\big(F(x) - I(x)\big).$$

An exponential average is dominated by the point that best balances reward $F$ against cost $I$. This is
Laplace's method, $\int e^{n g(x)}dx \approx e^{n\max g}$, transplanted to probability. With $F(x) = \lambda x$ it
recovers $\Lambda(\lambda) = \sup_a(\lambda a - I(a))$: the Legendre transform is an involution on convex functions.

### 7.5 Error exponents in hypothesis testing

Test $H_0 : X_i \sim P_0$ against $H_1 : X_i \sim P_1$ from $n$ i.i.d. observations.

- **Stein's lemma.** If the type I error is held below a fixed $\alpha \in (0, 1)$, the best type II error decays
  like $e^{-n\,\mathrm{KL}(P_0\|P_1)}$. The KL divergence is the rate at which evidence against the alternative
  accumulates.
- **Chernoff information.** If both errors must vanish (for example, minimising their sum), the best
  exponent is $C(P_0, P_1) = -\min_{0 \le t \le 1}\log\sum_x P_0(x)^{1 - t}P_1(x)^t$.

For Bernoulli(0.5) against Bernoulli(0.6): $\mathrm{KL}(P_0\,\|\,P_1) = 0.0204$, $\mathrm{KL}(P_1\,\|\,P_0) = 0.0201$ and
$C = 0.0051$ (at $t = 0.498$). Telling the two coins apart with both error probabilities around $e^{-5}$ takes
roughly $5/0.0051 \approx 1000$ flips. Both results follow from Sanov: the likelihood-ratio test's errors are
probabilities that the type lands on the wrong side of a hyperplane. See
[hypothesis testing](/math/statistics/confidence-and-testing/) and
<Ref to="math/information/entropy-and-kl">entropy and KL divergence</Ref>.

### 7.6 The dictionary with statistical mechanics

Take $n$ independent particles with energies $E_i$ and the uniform ("microcanonical") counting measure on
states. Then:

| probability | statistical mechanics |
|---|---|
| rate function $I(u)$ | minus the entropy per particle, $-s(u)$ (up to constants) |
| $\Lambda(\lambda)$ with $\lambda = -\beta$ | $\frac1n\log Z(\beta)$, minus $\beta$ times the free energy per particle |
| Legendre transform $\Lambda = I^*$ | $-\beta f = s - \beta u$ maximised over $u$, i.e. $f = u - Ts$ |
| tilted law $P_\lambda$ | the canonical (Boltzmann–Gibbs) distribution |
| Gibbs conditioning | equivalence of the microcanonical and canonical ensembles |
| Varadhan's lemma | the equilibrium state minimises free energy |

Boltzmann's $S = k\log W$ counts the microstates compatible with a macrostate: it is $n$ times a rate function,
up to sign and constants, exactly as $\lvert T(Q)\rvert \approx e^{nH(Q)}$ counts sequences of a type. The second law,
that macroscopic systems move to higher entropy, is the statement that a system is overwhelmingly likely to be
found in the macrostate with the most microstates. See
<Ref to="physics/thermal/entropy-and-arrow-of-time">entropy and the arrow of time</Ref> and Touchette (2009).

### 7.7 Where large deviations appear in learning

- **Generalisation bounds.** Hoeffding and Chernoff bounds for a fixed hypothesis, combined with a union
  bound over a class, are the first step of PAC learning.
- **Importance sampling and rare-event simulation** (Example 3), including estimating failure probabilities
  of systems and tail risks.
- **Softmax and temperature.** $\frac1\beta\log\sum_i e^{\beta s_i} \to \max_i s_i$ as $\beta \to \infty$ is Laplace's principle;
  annealing and log-sum-exp smoothing rely on it.
- **Typical sets in compression.** The asymptotic equipartition property says typical sequences have probability
  $e^{-nH}$; types and Sanov quantify how unlikely atypical ones are.

## 8. Pitfalls

- **Using the CLT for fixed-size deviations.** The normal tail uses only the quadratic part of $I$. The error
  is a factor $e^{n(I(a) - (a - \mu)^2/2\sigma^2)}$, which is exponential in $n$, in either direction.
- **Forgetting the prefactor.** "$P \approx e^{-nI}$" is a statement about $\frac1n\log P$. At moderate $n$ the
  polynomial prefactor can be a factor of 5 or 10 (Examples 1 and 4); use Bahadur–Rao when you need a number.
- **Assuming exponential moments.** For heavy-tailed data the rate function is zero above the mean, the decay
  is polynomial and one big jump dominates. Light-tail intuition ("many small deviations") is wrong there.
- **Over-tilting in importance sampling.** The likelihood ratio has enormous variance if the proposal puts too
  little mass where the target lives. The Cramér tilt is asymptotically efficient for one-sided events;
  for two-sided or more complex events, a single tilt can be badly wrong.
- **Reading the conditional law as the unconditional one.** Given a rare event, the variables are tilted;
  they are not a typical sample with one coordinate changed (unless the tails are heavy).

## 9. Simulation

[`sims/large_deviations.py`](../sims/large_deviations.py) computes every number in this chapter: the exact
binomial tails against the Chernoff bound, Bahadur–Rao and the CLT; the exponential and Poisson rate
functions; importance sampling with the tilted coin (variance ratio 16, and the exact variance against the tilt); the die conditioned on a high
average against the tilted die, with the exact tail by convolution; the size of a type class against
$e^{nH}$; and the Stein and Chernoff exponents for two coins.

## 12. Connections

- ← The CLT describes $\sqrt n$-scale deviations; this chapter the $n$-scale ones:
  <Ref to="math/probability/limit-theorems">the limit theorems</Ref>.
- ← The rate function is a KL divergence, and type classes have size $e^{nH}$:
  <Ref to="math/information/entropy-and-kl">entropy and KL divergence</Ref>.
- → Entropy as a rate function: <Ref to="physics/thermal/entropy-and-arrow-of-time">entropy and the arrow of time</Ref>.
- ↔ Chernoff and Hoeffding bounds are non-asymptotic upper halves of Cramér:
  [concentration inequalities](/math/probability/concentration/).
- ↔ Tilted laws are exponential families and $\Lambda$ is the log-partition function:
  [exponential families](/math/statistics/exponential-families/).
- → Rare-event estimation by tilting: [Monte Carlo methods](/math/statistics/monte-carlo/).
- → Error exponents and typical sets: [coding and compression](/math/information/coding-and-compression/).

## Further reading

Dembo and Zeitouni, *Large Deviations Techniques and Applications*, ch. 1–2, is the standard text. Cover and
Thomas, ch. 11, does types, Sanov and hypothesis testing by counting alone and is the quickest route in.
Touchette's 2009 review explains the statistical-mechanics dictionary. Cramér's 1938 paper is readable in
Touchette's English translation (arXiv:1802.05988). Den Hollander, *Large Deviations*, is a short
lecture-note introduction.

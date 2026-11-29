# Measure-theoretic probability

Elementary probability handles discrete and continuous random variables with two separate toolkits,
sums and integrals, and avoids questions about infinitely many events. Measure theory replaces both
with one framework. A probability is a measure, events form a σ-algebra, random variables are
measurable functions, and expectation is a single integral. In return you get exact answers about
limits: when expectations of limits are limits of expectations, when infinitely many events happen,
and what conditioning on an event of probability zero means.

This chapter covers:
- why probabilities cannot be defined on every set (Vitali), and σ-algebras;
- measures, Carathéodory's extension, and the Lebesgue measure;
- random variables as measurable functions, and their laws;
- the Lebesgue integral, built from simple functions;
- monotone convergence, Fatou's lemma and dominated convergence, with counterexamples;
- Borel–Cantelli and the modes of convergence;
- absolute continuity, the Radon–Nikodym theorem, and what densities, importance weights and KL
  divergences really are;
- conditional expectation given a σ-algebra.

## 1. Hook: a dart at a random real number

Choose $X$ uniformly from $[0, 1]$. Every point has probability 0, so the probability of the rationals
should be $\sum_{q \in \mathbb Q \cap [0, 1]}0 = 0$. That uses **countable additivity**, which is what makes
probability work with limits. But countable additivity has a price: not every subset of $[0, 1]$ can have
a probability.

**Vitali's set.** Call $x \sim y$ if $x - y \in \mathbb Q$. Using the axiom of choice, pick one point from each
equivalence class to form $V \subset [0, 1)$. For each rational $q \in [0, 1)$ let $V_q = V + q \pmod 1$.
The $V_q$ are disjoint (two points of $V$ differ by an irrational number) and they cover $[0, 1)$ (every
$x$ is equivalent to some point of $V$). A uniform probability must be invariant under translation mod 1,
so every $V_q$ would have the same probability $p$, and

$$1 = P([0, 1)) = \sum_{q}P(V_q) = \sum_q p \in \{0, \infty\} .$$

Contradiction. So we can assign probabilities only to a restricted family of sets, the **events**.

## 2. Intuition: what the σ-algebra is for

Think of $\mathcal F$ as the list of yes-or-no questions whose answers you can assign a probability. It must
contain the questions built from others by "not" and by "or" over countably many. Countable is the right
size. It is enough for every question about limits, such as "does $X_n$ converge?", which is
$\bigcap_k\bigcup_N\bigcap_{m,n \ge N}\{\lvert X_m - X_n\rvert < 1/k\}$. And it is small enough to avoid Vitali's
set.

The integral then asks, for each height $y$, how much probability sits where $X$ is about $y$, and adds
height times probability. That is why it treats dice, densities and mixtures uniformly, and why
limits behave well.

The explorer on the Tour tab shows the integral from below, four sequences of functions with and
without domination, and densities as importance weights.

## 3. Definitions

**σ-algebra.** A collection $\mathcal F$ of subsets of $\Omega$ with $\Omega \in \mathcal F$, closed under complements and
countable unions (hence countable intersections). The σ-algebra **generated** by a collection
$\mathcal C$, written $\sigma(\mathcal C)$, is the smallest one containing it. The **Borel** σ-algebra
$\mathcal B(\mathbb R) = \sigma(\text{open sets}) = \sigma(\{(-\infty, x]\})$.

**Measure.** $\mu : \mathcal F \to [0, \infty]$ with $\mu(\emptyset) = 0$ and
$\mu(\bigsqcup_i A_i) = \sum_i\mu(A_i)$ for disjoint $A_i$. A **probability** is a measure with $P(\Omega) = 1$.
Countable additivity is equivalent to finite additivity plus **continuity**: $A_n \uparrow A$ implies
$P(A_n) \uparrow P(A)$.

**Random variable.** A function $X : \Omega \to \mathbb R$ with $X^{-1}(B) \in \mathcal F$ for every Borel $B$;
equivalently $\{X \le x\} \in \mathcal F$ for all $x$. Sums, products, limits, suprema and continuous
functions of random variables are random variables. The **law** of $X$ is $\mu_X = P \circ X^{-1}$ on
$\mathcal B(\mathbb R)$, and its **distribution function** is $F(x) = \mu_X((-\infty, x])$.
$\sigma(X) = \{X^{-1}(B)\}$ is the information that $X$ carries.

**Integral.** For simple $\varphi = \sum_{j=1}^m c_j\mathbf 1_{A_j} \ge 0$, set $\int\varphi\,dP = \sum_jc_jP(A_j)$. For
measurable $X \ge 0$,

$$\mathbb E X = \int X\,dP = \sup\Big\{\int\varphi\,dP : 0 \le \varphi \le X, \;\varphi \text{ simple}\Big\} \in [0, \infty] .$$

For general $X$, $\mathbb E X = \mathbb E X^+ - \mathbb E X^-$ when $\mathbb E\lvert X\rvert < \infty$. The explicit approximations
$\varphi_n = \min\big(n, 2^{-n}\lfloor 2^nX\rfloor\big)$ increase to $X$, and $0 \le X - \varphi_n \le 2^{-n}$ where
$X < n$.

**Change of variables.** $\mathbb E\,g(X) = \int_{\mathbb R}g\,d\mu_X$. If $\mu_X$ has a density $f$, this is
$\int g(x)f(x)\,dx$. If it has a mass function, it is $\sum_x g(x)p(x)$. One theorem covers both.

## 4. Worked examples

**Example 1 (the simple-function approximation).** For $X = U^2$ with $U$ uniform on $[0, 1]$, the
approximations $\varphi_n$ have expectations 0.146, 0.232, 0.305 and 0.331 at $n = 1, 2, 4, 8$. They increase to
$\mathbb E X = \frac13$, with gap at most $2^{-n}$.

**Example 2 (three ways for limits to fail).** Each of these tends to 0 pointwise with integral 1:
- $f_n = n\mathbf 1_{(0, 1/n)}$ on $[0, 1]$: the mass escapes upward;
- $f_n = \mathbf 1_{[n, n+1)}$ on $[0, \infty)$ with Lebesgue measure: it escapes sideways;
- $f_n = \frac1n\mathbf 1_{[0, n)}$: it spreads out, even though the convergence is uniform.

In probability terms, $X_n = n\mathbf 1\{U < 1/n\}$ has $X_n \to 0$ almost surely and $\mathbb E X_n = 1$. By contrast,
$x^n$ on $[0, 1]$ is dominated by 1, and $\int x^n = 1/(n+1) \to 0$, as dominated convergence promises.

**Example 3 (a mixed law).** A server answers a request immediately with probability $\frac12$; otherwise it
takes an Exponential(1) time. The law $\mu = \frac12\delta_0 + \frac12\,\text{Exp}(1)$ has neither a density nor a
mass function, but $\mathbb E T = \frac12 \cdot 0 + \frac12 \cdot 1 = \frac12$ and
$\mathbb E T^2 = \frac12 \cdot 2 = 1$. Its density with respect to $\delta_0 + \lambda$ (point mass plus Lebesgue)
is $\frac12$ at 0 and $\frac12e^{-t}$ for $t > 0$.

**Example 4 (importance weights).** With $P = N(0, 1)$ and $Q = N(\mu, 1)$,
$\frac{dP}{dQ}(x) = \exp(-\mu x + \mu^2/2)$, $\mathbb E_Q w = 1$ and $\mathbb E_Q w^2 = e^{\mu^2}$. To estimate
$P(X > 2) = 0.02275$, sampling from $Q$ with $\mu = 2$ and weighting cuts the variance of the
estimator 18-fold compared with plain Monte Carlo. At $\mu = 3$ the weights have variance $e^9 - 1 \approx 8100$.
The sample variance from a million draws is only 720, because the rare huge weights that make up most
of the variance are seldom drawn.

## 5. Faded example

Prove that if $X \ge 0$ and $\mathbb E X = 0$, then $X = 0$ almost surely.

1. For each $n$, $X \ge \frac1n\mathbf 1\{X \ge 1/n\}$, a simple function below $X$. So
   $0 = \mathbb E X \ge$ ____.
2. Hence $P(X \ge 1/n) =$ ____ for every $n$.
3. $\{X > 0\} = \bigcup_n\{X \ge 1/n\}$, an increasing union, so by continuity of $P$,
   $P(X > 0) = \lim_n$ ____ $= 0$.

(Answers: $\frac1nP(X \ge 1/n)$; 0; $P(X \ge 1/n)$.) This is Markov's inequality at work, and the reason
statements about expectations hold "almost surely" rather than everywhere.

## 6. Quick checks

1. Is the set of $\omega$ where $X_n(\omega)$ converges an event? *(Yes: it is a countable combination of events $\{\lvert X_m - X_n\rvert < 1/k\}$.)*
2. Can a continuous distribution function belong to a law with no density? *(Yes: the Cantor distribution.)*
3. If $X_n \to X$ almost surely and $\lvert X_n\rvert \le 5$, does $\mathbb E X_n \to \mathbb E X$? *(Yes, by bounded convergence.)*
4. When does $\mathrm{KL}(P \Vert Q) = \infty$? *(At least when $P \not\ll Q$.)*
5. $P(A_n) = 2^{-n}$. How many of the $A_n$ happen? *(Finitely many, almost surely: Borel–Cantelli.)*

## 7. Theory

### 7.1 Constructing measures

**π–λ theorem (Dynkin).** If two probability measures agree on a collection $\mathcal C$ closed under finite
intersections (a π-system), they agree on $\sigma(\mathcal C)$. Since half-lines $(-\infty, x]$ form a π-system
generating $\mathcal B(\mathbb R)$, **a law on $\mathbb R$ is determined by its distribution function**.

**Carathéodory's extension theorem.** A countably additive $\mu_0$ on an algebra $\mathcal A$ (closed under
complements and finite unions) extends to a measure on $\sigma(\mathcal A)$, uniquely if $\mu_0$ is
σ-finite. The proof defines an outer measure $\mu^*(E) = \inf\{\sum_i\mu_0(A_i) : E \subseteq \bigcup_iA_i\}$ and
shows it is countably additive on the sets $E$ that split every set additively,
$\mu^*(T) = \mu^*(T \cap E) + \mu^*(T \setminus E)$.

Applied to finite unions of intervals with $\mu_0((a, b]) = F(b) - F(a)$, it gives the **Lebesgue–Stieltjes
measure** of any non-decreasing right-continuous $F$. With $F(x) = x$ it gives Lebesgue measure. So every
distribution function is the distribution function of a unique law, and $X = F^{-1}(U)$ realises it on
$([0, 1], \mathcal B, \lambda)$. Infinite products of probability spaces, needed for "an i.i.d. sequence", exist by
the Kolmogorov extension theorem.

### 7.2 The convergence theorems

**Monotone convergence theorem.** If $0 \le X_n \uparrow X$, then $\mathbb E X_n \uparrow \mathbb E X$.

*Proof.* $\mathbb E X_n$ increases to some $L \le \mathbb E X$. For the reverse, fix a simple
$0 \le \varphi = \sum_jc_j\mathbf 1_{A_j} \le X$ and $c < 1$. The sets $E_n = \{X_n \ge c\varphi\}$ increase to $\Omega$
(where $\varphi > 0$, $X > c\varphi$ eventually). So $\mathbb E X_n \ge c\sum_jc_jP(A_j \cap E_n) \to c\int\varphi$ by
continuity of $P$. Thus $L \ge c\int\varphi$; let $c \uparrow 1$ and take the sup over $\varphi$. $\square$

MCT gives linearity of the integral (via the explicit $\varphi_n$) and the series rule
$\mathbb E\sum_kX_k = \sum_k\mathbb E X_k$ for $X_k \ge 0$.

**Fatou's lemma.** If $X_n \ge 0$, then $\mathbb E\liminf X_n \le \liminf\mathbb E X_n$.

*Proof.* $Y_n = \inf_{k \ge n}X_k$ increases to $\liminf X_n$ and $Y_n \le X_k$ for $k \ge n$. Apply MCT to
$Y_n$. $\square$

**Dominated convergence theorem.** If $X_n \to X$ almost surely, $\lvert X_n\rvert \le Y$ and $\mathbb E Y < \infty$, then
$\mathbb E\lvert X_n - X\rvert \to 0$, so $\mathbb E X_n \to \mathbb E X$.

*Proof.* $2Y - \lvert X_n - X\rvert \ge 0$ and tends to $2Y$. Fatou gives
$\mathbb E\,2Y \le \liminf\mathbb E(2Y - \lvert X_n - X\rvert) = \mathbb E\,2Y - \limsup\mathbb E\lvert X_n - X\rvert$. $\square$

The sharp condition is **uniform integrability**:
$\lim_{K \to \infty}\sup_n\mathbb E[\lvert X_n\rvert;\,\lvert X_n\rvert > K] = 0$. If $X_n \to X$ in probability, then
$\mathbb E\lvert X_n - X\rvert \to 0$ if and only if $\{X_n\}$ is uniformly integrable (Vitali's convergence theorem).
$\sup_n\mathbb E\lvert X_n\rvert^{p} < \infty$ for some $p > 1$ is a convenient sufficient condition. The sequence
$n\mathbf 1\{U < 1/n\}$ fails it: $\mathbb E[X_n; X_n > K] = 1$ for $n > K$.

**Differentiating under the integral.** If $\theta \mapsto f_\theta(x)$ is differentiable and
$\lvert\partial_\theta f_\theta(x)\rvert \le g(x)$ with $\mathbb E g(X) < \infty$ for $\theta$ near $\theta_0$, then
$\frac d{d\theta}\mathbb E f_\theta(X) = \mathbb E\,\partial_\theta f_\theta(X)$ at $\theta_0$. Proof: the mean value theorem bounds the
difference quotients by $g$, and DCT applies. This is the condition behind every pathwise
(reparameterisation) gradient estimator.

### 7.3 Borel–Cantelli and modes of convergence

**Borel–Cantelli lemmas.** Let $\{A_n \text{ i.o.}\} = \bigcap_N\bigcup_{n \ge N}A_n$.
1. If $\sum_nP(A_n) < \infty$, then $P(A_n \text{ i.o.}) = 0$.
2. If the $A_n$ are independent and $\sum_nP(A_n) = \infty$, then $P(A_n \text{ i.o.}) = 1$.

*Proof.* (1) $P(\bigcup_{n \ge N}A_n) \le \sum_{n \ge N}P(A_n) \to 0$. (2)
$P(\bigcap_{n=N}^M A_n^c) = \prod_{n=N}^M(1 - P(A_n)) \le \exp(-\sum_{n=N}^MP(A_n)) \to 0$ as $M \to \infty$. $\square$

In simulation, independent events with $P(A_n) = 1/n^2$ happened once in the first million trials (at
$n = 1$, where the probability is 1), while those with $P(A_n) = 1/n$ happened 9 times, the last at
$n = 667{,}527$. They keep happening, but ever more rarely.

**Modes of convergence.** $X_n \to X$
- **almost surely** if $P(X_n \to X) = 1$;
- **in probability** if $P(\lvert X_n - X\rvert > \varepsilon) \to 0$ for each $\varepsilon > 0$;
- **in $L^p$** if $\mathbb E\lvert X_n - X\rvert^p \to 0$;
- **in distribution** if $\mathbb E g(X_n) \to \mathbb E g(X)$ for bounded continuous $g$.

Almost sure and $L^p$ convergence each imply convergence in probability, which implies convergence in
distribution. Convergence in probability implies almost sure convergence along a subsequence (choose
$n_k$ with $P(\lvert X_{n_k} - X\rvert > 2^{-k}) < 2^{-k}$ and use Borel–Cantelli). None of the converses
holds in general. The "typewriter" sequence of indicators sweeping $[0, 1]$ at finer and finer
resolutions converges in probability and in $L^1$ but at no point. These modes are what the weak and
strong laws of <Ref to="math/probability/limit-theorems">limit theorems</Ref> are statements about.

### 7.4 Absolute continuity and Radon–Nikodym

$\nu \ll \mu$ (**absolutely continuous**) if $\mu(A) = 0 \Rightarrow \nu(A) = 0$. $\nu \perp \mu$ (**singular**) if
some set $S$ has $\mu(S) = 0$ and $\nu(S^c) = 0$.

**Radon–Nikodym theorem.** If $\mu, \nu$ are σ-finite and $\nu \ll \mu$, there is a measurable $f \ge 0$, unique
$\mu$-a.e., with $\nu(A) = \int_Af\,d\mu$ for all $A$. Write $f = d\nu/d\mu$.

*Proof sketch (von Neumann).* For finite measures, let $\rho = \mu + \nu$. The map $g \mapsto \int g\,d\nu$ is a
bounded linear functional on $L^2(\rho)$, so by the Riesz representation theorem
$\int g\,d\nu = \int gh\,d\rho$ for some $h$, with $0 \le h \le 1$. Rearranging gives
$\int g(1 - h)\,d\nu = \int gh\,d\mu$. Absolute continuity rules out $h = 1$ on a set of positive measure,
and $f = h/(1 - h)$ works. $\square$

**Lebesgue decomposition.** Every σ-finite $\nu$ splits uniquely as $\nu = \nu_{ac} + \nu_s$ with $\nu_{ac} \ll \mu$
and $\nu_s \perp \mu$. Laws on $\mathbb R$ split further into discrete, absolutely continuous, and singular
continuous parts. The **Cantor distribution**, the law of $\sum_k 2B_k/3^k$ with fair bits $B_k$, is the
standard singular continuous example. Its distribution function is continuous, yet it lives on the Cantor
set, which has length $\lim(2/3)^k = 0$. It has mean $\frac12$ and variance $\frac18$ (simulation: 0.5005 and
0.1251) but no density.

**What this explains.**
- A **density** is $dP/d\lambda$. A **mass function** is $dP/d(\text{counting measure})$.
- **Importance sampling** is the identity $\mathbb E_P f = \mathbb E_Q[f\,\frac{dP}{dQ}]$, valid when $P \ll Q$ on the
  support of $f$. Its variance is governed by $\mathbb E_Q[(dP/dQ)^2]$, the $\chi^2$ divergence plus 1.
- The **KL divergence** is $\mathrm{KL}(P \Vert Q) = \int\log\frac{dP}{dQ}\,dP$ if $P \ll Q$, and $+\infty$
  otherwise. This is why a model that assigns zero probability to an observed event has infinite
  log-loss, and why data on a low-dimensional manifold make KL between a model and the data
  ill-behaved, which motivated Wasserstein GANs.
- **Change of measure** for stochastic processes (Girsanov's theorem) is a Radon–Nikodym derivative
  between path measures. It is how the ELBO of a diffusion model compares forward and reverse processes.

### 7.5 Conditional expectation

Let $\mathcal G \subseteq \mathcal F$ and $\mathbb E\lvert X\rvert < \infty$. For $X \ge 0$, $\nu(A) = \int_AX\,dP$ is a finite measure on
$\mathcal G$ with $\nu \ll P|_{\mathcal G}$. So Radon–Nikodym gives a $\mathcal G$-measurable $Y = d\nu/dP|_{\mathcal G}$ with

$$\int_AY\,dP = \int_AX\,dP \qquad \text{for all } A \in \mathcal G .$$

This $Y = \mathbb E[X \mid \mathcal G]$ is unique almost surely. For $\mathbb E X^2 < \infty$ it is the orthogonal projection of
$X$ onto the closed subspace $L^2(\Omega, \mathcal G, P)$. When $\mathcal G$ is generated by a finite partition it
is the average of $X$ over each cell. For $X = U^2$ and the quarters of $[0, 1]$, the averages are
$\frac1{48}, \frac7{48}, \frac{19}{48}, \frac{37}{48}$, and the mean squared error drops from 0.089 (predicting
$\mathbb E X$) to 0.0069.

Conditioning on $Y = y$ for continuous $Y$ means: compute $\mathbb E[X \mid \sigma(Y)] = g(Y)$ and read off
$g(y)$, which is defined only for almost every $y$. **Regular conditional distributions** $P(X \in \cdot \mid Y = y)$
exist when $X$ takes values in $\mathbb R^d$ (or any Polish space). The **Borel–Kolmogorov paradox** shows
why the σ-algebra matters. A uniform point on the sphere, conditioned on lying on a great circle, is
uniform on the circle if the circle is the equator and you condition on latitude. It is non-uniform if
the circle is a meridian and you condition on longitude. These are conditionings on two different
σ-algebras that both contain the same null event. The rules, the tower property, and martingales built on
them are in <a href="/math/probability/martingales/">martingales</a>.

## 8. Pitfalls

- **"Probability zero" is not "impossible".** Every individual outcome of a uniform draw has probability 0.
  Statements hold almost surely, and versions of $\mathbb E[X \mid \mathcal G]$ may differ on null sets.
- **Swapping limits and expectations without a dominating function.** The escaping spike
  $n\mathbf 1\{U < 1/n\}$ is the standard counterexample. In ML it appears as gradient estimators that are
  unbiased only when an integrability condition holds.
- **Uniform convergence is not enough on infinite measure.** $\frac1n\mathbf 1_{[0, n)} \to 0$ uniformly with
  integral 1.
- **Not every law has a density.** Point masses, mixtures and singular laws such as the Cantor
  distribution need the general integral, and "the density" of a distribution on a lower-dimensional
  manifold does not exist with respect to Lebesgue measure.
- **Conditioning on a null event is ambiguous** until you say which σ-algebra (which limiting
  procedure) you mean.

## 9. Simulation

[`sims/measure_theory.py`](../sims/measure_theory.py) checks every number in this chapter: the
simple-function approximations of $\mathbb E U^2$, the four sequences of Example 2, the importance weights at
$\mu = 0.5, 1, 2, 3$ (variance, effective sample size and KL), the Cantor distribution's moments,
Borel–Cantelli for $1/n^2$ and $1/n$, and conditional expectation on a partition.

## 12. Connections

- ← Completeness, $\limsup$ and $\liminf$, and uniform convergence come from
  <Ref to="math/calculus/real-analysis">real analysis</Ref>; countable additivity and Vitali's set from
  <Ref to="math/proof/countability">countability</Ref>.
- ← The laws of large numbers and the CLT in <Ref to="math/probability/limit-theorems">limit theorems</Ref>
  are statements about the modes of convergence defined here.
- → The integral on $\mathbb R^n$ in detail: [Lebesgue integration](/math/calculus/lebesgue-integration/). The
  modes of convergence in depth: [modes of convergence](/math/probability/modes-of-convergence/).
- → Conditional expectation given a σ-algebra is the foundation of
  [martingales](/math/probability/martingales/) and of
  [Brownian motion](/math/probability/brownian-motion/) and stochastic calculus.
- → Radon–Nikodym derivatives are the importance weights of [Monte Carlo](/math/statistics/monte-carlo/)
  and the integrands of KL divergences in [entropy and KL](/math/information/entropy-and-kl/).

## Further reading

Williams, *Probability with Martingales*, ch. 1–9, is the friendliest introduction. Billingsley,
*Probability and Measure*, develops the measure theory alongside the probability. Tao's *An Introduction
to Measure Theory* is free and careful about every construction.

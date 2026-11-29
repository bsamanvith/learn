# Brownian motion (the mathematics)

Brownian motion is a random continuous function $t \mapsto W_t$. It is the limit of a random walk, the
noise inside every stochastic differential equation, the Gaussian process with the simplest
covariance, and the reason diffusion equations are diffusion equations. This chapter builds it from
the random walk, proves the facts that make it strange, and computes the probabilities people use.

This chapter covers:
- why the random walk must be scaled by $\sqrt n$, and Donsker's theorem;
- the definition, and Lévy's construction of a process that meets it;
- scaling, symmetry, time inversion, and the covariance $\min(s, t)$;
- quadratic variation, infinite length and nowhere differentiability;
- the martingales $W_t$, $W_t^2 - t$ and $e^{\theta W_t - \theta^2 t/2}$, and what optional stopping gives;
- the reflection principle and the law of the running maximum;
- the first Itô integral, $\int_0^t W\,dW$.

## 1. Hook: the square-root law

Flip a fair coin $n$ times and step $\pm1$. The position $S_n = \xi_1 + \dots + \xi_n$ has mean 0 and
variance $n$, so after 10,000 steps the walker is typically about 100 from the start, not 0 and not
5,000. The central limit theorem says more: $S_n/\sqrt n$ is approximately $N(0, 1)$.

Now look at the whole path, not just its end. Put $n$ steps into each unit of time and shrink space by
$\sqrt n$:

$$W^{(n)}_t = \frac{S_{\lfloor nt\rfloor}}{\sqrt n} .$$

For each fixed $t$, $W^{(n)}_t \to N(0, t)$. Increments over disjoint time intervals use disjoint
coin flips, so they are independent. In the limit we expect a process with independent Gaussian
increments whose variance is the elapsed time. That process is Brownian motion.

## 2. Intuition: a path that is rough at every scale

Zoom in on a smooth curve and it straightens into its tangent. Zoom in on a Brownian path by a factor
$c$ in time, and it shrinks only by $\sqrt c$ in height, so after rescaling it looks exactly as rough
as before. No zoom level ever shows a tangent line. That is the picture behind every theorem below:

- Over a time step $h$, the path moves about $\sqrt h$, which is much larger than $h$. So difference
  quotients $\Delta W/h \approx h^{-1/2}$ blow up, and there is no derivative.
- Squared moves are about $h$, so they add up over $[0, t]$ to about $t$. Absolute moves are about
  $\sqrt h$, so they add up to about $t/\sqrt h \to \infty$. The path is infinitely long.

The path explorer on the Tour tab shows all three: the walk turning into a path, the self-similar zoom,
and the two sums as the partition is refined.

## 3. Definition

**Definition.** A **standard Brownian motion** is a stochastic process $(W_t)_{t \ge 0}$ on a
probability space $(\Omega, \mathcal F, P)$ such that

1. $W_0 = 0$;
2. for $0 \le t_0 < t_1 < \dots < t_k$, the increments $W_{t_1} - W_{t_0}, \dots, W_{t_k} - W_{t_{k-1}}$
   are independent;
3. $W_t - W_s \sim N(0, t - s)$ for $s < t$;
4. with probability 1, $t \mapsto W_t$ is continuous.

**Equivalent definition.** $W$ is a centred Gaussian process (every finite vector
$(W_{t_1}, \dots, W_{t_k})$ is jointly Gaussian with mean 0) with

$$\operatorname{Cov}(W_s, W_t) = \min(s, t),$$

and continuous paths. To see the equivalence, note that for $s \le t$,
$\operatorname{Cov}(W_s, W_t) = \operatorname{Var}W_s + \operatorname{Cov}(W_s, W_t - W_s) = s$. Conversely, a
jointly Gaussian vector of increments with zero covariances has independent entries (see
<Ref to="math/probability/joint-and-conditional">joint and conditional distributions</Ref>).

The **filtration** $\mathcal F_t = \sigma(W_u : u \le t)$ is the information revealed by time $t$.
Property 2 says $W_t - W_s$ is independent of $\mathcal F_s$.

## 4. Worked examples

**Example 1 (a probability).** Find $P(W_2 > 1)$ and $P(W_2 > 1 \mid W_1 = 1)$.

$W_2 \sim N(0, 2)$, so $P(W_2 > 1) = 1 - \Phi(1/\sqrt2) = 0.240$. Given $W_1 = 1$,
$W_2 = 1 + (W_2 - W_1)$ with the increment $N(0, 1)$ and independent of $W_1$. So the conditional
probability is $P(N(0, 1) > 0) = \frac12$.

**Example 2 (conditioning on the future).** Find the law of $W_s$ given $W_t = x$, for $s < t$.

$(W_s, W_t)$ is Gaussian with variances $s, t$ and covariance $s$. The conditional-Gaussian formula
gives mean $\frac st x$ and variance $s - s^2/t = s(t - s)/t$. The path given its endpoint is the
straight line from 0 to $x$ plus a Brownian bridge. At the midpoint of $[0, 1]$ the variance is
$\frac14$.

**Example 3 (the running maximum).** Find $P(\max_{s \le 1} W_s \ge 1)$.

By the reflection principle (§7.5) it is $2P(W_1 \ge 1) = 2(1 - \Phi(1)) = 0.317$. The simulation gives
0.311 on a grid of 2,000 steps. The grid misses excursions between grid points, so it reads slightly
low.

**Example 4 (exit from an interval).** Start at 0 and run until the path first hits $-1$ or $2$. Find
the probability of exiting at $2$ and the expected exit time.

Let $\tau$ be the exit time. $W_{t \wedge \tau}$ is a bounded martingale, so optional stopping gives
$0 = \mathbb E W_\tau = 2p - (1 - p)$, so $p = \frac13$. Next, $W_{t \wedge \tau}^2 - t \wedge \tau$ is a
martingale, so $\mathbb E\,(t \wedge \tau) = \mathbb E W_{t \wedge \tau}^2$. Letting $t \to \infty$
(monotone convergence on the left, bounded convergence on the right) gives
$\mathbb E\tau = \mathbb E W_\tau^2 = 4 \cdot \frac13 + 1 \cdot \frac23 = 2 = ab$.

## 5. Faded example

Find $\mathbb E[W_1 W_2 W_3]$ and $\mathbb E[W_1^2 W_2^2]$.

1. All odd moments of a centred Gaussian vector vanish, so $\mathbb E[W_1W_2W_3] = 0$.
2. Write $W_2 = W_1 + Z$ with $Z \sim N(0, 1)$ independent of $W_1$. Then
   $W_1^2W_2^2 = W_1^4 + 2W_1^3Z + W_1^2Z^2$.
3. Take expectations: $\mathbb E W_1^4 = 3$, the middle term is ____, and $\mathbb E[W_1^2Z^2] =$ ____.
4. So $\mathbb E[W_1^2W_2^2] =$ ____.

(Answers: $0$; $1$; $4$. Isserlis' theorem gives the same:
$\mathbb E[W_1^2]\,\mathbb E[W_2^2] + 2\operatorname{Cov}(W_1, W_2)^2 = 1 \cdot 2 + 2 \cdot 1 = 4$.)

## 6. Quick checks

1. What is $\operatorname{Var}(W_5 - 2W_1)$? *(Write it as $(W_5 - W_1) - W_1$: $4 + 1 = 5$.)*
2. Is $X_t = -W_t$ a Brownian motion? Is $2W_{t/4}$? Is $W_{2t}$? *(Yes; yes; no, its variance is $2t$.)*
3. What is $\lim \sum (\Delta W)^2$ over finer and finer partitions of $[1, 4]$? *(3.)*
4. Why can't a Brownian path have bounded variation? *(Then its quadratic variation would be 0.)*
5. State the law of $\max_{s \le t} W_s$. *(The same as $\lvert W_t\rvert$.)*

## 7. Theory

### 7.1 Donsker's theorem

Let $\xi_1, \xi_2, \dots$ be i.i.d. with mean 0 and variance 1, and let $W^{(n)}$ be the scaled walk of
§1, linearly interpolated between grid points so that it is continuous.

**Theorem (Donsker, 1951).** $W^{(n)} \to W$ in distribution on the space $C[0, 1]$ of continuous
functions with the sup norm. That is, $\mathbb E F(W^{(n)}) \to \mathbb E F(W)$ for every bounded
continuous $F : C[0, 1] \to \mathbb R$.

The finite-dimensional laws converge by the multivariate CLT applied to independent blocks of steps
(<Ref to="math/probability/limit-theorems">limit theorems</Ref>). The hard part is tightness: the paths
must not develop wild oscillations as $n$ grows, which is controlled by maximal inequalities. Because
$F$ can be any continuous functional, Donsker's theorem gives the limits of $\max_k S_k/\sqrt n$, of the
fraction of time the walk is positive, and so on, all by computing them once for Brownian motion. This
is why the result is called the **invariance principle**: the limit does not depend on the step law.

### 7.2 Existence: Lévy's construction

It is not obvious that properties 1–4 can hold together. Here is Lévy's construction on $[0, 1]$.

Let $D_k = \{j2^{-k}\}$ be the dyadic points of level $k$, and let $Z_d$, $d \in \bigcup_k D_k$, be
i.i.d. $N(0, 1)$. Set $W_0 = 0$ and $W_1 = Z_1$. Having defined $W$ on $D_{k-1}$, for each new point
$d \in D_k \setminus D_{k-1}$ with neighbours $d^\pm = d \pm 2^{-k}$ set

$$W_d = \frac{W_{d^-} + W_{d^+}}{2} + 2^{-(k+1)/2}Z_d .$$

This is exactly the conditional law of the midpoint given the endpoints (Example 2 with $t - s = s$).
An induction shows that the increments on $D_k$ are independent $N(0, 2^{-k})$. Let $F_k$ be the
piecewise-linear interpolation through the points of $D_k$. Then $F_k - F_{k-1}$ has maximum
$2^{-(k+1)/2}\max_{d \in D_k}\lvert Z_d\rvert$. Since

$$P\Big(\max_{d \in D_k}\lvert Z_d\rvert > c\sqrt k\Big) \le 2^k e^{-c^2k/2}$$

is summable for $c > \sqrt{2\ln 2}$, Borel–Cantelli says that eventually $\max\lvert Z_d\rvert \le c\sqrt k$.
Then $\sum_k \sqrt k\,2^{-k/2} < \infty$, so $F_k$ converges uniformly to a continuous limit $W$. The
limit has the right finite-dimensional laws on the dense set of dyadics, hence everywhere by
continuity. Gluing independent copies on $[n, n+1]$ gives $W$ on $[0, \infty)$.

### 7.3 Invariances

If $W$ is a standard Brownian motion, so are:

- $-W_t$ (symmetry);
- $\frac1{\sqrt c}W_{ct}$ for $c > 0$ (Brownian scaling);
- $W_{s+t} - W_s$ for fixed $s$ (simple Markov property);
- $tW_{1/t}$ for $t > 0$, with value 0 at $t = 0$ (time inversion).

Each is a centred Gaussian process; check that its covariance is $\min(s, t)$. For time inversion,
$\operatorname{Cov}(sW_{1/s}, tW_{1/t}) = st\min(1/s, 1/t) = \min(s, t)$. Continuity at 0 of $tW_{1/t}$
is the strong law $W_u/u \to 0$. The Brownian bridge $B_t = W_t - tW_1$ on $[0, 1]$ has covariance
$\min(s, t) - st$; it is Brownian motion conditioned to return to 0 at time 1.

### 7.4 Quadratic variation and roughness

**Theorem.** Let $\pi_n$ be partitions $0 = t_0 < \dots < t_{m} = t$ with mesh
$\lvert\pi_n\rvert = \max_i(t_{i+1} - t_i) \to 0$. Then

$$Q_n = \sum_i (W_{t_{i+1}} - W_{t_i})^2 \to t \quad \text{in } L^2 .$$

*Proof.* Write $\Delta_i = W_{t_{i+1}} - W_{t_i}$ and $h_i = t_{i+1} - t_i$. The terms $\Delta_i^2 - h_i$ are
independent with mean 0 and variance $2h_i^2$, since $\operatorname{Var}(Z^2) = 2$ for a standard
normal. So $\mathbb E(Q_n - t)^2 = 2\sum_i h_i^2 \le 2t\lvert\pi_n\rvert \to 0$. $\square$

If the meshes are summable (for example dyadic partitions), Borel–Cantelli upgrades this to almost sure
convergence.

**Corollary (infinite variation).** Almost surely, $W$ has unbounded variation on every interval. If the
total variation $V$ on $[0, t]$ were finite, then
$Q_n \le \max_i\lvert\Delta_i\rvert\cdot V \to 0$ by uniform continuity, contradicting $Q_n \to t > 0$.

**Theorem (Paley–Wiener–Zygmund, 1933).** Almost surely, $W$ is differentiable at no point.

*Sketch.* If $W$ were differentiable at some $s \in [0, 1]$ with $\lvert W'(s)\rvert < M$, then for large
$n$, three consecutive increments over intervals of length $1/n$ near $s$ would all be at most $7M/n$.
For a fixed position, the three increments are independent $N(0, 1/n)$, so that has probability at
most $(14M/\sqrt{2\pi n})^3 = O(n^{-3/2})$. There are $n$ positions, so the total is $O(n^{-1/2}) \to 0$. $\square$

A Brownian path is, however, Hölder continuous of every order $\gamma < \frac12$ (Kolmogorov's
continuity theorem), and of no order $\gamma \ge \frac12$. Lévy's modulus makes this sharp:
$\sup_{\lvert t-s\rvert \le h}\lvert W_t - W_s\rvert \sim \sqrt{2h\log(1/h)}$.

### 7.5 Martingales and the reflection principle

For $s < t$, write $W_t = W_s + (W_t - W_s)$ with the increment independent of $\mathcal F_s$. Then

$$\mathbb E[W_t \mid \mathcal F_s] = W_s, \qquad \mathbb E[W_t^2 - t \mid \mathcal F_s] = W_s^2 - s, \qquad \mathbb E\big[e^{\theta W_t - \theta^2t/2} \,\big|\, \mathcal F_s\big] = e^{\theta W_s - \theta^2s/2} .$$

The last uses $\mathbb E e^{\theta Z} = e^{\theta^2\sigma^2/2}$ for $Z \sim N(0, \sigma^2)$. Combined with the
optional stopping theorem of the <a href="/math/probability/martingales/">martingales</a> chapter, these
give Example 4 and, with the exponential martingale, the Laplace transform of the hitting time
$T_a = \inf\{t : W_t = a\}$: $\mathbb E e^{-\lambda T_a} = e^{-a\sqrt{2\lambda}}$.

**Strong Markov property.** For a stopping time $T$ with $T < \infty$, the process $W_{T + t} - W_T$ is a
Brownian motion independent of $\mathcal F_T$. (Proved by approximating $T$ from above by stopping times
with countably many values.)

**Reflection principle.** For $a > 0$, define $\tilde W_t = W_t$ for $t \le T_a$ and
$\tilde W_t = 2a - W_t$ for $t > T_a$. By the strong Markov property and symmetry, $\tilde W$ is again a
Brownian motion. For $b \le a$, the event $\{M_t \ge a, W_t \le b\}$ (where $M_t = \max_{s \le t}W_s$)
is mapped one-to-one onto $\{\tilde W_t \ge 2a - b\}$. Hence

$$P(M_t \ge a,\; W_t \le b) = P(W_t \ge 2a - b) .$$

Taking $b = a$ and adding $P(W_t > a)$ gives

$$P(M_t \ge a) = 2P(W_t \ge a) = P(\lvert W_t\rvert \ge a) .$$

**Consequences.**
- $M_t \overset{d}{=} \lvert W_t\rvert$, so $\mathbb E M_t = \sqrt{2t/\pi}$.
- $P(T_a \le t) = 2\big(1 - \Phi(a/\sqrt t)\big)$. This tends to 1 as $t \to \infty$, so every level is
  hit, and the hitting time has density $\frac{a}{\sqrt{2\pi t^3}}e^{-a^2/2t}$. Its tail is of order
  $t^{-1/2}$, so $\mathbb E T_a = \infty$.
- In one dimension, Brownian motion is recurrent: it returns to 0 infinitely often, at arbitrarily
  large times and, by time inversion, at arbitrarily small ones.

### 7.6 The arcsine law

Let $A = \lvert\{t \le 1 : W_t > 0\}\rvert$ be the time spent positive. Lévy's arcsine law says

$$P(A \le x) = \frac2\pi\arcsin\sqrt x .$$

The density $\frac1{\pi\sqrt{x(1-x)}}$ is U-shaped. A fair game is much more likely to be lopsided than
balanced: with probability $0.41$, one side leads for more than 90% of the time. By Donsker's theorem
the same holds for long coin-tossing games.

### 7.7 The first Itô integral

Try to define $\int_0^1 W\,dW$ as a limit of Riemann sums over partitions $t_i$. Left-point sums give

$$\sum_i W_{t_i}(W_{t_{i+1}} - W_{t_i}) = \tfrac12 W_1^2 - \tfrac12\sum_i(\Delta_i)^2 \to \tfrac12(W_1^2 - 1),$$

by the algebra $a(b - a) = \frac12(b^2 - a^2) - \frac12(b - a)^2$ and the quadratic variation theorem.
Right-point sums give $\frac12(W_1^2 + 1)$ and midpoints give $\frac12W_1^2$. The answer depends on the
evaluation point, which never happens for paths of bounded variation. The left-point choice gives a
martingale, $\frac12(W_t^2 - t)$, and is the **Itô integral**. The rule behind the extra $-\frac12$ is
$(dW)^2 = dt$, and it becomes Itô's formula,
$df(W_t) = f'(W_t)\,dW_t + \frac12f''(W_t)\,dt$. This is where
<Ref to="math/ode/sdes-and-ito">SDEs and Itô calculus</Ref> begins.

## 8. Pitfalls

- **"Brownian motion is a random walk."** It is the limit of one, with time and space scaled in the
  ratio $n : \sqrt n$. A walk with steps of size $\Delta t$ instead of $\sqrt{\Delta t}$ converges to the
  zero function.
- **Simulated maxima and hitting times are biased.** A path sampled on a grid misses the excursions
  between grid points, so simulated maxima read low and hitting times high, with an error of order
  $\sqrt{\Delta t}$. A Brownian-bridge correction removes most of it.
- **The chain rule fails.** $d(W^2) \ne 2W\,dW$. If you integrate an SDE with the ordinary chain rule
  you lose the $\frac12f''\,dt$ term.
- **"Every level is hit, so the wait is finite on average."** $P(T_a < \infty) = 1$ but
  $\mathbb E T_a = \infty$.
- **Measurability of path events.** "The path is continuous" or "the maximum over $[0, 1]$ exceeds
  $a$" involve uncountably many times. They make sense because the paths are continuous, so the
  maximum over $[0, 1]$ equals the maximum over the rationals.

## 9. Simulation

[`sims/brownian_motion.py`](../sims/brownian_motion.py) checks every number in this chapter:

- Donsker. With 10,000 coin flips, the scaled endpoint has variance 0.989 and
  $P(S \le 1) = 0.842$, against $\Phi(1) = 0.841$.
- Variation. On one path at mesh $2^{-20}$, $\sum(\Delta W)^2 = 1.001$ and
  $\sum\lvert\Delta W\rvert = 817$, against $\sqrt{2n/\pi} = 817$.
- Reflection. $P(M_1 \ge a)$ is 0.609, 0.311 and 0.045 for $a = 0.5, 1, 2$, against
  0.617, 0.317 and 0.046. The simulated values are slightly low, for the grid reason above.
- Covariance and bridge. The simulated $\operatorname{Cov}(W_{0.3}, W_{0.7})$ is 0.305, and the
  variance of the bridge at $\frac12$ is 0.250.
- Arcsine law. The simulated $P(A \le 0.1)$ is 0.202, against 0.205.
- Itô. The left-point sum is $-0.0386$, against $\frac12(W_1^2 - 1) = -0.0381$ on the same path.
- Exit. For the interval $(-1, 2)$, the simulated exit probability is 0.346 against $\frac13$, and the
  mean exit time is 2.07 against 2.

## 12. Connections

- ← The scaling and the finite-dimensional limits come from the CLT in
  <Ref to="math/probability/limit-theorems">limit theorems</Ref>. Gaussian conditioning comes from
  <Ref to="math/probability/joint-and-conditional">joint and conditional distributions</Ref>.
- → Brownian motion drives <Ref to="math/ode/sdes-and-ito">SDEs and Itô calculus</Ref>, and through them
  the forward and reverse processes of [diffusion models](/ml/generative/diffusion/) and
  [score-based generative models](/ml/generative/score-and-guidance/). The density of a diffusion obeys
  the [Fokker–Planck equation](/math/ode/fokker-planck/).
- → Optional stopping and the three martingales are developed in general in
  [martingales](/math/probability/martingales/). The covariance view continues in
  [Gaussian processes](/ml/classical/gaussian-processes/).
- ↔ Physicists meet the same object as
  <Ref to="physics/stochastic/brownian-motion">Brownian motion of a particle</Ref>, with a diffusion constant $D$ so that $\langle x^2\rangle = 2Dt$.

## Further reading

Mörters and Peres, *Brownian Motion*, ch. 1–2, is rigorous, readable and free in draft. Durrett,
*Probability: Theory and Examples*, ch. 8, proves Donsker's theorem. Song et al. (2021) show how a
diffusion model is an SDE driven by Brownian motion.

# Random walks and diffusion

The tour showed the $\sqrt n$ spread, derived the diffusion equation from the walk's update rule, met
Pólya's theorem and the heavy-tailed wait for a first passage. This text proves all of it: the exact
law of the walk and its normal limit, the diffusion limit with an explicit error term, Pólya's theorem
via the renewal identity $P(\text{return}) = 1 - 1/U$, the reflection principle and the $t^{-1/2}$ tail,
and the gambler's-ruin formulas by martingales.

Notation: $S_n = X_1 + \dots + X_n$ with i.i.d. steps; the **simple random walk** (SRW) on $\mathbb Z^d$ moves
to one of its $2d$ neighbours with probability $\frac1{2d}$ each. $u_n = P(S_n = 0)$, starting at 0. $T$ is
a hitting time. $a$ is the step length, $\tau$ the step duration, $D = a^2/2\tau$.

## 1. Hook: a photon's escape

A photon born in the Sun's core is absorbed and re-emitted in a random direction after travelling, on
average, well under a centimetre. To cross the 700,000 km to the surface it needs about
$(R/\ell)^2$ steps, not $R/\ell$: with $\ell$ around a millimetre that's $5\times10^{23}$ steps, and the
journey takes on the order of $10^4$–$10^5$ years. Light that would cross the Sun in 2 seconds in a
straight line takes longer than human civilisation to random-walk out. The square in $(R/\ell)^2$ is the
subject of this chapter.

## 2. Intuition: variances add, distances don't

Independent steps can point either way, so their *displacements* partly cancel, but their *variances*
can only add. After $n$ steps of variance $\sigma^2$, the variance is $n\sigma^2$ and the typical distance
is $\sigma\sqrt n$. Running for four times as long gets you only twice as far.

Two more pictures carry the rest. Averaged over many walkers, the density at $x$ is fed equally from
$x - a$ and $x + a$, so it moves towards the *average of its neighbours*: that is what a second
derivative measures, and it gives the diffusion equation. And whether a walker comes home depends on
how much room there is to get lost in: in $d$ dimensions the walk at time $n$ is spread over a region of
volume $\sim n^{d/2}$, so the chance of being at the origin is $\sim n^{-d/2}$, and these chances add up to
infinity only for $d \le 2$.

## 3. Definition

**Random walk.** $S_0 = 0$, $S_n = \sum_{i=1}^nX_i$ with $X_i$ i.i.d. On $\mathbb Z$ the SRW has
$P(X_i = 1) = P(X_i = -1) = \frac12$.

**Recurrence.** A walk is **recurrent** if $P(S_n = 0 \text{ for some } n \ge 1) = 1$ and **transient** otherwise.

**First-passage time.** $T_a = \min\{n \ge 1 : S_n = a\}$ (with $\min\emptyset = \infty$).

**Diffusion equation.** $\partial_tp = D\,\partial_x^2p$ (in $d$ dimensions $\partial_tp = D\nabla^2p$), with $D$ the
**diffusion coefficient**, units of length²/time.

## 4. Worked examples

### (a) A hundred steps

$S_{100}$ is even, and $P(S_{100} = k) = \binom{100}{(100 + k)/2}2^{-100}$. Exactly,
$P(|S_{100}| \le 10) = 0.7287$; the normal approximation with variance 100 and a continuity correction
($\pm 11$, since the lattice spacing is 2) gives $\Phi(1.1) - \Phi(-1.1) = 0.7287$ as well. The chance of
being exactly at 0 is $\binom{100}{50}2^{-100} = 0.07959$, and the local limit theorem predicts
$2/\sqrt{2\pi\cdot100} = 0.07979$ (the factor 2 is for parity: only even sites are possible).

### (b) Diffusion from the update rule

With $a = 1$, $\tau = 1$, so $D = \frac12$: evolve the exact update $p(x, t + 1) = \frac12[p(x - 1, t) + p(x + 1, t)]$ from a
point mass for 200 steps. On the even sites the result matches twice the heat kernel
$2\cdot e^{-x^2/4Dt}/\sqrt{4\pi Dt}$ to within $7\times10^{-5}$ everywhere (peak $0.05635$ against $0.05642$).

### (c) Pólya's numbers

The expected number of returns to the origin by step 600 is $18.6$ in 1-D (growing like $\sqrt n$) and
$1.9$ in 2-D (growing like $\log n$, so slowly that about a quarter of 2-D walkers still haven't come
home by step 20,000, even though all of them will). In 3-D the total over all time is finite, $U = \sum_{n\ge0}u_n = 1.5164$,
so the return probability is $1 - 1/U = 0.3405$ (Theorem 4).

### (d) Gambler's ruin

Start with 10 chips, stop at 0 or 30. With a fair coin you reach 30 with probability $\frac13$ after 200
flips on average. With $p = 0.49$ per flip: $0.2120$, after $182$ flips. With $p = 0.47$: $0.0650$. And
starting with 100 and aiming for 200 at $p = 0.49$, the chance is $0.018$, one in 56. A 1% edge, compounded
over a long game, is almost certain ruin; that is the casino's business model.

## 5. Faded example

A walker on $\mathbb Z$ steps right with probability $p$ and left with $q = 1 - p$, each step taking time $\tau$ and length $a$.

1. $\mathbb E[S_n] = n(\underline{\quad})a$ and $\operatorname{Var}(S_n) = 4npq\,\underline{\quad}$.
2. The update rule is $p(x, t + \tau) = p\cdot p(x - a, t) + \underline{\quad}$.
3. Taylor-expanding gives $\partial_tp = -v\,\partial_xp + D\,\partial_x^2p$ with $v = \underline{\quad}$ and $D = \underline{\quad}$ (to leading order as $p \to \frac12$).
4. The cloud's centre moves like $t$ and its width like $\underline{\quad}$, so after long enough the drift always wins.

<details><summary>Answers</summary>

1. $\mathbb E[S_n] = n(p - q)a$; $\operatorname{Var}(S_n) = 4npq\,a^2$ (each step has variance $a^2[1 - (p - q)^2] = 4pq\,a^2$).
2. $p(x, t + \tau) = p\cdot p(x - a, t) + q\cdot p(x + a, t)$.
3. $v = (p - q)a/\tau$, $D = a^2/2\tau$ (exactly $D = 2pq\,a^2/\tau$).
4. $\sqrt t$: drift $vt$ beats spread $\sqrt{2Dt}$ once $t \gg 2D/v^2$.

</details>

## 6. Quick checks

<details><summary>Why is the spread $\sqrt n$ and not $n$?</summary>

Variances of independent steps add, so $\operatorname{Var}S_n = n\sigma^2$; distance is the square root of variance.

</details>

<details><summary>Write the heat kernel and its variance.</summary>

$p(x, t) = e^{-x^2/4Dt}/\sqrt{4\pi Dt}$, with $\langle x^2\rangle = 2Dt$ (in $d$ dimensions, $\langle\lVert x\rVert^2\rangle = 2dDt$).

</details>

<details><summary>Is the SRW on $\mathbb Z^3$ recurrent? What is the chance of ever returning?</summary>

No, transient. About 0.3405.

</details>

## 7. Theory

### The law of the walk and its normal limit

**Theorem 1.** For i.i.d. steps with mean $\mu$ and variance $\sigma^2 < \infty$: $\mathbb ES_n = n\mu$,
$\operatorname{Var}S_n = n\sigma^2$, and $(S_n - n\mu)/(\sigma\sqrt n) \to N(0, 1)$ in distribution. For the SRW on
$\mathbb Z$, exactly, $P(S_n = k) = \binom{n}{(n + k)/2}2^{-n}$ when $n + k$ is even, and

$$
P(S_{2m} = 0) = \binom{2m}{m}4^{-m} = \frac{1}{\sqrt{\pi m}}\big(1 + O(1/m)\big).
$$

*Proof.* Means add by linearity; variances add because the steps are independent (the covariances
vanish). The normal limit is the <Ref to="math/probability/limit-theorems">central limit theorem</Ref>. For
the exact law, $S_n = k$ means $(n + k)/2$ right steps among $n$. For the asymptotic, Stirling's formula
$m! = \sqrt{2\pi m}\,(m/e)^m(1 + O(1/m))$ gives $\binom{2m}{m} = \frac{4^m}{\sqrt{\pi m}}(1 + O(1/m))$. ∎

In $d$ dimensions the SRW's steps have covariance $\frac1dI$, and the local limit theorem gives
$u_{2m} = P(S_{2m} = 0) = 2\big(\tfrac{d}{4\pi m}\big)^{d/2}(1 + o(1))$, the factor 2 again from parity.

### The diffusion limit

**Theorem 2.** Let $p_\tau(x, t)$ evolve by $p(x, t + \tau) = \frac12[p(x - a, t) + p(x + a, t)]$, and let $f$ be smooth
with bounded derivatives up to order 4. Then for each fixed $f$, as $a, \tau \to 0$ with $D = a^2/2\tau$ fixed,

$$
\frac{f(x - a) + f(x + a)}{2} - f(x) = \frac{a^2}{2}f''(x) + \frac{a^4}{24}f^{(4)}(\xi), \qquad\text{so}\qquad \frac{p(x, t + \tau) - p(x, t)}{\tau} = D\,\partial_x^2p + O(a^2),
$$

and the walk's density converges to the solution of $\partial_tp = D\,\partial_x^2p$ with the same initial data.

*Proof of the expansion.* Taylor's theorem to fourth order at $x \pm a$; the odd terms cancel by symmetry,
and the two fourth-order remainders average to $\frac{a^4}{24}f^{(4)}(\xi)$ for some $\xi$ by the intermediate value
theorem. Dividing by $\tau = a^2/2D$ turns $\frac{a^2}2f''$ into $Df''$ and the remainder into $O(a^2)$. The
convergence of the densities is the statement that the explicit finite-difference scheme for the heat
equation with ratio $D\tau/a^2 = \frac12$ is consistent and stable, hence convergent (Lax equivalence). ∎

**The heat kernel.** $G(x, t) = (4\pi Dt)^{-1/2}e^{-x^2/4Dt}$ solves $\partial_tG = D\,\partial_x^2G$ for $t > 0$ (differentiate
and check), integrates to 1, and tends to a point mass as $t \to 0^+$; the solution for initial data $p_0$
is the convolution $p(\cdot, t) = G(\cdot, t) * p_0$. Its variance is $2Dt$. Multiplying the PDE by $x^2$ and
integrating by parts twice gives the same thing without solving anything: $\frac{d}{dt}\langle x^2\rangle = 2D$.

**Scaling.** Under $x \to \lambda x$, $t \to \lambda^2t$ the diffusion equation is unchanged. Diffusion has no
characteristic speed, only a characteristic $x^2/t$. A 1 cm drop of ink in still water ($D \approx 10^{-9}$ m²/s)
takes about $x^2/2D \approx 14$ hours to spread 1 cm, and about 60 days to spread 10 cm, which is why
you stir your tea.

**Universality (Donsker's invariance principle).** For any i.i.d. steps with mean 0 and variance
$\sigma^2$, the rescaled path $t \mapsto S_{\lfloor nt\rfloor}/(\sigma\sqrt n)$ converges in distribution, as a random
continuous function, to standard Brownian motion. Only the variance survives the limit. This is the
bridge to <a href="/physics/stochastic/brownian-motion/">Brownian motion</a>.

### Recurrence

**Theorem 3 (renewal identity).** Let $U = \sum_{n\ge0}u_n$ be the expected number of visits to the origin
(counting time 0), and $F = P(\text{return at some } n \ge 1)$. Then

$$
U = \frac{1}{1 - F} \qquad (U = \infty \iff F = 1).
$$

*Proof.* Let $f_n = P(\text{first return at time } n)$. Splitting a visit at time $n$ by the time of the first return,
$u_n = \sum_{k=1}^nf_ku_{n-k}$ for $n \ge 1$ (the walk starts afresh at the first return: the strong Markov
property). With generating functions $\mathcal U(s) = \sum u_ns^n$ and $\mathcal F(s) = \sum f_ns^n$ for $0 \le s < 1$, this
reads $\mathcal U(s) = 1 + \mathcal F(s)\mathcal U(s)$, so $\mathcal U(s) = 1/(1 - \mathcal F(s))$. Let $s \uparrow 1$; by monotone
convergence $\mathcal U(s) \to U$ and $\mathcal F(s) \to F$. ∎

**Theorem 4 (Pólya, 1921).** The SRW on $\mathbb Z^d$ is recurrent for $d = 1, 2$ and transient for $d \ge 3$.

*Proof.* By Theorem 3, recurrence is equivalent to $\sum_mu_{2m} = \infty$. In 1-D, $u_{2m} \sim 1/\sqrt{\pi m}$,
whose sum diverges. In 2-D, rotate the lattice by 45°: the two diagonal coordinates of the SRW perform
*independent* 1-D SRWs, so $u_{2m} = \big(\binom{2m}{m}4^{-m}\big)^2 \sim \frac{1}{\pi m}$, and $\sum 1/m$ diverges. In
3-D, by the local limit theorem, $u_{2m} \sim 2(3/4\pi m)^{3/2}$, which is summable. ∎

The 3-D sum has a closed form, $U = \frac{3}{(2\pi)^3}\int_{[-\pi, \pi]^3}\frac{d^3k}{3 - \cos k_1 - \cos k_2 - \cos k_3} = 1.516386\ldots$ (Watson's
integral, from the Fourier representation $u_n = (2\pi)^{-d}\int\hat\phi(k)^nd^dk$ with $\hat\phi(k) = \frac1d\sum\cos k_j$),
so $F = 1 - 1/U = 0.340537$. The simulation sums $u_{2m}$ exactly to $m = 300$ and adds the asymptotic tail,
getting $U = 1.5159$ and $F = 0.3403$.

Recurrence has a sting in 1-D: the walker returns with probability 1, but (Theorem 6) the expected time
to return is infinite. It is **null-recurrent**: certain to come back, but with no typical return time.
Compare the <a href="/math/probability/markov-chains/">Markov chain</a> picture: an SRW is the simplest
chain on the integers, and it has no stationary distribution, which is exactly what null recurrence means.

### First passage and the reflection principle

**Theorem 5 (reflection principle).** For the SRW on $\mathbb Z$ from 0 and integers $a > 0$, $b \le a$:
$P(\max_{m\le n}S_m \ge a,\ S_n = b) = P(S_n = 2a - b)$. Consequently

$$
P\big(\max_{m\le n}S_m \ge a\big) = P(S_n \ge a) + P(S_n > a) .
$$

*Proof.* Take a path that reaches $a$ and ends at $b \le a$. Reflect the part after the first visit to $a$ in
the line $y = a$. The result ends at $2a - b \ge a$, and the map is a bijection between such paths and all
paths ending at $2a - b$ (every path ending at $2a - b \ge a$ must cross $a$; reflect after the first crossing to
invert). All paths have the same probability $2^{-n}$. Sum over $b < a$ and add the paths with $S_n \ge a$. ∎

**Theorem 6 (first-passage tail).** For the SRW from 0, $P(T_1 > 2m - 1) = u_{2m} \sim 1/\sqrt{\pi m}$. Starting
from $k$ and waiting to hit 0, $P(T > t) \sim k\sqrt{2/(\pi t)}$ as $t \to \infty$, and $\mathbb E[T] = \infty$.

*Proof.* $\{T_1 > n\} = \{\max_{m\le n}S_m \le 0\}$, and by Theorem 5 with $a = 1$, $P(\max_{m\le n}S_m \ge 1) = P(S_n \ge 1) + P(S_n \ge 2)$,
so $P(T_1 > n) = 1 - P(S_n \ge 1) - P(S_n \ge 2) = P(S_n \in \{0, 1\})$ (by symmetry). For $n = 2m - 1$ this is
$P(S_{2m-1} = 1) = \binom{2m - 1}{m}2^{-(2m - 1)} = \binom{2m}{m}4^{-m} = u_{2m}$. Starting from $k$, $T$ is a sum of
$k$ independent copies of $T_1$; a sum of $k$ i.i.d. variables with tail $c\,t^{-1/2}$ has tail
$\sim k\,c\,t^{-1/2}$ (heavy tails add: the sum is large essentially only when one term is). With
$c = \sqrt{2/\pi}$ (from $u_{2m} \sim 1/\sqrt{\pi m}$ at $t = 2m$), this gives $k\sqrt{2/(\pi t)}$. Finally
$\mathbb E T = \sum_{t\ge0}P(T > t) \ge \sum_t c'/\sqrt t = \infty$. ∎

The simulation from $k = 10$: $P(T > 1000) = 0.250$ (theory $0.252$), $P(T > 10^4) = 0.080$ (theory $0.080$),
median 223 steps. The mean is infinite, and a sample mean just grows with the cut-off.

### Gambler's ruin

**Theorem 7.** A walk with $P(\text{up}) = p$, $q = 1 - p$, started at $k \in \{0, \dots, N\}$ and stopped at 0 or $N$, hits
$N$ first with probability

$$
w_k = \frac kN \ (p = \tfrac12), \qquad w_k = \frac{1 - r^k}{1 - r^N},\ r = \frac qp\ (p \ne \tfrac12),
$$

and the expected duration is $k(N - k)$ for $p = \frac12$ and $\frac{k}{q - p} - \frac{N}{q - p}w_k$ otherwise.

*Proof.* The stopping time $T$ has finite mean (from any state, $N$ consecutive up-steps end the game,
so $P(T > jN) \le (1 - p^N)^j$). For $p = \frac12$, $S_n$ is a martingale with bounded increments, so optional
stopping gives $\mathbb ES_T = k$, i.e. $Nw_k = k$. Also $S_n^2 - n$ is a martingale, so $\mathbb E[S_T^2] - \mathbb ET = k^2$,
i.e. $N^2\frac kN - \mathbb ET = k^2$ and $\mathbb ET = k(N - k)$. For $p \ne \frac12$ use the martingales $r^{S_n}$ (check:
$\mathbb E[r^{X}] = pr + q/r = q + p = 1$) and $S_n - (p - q)n$: the first gives $r^N w_k + (1 - w_k) = r^k$, the
second gives $Nw_k - (p - q)\mathbb ET = k$. Solve. ∎

### Going deeper: the arcsine law

Who is ahead in a long fair game? Intuition says each player leads about half the time. The truth is
the opposite. Let $\Pi_{2n}$ be the fraction of the $2n$ steps during which the walk is above 0. Then
(Lévy, Chung–Feller)

$$
P(\Pi_{2n} \le x) \to \frac2\pi\arcsin\sqrt x \qquad (0 \le x \le 1).
$$

The arcsine density $\frac{1}{\pi\sqrt{x(1 - x)}}$ is U-shaped: the most likely outcomes are that one player
leads almost all the time. With $2n = 1000$, the chance that the walk is ahead less than 10% of the time
is $0.205$ (the simulation gets $0.210$), while the chance of a near-even split, between 45% and 55%, is
only about $0.064$. Lead changes are rare because returns to 0 are rare: after the start, the expected
number of returns by step $2n$ grows only like $\sqrt{2n}$. The proof goes through the identity
$P(\Pi_{2n} = 2k/2n) = u_{2k}u_{2n - 2k}$ and Theorem 1's asymptotic for $u$ (Feller vol. 1, ch. III).

## 8. Pitfalls

- **Expecting displacement $\propto t$.** For diffusion it is $\propto\sqrt t$; a measured $\langle x^2\rangle \propto t^2$ means ballistic motion, not diffusion.
- **Confusing $D$ conventions.** $\langle x^2\rangle = 2Dt$ in one dimension, $2dDt$ in $d$ dimensions. Some books put the 2 elsewhere.
- **"Recurrent means it comes back soon."** The 1-D walk returns with probability 1 but with infinite expected return time; in 2-D the chance of still being away after $n$ steps decays only like $\pi/\ln n$, so roughly one walker in five is still out after a million steps.
- **Averaging heavy tails.** The sample mean of first-passage times doesn't converge; report the median or the tail exponent.
- **The gambler's fallacy.** A walk that has drifted far right is not "due" to come back: the future increments are independent of the past. It does return (in 1-D), but not because of any pull.
- **Forgetting parity.** The SRW on $\mathbb Z$ can only be at even sites at even times, so the lattice density is twice the continuous density on the allowed sites.

## 9. Simulation

[`sims/random_walks.py`](/physics/stochastic/random-walks/sims/random_walks/) checks the exact law and the normal approximation at $n = 100$,
evolves the master equation and compares it with the heat kernel, sums $u_{2m}$ in one, two and three
dimensions and recovers Pólya's 0.3405, checks the first-passage tail by simulation, evaluates the
gambler's-ruin formulas, and samples the arcsine law.

## 12. Connections

- **← <Ref to="math/probability/limit-theorems">Limit theorems</Ref>:** the CLT gives the normal shape of the cloud.
- **↔ <Ref to="math/probability/markov-chains">Markov chains</Ref>:** the SRW is the simplest chain on the integers; recurrence and transience are chain properties.
- **→ <a href="/physics/stochastic/brownian-motion/">Brownian motion</a>:** the continuum limit, and Einstein's relation for $D$.
- **→ <Ref to="ml/generative/diffusion">Diffusion models</Ref>:** the forward process is a random walk in image space, with variances that add.
- **→ <a href="/physics/stochastic/langevin/">Langevin dynamics</a>:** a random walk with a force.

## Further reading

- Feller, *An Introduction to Probability Theory and Its Applications*, vol. 1, ch. III and XIV: the reflection principle, the arcsine law and gambler's ruin, by the master of the subject.
- Sethna, *Entropy, Order Parameters, and Complexity*, ch. 2: random walks as the first example of emergent laws in physics.
- Lawler and Limic, *Random Walk: A Modern Introduction*, ch. 1–4: local limit theorems and recurrence in full rigour.
- Berg, *Random Walks in Biology*: diffusion with real numbers, from bacteria to ink drops.

# Poisson processes

A Poisson process is a random set of points on the time axis, the arrival times of events, such that
the numbers of points in disjoint intervals are independent and the rate is constant. It is to arrival
times what the Gaussian is to sums: the universal limit when many independent sources each contribute
a little. Counts are Poisson, gaps are exponential, and three quite different-looking definitions turn
out to describe the same object.

This chapter covers:
- the law of rare events, and Le Cam's bound on the Poisson approximation;
- three equivalent definitions, and the proofs that they agree;
- conditional uniformity of arrival times, which is how to simulate and how to compute;
- memorylessness and the inspection (bus) paradox;
- thinning, superposition, and competing exponential clocks;
- inhomogeneous and compound Poisson processes, and Campbell's formula.

## 1. Hook: the bus paradox

Buses arrive at a stop as a Poisson process with a mean gap of 10 minutes. You arrive at a random time.
Most people guess that the wait averages 5 minutes, half a gap. It averages 10. And the time back to the
previous bus also averages 10, so the gap you land in averages 20 minutes, twice the typical gap.

There is no contradiction. A random moment falls in a gap with probability proportional to the gap's
length, so long gaps are over-represented. And the exponential distribution forgets how long it has
been running, so the wait ahead is a fresh exponential. §7.3 makes both points exact.

## 2. Intuition: many small independent chances

Split time into slots of length $h$. In each slot, many independent sources (callers, atoms, users)
might each produce an event, each with a tiny probability. Then:

- the chance of an event in a slot is about $\lambda h$, proportional to its length;
- what happens in different slots is independent;
- two events in one slot are much rarer, of order $h^2$.

Those three properties, and nothing else, give the Poisson process. The rest of the chapter derives
its laws from them.

The arrival explorer on the Tour tab shows a stream at any rate, a thinned stream splitting in two,
and the bus paradox for gaps that are more or less regular than exponential.

## 3. Definition

A **counting process** $N(t)$ counts the arrivals in $(0, t]$; write $N(s, t] = N(t) - N(s)$.

**Definition.** $N$ is a **Poisson process of rate $\lambda > 0$** if $N(0) = 0$ and

1. for disjoint intervals $(s_1, t_1], \dots, (s_k, t_k]$, the counts $N(s_i, t_i]$ are independent;
2. $N(s, t] \sim \text{Poisson}(\lambda(t - s))$.

**Theorem (equivalent definitions).** Each of these also characterises a rate-$\lambda$ Poisson process:

- **(Gaps)** The arrival times are $S_n = T_1 + \dots + T_n$, with $T_i$ i.i.d. Exponential$(\lambda)$,
  that is, $P(T_i > t) = e^{-\lambda t}$.
- **(Infinitesimal)** $N$ has independent increments, and as $h \downarrow 0$,
  $P(N(t, t+h] = 1) = \lambda h + o(h)$ and $P(N(t, t+h] \ge 2) = o(h)$.

The proofs are in §7.1.

**Conditional uniformity.** Given $N(t) = n$, the arrival times $S_1 < \dots < S_n$ have the law of the
order statistics of $n$ i.i.d. Uniform$(0, t)$ variables. So a Poisson process on $[0, t]$ can be
simulated by drawing $N \sim \text{Poisson}(\lambda t)$ and then scattering $N$ uniform points.

The **Poisson distribution** has $P(N = k) = e^{-\mu}\mu^k/k!$, mean $\mu$, variance $\mu$, and generating
function $\mathbb E s^N = e^{\mu(s - 1)}$. The **exponential** has mean $1/\lambda$ and variance $1/\lambda^2$.
Both are introduced in <Ref to="math/probability/random-variables">random variables</Ref>.

## 4. Worked examples

**Example 1 (counts).** Emails arrive at 6 per hour. The probability of none in 20 minutes is
$e^{-2} = 0.135$. The probability of at least 3 in the next hour is
$1 - e^{-6}(1 + 6 + 18) = 0.938$. The time until the 3rd email is Gamma$(3, 6)$, with mean
$\frac12$ hour.

**Example 2 (conditioning on the count).** Given 3 arrivals in $[0, 1]$, the first arrival is the
minimum of 3 uniforms, so $\mathbb E[S_1 \mid N(1) = 3] = \frac14$. Simulation: 0.252. More generally,
$\mathbb E[S_k \mid N(t) = n] = \frac{kt}{n+1}$.

**Example 3 (thinning).** Cars pass at 10 a minute and 20% are red. Red cars form a Poisson process of
rate 2 a minute, independent of the other cars. The probability of no red car in a minute is
$e^{-2} = 0.135$, whatever the other traffic does. In simulation, with rate 3 thinned at $p = 0.3$ over
two time units, the kept counts have mean 1.79 against 1.8, and the correlation between kept and dropped
counts is $+0.008$.

**Example 4 (competing clocks).** A machine has two parts with exponential lifetimes of rates 1 and 2 per
year. It fails at the first failure, after an Exponential(3) time with mean 4 months. The cheap part
fails first with probability $1/3$, and which part fails is independent of when.

**Example 5 (compound Poisson).** Claims arrive at 5 a year with exponential sizes of mean 2. The yearly
total has mean $5 \cdot 2 = 10$ and variance $5 \cdot \mathbb E Y^2 = 5 \cdot 8 = 40$. Simulation: 10.01 and 40.2,
and $P(S > 20) = 0.075$.

## 5. Faded example

Radioactive decays are recorded at rate 4 per second, but the counter detects each one independently
with probability $0.75$. Find the probability that the counter records exactly 2 decays in one second,
and the expected number of undetected decays in a second in which the counter records 2.

1. Detected decays form a Poisson process of rate ____ (thinning).
2. So $P(\text{2 recorded}) = e^{-3}\,3^2/2! =$ ____.
3. Undetected decays form an independent Poisson process of rate ____, so given 2 recorded, the
   expected number undetected is ____.

(Answers: 3; 0.224; 1; 1. Independence means the recorded count tells you nothing about the missed
ones.)

## 6. Quick checks

1. What is $\operatorname{Var}N(0, 5]$ for a rate-2 process? *(10.)*
2. What is $\operatorname{Cov}(N(0, 2], N(1, 3])$? *(The overlap $(1, 2]$ has variance $\lambda$, so it is $\lambda$.)*
3. Is the superposition of two independent Poisson processes Poisson? *(Yes, with the rates added.)*
4. Given $N(10) = 1$, what is the law of the arrival time? *(Uniform on $(0, 10)$.)*
5. A Poisson process has been silent for an hour. Is an arrival "due"? *(No: the wait ahead is still Exponential$(\lambda)$.)*

## 7. Theory

### 7.1 The equivalence of the definitions

**Gaps ⇒ counts.** $S_n$ is a sum of $n$ independent Exponential$(\lambda)$ variables, which has the
Gamma density $\lambda^n s^{n-1}e^{-\lambda s}/(n-1)!$ (by induction, convolving one more exponential). Then
$P(N(t) \ge n) = P(S_n \le t)$, and integrating by parts gives
$P(S_n \le t) - P(S_{n+1} \le t) = e^{-\lambda t}(\lambda t)^n/n!$. So $N(t) \sim \text{Poisson}(\lambda t)$.

For independence of increments, use memorylessness: given the history up to time $s$, including the time
since the last arrival, the residual time to the next arrival is Exponential$(\lambda)$ and independent of the
history (§7.3), and the later gaps are fresh. So the process after $s$ is a new Poisson process
independent of the past.

**Counts ⇒ gaps.** $P(T_1 > t) = P(N(t) = 0) = e^{-\lambda t}$. For the joint law of the first $n$
arrivals, compute the probability that each small interval $(s_i, s_i + h_i]$ holds exactly one arrival
and the gaps between them hold none. By independence of increments this is
$\prod_i\lambda h_i e^{-\lambda h_i}\cdot e^{-\lambda(s_n - \sum h_i)} \approx \lambda^n e^{-\lambda s_n}\prod h_i$. So
$(S_1, \dots, S_n)$ has density $\lambda^n e^{-\lambda s_n}$ on $0 < s_1 < \dots < s_n$. The change of variables
$t_i = s_i - s_{i-1}$ has Jacobian 1 and gives density $\prod_i\lambda e^{-\lambda t_i}$: i.i.d. exponential gaps.

**Infinitesimal ⇒ counts.** Let $p_k(t) = P(N(t) = k)$. Independence of increments and the
infinitesimal rates give
$p_k(t + h) = p_k(t)(1 - \lambda h) + p_{k-1}(t)\lambda h + o(h)$, so

$$p_0' = -\lambda p_0, \qquad p_k' = -\lambda p_k + \lambda p_{k-1}, \qquad p_k(0) = \mathbf 1\{k = 0\} .$$

The solution is $p_k(t) = e^{-\lambda t}(\lambda t)^k/k!$, as substitution confirms. These are the
forward equations of the simplest
[continuous-time Markov chain](/math/probability/continuous-time-markov-chains/).

**Conditional uniformity.** From the joint density above, given $N(t) = n$ the density of
$(S_1, \dots, S_n)$ on $0 < s_1 < \dots < s_n < t$ is

$$\frac{\lambda^n e^{-\lambda s_n}\cdot e^{-\lambda(t - s_n)}}{e^{-\lambda t}(\lambda t)^n/n!} = \frac{n!}{t^n},$$

a constant: the density of $n$ sorted uniforms.

### 7.2 The law of rare events

**Theorem.** If $X_n \sim \text{Binomial}(n, p_n)$ with $np_n \to \lambda$, then $X_n \to \text{Poisson}(\lambda)$ in
distribution.

*Proof.* $\binom nk p_n^k(1 - p_n)^{n-k} = \frac{n(n-1)\cdots(n-k+1)}{n^k}\cdot\frac{(np_n)^k}{k!}\cdot(1 - p_n)^{n-k}$.
The first factor tends to 1, the second to $\lambda^k/k!$, and the third to $e^{-\lambda}$. $\square$

**Le Cam's inequality.** If $X = \sum_i B_i$ with independent $B_i \sim \text{Bernoulli}(p_i)$ and
$\mu = \sum p_i$, then

$$d_{\mathrm{TV}}\big(\mathcal L(X), \text{Poisson}(\mu)\big) \le \sum_i p_i^2 .$$

*Proof.* Couple each $B_i$ with $P_i \sim \text{Poisson}(p_i)$ using one uniform $U_i$: set
$B_i = \mathbf 1\{U_i \ge 1 - p_i\}$, and let $P_i = 0$ when $U_i < e^{-p_i}$, $P_i = 1$ on the next stretch of
length $p_ie^{-p_i}$, and so on. Since $e^{-p_i} \ge 1 - p_i$, the two disagree only when $P_i = 0$ but
$B_i = 1$, or when $P_i \ge 2$, which has total probability $p_i(1 - e^{-p_i}) \le p_i^2$. Then $\sum P_i \sim \text{Poisson}(\mu)$, and
$d_{\mathrm{TV}} \le P(\sum B_i \ne \sum P_i) \le \sum P(B_i \ne P_i) \le \sum p_i^2$. $\square$

The Stein–Chen method improves the constant to $\frac{1 - e^{-\mu}}{\mu}\sum p_i^2$. For
Binomial$(n, 3/n)$ the exact distance is 0.086, 0.0076 and 0.00075 for $n = 10, 100, 1000$, against Le Cam's
bound $9/n$. The inequality needs no equal probabilities, which is why typos per page, mutations per
genome and claims per policy year all look Poisson.

### 7.3 Memorylessness and the inspection paradox

**Theorem.** If $T > 0$ has a continuous law with $P(T > s + t \mid T > s) = P(T > t)$ for all
$s, t \ge 0$, then $T$ is exponential.

*Proof.* $G(t) = P(T > t)$ satisfies $G(s + t) = G(s)G(t)$, with $G$ non-increasing, $G(0) = 1$ and
$G \to 0$. Then $G(m/n) = G(1)^{m/n}$ for rationals, and monotonicity extends this to all $t$:
$G(t) = e^{-\lambda t}$ with $\lambda = -\log G(1) > 0$. $\square$

The same argument extends to stopping times (the **strong Markov property**): if $\tau$ is a stopping time
for $N$, then $N(\tau + \cdot) - N(\tau)$ is a Poisson process independent of what happened before $\tau$.

**Inspection paradox.** Let the gaps $G_i$ be i.i.d. and positive with $\mathbb E G^2 < \infty$ (a renewal
process). By the renewal–reward theorem, the long-run fraction of time spent in gaps of length in
$dx$ is $x\,f_G(x)\,dx/\mathbb E G$: the **length-biased** law. Given that you are in a gap of length $x$, your
position in it is uniform, so the residual wait is uniform on $(0, x)$. Hence

$$\mathbb E[\text{gap you land in}] = \frac{\mathbb E G^2}{\mathbb E G}, \qquad \mathbb E[\text{wait}] = \frac{\mathbb E G^2}{2\,\mathbb E G} = \frac{\mathbb E G}2\Big(1 + \frac{\operatorname{Var}G}{(\mathbb E G)^2}\Big) .$$

For constant gaps the wait is $\frac12\mathbb E G$. For exponential gaps $\operatorname{Var}G = (\mathbb E G)^2$, so the wait is
the full $\mathbb E G$. For Gamma gaps with shape $k$ and mean 10 it is $5(1 + 1/k)$: 15 minutes at
$k = \frac12$, 10 at $k = 1$, 6.25 at $k = 4$. Simulation gives 15.01, 10.04 and 6.24. Bunched buses
are worse than random ones.

### 7.4 Thinning and superposition

**Thinning (colouring) theorem.** Mark each arrival of a rate-$\lambda$ Poisson process independently
with colour $j$ with probability $p_j$. Then the processes of colour $j$ are independent Poisson
processes with rates $p_j\lambda$.

*Proof.* On an interval of length $t$, condition on $N = n$ and use the multinomial distribution:
$P(N_1 = n_1, \dots, N_m = n_m) = e^{-\lambda t}\frac{(\lambda t)^n}{n!}\cdot\frac{n!}{\prod n_j!}\prod p_j^{n_j} = \prod_j e^{-p_j\lambda t}\frac{(p_j\lambda t)^{n_j}}{n_j!}$.
Independence across disjoint intervals is inherited from $N$. $\square$

Independence of the coloured streams is special. If the total were fixed at $n$, the colour counts would
be negatively correlated. A Poisson total is exactly the randomness that removes that correlation.

**Superposition.** If $N_1, \dots, N_m$ are independent Poisson processes with rates $\lambda_j$, then
$N = \sum N_j$ is a Poisson process with rate $\lambda = \sum\lambda_j$. Counts add as independent Poissons,
and increments stay independent. Each arrival of $N$ comes from stream $j$ with probability
$\lambda_j/\lambda$, independently of everything else, because
$P(T^{(1)} < T^{(2)}) = \int_0^\infty \lambda_1 e^{-\lambda_1 t}e^{-\lambda_2 t}\,dt = \frac{\lambda_1}{\lambda_1 + \lambda_2}$, and
the minimum of independent exponentials is exponential with the summed rate. Simulation gives 0.335
against $1/3$.

### 7.5 Inhomogeneous, compound and spatial processes

**Inhomogeneous.** With an integrable intensity $\lambda(t) \ge 0$ and $\Lambda(t) = \int_0^t\lambda$, the process
has independent increments with $N(s, t] \sim \text{Poisson}(\Lambda(t) - \Lambda(s))$. The time change
$t \mapsto \Lambda(t)$ maps it to a rate-1 process. To simulate it with $\lambda(t) \le \bar\lambda$, thin a
rate-$\bar\lambda$ process, keeping an arrival at $t$ with probability $\lambda(t)/\bar\lambda$ (Lewis and Shedler).
With $\lambda(t) = 2 + 2\sin 2\pi t$ on $[0, 1]$, the simulated counts have mean 1.99 and variance 1.96,
against $\Lambda = 2$ for both.

**Compound.** $S(t) = \sum_{i \le N(t)}Y_i$ with i.i.d. $Y_i$ independent of $N$. Conditioning on $N$ gives
$\mathbb E S = \mathbb E N\,\mathbb E Y = \lambda t\,\mathbb E Y$, and the law of total variance gives

$$\operatorname{Var}S = \mathbb E N\operatorname{Var}Y + \operatorname{Var}N(\mathbb E Y)^2 = \lambda t\,\mathbb E[Y^2] .$$

Its generating function is $\mathbb E e^{\theta S} = \exp\big(\lambda t(\mathbb E e^{\theta Y} - 1)\big)$. Compound Poisson
processes are the jump parts of all Lévy processes.

**Campbell's formula.** For a Poisson process with intensity $\lambda(t)$ and a function $f$,
$\mathbb E\sum_i f(S_i) = \int f(t)\lambda(t)\,dt$ and
$\operatorname{Var}\sum_i f(S_i) = \int f(t)^2\lambda(t)\,dt$. Shot noise in electronics is such a sum.

**Spatial.** Everything above works on any space with a measure $\mu$: a Poisson point process has
independent Poisson counts $N(A) \sim \text{Poisson}(\mu(A))$ on disjoint sets. Stars in a patch of sky,
trees in a forest and flying-bomb hits in London are the textbook examples. Thinning, superposition,
conditional uniformity and Campbell's formula all carry over (Kingman, *Poisson Processes*).

### 7.6 Estimation

From arrivals observed on $[0, T]$ the likelihood is $\lambda^{N(T)}e^{-\lambda T}$, so the MLE is
$\hat\lambda = N(T)/T$ with standard error $\sqrt{\lambda/T}$. A quick check that data are Poisson is the
**dispersion index**, the variance of window counts divided by their mean, which should be near 1.
Overdispersed counts (index above 1) point to a varying rate. A Gamma-distributed rate gives the negative
binomial.

## 8. Pitfalls

- **Expecting regularity.** Poisson arrivals cluster. Long gaps and tight bunches are normal, not
  evidence of a cause. Clarke's analysis of London's flying-bomb hits found no targeting for exactly
  this reason.
- **Half a gap.** The mean wait at a random time is $\mathbb E G^2/(2\mathbb E G)$, which equals $\frac12\mathbb E G$ only for
  constant gaps.
- **"It's overdue."** Memorylessness means a long silence does not make an arrival more likely.
- **Assuming independence after a non-random split.** Thinning gives independent streams only if each
  arrival is coloured independently of the others. Alternating colours (first red, second blue, ...)
  gives streams with Gamma$(2)$ gaps, which are not Poisson.
- **Variance of compound sums.** It is $\lambda t\,\mathbb E[Y^2]$, not $\lambda t\operatorname{Var}Y$.
- **Constant rate assumption.** Real arrivals (web traffic, calls) usually have daily cycles; model
  them as inhomogeneous, or check the dispersion index per window.

## 9. Simulation

[`sims/poisson_processes.py`](../sims/poisson_processes.py) checks every number in this chapter. It
compares counts from exponential gaps with the Poisson(3) probabilities, and checks independence of
counts in adjacent windows (correlation $-0.003$), conditional uniformity, thinning and superposition,
the bus paradox for Gamma gaps of shape $\frac12, 1, 4, 100$, the inhomogeneous process, the
compound-Poisson moments, and Le Cam's bound.

## 12. Connections

- ← Poisson and exponential variables come from
  <Ref to="math/probability/random-variables">random variables</Ref>.
- → Arrivals to a server or a CPU queue are modelled as Poisson streams in
  <Ref to="computing/os/scheduling">scheduling</Ref>, where the M/M/1 queue has Poisson arrivals and
  exponential service.
- → Competing exponential clocks are the whole mechanism of
  [continuous-time Markov chains](/math/probability/continuous-time-markov-chains/), and
  [Brownian motion](/math/probability/brownian-motion/) is the other basic continuous-time process: one
  jumps, the other diffuses.
- ↔ The Poisson limit is the rare-event counterpart of the CLT in
  [limit theorems](/math/probability/limit-theorems/).

## Further reading

Bertsekas and Tsitsiklis, *Introduction to Probability*, §6.2, is the clearest first account, with the
random-incidence paradox. Kingman, *Poisson Processes*, treats the general theory in under 100 pages.
Last and Penrose, *Lectures on the Poisson Process*, is a free modern text.

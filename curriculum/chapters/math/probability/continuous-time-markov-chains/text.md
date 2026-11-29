# Continuous-time Markov chains and queues

A discrete-time Markov chain moves on the ticks of a clock. Many random systems have no clock: a molecule
reacts, a customer arrives, a server finishes, a radioactive atom decays, at random moments. A
continuous-time Markov chain (CTMC) models these. It stays in each state for an exponentially distributed
time and then jumps according to fixed probabilities. Its whole law is encoded in one matrix of rates, the
**generator** $Q$, which plays the part of the transition matrix.

This chapter covers:
- the construction from exponential holding times and a jump chain, and the racing-clocks picture;
- the generator, Kolmogorov's forward and backward equations, and $P(t) = e^{tQ}$;
- explosion, and uniformization;
- stationary distributions, convergence, the ergodic theorem, and detailed balance;
- birth–death processes, the M/M/1, M/M/c and M/M/∞ queues, Erlang's formulas, and Little's law;
- time reversal, and how discrete diffusion models use it.

## 1. Hook: why a 95%-busy server feels overloaded

One server, customers arriving as a Poisson process of rate $\lambda$, and exponential service times of rate
$\mu$. With $\rho = \lambda/\mu = 0.8$ the server is idle 20% of the time, yet the average number of customers in
the system is $\rho/(1 - \rho) = 4$, and each spends on average $1/(\mu - \lambda) = 5$ service times there. At
$\rho = 0.9$ these become 9 and 10; at $0.95$, 19 and 20; at $0.99$, 99 and 100. A Gillespie simulation at
$\rho = 0.8$ over $2 \times 10^5$ time units gave a time-average length of 3.97 and a mean time in system of 4.97.

The divergence as $\rho \to 1$ is the single most useful fact in capacity planning, and it comes from a
three-line calculation once the queue is seen as a CTMC (§4).

## 2. Intuition: clocks racing

Think of each possible move out of state $i$ as an alarm clock with an exponential timer. The move $i \to j$
has rate $q_{ij}$: its clock rings after an Exp($q_{ij}$) time. All clocks for the current state start together,
and the first one to ring wins. Two facts about exponentials make this tidy:

- the minimum of independent Exp($q_{ij}$) variables is Exp($\sum_j q_{ij}$), so the holding time in $i$ is
  exponential with rate $q_i = \sum_{j \ne i}q_{ij}$;
- clock $j$ wins with probability $q_{ij}/q_i$, independently of when it rings.

Because exponential clocks are memoryless, it doesn't matter whether the losing clocks are reset after a jump.
That is why the future depends only on the current state.

## 3. Definitions

Let $S$ be a countable state space.

**Rate matrix.** A **$Q$-matrix** has $q_{ij} \ge 0$ for $i \ne j$, $q_{ii} = -q_i$ with $q_i = \sum_{j \ne i}q_{ij} < \infty$.
Rows sum to zero.

**Jump chain and holding times.** The **jump chain** $(Y_n)$ is the discrete-time Markov chain with
$\Pi_{ij} = q_{ij}/q_i$ for $j \ne i$ (and $\Pi_{ii} = 1$ if $q_i = 0$, an absorbing state). Given $Y_0, Y_1, \dots$, the
holding times $S_1, S_2, \dots$ are independent with $S_{n+1} \sim \mathrm{Exp}(q_{Y_n})$. The CTMC is

$$X_t = Y_n \quad \text{for } J_n \le t < J_{n+1}, \qquad J_n = S_1 + \dots + S_n .$$

**Transition matrices.** $P_{ij}(t) = P(X_t = j \mid X_0 = i)$. The Markov property in continuous time says
that, given $X_s = i$, the process $(X_{s+t})_{t \ge 0}$ is a CTMC started from $i$, independent of the past. The
**Chapman–Kolmogorov** equation is $P(s + t) = P(s)P(t)$.

**Stationary distribution.** A probability vector $\pi$ with $\pi P(t) = \pi$ for all $t$. For finite $S$ this is
equivalent to $\pi Q = 0$.

**Birth–death process.** $S = \{0, 1, 2, \dots\}$ with $q_{n,n+1} = \lambda_n$ (births), $q_{n,n-1} = \mu_n$ (deaths) and no
other jumps. The Poisson process (see <Ref to="math/probability/poisson-processes">Poisson processes</Ref>) is the
pure birth process with $\lambda_n = \lambda$.

**Queue notation.** M/M/$c$ means Markovian (Poisson) arrivals, Markovian (exponential) service times and $c$
servers. M/M/1 is the birth–death chain with $\lambda_n = \lambda$, $\mu_n = \mu$ for $n \ge 1$.

## 4. Worked examples

### Example 1: two states

Rates $a$ from 0 to 1 and $b$ from 1 to 0, so $Q = \begin{pmatrix} -a & a \\ b & -b\end{pmatrix}$. Then $Q^2 = -(a + b)Q$, so
$Q^k = (-(a + b))^{k-1}Q$ for $k \ge 1$ and

$$e^{tQ} = I + \frac{1 - e^{-(a+b)t}}{a + b}\,Q, \qquad P_{00}(t) = \frac{b}{a + b} + \frac{a}{a + b}e^{-(a+b)t}.$$

With $a = 1$, $b = 2$: $P_{00}(0.5) = 0.741043$, which matches scipy's matrix exponential to six digits. The
stationary law is $(b, a)/(a + b) = (\frac23, \frac13)$, approached at rate $a + b$: the **relaxation time** is
$1/(a + b)$. A neuron's ion channel flipping between open and closed, or a machine between working and broken,
is modelled like this.

### Example 2: the M/M/1 queue

Detailed balance across the edge $n \leftrightarrow n + 1$ says the flow up equals the flow down:
$\pi_n\lambda = \pi_{n+1}\mu$. So $\pi_n = \rho^n\pi_0$, and normalising requires $\rho < 1$:

$$\pi_n = (1 - \rho)\rho^n, \qquad L = \sum_n n\pi_n = \frac{\rho}{1 - \rho}, \qquad P(\text{server busy}) = \rho .$$

For the time in system, use **Little's law** $L = \lambda W$ (§7.6): $W = \frac{1}{\mu - \lambda}$. Equivalently, an arriving
customer sees the stationary law (Poisson arrivals see time averages, "PASTA"); with $n$ ahead, their time
is a sum of $n + 1$ exponential service times, and $\mathbb E[(N + 1)/\mu] = \frac{1}{\mu(1 - \rho)}$. In fact the time in system
is exactly Exp($\mu - \lambda$).

### Example 3: pooling servers

Arrivals at rate $\lambda = 1.6$. Compare three designs:

| design | mean time in system $W$ |
|---|---|
| two separate M/M/1 queues, each with $\lambda = 0.8$, $\mu = 1$ | 5.00 |
| one queue feeding two servers (M/M/2), each $\mu = 1$ | 2.78 |
| one server twice as fast (M/M/1), $\mu = 2$ | 2.50 |

For M/M/$c$ the probability that an arrival has to wait is **Erlang's C formula**,
$P_W = \frac{\frac{A^c}{c!}\frac{c}{c - A}}{\sum_{k < c}\frac{A^k}{k!} + \frac{A^c}{c!}\frac{c}{c - A}}$ with $A = \lambda/\mu$, here $0.711$, and
$W = \frac{P_W}{c\mu - \lambda} + \frac1\mu$. (Simulation gave 2.75.) A shared queue never leaves a server idle while a
customer waits elsewhere, so pooling nearly halves the delay. One fast server beats two slow ones because
when only one customer is present, half the pooled capacity is idle.

### Example 4: Erlang's telephone lines

With $c$ lines and no waiting room (blocked calls are lost), the number of busy lines is a birth–death chain
with $\lambda_n = \lambda$ for $n < c$ and $\mu_n = n\mu$. Detailed balance gives a truncated Poisson law
$\pi_n \propto A^n/n!$, and the blocking probability is **Erlang's B formula**

$$B(c, A) = \frac{A^c/c!}{\sum_{k=0}^{c}A^k/k!} .$$

With $A = 10$ erlangs of offered traffic: 10 lines block 21.5% of calls, 15 lines 3.65%, 20 lines 0.19%.
Remarkably, $B$ depends on the call-length distribution only through its mean (it is *insensitive*), which is
why Erlang's formula worked for real telephone calls that are not exponential.

### Example 5: the jump chain and the clock disagree

Take $Q = \begin{pmatrix} -1 & 0.5 & 0.5 \\ 2 & -4 & 2 \\ 0.25 & 0.25 & -0.5\end{pmatrix}$. Its stationary law is
$\pi = (0.308, 0.077, 0.615)$. The jump chain $\Pi_{ij} = q_{ij}/q_i$ has stationary law $(\frac13, \frac13, \frac13)$: it visits
the three states equally often. But it leaves state 2 at rate 4 and state 3 at rate 0.5, so the time spent there
differs by a factor of 8. In general $\pi_i \propto \pi^J_i/q_i$, which the simulation confirms exactly.

## 5. Faded example

Customers arrive at rate $\lambda = 5$ per minute and each stays an Exp(1) time (minutes), with no limit on how many
can be present (an M/M/∞ queue, or a population with immigration and death). Find the stationary law.

1. The number present is a birth–death chain with $\lambda_n =$ ____ and $\mu_n =$ ____.
2. Detailed balance gives $\pi_{n+1} = \pi_n\cdot$ ____.
3. So $\pi_n \propto$ ____, which is the ____ law with mean ____.
4. Interpretation: each customer present at a large time $t$ arrived in a Poisson stream and is still there
   independently with probability ____ (depending on when they arrived); thinning a Poisson process gives a Poisson count.

(Answers: $5$, $n$; $\frac{5}{n+1}$; $5^n/n!$, Poisson, 5; $e^{-(t - s)}$ for an arrival at time $s$. The simulation gave
$P(N = 5) = 0.1761$ against $e^{-5}5^5/5! = 0.1755$.)

## 6. Quick checks

1. Must a $Q$-matrix have rows summing to 0? Why? *(Yes: $\sum_jP_{ij}(h) = 1$ for all $h$, so the derivative at 0 is 0.)*
2. What is $P(t)$ if $Q$ is diagonalisable as $Q = V\Lambda V^{-1}$? *($Ve^{t\Lambda}V^{-1}$.)*
3. A state with $q_i = 0$? *(Absorbing: the chain stays there forever.)*
4. Does $\pi Q = 0$ have a solution for a pure birth process? *(No: there is no stationary distribution; mass escapes to infinity.)*
5. In an M/M/1 queue with $\rho = 0.5$, what fraction of customers wait at all? *(The fraction arriving to a busy server, $\rho = 0.5$, by PASTA.)*

## 7. Theory

### 7.1 Kolmogorov's equations

**Theorem.** For a finite state space, $P(t) = e^{tQ}$ is the unique solution of the backward equation
$P' = QP$ and of the forward equation $P' = PQ$ with $P(0) = I$.

*Derivation of the backward equation.* Condition on the first jump from $i$. If $J_1 > t$ (probability $e^{-q_it}$)
the chain is still at $i$; otherwise it jumps at time $s$ to $k$ with probability $q_{ik}/q_i$:

$$P_{ij}(t) = e^{-q_it}\delta_{ij} + \int_0^t q_ie^{-q_is}\sum_{k \ne i}\frac{q_{ik}}{q_i}P_{kj}(t - s)\,ds .$$

Substitute $u = t - s$, multiply by $e^{q_it}$ and differentiate: $P_{ij}'(t) = -q_iP_{ij}(t) + \sum_{k \ne i}q_{ik}P_{kj}(t) = (QP)_{ij}$.
The forward equation comes from conditioning on the last jump before $t$, or from
$P(t + h) - P(t) = P(t)(P(h) - I)$ and $P(h) = I + hQ + o(h)$. $\square$

The backward equation holds for any countable $S$; the forward equation can fail when the chain can explode
(§7.2), because probability can leak "through infinity" in finite time.

**The forward equation for distributions.** If $p(t)$ is the law of $X_t$ (a row vector), $p' = pQ$. Written out,
$\frac{d}{dt}p_j = \sum_{i \ne j}p_iq_{ij} - p_jq_j$: gain from flow in, loss from flow out. This is the **master
equation** of chemistry and physics.

### 7.2 Explosion

If rates grow fast, the jump times $J_n$ may converge to a finite limit $\zeta = \lim J_n$, the **explosion time**:
infinitely many jumps in finite time. For a pure birth process with rates $\lambda_n$, $\zeta = \sum_n S_n$ with
$S_n \sim$ Exp($\lambda_n$) independent, and

$$P(\zeta < \infty) = 1 \iff \sum_n\frac1{\lambda_n} < \infty .$$

(If $\sum 1/\lambda_n < \infty$, $\mathbb E\zeta < \infty$. Conversely, $\mathbb E e^{-\zeta} = \prod_n\frac{\lambda_n}{1 + \lambda_n} = 0$ when $\sum 1/\lambda_n = \infty$.) With
$\lambda_n = n^2$ from state 1, $\mathbb E\zeta = \pi^2/6 = 1.645$; the simulation gave 1.637 (truncated at 2000 jumps). Population
models with rate proportional to $n^2$ (each pair interacts) explode; linear growth $\lambda_n = \lambda n$ does not. A finite
chain, or one with bounded rates, never explodes.

### 7.3 Uniformization

If $q_i \le \nu$ for all $i$, let $R = I + Q/\nu$, a stochastic matrix. Then

$$P(t) = e^{tQ} = e^{-\nu t}e^{\nu tR} = \sum_{k \ge 0}e^{-\nu t}\frac{(\nu t)^k}{k!}R^k .$$

Probabilistically: run a Poisson clock of rate $\nu$, and at each ring move according to $R$, which includes a
"fictitious jump" back to the same state with probability $1 - q_i/\nu$. The CTMC is a discrete chain observed
at Poisson times. This gives a stable numerical method for $e^{tQ}$ (all terms are non-negative) and reduces many
continuous-time results to discrete-time ones. For Example 5 at $t = 1.5$, the truncated series matched
`expm` to $3 \times 10^{-16}$.

### 7.4 Convergence and the ergodic theorem

**Theorem.** Let $X$ be irreducible (every state reachable from every other) and non-explosive, with a stationary
distribution $\pi$. Then $\pi$ is unique, $\pi_i > 0$, and for every initial law

$$P(X_t = j) \to \pi_j \qquad\text{and}\qquad \frac1t\int_0^t\mathbf 1\{X_s = j\}\,ds \to \pi_j = \frac{1}{q_j\,m_j}\ \text{ almost surely,}$$

where $m_j$ is the mean return time to $j$.

*Sketch.* The skeleton chain $Z_n = X_{nh}$ has transition matrix $P(h)$, whose entries $P_{ij}(h)$ are all positive
for reachable $j$ (there is positive probability of making the right jumps in time $h$). So $Z$ is irreducible
and **aperiodic**, with stationary law $\pi$, and the discrete-time convergence theorem (see
<Ref to="math/probability/markov-chains">Markov chains</Ref>) applies; continuity of $P(t)$ fills in between
multiples of $h$. Unlike discrete time, there is no periodicity to rule out. The ergodic theorem follows from the
renewal argument: successive returns to $j$ split the path into i.i.d. cycles, each containing an Exp($q_j$)
stay in $j$. $\square$

For finite chains, $P(t) - \mathbf 1\pi$ decays like $e^{-\gamma t}$, where $\gamma$ is the smallest $\lvert\operatorname{Re}\lambda\rvert$ over
nonzero eigenvalues $\lambda$ of $Q$: the **spectral gap**. In Example 1, $\gamma = a + b$.

### 7.5 Detailed balance and reversibility

$\pi$ satisfies **detailed balance** with $Q$ if $\pi_iq_{ij} = \pi_jq_{ji}$ for all $i, j$. Summing over $i$ gives $\pi Q = 0$, so $\pi$
is stationary. Detailed balance holds if and only if the stationary chain is **reversible**: $(X_{T-t})_{0 \le t \le T}$ has the
same law as $(X_t)_{0 \le t \le T}$.

**Birth–death chains are always reversible.** On a path graph, flow across each edge $n \leftrightarrow n + 1$ must
balance (the only way probability can move between $\{0, \dots, n\}$ and $\{n + 1, \dots\}$ is across that edge),
so $\pi_n\lambda_n = \pi_{n+1}\mu_{n+1}$, and

$$\pi_n = \pi_0\prod_{k=1}^{n}\frac{\lambda_{k-1}}{\mu_k}, \qquad \text{a stationary law exists iff } \sum_n\prod_{k=1}^n\frac{\lambda_{k-1}}{\mu_k} < \infty .$$

Reversibility gives a beautiful fact about queues (**Burke's theorem**): in a stationary M/M/1 queue, the departure
process is a Poisson process of rate $\lambda$, because reversed in time, departures are arrivals. So in a series of
M/M/1 queues, each stage sees Poisson arrivals and the stationary law is a product of geometric laws (a Jackson
network).

**Time reversal in general.** If $X$ has marginals $p_t$ and rates $q_t(x \to y)$, the reversed process $\hat X_s = X_{T-s}$ is a
(time-inhomogeneous) Markov chain with rates

$$\hat q_{T-s}(y \to x) = q_{T-s}(x \to y)\,\frac{p_{T-s}(x)}{p_{T-s}(y)} ,$$

which is detailed balance with $p_t$ in place of $\pi$, needed only along the path. When $p_t = \pi$ and detailed balance
holds, $\hat q = q$.

### 7.6 Little's law

**Theorem (Little, 1961).** For any queueing system in which the long-run arrival rate $\lambda$, the time-average number
in system $L$ and the mean time in system $W$ (averaged over customers) exist and are finite,

$$L = \lambda W .$$

*Proof idea.* Plot the number in system $N(t)$ over $[0, T]$. The area under it is $\int_0^TN(t)\,dt$. Each customer contributes
a horizontal strip of length equal to their time in system, so the area is also (up to edge effects) the sum of the
times in system of the $A(T) \approx \lambda T$ customers who arrived. Divide by $T$: $L \approx \frac{A(T)}{T}\cdot\frac{\text{sum of times}}{A(T)} \to \lambda W$. $\square$

It needs no exponential assumptions, no FIFO discipline and no particular number of servers. It is used
constantly in performance engineering: a web service handling 200 requests per second with 50 ms latency has on
average 10 requests in flight. In the simulation, $\lambda \times$ (simulated mean time) $= 3.971$ equalled the simulated
$L = 3.971$.

### 7.7 Discrete diffusion models

A discrete diffusion model on sequences of tokens from a vocabulary $V$ chooses a **forward** CTMC that destroys
information. Two common choices act on each token independently:

- **Uniform**: each token jumps to a uniformly random token at rate $\beta_t$.
- **Absorbing (masked)**: each token jumps to a special [MASK] state at rate $\beta_t$, and stays there.

With constant rate 1 and masking, a token is masked by time $t$ with probability $1 - e^{-t}$ (0.632 at $t = 1$, 0.950
at $t = 3$). To generate, sample the fully corrupted sequence and run the **reversed** chain of §7.5. For masking,
the reverse jump from [MASK] to token $y$ at time $t$ has rate

$$\hat q_t(\text{MASK} \to y) = \frac{e^{-t}}{1 - e^{-t}}\,p_0(y \mid \text{the unmasked context}),$$

the product of a known schedule factor (0.582 at $t = 1$; simulation 0.581) and a conditional distribution of the
clean token that a network predicts. In general the reverse rates need the ratios $p_t(y)/p_t(x)$, which Lou, Meng and
Ermon (2024) learn with a "score entropy" loss, the discrete analogue of score matching. Campbell et al. (2022)
set out the continuous-time framework, including the use of uniformization and $\tau$-leaping for sampling. See
<Ref to="ml/generative/discrete-diffusion">discrete diffusion models</Ref>.

## 8. Pitfalls

- **Confusing the jump chain with the process.** The jump chain's stationary law weights states by visits, the
  CTMC's by time. They differ by the factor $q_i$ (Example 5).
- **Treating $Q$ like a transition matrix.** $Q$ has negative diagonal entries and rows summing to 0. $P(t) = e^{tQ}$,
  not $Q^t$, and $I + hQ$ is a transition matrix only when $h \le 1/\max_iq_i$.
- **Assuming stability.** If $\rho \ge 1$ the M/M/1 queue has no stationary law and grows without bound. Near
  $\rho = 1$, convergence to stationarity is also very slow (the relaxation time grows like $(1 - \sqrt\rho)^{-2}$), so a
  simulation of a heavily loaded queue can look stable when it isn't yet.
- **Applying exponential formulas to non-exponential service.** The M/G/1 mean waiting time depends on the
  service-time variance (Pollaczek–Khinchine): $W_q = \frac{\lambda\,\mathbb E S^2}{2(1 - \rho)}$. Highly variable service makes queues
  far longer than M/M/1 predicts. Little's law and Erlang B, by contrast, are insensitive.
- **Forgetting explosion.** With unbounded rates, check $\sum 1/\lambda_n$ (or a Lyapunov condition) before assuming the
  process is defined for all time.

## 9. Simulation

[`sims/ctmc_queues.py`](../sims/ctmc_queues.py) checks the numbers in this chapter: the two-state formula against
the matrix exponential, a Gillespie simulation of the M/M/1 queue with Little's law, pooling with Erlang's C
formula and an M/M/2 simulation, Erlang's B formula, the M/M/∞ queue against Poisson(5), the explosion time of
the $n^2$ birth process, the jump chain against the CTMC in Example 5, uniformization, and the reverse-time
unmasking rate of masked diffusion.

## 12. Connections

- ← The discrete-time theory of irreducibility, stationarity, convergence and detailed balance:
  <Ref to="math/probability/markov-chains">Markov chains</Ref>.
- ← Exponential holding times and Poisson arrivals: <Ref to="math/probability/poisson-processes">Poisson processes</Ref>.
- → Forward and reverse CTMCs on tokens: <Ref to="ml/generative/discrete-diffusion">discrete diffusion models</Ref>.
- → Queueing in operating systems and serving systems: [CPU scheduling](/computing/os/scheduling/) and
  [batching and scheduling LLM inference](/ml/llm/inference/batching-and-scheduling/).
- ↔ The continuous-state analogue, with the generator a differential operator and the forward equation the
  Fokker–Planck equation: [SDEs and Itô calculus](/math/ode/sdes-and-ito/).
- ↔ Detailed balance is how samplers are built: [MCMC](/math/statistics/mcmc/).

## Further reading

Norris, *Markov Chains*, ch. 2–3, is the clearest rigorous account, including explosion and the forward equation;
ch. 5 covers queues. Harchol-Balter, *Performance Modeling and Design of Computer Systems*, teaches queueing for
computer systems with many examples. Kelly, *Reversibility and Stochastic Networks* (1979), develops reversibility,
Burke's theorem and product-form networks. Campbell et al. (2022) and Lou, Meng and Ermon (2024) are the starting
points for discrete diffusion.

# Exercises — Continuous-time Markov chains and queues

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### QN.1 🟢 Reading a generator
For $Q = \begin{pmatrix} -3 & 1 & 2 \\ 0 & -1 & 1 \\ 4 & 0 & -4\end{pmatrix}$, give the mean holding time in each state and the jump chain. Find
the stationary distribution.

### QN.2 🟢 The M/M/1 generator
Write the generator of the M/M/1 queue and check directly that $\pi_n = (1 - \rho)\rho^n$ satisfies $\pi Q = 0$.

### QN.3 🟢 Little's law in the wild
(a) A web service handles 200 requests per second with a mean latency of 50 ms. How many requests are in flight
on average? (b) A café serves 30 customers an hour and has 12 customers inside on average. How long does a customer
stay?

### QN.4 🟡 How fast does it forget?
For the two-state chain with $a = 1$, $b = 2$ started in state 0, how long until $\lvert P_{00}(t) - \frac23\rvert \le 0.01$?

### QN.5 🟡 The time in system is exponential
In a stationary M/M/1 queue with FIFO service, show that the time an arriving customer spends in the system is
Exp($\mu - \lambda$). Use PASTA: the number found on arrival has the law $\pi$.

### QN.6 🟡 Erlang's recursion
Show that Erlang's B formula satisfies $B(0, A) = 1$ and $B(c, A) = \frac{A\,B(c - 1, A)}{c + A\,B(c - 1, A)}$. Compute $B(2, 1)$.

### QN.7 🟡 Extinction of a linear birth–death process
Each individual gives birth at rate $\lambda$ and dies at rate $\mu$, so $\lambda_n = n\lambda$ and $\mu_n = n\mu$. Starting from one
individual, find the probability that the population dies out.

### QN.8 🟡 Explode or not
Decide whether the pure birth process explodes for $\lambda_n = n^{1.5}$, for $\lambda_n = n\log(n + 1)$, and for $\lambda_n = 2^n$.

### QN.9 🟡 Visits against time
Prove that if $\pi$ is stationary for the CTMC then $\pi_iq_i$, normalised, is stationary for the jump chain (assume all
$q_i > 0$ and $\sum_i\pi_iq_i < \infty$).

### QN.10 🟣 Racing clocks
Let $T_1, \dots, T_m$ be independent with $T_j \sim$ Exp($r_j$). Prove that $\min_jT_j \sim$ Exp($\sum_jr_j$), that
$P(T_k = \min_jT_j) = r_k/\sum_jr_j$, and that the minimum and the index of the winner are independent.

### QN.11 🟣 Flow across a cut
Prove that any stationary distribution of an irreducible birth–death chain satisfies detailed balance. Deduce the
product formula for $\pi_n$.

### QN.12 🟣 $e^{tQ}$ is a transition matrix
For a finite $Q$-matrix, prove that $e^{tQ}$ has non-negative entries and rows summing to 1. (Hint: uniformization.)

### QN.13 🔴 Variability costs: Pollaczek–Khinchine
In an M/G/1 queue (Poisson arrivals, i.i.d. service times $S$ with $\rho = \lambda\mathbb E S < 1$, FIFO), an arriving customer waits for
the customers in the queue plus the residual service of the customer being served, whose mean is
$\mathbb E S^2/(2\mathbb E S)$. Use PASTA and Little's law to derive $W_q = \frac{\lambda\,\mathbb E S^2}{2(1 - \rho)}$. Compare exponential and
deterministic service at $\rho = 0.8$, $\mathbb E S = 1$.

### QN.14 🔁 Infinitely many servers, any service time
Customers arrive as a Poisson process of rate $\lambda$ starting at time 0 and stay for i.i.d. times with distribution
function $G$ (not necessarily exponential). Using thinning of Poisson processes, show that the number present at time $t$
is Poisson with mean $\lambda\int_0^t(1 - G(s))\,ds$, which tends to $\lambda\mathbb E S$. (See
[Poisson processes](/math/probability/poisson-processes/).)

### QN.15 💻 Heavy load converges slowly
Simulate an M/M/1 queue with $\rho = 0.95$ from empty, and record the time-average number in system over horizons
$10^3$, $10^4$ and $10^5$ (20 runs each). How long a run do you need before the stationary value 19 is trustworthy?

---

## Solutions

<details><summary>QN.1</summary>

Holding rates $3, 1, 4$, so mean holding times $\frac13, 1, \frac14$. Jump chain: from 1 to 2 w.p. $\frac13$ and to 3 w.p. $\frac23$; from 2 to
3 w.p. 1; from 3 to 1 w.p. 1. Solving $\pi Q = 0$: column 2 gives $\pi_1 = \pi_2$; column 1 gives $3\pi_1 = 4\pi_3$. So
$\pi \propto (4, 4, 3)$, i.e. $\pi = (\frac4{11}, \frac4{11}, \frac3{11})$. Column 3 checks: $2\cdot4 + 1\cdot4 = 12 = 4\cdot3$.

</details>

<details><summary>QN.2</summary>

$q_{n,n+1} = \lambda$, $q_{n,n-1} = \mu$ ($n \ge 1$), $q_{00} = -\lambda$, $q_{nn} = -(\lambda + \mu)$ for $n \ge 1$. Column 0:
$-\lambda\pi_0 + \mu\pi_1 = (1 - \rho)(-\lambda + \mu\rho) = 0$. Column $n \ge 1$: $\lambda\pi_{n-1} - (\lambda + \mu)\pi_n + \mu\pi_{n+1} =
(1 - \rho)\rho^{n-1}(\lambda - (\lambda + \mu)\rho + \mu\rho^2) = (1 - \rho)\rho^{n-1}(\lambda - \lambda - \lambda\rho + \lambda\rho) = 0$.

</details>

<details><summary>QN.3</summary>

(a) $L = \lambda W = 200 \times 0.05 = 10$. (b) $W = L/\lambda = 12/30$ hours $= 24$ minutes.

</details>

<details><summary>QN.4</summary>

$\lvert P_{00}(t) - \frac23\rvert = \frac13e^{-3t} \le 0.01$ iff $t \ge \frac13\log\frac{100}3 = 1.169$, about 3.5 relaxation times $1/(a + b)$.

</details>

<details><summary>QN.5</summary>

Finding $n$ customers (probability $(1 - \rho)\rho^n$), the arrival's time in system is the sum of $n + 1$ independent Exp($\mu$)
times (memorylessness makes the residual service of the one in service Exp($\mu$) too). A geometric number $N + 1$ of
Exp($\mu$) variables, with $P(N + 1 = k) = (1 - \rho)\rho^{k-1}$, is Exp($\mu(1 - \rho)$): by Laplace transforms,
$\sum_k(1 - \rho)\rho^{k-1}\big(\frac{\mu}{\mu + s}\big)^k = \frac{(1 - \rho)\mu}{\mu + s - \rho\mu} = \frac{\mu - \lambda}{\mu - \lambda + s}$.

</details>

<details><summary>QN.6</summary>

Write $B(c) = \frac{A^c/c!}{E_c}$ with $E_c = \sum_{k \le c}A^k/k!$. Then $E_c = E_{c-1} + A^c/c!$, and
$\frac{A\,B(c-1)}{c + A\,B(c-1)} = \frac{A^c/(c-1)!}{cE_{c-1} + A^c/(c-1)!} = \frac{A^c/c!}{E_{c-1} + A^c/c!} = B(c)$.
$B(1, 1) = \frac{1}{1 + 1} = \frac12$, $B(2, 1) = \frac{1/2}{2 + 1/2} = 0.2$; directly, $\frac{1/2}{1 + 1 + 1/2} = 0.2$.

</details>

<details><summary>QN.7</summary>

The jump chain is a random walk on $\{0, 1, \dots\}$ that steps up with probability $\frac{n\lambda}{n\lambda + n\mu} = \frac{\lambda}{\lambda + \mu}$, absorbed at 0.
By gambler's ruin, the extinction probability from 1 is $\min(1, \mu/\lambda)$. It equals the extinction probability of the
Galton–Watson process of each individual's offspring (see [random graphs](/math/probability/random-graphs/)).

</details>

<details><summary>QN.8</summary>

Explosion iff $\sum 1/\lambda_n < \infty$. $n^{1.5}$: $\sum n^{-1.5} < \infty$, explodes. $n\log(n + 1)$: $\sum\frac{1}{n\log(n+1)} = \infty$, does
not. $2^n$: explodes, with $\mathbb E\zeta = \sum_{n \ge 1}2^{-n} = 1$ from state 1.

</details>

<details><summary>QN.9</summary>

$\pi Q = 0$ says $\pi_jq_j = \sum_{i \ne j}\pi_iq_{ij} = \sum_{i \ne j}(\pi_iq_i)\frac{q_{ij}}{q_i} = \sum_i(\pi_iq_i)\Pi_{ij}$. So $\mu_i = \pi_iq_i$ satisfies
$\mu = \mu\Pi$, and normalising gives a stationary law for the jump chain.

</details>

<details><summary>QN.10</summary>

$P(\min T_j > t) = \prod e^{-r_jt} = e^{-(\sum r_j)t}$. And with $R = \sum_jr_j$,
$P(T_k = \min, \min > t) = \int_t^\infty r_ke^{-r_ks}\prod_{j \ne k}e^{-r_js}\,ds = \frac{r_k}{R}e^{-Rt}$. This factorises as
$P(T_k = \min)\,P(\min > t)$, which gives both the winning probability and the independence.

</details>

<details><summary>QN.11</summary>

Sum $\pi Q = 0$ over the columns $0, \dots, n$. Terms for jumps inside $\{0, \dots, n\}$ cancel in pairs (each appears once as
inflow and once as outflow), leaving the flows across the cut between $n$ and $n + 1$: $-\pi_n\lambda_n + \pi_{n+1}\mu_{n+1} = 0$.
Iterating, $\pi_n = \pi_0\prod_{k=1}^n\lambda_{k-1}/\mu_k$.

</details>

<details><summary>QN.12</summary>

With $\nu \ge \max_iq_i$, $R = I + Q/\nu$ has non-negative entries and rows summing to 1. Since $I$ and $R$ commute,
$e^{tQ} = e^{-\nu t}e^{\nu tR} = \sum_k e^{-\nu t}\frac{(\nu t)^k}{k!}R^k$, a convex combination of stochastic matrices. (Rows of $e^{tQ}$ sum to 1
also because $Q\mathbf 1 = 0$ gives $e^{tQ}\mathbf 1 = \mathbf 1$.)

</details>

<details><summary>QN.13</summary>

By PASTA, an arrival finds on average $L_q$ customers waiting, and the server busy with probability $\rho$. So
$W_q = L_q\,\mathbb E S + \rho\,\frac{\mathbb E S^2}{2\mathbb E S}$. Little's law for the queue gives $L_q = \lambda W_q$, so
$W_q(1 - \rho) = \frac{\lambda\,\mathbb E S^2}{2}$. Exponential service ($\mathbb E S^2 = 2$): $W_q = \frac{0.8 \cdot 2}{0.4} = 4$. Deterministic
($\mathbb E S^2 = 1$): $W_q = 2$. Halving the variability halves the wait; heavy-tailed service times make it explode.

</details>

<details><summary>QN.14</summary>

Mark an arrival at time $s \le t$ as "present at $t$" if its service exceeds $t - s$, which happens with probability $1 - G(t - s)$,
independently. By the marking (thinning) theorem, the present arrivals form a Poisson process with intensity
$\lambda(1 - G(t - s))$ on $[0, t]$, so their number is Poisson with mean $\lambda\int_0^t(1 - G(u))\,du \to \lambda\int_0^\infty(1 - G) = \lambda\mathbb E S$.
The stationary law depends on $G$ only through its mean: another insensitivity result.

</details>

<details><summary>QN.15</summary>

[`sims/ctmc_queues.py`](../sims/ctmc_queues.py): over 20 runs, horizon $10^3$ gave time averages from 4.6 to 34.2 (mean 11.6, still
biased low from starting empty); $10^4$ gave 9.9 to 42.6 (mean 18.7); $10^5$ gave 16.1 to 23.0. The relaxation time is about
$1/(\mu(1 - \sqrt\rho)^2) \approx 1600$, and the time average of a heavy-traffic queue has a large autocorrelation time, so
reliable estimates need horizons of $10^5$ or more. Simulations of loaded systems that run for "a while" are often wrong.

</details>

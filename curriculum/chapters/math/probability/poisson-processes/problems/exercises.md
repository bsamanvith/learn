# Exercises — Poisson processes

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### PP.1 🟢 Emails
Emails arrive as a Poisson process at 6 an hour. Find the probability of exactly 2 emails in the next
half hour, and the probability that the next email takes more than 15 minutes.

### PP.2 🟢 Conditioning on the total
Given $N(2) = 5$ for a Poisson process, find $P(N(1) = 2)$. Does the answer depend on $\lambda$?

### PP.3 🟢 The fifth arrival
For a rate-2 process, find the mean and variance of the time of the 5th arrival.

### PP.4 🟡 Fishing
Fish bite at 3 an hour, and a third of them are trout, independently. Find the probability of catching
exactly 2 trout and no other fish in an hour. Given that you caught 2 trout, what is the expected number
of other fish?

### PP.5 🟡 A race of streams
Independent Poisson processes have rates 2 and 3. Find the probability that the first two events of the
merged process both come from the first stream, and the expected time until the first event of the
first stream.

### PP.6 🟡 Uniform buses
Bus gaps are i.i.d. Uniform$(0, 20)$ minutes. Find the mean wait for a passenger who arrives at a random
time, and compare it with exponential gaps of the same mean.

### PP.7 🟡 Compound counts
Customers arrive at 5 an hour and each buys 1 or 2 items with equal probability. Find the mean and
variance of the number of items sold in an hour.

### PP.8 🟡 Overlapping windows
For a rate-$\lambda$ process, find $\operatorname{Cov}(N(0, 2], N(1, 3])$ and the correlation.

### PP.9 🟣 Merging
Prove that the sum of independent Poisson$(\mu_1)$ and Poisson$(\mu_2)$ variables is Poisson$(\mu_1 + \mu_2)$,
and that the minimum of independent Exponential$(\lambda_1)$ and Exponential$(\lambda_2)$ variables is
Exponential$(\lambda_1 + \lambda_2)$ and independent of which one is smaller.

### PP.10 🟣 Only the exponential forgets
Prove that a non-negative random variable with $P(T > s + t) = P(T > s)P(T > t)$ for all $s, t \ge 0$ and
$P(T > 0) = 1$ is exponential (or infinite).

### PP.11 🟣 Sums over arrivals
Using conditional uniformity, prove that $\mathbb E\sum_{i \le N(t)}f(S_i) = \lambda\int_0^t f(s)\,ds$ for bounded $f$.
Use it to find the expected total discounted value $\mathbb E\sum_i e^{-rS_i}$ of unit payments made at the
arrival times of a rate-$\lambda$ process over $[0, \infty)$.

### PP.12 🔴 The infinite-server queue
Customers arrive as a rate-$\lambda$ Poisson process and each stays an i.i.d. time with distribution $G$ and
mean $m$, independently. Show that the number present at time $t$ is Poisson with mean
$\lambda\int_0^t(1 - G(s))\,ds$, which tends to $\lambda m$. Evaluate it for 10 arrivals an hour and a mean
stay of 30 minutes.

### PP.13 🔴 Nearest neighbour in the plane
Points form a Poisson process in the plane with intensity $\rho$ per unit area. Find the law of the
distance $R$ from the origin to the nearest point, and its mean.

### PP.14 🔁 Birthdays as rare events
Among 23 people, treat each of the $\binom{23}2$ pairs as sharing a birthday with probability $1/365$, and
approximate the number of shared pairs by a Poisson variable. Estimate the probability of no shared
birthday and compare it with the exact value. Why does the approximation work although the pairs are
not independent?

### PP.15 💻 Thinning simulation and the dispersion index
Simulate an inhomogeneous process with rate $\lambda(t) = 2 + 2\sin 2\pi t$ on $[0, 1]$ by thinning a rate-4
process, and check that $N(0, 1]$ has mean and variance 2. Then split $[0, 100]$ into unit windows and
compute the dispersion index of a homogeneous rate-2 process and of the periodic process, using windows
of length $\frac14$. Which one is overdispersed?

---

## Solutions

<details><summary>PP.1</summary>

$N(0, \frac12] \sim$ Poisson(3), so $P(N = 2) = e^{-3}\,9/2 = 0.224$. The wait is Exponential(6 per hour),
so $P(T > \frac14) = e^{-1.5} = 0.223$.

</details>

<details><summary>PP.2</summary>

Given $N(2) = 5$, the 5 arrivals are independent uniforms on $[0, 2]$, each in $[0, 1]$ with probability
$\frac12$. So $N(1) \sim$ Binomial$(5, \frac12)$ and $P(N(1) = 2) = 10/32 = 0.3125$, for every $\lambda$.

</details>

<details><summary>PP.3</summary>

Gamma(5, 2): mean $5/2$ and variance $5/4$.

</details>

<details><summary>PP.4</summary>

Trout form a Poisson process of rate 1 and other fish an independent one of rate 2. So the probability is
$e^{-1}\frac{1^2}{2!}\cdot e^{-2} = e^{-3}/2 = 0.025$. By independence, the expected number of other fish
given 2 trout is still 2.

</details>

<details><summary>PP.5</summary>

Each event of the merged process comes from stream 1 with probability $2/5$, independently, so
$(2/5)^2 = 0.16$. The first event of stream 1 is Exponential(2), with mean $\frac12$.

</details>

<details><summary>PP.6</summary>

$\mathbb E G = 10$ and $\mathbb E G^2 = 20^2/3 = 133.3$, so the wait is $\mathbb E G^2/(2\mathbb E G) = 6.67$ minutes. For exponential
gaps with mean 10 it is 10 minutes.

</details>

<details><summary>PP.7</summary>

$\mathbb E Y = 1.5$ and $\mathbb E Y^2 = 2.5$. Mean $5 \cdot 1.5 = 7.5$, variance $5 \cdot 2.5 = 12.5$.

</details>

<details><summary>PP.8</summary>

Write $N(0, 2] = A + B$ and $N(1, 3] = B + C$ with $A, B, C$ the independent counts on $(0, 1], (1, 2], (2, 3]$.
The covariance is $\operatorname{Var}B = \lambda$, and the correlation is $\lambda/(2\lambda) = \frac12$.

</details>

<details><summary>PP.9</summary>

Generating functions multiply: $e^{\mu_1(s-1)}e^{\mu_2(s-1)} = e^{(\mu_1 + \mu_2)(s-1)}$. For the minimum
$M$ and the event $E = \{T_1 < T_2\}$:
$P(M > t, E) = \int_t^\infty\lambda_1e^{-\lambda_1u}e^{-\lambda_2u}\,du = \frac{\lambda_1}{\lambda_1 + \lambda_2}e^{-(\lambda_1 + \lambda_2)t}$,
which factorises as $P(E)P(M > t)$.

</details>

<details><summary>PP.10</summary>

$G(t) = P(T > t)$ is non-increasing and right-continuous with $G(s + t) = G(s)G(t)$. Then
$G(1) = G(1/n)^n$, so $G(1/n) = G(1)^{1/n}$ and $G(m/n) = G(1)^{m/n}$. Right-continuity extends
$G(t) = G(1)^t$ to all $t \ge 0$. If $G(1) = 0$ then $G(1/n) = 0$ for all $n$ and $P(T > 0) = 0$,
excluded. If $G(1) = 1$, $T = \infty$. Otherwise $G(t) = e^{-\lambda t}$ with $\lambda = -\log G(1) > 0$.

</details>

<details><summary>PP.11</summary>

Given $N(t) = n$, $\sum f(S_i)$ has the law of $\sum_{j \le n}f(U_j)$ with $U_j$ uniform, so its conditional mean
is $\frac nt\int_0^t f$. Averaging over $N(t)$ gives $\lambda\int_0^t f$. With $f(s) = e^{-rs}$ and $t \to \infty$
(monotone convergence), the expected discounted value is $\lambda/r$.

</details>

<details><summary>PP.12</summary>

Mark an arrival at time $s \le t$ as "present at $t$" if its stay exceeds $t - s$, which happens with
probability $1 - G(t - s)$, independently. Thinning with a time-varying keep probability gives an
inhomogeneous Poisson process, so the count present is Poisson with mean
$\lambda\int_0^t(1 - G(t - s))\,ds = \lambda\int_0^t(1 - G(u))\,du \to \lambda\int_0^\infty(1 - G) = \lambda m$. With
$\lambda = 10$ an hour and $m = \frac12$ hour: Poisson(5).

</details>

<details><summary>PP.13</summary>

$R > r$ means the disc of radius $r$ is empty: $P(R > r) = e^{-\rho\pi r^2}$, a Rayleigh law. Then
$\mathbb E R = \int_0^\infty e^{-\rho\pi r^2}\,dr = \frac12\sqrt{\pi/(\rho\pi)} = \frac1{2\sqrt\rho}$.

</details>

<details><summary>PP.14</summary>

$\mu = \binom{23}2/365 = 253/365 = 0.693$, so $P(\text{no match}) \approx e^{-0.693} = 0.500$. The exact value is
$\prod_{i<23}(1 - i/365) = 0.493$. The pair events are only weakly dependent (pairs sharing a person are
pairwise independent, and dependence appears only in triples), and the Stein–Chen method gives a
Poisson bound for such weakly dependent sums.

</details>

<details><summary>PP.15</summary>

[`sims/poisson_processes.py`](../sims/poisson_processes.py) gives mean 1.99 and variance 1.96 for the
thinned process. In windows of length $\frac14$, the periodic process has expected counts
$\frac12 \pm \frac1\pi$ (0.818 in the first two quarters of each cycle, 0.182 in the last two). The
variance of the counts is the mean plus the variance of these expected counts, so the index is
$1 + (1/\pi^2)/0.5 = 1.20$: overdispersed. One seeded run gives 1.30 for the periodic process and 0.94
for the homogeneous one, whose index is 1 in expectation.

</details>

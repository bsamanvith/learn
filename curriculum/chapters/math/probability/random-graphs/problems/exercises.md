# Exercises — Random graphs and percolation

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 simulate. Solutions at the bottom.

---

### RG.1 🟢 Counting
For $G(100, 0.05)$, find the expected number of edges and the expected number of isolated vertices.

### RG.2 🟢 Geometric offspring
Each individual has $k$ children with probability $(1 - a)a^k$, $k = 0, 1, 2, \dots$. Find the generating function, the mean, and the
extinction probability.

### RG.3 🟢 Just above critical
Find the giant component fraction of $G(n, 1.2/n)$ numerically, and compare it with the approximation $\zeta \approx 2(c - 1)$ for
$c$ near 1.

### RG.4 🟡 Subcritical populations
For a Galton–Watson process with mean $m < 1$, show that $P(Z_k > 0) \le m^k$ and that the expected total progeny
$\mathbb E\sum_{k \ge 0}Z_k$ is $1/(1 - m)$.

### RG.5 🟡 The threshold for $K_4$
Find the threshold for $G(n, p)$ to contain a complete graph on 4 vertices. Which subgraph's density matters?

### RG.6 🟡 Is it a forest?
Show that the expected number of cycles of length $k \ge 3$ in $G(n, c/n)$ tends to $c^k/(2k)$. Assuming the cycle counts are asymptotically
independent Poisson variables, show that for $c < 1$, $P(G(n, c/n) \text{ has no cycle}) \to \sqrt{1 - c}\,e^{c/2 + c^2/4}$, and evaluate it at
$c = 0.5$.

### RG.7 🟡 Percolation on the binary tree
On the rooted binary tree, keep each edge with probability $p = 0.75$. Find the probability that the root's cluster is infinite.

### RG.8 🟡 Designing for connectivity
For $n = 10^4$ vertices, roughly what $p$ makes $G(n, p)$ connected with probability 0.9?

### RG.9 🟡 An epidemic on a random network
People form a $G(n, 4/n)$ contact network, and an infected person infects each contact independently with probability $T = 0.5$
(and then recovers). What fraction of the population is infected in a large outbreak? What value of $T$ prevents large
outbreaks?

### RG.10 🟣 Counting paths for $p_c$
Prove that the number of self-avoiding paths of length $\ell$ from the origin in $\mathbb Z^2$ is at most $4 \cdot 3^{\ell - 1}$, and deduce that
bond percolation has no infinite cluster almost surely when $p < \frac13$.

### RG.11 🟣 The second moment inequality
Prove $P(X > 0) \ge (\mathbb E X)^2/\mathbb E X^2$ for any non-negative random variable with finite, nonzero second moment, and deduce
the Chebyshev form $P(X = 0) \le \operatorname{Var}X/(\mathbb E X)^2$.

### RG.12 🟣 The Galton–Watson martingale
Show that $\mathbb E[Z_{k+1} \mid Z_k] = mZ_k$, so $W_k = Z_k/m^k$ is a martingale. Deduce that $\mathbb E Z_k = m^k$ and that $W_k$ converges almost
surely. Why does this not immediately show that a supercritical process grows like $m^k$?

### RG.13 🔴 Isolated vertices are Poisson
With $p = (\log n + x)/n$, let $X$ count isolated vertices. Show that $\mathbb E[X(X - 1)] \to e^{-2x}$, and explain how this and $\mathbb E X \to e^{-x}$
fit a Poisson($e^{-x}$) limit.

### RG.14 🔁 Birth–death is branching
In a linear birth–death process each individual gives birth at rate $\lambda$ and dies at rate $\mu$. Show that the number of children an
individual has before dying is geometric, and use RG.2 to recover the extinction probability $\min(1, \mu/\lambda)$ found in
[continuous-time Markov chains](/math/probability/continuous-time-markov-chains/).

### RG.15 💻 The critical window
Simulate the largest component of $G(n, 1/n)$ for $n = 1000$, $8000$ and $64{,}000$. Does it scale like $\log n$, $n^{2/3}$ or $n$?

---

## Solutions

<details><summary>RG.1</summary>

Edges: $\binom{100}2 \times 0.05 = 247.5$. Isolated vertices: $100 \times 0.95^{99} = 0.62$.

</details>

<details><summary>RG.2</summary>

$G(s) = \sum_k(1 - a)a^ks^k = \frac{1 - a}{1 - as}$, with mean $G'(1) = \frac{a}{1 - a}$. Solving $s(1 - as) = 1 - a$ gives
$as^2 - s + 1 - a = 0$, with roots $1$ and $\frac{1 - a}a$. So $q = \min\big(1, \frac{1 - a}{a}\big)$, and survival is possible iff $a > \frac12$, i.e.
mean $> 1$.

</details>

<details><summary>RG.3</summary>

Solving $1 - \zeta = e^{-1.2\zeta}$ gives $\zeta = 0.314$. Near $c = 1$, expand $e^{-c\zeta} \approx 1 - c\zeta + c^2\zeta^2/2$: then
$\zeta \approx 2(c - 1)/c^2 \approx 2(c - 1) = 0.4$, so the linear approximation is rough already at $c = 1.2$; $2(c - 1)/c^2 = 0.28$ is
closer. The giant grows linearly out of zero, a continuous (second-order) phase transition.

</details>

<details><summary>RG.4</summary>

$P(Z_k > 0) = P(Z_k \ge 1) \le \mathbb E Z_k = m^k$ by the first moment method. The total progeny has mean $\sum_km^k = 1/(1 - m)$.

</details>

<details><summary>RG.5</summary>

The expected number of $K_4$'s is $\binom n4p^6 \asymp n^4p^6$, so the threshold is where $n^4p^6 \asymp 1$: $p^* = n^{-2/3}$. The maximum density
$e(H')/v(H')$ over subgraphs $H'$ of $K_4$ is attained by $K_4$ itself ($6/4$), so its own count determines the threshold, and
$p^* = n^{-1/m(K_4)} = n^{-2/3}$.

</details>

<details><summary>RG.6</summary>

The number of possible $k$-cycles is $\frac{n(n - 1)\cdots(n - k + 1)}{2k}$ (sequences of vertices, modulo rotation and reflection), each present
with probability $(c/n)^k$, giving $c^k/(2k)$. With independent Poisson counts,
$P(\text{no cycles}) \to \exp\big(-\sum_{k \ge 3}\frac{c^k}{2k}\big) = \exp\big(\frac12\log(1 - c) + \frac c2 + \frac{c^2}4\big) = \sqrt{1 - c}\,e^{c/2 + c^2/4}$.
At $c = 0.5$: $0.967$. Simulation at $n = 2000$ gave $0.973$ (400 graphs).

</details>

<details><summary>RG.7</summary>

Offspring Binomial(2, 0.75): $G(s) = (0.25 + 0.75s)^2$. Solving $s = G(s)$: $0.5625s^2 - 0.625s + 0.0625 = 0$, roots $1$ and $\frac19$. So
$q = \frac19$ and the cluster is infinite with probability $\frac89$.

</details>

<details><summary>RG.8</summary>

$e^{-e^{-x}} = 0.9$ gives $e^{-x} = -\log 0.9 = 0.105$, $x = 2.25$. So $p = (\log 10^4 + 2.25)/10^4 = 1.15 \times 10^{-3}$, average degree about
11.5.

</details>

<details><summary>RG.9</summary>

Keeping each edge with probability $T$ (bond percolation) turns $G(n, 4/n)$ into $G(n, 4T/n) = G(n, 2/n)$, and a large outbreak infects
the giant component: $\zeta(2) = 0.797$, about 80% (if the outbreak takes off, which also happens with probability 0.797). Large
outbreaks are impossible when $4T \le 1$, i.e. $T \le \frac14$: that is $R_0 = cT \le 1$.

</details>

<details><summary>RG.10</summary>

The first step has 4 choices; every later step must avoid the vertex just left, leaving at most 3. If $N_\ell$ counts open self-avoiding
paths of length $\ell$ from the origin, $\mathbb E N_\ell \le 4 \cdot 3^{\ell - 1}p^\ell$. An infinite open cluster at the origin implies $N_\ell \ge 1$ for every
$\ell$, so $P(\text{origin in infinite cluster}) \le \frac43(3p)^\ell \to 0$ for $p < \frac13$. Translation invariance and a countable union over
starting points give no infinite cluster anywhere, almost surely.

</details>

<details><summary>RG.11</summary>

$\mathbb E X = \mathbb E[X\mathbf 1\{X > 0\}] \le \sqrt{\mathbb E X^2\,P(X > 0)}$ by Cauchy–Schwarz, which rearranges to the claim. Then
$P(X = 0) \le 1 - \frac{(\mathbb E X)^2}{\mathbb E X^2} = \frac{\operatorname{Var}X}{\mathbb E X^2} \le \frac{\operatorname{Var}X}{(\mathbb E X)^2}$, which is the Chebyshev form, slightly improved.

</details>

<details><summary>RG.12</summary>

Given $Z_k$, $Z_{k+1}$ is a sum of $Z_k$ i.i.d. offspring counts, with conditional mean $mZ_k$. So $\mathbb E[W_{k+1} \mid Z_0, \dots, Z_k] = W_k$, and taking
expectations, $\mathbb E Z_k = m^k$. $W_k \ge 0$ is a non-negative martingale, so it converges almost surely to some $W$. But $W$ might be 0
even on survival: Kesten and Stigum showed $W > 0$ on survival iff $\mathbb E\xi\log\xi < \infty$. See
[martingales](/math/probability/martingales/).

</details>

<details><summary>RG.13</summary>

$\mathbb E[X(X - 1)] = n(n - 1)(1 - p)^{2(n - 2) + 1}$: two given vertices are isolated when the $2(n - 2)$ edges to others and the edge between
them are absent. With $(1 - p)^n \approx e^{-\log n - x} = e^{-x}/n$ this is $\approx n^2(e^{-x}/n)^2 = e^{-2x}$. For Poisson($\mu$), $\mathbb E X = \mu$ and
$\mathbb E[X(X - 1)] = \mu^2$; in general the $k$-th factorial moment tends to $e^{-kx} = \mu^k$, and convergence of all factorial moments to those of
Poisson($\mu$) implies convergence in distribution.

</details>

<details><summary>RG.14</summary>

While alive, an individual's next event is a birth with probability $\frac{\lambda}{\lambda + \mu}$ and death otherwise, independently each time, so the
number of births before death is geometric with $a = \frac{\lambda}{\lambda + \mu}$. RG.2 gives
$q = \min\big(1, \frac{1 - a}a\big) = \min(1, \mu/\lambda)$. Extinction depends only on the family tree, not on when the births happen.

</details>

<details><summary>RG.15</summary>

[`sims/random_graphs.py`](../sims/random_graphs.py): mean largest components 86, 310 and 1530 (10 graphs each). Divided by $n^{2/3}$ (100,
400, 1600) they give 0.86, 0.78 and 0.96, roughly constant, while $\log n$ grows only from 6.9 to 11.1 and $n$ by a factor 64. The critical
graph's largest component is $\Theta(n^{2/3})$, with a non-degenerate random limit after rescaling, which is why the ratios fluctuate.

</details>

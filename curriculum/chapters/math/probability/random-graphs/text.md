# Random graphs and percolation

Erdős and Rényi asked a simple question in 1959: what does a typical graph with $n$ vertices and a given
number of edges look like? Their answer revealed that random graphs undergo abrupt changes as edges are
added. Properties such as "contains a triangle", "has a component with a positive fraction of the vertices"
and "is connected" switch from almost surely false to almost surely true over a narrow range of edge
densities. The prototype is the emergence of the **giant component** at average degree 1, and the reason
behind it is a **branching process**. Percolation is the same phenomenon on a lattice, and both are the
simplest models of a phase transition.

This chapter covers:
- the Erdős–Rényi model, its degrees, cycles and distances;
- Galton–Watson branching processes and their extinction probabilities;
- the giant component: subcritical, critical and supercritical regimes;
- thresholds, and the first and second moment methods (triangles, connectivity);
- percolation on trees and on the square lattice, and self-duality;
- where these models are used: epidemics, networks, and statistical physics.

## 1. Hook: a rumour in a town

Put $n = 4000$ people in a town, and let each pair know each other independently with probability $c/n$, so
the average person knows $c$ others. A rumour spreads along acquaintances from one person. The largest group it
could possibly reach is the largest connected component. Simulation (five graphs at each $c$):

| $c$ | 0.5 | 1.0 | 1.5 | 2.0 | 3.0 |
|---|---|---|---|---|---|
| largest component / $n$ | 0.0035 | 0.056 | 0.571 | 0.800 | 0.939 |
| prediction $\zeta(c)$ | 0 | 0 | 0.583 | 0.797 | 0.941 |

where $\zeta(c)$ solves $1 - \zeta = e^{-c\zeta}$. At $c = 0.5$ the largest group is 14 people; at $c = 1.5$, more than half the
town. The value at $c = 1$ is in between and shrinks as $n$ grows (it is of order $n^{2/3}$, so $n^{-1/3}$ as a fraction).

## 2. Intuition: does the exploration die out?

Start at one vertex and explore. It has about $c$ neighbours; each of those has about $c$ further neighbours that you
haven't seen yet, and so on. The number of newly discovered vertices in each generation behaves like a population
in which each individual has a Poisson($c$) number of children.

- If $c < 1$, each generation is on average smaller than the last, and the population dies out quickly: components
  are small.
- If $c > 1$, the population grows geometrically with positive probability. In a finite graph it can't grow
  forever; it runs into the rest of the graph, and all the explorations that "survive" end up in the same huge
  component.

The probability that a vertex belongs to the giant is therefore the probability that a Poisson($c$) branching process
survives forever. A vertex is outside the giant if all its neighbours are outside it. If that probability is $1 - \zeta$,
then $1 - \zeta = \mathbb E[(1 - \zeta)^{\text{Poisson}(c)}] = e^{-c\zeta}$, the equation in the table.

## 3. Definitions

**Erdős–Rényi graphs.** $G(n, p)$ is the random graph on $[n] = \{1, \dots, n\}$ in which each of the $\binom n2$ edges is present
independently with probability $p$. (Erdős and Rényi studied the closely related $G(n, m)$, a uniformly random graph
with exactly $m$ edges; for $m \approx p\binom n2$ the two behave alike.) We mostly take $p = c/n$.

**Asymptotic language.** An event holds **with high probability** (w.h.p.) if its probability tends to 1 as $n \to \infty$.
A function $p^*(n)$ is a **threshold** for a monotone increasing property $\mathcal A$ if $P(G(n, p) \in \mathcal A) \to 0$ when
$p \ll p^*$ and $\to 1$ when $p \gg p^*$. Bollobás and Thomason proved that *every* monotone property has a threshold.

**Galton–Watson process.** $Z_0 = 1$ and $Z_{k+1} = \sum_{i=1}^{Z_k}\xi_{k,i}$, with the $\xi_{k,i}$ i.i.d. copies of an offspring variable $\xi$
with mean $m$ and probability generating function $G(s) = \mathbb E s^\xi$ (see
<Ref to="math/probability/generating-functions-and-characteristic-functions">generating functions</Ref>). The **extinction
probability** is $q = P(Z_k = 0 \text{ for some } k)$. The process is **subcritical**, **critical** or **supercritical** as $m < 1$,
$m = 1$ or $m > 1$.

**Percolation.** Given an infinite connected graph (such as the square lattice $\mathbb Z^2$), keep each edge independently
with probability $p$ (**bond percolation**) or each vertex (**site percolation**). The **critical probability** is
$p_c = \inf\{p : P_p(\text{the origin is in an infinite cluster}) > 0\}$.

## 4. Worked examples

### Example 1: degrees, triangles and distances

In $G(n, c/n)$, a vertex's degree is Binomial($n - 1$, $c/n$) $\to$ Poisson($c$). For $n = 20{,}000$ and $c = 3$, the simulated
fraction of isolated vertices was 0.0515 (Poisson: $e^{-3} = 0.0498$) and of degree 3 was 0.2236 (0.2240).

The expected number of triangles is $\binom n3(c/n)^3 \to c^3/6$, which is $4.5$ for $c = 3$ (and $4.47$ at $n = 400$). For
$n = 400$, 300 graphs gave mean 4.20 and variance 4.25, close to Poisson, with $P(\text{no triangle}) = 0.013$ against
$e^{-4.5} = 0.011$. Since cycles of any fixed length are $O(1)$ in number while there are $n$ vertices, the neighbourhood of a
typical vertex is a tree out to distance $\varepsilon\log n$: the graph is **locally tree-like**.

Typical distances: in the giant, the ball of radius $r$ has about $c^r$ vertices, so two vertices are typically at
distance about $\log n/\log c$. For $n = 20{,}000$, $c = 3$, the mean distance in the giant was 8.58 against
$\log n/\log c = 9.01$. Random graphs are "small worlds".

### Example 2: extinction probabilities

For Poisson($c$) offspring, $G(s) = e^{c(s - 1)}$ and $q$ is the smallest root of $e^{c(s-1)} = s$:

| $c$ | 1.5 | 2 | 3 |
|---|---|---|---|
| $q$ | 0.417 | 0.203 | 0.059 |
| survival $\zeta = 1 - q$ | 0.583 | 0.797 | 0.941 |

For offspring 0 or 2 with probabilities $1 - p$ and $p$, $G(s) = 1 - p + ps^2$, and $s = G(s)$ has roots 1 and $(1 - p)/p$, so
$q = \min(1, (1 - p)/p)$: $q = \frac23$ at $p = 0.6$. This is also bond percolation on the binary tree (each of two children kept
with probability $p$), and it shows $p_c = \frac12$ there.

### Example 3: the connectivity threshold

Let $p = (\log n + x)/n$ and $X$ the number of isolated vertices. Then

$$\mathbb E X = n(1 - p)^{n-1} = n\,e^{-(\log n + x) + O(\log^2 n/n)} \to e^{-x},$$

and the factorial moments $\mathbb E[X(X - 1)\cdots(X - k + 1)] = n^{\underline k}(1 - p)^{k(n-1) - \binom k2} \to e^{-kx}$, which are those of
Poisson($e^{-x}$). So $P(X = 0) \to e^{-e^{-x}}$. Erdős and Rényi showed that, w.h.p., at this density the graph is connected
exactly when it has no isolated vertex (small components other than single vertices have disappeared earlier). Hence

$$P\big(G(n, p) \text{ connected}\big) \to e^{-e^{-x}} .$$

For $n = 1000$, simulation gave 0.065, 0.405, 0.835 at $x = -1, 0, 2$, against 0.066, 0.368, 0.873. The threshold for
connectivity is at average degree $\log n$, much later than the giant component at average degree 1.

### Example 4: percolation crossings

Bond percolation on an $L \times L$ grid: the probability of an open left–right crossing was, in simulation,

| $p$ | 0.45 | 0.50 | 0.55 |
|---|---|---|---|
| $L = 16$ | 0.19 | 0.53 | 0.84 |
| $L = 64$ | 0.003 | 0.48 | 0.997 |

The curve sharpens to a step at $p_c = \frac12$ as $L$ grows, while at $p = p_c$ the crossing probability stays near $\frac12$ at every
scale: the critical system has no characteristic length.

## 5. Faded example

Find the fraction of vertices in the giant component of $G(n, 2/n)$, and the expected number of vertices *outside* it
that have degree 0.

1. The survival probability $\zeta$ of a Poisson(2) branching process solves $1 - \zeta = e^{-2\zeta}$. Iterating $\zeta \leftarrow 1 - e^{-2\zeta}$
   from $\zeta = 1$ gives $0.865, 0.823, 0.807, \dots \to$ ____.
2. So the giant holds about ____% of the vertices.
3. Isolated vertices are outside the giant; their fraction is $e^{-2} =$ ____.
4. So isolated vertices make up about ____% of the vertices outside the giant.

(Answers: $0.797$; 79.7; $0.135$; $0.135/0.203 \approx 67$%. Most vertices outside the giant are isolated, and the rest are in
small trees.)

## 6. Quick checks

1. What is the expected number of edges of $G(n, c/n)$? *($\binom n2c/n \approx cn/2$.)*
2. For which $c$ does a Poisson($c$) Galton–Watson process die out with probability 1? *($c \le 1$, including the critical case $c = 1$.)*
3. Does $G(n, 1/n^{1.5})$ contain a triangle w.h.p.? *(No: the expected number is about $n^3 \cdot n^{-4.5}/6 \to 0$.)*
4. In percolation on a tree with 3 children per vertex, what is $p_c$? *($\frac13$.)*
5. Is "contains a triangle" a monotone property? *(Yes: adding edges cannot destroy a triangle.)*

## 7. Theory

### 7.1 Galton–Watson processes

**Theorem.** Let $\xi$ have mean $m$ and generating function $G$, with $P(\xi = 1) < 1$. The extinction probability $q$ is the
smallest root of $G(s) = s$ in $[0, 1]$, and $q = 1$ if and only if $m \le 1$.

*Proof.* Let $q_k = P(Z_k = 0)$. Conditioning on the first generation, $q_{k+1} = \mathbb E[q_k^{\xi}] = G(q_k)$, with $q_0 = 0$. The events
$\{Z_k = 0\}$ increase to the extinction event, so $q_k \uparrow q$, and continuity gives $q = G(q)$. If $r$ is any root in
$[0, 1]$, then $q_0 = 0 \le r$, and $G$ increasing gives $q_k \le r$ for all $k$ by induction, so $q \le r$. Finally, $G$ is convex
with $G(1) = 1$ and $G'(1) = m$. If $m \le 1$ (and $\xi$ is not identically 1), $G(s) > s$ on $[0, 1)$, so the only root is 1.
If $m > 1$, $G(s) < s$ just below 1, while $G(0) \ge 0$, so there is a root in $[0, 1)$. $\square$

The iteration $q_{k+1} = G(q_k)$ is the cobweb diagram drawn in the explorer. Also useful:
$\mathbb E Z_k = m^k$, and when $m > 1$ and $\mathbb E\xi\log\xi < \infty$, $Z_k/m^k$ converges almost surely to a limit $W$ that is positive
exactly on survival (a [martingale](/math/probability/martingales/) argument). The **total progeny** of a subcritical
process has mean $1/(1 - m)$.

### 7.2 The exploration process

Explore the component $\mathcal C(v)$ of a vertex $v$ in $G(n, c/n)$ by a queue: start with $v$ active; repeatedly take an active
vertex, reveal its edges to the not-yet-seen vertices, mark the new neighbours active and the current one explored.
After $t$ steps, with $t$ vertices explored and $A_t$ active,

$$A_t = A_{t-1} - 1 + \eta_t, \qquad \eta_t \sim \mathrm{Binomial}\big(n - t - A_{t-1} + 1,\ c/n\big),$$

given the past, and $\lvert\mathcal C(v)\rvert$ is the first $t$ with $A_t = 0$. While $t + A_t \ll n$, the $\eta_t$ are close to i.i.d.
Poisson($c$), and $A_t$ is a random walk with drift $c - 1$. This coupling gives both regimes.

**Subcritical ($c < 1$).** The walk has negative drift. A Chernoff bound on $\sum_{s \le t}\eta_s \ge t$ gives
$P(\lvert\mathcal C(v)\rvert > t) \le e^{-\alpha t}$ with $\alpha = c - 1 - \log c > 0$ (the large-deviation rate of Poisson($c$) at level 1;
see [large deviations](/math/probability/large-deviations/)). A union bound over $n$ vertices shows that all components have
size at most $(1 + \varepsilon)\log n/\alpha$ w.h.p. The sharp answer is $\big(\log n - \frac52\log\log n\big)/\alpha + O_P(1)$. For $c = 0.5$ the
simulated largest components at $n = 10^3, 10^4, 10^5$ were 12.6, 15.2 and 26.8 against 10.7, 18.9 and 28.0: logarithmic,
with $O(1)$ fluctuations.

**Supercritical ($c > 1$).** Now the walk drifts upward and, with probability about $\zeta$, does not return to 0 for a long
time. Vertices whose exploration survives past $K\log n$ steps are, w.h.p., all in one component; the depletion term
$n - t$ in $\eta_t$ eventually brings the drift to zero when the explored fraction $x$ solves $1 - x = e^{-cx}$.

**Theorem (Erdős–Rényi, 1960).** For $c > 1$, w.h.p. $G(n, c/n)$ has a unique component with $(\zeta(c) + o(1))n$ vertices, and
every other component has $O(\log n)$ vertices. For $c < 1$ all components have $O(\log n)$ vertices. At $c = 1$ the largest
components have order $n^{2/3}$.

Uniqueness is the "sprinkling" argument: any two components of size $\delta n$ have about $\delta^2n^2$ potential edges between them,
and adding even $\varepsilon n$ extra random edges joins them w.h.p.

**The critical window.** Writing $c = 1 + \lambda n^{-1/3}$, the largest components have size $n^{2/3}$ times a random variable
depending on $\lambda$, and the "double jump" Erdős and Rényi saw, from $\log n$ through $n^{2/3}$ to $n$, happens across this
window. Aldous (1997) described the limit with Brownian motion with parabolic drift.

### 7.3 Moment methods and thresholds

**First moment method.** For a non-negative integer $X$, $P(X \ge 1) \le \mathbb E X$ (Markov). So if $\mathbb E X \to 0$, w.h.p. $X = 0$.

**Second moment method.** By Chebyshev (or Cauchy–Schwarz, $P(X > 0) \ge (\mathbb E X)^2/\mathbb E X^2$),

$$P(X = 0) \le \frac{\operatorname{Var}X}{(\mathbb E X)^2} .$$

So if $\operatorname{Var}X = o((\mathbb E X)^2)$, then w.h.p. $X > 0$. For counts $X = \sum_i\mathbf 1_{A_i}$,
$\operatorname{Var}X \le \mathbb E X + \sum_{i \ne j,\ \text{dependent}}P(A_i \cap A_j)$.

**Triangles.** $X$ = number of triangles, $\mathbb E X = \binom n3p^3 \asymp (np)^3$. If $np \to 0$, $X = 0$ w.h.p. If $np \to \infty$, two triangles
sharing an edge contribute $O(n^4p^5)$ to the variance and $(\mathbb E X)^2 \asymp n^6p^6$, so $\operatorname{Var}X/(\mathbb E X)^2 = O(1/(np)^3 + 1/(n^2p)) \to 0$.
The threshold is $1/n$. At $p = c/n$ the method of moments (or the Stein–Chen method) gives $X \to$ Poisson($c^3/6$).

The same computation for an arbitrary fixed graph $H$ gives a threshold $n^{-1/m(H)}$, where $m(H)$ is the maximum
edge-to-vertex ratio over subgraphs of $H$ (Bollobás 1981). For the clique on $k$ vertices, $p^* = n^{-2/(k-1)}$.

**Connectivity** (Example 3). The first moment shows no isolated vertices when $x \to \infty$; the second moment (or
Poisson approximation) shows some when $x \to -\infty$; and a first-moment count of small components of sizes 2 to
$n/2$ shows they are absent at $p = (\log n + x)/n$.

**Sharp thresholds.** The giant component and connectivity have *sharp* thresholds: the window where the probability
moves from $\varepsilon$ to $1 - \varepsilon$ is $o(p^*)$. Friedgut's theorem (1999) characterises which monotone properties have sharp
thresholds: roughly, those not determined by the appearance of a small subgraph. Triangles have a coarse threshold.

### 7.4 Percolation

**Trees.** On the rooted tree where every vertex has $d$ children, the open cluster of the root is a Galton–Watson process
with Binomial($d$, $p$) offspring, of mean $dp$. So $p_c = 1/d$, and the probability that the root's cluster is infinite is the
survival probability, positive exactly when $p > 1/d$.

**The square lattice.** For bond percolation on $\mathbb Z^2$:

- *$p_c \ge \frac13$ by counting paths.* An infinite open cluster at the origin needs open self-avoiding paths of every length
  $\ell$. There are at most $4 \cdot 3^{\ell - 1}$ such paths, each open with probability $p^\ell$, so the expected number is at most
  $\frac43(3p)^\ell \to 0$ for $p < \frac13$ (the first moment method).
- *$p_c \le \frac23$ by Peierls' argument.* A finite open cluster at the origin is surrounded by a closed circuit in the dual
  lattice. Counting dual circuits of length $\ell$ around the origin (at most $4\ell\,3^{\ell-1}$) and summing $4\ell\,3^{\ell-1}(1 - p)^\ell$
  over $\ell$ shows, after a small modification near the origin, that this has probability less than 1 when $3(1 - p) < 1$.
- *$p_c = \frac12$.* The dual of the square lattice is a square lattice, and an edge is closed with probability $1 - p$. An
  open left–right crossing of a box exists exactly when there is no closed top–bottom crossing of the dual box. At
  $p = \frac12$ the two have the same law, which is the heart of Harris's proof that $\theta(\frac12) = 0$ (no infinite cluster at
  $\frac12$, giving $p_c \ge \frac12$) and Kesten's that $p_c \le \frac12$.

Site percolation on $\mathbb Z^2$ has $p_c \approx 0.5927$, known only numerically. In three dimensions no $p_c$ is known exactly.
At $p_c$ in two dimensions, cluster boundaries converge to conformally invariant random curves (SLE$_6$), and crossing
probabilities of a domain depend only on its conformal shape (Cardy's formula, proved by Smirnov for the triangular
lattice).

### 7.5 Where these models are used

- **Epidemics.** In an SIR epidemic where each infected person independently infects each contact with probability $T$,
  the set of people ever infected is a cluster of a percolation process on the contact network. A large outbreak is
  possible exactly when the branching process of infections is supercritical, $R_0 = T \times$ (mean excess degree) $> 1$.
- **Network robustness.** Randomly deleting nodes of a network is site percolation; the network falls apart when the
  surviving giant component disappears. Networks with heavy-tailed degrees (configuration models with infinite
  degree variance) have $p_c \to 0$: they are robust to random failure but fragile under targeted removal of hubs.
- **Statistical physics.** The Fortuin–Kasteleyn random-cluster model interpolates between percolation and the Ising and
  Potts models, so the Ising phase transition is a percolation transition of FK clusters; see
  <Ref to="physics/thermal/ising-model">the Ising model</Ref>.
- **Machine learning.** Random graph models are the null models for community detection (the stochastic block model has
  a sharp detectability threshold), and graph neural networks are often analysed on sparse random graphs because they
  are locally tree-like.

## 8. Pitfalls

- **Confusing the two thresholds.** The giant component appears at average degree 1; connectivity needs average degree
  $\log n$. A graph with a giant component can still have many isolated vertices.
- **Mean versus typical.** The expected number of a subgraph can tend to infinity while the subgraph is still usually absent,
  if its copies cluster together (for instance a triangle with a pendant $K_4$). Use the second moment method, or the
  densest subgraph, before concluding.
- **Finite-size effects near criticality.** At $n = 4000$ and $c = 1$ the largest component was 5.6% of the graph, not 0; the
  approach to the limit is like $n^{-1/3}$. Percolation crossings at $L = 16$ are far from a step function.
- **Independence assumptions in real networks.** Real networks have clustering, degree heterogeneity and communities, so
  Erdős–Rényi predictions (such as the threshold at mean degree 1) can be badly wrong; the configuration model replaces
  the threshold by $\mathbb E[D(D - 1)]/\mathbb E D > 1$.

## 9. Simulation

[`sims/random_graphs.py`](../sims/random_graphs.py) checks the numbers in this chapter: the giant component fraction against
$\zeta(c)$, the subcritical largest components, the connectivity threshold, triangle counts against Poisson($c^3/6$), Poisson
degrees and typical distances, Galton–Watson extinction probabilities, and crossing probabilities for bond percolation on
$16 \times 16$ and $64 \times 64$ grids.

## 12. Connections

- ← Extinction probabilities come from fixed points of the offspring generating function:
  <Ref to="math/probability/generating-functions-and-characteristic-functions">generating functions</Ref>.
- ← Components, degrees, cycles and paths: <Ref to="math/discrete/graph-theory">graph theory</Ref>.
- → Phase transitions in magnets: <Ref to="physics/thermal/ising-model">the Ising model</Ref>.
- ↔ Subcritical component sizes are a Poisson large deviation: [large deviations](/math/probability/large-deviations/).
- ↔ $Z_k/m^k$ is a martingale: [martingales](/math/probability/martingales/).
- ↔ The linear birth–death process in continuous time is a Galton–Watson process in disguise:
  [continuous-time Markov chains](/math/probability/continuous-time-markov-chains/).
- → The first and second moment methods are the basis of the probabilistic method in combinatorics.

## Further reading

Van der Hofstad, *Random Graphs and Complex Networks*, vol. 1, ch. 3–5, proves the phase transition carefully from branching
processes. Alon and Spencer, *The Probabilistic Method*, ch. 4 and 10–11, covers the moment methods and thresholds. Grimmett,
*Percolation*, is the standard monograph; Bollobás and Riordan, *Percolation* (2006), is a shorter route to $p_c = \frac12$.
Erdős and Rényi's 1960 paper is still worth reading for its sense of discovery.

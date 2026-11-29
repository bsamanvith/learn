# Approximation algorithms

The tour proved ratios by comparing with lower bounds. This text sets up the definitions, proves the
2-approximations for vertex cover (by matching, by LP rounding and by pricing), greedy set cover's $H_n$ bound, the
2- and $\tfrac32$-approximations for metric TSP, and the knapsack FPTAS, and then explains why some of these ratios
cannot be improved unless P = NP.

Notation: an optimisation problem has instances $I$, feasible solutions with costs (or values), and an optimum
$\mathrm{OPT}(I)$; $\mathrm{ALG}(I)$ is the cost of the algorithm's solution. $H_k = 1 + \tfrac12 + \dots + \tfrac1k$, and $H_k \le 1 + \ln k$.

## 1. Hook: the delivery van

A courier has 120 stops today. Checking every order of visiting them means $119!/2 \approx 10^{196}$ tours, and the
travelling salesman problem is NP-hard, so no known algorithm is guaranteed to do fundamentally better in the worst
case. Yet routing software plans such days in seconds. Part of the reason is engineering, but part is theory:
for distances that obey the triangle inequality there are algorithms guaranteed to be within 50% of optimal, and in
practice within a few percent. Knowing *which* guarantees are possible, and which are provably impossible, is the
subject of this chapter.

## 2. Intuition: compare with something you can compute

You can't measure how far you are from an optimum you can't find. So approximation proofs find a stand-in: a
quantity that is cheap to compute and provably no larger than the optimum (for minimisation). Every tour, minus an
edge, is a spanning tree, so the cheapest spanning tree is a lower bound for every tour. Any vertex cover needs a
distinct vertex for each edge of a matching, so a matching is a lower bound for covers. Relaxing "choose or don't
choose" to "choose a fraction" gives a linear program whose optimum is a lower bound for the integer problem. Then the
algorithm builds a solution out of the lower bound itself and pays at most a constant factor more.

Where the picture misleads: a ratio is a worst-case guarantee, not a prediction. Christofides' algorithm is
guaranteed within 50% and on random instances is typically within a few percent; the greedy degree heuristic for
vertex cover often finds the optimum, yet has no constant guarantee at all.

## 3. Definitions

**$\rho$-approximation.** For a minimisation problem, a polynomial-time algorithm with $\mathrm{ALG}(I) \le \rho\,\mathrm{OPT}(I)$ for every
instance $I$; for maximisation, $\mathrm{ALG}(I) \ge \mathrm{OPT}(I)/\rho$ (some authors write $\rho < 1$ for maximisation, as in "a
$\tfrac78$-approximation"). $\rho$ may depend on the input size, as in $H_n$.

**PTAS.** A family of algorithms giving a $(1 + \varepsilon)$-approximation for every fixed $\varepsilon > 0$, in time polynomial in $n$ for
each fixed $\varepsilon$ (perhaps $n^{1/\varepsilon}$). **FPTAS:** time polynomial in both $n$ and $1/\varepsilon$.

**Vertex cover.** $C \subseteq V$ such that every edge has an endpoint in $C$; weighted version minimises $\sum_{v \in C} w_v$.

**Set cover.** A universe $U$ of $n$ elements and sets $S_1, \dots, S_k \subseteq U$ with costs $c_i$; choose sets covering $U$ of minimum total
cost.

**Metric TSP.** Complete graph with distances satisfying $d(u, w) \le d(u, v) + d(v, w)$; find a shortest tour visiting every vertex once.

**LP relaxation.** Replace integer constraints $x \in \{0, 1\}$ by $0 \le x \le 1$. The **integrality gap** of a relaxation is
$\sup_I \mathrm{OPT}(I)/\mathrm{LP}(I)$ for minimisation.

## 4. Worked examples

### (a) Vertex cover on a path

The path $1\text{–}2\text{–}3\text{–}4\text{–}5\text{–}6$ processed edge by edge: $12$ is uncovered, take 1 and 2; $23$ is now covered; $34$ take 3 and 4;
$45$ covered; $56$ take 5 and 6. Cover of size 6. The matching $\{12, 34, 56\}$ shows $\mathrm{OPT} \ge 3$, and $\{2, 4, 5\}$ is a cover of size 3,
so the ratio is exactly 2. On $K_{6,6}$ the same happens: the algorithm takes all 12 vertices, one side suffices.

### (b) Greedy set cover and its charges

$U = \{1, \dots, 6\}$, $S_1 = \{1, 2, 3, 4\}$, $S_2 = \{1, 3, 5\}$, $S_3 = \{2, 4, 6\}$, unit costs. Greedy takes $S_1$ (4 new elements), then $S_2$
and $S_3$ (1 new each): 3 sets, while $S_2, S_3$ is optimal. Charge each element $1/(\text{number of new elements})$ when covered:
elements 1–4 get $\tfrac14$ each, 5 and 6 get 1 each, total 3, the greedy cost. The elements of $S_2$ carry
$\tfrac14 + \tfrac14 + 1 = 1.5 \le H_3 \approx 1.83$, and likewise $S_3$: the proof of Theorem 3 in miniature.

### (c) Doubling a tree

A square of side 2 with corners $A, B, C, D$ and its centre $O$. The MST is the star from $O$, weight $4\sqrt2 \approx 5.66$. Walking around
the doubled star visits $O, A, O, B, O, C, O, D, O$, length $8\sqrt2 \approx 11.31$; shortcutting repeated visits of $O$ gives the tour
$O, A, B, C, D, O$ of length $\sqrt2 + 2 + 2 + 2 + \sqrt2 \approx 8.83$, which here is optimal, comfortably below the guarantee $2 \cdot 5.66$.

### (d) Knapsack with rounded values

Items (weight, value): $(1, 60)$, $(2, 100)$, $(3, 120)$, capacity 5, $\varepsilon = 0.5$. Then $K = \varepsilon v_{\max}/n = 0.5 \cdot 120/3 = 20$,
and the rounded values $\lfloor v/K\rfloor$ are $3, 5, 6$. The DP over rounded values finds the best set of weight at most 5: $\{2, 3\}$
with rounded value 11, true value 220, which is also the true optimum. The guarantee was only $(1 - \varepsilon)\,\mathrm{OPT} = 110$.

## 5. Faded example

Prove that in Christofides' algorithm the minimum-weight perfect matching $M$ on the set $O$ of odd-degree vertices of the MST
satisfies $w(M) \le \mathrm{OPT}/2$.

1. $|O|$ is even because $\underline{\quad}$.
2. Take an optimal tour and shortcut it to visit only the vertices of $O$, in the same order. Its length is at most OPT because $\underline{\quad}$.
3. The shortcut tour is a cycle on $|O|$ vertices, an even number, so its edges split into two $\underline{\quad}$ on $O$, alternately.
4. One of the two has weight at most half the cycle, so $w(M) \le \underline{\quad} \le \mathrm{OPT}/2$.

<details><summary>Answers</summary>

1. the sum of all degrees is twice the number of edges, so the number of odd-degree vertices is even (handshake lemma). 2. of the triangle inequality: replacing a stretch of the tour by a direct edge never lengthens it. 3. perfect matchings. 4. the lighter of the two matchings, whose weight is at most half the shortcut tour, at most $\mathrm{OPT}/2$; and $M$ is a minimum one.

</details>

## 6. Quick checks

1. Is "take the vertex of highest degree, delete its edges, repeat" a 2-approximation for vertex cover?
2. For vertex cover, the complement of a cover is an independent set. Does a 2-approximation for vertex cover give one for maximum independent set?
3. Why must each item fit in the knapsack on its own for the FPTAS bound $\mathrm{OPT} \ge v_{\max}$?
4. What does the nearest-neighbour heuristic guarantee for metric TSP?

<details><summary>Answers</summary>

1. No. It is the greedy set cover algorithm in disguise, so it is within $H_\Delta$, and there are bipartite graphs where it takes about $\ln \Delta$ times the optimum; the sim's trap gives ratios 1.33, 1.92, 2.50, 3.12 for growing sizes.
2. No. Ratios don't survive taking complements: if the smallest cover has $n/2$ vertices, a cover of size $n$ is within a factor 2, yet its complement, the independent set, is empty while the best has $n/2$ vertices. Maximum independent set is in fact NP-hard to approximate within $n^{1-\varepsilon}$.
3. Items that don't fit can be discarded first; then the single most valuable item is a feasible solution, so $\mathrm{OPT} \ge v_{\max}$.
4. Only $O(\log n)$ times optimal (Rosenkrantz, Stearns and Lewis 1977), and no constant bound holds in general, although it does well on random points (10% above optimal on the sim's instances).

</details>

## 7. Theory

### Vertex cover by matching

**Theorem 1.** Taking both endpoints of a maximal matching is a 2-approximation for vertex cover, and the ratio is tight.

*Proof.* Let $M$ be the matching built (each picked edge is disjoint from earlier ones). It is maximal: an edge with both ends
uncovered would have been picked. So $C = V(M)$ covers every edge. Any cover contains an endpoint of each edge of $M$, and these are
distinct since $M$ is a matching: $\mathrm{OPT} \ge |M| = |C|/2$. The complete bipartite graph $K_{k,k}$ (or a perfect matching alone) gives
$|C| = 2k$ against $\mathrm{OPT} = k$. $\square$

### Greedy set cover

Greedy: while elements remain uncovered, choose the set minimising $c_i / |S_i \cap R|$, where $R$ is the set of uncovered elements.

**Theorem 2.** Greedy set cover is an $H_d$-approximation, where $d = \max_i |S_i| \le n$.

*Proof.* When greedy picks $S_i$, covering $k = |S_i \cap R|$ new elements, charge each of them $c_i/k$; the total charge equals greedy's
cost. Fix any set $S^*$ with cost $c^*$ and list its elements in the order greedy covers them, $e_1, \dots, e_s$ (ties broken arbitrarily).
When $e_j$ is covered, at least $s - j + 1$ elements of $S^*$ are still uncovered, so $S^*$ itself was available at ratio at most
$c^*/(s - j + 1)$, and greedy's choice was at least as good: the charge on $e_j$ is at most $c^*/(s - j + 1)$. Summing,
$S^*$'s elements carry at most $c^*(1 + \tfrac12 + \dots + \tfrac1s) = c^* H_s \le c^* H_d$. Every element lies in some set of an optimal
solution, so the total charge is at most $\sum_{S^* \in \mathrm{OPT}} c^* H_d = H_d \cdot \mathrm{OPT}$. $\square$

The analysis is tight up to a constant: with two rows of $2^{k+1} - 2$ elements and $k$ column blocks of widths $2, 4, \dots, 2^k$ spanning both
rows, greedy prefers each block (it covers 2 more than a row) and takes $k$ sets against $\mathrm{OPT} = 2$, a ratio of about $\tfrac12\log_2 n$
(the sim checks $k = 3, 5, 8$). Vertex cover is set cover with the edges as elements and each vertex covering its incident edges, so
the highest-degree heuristic is within $H_\Delta$ and no better in general.

### Metric TSP

**Theorem 3.** In metric TSP, a preorder walk of a minimum spanning tree is a 2-approximation.

*Proof.* Deleting an edge from an optimal tour gives a spanning path, so $w(\mathrm{MST}) \le \mathrm{OPT}$. A full walk around the tree traverses each
edge twice, length $2w(\mathrm{MST})$. The preorder tour visits the vertices in the order of their first appearance in the walk; each tour edge
replaces a stretch of the walk between consecutive first visits, and by the triangle inequality (applied repeatedly) is no longer than
that stretch. So the tour costs at most $2w(\mathrm{MST}) \le 2\,\mathrm{OPT}$. $\square$

**Theorem 4 (Christofides 1976, Serdyukov 1978).** Let $T$ be an MST, $O$ its odd-degree vertices and $M$ a minimum-weight perfect matching on
$O$. An Euler tour of the multigraph $T + M$, shortcut to a Hamiltonian cycle, costs at most $\tfrac32\,\mathrm{OPT}$.

*Proof.* Adding $M$ makes every degree even, and $T + M$ is connected, so it has an Euler tour (each edge once), of length
$w(T) + w(M) \le \mathrm{OPT} + \mathrm{OPT}/2$ by Theorem 3's lower bound and the faded example. Shortcutting does not increase it. Minimum-weight
perfect matching is solvable in polynomial time (Edmonds' blossom algorithm), so the whole algorithm is polynomial. $\square$

The ratio $\tfrac32$ is tight for the algorithm. Karlin, Klein and Oveis Gharan (2021) improved it to $\tfrac32 - 10^{-36}$ using random spanning
trees from a max-entropy distribution; metric TSP is NP-hard to approximate below $\tfrac{123}{122}$. In the Euclidean plane, Arora's PTAS
achieves $1 + \varepsilon$.

### LP relaxation and rounding

The weighted vertex cover integer program and its relaxation:

$$
\min \sum_v w_v x_v \quad \text{s.t.} \quad x_u + x_v \ge 1 \ \ \forall\, uv \in E, \qquad x_v \in \{0, 1\} \ \ (\text{relaxed: } 0 \le x_v \le 1).
$$

**Theorem 5.** Let $x^*$ be an optimal LP solution and $C = \{v : x^*_v \ge \tfrac12\}$. Then $C$ is a vertex cover with $w(C) \le 2\,\mathrm{LP} \le 2\,\mathrm{OPT}$.

*Proof.* For each edge, $x^*_u + x^*_v \ge 1$, so one of them is at least $\tfrac12$: $C$ is a cover. Since $2x^*_v \ge 1$ on $C$,

$$
w(C) = \sum_{v \in C} w_v \le \sum_{v \in C} w_v \cdot 2x^*_v \le 2\sum_v w_v x^*_v = 2\,\mathrm{LP},
$$

and $\mathrm{LP} \le \mathrm{OPT}$ because every integer solution is feasible for the LP. $\square$

**Integrality gap.** On $K_n$, $x \equiv \tfrac12$ is feasible with value $n/2$ while every cover has $n - 1$ vertices: gap $2 - 2/n$. So no proof
comparing with this LP can give a ratio below 2. (Nemhauser and Trotter showed the LP has an optimal solution with every $x_v \in \{0, \tfrac12, 1\}$.)

### The primal–dual (pricing) method

Each edge $e$ pays a price $p_e \ge 0$; prices are **fair** if every vertex is charged at most its weight: $\sum_{e \ni v} p_e \le w_v$.

**Lemma 6.** For fair prices and any vertex cover $C$: $\sum_e p_e \le w(C)$. In particular $\sum_e p_e \le \mathrm{OPT}$.

*Proof.* Each edge has an endpoint in $C$, so $\sum_e p_e \le \sum_{v \in C}\sum_{e \ni v} p_e \le \sum_{v \in C} w_v$. $\square$

(The fair prices are exactly the feasible solutions of the LP's dual, and the lemma is weak duality.)

**Theorem 7 (Bar-Yehuda and Even 1981).** Process the edges in any order; for an edge $uv$ with neither end *tight* (fully charged), raise $p_{uv}$
until $u$ or $v$ becomes tight. Output the tight vertices. This is a 2-approximation for weighted vertex cover in $O(m)$ time.

*Proof.* Every edge ends with a tight endpoint (else it would have been raised), so the tight vertices form a cover $C$. For $v \in C$,
$w_v = \sum_{e \ni v} p_e$; summing, $w(C) = \sum_{v \in C}\sum_{e \ni v} p_e \le 2\sum_e p_e$, since each edge is counted at most twice. By Lemma 6 this is at most
$2\,\mathrm{OPT}$. $\square$

The sim confirms $w(C) \le 2\sum_e p_e \le 2\,\mathrm{OPT}$ on 40 random weighted graphs (worst ratio 1.78). The same template, grow dual variables
until constraints become tight and take the tight primal elements, gives approximations for Steiner forest, facility location and more.

### A fully polynomial scheme for knapsack

Knapsack (items of weight $w_i$ and value $v_i$, capacity $W$) is NP-hard but has a pseudo-polynomial DP: $m[s]$ = the minimum weight
achieving value exactly $s$, for $s \le \sum v_i \le n v_{\max}$, in $O(n^2 v_{\max})$ time.

**Theorem 8.** Let $K = \varepsilon v_{\max}/n$ and $\bar v_i = \lfloor v_i/K\rfloor$. Solving the instance with values $\bar v_i$ exactly gives a set of value at least
$(1 - \varepsilon)\mathrm{OPT}$, in $O(n^3/\varepsilon)$ time.

*Proof.* The rounded values are at most $n/\varepsilon$, so the DP takes $O(n \cdot n \cdot n/\varepsilon)$. Let $S$ be optimal and $S'$ the returned set, which
is optimal for the rounded values. Since $K\bar v_i \le v_i < K(\bar v_i + 1)$:

$$
\sum_{i \in S'} v_i \ \ge\ K\sum_{i \in S'} \bar v_i \ \ge\ K\sum_{i \in S} \bar v_i \ \ge\ \sum_{i \in S}(v_i - K) \ \ge\ \mathrm{OPT} - nK = \mathrm{OPT} - \varepsilon v_{\max} \ \ge\ (1 - \varepsilon)\mathrm{OPT},
$$

using $\mathrm{OPT} \ge v_{\max}$ (every item fits alone, after discarding those that don't). $\square$

A problem that is **strongly** NP-hard (hard even with numbers bounded by a polynomial in $n$), such as bin packing or TSP, has no FPTAS
unless P = NP: with integer costs, $\varepsilon < 1/\mathrm{OPT}$ would force an exact answer in polynomial time.

### Hardness of approximation

**Theorem 9 (Sahni and Gonzalez 1976).** For any polynomial-time computable $\rho(n) \ge 1$, general TSP has no $\rho$-approximation unless P = NP.

*Proof.* Given a graph $G$ on $n$ vertices, set $d(u, v) = 1$ for edges of $G$ and $\rho(n)\,n + 1$ for non-edges. If $G$ has a Hamiltonian cycle,
$\mathrm{OPT} = n$, so a $\rho$-approximation returns a tour of cost at most $\rho n$, which can use no non-edge. If not, every tour uses a non-edge and
costs more than $\rho n$. So the algorithm decides Hamiltonian cycle. $\square$

This is a **gap-introducing reduction**: it maps yes-instances to $\mathrm{OPT} \le a$ and no-instances to $\mathrm{OPT} > \rho a$. For most problems the gap
comes from the **PCP theorem** (Arora, Lund, Motwani, Sudan, Szegedy 1998): every NP statement has a proof that a verifier can check by reading
$O(1)$ random bits of it, equivalently, there is $\varepsilon > 0$ such that distinguishing satisfiable 3SAT formulas from those where at most a
$1 - \varepsilon$ fraction of clauses can be satisfied is NP-hard. Gap-preserving reductions then carry the gap to other problems. Known thresholds:

| Problem | Achievable | Hard to beat (unless P = NP) |
|---|---|---|
| Max-3SAT | $\tfrac78$ (random assignment) | $\tfrac78 + \varepsilon$ (Håstad 2001) |
| Set cover | $\ln n + 1$ (greedy) | $(1 - \varepsilon)\ln n$ (Dinur and Steurer 2014) |
| Vertex cover | 2 | $\sqrt2 - \varepsilon$ (Khot, Minzer and Safra 2018); $2 - \varepsilon$ under the Unique Games Conjecture |
| Metric TSP | $\tfrac32 - 10^{-36}$ | $\tfrac{123}{122}$ |
| Max independent set | $O(n/\log^2 n)$ | $n^{1-\varepsilon}$ (Håstad; Zuckerman 2007) |
| Bin packing | asymptotic PTAS | $\tfrac32 - \varepsilon$ (from Partition) |

## 8. Pitfalls

- **Proving a ratio against the wrong bound.** "Our cost is twice the MST" is only a 2-approximation because MST $\le$ OPT; check the lower bound really is one.
- **Using metric algorithms without the triangle inequality.** Shortcutting needs it; road networks satisfy it with shortest-path distances, raw costs may not.
- **Rounding below one half.** Rounding vertex cover's LP at any threshold $t > \tfrac12$ may leave edges uncovered; at $t < \tfrac12$ the factor becomes $1/t > 2$.
- **Confusing ratio conventions for maximisation.** "$\tfrac78$-approximation" and "$\tfrac87$-approximation" can mean the same thing; state which.
- **Expecting an FPTAS for every number problem.** Strongly NP-hard problems have none unless P = NP.
- **Judging an algorithm only by its ratio.** Local search (2-opt, Lin–Kernighan) often beats guaranteed algorithms in practice; the ratio is insurance, not a forecast.

## 9. Simulation

[`sims/approximation.py`](/computing/algorithms/approximation-algorithms/sims/approximation/) compares, against exact optima found by brute force: the matching
cover (1.62 times optimal on average over 60 random 14-vertex graphs, worst exactly 2) and highest-degree greedy (1.04 on average, but 3.12 on a
trap built for it); pricing for weighted covers (always within $2\sum p_e$); greedy set cover on random systems (worst 1.25) and on the two-row trap
(ratio $k/2$); MST doubling, Christofides and nearest neighbour on 60 random 9-city instances (means 1.124, 1.044 and 1.104, worst 1.293, 1.146 and
1.294); and the knapsack FPTAS with $\varepsilon = 0.2$ (worst 0.9996 of optimal).

## 12. Connections

- **← <Ref to="computing/theory/np-completeness">NP-completeness</Ref>:** why exact algorithms are out of reach, and the reductions that become gap reductions here.
- **← <Ref to="math/optimisation/linear-programming">linear programming</Ref>:** relaxations, duality and the primal–dual method.
- **← <Ref to="computing/algorithms/minimum-spanning-trees">minimum spanning trees</Ref>:** the lower bound and skeleton for metric TSP.
- **← <a href="/computing/algorithms/network-flow/">network flow</a>:** maximal and minimum-weight matchings, used by the vertex cover and Christofides algorithms.
- **→ <a href="/computing/theory/interactive-proofs-and-pcp/">interactive proofs and PCP</a>:** the theorem behind most hardness-of-approximation results.
- **→ <a href="/computing/algorithms/randomised-algorithms/">randomised algorithms</a>:** randomised rounding and the $\tfrac78$ random assignment for Max-3SAT.

## Further reading

- Williamson and Shmoys, *The Design of Approximation Algorithms* (2011), free at designofapproxalgs.com.
- Vazirani, *Approximation Algorithms* (2001).
- Kleinberg and Tardos, *Algorithm Design*, ch. 11.
- Arora and Barak, *Computational Complexity*, ch. 11 and 22: the PCP theorem and hardness of approximation.

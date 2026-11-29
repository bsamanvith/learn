# Exercises APX: Approximation algorithms

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### APX.1 🟢 Covering a pentagon
Run the matching algorithm for vertex cover on the 5-cycle with edges taken in the order $12, 23, 34, 45, 51$. Compare with the optimum.

### APX.2 🟢 The set cover trap
Two rows of 14 elements; sets: each whole row, and blocks of columns of widths 2, 4 and 8 covering both rows. Run greedy, giving the number of new elements each choice covers, and compare with the optimum.

### APX.3 🟢 Fractional covers
Solve the vertex cover LP (unit weights) on the triangle and on $K_4$, and compare with the integer optimum. What does rounding at $\tfrac12$ return?

### APX.4 🟡 Load balancing
Jobs with times $t_1, \dots, t_n$ go to $m$ machines; minimise the largest load (the *makespan*). List scheduling puts each job on the currently least-loaded machine. Prove it is a $(2 - 1/m)$-approximation, and give an instance where that is tight.

### APX.5 🟡 Choosing centres
Pick $k$ centres among $n$ points of a metric space to minimise the largest distance from a point to its nearest centre. Show that farthest-first traversal (start anywhere, repeatedly add the point farthest from the chosen centres) is a 2-approximation.

### APX.6 🟡 Half of max-cut
Show that a uniformly random cut cuts half the edges in expectation, and that local search (move a vertex to the other side while that increases the cut) stops at a cut with at least $m/2$ edges. Why does that give ratio 2?

### APX.7 🟡 Pricing by hand
Triangle $abc$ with weights $w_a = 2$, $w_b = 3$, $w_c = 4$; process edges in the order $ab, bc, ca$ with the pricing method. Give the prices, the cover, and compare with the optimum and with twice the prices.

### APX.8 🟡 First fit
Bin packing: items of sizes in $(0, 1]$, bins of capacity 1, minimise the number of bins. First fit puts each item in the first bin with room. Show it uses at most $2\,\mathrm{OPT}$ bins (more precisely at most $\lceil 2\sum s_i\rceil$).

### APX.9 🔴 Randomised rounding
Solve the set cover LP ($\sum_{S \ni e} x_S \ge 1$ for each element, $0 \le x \le 1$), then in each of $\lceil c\ln n\rceil$ rounds include each set $S$ independently with probability $x_S$. Show the result is a cover with probability at least $1 - n^{1-c}$ and has expected cost $O(\log n)\,\mathrm{LP}$.

### APX.10 🔴 Steiner trees
Connect a set $R$ of terminals in a weighted graph as cheaply as possible, optionally using other vertices. Show that an MST of the complete graph on $R$ with shortest-path distances, expanded into paths, is a 2-approximation.

### APX.11 🟣 Bin packing's $\tfrac32$ barrier
Prove that no polynomial-time algorithm achieves ratio below $\tfrac32$ for bin packing unless P = NP, by reduction from Partition.

### APX.12 🟣 Half-integrality
Prove that every extreme point (vertex) of the vertex cover LP polytope has all coordinates in $\{0, \tfrac12, 1\}$.

### APX.13 🔁 Why round values?
(Callback to dynamic programming.) Write the two knapsack DPs, one indexed by capacity ($O(nW)$) and one by value ($O(n\sum v_i)$). Explain why the FPTAS rounds values and not weights.

### APX.14 💻 Guarantees against local search
For 200 random points in the unit square, compute tours by nearest neighbour, MST doubling and Christofides (use a greedy matching if you have no blossom implementation, and say so), then improve each with 2-opt. Compare lengths with the lower bound MST, and with the Beardwood–Halton–Hammersley estimate $0.7124\sqrt{nA}$.

---

## Solutions

<details><summary>APX.1</summary>

$12$: take 1, 2. $23$ is covered. $34$: take 3, 4. $45$ and $51$ are covered. Cover $\{1, 2, 3, 4\}$, size 4. An odd cycle $C_5$ needs 3 vertices ($\lceil 5/2\rceil$: each vertex covers 2 of the 5 edges), so the ratio is $4/3$, within 2. The matching $\{12, 34\}$ certifies only $\mathrm{OPT} \ge 2$.
</details>

<details><summary>APX.2</summary>

Rows have 14 elements; blocks have $2 \cdot 2 = 4$, $2 \cdot 4 = 8$ and $2 \cdot 8 = 16$. Greedy takes the width-8 block (16 new, beating a row's 14), then each row has 6 uncovered elements while the width-4 block covers 8: take it; then rows have 2 left each and the width-2 block covers 4: take it. Three sets against the optimum two rows. The sim confirms ratios $k/2$ for $k = 3, 5, 8$.
</details>

<details><summary>APX.3</summary>

Triangle: $x \equiv \tfrac12$ is feasible with value $\tfrac32$, and it is optimal (adding the three constraints gives $2\sum x_v \ge 3$). The integer optimum is 2, gap $\tfrac43$. $K_4$: $x \equiv \tfrac12$ gives 2 (optimal, since summing the 6 edge constraints gives $3\sum x_v \ge 6$), while covers need 3. Rounding at $\tfrac12$ takes every vertex: 3 for the triangle, 4 for $K_4$, both within twice the LP.
</details>

<details><summary>APX.4</summary>

Two lower bounds: $\mathrm{OPT} \ge \max_j t_j$ and $\mathrm{OPT} \ge \frac1m\sum_j t_j$. Let machine $i$ attain the makespan and $j$ be the last job placed on it. When $j$ was placed, machine $i$ was least loaded, so its load then was at most the average of the other jobs: $\frac1m(\sum t - t_j)$. So the makespan is at most $\frac1m\sum t + (1 - \frac1m)t_j \le \mathrm{OPT} + (1 - \frac1m)\mathrm{OPT}$. Tight: $m(m - 1)$ jobs of length 1 followed by one job of length $m$; list scheduling spreads the small jobs (load $m - 1$ each), then adds $m$: makespan $2m - 1$, while the optimum is $m$.
</details>

<details><summary>APX.5</summary>

Let $r$ be the radius achieved and $p$ the point farthest from the $k$ chosen centres, at distance $r$. Every chosen centre was, when chosen, at least as far from the earlier centres as $p$ is now (distances to the chosen set only shrink), so the $k$ centres and $p$ are $k + 1$ points pairwise at distance at least $r$. An optimal solution puts two of them in the same cluster, around a centre $c$ with radius $\mathrm{OPT}$; by the triangle inequality those two are within $2\,\mathrm{OPT}$, so $r \le 2\,\mathrm{OPT}$. (Ratio $2 - \varepsilon$ is NP-hard.)
</details>

<details><summary>APX.6</summary>

Each edge is cut when its ends land on different sides, probability $\tfrac12$: expected $m/2$. At a local optimum, each vertex has at least half of its edges cut (else moving it helps); summing over vertices, at least half of all edge endpoints are on cut edges, so at least $m/2$ edges are cut. Since $\mathrm{OPT} \le m$, both give ratio 2. Each move raises the cut by at least 1, so local search stops after at most $m$ moves. (Goemans–Williamson's semidefinite rounding gets 0.878.)
</details>

<details><summary>APX.7</summary>

$ab$: raise $p_{ab}$ to $\min(2, 3) = 2$; $a$ is tight, $b$ has paid 2 of 3. $bc$: raise to $\min(3 - 2, 4) = 1$; $b$ is tight, $c$ has paid 1. $ca$: $a$ is tight, skip. Cover $\{a, b\}$, cost 5; prices sum to 3. A triangle needs two vertices: $\{a, b\} = 5$, $\{a, c\} = 6$, $\{b, c\} = 7$, so here the pricing cover is optimal, and $3 \le 5 \le 2 \cdot 3$ as Lemma 6 and Theorem 7 require.
</details>

<details><summary>APX.8</summary>

At the end, no two bins are both at most half full: the later one's items would have fit in the earlier one, and first fit would have put them there. So all bins but at most one are more than half full, giving $(b - 1)/2 < \sum s_i$, i.e. $b \le \lceil 2\sum s_i\rceil$. Since $\mathrm{OPT} \ge \sum s_i$, $b \le 2\,\mathrm{OPT}$. (A finer analysis gives $1.7\,\mathrm{OPT}$, tight.)
</details>

<details><summary>APX.9</summary>

In one round, element $e$ is uncovered with probability $\prod_{S \ni e}(1 - x_S) \le e^{-\sum_{S \ni e} x_S} \le e^{-1}$. After $c\ln n$ independent rounds, $\Pr[e \text{ uncovered}] \le n^{-c}$; a union bound over the $n$ elements gives failure at most $n^{1-c}$. Each round has expected cost $\sum_S c_S x_S = \mathrm{LP}$, so the total is at most $\lceil c\ln n\rceil\,\mathrm{LP} \le \lceil c\ln n\rceil\,\mathrm{OPT}$. Repeat on failure to get a Las Vegas algorithm.
</details>

<details><summary>APX.10</summary>

Double the edges of an optimal Steiner tree and take an Euler tour, cost $2\,\mathrm{OPT}$. It visits all terminals; shortcutting to visit only terminals, using shortest-path distances (which satisfy the triangle inequality), gives a cycle through $R$ of cost at most $2\,\mathrm{OPT}$, and removing one edge gives a spanning tree of the terminals' metric closure. So the MST of the closure costs at most $2\,\mathrm{OPT}$. Replacing each of its edges by a shortest path gives a connected subgraph containing $R$ of no greater cost (shared edges only help); any spanning tree of it is a Steiner tree.
</details>

<details><summary>APX.11</summary>

Partition: given positive integers $a_1, \dots, a_n$ with sum $2B$, can they be split into two halves of sum $B$ each? This is NP-complete. Make items of sizes $a_i/B$. If the partition exists, 2 bins suffice; otherwise at least 3 are needed (total size 2, so 2 bins would have to be exactly full, which is a partition). An algorithm with ratio $\rho < \tfrac32$ would return fewer than 3 bins exactly when $\mathrm{OPT} = 2$, deciding Partition. (Asymptotically, bin packing does admit $\mathrm{OPT} + O(\log^2\mathrm{OPT})$ bins.)
</details>

<details><summary>APX.12</summary>

Let $x$ be feasible with some coordinates outside $\{0, \tfrac12, 1\}$. Let $V^+ = \{v : \tfrac12 < x_v < 1\}$ and $V^- = \{v : 0 < x_v < \tfrac12\}$, not both empty. For small $\varepsilon > 0$ set $y = x + \varepsilon(\mathbf 1_{V^+} - \mathbf 1_{V^-})$ and $z = x - \varepsilon(\mathbf 1_{V^+} - \mathbf 1_{V^-})$. Both stay in $[0, 1]$. Edge constraints: a tight edge ($x_u + x_v = 1$) with $x_u \notin \{0, \tfrac12, 1\}$ has $x_v = 1 - x_u$, so one end is in $V^+$ and the other in $V^-$, and the changes cancel; edges with slack stay feasible for small $\varepsilon$; tight edges with both ends in $\{0, \tfrac12, 1\}$ don't change. So $y, z$ are feasible, distinct, and $x = (y + z)/2$: $x$ is not an extreme point.
</details>

<details><summary>APX.13</summary>

By capacity: $\mathrm{best}[i][c] = \max(\mathrm{best}[i-1][c], \mathrm{best}[i-1][c - w_i] + v_i)$. By value: $\mathrm{minw}[i][s] = \min(\mathrm{minw}[i-1][s], \mathrm{minw}[i-1][s - v_i] + w_i)$, answer the largest $s$ with $\mathrm{minw}[n][s] \le W$. Rounding values only perturbs the objective, by at most $K$ per item, which the proof absorbs into $\varepsilon\,\mathrm{OPT}$; every set it returns is still feasible. Rounding weights down could return an overweight set (infeasible), and rounding them up could rule out the optimum entirely. Constraints can't be approximated as gracefully as objectives.
</details>

<details><summary>APX.14</summary>

What to expect, roughly: MST doubling and nearest neighbour land 15–30% above optimal, Christofides around 10%, and after 2-opt all three are within a few percent of each other and of optimal, typically 1.2–1.3 times the MST. The BHH estimate for $n = 200$ in the unit square is about 10.1; boundary effects make real tours a little longer for small $n$.
</details>

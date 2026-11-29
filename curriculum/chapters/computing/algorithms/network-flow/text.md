# Network flow and bipartite matching

The tour pushed flow along augmenting paths until a minimum cut appeared. This text defines flows and
residual graphs precisely, proves the max-flow min-cut theorem and the integrality theorem, proves that
Edmonds–Karp's shortest augmenting paths need only $O(VE)$ augmentations, and then derives bipartite
matching, König's and Hall's theorems, project selection and image segmentation as reductions to flow.

Notation: a directed graph $G = (V, E)$ with $n = |V|$, $m = |E|$, a source $s$, a sink $t \ne s$, and
capacities $c : V \times V \to \mathbb{R}_{\ge 0}$ with $c(u, v) = 0$ when $(u, v) \notin E$. For simplicity we assume
no pair of antiparallel edges (split one with a new vertex if needed) and that every vertex lies on some
$s$–$t$ path.

## 1. Hook: a railway in a filing cabinet

In 1955 T. E. Harris and F. S. Ross at the RAND Corporation wrote a classified report on the rail network
linking the Soviet Union to Eastern Europe: 44 regions, 105 links, each with a capacity in tons per day. They
wanted two numbers: how much the network could carry, and the cheapest set of links whose destruction
would cut it. Ford and Fulkerson, also at RAND, proved in 1956 that the two questions have the same answer.
The report was declassified in 1999. The same theorem now schedules airline crews, matches residents to
hospitals, segments medical images and certifies that a network survives $k$ link failures.

## 2. Intuition: bottlenecks and certificates

Flow is like water: it is conserved at every junction and limited by every pipe. Any line you draw
separating the source from the sink is crossed by every drop, so the total capacity of pipes crossing that
line, pointing the right way, bounds the flow. The best bound is the narrowest such line, the minimum cut.

The remarkable fact is that the bound is always achieved. If the flow is less than every cut, there is
always some way to push more: possibly by rerouting flow already sent, which is what the backward edges of
the residual graph allow. When no rerouting helps, the set of places you can still reach from the source is
exactly a minimum cut. So the algorithm returns two objects that certify each other: a flow that shows the
cut can't be smaller, and a cut that shows the flow can't be larger.

Where the picture misleads: "push along any path with spare capacity" sounds like it should find the
maximum by itself. It doesn't. Take the trap network of the tour with every capacity 1: edges $sa$, $sb$, $ab$,
$at$, $bt$. Pushing first along $s \to a \to b \to t$ leaves no path of forward edges with spare capacity, yet the
maximum is 2. Only the backward edge $b \to a$ lets the next path $s \to b \to a \to t$ reroute the first unit.

## 3. Definitions

**Flow.** A function $f : V \times V \to \mathbb{R}$ with
- *capacity constraint:* $0 \le f(u, v) \le c(u, v)$ for all $u, v$;
- *conservation:* $\sum_{u} f(u, v) = \sum_{w} f(v, w)$ for all $v \in V \setminus \{s, t\}$.

Its **value** is $|f| = \sum_v f(s, v) - \sum_v f(v, s)$.

**Residual capacity.** For a flow $f$, $c_f(u, v) = c(u, v) - f(u, v)$ if $(u, v) \in E$, $c_f(u, v) = f(v, u)$ if
$(v, u) \in E$, and 0 otherwise. The **residual graph** $G_f$ has the pairs with $c_f(u, v) > 0$; it has at most
$2m$ edges.

**Augmenting path.** A simple $s$–$t$ path $p$ in $G_f$. Its **bottleneck** is $c_f(p) = \min_{(u, v) \in p} c_f(u, v)$.
**Augmenting** $f$ by $p$ adds $c_f(p)$ to $f(u, v)$ for each forward edge of $p$ and subtracts it from $f(v, u)$ for
each backward edge.

**Cut.** An $s$–$t$ cut is a partition $(S, T)$ of $V$ with $s \in S$, $t \in T$. Its **capacity** is
$c(S, T) = \sum_{u \in S, v \in T} c(u, v)$ (edges from $T$ to $S$ do not count). The **net flow** across it is

$$
f(S, T) = \sum_{u \in S, v \in T} f(u, v) - \sum_{u \in S, v \in T} f(v, u).
$$

**Ford–Fulkerson method.** Start with $f = 0$; while $G_f$ has an augmenting path, augment along one.
**Edmonds–Karp** is the special case that always chooses a path with fewest edges, found by BFS.

## 4. Worked examples

### (a) Edmonds–Karp on the classic network

Vertices $s, v_1, v_2, v_3, v_4, t$ and capacities $s v_1$ 16, $s v_2$ 13, $v_2 v_1$ 4, $v_1 v_3$ 12, $v_3 v_2$ 9,
$v_2 v_4$ 14, $v_4 v_3$ 7, $v_3 t$ 20, $v_4 t$ 4 (the CLRS example, also in the tour). BFS finds:

1. $s \to v_1 \to v_3 \to t$, residual capacities 16, 12, 20: push 12. Now $v_1 v_3$ is full.
2. $s \to v_2 \to v_4 \to t$, capacities 13, 14, 4: push 4. Now $v_4 t$ is full.
3. $s \to v_2 \to v_4 \to v_3 \to t$, capacities 9, 10, 7, 8: push 7. Now $v_4 v_3$ is full.

Value $12 + 4 + 7 = 23$, with final flows $s v_1$ 12/16, $s v_2$ 11/13, $v_1 v_3$ 12/12, $v_2 v_4$ 11/14, $v_4 v_3$ 7/7,
$v_3 t$ 19/20, $v_4 t$ 4/4, and 0 on $v_2 v_1$ and $v_3 v_2$. In $G_f$ the vertex $s$ still reaches $v_1$ (4 spare), $v_2$
(2 spare) and $v_4$ (3 spare), but nothing else: $v_1 v_3$, $v_4 v_3$ and $v_4 t$ are full. So
$S = \{s, v_1, v_2, v_4\}$, and the cut edges $v_1 v_3$, $v_4 v_3$, $v_4 t$ have capacity $12 + 7 + 4 = 23$. The edge
$v_3 v_2$ points from $T$ into $S$ and carries 0, as the theorem requires. The sim checks all 16 $s$–$t$ cuts: none is
smaller than 23.

### (b) Why reverse edges: the trap

Vertices $s, a, b, t$; edges $sa$, $sb$, $at$, $bt$ of capacity 100 and a middle edge $ab$ of capacity 1. Suppose the
first path chosen is $s \to a \to b \to t$, bottleneck 1. The residual graph now has a backward edge $b \to a$ of
capacity 1, so $s \to b \to a \to t$ is an augmenting path: it pushes 1 and *cancels* the flow on $ab$. Alternating
these two paths pushes 1 per augmentation: 200 augmentations for a flow of 200, and $2C$ for capacities $C$,
exponential in the number of bits of the input. BFS instead picks the two-edge paths $s \to a \to t$ and
$s \to b \to t$ and finishes in 2.

### (c) Matching students to courses

Five students and five courses; Ana can take maths or physics, Ben only maths, Cai physics, chemistry or
biology, Dee maths or physics, Eli biology or history. Build $s \to$ student (capacity 1), student $\to$ course
(capacity 1 for each allowed pair), course $\to t$ (capacity 1). Max flow 4: Ana–maths, Cai–chemistry,
Dee–physics, Eli–biology, with Ben unassigned. No assignment can do better: Ana, Ben and Dee only want maths
and physics, three students for two courses (Hall's condition fails, §7). The minimum cut gives the vertex
cover $\{$Cai, Eli, maths, physics$\}$ of size 4: every allowed pair touches one of them (König's theorem, §7).

## 5. Faded example

Prove that for any flow $f$ and any $s$–$t$ cut $(S, T)$, the net flow across the cut equals $|f|$.

1. For each $v \in S$, let $\mathrm{out}(v) = \sum_w f(v, w)$ and $\mathrm{in}(v) = \sum_u f(u, v)$. Then $\mathrm{out}(v) - \mathrm{in}(v)$ is $|f|$ for $v = s$ and $\underline{\quad}$ for $v \in S \setminus \{s\}$.
2. So $\sum_{v \in S} (\mathrm{out}(v) - \mathrm{in}(v)) = |f|$.
3. Split each sum by where the other end lies. A term $f(u, v)$ with both $u, v \in S$ appears $\underline{\quad}$ times, with signs $\underline{\quad}$.
4. What remains is the flow on edges from $S$ to $T$ minus the flow on edges from $T$ to $S$, which is $f(S, T)$. Hence $|f| = f(S, T) \le c(S, T)$, since $\underline{\quad}$.

<details><summary>Answers</summary>

1. 0, by conservation ($t \notin S$). 3. twice, once as $+f(u, v)$ in $\mathrm{out}(u)$ and once as $-f(u, v)$ in $\mathrm{in}(v)$, so it cancels. 4. each $f(u, v) \le c(u, v)$ and each subtracted $f(v, u) \ge 0$.

</details>

## 6. Quick checks

1. Doubling every capacity: what happens to the maximum flow and to the minimum cuts?
2. Can a network have several minimum cuts? Several maximum flows?
3. Adding 1 to the capacity of every edge: does the minimum cut stay the same?
4. If an edge is in some minimum cut, does increasing its capacity always increase the maximum flow?

<details><summary>Answers</summary>

1. The maximum flow doubles, and the minimum cuts are the same sets: every cut's capacity doubles.
2. Both, yes. With paths $s \to a \to t$ and $s \to b \to t$, all capacities 1, the four sets $\{s\}$, $\{s, a\}$, $\{s, b\}$, $\{s, a, b\}$ are all minimum cuts of capacity 2. With edges $s \to a$, $s \to b$, $a \to c$, $b \to c$, $c \to t$ of capacity 1, the one unit can go through $a$ or $b$, or half through each.
3. Not necessarily: a cut gains as many units as it has edges. If one cut is a single edge of capacity 10 and another is three edges of capacity 3 (total 9), the second is smaller before (9 against 10) and the first after (11 against 12).
4. No, only if it is in *every* minimum cut. Otherwise another minimum cut still blocks the increase.

</details>

## 7. Theory

### Flows and cuts

**Lemma 1.** For every flow $f$ and every $s$–$t$ cut $(S, T)$: $|f| = f(S, T) \le c(S, T)$.

*Proof.* The faded example. $\square$

So every flow value is at most every cut capacity: weak duality. Next, augmenting preserves flows.

**Lemma 2.** If $p$ is an augmenting path in $G_f$, augmenting along it gives a flow $f'$ with
$|f'| = |f| + c_f(p) > |f|$.

*Proof.* On a forward edge we add at most $c_f(u, v) = c(u, v) - f(u, v)$, so $f'(u, v) \le c(u, v)$; on a backward
edge we subtract at most $c_f(u, v) = f(v, u)$, so $f'(v, u) \ge 0$. Let $b = c_f(p)$ and let $v$ be an inner vertex
of $p$, entered by one path edge and left by the next. If both are forward, the inflow and outflow of $v$ both rise by
$b$; if both are backward, both fall by $b$. If the path enters forward along $(u, v)$ and leaves backward along
$(v, w)$, which cancels flow on the real edge $(w, v)$, then the inflow from $u$ rises by $b$ and the inflow from $w$
falls by $b$, so the inflow is unchanged and the outflow untouched; the remaining case is symmetric on the
outflow side. So conservation holds. The first edge of $p$ leaves $s$, and a simple path never returns to $s$, so
the net flow out of $s$ grows by $b$. $\square$

**Theorem 3 (max-flow min-cut; Ford–Fulkerson 1956).** For a flow $f$ the following are equivalent:
1. $f$ is a maximum flow;
2. $G_f$ has no augmenting path;
3. $|f| = c(S, T)$ for some $s$–$t$ cut $(S, T)$.

Hence the maximum flow value equals the minimum cut capacity.

*Proof.* (1 ⇒ 2) by Lemma 2. (3 ⇒ 1) by Lemma 1: no flow exceeds $c(S, T) = |f|$. (2 ⇒ 3): let $S$ be the set of
vertices reachable from $s$ in $G_f$ and $T = V \setminus S$; $t \in T$ by (2). For $u \in S$, $v \in T$:
$c_f(u, v) = 0$, else $v$ would be reachable. If $(u, v) \in E$ this means $f(u, v) = c(u, v)$; if $(v, u) \in E$ it means
$f(v, u) = 0$. By Lemma 1, $|f| = f(S, T)$, and $f(S, T) = \sum_{u \in S, v \in T} c(u, v) - 0$, which is $c(S, T)$. $\square$

The proof is also an algorithm for the cut: one BFS in the final residual graph.

### Termination and integrality

**Theorem 4.** If all capacities are integers, Ford–Fulkerson terminates after at most $|f^*|$ augmentations,
in $O(m|f^*|)$ time, and returns an integral maximum flow. In particular, every network with integer
capacities has an integral maximum flow (the **integrality theorem**).

*Proof.* By induction all flows and residual capacities stay integers, so each bottleneck is at least 1 and each
augmentation raises the value by at least 1, up to $|f^*|$. Each iteration is one graph search, $O(m)$. When it
stops, Theorem 3 says the flow is maximum, and it is integral by construction. $\square$

The bound $O(m|f^*|)$ is pseudo-polynomial: the trap of §4(b) needs $2C$ augmentations. With irrational
capacities, bad path choices can even fail to terminate and converge to a value below the maximum (Ford and
Fulkerson gave such an example; Zwick found the smallest, with 6 vertices). The choice of path matters.

### Edmonds–Karp

Write $\delta_f(v)$ for the BFS distance (number of edges) from $s$ to $v$ in $G_f$.

**Lemma 5 (distances never decrease).** If Edmonds–Karp augments $f$ to $f'$, then $\delta_{f'}(v) \ge \delta_f(v)$ for
every $v$.

*Proof.* Suppose not, and among the vertices whose distance decreased choose $v$ with the smallest $\delta_{f'}(v)$.
Let $u$ be the vertex before $v$ on a shortest path in $G_{f'}$, so $\delta_{f'}(v) = \delta_{f'}(u) + 1$, and
$\delta_{f'}(u) \ge \delta_f(u)$ by the choice of $v$. If $(u, v)$ was in $G_f$, then
$\delta_f(v) \le \delta_f(u) + 1 \le \delta_{f'}(u) + 1 = \delta_{f'}(v)$, a contradiction. So $(u, v)$ was not in $G_f$ but is in
$G_{f'}$: the augmentation must have pushed flow from $v$ to $u$, so $(v, u)$ lay on the shortest augmenting path
and $\delta_f(u) = \delta_f(v) + 1$. Then $\delta_f(v) = \delta_f(u) - 1 \le \delta_{f'}(u) - 1 = \delta_{f'}(v) - 2$, again a
contradiction. $\square$

**Theorem 6 (Edmonds–Karp 1972).** Edmonds–Karp performs at most $nm$ augmentations, so it runs in
$O(nm^2)$ time, for any real capacities.

*Proof.* Call a residual edge $(u, v)$ *critical* on an augmenting path if its residual capacity equals the
bottleneck; it disappears from the residual graph after the augmentation, and every augmentation has at least
one critical edge. When $(u, v)$ is critical, $\delta_f(v) = \delta_f(u) + 1$. For it to be critical again it must first
reappear, which needs flow pushed along $(v, u)$ at some later flow $f'$, when
$\delta_{f'}(u) = \delta_{f'}(v) + 1 \ge \delta_f(v) + 1 = \delta_f(u) + 2$ by Lemma 5. So between consecutive critical moments
$\delta(u)$ rises by at least 2. It starts at least 0 and, while $u$ is reachable, stays at most $n - 2$; so $(u, v)$ is
critical at most $n/2$ times. There are at most $2m$ possible residual edges, giving at most $nm$ augmentations,
each costing $O(m)$ for the BFS and update. $\square$

Faster methods exist: Dinic's blocking flows ($O(n^2 m)$, and $O(m\sqrt{n})$ on unit-capacity bipartite graphs,
which is Hopcroft–Karp), push–relabel ($O(n^3)$ and better), Orlin's $O(nm)$ (2013), and since 2022 an
$m^{1 + o(1)}$ algorithm based on interior-point methods and dynamic graph data structures.

### Bipartite matching

A **matching** in an undirected graph is a set of edges no two of which share an endpoint. For a bipartite
graph with sides $L$ and $R$, build the network $N$: $s \to \ell$ for each $\ell \in L$, $r \to t$ for each $r \in R$, and
$\ell \to r$ for each edge $\ell r$, all of capacity 1.

**Theorem 7.** The size of a maximum matching equals the value of a maximum flow in $N$, and an integral
maximum flow gives one: take the middle edges carrying flow 1. Ford–Fulkerson finds it in $O(nm)$ time.

*Proof.* A matching $M$ gives a flow of value $|M|$: one unit along $s \to \ell \to r \to t$ for each $\ell r \in M$; capacities
hold because no vertex is used twice. Conversely, take an integral maximum flow (Theorem 4). Each $\ell$ receives at
most 1 unit, so by conservation sends flow along at most one middle edge; likewise each $r$. So the middle edges
with flow 1 form a matching, and its size is the flow across the cut $(\{s\} \cup L, R \cup \{t\})$, which is $|f|$ by
Lemma 1. The value is at most $|L| \le n$, so Theorem 4 gives $O(nm)$. $\square$

Augmenting paths in $N$ are exactly the classical **alternating paths**: they start at an unmatched left vertex,
alternate between non-matching and matching edges (the backward edges), and end at an unmatched right
vertex. Augmenting swaps which edges are in the matching and grows it by one.

**Theorem 8 (König 1931).** In a bipartite graph, the maximum size of a matching equals the minimum size of a
vertex cover (a set of vertices touching every edge).

*Proof.* Any cover has at least one endpoint of each matching edge, all distinct, so cover $\ge$ matching. For the
other direction give the middle edges capacity $\infty$ instead of 1 (this changes no integral flow's matching, since
each $\ell$ still receives at most 1). Let $(S, T)$ be a minimum cut, which is finite because $(\{s\}, V \setminus \{s\})$ costs
$|L|$. Then no middle edge goes from $L \cap S$ to $R \cap T$. Let $C = (L \cap T) \cup (R \cap S)$. Every edge $\ell r$ has
$\ell \in T$ or $r \in S$ (the case $\ell \in S$, $r \in T$ is excluded), so $C$ is a cover. The cut's capacity counts exactly
$s \to \ell$ for $\ell \in L \cap T$ and $r \to t$ for $r \in R \cap S$, so $c(S, T) = |C|$. By Theorems 3 and 7,
$|C| = $ max flow $=$ max matching. $\square$

**Theorem 9 (Hall 1935).** A bipartite graph has a matching saturating $L$ if and only if
$|N(A)| \ge |A|$ for every $A \subseteq L$, where $N(A)$ is the set of neighbours of $A$.

*Proof.* Necessity: the matched partners of $A$ are $|A|$ distinct vertices of $N(A)$. Sufficiency: suppose every
matching has size less than $|L|$. By König there is a cover $C$ with $|C| < |L|$. Let $A = L \setminus C$. Every edge from
$A$ has its other end in $C$, so $N(A) \subseteq R \cap C$, and
$|N(A)| \le |C| - |L \cap C| < |L| - |L \cap C| = |A|$. $\square$

In example (c), $A = \{$Ana, Ben, Dee$\}$ has $N(A) = \{$maths, physics$\}$: the certificate that 5 is impossible.

### More reductions

**Menger's theorem (edge version).** The maximum number of edge-disjoint $s$–$t$ paths equals the minimum number
of edges whose removal disconnects $t$ from $s$. Give every edge capacity 1: an integral flow of value $k$
decomposes into $k$ edge-disjoint paths (follow flow from $s$, deleting edges as used, after cancelling any cycles),
and a cut is a set of disconnecting edges. The vertex version splits each vertex $v$ into $v_{\text{in}} \to v_{\text{out}}$ of
capacity 1.

**Project selection.** Projects $1, \dots, k$ have profits $p_i \in \mathbb{R}$ (negative for costs), and some require others
("$i$ needs $j$"). Choose a set closed under requirements with maximum total profit. Build: $s \to i$ with capacity
$p_i$ if $p_i > 0$; $i \to t$ with capacity $-p_i$ if $p_i < 0$; $i \to j$ with capacity $\infty$ when $i$ needs $j$. For a cut
$(S, T)$ of finite capacity, $A = S \setminus \{s\}$ is closed (an infinite edge cannot leave $S$), and

$$
c(S, T) = \sum_{i \notin A,\ p_i > 0} p_i + \sum_{i \in A,\ p_i < 0} (-p_i) = P - \text{profit}(A),
$$

where $P$ is the sum of positive
profits. So maximum profit $= P - $ minimum cut.

**Binary labelling (image segmentation).** Choose labels $x_i \in \{0, 1\}$ for pixels to minimise

$$
E(x) = \sum_i D_i(x_i) + \sum_{\{i, j\} \in \mathcal{N}} \lambda_{ij}\,[x_i \ne x_j], \qquad \lambda_{ij} \ge 0,
$$

data costs plus a penalty for neighbours that disagree. Build: $s \to i$ with capacity $D_i(0)$, $i \to t$ with capacity
$D_i(1)$ (after adding a constant to make both nonnegative), and $i \to j$, $j \to i$ with capacity $\lambda_{ij}$. Label
$x_i = 1$ iff $i \in S$. The cut pays $D_i(0)$ exactly when $i \in T$, $D_i(1)$ exactly when $i \in S$, and $\lambda_{ij}$ exactly
when $i$ and $j$ are separated, so $c(S, T) = E(x)$, and a minimum cut minimises $E$ exactly over all $2^n$
labellings (Greig, Porteous and Seheult 1989). More generally, a pairwise energy over binary variables is
minimised by a cut exactly when each pairwise term $\theta$ is **submodular**:
$\theta(0, 1) + \theta(1, 0) \ge \theta(0, 0) + \theta(1, 1)$ (Kolmogorov and Zabih 2004). Non-submodular energies are
NP-hard in general.

### Flow as a linear program

Maximum flow is the linear program "maximise $|f|$ subject to capacity and conservation". Its dual has a variable
$d_{uv} \ge 0$ per edge and a potential $z_v$ per vertex; an integral optimal dual solution is exactly the indicator
of a minimum cut. Theorem 3 is LP strong duality for this program, and Theorem 4 reflects the total
unimodularity of the network's incidence matrix. Minimum-cost flow, circulations with demands and transportation
problems extend the same picture.

## 8. Pitfalls

- **Forgetting reverse residual edges.** Without them the greedy path method can stop below the maximum.
- **Arbitrary path choice with large capacities.** Plain DFS-based Ford–Fulkerson is pseudo-polynomial; use BFS (Edmonds–Karp), capacity scaling, Dinic or push–relabel.
- **Reading the cut from the wrong side.** The minimum cut is what $s$ *reaches* in the final residual graph, not what has flow on it.
- **Undirected edges.** An undirected edge of capacity $c$ becomes two directed edges of capacity $c$, each with its own residual reverse.
- **Fractional flows in reductions.** Matching and disjoint-path arguments need an integral maximum flow: Theorem 4 guarantees one from augmenting-path algorithms, but a general LP solver may return a fractional optimum when it is not unique.
- **Non-submodular costs.** A segmentation energy that rewards neighbours for disagreeing cannot be encoded with nonnegative capacities.

## 9. Simulation

[`sims/network_flow.py`](/computing/algorithms/network-flow/sims/network_flow/) runs Edmonds–Karp on the classic
network (23 in 3 augmentations, and the min cut checked against all 16 cuts); shows the trap needing 2
augmentations with BFS against 200 with the worst path rule (2000 for capacity 1000); checks max flow = min cut on
40 random networks, where Edmonds–Karp used at most $0.012\,VE$ augmentations, far below the bound; matches the
five students and reads off König's cover; and segments a noisy 28-sample signal by a minimum cut, which matches
the exact minimum energy 5.992 found by dynamic programming and makes 1 error against 3 for thresholding.

## 12. Connections

- **← <Ref to="computing/algorithms/graph-search">graph search</Ref>:** each augmentation is a BFS, and the minimum cut is a reachability set.
- **← <Ref to="math/discrete/matchings-and-flows">matchings and flows</Ref>:** the combinatorial theorems (Hall, König, Menger) that the algorithms prove constructively.
- **→ <a href="/math/optimisation/linear-programming/">linear programming</a>:** max-flow min-cut is LP duality, and integrality comes from total unimodularity.
- **→ <a href="/computing/algorithms/approximation-algorithms/">approximation algorithms</a>:** matchings give the 2-approximation for vertex cover, and Christofides' algorithm uses a minimum-weight perfect matching.
- **→ <a href="/computing/algorithms/randomised-algorithms/">randomised algorithms</a>:** Karger's contraction finds *global* minimum cuts without any flow.

## Further reading

- Kleinberg and Tardos, *Algorithm Design*, ch. 7: the best source for applications and reductions.
- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms* (4th ed.), ch. 24: Edmonds–Karp's proof in full.
- Erickson, *Algorithms*, ch. 10–11 (free online).
- Schrijver, "On the history of the transportation and maximum flow problems" (2002).
- Chen, Kyng, Liu, Peng, Probst Gutenberg and Sachdeva, "Maximum flow and minimum-cost flow in almost-linear time" (2022).

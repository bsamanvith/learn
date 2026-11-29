# Minimum spanning trees

The tour connected towns as cheaply as possible and watched two greedy algorithms agree. This text
proves the cut and cycle properties, derives Kruskal's, Prim's and Borůvka's algorithms from them
with their running times, shows when the tree is unique, and proves the two applications: clustering
with maximum spacing and the 2-approximation for the metric travelling salesman problem.

Notation: a connected undirected graph $G = (V, E)$, $n = |V|$, $m = |E|$, weights $w : E \to \mathbb{R}$.
A **cut** is a partition $(S, V \setminus S)$ with both sides nonempty; an edge **crosses** it if it has
one end on each side.

## 1. Hook: electricity for Moravia

In 1926 the Czech mathematician Otakar Borůvka was asked by a friend at the West Moravian power company
for the cheapest way to connect the towns of southern Moravia to the grid. His answer was the first
minimum spanning tree algorithm. The problem keeps coming back: laying fibre, designing circuits,
building a hierarchy of clusters from data, approximating routes, and as a subroutine in algorithms for
harder problems. It is also the cleanest example of a greedy algorithm whose correctness rests on one
exchange lemma.

## 2. Intuition: every boundary must be crossed cheaply

Draw any line splitting the towns into two groups. The final network must have at least one cable crossing
that line, or the two groups would be cut off from each other. If you could choose freely, you would
cross it with the cheapest cable available. The cut property says you can: for every boundary, the
cheapest cable across it is part of some optimal network. Greedy algorithms then differ only in which
boundary they look at next.

The dual picture: in any loop of possible cables, the most expensive one is never needed, since the others
already connect its ends. Kruskal's algorithm can be read either way: it takes the cheapest edge across
the boundary between two components, and it rejects exactly the edges that are the most expensive on a
cycle of cheaper ones.

Where the picture misleads: "cheapest across every cut" suggests the MST also gives cheapest *paths*. It
doesn't: the tree minimises the total, not distances between particular towns (tour, quick check 4).

## 3. Definitions

**Spanning tree.** A set $T \subseteq E$ that is acyclic and connects all of $V$; equivalently, acyclic with
$n - 1$ edges, or connected with $n - 1$ edges. Its weight is $w(T) = \sum_{e \in T} w(e)$.

**Minimum spanning tree (MST).** A spanning tree of minimum weight. (For a disconnected graph, a minimum
spanning forest: an MST of each component.)

**Light edge.** An edge of minimum weight among those crossing a given cut.

**Respecting a cut.** A cut respects an edge set $A$ if no edge of $A$ crosses it.

**Fundamental cycle.** For a spanning tree $T$ and $e \notin T$, the unique cycle in $T + e$. **Fundamental
cut.** For $e \in T$, the cut given by the two components of $T - e$.

## 4. Worked examples

### (a) Kruskal on the CLRS graph

Vertices $a$–$i$, edges $ab$ 4, $ah$ 8, $bh$ 11, $bc$ 8, $hi$ 7, $hg$ 1, $ic$ 2, $ig$ 6, $cd$ 7, $cf$ 4, $gf$ 2, $df$ 14,
$de$ 9, $ef$ 10. In order of weight: $hg$ 1 take; $gf$ 2 take; $ic$ 2 take; $ab$ 4 take; $cf$ 4 take (joins $\{c, i\}$
with $\{f, g, h\}$); $ig$ 6 skip ($i$ and $g$ are now connected); $cd$ 7 take; $hi$ 7 skip; $ah$ 8 take (joins
$\{a, b\}$ to the rest); $bc$ 8 skip; $de$ 9 take. Eight edges, so done: weight
$1 + 2 + 2 + 4 + 4 + 7 + 8 + 9 = 37$. Each skipped edge is the heaviest on the cycle it would close.

### (b) Prim on the same graph from $a$

The tree grows: $ab$ 4; then the lightest edge leaving $\{a, b\}$ is $ah$ or $bc$, both 8 (take $ah$); then $hg$ 1,
$gf$ 2, $fc$ 4, $ci$ 2, $cd$ 7, $de$ 9. Weight 37 again. The sim's tie-break chose $ah$; choosing $bc$ instead gives a
different tree of the same weight, because with equal weights the MST need not be unique.

### (c) The exchange in the cut property

Take the cut $\{a, b\} \mid$ rest. Its crossing edges are $ah$ 8, $bh$ 11, $bc$ 8; the light edges are $ah$ and $bc$.
Suppose a spanning tree used $bh$ to cross. Adding $ah$ creates the cycle $a, h, b, a$ (through $hb$ and
$ba$), which crosses the cut at $ah$ and at $bh$; removing $bh$ leaves a spanning tree lighter by 3.

### (d) Clustering

Points from three well-separated groups: run Kruskal and stop with three components (equivalently, drop the two
heaviest MST edges). In the sim's 90 points from three Gaussian blobs, the two heaviest MST edges have lengths
0.416 and 0.285 and the next is 0.144; cutting the two recovers the three blobs exactly, with spacing 0.285.

## 5. Faded example

Prove the cut property: let $A$ be contained in some MST $T$, let a cut respect $A$, and let $e = uv$ be a
light edge crossing it. Then $A \cup \{e\}$ is contained in some MST.

1. If $e \in T$ we are done. Otherwise $T + e$ contains a cycle through $e$, and since $u$ and $v$ are on $\underline{\quad}$ sides of the cut, the cycle crosses the cut at another edge $f$.
2. $f \notin A$, because $\underline{\quad}$.
3. $T' = T + e - f$ is a spanning tree because $\underline{\quad}$.
4. $w(T') = w(T) + w(e) - w(f) \le w(T)$ because $\underline{\quad}$; so $T'$ is an MST, and it contains $A \cup \{e\}$.

<details><summary>Answers</summary>

1. opposite (a cycle that goes from one side to the other must come back). 2. the cut respects $A$: no edge of $A$ crosses it. 3. removing an edge from the unique cycle of $T + e$ leaves it connected and acyclic, with $n - 1$ edges. 4. $e$ is light: $w(e) \le w(f)$ since $f$ also crosses the cut.

</details>

## 6. Quick checks

1. Can an MST contain the heaviest edge of the graph?
2. If all weights are distinct, is the lightest edge always in the MST? The second lightest? The third?
3. Can Prim's algorithm handle negative weights? Can Kruskal's?
4. How would you find a *maximum* spanning tree?

<details><summary>Answers</summary>

1. Yes, if it is a bridge (its removal disconnects the graph): every spanning tree contains it.
2. The lightest and second lightest, yes: neither can be the heaviest edge on a cycle (any cycle has at least three edges, and with distinct weights some other edge on it is heavier). The third can be skipped if it closes a triangle with the first two.
3. Both: the cut property doesn't care about signs, unlike Dijkstra's proof. Adding a constant to all weights shows it too.
4. Negate the weights (or sort in decreasing order) and run either algorithm: the cut property works the same with "heaviest".

</details>

## 7. Theory

### Cut and cycle properties

**Theorem 1 (cut property).** For any cut, a light edge crossing it is in some MST; if it is the *unique*
lightest crossing edge, it is in every MST.

*Proof.* The faded example with $A = \emptyset$. If $e$ is the unique lightest, then $w(e) < w(f)$ and
$T' = T + e - f$ would be strictly lighter than an MST $T$ avoiding $e$, which is impossible. $\square$

**Theorem 2 (cycle property).** For any cycle $C$, if $e$ is the unique heaviest edge on $C$, no MST
contains $e$.

*Proof.* If an MST $T$ contained $e$, removing it splits $T$ into two components, a cut. The path $C - e$ joins
the ends of $e$, so it crosses that cut at some edge $f \ne e$, with $w(f) < w(e)$. Then $T - e + f$ is a lighter
spanning tree. $\square$

**Theorem 3.** If all edge weights are distinct, the MST is unique.

*Proof.* Let $T_1 \ne T_2$ be MSTs, and let $e$ be the lightest edge in exactly one of them, say $e \in T_1$.
$T_2 + e$ has a cycle, which contains an edge $f \notin T_1$ (else $T_1$ has a cycle). $f$ is in exactly one tree, so
$w(f) > w(e)$ (distinct, and $e$ was the lightest such). Then $T_2 + e - f$ is lighter than $T_2$, a
contradiction. $\square$

In fact the *multiset* of edge weights of an MST is the same for every MST, even with ties: all MSTs agree
on how many edges of each weight they use.

### The generic algorithm

Start with $A = \emptyset$. While $A$ is not a spanning tree, choose a cut that respects $A$ and add a light
edge crossing it. By the faded example, $A$ stays inside some MST at every step, so after $n - 1$ additions it
*is* one. Every MST algorithm is an instance; they differ in which cut they pick and how fast they find its
light edge.

### Kruskal's algorithm

Sort edges by weight; for each edge $uv$, if `find(u) != find(v)`, add it and `union(u, v)`.

**Theorem 4.** Kruskal's algorithm returns an MST in $O(m\log m)$ time.

*Proof.* When it adds $uv$, take the cut $(S, V \setminus S)$ with $S$ the component of $u$ in the current
forest. The cut respects $A$, and every lighter edge crossing it was examined earlier and rejected only
because its ends were already connected, which is impossible for an edge leaving a component. So $uv$ is
light for this cut, and the generic algorithm applies. Time: sorting $O(m\log m)$, plus $m$ union–find
operations in $O(m\,\alpha(n))$. $\square$

Kruskal is also exactly the greedy algorithm on the graphic matroid (forests), so Rado–Edmonds proves it
optimal from the other side.

### Prim's algorithm

Keep a tree $T$ grown from $r$, and for each outside vertex $v$ a key $k(v)$ = the weight of the lightest edge
from $T$ to $v$. Repeatedly extract the outside vertex of smallest key, add it with that edge, and lower the
keys of its outside neighbours.

**Theorem 5.** Prim's algorithm returns an MST, in $O(m\log n)$ with a binary heap, $O(m + n\log n)$ with a
Fibonacci heap, and $O(n^2)$ with an unsorted array.

*Proof.* Each added edge is a light edge of the cut $(T, V \setminus T)$, which respects $T$. The heap does
$n$ extractions and at most $m$ decrease-keys. With an array, each extraction scans $n$ keys. $\square$

Prim's algorithm is Dijkstra's with the key $w(u, v)$ in place of $d[u] + w(u, v)$; the code is identical
otherwise. For $m = \Theta(n^2)$ the array version is optimal, linear in the input.

### Borůvka's algorithm

In each round, every component picks its lightest outgoing edge, and all of them are added at once. Each
added edge is light for the cut around its component (with a consistent tie-break, no cycle forms). Every
component merges with at least one other, so the number of components at least halves: at most $\log_2 n$
rounds of $O(m)$ each, $O(m\log n)$. The sim needed at most 4 rounds for graphs of up to 60 vertices. Its
rounds are naturally parallel, and it is the starting point of the fastest known algorithms: randomised
linear expected time (Karger, Klein and Tarjan, 1995) and Chazelle's deterministic $O(m\,\alpha(m, n))$.

### Clustering with maximum spacing

Divide points into $k$ nonempty clusters to maximise the **spacing**, the smallest distance between points in
different clusters.

**Theorem 6.** Deleting the $k - 1$ heaviest edges of an MST gives a clustering of maximum spacing, and the
spacing is the weight $d^*$ of the lightest deleted edge.

*Proof.* The spacing of the MST clustering $\mathcal{C}$ is $d^*$: it is Kruskal stopped at $k$ components, so every
edge between different components is at least as long as the next edge Kruskal would add, which is $d^*$, the lightest deleted edge; and every kept edge is at most $d^*$. Take any
other $k$-clustering $\mathcal{C}'$. Some pair $p, q$ lies in one cluster of $\mathcal{C}$ but in different clusters
of $\mathcal{C}'$. The MST path from $p$ to $q$ uses only kept edges, each of length $\le d^*$, and it must step from
one cluster of $\mathcal{C}'$ to another somewhere: there $\mathcal{C}'$ has two points at distance $\le d^*$ in
different clusters. So its spacing is at most $d^*$. $\square$

### The metric travelling salesman problem

**Theorem 7.** If the distances satisfy the triangle inequality, visiting the vertices in a preorder of an MST
gives a tour of length at most twice the optimum.

*Proof.* Deleting one edge of an optimal tour leaves a spanning path, so $w(\text{MST}) \le \text{OPT}$. A walk
around the tree that traverses each tree edge twice visits every vertex and costs $2w(\text{MST})$. The preorder
tour visits the vertices in the same order but skips repeats, and by the triangle inequality each shortcut
is no longer than the part of the walk it replaces. So the tour costs at most $2w(\text{MST}) \le 2\,\text{OPT}$. $\square$

Christofides (1976) adds a minimum-weight perfect matching on the tree's odd-degree vertices and gets
$3/2$; that stood as the best guarantee until a 2020 improvement by a tiny constant. On the sim's random
9-point instances the simple tour averages 1.17 times the optimum (worst 1.37).

## 8. Pitfalls

- **Treating the MST as a shortest-path tree.** The MST minimises the total weight; the path between two vertices in it can be much longer than their shortest path.
- **Prim on a disconnected graph** silently returns a tree of one component. Kruskal returns a spanning forest, which is usually what you want.
- **Assuming uniqueness with ties.** With equal weights, different algorithms or tie-breaks return different trees of equal weight. Tests should compare weights, not edge sets.
- **Union–find without the heuristics.** Kruskal's analysis assumes near-constant `find`; a naive union–find can make the loop quadratic.
- **Using the 2-approximation without the triangle inequality.** Without it, shortcuts can be arbitrarily long, and no constant-factor approximation exists unless P = NP.

## 9. Simulation

[`sims/mst.py`](/computing/algorithms/minimum-spanning-trees/sims/mst/) runs Kruskal and Prim on the CLRS graph
(both weight 37, in the orders of §4(a) and §4(b)); compares Kruskal, Prim and Borůvka on 200 random graphs with
distinct weights (same weight and same tree every time; Borůvka needs at most 4 rounds); checks the cut property
on 500 random cuts; clusters 90 points from three blobs by cutting two MST edges; and measures the MST tour
against brute-force optimal tours on 60 random 9-point instances.

## 12. Connections

- **← <Ref to="computing/algorithms/greedy-algorithms">greedy algorithms</Ref>:** the cut property is an exchange argument, and forests are the graphic matroid.
- **← <Ref to="computing/algorithms/graph-search">graph search</Ref>:** Prim is Dijkstra with a different key, on the same priority queue.
- **← <a href="/computing/data-structures/union-find/">union–find</a>:** makes Kruskal's cycle test nearly constant time.
- **→ <a href="/ml/classical/clustering-and-em/">clustering</a>:** single-linkage hierarchical clustering is Kruskal's forest at every threshold.
- **→ <a href="/computing/algorithms/approximation-algorithms/">approximation algorithms</a>:** the MST lower bound drives the 2- and 3/2-approximations for metric TSP.

## Further reading

- Kleinberg and Tardos, *Algorithm Design*, §4.5–4.7: cut and cycle properties, and clustering with maximum spacing.
- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms* (4th ed.), ch. 21: the generic MST algorithm, Kruskal and Prim.
- Sedgewick and Wayne, *Algorithms* (4th ed.), §4.3: implementations and measurements.
- Graham and Hell, "On the history of the minimum spanning tree problem" (1985).

# Exercises GS: Graph search and shortest paths

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### GS.1 🟢 BFS from the other end
Run BFS from $t$ on the graph of §4(a) (edges $s\text{–}a$, $s\text{–}b$, $a\text{–}c$, $b\text{–}c$, $b\text{–}d$, $c\text{–}e$, $d\text{–}e$, $e\text{–}t$), neighbours in alphabetical order. Give every distance and the BFS tree.

### GS.2 🟢 Classify the edges
Directed graph on $1..6$ with edges $1\to2$, $1\to4$, $2\to3$, $3\to1$, $4\to3$, $5\to4$, $5\to6$. Run DFS, starting vertices and neighbours in increasing order. Give each vertex's discovery and finishing time and classify every edge as tree, back, forward or cross. Is the graph acyclic?

### GS.3 🟢 How many study plans?
How many topological orders does the study-plan DAG of §4(d) have?

### GS.4 🟢 Dijkstra by hand
Undirected graph: A–B 7, A–C 9, A–F 14, B–C 10, B–D 15, C–D 11, C–F 2, D–E 6, E–F 9. Run Dijkstra from A, listing vertices in the order settled with their distances, and give the shortest path to E.

### GS.5 🟡 Shortest paths in a DAG
Show that in a DAG, relaxing the out-edges of each vertex in topological order computes all distances from $s$ in $O(V + E)$, even with negative weights. How do you get the *longest* path in a DAG, and why is longest path hard in general graphs?

### GS.6 🟡 Two colours
Show that a graph is bipartite iff it has no odd cycle, and use BFS to test bipartiteness in $O(V + E)$, returning an odd cycle when it fails.

### GS.7 🟡 Counting shortest paths
Modify BFS to compute, for every $v$, the number of distinct shortest paths from $s$ to $v$. How many shortest paths go from one corner of an $a \times b$ grid graph to the opposite corner?

### GS.8 🟡 Weights 0 and 1
Edges have weight 0 or 1. Show that BFS with a deque (push weight-0 neighbours to the front, weight-1 to the back) computes distances in $O(V + E)$.

### GS.9 🟡 A heuristic that isn't consistent
Edges $s\to a$ (1), $s\to b$ (3), $a\to b$ (1), $b\to t$ (3), with $h(a) = 4$ and $h(s) = h(b) = h(t) = 0$. Check that $h$ is admissible but not consistent, and run A* without reopening settled vertices. What goes wrong, and how does reopening fix it?

### GS.10 🔴 Strongly connected components
Kosaraju's algorithm: run DFS on $G$ recording finishing times, then DFS on the reversed graph $G^R$, starting each tree at the unvisited vertex of largest finishing time. Prove each tree of the second pass is one strongly connected component.

### GS.11 🔴 Combining heuristics
Show that the maximum of two admissible heuristics is admissible and the maximum of two consistent heuristics is consistent. Why prefer the maximum to the sum?

### GS.12 🟣 Bellman–Ford
Prove that $n - 1$ rounds of relaxing every edge give $d[v] = \delta(s, v)$ when there is no negative cycle reachable from $s$, and that a further round changes some $d[v]$ iff there is one.

### GS.13 🔁 Dijkstra and sorting
(Callback to sorting.) Show that any comparison-based algorithm that outputs the vertices in order of distance from $s$ needs $\Omega(n\log n)$ comparisons in the worst case. Then, using $d$-ary heaps, show Dijkstra runs in $O(m\log_{m/n} n)$ when $m \ge 2n$.

### GS.14 💻 Alpha–beta and move ordering
Implement minimax and alpha–beta on random uniform trees with $b = 4$, $d = 8$. Count leaves evaluated with random ordering, perfect ordering, and the worst ordering. Compare with $b^d$ and $b^{\lceil d/2\rceil} + b^{\lfloor d/2\rfloor} - 1$.

---

## Solutions

<details><summary>GS.1</summary>

From $t$: $d[t] = 0$; $e$ = 1; $c, d$ = 2 (both from $e$); $a, b$ = 3 ($a$ from $c$, $b$ from $c$, since $c$ is popped before $d$); $s$ = 4 (from $a$). Tree edges: $t\text{–}e$, $e\text{–}c$, $e\text{–}d$, $c\text{–}a$, $c\text{–}b$, $a\text{–}s$. Distances are symmetric in an undirected graph, so $d[s] = 4$ agrees with §4(a).
</details>

<details><summary>GS.2</summary>

Times $(d, f)$: 1: (1, 8), 2: (2, 5), 3: (3, 4), 4: (6, 7), 5: (9, 12), 6: (10, 11). Tree: $1\to2$, $2\to3$, $1\to4$, $5\to6$. Back: $3\to1$ (1 is open when it is scanned). Cross: $4\to3$ and $5\to4$ (targets already finished, in other branches). No forward edges. The back edge means a cycle: $1\to2\to3\to1$. Not acyclic.
</details>

<details><summary>GS.3</summary>

Sets must come first and gradient descent last. In between, the chain functions → limits → derivatives and the chain counting → probability interleave freely, and an interleaving is fixed by choosing which 2 of the 5 middle positions hold the second chain: $\binom{5}{2} = 10$.
</details>

<details><summary>GS.4</summary>

Settled: A 0, B 7, C 9, F 11 (via C: $9 + 2$, beating 14), then D 20 (via C: $9 + 11$, beating $7 + 15 = 22$) and E 20 (via F: $11 + 9$); D and E tie. Path to E: A, C, F, E.
</details>

<details><summary>GS.5</summary>

When a vertex $u$ is processed, every edge into it comes from an earlier vertex, already processed, so $d[u]$ has received every relaxation along every path into it: by induction over the order, $d[u] = \delta(s, u)$. No step compares distances to decide an order, so the sign of the weights is irrelevant. Total $O(V + E)$ for the sort plus one relaxation per edge. Longest path: negate the weights (or relax with max). In a general graph a longest *simple* path would solve Hamiltonian path, which is NP-hard; with cycles the "negate" trick creates negative cycles.
</details>

<details><summary>GS.6</summary>

An odd cycle can't be 2-coloured, since colours alternate around it. Conversely, BFS from a vertex of each component and colour by parity of $d$. Every edge $(u, v)$ has $|d[u] - d[v]| \le 1$; if some edge joins two vertices of equal $d$, the BFS-tree paths from them to their lowest common ancestor have equal length $k$, and with the edge they form a cycle of length $2k + 1$. Otherwise every edge joins different parities: a 2-colouring.
</details>

<details><summary>GS.7</summary>

Set $c[s] = 1$. When scanning $u$'s neighbour $v$: if $v$ is new, set $d[v] = d[u] + 1$ and $c[v] = c[u]$; if $d[v] = d[u] + 1$ already, add $c[u]$ to $c[v]$. Since every $u$ with $d[u] = k$ is popped before any vertex at distance $k + 1$, $c[v]$ is complete before $v$ is popped. On an $a \times b$ grid of cells (corner to corner takes $a - 1$ steps one way and $b - 1$ the other), the count is $\binom{a + b - 2}{a - 1}$.
</details>

<details><summary>GS.8</summary>

Invariant: the deque holds vertices with labels $d_1 \le \dots \le d_k \le d_1 + 1$, as in Theorem 1's proof. Popping $u$ with label $d_1$ and pushing a 0-neighbour to the front (label $d_1$) or a 1-neighbour to the back (label $d_1 + 1$) preserves it, so vertices are extracted in non-decreasing order of label, exactly like Dijkstra's queue. A vertex may be pushed again if its label improves, at most once per incoming edge, so $O(V + E)$.
</details>

<details><summary>GS.9</summary>

True distances to $t$: $\delta(a, t) = 4$, $\delta(b, t) = 3$, $\delta(s, t) = 5$; each $h \le \delta$, so admissible. Edge $a\to b$: $h(a) = 4 > w(a, b) + h(b) = 1$, not consistent. A*: pop $s$ ($f = 0$); push $a$ ($f = 1 + 4 = 5$) and $b$ ($f = 3 + 0 = 3$). Pop $b$ with $g = 3$ and settle it, though $\delta(s, b) = 2$; push $t$ with $f = 6$. Pop $a$ ($f = 5$): it would improve $b$ to 2, but $b$ is settled. Pop $t$: return 6, not optimal. With reopening, $b$ is pushed again with $f = 2$, re-expanded, and $t$ is improved to 5 before it is popped.
</details>

<details><summary>GS.10</summary>

Contract each SCC to a vertex: the result is a DAG. Lemma: if there is an edge from SCC $C$ to SCC $C'$, then $\max_{C} f > \max_{C'} f$ (either DFS enters $C$ first and finishes all of $C'$ inside it, or enters $C'$ first, finishes it entirely, since $C$ can't be reached from $C'$, and only then visits $C$). In $G^R$ the edges between SCCs point from smaller to larger maximum finishing time. Start the second pass at the vertex with the largest $f$: its SCC $C$ has no incoming edges in $G$, so no outgoing edges in $G^R$ except inside $C$, and the tree is exactly $C$. Remove $C$ and repeat by induction. Two DFS passes: $O(V + E)$.
</details>

<details><summary>GS.11</summary>

$\max(h_1, h_2)(v) \le \delta(v, t)$ since both are. For consistency: $h_i(u) \le w(u, v) + h_i(v) \le w(u, v) + \max(h_1, h_2)(v)$ for each $i$; take the max on the left. The sum of two admissible heuristics can overestimate (two copies of a perfect heuristic double it), so it loses optimality; the max is the largest heuristic guaranteed safe, and larger consistent heuristics expand fewer vertices (Theorem 6).
</details>

<details><summary>GS.12</summary>

Claim: after round $k$, $d[v] \le$ the weight of the shortest $s$–$v$ path with at most $k$ edges. Induction: such a path's last edge $(u, v)$ is relaxed in round $k$, after $d[u]$ is at most the best $(k - 1)$-edge weight. Without negative cycles some shortest path is simple, with at most $n - 1$ edges, so after $n - 1$ rounds $d[v] \le \delta(s, v)$; and always $d[v] \ge \delta(s, v)$ since $d$ is the weight of a real walk. A further round then changes nothing. Conversely, if a negative cycle $v_0, \dots, v_k = v_0$ is reachable and no $d$ changes, then $d[v_{i+1}] \le d[v_i] + w(v_i, v_{i+1})$ for all $i$; summing around the cycle gives $0 \le$ the cycle's weight, a contradiction. $O(nm)$.
</details>

<details><summary>GS.13</summary>

Given numbers $x_1, \dots, x_n \ge 0$, build a star with edges $s \to v_i$ of weight $x_i$; the order of distances is the sorted order, so the $\Omega(n\log n)$ sorting lower bound applies. With a $d$-ary heap, extract-min costs $O(d\log_d n)$ and decrease-key $O(\log_d n)$, total $O(nd\log_d n + m\log_d n)$. Choosing $d = \lceil m/n\rceil \ge 2$ makes both terms $O(m\log_{m/n} n)$: linear for dense graphs with $m = n^{1+\varepsilon}$.
</details>

<details><summary>GS.14</summary>

The sim (`graph_search.py`) gives, for one random tree: 65,536 leaves for minimax, 5,917 for alpha–beta with random ordering, and 511 with perfect ordering, exactly $4^4 + 4^4 - 1$. Over ten more random trees, random ordering averages 6,866 (range 5,040 to 8,253): the same order as $b^{3d/4} = 4^6 = 4096$, the usual rule of thumb for random ordering. The worst ordering (each player's worst move first) still prunes a little, through bounds passed down from deeper levels: 51,455 leaves. Good move ordering, from cheap heuristics, iterative deepening or a learned policy, is what makes alpha–beta fast in practice.
</details>

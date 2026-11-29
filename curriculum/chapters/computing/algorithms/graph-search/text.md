# Graph search and shortest paths

The tour explored graphs in four orders. This text defines the searches precisely, proves what each
guarantees (BFS distances, the DFS parenthesis structure, topological orders, Dijkstra's
correctness and running time, A*'s optimality), shows exactly where negative weights and
overestimating heuristics break things, and analyses minimax with alpha–beta pruning.

Notation: a graph $G = (V, E)$ with $n = |V|$ vertices and $m = |E|$ edges, stored as adjacency
lists. $w(u, v) \ge 0$ is an edge weight, $\delta(s, v)$ the true shortest-path distance (in edges for
unweighted graphs, in total weight otherwise; $\infty$ if unreachable).

## 1. Hook: a route in a few milliseconds

A road network for a country has tens of millions of junctions. Ask a map for a route and it answers
almost at once, and the answer is the cheapest route under its cost model, not a good guess. Behind
it is Dijkstra's algorithm from 1956, A*'s idea of steering towards the goal from 1968, and a lot of
preprocessing on top. The first two are this chapter: an order of exploration that provably settles
each vertex at its true distance, and a way to spend less work on vertices that are obviously in the
wrong direction without giving up that proof.

## 2. Intuition: water, fire and a guide

Pour water at the source of a network of pipes of different lengths. It reaches each junction for the
first time along the shortest pipe route, and the wet region grows in order of distance. BFS is that
picture when every pipe has length 1; Dijkstra is it with real lengths. The algorithms just simulate
the wavefront: a queue or priority queue holds the frontier, and each vertex is finalised when the
front reaches it.

DFS is a different animal: a person with a ball of string in a maze, always taking an unexplored
corridor and backing up only when stuck. It reaches everything reachable, but the route it took
says nothing about distance. What it records is *when* each vertex was entered and left, and those
times are nested like brackets, which is what reveals cycles and dependency order.

A* is the water with a guide who knows roughly where the exit is. The front still advances by cost,
but measured as "cost so far plus estimated cost to go", so it bulges towards the goal. If the guide
never overestimates, the bulge never skips the true best route.

Where the picture misleads: water flows in parallel, but the algorithm settles one vertex at a time,
and its correctness depends on settling them in exactly the right order. That is what the proofs
below check.

## 3. Definitions

**Breadth-first search (BFS)** from $s$: keep a FIFO queue, initially $[s]$, and labels
$d[s] = 0$. Repeatedly pop $u$, and for each neighbour $v$ not yet labelled set $d[v] = d[u] + 1$,
$\pi[v] = u$ and push $v$. The parent pointers $\pi$ form the **BFS tree**.

**Depth-first search (DFS)**: `visit(u)` records a discovery time $u.d$, calls `visit(v)` for each
unvisited neighbour $v$, then records a finishing time $u.f$; the outer loop calls `visit` on every
still-unvisited vertex. One global clock ticks at every discovery and finish.

**Topological order** of a directed graph: a listing of $V$ in which every edge $(u, v)$ has $u$
before $v$. A **DAG** is a directed acyclic graph.

**Relaxation** of an edge $(u, v)$: if $d[u] + w(u, v) < d[v]$, set $d[v] = d[u] + w(u, v)$ and
$\pi[v] = u$.

**Dijkstra's algorithm** from $s$: $d[s] = 0$, $d[v] = \infty$ otherwise; a priority queue $Q$ keyed by
$d$. Repeatedly extract the vertex $u$ of minimum $d[u]$, mark it **settled**, and relax every edge
out of $u$.

**A\*** with heuristic $h : V \to \mathbb{R}_{\ge 0}$ and goal $t$: Dijkstra with the queue keyed by
$f(v) = d[v] + h(v)$, stopping when $t$ is extracted. $h$ is **admissible** if
$h(v) \le \delta(v, t)$ for every $v$, and **consistent** if $h(t) = 0$ and
$h(u) \le w(u, v) + h(v)$ for every edge.

**Minimax value** of a game-tree node: the leaf's payoff at a leaf; the maximum of its children's
values at a node where the maximiser moves; the minimum where the minimiser moves.

## 4. Worked examples

### (a) BFS layers

Undirected graph with edges $s\text{–}a$, $s\text{–}b$, $a\text{–}c$, $b\text{–}c$, $b\text{–}d$, $c\text{–}e$,
$d\text{–}e$, $e\text{–}t$. BFS from $s$, neighbours in alphabetical order:

| popped | queue after | new labels |
|---|---|---|
| $s$ | $a, b$ | $d[a] = d[b] = 1$ |
| $a$ | $b, c$ | $d[c] = 2$ |
| $b$ | $c, d$ | $d[d] = 2$ ($c$ is already labelled) |
| $c$ | $d, e$ | $d[e] = 3$ |
| $d$ | $e$ | none |
| $e$ | $t$ | $d[t] = 4$ |

So $t$ is 4 edges from $s$, via $s, a, c, e, t$ in the BFS tree. The labels leave the queue in the
order $0, 1, 1, 2, 2, 3, 4$: never decreasing, which is the heart of the correctness proof.

### (b) Dijkstra on five vertices

Directed edges $s \to a$ (4), $s \to b$ (1), $b \to a$ (2), $a \to c$ (1), $b \to c$ (5), $c \to t$ (3).

| settle | its $d$ | relaxations |
|---|---|---|
| $s$ | 0 | $d[a] = 4$, $d[b] = 1$ |
| $b$ | 1 | $d[a]$: $1 + 2 = 3 < 4$, improve; $d[c] = 6$ |
| $a$ | 3 | $d[c]$: $3 + 1 = 4 < 6$, improve |
| $c$ | 4 | $d[t] = 7$ |
| $t$ | 7 | none |

The shortest $s$–$t$ path is $s, b, a, c, t$ of weight 7, read off the parent pointers. The direct
edge $s \to a$ looked cheapest at first but was beaten by a detour, which is why $a$ isn't settled
until every closer vertex has had its say.

### (c) A negative edge breaks it

Edges $s \to a$ (2), $s \to b$ (3), $b \to a$ ($-2$). Dijkstra settles $s$, then $a$ at distance 2,
then $b$ at 3; relaxing $b \to a$ would give 1, but $a$ is already settled. The true distance is 1. The
proof below uses $w \ge 0$ at exactly one step. (Adding a constant to every weight doesn't rescue
it: that penalises paths with more edges, and changes which path is shortest.) Graphs with negative
edges need Bellman–Ford, which relaxes every edge $n - 1$ times in $O(nm)$.

### (d) Topological sort of a study plan

Edges: sets → functions, sets → counting, functions → limits, counting → probability,
limits → derivatives, derivatives → gradient descent, probability → gradient descent.

Kahn's algorithm, with a FIFO queue of vertices of in-degree 0: start with {sets}; remove it, and
functions and counting reach in-degree 0; then limits, probability, derivatives, and finally
gradient descent, whose in-degree reaches 0 only after both its prerequisites are out. Output:
sets, functions, counting, limits, probability, derivatives, gradient descent.

DFS from sets (children in the order listed) finishes gradient descent first, then derivatives,
limits, functions, then probability, counting, sets. Reversed: sets, counting, probability,
functions, limits, derivatives, gradient descent. A different order, equally valid: a DAG usually
has many topological orders.

### (e) Alpha–beta on a small tree

A max node with three min children, whose leaves are $(3, 12, 8)$, $(2, 4, 6)$ and $(14, 5, 2)$. The
first min child is worth 3, so max is guaranteed at least $\alpha = 3$. In the second, the first leaf
is 2: this min node is worth at most 2 < 3, so max will never choose it, and leaves 4 and 6 are
skipped. In the third, leaves 14 and 5 keep its bound above 3, and 2 settles it at 2. The value is 3,
with 7 of the 9 leaves evaluated. Had the third child been searched first, nothing could be
pruned in it; order matters.

## 5. Faded example

Prove the key lemma for Dijkstra: when $u$ is extracted, $d[u] = \delta(s, u)$. Suppose not, and let
$u$ be the **first** vertex extracted with $d[u] > \delta(s, u)$. Take a shortest path $P$ from $s$ to $u$.

1. $s$ is settled and $u$ is not yet, so $P$ has a first vertex $y$ that is $\underline{\quad}$; let $x$ be its predecessor on $P$, which is settled.
2. When $x$ was settled, $d[x] = \delta(s, x)$ because $\underline{\quad}$, and relaxing $(x, y)$ then gave $d[y] \le \delta(s, x) + w(x, y) = \underline{\quad}$.
3. $y$ lies on $P$ before $u$ and the weights are $\underline{\quad}$, so $\delta(s, y) \le \delta(s, u)$.
4. Then $d[y] \le \delta(s, u) < d[u]$, but the queue gave us $u$, so $d[u] \le d[y]$: contradiction.

<details><summary>Answers</summary>

1. not settled. 2. $u$ is the first counterexample; $\delta(s, y)$ (a prefix of a shortest path is a shortest path). 3. non-negative: the rest of $P$ from $y$ to $u$ has weight $\ge 0$. Step 3 is the only use of $w \ge 0$, which is exactly where example (c) fails.

</details>

## 6. Quick checks

1. BFS on a graph given as an adjacency matrix: what is the running time?
2. In DFS on a directed graph, what does an edge to a vertex that has been discovered but not finished mean?
3. Why must Dijkstra settle vertices one at a time in order of $d$, rather than relaxing all edges in any order once?
4. A* with $h(v) = \delta(v, t)$ exactly: which vertices does it expand?

<details><summary>Answers</summary>

1. $O(n^2)$: scanning one vertex's neighbours costs a full row of the matrix.
2. A cycle. That vertex is an ancestor of the current one in the DFS tree, so the edge closes a directed cycle (a back edge).
3. Relaxing an edge out of $u$ propagates $d[u]$, so it must be done after $d[u]$ is final. Settling in order of $d$ guarantees that (by the lemma); an arbitrary order would need repeated passes, which is Bellman–Ford.
4. Only vertices on shortest $s$–$t$ paths (and, with ties broken towards larger $d$, essentially one such path): every vertex $v$ has $f(v) = \delta(s, v) + \delta(v, t) \ge \delta(s, t)$, with equality exactly on shortest paths. The perfect heuristic makes search trivial, which is why learned value functions are so valuable.

</details>

## 7. Theory

### BFS computes distances

**Theorem 1.** BFS from $s$ labels exactly the vertices reachable from $s$, with $d[v] = \delta(s, v)$,
in $O(n + m)$ time, and the tree path from $s$ to $v$ is a shortest path.

*Proof.* Every vertex is pushed at most once and each adjacency list scanned once: $O(n + m)$.
**Invariant:** the queue holds labels $d_1 \le d_2 \le \dots \le d_k \le d_1 + 1$ from head to tail.
Popping the head and pushing neighbours labelled $d_1 + 1$ preserves it. So labels leave the queue in
non-decreasing order. Each label is the length of an actual path ($\pi$ pointers), so
$d[v] \ge \delta(s, v)$. For the reverse, induct on $k = \delta(s, v)$: if $k \ge 1$, $v$ has a neighbour $u$
with $\delta(s, u) = k - 1$, labelled $k - 1$ by induction. When $u$ is popped, $v$ is either labelled then
($d[v] = k$) or was already labelled by an earlier-popped vertex, whose label is at most $k - 1$, so
$d[v] \le k$. Reachability follows the same way. $\square$

### DFS: the parenthesis structure

**Theorem 2 (parenthesis theorem).** For any two vertices, the intervals $[u.d, u.f]$ and
$[v.d, v.f]$ are either disjoint or nested, and nested exactly when one is a descendant of the other
in the DFS forest.

*Proof.* If $u.d < v.d$: either $v$ is discovered while `visit(u)` is still running, so $v$ is a
descendant and `visit(v)` returns before `visit(u)` does ($v.f < u.f$, nested), or after it returned
($u.f < v.d$, disjoint). $\square$

So the edges of a directed graph fall into four kinds: **tree** and **forward** edges go to
descendants ($v.f < u.f$), **cross** edges to vertices already finished in another branch
($v.f < u.d$), and **back** edges to an ancestor still open ($u.d > v.d$, $u.f < v.f$).

**Theorem 3.** A directed graph has a cycle iff DFS finds a back edge. If it is a DAG, listing the
vertices by decreasing finishing time is a topological order.

*Proof.* A back edge plus the tree path from its head down to its tail is a cycle. Conversely, if
there is a cycle, let $v$ be its first-discovered vertex and $(u, v)$ the cycle edge into it. At
$v.d$ every other cycle vertex is unvisited and reachable from $v$ by unvisited vertices, so all
become descendants of $v$ (the white-path theorem, proved by the same induction as Theorem 2), and $(u, v)$ is a back edge.
For the order: in a DAG there are no back edges, and for every other kind $v.f < u.f$, so every
edge goes from a later finisher to an earlier one. $\square$

Kahn's algorithm is the other proof: a DAG always has a vertex of in-degree 0 (otherwise walk
backwards along incoming edges forever; with finitely many vertices one repeats, a cycle), and
deleting it leaves a DAG. Each vertex and edge is touched once: $O(n + m)$.

### Dijkstra: correctness and cost

**Theorem 4.** With $w \ge 0$, Dijkstra's algorithm ends with $d[v] = \delta(s, v)$ for every $v$, and
with a binary heap runs in $O((n + m)\log n)$.

*Proof.* Correctness is the faded example. Every vertex that ever gets a finite $d$ is eventually
extracted; unreachable ones stay at $\infty = \delta$. For the cost: $n$ extractions and at most $m$
decrease-keys (or, in the lazy version that pushes duplicates and skips stale entries, at most $m$
pushes), each $O(\log n)$ in a binary heap. $\square$

With a Fibonacci heap, decrease-key costs $O(1)$ amortised and Dijkstra runs in
$O(m + n\log n)$; with an unsorted array (extract-min by scanning), in $O(n^2)$, which is best for
dense graphs with $m = \Theta(n^2)$. A sorting lower bound shows that a comparison-based Dijkstra,
which outputs vertices in sorted order of distance, can't beat $\Omega(n\log n)$ in general.

### A*: optimality from consistency

**Lemma 5.** If $h$ is consistent, then $h$ is admissible.

*Proof.* Along a shortest path $v = v_0, v_1, \dots, v_k = t$, chaining
$h(v_i) \le w(v_i, v_{i+1}) + h(v_{i+1})$ gives $h(v) \le \delta(v, t) + h(t) = \delta(v, t)$. $\square$

**Theorem 6.** If $h$ is consistent, A* extracts $t$ with $d[t] = \delta(s, t)$, and it never expands a
vertex $v$ with $\delta(s, v) + h(v) > \delta(s, t)$.

*Proof.* Define reduced weights $w_h(u, v) = w(u, v) - h(u) + h(v)$, which are $\ge 0$ by consistency.
Any $s$–$v$ path has reduced weight $\text{(true weight)} - h(s) + h(v)$: the potentials telescope.
So reduced distances are $\delta_h(s, v) = \delta(s, v) - h(s) + h(v)$, and shortest paths are the same
paths. Dijkstra on $w_h$ keys each vertex by $d[v] - h(s) + h(v)$, which orders the queue exactly as
$f(v) = d[v] + h(v)$ does. So A* *is* Dijkstra on non-negative weights, and Theorem 4 says each vertex is
settled at its true distance and in order of $\delta_h$. Vertices with $\delta_h(s, v) > \delta_h(s, t)$,
that is $\delta(s, v) + h(v) > \delta(s, t)$, come after $t$ and are never expanded. $\square$

Every vertex that Dijkstra expands before $t$ has $\delta(s, v) \le \delta(s, t)$, and A* drops those
whose $h(v)$ pushes $\delta(s, v) + h(v)$ above $\delta(s, t)$, so a better (larger, still consistent)
heuristic expands fewer vertices. With $h$ admissible but not consistent, the first path found to
$t$ is still optimal provided settled vertices may be reopened when a cheaper route appears, but then
a vertex can be expanded many times. A heuristic that overestimates loses the guarantee: the sim's
$3\times$ Manhattan heuristic finds paths up to 52% too long.

### Game trees and alpha–beta

**Alpha–beta** passes down a window $(\alpha, \beta)$: $\alpha$ is the best value the maximiser can
already force on the path to this node, $\beta$ the best for the minimiser. At a max node, after a
child returns $v$, set $\alpha = \max(\alpha, v)$, and stop as soon as $\alpha \ge \beta$; symmetrically
at min nodes.

**Theorem 7.** If called with $\alpha < \beta$ on a node of minimax value $V$, alpha–beta returns $V$ if
$\alpha < V < \beta$, a value $\le \alpha$ if $V \le \alpha$, and a value $\ge \beta$ if $V \ge \beta$. In
particular the root call with $(-\infty, \infty)$ returns the exact minimax value.

*Proof sketch.* Induction on height. At a max node, a child's returned value is exact whenever it
lies strictly inside the current window, and a correct bound otherwise; the running maximum is
therefore the true maximum of the children seen, clipped to the window; and a cutoff happens only
when that maximum is already $\ge \beta$, in which case the true value is too. $\square$

**Theorem 8 (Knuth and Moore, 1975).** On a uniform tree of branching $b$ and depth $d$, any
algorithm that certifies the minimax value must evaluate at least
$b^{\lceil d/2\rceil} + b^{\lfloor d/2\rfloor} - 1$ leaves, and alpha–beta with perfect move
ordering evaluates exactly that many.

The intuition: to prove a value you need one strategy for each player. A strategy for the maximiser
fixes one move at max nodes and all replies at min nodes, so it touches $b^{\lfloor d/2\rfloor}$ leaves;
the minimiser's touches $b^{\lceil d/2\rceil}$; they share one leaf. Perfect ordering doubles the depth
searchable in the same time. The sim's 4-ary tree of depth 8 has 65,536 leaves: alpha–beta with
random ordering evaluates 5,917, and with perfect ordering exactly $4^4 + 4^4 - 1 = 511$.

## 8. Pitfalls

- **Marking visited on pop instead of on push in BFS.** A vertex can then sit in the queue many times; distances stay right but the queue can hold $O(m)$ entries instead of $n$. Mark when you first label.
- **Recursive DFS on a long path.** A path of $10^5$ vertices overflows Python's default recursion limit; use an explicit stack.
- **Dijkstra with a negative edge**, or with "subtract the minimum weight from every edge" as a fix: both give wrong answers (example (c)).
- **Stopping Dijkstra when $t$ is first *relaxed*** rather than first *extracted*: the first tentative distance can be beaten later, as $s \to a$ was in example (b).
- **An overestimating heuristic.** "Straight-line distance times a safety factor" can make A* faster and suboptimal. Fine if you want speed, wrong if you promised shortest paths.
- **Forgetting the visited set in graph (not tree) search.** Without it, BFS and A* on a grid revisit cells exponentially often.

## 9. Simulation

[`sims/graph_search.py`](/computing/algorithms/graph-search/sims/graph_search/) runs BFS on the
graph of §4(a), both topological sorts of §4(d), and Dijkstra on §4(b) (settling order $s, b, a, c, t$,
distance 7); shows the negative-edge failure of §4(c); compares Dijkstra and A* on 192 solvable random
60 × 40 grids with mud (identical costs every time, 1,765 against 866 cells expanded on average);
shows a $3\times$ heuristic expanding only 125 cells while returning longer paths on 191 of the 192
grids; and runs minimax and alpha–beta on a random 4-ary tree of depth 8 (65,536, 5,917 and 511
leaves).

## 12. Connections

- **← <Ref to="computing/algorithms/sorting-and-search">sorting and search</Ref>:** Dijkstra outputs vertices in sorted order of distance, so it can't beat sorting, and its frontier is a priority queue.
- **← <a href="/computing/data-structures/heaps-and-priority-queues/">heaps</a>:** the binary heap gives $O((n + m)\log n)$, the Fibonacci heap $O(m + n\log n)$.
- **← <a href="/math/discrete/graph-theory/">graph theory</a>:** paths, trees, DAGs and connectivity are its vocabulary.
- **→ <Ref to="rl/planning/model-based-and-mcts">model-based RL and MCTS</Ref>:** Monte Carlo tree search is best-first game-tree search with sampled values; AlphaZero replaces the heuristic with a learned value network.
- **→ <a href="/computing/algorithms/minimum-spanning-trees/">minimum spanning trees</a>:** Prim's algorithm is Dijkstra with key $w(u, v)$ instead of $d[u] + w(u, v)$.
- **→ <a href="/computing/algorithms/dynamic-programming/">dynamic programming</a>:** shortest paths in a DAG are a DP over a topological order, and Bellman–Ford is DP over the number of edges.

## Further reading

- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms* (4th ed.), ch. 20 and 22: BFS, DFS, topological sort, Dijkstra and Bellman–Ford, with proofs.
- Kleinberg and Tardos, *Algorithm Design*, ch. 3 and §4.4: graph traversal, and Dijkstra as a greedy algorithm.
- Russell and Norvig, *Artificial Intelligence: A Modern Approach* (4th ed.), ch. 3 and 5: heuristic search, A*, minimax and alpha–beta.
- Hart, Nilsson and Raphael, "A formal basis for the heuristic determination of minimum cost paths" (1968): the A* paper.
- Knuth and Moore, "An analysis of alpha-beta pruning" (1975).

# Exercises UF: Union–find

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### UF.1 🟢 Trace it
Ten items, union by rank (ties: link the first argument's root under the second's), path compression. Perform union(1,2), union(3,4), union(2,4), union(5,6), union(7,8), union(6,8), union(4,8), then find(1). Draw the forest after each step and give each root's rank.

### UF.2 🟢 Count components
Using union–find, count the connected components of the graph with vertices 0–7 and edges 0–1, 2–3, 1–2, 4–5, 6–7, 5–6, 3–0. Which edges close a cycle?

### UF.3 🟢 Quick-find
An alternative stores `id[x]`, the set name, directly: find is one lookup and union relabels every member of one set. What do $n - 1$ unions cost in the worst case? With "relabel the smaller set", what is the total?

### UF.4 🟡 Union by size
Instead of rank, link the root of the smaller *set* under the larger. Prove that every tree still has height at most $\log_2 n$.

### UF.5 🟡 Iterative find
Write `find` with path halving (each node on the path is pointed at its grandparent) iteratively. Show it keeps every node in the same tree and never increases any node's depth.

### UF.6 🟡 Percolation
An $N\times N$ grid of sites opens one at a time in random order. The system percolates when an open path connects the top row to the bottom row. Using union–find with two virtual nodes, test for percolation after each opening in near-constant time. Estimate the fraction of open sites at which a $100\times100$ grid first percolates.

### UF.7 🟡 Undoing unions
Explain why path compression makes it hard to undo the last union, and design a union–find that supports `undo()` of the most recent union in $O(1)$, keeping $O(\log n)$ finds. (Hint: union by rank without compression, and a stack.)

### UF.8 🟡 Offline deletions
You are given a whole sequence of edge deletions from a graph, and after each deletion you must report the number of connected components. Solve it with union–find by processing the sequence backwards.

### UF.9 🔴 Weighted union–find
Each item $x$ has an unknown value $v_x$. Constraints arrive as "$v_a - v_b = d$". Extend union–find so that each node stores its offset from its parent, detect contradictory constraints, and answer "$v_a - v_b$ = ?" when known.

### UF.10 🔴 Log-star
Compute $\log^* n$ for $n = 16, 65536, 2^{65536}$. Then show that $\alpha(n) \le \log^* n$ for all $n \ge 2$, using $A_k(1) \ge 2\uparrow\uparrow k$ (a tower of $k$ twos) for $k \ge 2$.

### UF.11 🟣 Ranks along paths
Prove that with union by rank and path compression, (i) the rank of a node's parent is strictly larger than its own, and (ii) the number of nodes of rank exactly $r$ is at most $n/2^r$, at every moment of any operation sequence.

### UF.12 🟣 Without union by rank
Show that path compression alone (with arbitrary linking) can still make a single find cost $\Theta(n)$, but that $m \ge n$ operations cost $O(m\log_{1 + m/n}n)$ (state, don't prove, the bound), and give a sequence where one find costs $n - 1$.

### UF.13 🔁 Kruskal versus Prim
(Callback to minimum spanning trees.) Kruskal runs in $O(m\log m)$ with union–find and Prim in $O(m\log n)$ with a binary heap. Show these are the same up to a constant, and say which you would use for a dense graph with $m \approx n^2/2$.

### UF.14 💻 Measure the heuristics
Implement union–find with each combination of heuristics. For $n = 10^6$ and $2n$ random operations, record total pointer steps and wall time. Then craft a sequence that makes union by rank alone cost $\Theta(\log n)$ per find.

---

## Solutions

<details><summary>UF.1</summary>

union(1,2): 1 under 2, rank(2) = 1. union(3,4): 3 under 4, rank(4) = 1. union(2,4): equal ranks, 2 under 4, rank(4) = 2. union(5,6): 5 under 6, rank 1. union(7,8): 7 under 8, rank 1. union(6,8): 6 under 8, rank(8) = 2. union(4,8): equal ranks 2, 4 under 8, rank(8) = 3. Tree: 8 has children 7, 6, 4; 6 has child 5; 4 has children 3, 2; 2 has child 1. find(1): path 1 → 2 → 4 → 8, three steps; compression points 1 and 2 directly at 8. Items 0 and 9 stay singletons.
</details>

<details><summary>UF.2</summary>

0–1, 2–3, 1–2 join everything into $\{0, 1, 2, 3\}$; 4–5, 6–7, 5–6 make $\{4, 5, 6, 7\}$; 3–0 has both ends in the same set: it closes the cycle 0–1–2–3–0. Two components.
</details>

<details><summary>UF.3</summary>

Worst case: each union relabels a set of size up to $n - 1$; merging singletons into one growing set costs $1 + 2 + \dots + (n - 1) = \Theta(n^2)$ if the big set is always the one relabelled. Relabelling the smaller set: an item's set at least doubles each time it is relabelled, so each item is relabelled at most $\log_2 n$ times: $O(n\log n)$ total.
</details>

<details><summary>UF.4</summary>

A node's depth increases by 1 only when its root is linked under another root, and then its tree joins one at least as large, so the size of the tree containing it at least doubles. Sizes are at most $n$, so this happens at most $\log_2 n$ times: depth $\le\log_2 n$.
</details>

<details><summary>UF.5</summary>

```python
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]   # point at the grandparent
        x = parent[x]
    return x
```
Re-pointing $x$ at its grandparent keeps it in the same tree (the grandparent is an ancestor) and changes its depth by $-1$ or 0, and every descendant of $x$ moves with it. Path halving has the same $O(m\,\alpha(n))$ bound as full compression with union by rank, in one pass.
</details>

<details><summary>UF.6</summary>

Add a virtual top node joined to every top-row site when it opens, and a virtual bottom node joined to every bottom-row site. Opening a site unions it with its open neighbours (at most 4). The system percolates iff `find(top) == find(bottom)`. Simulations give a threshold near $p^* \approx 0.593$ for large grids; a $100\times100$ grid first percolates at about 0.59 on average, with run-to-run spread of a few hundredths. (The classic pitfall: with a single virtual bottom node, sites connected to the bottom but not the top look "full" when displayed: "backwash"; a second structure without the bottom node fixes the display.)
</details>

<details><summary>UF.7</summary>

Compression re-points many nodes per find, and undoing a union would have to undo all compressions that happened since, which depend on later finds. Without compression, a union changes exactly one parent pointer and possibly one rank. Push `(child root, old rank of the new root)` on a stack; `undo()` pops, resets the child's parent to itself and restores the rank: $O(1)$. Union by rank alone keeps finds $O(\log n)$. This is the structure used for offline dynamic connectivity with divide and conquer over time.
</details>

<details><summary>UF.8</summary>

Start from the final graph (after all deletions), build its components with union–find, and record the count. Then go backwards through the deletions, *adding* each edge with `union` and recording the count before each addition. Reversing the list of counts gives the answers for the original order. Total $O((n + m)\,\alpha(n))$, against recomputing components after every deletion.
</details>

<details><summary>UF.9</summary>

Store `off[x]` $= v_x - v_{\text{parent}(x)}$. `find(x)` returns the root and $v_x - v_{\text{root}}$, the sum of offsets along the path, compressing as it goes (when $x$ is re-pointed at the root, set `off[x]` to that sum). For a constraint $v_a - v_b = d$: find gives $(r_a, o_a)$ and $(r_b, o_b)$. If $r_a = r_b$, the constraint is consistent iff $o_a - o_b = d$. Otherwise link $r_a$ under $r_b$ with $\text{off}[r_a] = v_{r_a} - v_{r_b} = (v_a - o_a) - (v_b - o_b) = d - o_a + o_b$. Query $v_a - v_b$ is $o_a - o_b$ if the roots agree, unknown otherwise.
</details>

<details><summary>UF.10</summary>

$\log^*16 = 3$ ($16 \to 4 \to 2 \to 1$), $\log^*65536 = 4$, $\log^*2^{65536} = 5$. Let $k = \log^* n$. Applying $\log_2$ $k$ times takes $n$ to at most 1, so $n \le 2\uparrow\uparrow k$. The towers are $2\uparrow\uparrow2 = 4$, $2\uparrow\uparrow3 = 16$, $2\uparrow\uparrow4 = 65536$, against $A_2(1) = 7$, $A_3(1) = 2047$, $A_4(1) > 2^{2048}$, and in general $A_k(1) \ge 2\uparrow\uparrow k$ for $k \ge 2$ because each level of $A$ iterates the previous one at least as often as a tower adds a level. So $A_k(1) \ge n$, i.e. $\alpha(n) \le k$; small cases ($n \le 4$) check directly. The gap is huge: $\log^* n$ reaches 5 at $n = 2^{65536}$, while $\alpha(n)$ is still 4 far beyond that.
</details>

<details><summary>UF.11</summary>

(i) When $x$ first gets a parent, it is linked as a root under a root of strictly larger rank (or of equal rank, which is then increased). After that $x$'s rank never changes, its parent's rank only grows while it is a root, and compression replaces the parent with a proper ancestor, whose rank is larger still by induction along the path. (ii) Ranks don't change under compression, so this is the same argument as Theorem 1(iii): when a node attains rank $r$ it is a root with at least $2^r$ descendants (Theorem 1(ii), whose proof counts nodes, not heights, and compression doesn't move nodes between trees), and two nodes of rank $r$ never share a descendant counted at that moment, since neither is an ancestor of the other by (i).
</details>

<details><summary>UF.12</summary>

Use union(0,1), union(1,2), … with `parent[find(a)] = find(b)` builds the path $0 \to 1 \to \dots \to n-1$ without any finds that would compress it (each union only does finds from roots). Then find(0) costs $n - 1$. Tarjan and van Leeuwen proved that compression alone gives $\Theta(m\log_{1+m/n}n)$ for $m \ge n$: logarithmic when $m \approx n$, approaching constant when $m \gg n$.
</details>

<details><summary>UF.13</summary>

$m \le n^2$, so $\log m \le 2\log n$, and for a connected graph $m \ge n - 1$, so $\log n \le \log m + 1$: the bounds agree up to a factor of 2. For a dense graph Prim with an unsorted array (no heap) runs in $O(n^2) = O(m)$, beating both; Kruskal must sort all $\Theta(n^2)$ edges.
</details>

<details><summary>UF.14</summary>

Expect, per operation, about 1.9 pointer steps for union by rank alone and about 1.24 with compression added (the sim's numbers), while naive linking is hundreds or thousands of times worse even on random input. To make union by rank alone pay $\log_2 n$ per find: build the "merge equals" tree of §4(a) (height $\log_2 n$) and then repeatedly find the deepest leaf; without compression each find costs $\log_2 n$, with compression only the first one does.
</details>

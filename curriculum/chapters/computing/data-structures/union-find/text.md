# Union–find

The tour kept a partition of items under two operations: merge two sets, and ask which set an item
is in. A forest of parent pointers does it, and two small heuristics make it almost constant time
per operation. This text proves the logarithmic bound for union by rank, proves an $O(\log^* n)$
amortised bound with path compression added, states Tarjan's inverse-Ackermann bound and what makes it
optimal, and works through the applications.

Notation: $n$ items, numbered $0..n-1$; $m$ operations in total (unions and finds); $\log^* n$ is
the number of times $\log_2$ must be applied to $n$ to get a number at most 1 ($\log^*2^{65536} = 5$).

## 1. Hook: a million friendships

A social network adds friendships one at a time and keeps asking "are these two people in the same
friend cluster?". Run a breadth-first search for every question and $10^6$ questions on a network of
$10^6$ people cost about $10^{12}$ steps. Keep a union–find structure instead: each friendship is
one `union`, each question two `find`s, and the sim measures about 1.24 pointer steps per operation.
The whole workload takes a few million steps, a speed-up of five orders of magnitude,
from a data structure that fits in two integer arrays.

## 2. Intuition: clubs and presidents

Each set is a club with a president. Every member knows one other member, their *contact*, and
following contacts always leads to the president, who is their own contact. "Are $x$ and $y$ in the
same club?" means "do their chains of contacts end at the same president?". Merging two clubs is one
act: one president agrees to treat the other as their contact.

Two habits keep chains short. When clubs merge, the president of the club with the *shorter* chain
of command defers to the other (union by rank), so chains grow only when equals merge. And whenever
someone walks up a chain to find their president, everyone on the way updates their contact to the
president directly (path compression), so nobody walks that chain again.

The picture's limit: it makes compression sound like it fixes everything at once. It doesn't: a
find on a path that was never walked still costs its full length. The guarantee is amortised: over
any sequence, the total is small.

## 3. Definitions

**Disjoint-set data type.** A partition of $\{0, \dots, n-1\}$ into sets, initially singletons,
with `find(x)`, returning the representative of $x$'s set (the same element for every member, until
the set changes), and `union(a, b)`, replacing the sets of $a$ and $b$ by their union.

**Disjoint-set forest.** An array `parent`, with `parent[r] == r` exactly for roots. Each set is the
set of nodes whose parent pointers lead to one root, which is its representative.

**Rank.** An integer per node, initially 0, an upper bound on its height (the height *before* any
compression). **Union by rank**: link the root of smaller rank under the root of larger rank; if the
ranks are equal, link either way and increase the new root's rank by 1. (Union by size, linking the
smaller set under the larger, has the same guarantees.)

**Path compression.** During `find(x)`, after locating the root $r$, set `parent[y] = r` for every $y$
on the path from $x$ to $r$. Variants that avoid a second pass: **path halving** (set each node's
parent to its grandparent while walking up) and **path splitting**; they have the same bounds.

**Ackermann function and its inverse.** $A_0(j) = j + 1$, and $A_k(j) = A_{k-1}^{(j+1)}(j)$, the
function $A_{k-1}$ applied $j + 1$ times starting from $j$. Then $\alpha(n) = \min\{k : A_k(1) \ge n\}$.

## 4. Worked examples

### (a) Union by rank on eight items

Union (0,1), (2,3), (4,5), (6,7): four trees of rank 1, say with roots 1, 3, 5, 7. Union (1,3) and
(5,7): roots 3 and 7 with rank 2. Union (3,7): root 7 with rank 3. Item 0's path is 0 → 1 → 3 → 7:
height 3 $= \log_2 8$. This "merge equals" pattern is the worst case for union by rank: the sim builds
it for $n = 2^{16}$ and gets height exactly 16.

### (b) Path compression

Now `find(0)` walks 0 → 1 → 3 → 7 (three steps) and then sets `parent[0] = parent[1] = 7`
(`parent[3]` already is 7). A second `find(0)` takes one step. Ranks are not updated: rank stays an
upper bound on height but is no longer exact.

### (c) Kruskal's algorithm

Take the classic 9-vertex example with 14 weighted edges (the one in CLRS's minimum-spanning-tree chapter), sorted by weight:
hg 1, gf 2, ic 2, ab 4, cf 4, ig 6, cd 7, hi 7, ah 8, bc 8, de 9, ef 10, bh 11, df 14. Process each.
hg, gf, ic and ab each join two different sets. cf merges $\{c, i\}$ with $\{f, g, h\}$. ig: `find(i)`
equals `find(g)`, so skip it, since it would close a cycle. cd joins $d$. hi: skip. ah joins
$\{a, b\}$ to the big set. bc: skip. de joins $e$, and now all 9 vertices are connected: the last
three edges are all skipped. Eight edges, a spanning tree of total weight 37, and every "would this
close a cycle?" was two finds.

## 5. Faded example

Show that with union by rank (no compression), a root of rank $r$ has at least $2^r$ nodes in its tree.

1. Base: a single node has rank 0 and $\underline{\quad}$ node.
2. A root's rank changes only when two roots of $\underline{\quad}$ rank $r$ are linked, and the new root's tree then has at least $\underline{\quad}$ nodes.
3. Linking a smaller-rank root under a larger one doesn't change the larger rank and only $\underline{\quad}$ its tree.

<details><summary>Answers</summary>

1. 1 $= 2^0$. 2. equal; $2^r + 2^r = 2^{r+1}$, its new rank being $r + 1$. 3. enlarges. So $2^r \le n$ gives $r \le \log_2 n$, and since without compression the height equals the root's rank, every find costs at most $\log_2 n$ steps.

</details>

## 6. Quick checks

1. Why is `union(a, b)` implemented as linking `find(a)` and `find(b)`, not $a$ and $b$ themselves?
2. After path compression, is a node's rank still its height?
3. Can union–find tell you the *path* between two connected items?
4. What does the sequence union(0,1), union(0,2), …, union(0, n-1) build with naive linking `parent[find(a)] = find(b)`?

<details><summary>Answers</summary>

1. Linking non-roots would make a node have two parents' worth of meaning, or split a tree. Only roots may get a new parent, so that every tree stays a tree and every member keeps reaching the same root.
2. Not necessarily: compression can only reduce heights, so rank becomes an upper bound. The analysis only needs ranks, which never change for non-roots.
3. No. It forgets which unions caused the connection. Use graph search, or keep the union edges as a spanning forest.
4. A path $0 \to 1 \to 2 \to \dots \to n-1$ of height $n - 1$: each union hangs the current root (the previous item) under the new one, so `find(0)` gets slower every time. With union by rank the same sequence builds a star of height 1.

</details>

## 7. Theory

### Union by rank alone

**Theorem 1.** With union by rank and no compression: (i) ranks strictly increase along every path
to a root; (ii) a root of rank $r$ has at least $2^r$ nodes in its tree; (iii) at most $n/2^r$ nodes
ever have rank $r$; (iv) every tree has height at most $\lfloor\log_2 n\rfloor$, so `find` and `union`
cost $O(\log n)$.

*Proof.* (i) A node gets a parent only by being linked as a root under a root of larger rank, or of
equal rank whose rank then increases; its own rank never changes afterwards (non-roots never change
rank), and a root's rank only grows. (ii) is §5. (iii) Nodes of rank $r$ have disjoint sets of
descendants at the moment they reach rank $r$ (by (i), no node of rank $r$ is a descendant of
another), each of size at least $2^r$ by (ii), so there are at most $n/2^r$ of them. (iv) Without
compression a root's rank equals its tree's height, and (ii) gives $r \le \log_2 n$. ∎

Facts (i) and (iii) survive path compression unchanged, because compression never changes ranks and
only replaces a node's parent by a proper ancestor, whose rank is larger still. The next proof uses
only those two facts.

### Adding path compression: O(log* n) amortised

**Theorem 2 (Hopcroft and Ullman, 1973).** With union by rank and path compression, any sequence of
$m$ operations, including the $n$ initial singletons, costs $O((m + n)\log^* n)$.

*Proof.* A union is two finds plus $O(1)$, so count the pointer steps of finds: each step goes from a
node $x$ to its parent $p(x)$. Partition ranks into **blocks**: block 0 is $\{0, 1\}$, and block $j$
is $\{k_{j-1} + 1, \dots, k_j\}$ with $k_0 = 1$ and $k_j = 2^{k_{j-1}}$. Ranks are at most $\log_2 n$,
so there are at most $\log^* n + 1$ blocks.

Charge each step $x \to p(x)$ of a find as follows. If $p(x)$ is the root, or $p(x)$'s rank lies in a
*later* block than $x$'s, charge the step to the find itself. By (i) ranks increase along the path, so
at most $\log^* n + 1$ steps of one find move to a later block, plus one step to the root: each find
pays $O(\log^* n)$.

Otherwise, charge the step to the node $x$. After this find, compression gives $x$ the root as its
parent, whose rank is larger than $p(x)$'s old rank: every charge to $x$ strictly increases its
parent's rank. Once $x$ is not a root, its own rank $r$ is fixed, in some block $j$, and $x$ is charged
only while its parent's rank is in the same block, at most $k_j - r < k_j$ times. By (iii) the
number of nodes with rank in block $j$ is at most $\sum_{r > k_{j-1}} n/2^r \le n/2^{k_{j-1}} = n/k_j$.
So block $j$'s nodes absorb at most $(n/k_j)\cdot k_j = n$ charges in total, and all blocks together
$O(n\log^* n)$. Adding the two kinds of charge gives $O((m + n)\log^* n)$. ∎

$\log^* n \le 5$ for $n \le 2^{65536}$, already "constant in practice". The truth is even smaller.

### The inverse-Ackermann bound

**Theorem 3 (Tarjan, 1975).** With union by rank and path compression, $m \ge n$ operations take
$O(m\,\alpha(n))$ time, and there are sequences on which they take $\Omega(m\,\alpha(n))$.

The proof refines the block argument: instead of the tower blocks $k_j = 2^{k_{j-1}}$, it measures
how far each node's rank is from its parent's by the level $k$ of the Ackermann hierarchy that the
gap reaches, and a potential function (CLRS ch. 19) charges each find $O(\alpha(n))$ and each node
a total that telescopes. The values show why $\alpha$ is "at most 4": $A_0(1) = 2$, $A_1(1) = 3$,
$A_2(1) = 7$, $A_3(1) = 2047$, and $A_4(1) = A_3(2047)$, which exceeds $2^{2048} \approx 10^{617}$. So
$\alpha(n) \le 4$ for every $n < A_4(1)$.

**Theorem 4 (Fredman and Saks, 1989).** In the cell-probe model, with cells of $O(\log n)$ bits, any
data structure for union–find needs $\Omega(\alpha(m, n))$ amortised time per operation.

So the two-line heuristics are not just good engineering: they are optimal among all possible
structures, up to a constant.

### What union–find can and can't do

It supports only merging. Splitting sets, or deleting an edge and asking whether its ends are still
connected (**fully dynamic connectivity**), needs much heavier machinery, polylogarithmic amortised
time at best. Union–find also answers only "same set?", not "by what path?". When edges arrive and
never leave, though, it is the tool: Kruskal's algorithm, incremental connected components,
offline least common ancestors (Tarjan's algorithm), cycle detection, image segmentation by merging
similar neighbouring pixels, and **unification** in type inference, where "these two type variables
must be equal" is a `union`.

### A random graph's giant component

Union random pairs of $n = 10^5$ items, $m$ times. The sim counts components: at $m = 0.3n$ the
largest has 41 items; at $m = 0.5n$ (average degree 1) 1,477; at $m = 0.7n$ more than half of all
items, 51,308. This is the Erdős–Rényi phase transition: a giant component appears when the average
degree passes 1, exactly as a branching process becomes supercritical. Union–find makes the
experiment take a fraction of a second.

## 8. Pitfalls

- **Linking non-roots.** `parent[a] = b` instead of `parent[find(a)] = find(b)` corrupts the forest.
- **Recursive find on deep trees.** A recursive compression in Python hits the recursion limit on a degenerate tree built before compression; write it iteratively (two passes, or path halving).
- **Forgetting the equal-rank increment**, or increasing the rank of the wrong root: heights then grow linearly.
- **Expecting deletions.** Union–find can't undo a union. For offline problems, process deletions in reverse as insertions; otherwise use a dynamic-connectivity structure.
- **Using it when a single graph search will do.** If all edges are known up front and you need components once, BFS or DFS is just as fast and simpler.

## 9. Simulation

[`sims/union_find.py`](/computing/data-structures/union-find/sims/union_find/) implements a counting
union–find with each heuristic switchable; replays the chain sequence for $n = 2000$ with all four
combinations (3,998,000 steps with neither heuristic, 2,000 with union by rank); builds the
worst case for union by rank at $n = 2^{10}$ and $2^{16}$ (height exactly $\log_2 n$); measures pointer
steps per operation on $2n$ random operations up to $n = 10^6$; computes $A_k(1)$ for $k \le 3$; runs
Kruskal's algorithm on the example of §4(c); and counts the components of random graphs as edges are
added.

## 12. Connections

- **← <Ref to="computing/data-structures/trees-and-search-trees">trees</Ref>:** each set is a rooted tree stored by parent pointers.
- **← <Ref to="computing/data-structures/amortised-analysis">amortised analysis</Ref>:** the bounds hold over sequences, proved by charging and potentials.
- **→ <Ref to="computing/algorithms/minimum-spanning-trees">minimum spanning trees</Ref>:** Kruskal's algorithm is sorting plus union–find.
- **→ <a href="/computing/algorithms/graph-search/">graph search</a>:** the alternative for static graphs, and the tool when you need paths.
- **→ <a href="/math/probability/random-graphs/">random graphs</a>:** the giant component that the sim's experiment finds.

## Further reading

- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms* (4th ed.), ch. 19: disjoint-set forests and the full $O(m\,\alpha(n))$ proof.
- Sedgewick and Wayne, *Algorithms* (4th ed.), §1.5: quick-find, quick-union and weighted quick-union with path compression, measured.
- Tarjan, "Efficiency of a good but not linear set union algorithm" (1975): the inverse-Ackermann bound.
- Seidel and Sharir, "Top-down analysis of path compression" (2005): a short, modern proof of the $O(m\,\alpha(n))$ bound.

# Heaps and priority queues

The tour built a structure that answers one question fast, "what is the smallest item?", while
items keep arriving and leaving. This text defines the priority-queue interface, proves the binary
heap's operations correct and logarithmic, proves the linear-time build exactly, shows why no
comparison-based priority queue can beat $O(\log n)$, and sketches the heaps used inside graph
algorithms.

Notation: a heap holds $n$ keys in an array `a[0..n-1]`; heights and depths count **edges** in this
chapter (the root has depth 0, a leaf has height 0), so a heap's height is $\lfloor\log_2 n\rfloor$.

## 1. Hook: the 10 largest of a billion

A log has a billion response times and you want the ten slowest. Sorting costs about $30$ billion
comparisons and needs all the data in memory. Instead, keep a min-heap of the ten largest seen so
far: each new value is compared with the heap's minimum, and only if it is larger does it replace
it, at a cost of $\log_2 10 \approx 3$ more comparisons. Most values are rejected by one comparison,
and the expected number of replacements is only $10\ln(10^9/10) \approx 184$. One pass, ten numbers of
memory, about a billion comparisons. Priority queues turn "sort everything" into "keep what you need".

## 2. Intuition: a tournament bracket

Think of a knockout tournament. Each match sends the better player up a round, so the champion sits
at the top, and every player beat everyone below them on their side of the bracket. That's heap
order: each parent is at least as good as its children. It says nothing about players in different
branches, so the bracket is far from a full ranking, and that is why it is cheap to maintain.

When the champion leaves, only the matches along one path need replaying: put someone new at the
top and let them lose their way down to where they belong (sift down). When a newcomer arrives,
seed them at the bottom and let them win their way up (sift up). Either way it is one path of
$\log_2 n$ matches.

The picture's limit: a real bracket has players only at the leaves. A heap stores an item in every
node, which is why it fits in exactly $n$ array slots.

## 3. Definitions

**Priority queue.** An abstract data type holding items with keys, supporting `insert(x)`,
`min()` (return a smallest item), `extract_min()` (remove and return it), and often
`decrease_key(x, k)` (lower $x$'s key to $k$) and `build(items)`. A max-priority queue is the same
with largest in place of smallest.

**Complete binary tree.** A binary tree whose levels are all full except possibly the last, which is
filled from the left. Stored level by level in an array, node $i$ has children $2i + 1$ and $2i + 2$
(when $< n$) and parent $\lfloor(i - 1)/2\rfloor$.

**Binary min-heap.** An array `a[0..n-1]` whose complete-tree view satisfies **heap order**:
`a[parent(i)] <= a[i]` for every $i \ge 1$.

**Sift up** at $i$: while $i > 0$ and `a[i] < a[parent(i)]`, swap them and move $i$ to the parent.

**Sift down** at $i$: let $m$ be the index of the smallest of `a[i]` and its children; if $m \ne i$,
swap `a[i]` and `a[m]` and continue at $m$.

**Operations.** `insert(x)`: append $x$, sift up from the end. `extract_min()`: save `a[0]`, move
`a[n-1]` to index 0, shrink, sift down from 0. `decrease_key(i, k)`: set `a[i] = k`, sift up from $i$
(this needs the item's position, kept in a separate index map). `build`: **heapify**, sift down at
$i = \lfloor n/2\rfloor - 1, \dots, 1, 0$.

**Heapsort.** Build a max-heap; then for $j = n - 1$ down to 1, swap `a[0]` with `a[j]` and sift down
at 0 in the heap `a[0..j-1]`.

## 4. Worked examples

### (a) Heapify by hand

Heapify `[41, 7, 33, 18, 2, 25, 9, 60, 12, 5, 47, 30, 14, 3, 20]` ($n = 15$, internal nodes 0–6).

- $i = 6$ (9; children 3, 20): swap with 3. $i = 5$ (25; children 30, 14): swap with 14. $i = 4$ (2; children 5, 47): fine. $i = 3$ (18; children 60, 12): swap with 12.
- $i = 2$ (33; children 14, 3): swap with 3, then at index 6 (33; children 9, 20): swap with 9.
- $i = 1$ (7; children 12, 2): swap with 2, then at index 4 (7; children 5, 47): swap with 5.
- $i = 0$ (41; children 2, 3): swap with 2, then at 1 (41; children 12, 5): swap with 5, then at 4 (41; children 7, 47): swap with 7.

Result `[2, 5, 3, 12, 7, 14, 9, 60, 18, 41, 47, 30, 25, 33, 20]`, after 22 comparisons. Theorem 2
below says heapify never needs more than $2(n - \nu(n)) = 2(15 - 4) = 22$, where $\nu(n)$ counts the
1 bits of $n$: this input hits the bound exactly.

### (b) Extract-min

From the heap in (a), extract-min returns 2 and moves the last key, 20, to the root; the heap now
has 14 keys. Sift down: at the root, the children are 5 and 3; 3 is smaller and less than 20, so
swap (20 moves to index 2). There the children are 14 and 9; swap with 9 (20 moves to index 6).
Index 6 has only one child left, 33 at index 13, which is larger, so stop. Result
`[3, 5, 9, 12, 7, 14, 20, 60, 18, 41, 47, 30, 25, 33]`: two swaps and five comparisons, within the
height bound $\lfloor\log_2 14\rfloor = 3$ levels.

### (c) A running median

Keep the smaller half of the numbers in a max-heap `lo` and the larger half in a min-heap `hi`,
with `len(lo)` equal to `len(hi)` or one more. Insert into `lo` if the number is at most `lo`'s top,
else into `hi`, then move one top across if the sizes drift apart. The median is `lo`'s top. Each
step is $O(\log n)$. For 5, 15, 1, 3, 8, 7, 9, 10, 20, 2 the medians are 5, 5, 5, 3, 5, 5, 7, 7, 8, 7.

## 5. Faded example

Show that the $k$ largest of $n$ distinct numbers in random order cause about $k\ln(n/k)$ heap
replacements in the one-pass top-$k$ algorithm.

1. The $i$-th number (for $i > k$) causes a replacement exactly when it is among the $k$ largest of the first $\underline{\quad}$ numbers.
2. In a random order, that happens with probability $\underline{\quad}$.
3. By linearity of expectation, the expected number of replacements is $\sum_{i=k+1}^n \underline{\quad} = k(H_n - H_k) \approx \underline{\quad}$.

<details><summary>Answers</summary>

1. $i$. 2. $k/i$, since each of the first $i$ numbers is equally likely to have any rank among them. 3. $k/i$; $k\ln(n/k)$. For $k = 10$ and $n = 10^6$ that is about 115 (the sim's run: 98). So the algorithm costs $n + O(k\log k\log(n/k))$ comparisons in expectation, nearly one per item.

</details>

## 6. Quick checks

1. What are the possible positions of the second-smallest key in a min-heap?
2. Why must `decrease_key` sift up, never down?
3. A max-heap stores 50, 30, 40, 10, 20, 35. Is it valid?
4. Why is heapsort not stable?

<details><summary>Answers</summary>

1. Index 1 or 2. Its parent must be $\le$ it, and the only key $\le$ it is the minimum, at the root, so it is a child of the root.
2. Lowering a key can only break heap order with its parent (its children were already $\ge$ the old, larger key).
3. Index 2 (40) has child index 5 (35): fine; index 1 (30) has children 10, 20: fine; root 50 ≥ 30, 40. Valid.
4. Swapping the root to the end jumps equal keys past each other in ways that depend on the heap's shape, not their original order.

</details>

## 7. Theory

### Correctness

**Theorem 1.** Insert, extract-min and decrease-key preserve the heap and run in $O(\log n)$ time;
min is $O(1)$.

*Proof.* Sift up maintains the invariant "heap order holds everywhere except possibly between $i$
and its parent". Swapping a too-small `a[i]` with its parent $p$ fixes that edge; the new `a[p]` is
smaller than the old one, so $p$'s other child is still fine, and the only possible violation moves
to $p$ and its parent. When it stops (root reached or parent smaller), there is no violation. Sift
down is symmetric, with the invariant "order holds everywhere except possibly between $i$ and its
children"; swapping with the *smaller* child $m$ makes `a[i]` the smallest of the three, so both
edges below $i$ are fine. Each step moves one level along a path of length at most
$\lfloor\log_2 n\rfloor$, with at most two comparisons per level. ∎

### Heapify is linear, exactly

**Theorem 2.** Heapify builds a heap with at most $2(n - \nu(n)) < 2n$ comparisons and at most
$n - \nu(n)$ swaps, where $\nu(n)$ is the number of 1 bits in $n$'s binary expansion.

*Proof.* Correctness: processing $i$ from the last internal node down to 0, when $i$ is sifted down
its two subtrees are already heaps (their roots have larger indices), so sift down makes $i$'s subtree
a heap. Cost: sifting down at $i$ takes at most $h(i)$ swaps and $2h(i)$ comparisons, where $h(i)$ is
the height of node $i$ (the length of its leftmost downward path, the longest in a complete tree).
So the cost is at most $\sum_i h(i)$, and we claim $\sum_i h(i) = n - \nu(n)$.

Write $S(n) = \sum_i h(i)$ and induct on $n$. Appending a node at index $n$ (making $n + 1$ nodes)
adds a leaf of height 0 and increases by 1 the height of exactly those ancestors whose leftmost path
it extends. The new node is on the leftmost path of
its ancestor $\lfloor(n+1)/2^t\rfloor - 1$ exactly when $n + 1$ is divisible by $2^t$, so the sum rises
by $t_2(n + 1)$, the number of trailing zeros of $n + 1$. And $\nu(n) + 1 - \nu(n + 1) = t_2(n + 1)$,
since adding 1 turns $t_2(n+1)$ trailing 1s into 0s and one 0 into a 1. So
$S(n + 1) - S(n) = 1 - (\nu(n + 1) - \nu(n))$, and with $S(1) = 0 = 1 - \nu(1)$ we get
$S(n) = n - \nu(n)$. ∎

The cruder bound most books give: at most $\lceil n/2^{h+1}\rceil$ nodes have height $h$, so the total
is $\sum_h h\lceil n/2^{h+1}\rceil = O(n\sum_h h/2^{h+1}) = O(n)$, since $\sum_{h\ge1}h/2^{h+1} = 1$.

By contrast, inserting the keys one by one costs up to $\sum_i\lfloor\log_2(i + 1)\rfloor = \Theta(n\log n)$
when every new key is a new minimum (descending order for a min-heap). The sim measures
$0.88\,n\log_2 n$ comparisons for that order at $n = 10^5$, against $1.88n$ for heapify.

### Heapsort

**Theorem 3.** Heapsort sorts in place with $O(n\log n)$ comparisons in the worst case.

*Proof.* Heapify is $O(n)$. Each of the $n - 1$ extractions is a sift down in a heap of at most $n$
keys, $O(\log n)$. Invariant: after $k$ extractions, `a[n-k..n-1]` holds the $k$ largest keys in
sorted order and `a[0..n-k-1]` is a max-heap of the rest. ∎

It is optimal up to a constant: the sim counts $1.82\,n\log_2 n$ comparisons at $n = 10^5$, against
$\log_2 n! \approx n\log_2 n - 1.44n$ for any comparison sort. Floyd's variant, which sifts the hole
all the way down along the smaller children and then sifts the moved key back up, saves most of the
factor 2.

### No priority queue beats log n

**Theorem 4.** In the comparison model, any priority queue has some sequence of $n$ inserts and $n$
extract-mins costing $\Omega(n\log n)$ comparisons, so the amortised cost of insert or extract-min
is $\Omega(\log n)$.

*Proof.* Inserting $n$ keys and extracting them all outputs them sorted, so the sequence is a
comparison sort, which needs $\log_2 n! = \Omega(n\log n)$ comparisons in the worst case. ∎

So structures that make insert $O(1)$ (Fibonacci heaps, pairing heaps) must make extract-min
$\Omega(\log n)$ amortised, and they do. What they buy is cheap `decrease_key`, which is not limited
by the theorem.

### Heaps in graph algorithms

Dijkstra's algorithm does $n$ inserts, $n$ extract-mins and up to $m$ decrease-keys on a graph with
$n$ vertices and $m$ edges.

| Priority queue | insert | extract-min | decrease-key | Dijkstra |
|---|---|---|---|---|
| unsorted array | $O(1)$ | $O(n)$ | $O(1)$ | $O(n^2)$ |
| binary heap | $O(\log n)$ | $O(\log n)$ | $O(\log n)$ | $O((n + m)\log n)$ |
| $d$-ary heap | $O(\log_d n)$ | $O(d\log_d n)$ | $O(\log_d n)$ | $O((nd + m)\log_d n)$ |
| Fibonacci heap | $O(1)$ am. | $O(\log n)$ am. | $O(1)$ am. | $O(m + n\log n)$ |

For dense graphs ($m \approx n^2$) the plain array is best among the first two; a $d$-ary heap with
$d \approx m/n$ balances the terms and gets $O(m\log_{m/n}n)$. Fibonacci heaps give the best bound,
but their pointer-heavy nodes and large constants make binary or 4-ary heaps faster in practice;
many implementations skip `decrease_key` entirely and insert a duplicate entry, ignoring stale ones
when they are extracted, at the cost of a heap of size $O(m)$.

### Going deeper: Fibonacci heaps in one paragraph

A Fibonacci heap is a collection of heap-ordered trees with a pointer to the smallest root. Insert
adds a one-node tree; extract-min removes the minimum root, adds its children as roots, and then
**consolidates**, linking roots of equal degree until all degrees differ. Decrease-key cuts the node
from its parent and makes it a root, and a node that loses a second child is cut too (**cascading
cuts**). The marking rule guarantees that a node of degree $d$ has at least $F_{d+2} \ge \varphi^d$
descendants, so degrees are $O(\log n)$; a potential of (number of roots) + 2·(number of marked
nodes) pays for the consolidation and the cascades, which is where the amortised bounds come from
(<a href="/computing/data-structures/amortised-analysis/">amortised analysis</a>).

## 8. Pitfalls

- **Off-by-one in the index formulas.** Children $2i + 1, 2i + 2$ for 0-based arrays; $2i, 2i + 1$ for 1-based. Mixing them silently breaks heap order.
- **Python's `heapq` is a min-heap only.** For a max-heap, push negated keys or tuples `(-priority, item)`.
- **Ties in tuples.** `heapq` compares `(priority, item)` tuples element by element; if priorities tie and items aren't comparable, it raises. Add a counter: `(priority, count, item)`.
- **Decrease-key without a position map.** You can't find an item in a heap faster than $O(n)$; keep a dict from item to index, or use lazy deletion.
- **Expecting sorted output from iterating a heap.** The array is only heap-ordered. Extract repeatedly or sort.

## 9. Simulation

[`sims/heaps.py`](/computing/data-structures/heaps-and-priority-queues/sims/heaps/) implements a
counting binary heap; replays the heapify of §4(a) (22 comparisons); compares heapify with
one-by-one insertion for $n$ up to $10^5$; checks $\sum_h h/2^{h+1} = 1$; counts heapsort's
comparisons against $\log_2 n!$; runs top-10 of a million against $k\ln(n/k)$; computes the running
medians of §4(c); merges eight sorted lists with `heapq.merge`; and tabulates $d$-ary heap heights.

## 12. Connections

- **← <Ref to="computing/data-structures/trees-and-search-trees">trees</Ref>:** a heap is a complete binary tree with a weaker order than a BST.
- **→ <Ref to="computing/algorithms/graph-search">graph search</Ref>:** Dijkstra's algorithm, and A*, are driven by a priority queue.
- **→ <a href="/computing/algorithms/sorting-and-search/">sorting</a>:** heapsort, and the comparison lower bound that also limits priority queues.
- **→ <a href="/computing/algorithms/minimum-spanning-trees/">minimum spanning trees</a>:** Prim's algorithm uses a priority queue just like Dijkstra's.
- **→ <a href="/computing/algorithms/greedy-algorithms/">greedy algorithms</a>:** Huffman coding repeatedly merges the two lightest trees from a priority queue.

## Further reading

- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms* (3rd ed.), ch. 6 (heaps, heapsort, build-heap in $O(n)$) and ch. 19 (Fibonacci heaps).
- Sedgewick and Wayne, *Algorithms* (4th ed.), §2.4: priority queues, index priority queues and applications.
- Fredman and Tarjan, "Fibonacci heaps and their uses in improved network optimization algorithms" (1987).
- The Python `heapq` documentation, "Theory" section: heaps explained as tournaments, and their use in external sorting.

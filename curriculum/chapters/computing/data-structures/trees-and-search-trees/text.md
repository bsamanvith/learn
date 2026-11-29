# Trees and balanced search trees

The tour argued that one structure can keep keys sorted and still insert and delete cheaply, as
long as its height stays near $\log_2 n$. This text defines binary search trees and their operations,
proves what height random insertion gives, proves the height bounds for AVL and red–black trees,
and derives the B-tree bound that makes database indexes fast.

Notation: $n$ keys; the **height** $h$ of a tree counts the *nodes* on its longest root-to-leaf path
(an empty tree has height 0, a single node height 1); the **depth** of a node counts the nodes from
the root to it (the root has depth 1), so a search for it makes exactly that many comparisons.

## 1. Hook: two ways to fill the same tree

Insert the keys 1 to 1,000 into a plain binary search tree in random order, and the tree's height
comes out around 21, with an average search of about 12 comparisons. Insert the same keys in sorted
order and the height is 1,000, with an average search of 500.5 comparisons: a linked list with
extra steps. Same keys, same code, 40 times slower, and sorted input is not rare (timestamps,
auto-incremented ids). Balanced trees exist to make the input order irrelevant.

## 2. Intuition: binary search, frozen into pointers

Binary search on a sorted array compares with the middle element and recurses on one half. Draw
every middle element it might ever look at: the overall middle at the top, the middles of the two
halves below it, and so on. That drawing is a perfectly balanced binary search tree. A BST is binary
search whose choice of "middles" was decided by the insertion history, stored as nodes and pointers
so that inserting a key changes a few pointers instead of shifting half an array.

When the history is kind (random order), the stored middles are close to real middles and the tree
is about $1.39\log_2 n$ deep on average. When it is unkind (sorted order), every "middle" is an end
and the tree is a path. Balancing re-chooses middles locally, with rotations, whenever a part of the
tree gets lopsided.

The picture's limit: keeping the tree *perfectly* balanced would cost $\Theta(n)$ per insert in the
worst case. Balanced trees accept height within a constant factor of $\log_2 n$, which can be
maintained with $O(\log n)$ work.

## 3. Definitions

**Binary tree.** Either empty, or a root node with a left and a right subtree that are binary
trees. A node with no children is a **leaf**.

**Traversals.** Pre-order: visit the node, then traverse left, then right. In-order: left, node,
right. Post-order: left, right, node. Level-order: by depth, using a queue.

**Binary search tree (BST).** A binary tree with a key in each node such that for every node $v$,
every key in $v$'s left subtree is less than $v$'s key, and every key in its right subtree is
greater (for duplicate keys, pick one side consistently, or store a count).

**Operations.** `search(k)`: from the root, stop if the key equals $k$, else go left if $k$ is
smaller, right if larger, failing at an empty subtree. `insert(k)`: search, and put a new leaf where
the search failed. `min`/`max`: follow left/right pointers to the end. `successor(v)`: the minimum of
$v$'s right subtree if it is non-empty, else the nearest ancestor whose left subtree contains $v$.
`delete(v)`: if $v$ has at most one child, splice it out, replacing it by its child; otherwise copy
its successor's key into $v$ and delete the successor (which has no left child).

**Rotation.** For a node $y$ with left child $x$, where $x$ has subtrees $A$, $B$ and $y$ has right
subtree $C$, a **right rotation** at $y$ makes $x$ the subtree root, with left subtree $A$ and right
child $y$, whose subtrees are $B$ and $C$. A **left rotation** is the inverse. Both change $O(1)$
pointers.

**AVL tree.** A BST in which, at every node, the heights of the two subtrees differ by at most 1.

**Red–black tree.** A BST whose nodes are coloured red or black so that the root is black, a red
node has no red child, and every path from a node down to an empty subtree passes the same number
of black nodes (its **black-height**).

**B-tree of minimum degree $t \ge 2$.** A search tree whose nodes hold sorted keys, an internal node
with $j$ keys having $j + 1$ children separated by those keys; every node except the root holds
between $t - 1$ and $2t - 1$ keys (the root between 1 and $2t - 1$), and all leaves are at the same
depth.

## 4. Worked examples

### (a) Building a tree and traversing it

Insert 8, 3, 10, 1, 6, 14, 4, 7, 13 into an empty BST. 8 is the root; 3 goes left; 10 right; 1 left
of 3; 6 right of 3; 14 right of 10; 4 left of 6; 7 right of 6; 13 left of 14. Height 4. Traversals:

- pre-order: 8, 3, 1, 6, 4, 7, 10, 14, 13;
- in-order: 1, 3, 4, 6, 7, 8, 10, 13, 14 (sorted, as promised);
- post-order: 1, 4, 7, 6, 3, 13, 14, 10, 8.

The pre-order sequence determines the tree: re-inserting it into an empty BST rebuilds it exactly,
which is how a BST is saved to a file.

### (b) Deleting a node with two children

Delete 3 from the tree in (a). It has two children, so find its successor: the minimum of its right
subtree $\{6, 4, 7\}$, which is 4. Copy 4 into 3's node and delete the old 4, a leaf. The in-order
sequence loses exactly the 3: 1, 4, 6, 7, 8, ….

### (c) An AVL insertion with a double rotation

Insert 10, 20, 15 into an empty AVL tree. After 10 and 20 the root 10 has subtree heights 0 and 1.
Inserting 15 (right of 10, left of 20) makes them 0 and 2: unbalanced, and 15 went into the *inner*
subtree of 20 (the right child's left subtree). A single left rotation at 10 would leave 15 still
lopsided, so first rotate right at 20 (making 15 the right child of 10 with right child 20), then left
at 10. Result: 15 at the root with children 10 and 20, height 2. When the new key lands in an outer
subtree (left–left or right–right), one rotation suffices.

## 5. Faded example

Show that a B-tree with minimum degree $t$ and height $h$ (counting edges from the root to a leaf)
holds at least $2t^h - 1$ keys.

1. The root has at least 1 key, hence at least $\underline{\quad}$ children.
2. Every other internal node has at least $t - 1$ keys and so at least $\underline{\quad}$ children; so at depth $i \ge 1$ there are at least $\underline{\quad}$ nodes.
3. Summing keys: $n \ge 1 + (t - 1)\sum_{i=1}^h \underline{\quad} = \underline{\quad}$.

<details><summary>Answers</summary>

1. 2. 2. $t$; $2t^{i-1}$. 3. $2t^{i-1}$; $1 + 2(t - 1)\frac{t^h - 1}{t - 1} = 2t^h - 1$. So $h \le \log_t\frac{n + 1}{2}$: for $n = 10^9$ and $t = 500$, $h \le 3.22$, so $h \le 3$ and a search reads at most 4 nodes.

</details>

## 6. Quick checks

1. In a BST, where is the successor of a node that has no right child?
2. Is a red–black tree always an AVL tree? Is an AVL tree always colourable as a red–black tree?
3. Why does deletion by successor-swap preserve the BST property?
4. What does a rotation change about the in-order sequence?

<details><summary>Answers</summary>

1. It is the nearest ancestor $u$ such that the node lies in $u$'s left subtree: walk up until you arrive from a left child. If there is none, the node is the maximum.
2. No: red–black trees can have sibling heights differing by more than 1 (up to a factor of 2). Yes: every AVL tree can be coloured to satisfy the red–black rules, so AVL trees are the more strictly balanced family.
3. The successor $s$ is the smallest key greater than $v$'s, so putting it at $v$ keeps everything in $v$'s left subtree smaller and everything in its right subtree (minus $s$) larger.
4. Nothing: $A\,x\,B\,y\,C$ reads the same before and after. Only depths change.

</details>

## 7. Theory

### Height bounds and traversal

**Theorem 1.** A binary tree of height $h$ has at most $2^h - 1$ nodes, so a binary tree with $n$
nodes has height at least $\lceil\log_2(n + 1)\rceil$. Any traversal visits each node once in $O(n)$.

*Proof.* Depth $d$ holds at most $2^{d-1}$ nodes (induction: each node has at most two children), so
$n \le \sum_{d=1}^h 2^{d-1} = 2^h - 1$. A traversal does $O(1)$ work per node and per empty subtree,
and a binary tree with $n$ nodes has $n + 1$ empty subtrees. ∎

**Theorem 2.** In-order traversal of a BST lists its keys in increasing order, and `search`,
`insert`, `delete`, `min`, `max` and `successor` are correct and take $O(h)$ time.

*Proof (in-order).* Induction on the tree: in-order lists the left subtree sorted (induction), then
the root, which exceeds all of them, then the right subtree sorted, all of which exceed the root.
Each operation follows one root-to-leaf path (successor may go down one path and then up another),
doing $O(1)$ work per node, so $O(h)$. ∎

### Random BSTs are shallow on average

Insert a uniformly random permutation of $n$ distinct keys. Building the tree compares each key with
every ancestor it passes, which is exactly the comparisons quicksort makes when the pivot of each
subarray is its first element: the root is the first pivot, its subtrees are the two partitions.

**Theorem 3.** In a BST built from a uniformly random permutation, the expected average node depth
is $2(1 + 1/n)H_n - 3 \approx 2\ln n \approx 1.386\log_2 n$, where $H_n = \sum_{i\le n}1/i$.

*Proof.* The sum of the depths minus $n$ is the total number of comparisons made while building,
which equals quicksort's comparison count on the same permutation, whose expectation is
$2(n + 1)H_n - 4n$ (proved in <a href="/computing/algorithms/sorting-and-search/">sorting and searching</a>
by summing $\Pr[i \text{ and } j \text{ are compared}] = 2/(j - i + 1)$). So the expected average depth is
$1 + (2(n + 1)H_n - 4n)/n = 2(1 + 1/n)H_n - 3$. ∎

For $n = 1000$: 11.99, against $\log_2 1000 \approx 10$ for a perfect tree. The sim measures 11.86.
The expected *height* is also logarithmic, about $4.311\ln n$ for large $n$ (Reed, 2003), though the
approach is slow: the sim measures $3.41\ln n$ at $n = 10^5$. Random order is great when you get it;
balancing is for when you can't count on it.

### AVL trees

**Theorem 4 (Adelson-Velsky and Landis, 1962).** An AVL tree of height $h$ has at least
$F_{h+2} - 1$ nodes ($F$ the Fibonacci numbers), so $h < 1.4405\log_2(n + 2) - 0.3277$.

*Proof.* Let $N(h)$ be the fewest nodes in an AVL tree of height $h$. $N(1) = 1$, $N(2) = 2$. A
minimal tree of height $h \ge 3$ has a root, one subtree of height $h - 1$ and, to be as small as
possible while balanced, one of height $h - 2$, each itself minimal: $N(h) = N(h-1) + N(h-2) + 1$.
So $N(h) + 1$ satisfies the Fibonacci recurrence with $N(1) + 1 = 2 = F_3$ and $N(2) + 1 = 3 = F_4$,
giving $N(h) = F_{h+2} - 1$. Using $F_m > \varphi^m/\sqrt5 - 1$ with $\varphi = (1 + \sqrt5)/2$:
$n + 2 \ge F_{h+2} + 1 > \varphi^{h+2}/\sqrt5$, so $h + 2 < \log_\varphi(\sqrt5(n + 2))$, which is
$h < \log_\varphi 2\cdot\log_2(n + 2) + \log_\varphi\sqrt5 - 2 = 1.4405\log_2(n + 2) - 0.3277$. ∎

**Insertion.** Insert as in a BST, then walk back up updating heights. At the first node $z$ whose
balance becomes $\pm2$, the new key went into one of four places relative to $z$'s taller child:
left–left or right–right (one rotation at $z$), or left–right or right–left (a rotation at the child,
then at $z$). After the fix, $z$'s subtree has the same height as before the insertion, so no
ancestor is affected: **one rebalancing (one or two rotations) per insert**. Deletion may need a
rotation at every level, $O(\log n)$ of them, still $O(\log n)$ time.

The sim inserts $10^5$ keys: in sorted order the AVL tree reaches height 17, the minimum possible,
with one rotation per insert; in random order height 20 with 0.70 rotations per insert, against a
worst-case bound of 23.6.

### Red–black trees

**Theorem 5.** A red–black tree with $n$ nodes has height at most $2\log_2(n + 1)$.

*Proof.* By induction, a subtree rooted at a node of black-height $b$ contains at least $2^b - 1$
nodes (each child has black-height at least $b - 1$). No red node has a red child, so at least half
the nodes on any root-to-leaf path are black: the root's black-height is at least $h/2$. Hence
$n \ge 2^{h/2} - 1$, i.e. $h \le 2\log_2(n + 1)$. ∎

Red–black trees are less tightly balanced than AVL trees (a factor 2 against 1.44) but need at most
two rotations per insert and three per delete, plus recolourings, which is why most standard
libraries (C++ `std::map`, Java `TreeMap`, the Linux kernel's scheduler) use them. A red–black tree
is a binary encoding of a 2–3–4 tree, a B-tree with $t = 2$: merge each black node with its red
children and you get nodes of 1–3 keys with all leaves at one depth.

### B-trees and the cost model that matters

In the **external-memory model**, data moves between a fast memory of size $M$ and a slow one in
blocks of $B$ items, and the cost is the number of block transfers. A binary tree with one key per
node pays one transfer per level, $\log_2 n$ of them. A B-tree with $t \approx B/2$ pays one per level
of a tree of height $\log_t\frac{n+1}{2}$ (§5), so $O(\log_B n)$ transfers, a factor $\log_2 B$ fewer:
about 9× fewer for $B = 512$.

Search does a binary (or linear) search inside each node. Insert goes to a leaf; a full node
($2t - 1$ keys) is split around its median key, which moves up into the parent. Splitting full nodes
on the way down guarantees the parent has room, so one downward pass suffices. The tree grows in
height only when the root splits, which is why all leaves stay at one depth. Deletion borrows from
or merges with a sibling to keep at least $t - 1$ keys.

A **B+-tree** keeps all records in the leaves and only separator keys in internal nodes (so more of
them fit per page) and links the leaves into a list, so a range query is one search plus a
sequential scan. Database indexes, and file systems such as NTFS, Btrfs and APFS, use B+-tree
variants.

### Going deeper: what else balances

**Treaps** give each key a random priority and keep heap order on priorities: the result has the
shape of a random BST whatever the insertion order, height $O(\log n)$ in expectation. **Splay
trees** (Sleator and Tarjan) do no explicit balancing, moving each accessed key to the root by
rotations, and achieve $O(\log n)$ amortised time per operation, proved with the potential method in
<a href="/computing/data-structures/amortised-analysis/">amortised analysis</a>. **Skip lists** reach
the same expected bounds with random levels of linked lists instead of a tree.

## 8. Pitfalls

- **Trusting a plain BST with real data.** Sorted, nearly sorted or repeated insert patterns make it a list. Use a balanced tree or shuffle first.
- **Recursive traversals on deep trees.** A degenerate tree of $10^5$ nodes overflows Python's (or C's) stack; traverse iteratively with an explicit stack.
- **Forgetting to update heights or sizes** after rotations. Rotations change the subtrees of exactly two nodes; recompute the lower one first.
- **Duplicates.** Decide a rule (always right, or a count per node) or `delete` and range queries go wrong.
- **Using a tree where a hash table or sorted array would do.** Pointer-based trees have poor cache locality; if you don't need order, hash; if the data is static, sort an array.

## 9. Simulation

[`sims/search_trees.py`](/computing/data-structures/trees-and-search-trees/sims/search_trees/) builds
the tree of §4(a) and prints its three traversals; measures average depth and height of random BSTs
for $n$ up to $10^5$ against Theorem 3; builds a plain BST from sorted keys (height 1,000); builds AVL
trees from sorted and random keys, checking the AVL invariant and in-order output and counting
rotations against Theorem 4; tabulates the fewest nodes of an AVL tree of each height against
$F_{h+2} - 1$; and evaluates the B-tree height bound for $n = 10^6$ and $10^9$.

## 12. Connections

- **← <Ref to="computing/data-structures/arrays-and-lists">arrays and lists</Ref>:** nodes and pointers, and the sorted array that a BST makes dynamic.
- **← <a href="/computing/algorithms/sorting-and-search/">sorting and searching</a>:** binary search is a balanced BST in disguise, and random BSTs are quicksort in disguise.
- **→ <a href="/computing/data-structures/heaps-and-priority-queues/">heaps</a>:** a weaker order, only parent before children, that is enough for repeated minimums.
- **→ <a href="/computing/data-structures/union-find/">union–find</a>:** trees with parent pointers only, kept shallow by a different trick.
- **→ <Ref to="computing/databases/query-processing-and-indexes">database indexes</Ref>:** B+-trees in practice.
- **→ <a href="/computing/data-structures/strings-and-tries/">tries</a>:** search trees that branch on characters instead of comparisons.

## Further reading

- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms* (4th ed.), ch. 12 (BSTs), 13 (red–black trees, all cases proved) and 18 (B-trees).
- Sedgewick and Wayne, *Algorithms* (4th ed.), §3.2–3.3: BSTs and left-leaning red–black trees through 2–3 trees.
- Knuth, *The Art of Computer Programming*, Vol. 3, §6.2.2–6.2.4: exact analyses of random BSTs, AVL trees and B-trees.
- Bayer and McCreight, "Organization and maintenance of large ordered indexes" (1972): the original B-tree paper.

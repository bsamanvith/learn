# Exercises TRE: Trees and balanced search trees

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom. Height counts nodes on the longest root-to-leaf path.

---

### TRE.1 🟢 Build and traverse
Insert 50, 30, 70, 20, 40, 60, 80, 35, 45, 65 into an empty BST. Draw it, give its height, and list its pre-, in- and post-order traversals.

### TRE.2 🟢 Delete three ways
From the tree in TRE.1, delete 20 (a leaf), then 60 (one child), then 30 (two children). Draw the tree after each.

### TRE.3 🟢 Which sequences are valid?
Searching a BST for 363, which of these sequences of visited keys are impossible? (a) 2, 252, 401, 398, 330, 344, 397, 363. (b) 925, 202, 911, 240, 912, 245, 363.

### TRE.4 🟡 Successor without parent pointers
Write `successor(root, k)` returning the smallest key greater than $k$ in $O(h)$ time, using only child pointers.

### TRE.5 🟡 Rebuild from traversals
Show that the pre-order and in-order sequences together determine a binary tree with distinct keys, and that pre-order alone determines a BST. Does post-order alone determine a binary tree?

### TRE.6 🟡 AVL by hand
Insert 1, 2, 3, 4, 5, 6, 7 into an empty AVL tree, naming each rotation. Then insert 16, 15, 14 and name the rotations.

### TRE.7 🟡 Range counting
Augment each BST node with the size of its subtree. Show how to maintain sizes through insertion and rotations, and how to answer "how many keys lie in $[a, b]$?" and "what is the $k$-th smallest key?" in $O(h)$.

### TRE.8 🟡 B-tree arithmetic
A B+-tree index uses 16 KB pages, 8-byte keys and 8-byte child pointers. Roughly how many children fit per internal node? How many levels index $10^{10}$ rows, assuming nodes are on average 70% full?

### TRE.9 🔴 Build a balanced tree from sorted keys
Give an $O(n)$ algorithm that builds a BST of minimum height from a sorted array, and prove its height is $\lceil\log_2(n+1)\rceil$.

### TRE.10 🔴 Treaps
Each key gets an independent uniform random priority, and the tree is a BST on keys and a heap on priorities (each parent's priority below its children's). Show the tree is unique for given keys and priorities, and that it has the same distribution as a BST built by inserting the keys in random order.

### TRE.11 🟣 AVL deletion needs more rotations
Show that one deletion from an AVL tree can require $\Theta(\log n)$ rotations, using the Fibonacci-shaped trees from Theorem 4.

### TRE.12 🟣 Rotations generate all trees
Prove that any BST on keys $1..n$ can be transformed into any other by at most $2n - 2$ rotations. (Hint: rotate every node onto the right spine.)

### TRE.13 🔁 Comparison lower bound for search trees
(Callback to sorting and searching.) Argue that any comparison-based structure that supports insert and an in-order listing must spend $\Omega(n\log n)$ comparisons to insert $n$ keys, so no BST can make insert $o(\log n)$ worst case.

### TRE.14 💻 Measure the heights
Insert random permutations of $1..n$ into a plain BST for $n = 10^2, 10^3, 10^4, 10^5$, 20 trials each, and record the average depth and the height. Compare with $2(1 + 1/n)H_n - 3$ and $4.311\ln n$, and explain the gap for the height.

---

## Solutions

<details><summary>TRE.1</summary>

Root 50; left 30 (children 20, 40; 40 has children 35, 45); right 70 (children 60, 80; 60 has right child 65). Height 4.
Pre: 50, 30, 20, 40, 35, 45, 70, 60, 65, 80. In: 20, 30, 35, 40, 45, 50, 60, 65, 70, 80. Post: 20, 35, 45, 40, 30, 65, 60, 80, 70, 50.
</details>

<details><summary>TRE.2</summary>

Delete 20: a leaf, so 30's left pointer becomes empty. Delete 60: its only child 65 takes its place as 70's left child. Delete 30: after the first deletion it has only one child, 40, which takes its place as 50's left child, keeping 35 and 45 below it. (Had 20 still been there, 30 would have two children: its successor 35 would be copied into 30's node and the old 35, a leaf, removed.) In-order after all three: 35, 40, 45, 50, 65, 70, 80.
</details>

<details><summary>TRE.3</summary>

Track the interval the target must lie in. (a) Valid: (2, ∞) → (252, ∞) → (252, 401) → (252, 398) → (330, 398) → (344, 398) → (344, 397) → 363, each key inside the current interval. (b) Impossible: after 925, 202, 911, 240 the interval is (240, 911); 912 lies outside it, so it can't be on the path.
</details>

<details><summary>TRE.4</summary>

```python
def successor(t, k):
    best = None
    while t:
        if t.k > k: best, t = t.k, t.l     # candidate; look for a smaller one
        else: t = t.r
    return best
```
Each step goes down one level, so $O(h)$. Correctness: invariant "the answer is `best` or lies in the subtree `t`".
</details>

<details><summary>TRE.5</summary>

Pre-order's first key is the root; its position in the in-order list splits the in-order list into the left and right subtrees' keys, and their sizes split the rest of the pre-order list. Recurse. For a BST, the in-order list is just the sorted keys, so pre-order alone suffices. Post-order alone does not determine a general binary tree: a root with one child gives post-order "child, root" whether the child is on the left or the right. For BSTs it does, with the root last.
</details>

<details><summary>TRE.6</summary>

Inserting 3 unbalances 1 (right–right): left rotation at 1, root 2. Inserting 5 unbalances 3: left rotation at 3. Inserting 6 unbalances the root 2: left rotation at 2, new root 4. Inserting 7 unbalances 5: left rotation at 5. Result: the perfect tree rooted at 4, with 2 (1, 3) and 6 (5, 7).
16 goes right of 7, no rotation. 15 goes left of 16 and unbalances 7 right–left: right rotation at 16, then left rotation at 7, giving 15 with children 7 and 16. 14 goes right of 7 and unbalances 6 (left height 1, right height 3), right–left again: right rotation at 15, then left at 6, giving 7 with children 6 (whose left child is 5) and 15 (with 14 and 16). The root stays 4; the sim confirms every step.
</details>

<details><summary>TRE.7</summary>

`size(v) = 1 + size(v.l) + size(v.r)`. Insertion increments the size of each node on the search path. A rotation changes only the two rotated nodes' subtrees: recompute the lower one, then the upper one, $O(1)$. Rank of $k$ (keys $< k$): walk down; when going right at $v$, add `size(v.l) + 1`. Count in $[a, b]$ = rank($b$, inclusive) − rank($a$). $k$-th smallest: at $v$, if $k \le$ `size(v.l)` go left; if $k = $ `size(v.l) + 1` answer $v$; else go right with $k \leftarrow k - $ `size(v.l) - 1`. Both $O(h)$.
</details>

<details><summary>TRE.8</summary>

About $16384/16 = 1024$ key–pointer pairs per node, so about 700 children at 70% fill. Levels: $\log_{700}10^{10} = 10/\log_{10}700 \approx 3.5$, so 4 levels of internal nodes above the leaves, and in practice the top two or three levels stay in RAM, leaving 1–2 disk reads per lookup.
</details>

<details><summary>TRE.9</summary>

```python
def build(a, lo, hi):              # keys a[lo:hi]
    if lo >= hi: return None
    mid = (lo + hi) // 2
    v = Node(a[mid]); v.l = build(a, lo, mid); v.r = build(a, mid + 1, hi); return v
```
$T(n) = 2T(n/2) + O(1) = O(n)$. Height: $H(n) = 1 + H(\lceil(n-1)/2\rceil)$ with $H(0) = 0$; by induction $H(n) = \lceil\log_2(n + 1)\rceil$, since if $n \le 2^k - 1$ then the larger half has at most $2^{k-1} - 1$ keys. That matches the lower bound of Theorem 1.
</details>

<details><summary>TRE.10</summary>

Uniqueness: the key with the smallest priority must be the root (heap order), and the BST property then forces which keys go left and right; recurse on both sides. Distribution: inserting keys in increasing order of priority into a plain BST produces a tree that is a BST on keys and has each node inserted before its descendants, i.e. heap-ordered on priorities: by uniqueness it is the treap. Random priorities make that insertion order a uniformly random permutation, so the treap is distributed exactly as a random BST, whatever order the keys actually arrived in, with expected depth $\approx 2\ln n$.
</details>

<details><summary>TRE.11</summary>

Take a minimal AVL tree $T_h$ (root with subtrees $T_{h-1}$ and $T_{h-2}$, recursively). Deleting a node from the shallowest part of the smaller subtree at the bottom level reduces that subtree's height by 1; its parent, which had balance ±1 toward the other side, becomes ±2 and is rotated, and the rotation reduces that whole subtree's height by 1, which unbalances *its* parent the same way, and so on up the tree. Each of the $h - O(1) = \Theta(\log n)$ levels does a rotation.
</details>

<details><summary>TRE.12</summary>

Any BST can be turned into the right spine (a path going right, keys $1..n$) by repeatedly finding a node on the right spine with a left child and rotating right at it: each rotation adds one node to the right spine, which starts with at least one node, so at most $n - 1$ rotations. Rotations are invertible, so the spine can be turned into any target tree by reversing the target's sequence: at most $n - 1$ more. Total at most $2n - 2$. (Sleator, Tarjan and Thurston proved $2n - 6$ is the exact maximum for large $n$.)
</details>

<details><summary>TRE.13</summary>

After $n$ inserts the in-order listing outputs the keys sorted, using no further comparisons. So inserts plus listing form a comparison sort, which needs $\log_2 n! = \Omega(n\log n)$ comparisons in the worst case by the decision-tree argument. Hence some insert costs $\Omega(\log n)$ comparisons, and a balanced BST is optimal up to a constant.
</details>

<details><summary>TRE.14</summary>

See `sims/search_trees.py`. Average depths match $2(1 + 1/n)H_n - 3$ within a few hundredths (7.57, 11.86, 16.58, 21.24 against 7.48, 11.99, 16.58, 21.18). Heights come out about 13, 21, 31, 39, which is $2.9$–$3.4\ln n$, below $4.311\ln n$: the expected height is $4.311\ln n - 1.953\ln\ln n + O(1)$, and the negative lower-order term is still large at these sizes.
</details>

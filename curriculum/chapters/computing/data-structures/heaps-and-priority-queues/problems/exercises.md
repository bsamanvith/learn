# Exercises HEA: Heaps and priority queues

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom. Arrays are 0-based.

---

### HEA.1 🟢 Is it a heap?
Which are min-heaps? (a) `[1, 3, 2, 7, 4, 5, 6]` (b) `[1, 2, 3, 4, 5, 0]` (c) `[2, 2, 2, 3, 3]` (d) `[1, 5, 2, 6, 7, 3]`.

### HEA.2 🟢 Insert and extract
Starting from an empty min-heap, insert 9, 4, 7, 1, 8, 2, showing the array after each insert. Then extract the minimum twice.

### HEA.3 🟢 Sizes and heights
How many leaves does a heap with $n$ nodes have? What is the height of a heap with 1,000 nodes, and how many nodes are on its last level?

### HEA.4 🟡 Heapify by hand
Heapify `[5, 9, 2, 8, 1, 7, 3, 6, 4]` into a min-heap, counting swaps. Compare with the bound $n - \nu(n)$.

### HEA.5 🟡 Delete anything
Give an $O(\log n)$ algorithm to delete the item at index $i$ of a min-heap. Why might you have to sift *up*?

### HEA.6 🟡 Merge k sorted lists
Merge $k$ sorted lists with $N$ items in total in $O(N\log k)$ time with a heap. Why is $\log k$, not $\log N$, the right factor?

### HEA.7 🟡 The kth smallest in a heap
Find the $k$-th smallest key of a min-heap of size $n$ in $O(k\log k)$ time, without modifying it.

### HEA.8 🟡 d-ary heaps
For a $d$-ary heap stored in an array, give the index formulas for children and parent. How many comparisons does extract-min make per level? For Dijkstra with $m = 10^7$ edges and $n = 10^5$ vertices, which $d$ minimises $nd\log_d n + m\log_d n$?

### HEA.9 🔴 Lazy deletion
Implement Dijkstra's algorithm with Python's `heapq`, which has no decrease-key, by pushing duplicate entries and skipping stale ones. Bound the heap size and the running time.

### HEA.10 🔴 Median maintenance, proved
Prove that the two-heap running-median scheme of §4(c) keeps `lo`'s top equal to the lower median after every insert, and that each insert is $O(\log n)$.

### HEA.11 🟣 Heapify comparisons, lower bound
Show that any algorithm that builds a heap must make at least $n - 1$ comparisons, and that finding the minimum and the maximum together needs $\lceil 3n/2\rceil - 2$. (The second part is classic; prove it with an adversary that tracks which keys have never won or never lost.)

### HEA.12 🟣 Sum of heights
Prove $\sum_{h\ge0}h/2^{h+1} = 1$, and use it with the count of nodes of each height to show that heapify does $O(n)$ swaps. Compare with the exact count of Theorem 2.

### HEA.13 🔁 Huffman coding
(Callback to greedy algorithms.) Huffman's algorithm repeatedly removes the two least frequent trees and inserts their merge. With a heap, what is its running time on an alphabet of $\sigma$ symbols? Build the code for frequencies a:45, b:13, c:12, d:16, e:9, f:5.

### HEA.14 💻 Compare top-k methods
For $n = 10^6$ random floats and $k \in \{10, 1000, 10^5\}$, time `heapq.nlargest`, `sorted(...)[-k:]` and a quickselect followed by sorting $k$ items. Explain the ranking with the complexities $O(n\log k)$, $O(n\log n)$ and $O(n + k\log k)$.

---

## Solutions

<details><summary>HEA.1</summary>

Check every $i \ge 1$ against its parent $\lfloor(i-1)/2\rfloor$. (a) Yes. (b) No: index 5 (key 0) is a child of index 2 (key 3). (c) Yes: equal keys are allowed. (d) Yes: 5 and 2 are children of 1, 6 and 7 of 5, and 3 of 2. It doesn't look sorted, but heap order only constrains parent–child pairs.
</details>

<details><summary>HEA.2</summary>

`[9]`; `[4, 9]`; `[4, 9, 7]`; insert 1: `[4, 9, 7, 1]` → swap with 9 → `[4, 1, 7, 9]` → swap with 4 → `[1, 4, 7, 9]`; insert 8: `[1, 4, 7, 9, 8]`; insert 2: `[1, 4, 7, 9, 8, 2]` → swap with 7 → `[1, 4, 2, 9, 8, 7]`.
Extract: return 1, move 7 to root `[7, 4, 2, 9, 8]` → swap with 2 → `[2, 4, 7, 9, 8]`. Extract: return 2, move 8 to root `[8, 4, 7, 9]` → swap with 4 → `[4, 8, 7, 9]`.
</details>

<details><summary>HEA.3</summary>

$\lceil n/2\rceil$ leaves (indices $\lfloor n/2\rfloor$ to $n - 1$). Height $\lfloor\log_2 1000\rfloor = 9$ edges; levels 0–8 hold $2^9 - 1 = 511$ nodes, so the last level has $1000 - 511 = 489$.
</details>

<details><summary>HEA.4</summary>

$n = 9$, internal nodes 0–3. $i = 3$ (8; children 6, 4): swap with 4. $i = 2$ (2; children 7, 3): fine. $i = 1$ (9; children 4, 1): swap with 1, then at 4 (9, a leaf): stop. $i = 0$ (5; children 1, 2): swap with 1, then at 1 (5; children 4, 9): swap with 4, then at 3 (5; children 6, 8): fine. Result `[1, 4, 2, 5, 9, 7, 3, 6, 8]`, 4 swaps. Bound: $9 - \nu(9) = 9 - 2 = 7$.
</details>

<details><summary>HEA.5</summary>

Move the last item $y$ into position $i$ and shrink the heap. If $y$ is smaller than its new parent, sift up; otherwise sift down. Sifting up is needed because $y$ came from a different branch: it may be smaller than the ancestors of $i$, which were only compared with keys in $i$'s own subtree.
</details>

<details><summary>HEA.6</summary>

Push the first item of each list as `(value, list index, position)`. Repeatedly pop the smallest, output it, and push the next item from the same list. The heap never holds more than $k$ entries, so each of the $N$ pops and pushes costs $O(\log k)$: $O(N\log k)$ total. $\log k$ is right because the heap only needs to choose among the $k$ list heads, never among all $N$ items. It matches the lower bound for merging, $\log_2\binom{N}{N/k,\dots,N/k} \approx N\log_2 k$.
</details>

<details><summary>HEA.7</summary>

Use a second, auxiliary min-heap of candidate *indices* into the original heap, keyed by their values. Start with the root. Pop $k$ times; each time push the popped index's two children. The $j$-th pop is the $j$-th smallest, because a node can't be smaller than its parent, which was popped earlier. The auxiliary heap holds at most $k + 1$ entries, so the cost is $O(k\log k)$, independent of $n$.
</details>

<details><summary>HEA.8</summary>

Children of $i$: $di + 1, \dots, di + d$; parent $\lfloor(i - 1)/d\rfloor$. Extract-min compares to find the smallest of $d$ children and then with the item: $d$ comparisons per level, $O(d\log_d n)$ in all. With $m/n = 100$, the cost $(nd + m)\log_d n$ is minimised near $d \approx m/n$: try $d = 100$: $(10^7 + 10^7)\cdot2.5 = 5\times10^7$; $d = 2$: $(2\times10^5 + 10^7)\cdot16.6 \approx 1.7\times10^8$. So $d \approx 100$, about 3× fewer comparisons. (Cache effects favour $d = 4$ or 8 in practice for small heaps.)
</details>

<details><summary>HEA.9</summary>

```python
import heapq
def dijkstra(adj, s):
    dist = {s: 0}; pq = [(0, s)]; done = set()
    while pq:
        d, u = heapq.heappop(pq)
        if u in done: continue                 # stale entry
        done.add(u)
        for v, w in adj[u]:
            if v not in dist or d + w < dist[v]:
                dist[v] = d + w; heapq.heappush(pq, (d + w, v))
    return dist
```
Each edge relaxation pushes at most one entry, so the heap holds at most $m + 1$ entries and there are at most $m + 1$ pops: $O(m\log m) = O(m\log n)$ since $m \le n^2$. Same bound as with decrease-key, with $O(m)$ memory instead of $O(n)$.
</details>

<details><summary>HEA.10</summary>

Invariant after each insert: every key in `lo` is $\le$ every key in `hi`, and $|lo| - |hi| \in \{0, 1\}$. Then `lo` holds the $\lceil n/2\rceil$ smallest keys, and its top, the largest of them, is the lower median. Insert: putting $x$ into `lo` when $x \le$ top(`lo`), else into `hi`, keeps the first part: if $x \le$ top(`lo`) then $x$ is at most every key in `hi`, and otherwise $x$ exceeds every key in `lo`. Moving the top of the larger side across keeps it too: the top of `lo` is $\le$ everything in `hi`, and the top of `hi` is $\ge$ everything in `lo`. A rebalance restores the size condition, since one insert changes the difference by 1. Each step is a constant number of heap operations, $O(\log n)$.
</details>

<details><summary>HEA.11</summary>

A heap identifies its minimum (the root), and finding the minimum needs $n - 1$ comparisons: every key except the minimum must lose at least one comparison, and each comparison has one loser. For min and max together: call a key's status N (never compared), W (only won), L (only lost), WL (both). At the end, all but one key must have lost (for the min) and all but one must have won (for the max): $2n - 2$ "units" of information. A comparison between two N keys gives 2 units; any other comparison, against an adversary that answers to keep statuses as uninformative as possible, gives at most 1. At most $\lfloor n/2\rfloor$ comparisons can be between two N keys, so at least $\lfloor n/2\rfloor + (2n - 2 - 2\lfloor n/2\rfloor) = \lceil 3n/2\rceil - 2$ comparisons are needed, and pairing keys up achieves it.
</details>

<details><summary>HEA.12</summary>

$\sum_{h\ge0}hx^h = x/(1-x)^2$ for $|x| < 1$; at $x = 1/2$ this is 2, so $\sum h/2^{h+1} = 1$. Then $\sum_h h\lceil n/2^{h+1}\rceil \le \sum_h h(n/2^{h+1} + 1)$ over $h \le \log_2 n$, which is $n + O(\log^2 n)$: linear. Theorem 2's exact count, $n - \nu(n) \le n - 1$, is sharper.
</details>

<details><summary>HEA.13</summary>

$\sigma - 1$ merges, each two extract-mins and one insert on a heap of at most $\sigma$ items: $O(\sigma\log\sigma)$ after an $O(\sigma)$ heapify. Merges: f5 + e9 = 14; c12 + b13 = 25; 14 + d16 = 30; 25 + 30 = 55; a45 + 55 = 100. Codes (0 = left, the smaller): a = 0, c = 100, b = 101, f = 1100, e = 1101, d = 111. Average length $(45\cdot1 + 12\cdot3 + 13\cdot3 + 5\cdot4 + 9\cdot4 + 16\cdot3)/100 = 2.24$ bits, against 3 for a fixed-length code.
</details>

<details><summary>HEA.14</summary>

Typical results: for $k = 10$ and $1000$, `heapq.nlargest` wins: it does about one comparison per item in C and keeps a tiny heap. For $k = 10^5$, $\log k$ grows and the heap is no longer cache-resident, and `sorted` (Timsort in C, $O(n\log n)$ with excellent constants) catches up or wins. Quickselect is asymptotically best, $O(n + k\log k)$, but a pure-Python implementation is slowest at every $k$ because each step runs in the interpreter; `numpy.partition` (quickselect in C) is fastest of all. Constants and the language a loop runs in matter as much as exponents at this size.
</details>

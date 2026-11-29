# Exercises SRT: Sorting and searching

🟢 warm-up · 🟡 core · 🔴 stretch · 🟣 proof · 🔁 callback · 💻 code. Solutions at the bottom.

---

### SRT.1 🟢 Trace a partition
Partition $[7, 2, 9, 4, 3, 8, 5]$ around the last item, 5, with the code in the text. Show the array after the loop and where the pivot ends up.

### SRT.2 🟢 Merge cost bounds
What are the fewest and the most comparisons needed to merge two sorted lists of length 5? Give inputs achieving each.

### SRT.3 🟢 How many steps?
How many iterations does binary search need, at most, on $n = 100$, $n = 1023$, $n = 1024$ items?

### SRT.4 🟡 Inversions and insertion sort
An *inversion* is a pair $i < j$ with $a[i] > a[j]$. Show that insertion sort performs exactly one swap per inversion, and that a uniformly random permutation has $n(n-1)/4$ inversions in expectation.

### SRT.5 🟡 Stable or not?
Which of insertion sort, merge sort (as in the text), quicksort (as in the text) and counting sort are stable? For each unstable one give a two- or three-item counterexample.

### SRT.6 🟡 The lower bound for merging
Show that merging two sorted lists of length $n$ needs $2n - 1$ comparisons in the worst case for *any* comparison-based method. (Adversary hint: interleave.)

### SRT.7 🟡 First occurrence
Modify binary search to return the *first* index $i$ with $a[i] \ge x$ (or $n$ if none), so that it also works with duplicates. State the invariant you keep.

### SRT.8 🟡 Find a rotation
A sorted array of distinct numbers was rotated, for example $[15, 18, 2, 3, 6, 12]$. Find the position of the minimum in $O(\log n)$ comparisons.

### SRT.9 🟡 Equal keys break quicksort
Show that the two-way partition in the text takes $\Theta(n^2)$ on an array of $n$ equal items, even with random pivots. Describe a three-way partition that fixes it.

### SRT.10 🔴 Sorting is needed to find duplicates?
Element distinctness asks whether all $n$ items are different. Show it can be solved in $O(n\log n)$ comparisons. (A matching $\Omega(n\log n)$ lower bound holds in the algebraic decision-tree model; you don't need to prove it.) How does hashing change the picture?

### SRT.11 🔴 Two sorted arrays, one median
Arrays $A$ and $B$ are sorted, each of length $n$. Find the median of their union in $O(\log n)$ time.

### SRT.12 🟣 Quicksort's tail
Show that the probability that random-pivot quicksort makes more than $12n\ln n$ comparisons is at most $1/6$. (Markov is enough.) What does this say about "bad luck"?

### SRT.13 🟣 Searching needs $\log n$ too
Prove that any algorithm that finds the position of $x$ in a sorted array of $n$ distinct items, using only comparisons of $x$ with array items, needs at least $\lceil\log_2(n+1)\rceil$ comparisons in the worst case.

### SRT.14 🔁 Solve the recurrence
(Callback to complexity.) A three-way merge sort splits into thirds and merges three lists with a heap. Write its recurrence for comparisons and solve it. Is it better than two-way merge sort in comparisons?

### SRT.15 💻 Measure the constants
Implement merge sort and quicksort in Python, count comparisons for $n = 2^{10}, \dots, 2^{16}$, and plot count$/(n\log_2 n)$. Which limits do the two curves approach, and why does quicksort's approach its limit so slowly?

---

## Solutions

<details><summary>SRT.1</summary>

Pivot 5. Scan $i = 0..5$ with $s = 0$: 7 (no), 2 (swap with position 0, $s = 1$): $[2, 7, 9, 4, 3, 8, 5]$; 9 (no); 4 (swap with position 1, $s = 2$): $[2, 4, 9, 7, 3, 8, 5]$; 3 (swap with position 2, $s = 3$): $[2, 4, 3, 7, 9, 8, 5]$; 8 (no). Finally swap the pivot into position 3: $[2, 4, 3, 5, 9, 8, 7]$. Everything left of 5 is smaller, everything right is larger, and 5 is in its final sorted position.
</details>

<details><summary>SRT.2</summary>

Fewest: 5, when every item of one list is smaller than every item of the other, e.g. $[1..5]$ and $[6..10]$; after 5 comparisons the first list is empty. Most: 9, when the lists interleave, e.g. $[1, 3, 5, 7, 9]$ and $[2, 4, 6, 8, 10]$: every item except the last is output by a comparison.
</details>

<details><summary>SRT.3</summary>

$\lceil\log_2 101\rceil = 7$; $\lceil\log_2 1024\rceil = 10$; $\lceil\log_2 1025\rceil = 11$. One more item than $2^k - 1$ costs a whole comparison.
</details>

<details><summary>SRT.4</summary>

Each swap exchanges two *adjacent* out-of-order items, which removes exactly one inversion (the pair swapped) and changes no other pair's relative order. Insertion sort ends with zero inversions and only ever swaps adjacent inverted pairs, so it does exactly $\text{inv}(a)$ swaps.
For a random permutation, each of the $\binom n2$ pairs is inverted with probability $1/2$ by symmetry, so by linearity $\mathbb E[\text{inv}] = \binom n2/2 = n(n-1)/4$. The comparisons are swaps plus at most $n - 1$ failed comparisons, hence "about $n^2/4$".
</details>

<details><summary>SRT.5</summary>

Insertion sort (swapping only when strictly smaller): stable. Merge sort as written: stable, since ties take from the left. Counting sort as described (placing in input order): stable.
Quicksort as written is not: on $[2_a, 2_b, 1]$, if the random pivot is the 1, nothing is $< 1$, so the pivot swaps with position 0, giving $[1, 2_b, 2_a]$; the two 2s have changed order.
</details>

<details><summary>SRT.6</summary>

Take $A = (a_1 < \dots < a_n)$ and $B = (b_1 < \dots < b_n)$ whose true merged order is $a_1 < b_1 < a_2 < b_2 < \dots < a_n < b_n$. Each of the $2n - 1$ adjacent pairs in this order ($a_i, b_i$) and ($b_i, a_{i+1}$) must be compared directly: if an algorithm never compares, say, $b_i$ with $a_{i+1}$, then swapping their values gives another valid pair of sorted inputs that agrees with every comparison the algorithm made (no other item lies between them), but has a different merged order. So the algorithm can't tell the two apart and must be wrong on one. Hence at least $2n - 1$ comparisons.
</details>

<details><summary>SRT.7</summary>

```python
def lower_bound(a, x):
    lo, hi = 0, len(a)          # invariant: a[i] < x for i < lo, and a[i] >= x for i >= hi
    while lo < hi:
        mid = (lo + hi) // 2
        if a[mid] < x: lo = mid + 1
        else: hi = mid
    return lo
```
Invariant: everything before `lo` is $< x$ and everything from `hi` on is $\ge x$. It holds initially (both sets empty). Each step keeps it and shrinks `hi - lo`. At exit `lo == hi` is exactly the boundary. This half-open form never inspects `a[hi]`, which is why it needs no special case. It is Python's `bisect_left`.
</details>

<details><summary>SRT.8</summary>

Compare `a[mid]` with `a[hi]`. If `a[mid] > a[hi]`, the drop (the minimum) is strictly right of `mid`: set `lo = mid + 1`. Otherwise the segment `a[mid..hi]` is sorted, so the minimum is at `mid` or left of it: set `hi = mid`. Stop when `lo == hi`. Invariant: the minimum is in `a[lo..hi]`. For $[15, 18, 2, 3, 6, 12]$: mid = 2, $2 < 12$, hi = 2; mid = 1, $18 > 2$, lo = 2. Answer: index 2. With duplicates this can fail (e.g. $[1, 1, 1, 0, 1]$), and in the worst case $\Omega(n)$ is then necessary.
</details>

<details><summary>SRT.9</summary>

With all items equal, the test `a[i] < pivot` is always false, so $s$ stays at `lo` and the pivot lands at position `lo`. The recursion is on `a[lo+1..hi]` of size $m - 1$, whatever pivot was drawn. The cost is $(n-1) + (n-2) + \dots = n(n-1)/2$.
Three-way partition (Dijkstra's "Dutch national flag"): keep `a[lo..lt-1] < p`, `a[lt..i-1] == p`, `a[gt+1..hi] > p`, and scan `i` until it meets `gt`. Recurse only on the `<` and `>` parts. On all-equal input that's one pass, $n - 1$ comparisons; in general the cost depends on the entropy of the key distribution, not just $n$.
</details>

<details><summary>SRT.10</summary>

Sort ($O(n\log n)$ comparisons), then compare each item with its successor ($n - 1$ more). Equal items are adjacent after sorting.
Hashing changes the model: put each item in a hash table and report a duplicate when an insert finds its key already present. That's $O(n)$ *expected* time, and it doesn't contradict the lower bound because hashing isn't a comparison (the hash function reads the key's bits). The price is randomness and losing order.
</details>

<details><summary>SRT.11</summary>

Find the $k$-th smallest of the union with $k = n$ (and $n + 1$, averaging if you want the mean of the two middle items). To find the $k$-th: compare $A[k/2 - 1]$ with $B[k/2 - 1]$. If $A[k/2 - 1] < B[k/2 - 1]$, then $A[0..k/2 - 1]$ are all among the $k - 1$ smallest (at most $k/2 - 1$ items of $A$ and $k/2 - 1$ of $B$ are smaller than any of them), so discard them and look for the $(k - k/2)$-th in what remains. Symmetric otherwise. Each step halves $k$, so $O(\log n)$ steps; handle the case where one array has fewer than $k/2$ items left by taking all of it.
</details>

<details><summary>SRT.12</summary>

By Theorem 3, $\mathbb E[C_n] \le 2n\ln n$. Markov's inequality for a non-negative variable: $\Pr[C_n \ge t] \le \mathbb E[C_n]/t$. With $t = 12n\ln n$, $\Pr \le 2/12 = 1/6$.
This is crude. A sharper analysis (Chernoff bounds on the recursion depth) shows $\Pr[C_n > c\,n\ln n] \le n^{-\Omega(c)}$ for large constants $c$: bad luck is not just unlikely but super-polynomially unlikely. In practice the count concentrates tightly around $1.39n\log_2 n$, as the simulation shows.
</details>

<details><summary>SRT.13</summary>

Fix a deterministic algorithm and restrict attention to the $n + 1$ inputs in which $x$ lies strictly in one of the gaps: below $a[0]$, between $a[i-1]$ and $a[i]$, or above $a[n-1]$. On these inputs $x$ never equals an item, so every comparison has one of two outcomes and the algorithm's behaviour is a binary decision tree. Two different gaps must end at different leaves: if gaps $g < g'$ reached the same leaf, then so would every input with $x$ between them, including $x = a[i]$ for the item $a[i]$ separating them (the algorithm's comparisons with other items answer the same way), and the algorithm would give the same answer for "absent" and "at position $i$". A binary tree with $n + 1$ leaves has height at least $\lceil\log_2(n+1)\rceil$.
</details>

<details><summary>SRT.14</summary>

Merging three lists of total size $n$ with a heap of size 3 costs about $2$ comparisons per output item (a heap operation on 3 items), so $T(n) = 3T(n/3) + 2n$, giving $T(n) \approx 2n\log_3 n = \frac{2}{\log_2 3}n\log_2 n \approx 1.26\,n\log_2 n$. Worse than two-way merge sort's $1\cdot n\log_2 n$ in comparisons. (Multi-way merging pays off for disk-based sorting, where the cost is passes over the data, not comparisons.)
</details>

<details><summary>SRT.15</summary>

Using the counting code from `sims/sorting.py`: merge sort's ratio tends to 1 from below (about $1 - 1.26/\log_2 n$ on random inputs), and quicksort's tends to $2\ln 2 \approx 1.386$ from below. Quicksort's expectation is $2n\ln n - (4 - 2\gamma)n + O(\log n) \approx 1.386\,n\log_2 n - 2.85n$, so the ratio is $1.386 - 2.85/\log_2 n$: at $n = 2^{16}$ that's still only $1.21$. A linear correction term divided by $n\log n$ dies like $1/\log n$, which is slow.
</details>

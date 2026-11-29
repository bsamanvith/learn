# Sorting and searching

The tour built two sorting algorithms, proved that no comparison sort can do much better, and then
used sorted data for searching and selection. This text gives the algorithms as code, proves them
correct with loop invariants, computes their comparison counts exactly, and proves the lower bound
for the worst case and for the average case.

The input is an array $a[0..n-1]$ of items from a totally ordered set. A **comparison sort** learns
about the items only by asking "is $a[i] < a[j]$?". We count comparisons, since every other step of
these algorithms is within a constant factor of them.

## 1. Hook: five stones, seven weighings

The tour asked how many balance weighings it takes to order five stones. Each order of the stones
is a possible answer, so there are $5! = 120$ answers, and $w$ yes/no questions can distinguish at
most $2^w$ of them. Since $2^6 = 64 < 120$, six weighings can't be enough for every possible set of
stones. Seven can: the merge-insertion method of Ford and Johnson (1959) does it.

Nothing in this argument is about stones. It says that *sorting is at least as hard as learning
$\log_2 n!$ bits*, and every comparison yields at most one bit. The rest of the chapter shows that
merge sort and quicksort learn those bits almost as fast as possible.

## 2. Intuition: divide, and let each comparison do real work

Insertion sort, which inserts each item into a sorted prefix, wastes comparisons: once the prefix
is long, each comparison with a neighbour tells you almost nothing new. Its worst case is
$n(n-1)/2$ comparisons, the number of pairs.

Merge sort and quicksort both *divide*. Merge sort divides positions (left half, right half) and
pays when it merges. Quicksort divides values (smaller than the pivot, larger than the pivot) and
pays when it partitions. Each comparison in a merge decides one output position, and each
comparison in a partition sends one item to the correct side. With halving, there are about
$\log_2 n$ levels of $n$ comparisons.

The limit of the picture: "about $\log n$ levels" needs balanced splits. Merge sort forces them.
Quicksort gets them only on average, which is why its pivot must be random.

## 3. Definition: the algorithms

```python
def merge(left, right):
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if right[j] < left[i]:          # take from the right only if strictly smaller: stable
            out.append(right[j]); j += 1
        else:
            out.append(left[i]); i += 1
    return out + left[i:] + right[j:]

def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    return merge(merge_sort(a[:mid]), merge_sort(a[mid:]))

def quicksort(a, lo=0, hi=None):        # sorts a[lo..hi] in place
    if hi is None: hi = len(a) - 1
    if lo >= hi: return
    p = random.randint(lo, hi); a[p], a[hi] = a[hi], a[p]
    s = lo                              # invariant: a[lo..s-1] < pivot <= a[s..i-1]
    for i in range(lo, hi):
        if a[i] < a[hi]:
            a[s], a[i] = a[i], a[s]; s += 1
    a[s], a[hi] = a[hi], a[s]           # the pivot lands in its final position s
    quicksort(a, lo, s - 1); quicksort(a, s + 1, hi)

def binary_search(a, x):                # a sorted; returns an index of x, or -1
    lo, hi = 0, len(a) - 1              # invariant: if x is in a, it is in a[lo..hi]
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: return mid
        if a[mid] < x: lo = mid + 1
        else: hi = mid - 1
    return -1
```

A sort is **stable** if items with equal keys appear in the output in their input order. It is
**in place** if it uses $O(1)$ (or $O(\log n)$ for a recursion stack) memory beyond the array.
Merge sort is stable but not in place; quicksort as written is in place but not stable.

## 4. Worked examples

### (a) Merging, comparison by comparison

Merge $[2, 5, 9]$ with $[3, 4, 10, 12]$. Compare 2 and 3: output 2. Then 5 vs 3: output 3; 5 vs 4:
output 4; 5 vs 10: output 5; 9 vs 10: output 9. The left list is empty, so $[10, 12]$ is copied
without comparisons. Five comparisons, seven items. In general a merge of lengths $p$ and $q$
needs at most $p + q - 1$ comparisons (each comparison outputs one item, and the last item never
needs one) and at least $\min(p, q)$.

### (b) Exact numbers at $n = 1000$

| | comparisons |
|---|---|
| lower bound $\lceil\log_2 1000!\rceil$ | 8,530 |
| merge sort, worst case $n\lceil\log_2 n\rceil - 2^{\lceil\log_2 n\rceil} + 1$ | 8,977 |
| quicksort, expected $2(n+1)H_n - 4n$ | 10,985.9 |
| insertion sort, average about $n^2/4$ | about 250,000 |
| insertion sort, worst case $n(n-1)/2$ | 499,500 |

The simulation reproduces each row by counting.

### (c) Binary search on 31 items

With $n = 31 = 2^5 - 1$ the live range goes $31 \to 15 \to 7 \to 3 \to 1 \to 0$, so at most 5
comparisons, which is $\lceil\log_2 32\rceil$. With $n = 32$ the worst case is 6: one extra item
costs a whole extra comparison, since $\lceil\log_2(n+1)\rceil$ jumps at $n = 2^k$.

### (d) Radix sort, by hand

Sort $[329, 457, 657, 839, 436, 720, 355]$ in base 10. By the last digit (stably):
$[720, 355, 436, 457, 657, 329, 839]$. By the middle digit: $[720, 329, 436, 839, 355, 457, 657]$.
By the first digit: $[329, 355, 436, 457, 657, 720, 839]$. Sorted, with no comparison between two
keys anywhere.

## 5. Faded example

Find the expected number of comparisons random-pivot quicksort makes on $n = 4$ distinct items,
using the pair formula.

1. The pairs $(i, j)$ with $j - i = 1$ are $\underline{\quad}$ in number, each compared with probability $\underline{\quad}$.
2. With $j - i = 2$: $\underline{\quad}$ pairs, probability $\underline{\quad}$. With $j - i = 3$: one pair, probability $\underline{\quad}$.
3. So the expectation is $\underline{\quad}$, and the formula $2(n+1)H_n - 4n$ gives $\underline{\quad}$.

<details><summary>Answers</summary>

1. Three pairs, probability $2/2 = 1$: neighbours in sorted order are always compared (nothing can separate them).
2. Two pairs with probability $2/3$; one pair with probability $2/4 = 1/2$.
3. $3 + 4/3 + 1/2 = 29/6 \approx 4.83$. Formula: $2\cdot5\cdot(1 + \tfrac12 + \tfrac13 + \tfrac14) - 16 = 10\cdot\tfrac{25}{12} - 16 = \tfrac{29}{6}$. They agree. Compare $\lceil\log_2 24\rceil = 5$: quicksort's average beats the worst-case lower bound for $n = 4$, which is no contradiction, since the average-case bound is $\log_2 24 \approx 4.58$.

</details>

## 6. Quick checks

1. Is merge sort's comparison count the same on every input of size $n$?
2. What is quicksort's worst case, and what makes it happen with a random pivot?
3. Does the lower bound apply to counting sort?
4. Binary search returns $-1$. What does the invariant let you conclude?

<details><summary>Answers</summary>

1. No. Merges stop early when one list runs out, so a sorted input needs about $\tfrac12 n\log_2 n$. The *worst* case is $n\lceil\log_2 n\rceil - 2^{\lceil\log_2 n\rceil} + 1$.
2. $n(n-1)/2$, when every pivot is the smallest or largest remaining item. With random pivots this has probability $2^{n-1}/n!$.
3. No. Counting sort never compares two keys; it uses them as array indices.
4. The loop ended with $lo > hi$, so the range $a[lo..hi]$ is empty, and by the invariant $x$ is not in the array.

</details>

## 7. Theory

### Merge sort is correct and makes at most $n\lceil\log_2 n\rceil$ comparisons

**Lemma 1 (merge).** If `left` and `right` are sorted, `merge` returns their items in sorted order,
stably, using at most $|left| + |right| - 1$ comparisons.

*Proof.* Invariant at the top of the loop: `out` is sorted, holds exactly `left[:i]` and `right[:j]`,
and every item of `out` is $\le$ every item of `left[i:]` and `right[j:]`. It holds initially. If
`right[j] < left[i]`, then `right[j]` is the smallest remaining item (it is $\le$ the rest of `right`
because `right` is sorted, and $<$ `left[i]` $\le$ the rest of `left`), so appending it keeps the
invariant; the other branch is symmetric, using $\le$. At exit one list is exhausted and the other's
remainder is sorted and $\ge$ everything in `out`. Stability: equal items are taken from `left` first.
Each comparison appends one item, and once one list is empty no comparisons happen, so at most
$p + q - 1$. $\blacksquare$

**Theorem 2.** Merge sort sorts and makes at most $n\lceil\log_2 n\rceil$ comparisons.

*Proof.* Correctness by strong induction on $n$, using Lemma 1. For the count, let $C(n)$ be the
worst case; $C(1) = 0$ and $C(n) \le C(\lfloor n/2\rfloor) + C(\lceil n/2\rceil) + n - 1$. Claim
$C(n) \le n\lceil\log_2 n\rceil$. Put $k = \lceil\log_2 n\rceil$. Both halves have size at most
$2^{k-1}$, so by induction each costs at most (its size)$\cdot(k-1)$, together at most $n(k-1)$.
Adding $n - 1$ gives $C(n) \le nk - 1 \le nk$. $\blacksquare$ (Solving the recurrence exactly gives $nk - 2^k + 1$.)

### Quicksort's expected comparisons

**Theorem 3.** For every input of $n$ distinct items, random-pivot quicksort makes
$\mathbb E[C_n] = 2(n+1)H_n - 4n$ comparisons, where $H_n = \sum_{k=1}^n 1/k$. In particular
$\mathbb E[C_n] \le 2n\ln n$, and $\mathbb E[C_n] = 2n\ln n + O(n) \approx 1.386\,n\log_2 n$.

*Proof.* Let $z_1 < \dots < z_n$ be the items in sorted order and $X_{ij}$ the indicator that $z_i$
and $z_j$ are ever compared ($i < j$). Two items are compared only when one of them is the current
pivot, and then never again (the pivot is excluded from both recursive calls), so
$C_n = \sum_{i<j} X_{ij}$.

Consider $Z_{ij} = \{z_i, \dots, z_j\}$. Until some element of $Z_{ij}$ is chosen as a pivot, all of
$Z_{ij}$ stays together in one subarray (a pivot outside $Z_{ij}$ is smaller or larger than all of
it). At the moment the first pivot from $Z_{ij}$ is chosen it is uniform over $Z_{ij}$, because the
pivot is uniform over a subarray containing all of $Z_{ij}$. If it is $z_i$ or $z_j$, the two are
compared. If it is strictly between, they are sent to different sides and never compared. So
$\Pr[X_{ij} = 1] = 2/(j - i + 1)$. By <Ref to="math/probability/random-variables#linearity">linearity of expectation</Ref>,

$$
\mathbb E[C_n] = \sum_{i<j}\frac{2}{j-i+1} = \sum_{d=2}^{n}(n - d + 1)\frac{2}{d}
= 2(n+1)\sum_{d=2}^n\frac1d - 2(n-1) = 2(n+1)(H_n - 1) - 2(n - 1) = 2(n+1)H_n - 4n .
$$

For the bound, $H_n \le 1 + \ln n$ gives $2(n+1)H_n - 4n \le 2(n+1)\ln n - 2n + 2 \le 2n\ln n$ for
$n \ge 2$ (since $2\ln n \le 2n - 2$). $\blacksquare$

The expectation is over the algorithm's coins only. No input is bad; only coin flips are.

### The lower bound, worst case and average case

**Theorem 4.** Every comparison sort makes at least $\lceil\log_2 n!\rceil$ comparisons on some
input of $n$ distinct items, and at least $\log_2 n!$ on average over the $n!$ orders. Moreover
$\log_2 n! = n\log_2 n - n\log_2 e + O(\log n)$.

*Proof.* Fix $n$ and a deterministic algorithm. Its behaviour on inputs of size $n$ is a binary
tree: each internal node is a comparison, each branch an answer, and each leaf is reached when the
algorithm stops and outputs a permutation. Two different input orders must reach different leaves,
since one output permutation can't sort both. So the tree has at least $n!$ reachable leaves, and
a binary tree of height $h$ has at most $2^h$ leaves: $h \ge \log_2 n!$.

For the average, let the leaves reached by the $N = n!$ orders have depths $d_1, \dots, d_N$.
Kraft's inequality for a binary tree gives $\sum_\ell 2^{-d_\ell} \le 1$. By Jensen (convexity of
$2^{-x}$), $2^{-\bar d} \le \frac1N\sum 2^{-d_\ell} \le \frac1N$, so $\bar d \ge \log_2 N$. A
randomised algorithm is a probability distribution over deterministic ones, so its expected count
on a uniformly random input is also $\ge \log_2 n!$, and hence so is its worst-case expected count.
The asymptotic form is Stirling's formula $\ln n! = n\ln n - n + \tfrac12\ln(2\pi n) + o(1)$. $\blacksquare$

So merge sort is optimal up to a factor $1 + O(1/\log n)$, and so is quicksort in expectation, up
to the factor $2\ln 2 \approx 1.386$.

### Binary search

**Theorem 5.** On a sorted array of length $n$, `binary_search` returns an index of $x$ if $x$ is
present and $-1$ otherwise, after at most $\lceil\log_2(n+1)\rceil$ iterations.

*Proof.* The invariant holds initially. If $a[mid] < x$ then, as $a$ is sorted, $x$ is not in
$a[lo..mid]$, so it is in $a[mid+1..hi]$ if anywhere; symmetrically for $a[mid] > x$. Each iteration
that doesn't return shrinks $hi - lo + 1$ from $m$ to at most $\lfloor m/2\rfloor$ (the two sides of
$mid$ have $\lfloor(m-1)/2\rfloor$ and $\lceil(m-1)/2\rceil$ items). Starting from $n$, after $t$
non-returning iterations the size is at most $\lfloor n/2^t\rfloor$, which is 0 once $2^t > n$. So at
most $\lfloor\log_2 n\rfloor + 1 = \lceil\log_2(n+1)\rceil$ iterations run. On exit the range is
empty, so by the invariant $x$ is absent. $\blacksquare$

Binary search is optimal too: the same decision-tree argument, with $n + 1$ possible answers
(each position, or "absent"), and three-way comparisons, needs height at least $\log_3(2n+1)$, and
with two-way comparisons $\lceil\log_2(n+1)\rceil$.

### Selection in expected linear time

**Theorem 6.** Quickselect, which partitions around a uniformly random pivot and recurses only into
the side containing rank $k$, makes at most $4n$ comparisons in expectation.

*Proof.* Say the algorithm is in *phase* $j$ when the current subarray has size $m$ with
$(3/4)^{j+1}n < m \le (3/4)^jn$. A pivot is *good* if its rank in the current subarray lies in the
middle half; then the side we recurse into has at most $\tfrac34 m$ items, so a good pivot ends the
phase. A pivot is good with probability at least $1/2$, so the number of pivots in phase $j$ is at
most a geometric variable with mean 2. Each pivot in phase $j$ costs at most $(3/4)^jn$
comparisons. Summing, $\mathbb E[\text{comparisons}] \le \sum_{j\ge0} 2(3/4)^jn = 8n$.

A finer count gives $4n$: let $E(m)$ bound the expected cost on $m$ items for every $k$. Partitioning
costs $m - 1$, and the larger side has expected size at most $\tfrac34m$, giving
$E(m) \le m + \tfrac1m\sum_{i}E(\max(i, m - 1 - i))$. By induction with the guess $E(m) \le 4m$:
$\tfrac1m\sum_i 4\max(i, m-1-i) \le 4\cdot\tfrac34 m = 3m$, so $E(m) \le m + 3m = 4m$. $\blacksquare$

A deterministic linear-time algorithm exists too (median of medians, Blum, Floyd, Pratt, Rivest and
Tarjan, 1973). It picks the pivot as the median of the medians of groups of 5, guaranteeing a
$30$–$70$ split, and its recurrence $T(n) \le T(n/5) + T(7n/10) + O(n)$ is linear because
$1/5 + 7/10 < 1$.

### Going deeper: sorting without comparisons

**Counting sort** on keys in $\{0, \dots, k-1\}$: count each key, take prefix sums so that
`start[v]` is the first output position for key $v$, then scan the input left to right and place
each item at `start[key]++`. It is stable because items with equal keys are placed in input order,
and it takes $O(n + k)$ time.

**Theorem 7 (LSD radix sort).** Sorting $d$-digit base-$b$ keys by a stable sort on digit $1$
(least significant), then digit $2$, …, then digit $d$ produces sorted output, in $O(d(n + b))$ time
with counting sort.

*Proof.* By induction on $t$: after pass $t$ the items are sorted by their last $t$ digits. For two
items, if their digit $t$ differs, pass $t$ orders them correctly. If it is equal, the stable pass
$t$ keeps the order from pass $t-1$, which by induction is correct on the last $t-1$ digits. $\blacksquare$

Choosing $b = n$ makes each pass $O(n)$, so $n$ integers in $[0, n^d)$ sort in $O(dn)$. This doesn't
contradict Theorem 4: indexing an array by a key extracts $\log_2 b$ bits at once, while a comparison
extracts at most one.

## 8. Pitfalls

- **Quicksort with a fixed pivot.** Always taking the last item makes an already-sorted array cost $n(n-1)/2$. Real inputs are often nearly sorted. Randomise, or use median-of-three plus a fallback.
- **Many equal keys.** The two-way partition above sends all keys equal to the pivot to one side, so an array of identical items takes quadratic time. Three-way partitioning (less, equal, greater) fixes it.
- **Overflow in `mid`.** In languages with fixed-width integers, `(lo + hi) / 2` overflows for arrays over $2^{30}$ items; write `lo + (hi - lo) / 2`. This bug sat in Java's library binary search for nine years.
- **Off-by-one invariants.** Decide whether the range is `[lo, hi]` or `[lo, hi)` and keep that choice everywhere; most binary-search bugs mix the two.
- **Forgetting stability.** Sorting records by one field and then another only works if the second sort is stable.
- **"$O(n\log n)$ is always best."** For $n \le 16$ or so, insertion sort wins on constants, and for small-integer keys radix sort wins asymptotically.

## 9. Simulation

[`sims/sorting.py`](/computing/algorithms/sorting-and-search/sims/sorting/) counts comparisons of
merge sort, quicksort and insertion sort on random inputs and compares them with the table in §4(b);
averages quicksort over 2,000 runs at $n = 50$ against $2(n+1)H_n - 4n$; checks the faded example's
$29/6$ by enumerating all pivot choices; verifies that binary search never needs more than
$\lceil\log_2(n+1)\rceil$ iterations for every target and $n \le 200$; measures quickselect's comparisons per item; and
radix-sorts random 32-bit integers.

## 12. Connections

- **← <Ref to="computing/algorithms/complexity">complexity and big-O</Ref>:** the recurrence $T(n) = 2T(n/2) + n$ and the $\log n! = \Theta(n\log n)$ estimate.
- **← <Ref to="math/probability/random-variables#linearity">linearity of expectation</Ref>:** the pair-indicator proof of Theorem 3.
- **→ <a href="/computing/data-structures/heaps-and-priority-queues/">heaps and priority queues</a>:** heapsort and the top-$k$ heap.
- **→ <a href="/computing/algorithms/divide-and-conquer/">divide and conquer</a>:** merge sort is the template; counting inversions and closest pair follow it.
- **→ <Ref to="ml/llm/decoding-and-sampling">decoding and sampling</Ref>:** top-$k$ and nucleus sampling select from a vocabulary at every generated token.
- **→ <a href="/computing/data-structures/hash-tables/">hash tables</a>:** the other way to search, in $O(1)$ expected time, giving up order.

## Further reading

- Sedgewick and Wayne, *Algorithms*, ch. 2: every sort here with code and experiments; the best place to see constants.
- Cormen, Leiserson, Rivest and Stein, *Introduction to Algorithms*, ch. 7–9: randomised quicksort, the decision-tree bound and linear-time selection, with proofs.
- Knuth, *The Art of Computer Programming*, vol. 3, §5.3.1: the minimum-comparison sorting problem and merge insertion. The exact minimum is known only for small $n$, a rabbit hole worth a weekend.
- Joshua Bloch, "Nearly all binary searches and mergesorts are broken" (Google Research blog, 2006): the overflow bug.

"""Heaps and priority queues: operation counts measured against the theorems.

Run: python3 heaps.py
"""
import heapq, math, random

class Heap:
    """A binary min-heap in a Python list, counting comparisons."""
    def __init__(self, a=()):
        self.a, self.cmp = list(a), 0
    def less(self, i, j):
        self.cmp += 1
        return self.a[i] < self.a[j]
    def sift_up(self, i):
        while i > 0:
            p = (i - 1) // 2
            if not self.less(i, p): break
            self.a[i], self.a[p] = self.a[p], self.a[i]; i = p
    def sift_down(self, i, n=None):
        n = len(self.a) if n is None else n
        while True:
            l, r, m = 2 * i + 1, 2 * i + 2, i
            if l < n and self.less(l, m): m = l
            if r < n and self.less(r, m): m = r
            if m == i: return
            self.a[i], self.a[m] = self.a[m], self.a[i]; i = m
    def push(self, x):
        self.a.append(x); self.sift_up(len(self.a) - 1)
    def pop(self):
        a = self.a; top = a[0]; last = a.pop()
        if a: a[0] = last; self.sift_down(0)
        return top
    def heapify(self):
        for i in range(len(self.a) // 2 - 1, -1, -1): self.sift_down(i)
    def ok(self):
        return all(self.a[(i - 1) // 2] <= self.a[i] for i in range(1, len(self.a)))

random.seed(2)
# 1. The worked example: 15 keys, heapified bottom-up.
ex = [41, 7, 33, 18, 2, 25, 9, 60, 12, 5, 47, 30, 14, 3, 20]
h = Heap(ex); h.heapify()
print("heapify example:", h.a, "comparisons", h.cmp, "valid", h.ok())

# 2. Bottom-up heapify is linear; repeated insertion is n log n in the worst case.
for n in (10 ** 3, 10 ** 4, 10 ** 5):
    a = [random.random() for _ in range(n)]
    h1 = Heap(a); h1.heapify()
    h2 = Heap()
    for x in sorted(a, reverse=True): h2.push(x)    # each new key is the smallest: sifts to the root
    h3 = Heap()
    for x in a: h3.push(x)
    print(f"n={n}: heapify {h1.cmp} comparisons ({h1.cmp / n:.2f} n, bound 2n);"
          f" insert one by one, worst order {h2.cmp} ({h2.cmp / (n * math.log2(n)):.2f} n log2 n), random order {h3.cmp} ({h3.cmp / n:.2f} n)")

# The sum behind the bound: sum over heights h of (nodes at height h) * h <= n * sum h / 2^(h+1) = n.
print("sum_{h>=1} h / 2^(h+1) =", sum(h / 2 ** (h + 1) for h in range(1, 60)))

# 3. Heapsort.
for n in (10 ** 3, 10 ** 4, 10 ** 5):
    a = [random.random() for _ in range(n)]
    h = Heap(a); h.heapify(); out = [h.pop() for _ in range(n)]
    assert out == sorted(a)
    print(f"heapsort n={n}: {h.cmp} comparisons = {h.cmp / (n * math.log2(n)):.2f} n log2 n (log2 n! = {math.lgamma(n + 1) / math.log(2):.0f})")

# 4. Top-k with a heap of size k: n log k.
n, k = 10 ** 6, 10
data = [random.random() for _ in range(n)]
top = heapq.nlargest(k, data)
assert top == sorted(data, reverse=True)[:k]
small = []
replaced = 0
for x in data:
    if len(small) < k: heapq.heappush(small, x)
    elif x > small[0]: heapq.heapreplace(small, x); replaced += 1
print(f"top-{k} of {n}: heap replacements {replaced} (expected about k ln(n/k) = {k * math.log(n / k):.0f})")

# 5. Running median with two heaps.
lo, hi, meds = [], [], []      # lo is a max-heap (negated), hi a min-heap
for x in [5, 15, 1, 3, 8, 7, 9, 10, 20, 2]:
    if not lo or x <= -lo[0]: heapq.heappush(lo, -x)
    else: heapq.heappush(hi, x)
    if len(lo) > len(hi) + 1: heapq.heappush(hi, -heapq.heappop(lo))
    elif len(hi) > len(lo): heapq.heappush(lo, -heapq.heappop(hi))
    meds.append(-lo[0])
print("running (lower) medians:", meds)

# 6. Merging k sorted lists.
lists = [sorted(random.sample(range(1000), 20)) for _ in range(8)]
merged = list(heapq.merge(*lists))
assert merged == sorted(x for l in lists for x in l)
print("k-way merge of 8 lists of 20: ok, length", len(merged))

# 7. d-ary heaps: height and comparisons per operation.
for d in (2, 4, 8):
    n = 10 ** 6
    print(f"d={d}: height {math.ceil(math.log(n * (d - 1) + 1, d))} for n=1e6; decrease-key <= height compares, extract-min <= d * height")

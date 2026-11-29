"""Union-find: the cost of finds with and without the two heuristics, and applications.

Run: python3 union_find.py
"""
import math, random

class DSU:
    def __init__(self, n, rank=True, compress=True):
        self.p, self.r, self.rank, self.compress, self.steps = list(range(n)), [0] * n, rank, compress, 0
    def find(self, x):
        root = x
        while self.p[root] != root:
            root = self.p[root]; self.steps += 1
        if self.compress:
            while self.p[x] != root:
                self.p[x], x = root, self.p[x]
        return root
    def union(self, a, b):
        ra, rb = self.find(a), self.find(b)
        if ra == rb: return False
        if self.rank:
            if self.r[ra] > self.r[rb]: ra, rb = rb, ra
            self.p[ra] = rb
            if self.r[ra] == self.r[rb]: self.r[rb] += 1
        else:
            self.p[ra] = rb
        return True
    def height(self):
        def d(x):
            k = 0
            while self.p[x] != x: x = self.p[x]; k += 1
            return k
        return max(d(x) for x in range(len(self.p)))

random.seed(3)
# 1. The bad sequence for naive linking: union(i, i+1) then find(0) repeatedly.
n = 2000
for rank, comp in ((False, False), (False, True), (True, False), (True, True)):
    u = DSU(n, rank, comp)
    for i in range(n - 1): u.union(i, i + 1)
    h = u.height(); u.steps = 0
    for _ in range(n): u.find(0)
    print(f"chain unions n={n}, rank={rank!s:5} compress={comp!s:5}: tree height {h}, then {n} finds of 0 cost {u.steps} pointer steps")

# 2. Union by rank alone: height <= log2 n, and a rank-r root has >= 2^r nodes. Worst case: binomial-style merges.
for k in (10, 16):
    n = 2 ** k; u = DSU(n, True, False)
    step = 1
    while step < n:                                   # merge equal-sized trees pairwise
        for i in range(0, n, 2 * step): u.union(i, i + step)
        step *= 2
    print(f"union by rank, n=2^{k}: height {u.height()} = log2 n, max rank {max(u.r)}")

# 3. Random operations: total pointer steps per operation.
for n in (10 ** 4, 10 ** 5, 10 ** 6):
    m = 2 * n
    ops = [(random.randrange(n), random.randrange(n), random.random() < 0.5) for _ in range(m)]
    res = []
    for rank, comp in ((False, False), (True, False), (True, True)):
        if n > 10 ** 5 and not rank: res.append("skipped"); continue
        u = DSU(n, rank, comp)
        for a, b, is_union in ops:
            if is_union: u.union(a, b)
            else: u.find(a); u.find(b)
        res.append(f"{u.steps / m:.2f}")
    print(f"n={n}, {m} random ops: pointer steps per op  naive {res[0]}  rank only {res[1]}  rank+compression {res[2]}")

# 4. Ackermann's function and its inverse.
def A(k, j):
    if k == 0: return j + 1
    for _ in range(j + 1): j = A(k - 1, j)
    return j
print("A_k(1) for k = 0..3:", [A(k, 1) for k in range(4)])
# A_4(1) = A_3^(2)(1) = A_3(2047) > 2^2048 = 10^616: alpha(n) <= 4 for every n that fits in this universe.
print("A_4(1) = A_3(2047) > 2^2048 = 10^{:.0f}".format(2048 * math.log10(2)))

# 5. Kruskal's minimum spanning tree.
edges = [(4, "a", "b"), (8, "a", "h"), (11, "b", "h"), (8, "b", "c"), (7, "h", "i"), (1, "h", "g"), (2, "i", "c"), (6, "i", "g"),
         (7, "c", "d"), (4, "c", "f"), (2, "g", "f"), (14, "d", "f"), (9, "d", "e"), (10, "e", "f")]
names = sorted({x for _, a, b in edges for x in (a, b)}); idx = {v: i for i, v in enumerate(names)}
u = DSU(len(names)); tree = []
for w, a, b in sorted(edges):
    if u.union(idx[a], idx[b]): tree.append((a, b, w))
print("Kruskal MST:", tree, "weight", sum(w for *_, w in tree))

# 6. Connected components of a random graph: the giant component appears at m ~ n/2 edges.
n = 10 ** 5
for c in (0.3, 0.5, 0.7, 1.0, 2.0):
    u = DSU(n)
    for _ in range(int(c * n)): u.union(random.randrange(n), random.randrange(n))
    sizes = {}
    for x in range(n): r = u.find(x); sizes[r] = sizes.get(r, 0) + 1
    print(f"random graph n={n}, m={c}n edges: {len(sizes)} components, largest {max(sizes.values())} ({max(sizes.values()) / n:.1%})")

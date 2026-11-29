"""Complexity and big-O: the text's numbers, recomputed.

Run: python3 curriculum/chapters/computing/algorithms/complexity/sims/complexity.py
"""
import math
import time
from functools import lru_cache

import numpy as np

lg = math.log2

# 1. Crossovers: the smallest n >= 2 with c * n log2 n < n^2, i.e. n / log2 n > c.
for c in (10, 100, 1000):
    n = 2
    while n / lg(n) <= c:
        n += 1
    print(f"crossover of {c} n log n and n^2: n = {n}")

# 2. The hook's table at 1e9 steps per second.
for n in (10, 10**3, 10**6, 10**9):
    a, b = 100 * n * lg(n) / 1e9, n * n / 1e9
    print(f"n = {n:>10}: A {a:.3g} s, B {b:.3g} s")

# 3. log n! against its bounds (n/2) log(n/2) <= log n! <= n log n, and the 1/4 n log n claim for n >= 4.
for n in (4, 10, 100, 1000):
    L = sum(lg(i) for i in range(2, n + 1))
    print(f"n = {n}: (n/2)log(n/2) = {n/2*lg(n/2):.1f} <= log n! = {L:.1f} <= n log n = {n*lg(n):.1f}; n log n / 4 = {n*lg(n)/4:.1f}")

# 4. Loop counts from section 4(c), for n = 1000.
n = 1000
pairs = sum(1 for i in range(n) for j in range(i + 1, n))
dbl, i = 0, 1
while i <= n:
    i *= 2
    dbl += 1
harm = sum(len(range(0, n, i)) for i in range(1, n + 1))
H = sum(1 / i for i in range(1, n + 1))
print(f"pairs {pairs} = n(n-1)/2 = {n*(n-1)//2}; doubling loop {dbl} = floor(log2 n)+1 = {int(lg(n))+1}")
print(f"harmonic loop {harm}, n H_n = {n*H:.1f}, n H_n + n = {n*H+n:.1f}")

# 5. The recurrences of the corollary table, run exactly, with T(n)/g(n) printed for growing n.
def run(a, b, f, ks):
    @lru_cache(None)
    def T(n):
        return 1 if n <= 1 else a * T(n // b) + f(n)
    return [(b**k, T(b**k)) for k in ks]

print("merge sort T(1024) =", run(2, 2, lambda n: n, [10])[0][1], "(text: 11264)")
cases = [
    ("binary search", 1, 2, lambda n: 1, lambda n: lg(n)),
    ("merge sort", 2, 2, lambda n: n, lambda n: n * lg(n)),
    ("Karatsuba", 3, 2, lambda n: n, lambda n: n ** lg(3)),
    ("Strassen", 7, 2, lambda n: n * n, lambda n: n ** lg(7)),
    ("faded 3T(n/4)+n", 3, 4, lambda n: n, lambda n: n),
]
for name, a, b, f, g in cases:
    ratios = [T / g(N) for N, T in run(a, b, f, range(4, 17 if b == 2 else 10, 4 if b == 2 else 2))]
    print(f"{name:>16}: T(n)/g(n) =", " ".join(f"{r:.3f}" for r in ratios))

# 6. Akra-Bazzi exponent for median of medians: (1/5)^p + (7/10)^p = 1.
lo, hi = 0.0, 1.0
for _ in range(60):
    p = (lo + hi) / 2
    lo, hi = (p, hi) if 0.2**p + 0.7**p > 1 else (lo, p)
print(f"Akra-Bazzi p for T(n/5)+T(7n/10)+n: {p:.4f}")

# 7. The memory hierarchy: the same additions, in order and in a random order.
N = 10**7
x = np.random.default_rng(0).random(N)
order, perm = np.arange(N), np.random.default_rng(1).permutation(N)
for name, idx in (("in order", order), ("random order", perm)):
    t = time.perf_counter()
    for _ in range(3):
        s = x[idx].sum()
    print(f"sum {name}: {(time.perf_counter() - t) / 3 * 1e3:.0f} ms")

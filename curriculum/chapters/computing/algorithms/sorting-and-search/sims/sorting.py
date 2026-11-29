"""Sorting and searching: the text's counts, recomputed.

Run: python3 curriculum/chapters/computing/algorithms/sorting-and-search/sims/sorting.py
"""
import math
import random
from fractions import Fraction
from itertools import permutations

random.seed(1)


def merge_sort(a, cnt):
    if len(a) <= 1:
        return a
    m = len(a) // 2
    L, R = merge_sort(a[:m], cnt), merge_sort(a[m:], cnt)
    out, i, j = [], 0, 0
    while i < len(L) and j < len(R):
        cnt[0] += 1
        if R[j] < L[i]:
            out.append(R[j]); j += 1
        else:
            out.append(L[i]); i += 1
    return out + L[i:] + R[j:]


def quicksort(a, cnt):
    if len(a) <= 1:
        return a
    p = random.choice(a)
    cnt[0] += len(a) - 1
    return quicksort([x for x in a if x < p], cnt) + [p] + quicksort([x for x in a if x > p], cnt)


def insertion(a, cnt):
    a = a[:]
    for i in range(1, len(a)):
        j = i
        while j > 0:
            cnt[0] += 1
            if a[j] < a[j - 1]:
                a[j], a[j - 1] = a[j - 1], a[j]; j -= 1
            else:
                break
    return a


H = lambda n: sum(1 / k for k in range(1, n + 1))
n = 1000
lb = math.ceil(sum(math.log2(i) for i in range(2, n + 1)))
k = math.ceil(math.log2(n))
print(f"n = {n}: lower bound {lb}, merge worst formula {n*k - 2**k + 1}, quick expected {2*(n+1)*H(n) - 4*n:.1f}")

worst = 0
for _ in range(200):
    a = random.sample(range(10**6), n); c = [0]; assert merge_sort(a, c) == sorted(a); worst = max(worst, c[0])
print(f"merge sort, max over 200 random inputs: {worst} (<= {n*k - 2**k + 1})")
c = [0]; merge_sort(list(range(n)), c); print(f"merge sort on sorted input: {c[0]} (about n log2 n / 2 = {n*math.log2(n)/2:.0f})")
tot = 0
for _ in range(200):
    a = random.sample(range(10**6), n); c = [0]; quicksort(a, c); tot += c[0]
print(f"quicksort mean over 200 runs: {tot/200:.0f}")
c = [0]; insertion(random.sample(range(10**6), n), c); print(f"insertion sort, one random input: {c[0]} (about n^2/4 = {n*n//4})")
c = [0]; insertion(list(range(n, 0, -1)), c); print(f"insertion sort on reversed input: {c[0]} = n(n-1)/2 = {n*(n-1)//2}")

# Quicksort's exact expectation at n = 50, by simulation, and n = 4 exactly by enumerating pivots.
n = 50; tot = 0
for _ in range(2000):
    c = [0]; quicksort(random.sample(range(1000), n), c); tot += c[0]
print(f"n = 50: quicksort mean {tot/2000:.2f}, formula {2*(n+1)*H(n) - 4*n:.2f}")


def EQ(m):
    if m <= 1:
        return Fraction(0)
    return (m - 1) + sum(EQ(i) + EQ(m - 1 - i) for i in range(m)) / m


print("n = 4 exact expectation:", EQ(4), "= 29/6:", EQ(4) == Fraction(29, 6))

# Binary search never needs more than ceil(log2(n+1)) iterations.
def bsearch(a, x):
    lo, hi, it = 0, len(a) - 1, 0
    while lo <= hi:
        it += 1; mid = (lo + hi) // 2
        if a[mid] == x: return mid, it
        if a[mid] < x: lo = mid + 1
        else: hi = mid - 1
    return -1, it


ok = True
for n in range(1, 201):
    a = list(range(0, 2 * n, 2))
    m = max(bsearch(a, x)[1] for x in range(-1, 2 * n + 1))
    ok &= m == math.ceil(math.log2(n + 1))
print("binary search worst case equals ceil(log2(n+1)) for all n <= 200:", ok)

# Quickselect: comparisons per item, averaged.
def qselect(a, k, cnt):
    while True:
        if len(a) == 1: return a[0]
        p = random.choice(a); cnt[0] += len(a) - 1
        lo = [x for x in a if x < p]; hi = [x for x in a if x > p]
        if k < len(lo): a = lo
        elif k == len(lo): return p
        else: k -= len(lo) + 1; a = hi


n, tot = 10000, 0
for _ in range(100):
    a = random.sample(range(10**7), n); c = [0]; assert qselect(a, n // 2, c) == sorted(a)[n // 2]; tot += c[0]
print(f"quickselect for the median, n = {n}: {tot/100/n:.2f} comparisons per item (bound 4)")

# LSD radix sort, base 256, on 32-bit integers; and the worked example in base 10.
def radix(a, base, digits):
    for d in range(digits):
        buckets = [[] for _ in range(base)]
        for x in a:
            buckets[(x // base**d) % base].append(x)
        a = [x for b in buckets for x in b]
        if base == 10: print("  pass", d + 1, a)
    return a


radix([329, 457, 657, 839, 436, 720, 355], 10, 3)
a = [random.getrandbits(32) for _ in range(100000)]
print("radix sort of 100,000 32-bit keys correct:", radix(a, 256, 4) == sorted(a))

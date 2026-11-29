"""Divide and conquer: mergesort, the master theorem, Karatsuba, Strassen, closest pair and median of medians.

Run: python3 divide_and_conquer.py
"""
import math, random, time

# ---------- 1. Mergesort comparisons against n log2 n ----------
def merge_sort(a, cnt):
    if len(a) <= 1: return a
    m = len(a) // 2; L, R = merge_sort(a[:m], cnt), merge_sort(a[m:], cnt); out = []; i = j = 0
    while i < len(L) and j < len(R):
        cnt[0] += 1
        if L[i] <= R[j]: out.append(L[i]); i += 1
        else: out.append(R[j]); j += 1
    return out + L[i:] + R[j:]
r = random.Random(1)
for n in (2 ** 10, 2 ** 16):
    c = [0]; a = [r.random() for _ in range(n)]; assert merge_sort(a, c) == sorted(a)
    print(f"mergesort n={n}: {c[0]:,} comparisons, n log2 n = {n * int(math.log2(n)):,}, ratio {c[0] / (n * math.log2(n)):.3f}")

# ---------- 2. Master theorem: evaluate recurrences numerically ----------
def T(n, a, b, f, memo):
    if n <= 1: return 1
    if n in memo: return memo[n]
    v = a * T(n // b, a, b, f, memo) + f(n); memo[n] = v; return v
cases = [("T(n) = 2T(n/2) + n      (mergesort)", 2, 2, lambda n: n, lambda n: n * math.log2(n)),
         ("T(n) = 3T(n/2) + n      (Karatsuba)", 3, 2, lambda n: n, lambda n: n ** math.log2(3)),
         ("T(n) = 7T(n/2) + n^2    (Strassen)", 7, 2, lambda n: n * n, lambda n: n ** math.log2(7)),
         ("T(n) = 8T(n/2) + n^2    (naive blocks)", 8, 2, lambda n: n * n, lambda n: n ** 3),
         ("T(n) = T(n/2) + 1       (binary search)", 1, 2, lambda n: 1, lambda n: math.log2(n)),
         ("T(n) = 2T(n/2) + n^2", 2, 2, lambda n: n * n, lambda n: n * n)]
for name, a, b, f, g in cases:
    ratios = [T(2 ** k, a, b, f, {}) / g(2 ** k) for k in (10, 20, 30)]
    print(f"{name}: T(n)/g(n) at n = 2^10, 2^20, 2^30: " + ", ".join(f"{x:.3f}" for x in ratios))

# ---------- 3. Karatsuba: count single-digit multiplications ----------
def kara(x, y, cnt):
    if x < 10 or y < 10: cnt[0] += 1; return x * y
    m = max(len(str(x)), len(str(y))) // 2; p = 10 ** m
    a, b = divmod(x, p); c, d = divmod(y, p)
    ac, bd = kara(a, c, cnt), kara(b, d, cnt); mid = kara(a + b, c + d, cnt) - ac - bd
    return ac * p * p + mid * p + bd
print("1234 x 5678 =", kara(1234, 5678, [0]), "(check", 1234 * 5678, ")")
for digits in (64, 256, 1024):
    x, y = r.randrange(10 ** (digits - 1), 10 ** digits), r.randrange(10 ** (digits - 1), 10 ** digits); c = [0]
    assert kara(x, y, c) == x * y
    print(f"Karatsuba, {digits}-digit numbers: {c[0]:,} digit products vs {digits * digits:,} for the school method; n^log2(3) = {digits ** math.log2(3):,.0f}")

# ---------- 4. Strassen on 2x2 blocks: seven products ----------
def strassen2(A, B):
    (a, b), (c, d) = A; (e, f), (g, h) = B
    p1 = a * (f - h); p2 = (a + b) * h; p3 = (c + d) * e; p4 = d * (g - e)
    p5 = (a + d) * (e + h); p6 = (b - d) * (g + h); p7 = (a - c) * (e + f)
    return [[p5 + p4 - p2 + p6, p1 + p2], [p3 + p4, p1 + p5 - p3 - p7]]
A, B = [[1, 2], [3, 4]], [[5, 6], [7, 8]]
print("Strassen 2x2:", strassen2(A, B), "direct:", [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)])
for k in (1, 5, 10):
    n = 2 ** k; print(f"n = {n}: naive {n ** 3:,} scalar mults, Strassen all the way down {7 ** k:,}")

# ---------- 5. Closest pair: O(n log n) divide and conquer vs brute force ----------
def closest(pts):
    P = sorted(pts); checks = [0]
    def rec(P):
        n = len(P)
        if n <= 3:
            best = math.inf
            for i in range(n):
                for j in range(i + 1, n): checks[0] += 1; best = min(best, math.dist(P[i], P[j]))
            return best, sorted(P, key=lambda p: p[1])
        m = n // 2; xm = P[m][0]
        dl, Ly = rec(P[:m]); dr, Ry = rec(P[m:]); d = min(dl, dr)
        Y = []; i = j = 0                      # merge by y
        while i < len(Ly) or j < len(Ry):
            if j == len(Ry) or (i < len(Ly) and Ly[i][1] <= Ry[j][1]): Y.append(Ly[i]); i += 1
            else: Y.append(Ry[j]); j += 1
        S = [p for p in Y if abs(p[0] - xm) < d]; most = 0
        for i in range(len(S)):
            k = 0
            for j in range(i + 1, len(S)):
                if S[j][1] - S[i][1] >= d: break
                checks[0] += 1; k += 1; d = min(d, math.dist(S[i], S[j]))
            most = max(most, k)
        stats[0] = max(stats[0], most)
        return d, Y
    stats = [0]
    d, _ = rec(P)
    return d, checks[0], stats[0]
for n in (1000, 10000, 100000):
    pts = [(r.random(), r.random()) for _ in range(n)]
    t = time.perf_counter(); d, ch, most = closest(pts); t1 = time.perf_counter() - t
    line = f"closest pair n={n:,}: distance {d:.2e}, {ch:,} distance checks ({ch / n:.1f} per point), at most {most} strip neighbours checked per point, {t1:.2f} s"
    if n <= 10000:
        bf = min(math.dist(pts[i], pts[j]) for i in range(n) for j in range(i + 1, n)) if n <= 1000 else None
        if bf is not None: line += f"; brute force agrees: {bf == d} ({n * (n - 1) // 2:,} checks)"
    print(line)

# ---------- 6. Selection: median of medians vs quickselect ----------
def mom_select(a, k, cnt):
    if len(a) <= 5: cnt[0] += len(a) * len(a); return sorted(a)[k]
    meds = [sorted(a[i:i + 5])[len(a[i:i + 5]) // 2] for i in range(0, len(a), 5)]; cnt[0] += 7 * len(meds)
    pivot = mom_select(meds, len(meds) // 2, cnt)
    lo = [x for x in a if x < pivot]; hi = [x for x in a if x > pivot]; cnt[0] += len(a)
    if k < len(lo): return mom_select(lo, k, cnt)
    if k < len(a) - len(hi): return pivot
    return mom_select(hi, k - (len(a) - len(hi)), cnt)
def quickselect(a, k, cnt, rr):
    while True:
        if len(a) == 1: return a[0]
        p = rr.choice(a); lo = [x for x in a if x < p]; hi = [x for x in a if x > p]; cnt[0] += len(a)
        if k < len(lo): a = lo
        elif k < len(a) - len(hi): return p
        else: k -= len(a) - len(hi); a = hi
for n in (10 ** 4, 10 ** 5, 10 ** 6):
    a = r.sample(range(10 * n), n); c1, c2 = [0], [0]
    m1 = mom_select(a, n // 2, c1); m2 = quickselect(a, n // 2, c2, random.Random(3))
    assert m1 == m2 == sorted(a)[n // 2]
    print(f"median of {n:,}: median-of-medians ~{c1[0] / n:.1f}n comparisons, randomised quickselect ~{c2[0] / n:.1f}n")

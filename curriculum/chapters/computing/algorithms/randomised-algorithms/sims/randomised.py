"""Randomised algorithms: quicksort's comparisons, Karger's contraction, Miller-Rabin and Freivalds.

Run: python3 randomised.py
"""
import math, random, itertools

# ---------- 1. Randomised quicksort: comparisons against 2(n+1)H_n - 4n ----------
def quicksort_comparisons(a, r):
    count = 0
    def qs(xs):
        nonlocal count
        if len(xs) <= 1: return xs
        p = xs[r.randrange(len(xs))]
        count += len(xs) - 1
        return qs([x for x in xs if x < p]) + [p] + qs([x for x in xs if x > p])
    qs(a); return count
r = random.Random(1)
for n in (100, 1000, 10000):
    H = sum(1 / k for k in range(1, n + 1)); exact = 2 * (n + 1) * H - 4 * n
    trials = 200 if n <= 1000 else 30
    cs = [quicksort_comparisons(list(range(n)), r) for _ in range(trials)]
    mean = sum(cs) / trials; sd = (sum((c - mean) ** 2 for c in cs) / trials) ** 0.5
    print(f"quicksort n={n}: mean {mean:.0f} comparisons (formula {exact:.0f}, 1.39 n log2 n = {1.386 * n * math.log2(n):.0f}); sd {sd:.0f}; max {max(cs)} = {max(cs) / exact:.2f} x mean")
print("  first-element pivot on sorted input, n=1000:", 1000 * 999 // 2, "comparisons")

# ---------- 2. Karger's contraction ----------
def make_graph(r):
    """Two clusters of 6 vertices, dense inside, joined by 2 edges."""
    E = []
    for base in (0, 6):
        for u, v in itertools.combinations(range(base, base + 6), 2):
            if r.random() < 0.7: E.append((u, v))
        for i in range(base, base + 5): E.append((i, i + 1)) if (i, i + 1) not in E else None
    E += [(2, 8), (4, 10)]
    return 12, E
def min_cut_brute(n, E):
    best = None
    for mask in range(1, 2 ** (n - 1)):
        c = sum(((mask >> u) & 1) != ((mask >> v) & 1) for u, v in E)
        best = c if best is None else min(best, c)
    return best
def contract(n, E, r):
    parent = list(range(n))
    def find(x):
        while parent[x] != x: parent[x] = parent[parent[x]]; x = parent[x]
        return x
    comps = n; order = E[:]; r.shuffle(order)
    for u, v in order:            # a uniformly random order of edges = contracting uniformly random surviving edges
        if comps == 2: break
        a, b = find(u), find(v)
        if a != b: parent[a] = b; comps -= 1
    return sum(find(u) != find(v) for u, v in E)
n, E = make_graph(random.Random(4)); lam = min_cut_brute(n, E)
r = random.Random(9); runs = 20000
hits = sum(contract(n, E, r) == lam for _ in range(runs))
print(f"Karger: graph with n={n}, m={len(E)}, min cut {lam}; one contraction finds it in {hits / runs:.1%} of {runs} runs (guarantee 2/(n(n-1)) = {2 / (n * (n - 1)):.1%})")
p = hits / runs
for T in (1, 10, 50):
    print(f"  best of {T} runs fails with probability {(1 - p) ** T:.2e} (bound (1-2/(n(n-1)))^{T} = {(1 - 2 / (n * (n - 1))) ** T:.3f})")
# a cycle: every pair of edges is a min cut, the guarantee is tight
nc = 10; Ec = [(i, (i + 1) % nc) for i in range(nc)]
def contract_sides(n, E, r):
    parent = list(range(n))
    def find(x):
        while parent[x] != x: x = parent[x]
        return x
    comps = n; order = E[:]; r.shuffle(order)
    for u, v in order:
        if comps == 2: break
        a, b = find(u), find(v)
        if a != b: parent[a] = b; comps -= 1
    return frozenset(x for x in range(n) if find(x) == find(0))
target = frozenset(range(1, 6)); target = (target, frozenset(range(nc)) - target)
hits = sum(contract_sides(nc, Ec, r) in target for _ in range(runs))
print(f"  cycle of {nc}: all C(n,2) = {nc * (nc - 1) // 2} pairs of edges are minimum cuts; the one splitting off vertices 1-5 came out in {hits / runs:.2%} of runs, against exactly 1/C(n,2) = {2 / (nc * (nc - 1)):.2%}")

# ---------- 3. Fermat and Miller-Rabin ----------
def fermat_liars(n): return sum(pow(a, n - 1, n) == 1 for a in range(1, n))
def strong_liar(a, n):
    d, s = n - 1, 0
    while d % 2 == 0: d //= 2; s += 1
    x = pow(a, d, n)
    if x in (1, n - 1): return True
    for _ in range(s - 1):
        x = x * x % n
        if x == n - 1: return True
    return False
def is_prime(n): return n > 1 and all(n % p for p in range(2, int(n ** 0.5) + 1))
print(f"561 = 3*11*17: Fermat liars {fermat_liars(561)} of 560 ({fermat_liars(561) / 560:.0%}); strong liars {sum(strong_liar(a, 561) for a in range(1, 561))}")
worst = max(((sum(strong_liar(a, n) for a in range(1, n)) / (n - 1), n) for n in range(9, 3000, 2) if not is_prime(n)))
print(f"odd composites below 3000: largest fraction of strong liars {worst[0]:.3f} (n = {worst[1]}); Rabin's bound 1/4")
for n in (221, 1105, 2047):
    L = [a for a in range(1, n) if strong_liar(a, n)]
    print(f"  n={n}: {len(L)} strong liars of {n - 1}: {L[:8]}{'...' if len(L) > 8 else ''}")
def miller_rabin(n, k, r):
    if n < 4: return n in (2, 3)
    if n % 2 == 0: return False
    return all(strong_liar(r.randrange(2, n - 1), n) for _ in range(k))
M = 2 ** 89 - 1; N = (2 ** 61 - 1) * (2 ** 31 - 1)
print(f"Miller-Rabin with 20 rounds: 2^89-1 prime? {miller_rabin(M, 20, r)}; (2^61-1)(2^31-1) prime? {miller_rabin(N, 20, r)}")

# ---------- 4. Freivalds: check AB = C in O(n^2) per round ----------
nn = 60; rr = random.Random(3)
A = [[rr.randint(-5, 5) for _ in range(nn)] for _ in range(nn)]; B = [[rr.randint(-5, 5) for _ in range(nn)] for _ in range(nn)]
C = [[sum(A[i][k] * B[k][j] for k in range(nn)) for j in range(nn)] for i in range(nn)]
C[17][42] += 1
def mv(M, x): return [sum(a * b for a, b in zip(row, x)) for row in M]
caught = 0; R = 20000
for _ in range(R):
    x = [rr.randint(0, 1) for _ in range(nn)]
    caught += mv(A, mv(B, x)) != mv(C, x)
print(f"Freivalds: one wrong entry caught in {caught / R:.1%} of single rounds (exactly 1/2 in expectation: it is caught iff x_42 = 1); 20 rounds miss with probability <= 2^-20 = {2 ** -20:.1e}")

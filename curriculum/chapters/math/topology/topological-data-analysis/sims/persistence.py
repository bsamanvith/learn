"""Topological data analysis: Rips persistence by column reduction, checked against independent rank computations.

Run: python3 curriculum/chapters/math/topology/topological-data-analysis/sims/persistence.py
"""

import math, random
from itertools import combinations

def rips(pts):
    """persistence pairs (H0, H1) of the Vietoris-Rips filtration up to triangles, over Z/2"""
    n = len(pts); d = lambda i, j: math.dist(pts[i], pts[j])
    S = [(0.0, 0, (i,)) for i in range(n)]
    S += [(d(i, j), 1, (i, j)) for i, j in combinations(range(n), 2)]
    S += [(max(d(i, j), d(i, l), d(j, l)), 2, (i, j, l)) for i, j, l in combinations(range(n), 3)]
    S.sort(key=lambda s: (s[0], s[1]))
    idx = {s[2]: o for o, s in enumerate(S)}
    owner, h0, h1, paired = {}, [], [], set()
    R = []
    for o, (v, dim, f) in enumerate(S):
        col = set(idx[g] for g in combinations(f, dim)) if dim else set()
        while col and max(col) in owner:
            col ^= R[owner[max(col)]]
        R.append(col)
        if col:
            lo = max(col); owner[lo] = o; paired |= {lo, o}
            b = S[lo]
            if v > b[0]: (h0 if b[1] == 0 else h1).append((b[0], v))
    for o, (v, dim, f) in enumerate(S):
        if o not in paired and dim < 2: (h1 if dim else h0).append((v, math.inf))
    return sorted(h0), sorted(h1), S

def betti_at(bars, e): return sum(1 for b, d in bars if b <= e < d)

def rank2(rows):
    """rank over Z/2 of vectors given as Python ints (bitsets)"""
    basis = {}
    for r in rows:
        while r:
            h = r.bit_length() - 1
            if h in basis: r ^= basis[h]
            else: basis[h] = r; break
    return len(basis)

def betti_direct(pts, e):
    """beta_0, beta_1 of the Rips complex at scale e, by union-find and a rank over Z/2"""
    n = len(pts); d = lambda i, j: math.dist(pts[i], pts[j])
    E = [(i, j) for i, j in combinations(range(n), 2) if d(i, j) <= e]
    T = [t for t in combinations(range(n), 3) if all(d(a, b) <= e for a, b in combinations(t, 2))]
    par = list(range(n))
    def find(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for i, j in E: par[find(i)] = find(j)
    b0 = len({find(i) for i in range(n)})
    eid = {e_: k for k, e_ in enumerate(E)}
    r2 = rank2([sum(1 << eid[f] for f in combinations(t, 2)) for t in T])
    return b0, len(E) - (n - b0) - r2, len(E), len(T)

def bottleneck(A, B):
    """exact bottleneck distance between finite diagrams (lists of (birth, death)), L-infinity, with the diagonal"""
    A, B = list(A), list(B); m, n = len(A), len(B)
    inf = lambda p, q: max(abs(p[0] - q[0]), abs(p[1] - q[1]))
    half = lambda p: (p[1] - p[0]) / 2
    cands = sorted({0.0} | {inf(a, b) for a in A for b in B} | {half(p) for p in A + B})
    def ok(t):
        # left: A then diagonal copies of B; right: B then diagonal copies of A
        adj = [[j for j in range(n) if inf(A[i], B[j]) <= t] + ([n + i] if half(A[i]) <= t else []) for i in range(m)]
        adj += [([j] if half(B[j]) <= t else []) + [n + i for i in range(m)] for j in range(n)]
        match = [-1] * (m + n)
        def aug(u, seen):
            for v in adj[u]:
                if v not in seen:
                    seen.add(v)
                    if match[v] < 0 or aug(match[v], seen): match[v] = u; return True
            return False
        return all(aug(u, set()) for u in range(m + n))
    lo, hi = 0, len(cands) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(cands[mid]): hi = mid
        else: lo = mid + 1
    return cands[lo]

# ---- 1. evenly spaced points on a circle: one H1 bar, born at the side 2 sin(pi/n) ----
for n in (6, 9, 12, 16):
    pts = [(math.cos(2 * math.pi * i / n), math.sin(2 * math.pi * i / n)) for i in range(n)]
    h0, h1, _ = rips(pts)
    long = [b for b in h1 if b[1] - b[0] > 1e-9]
    assert len(long) == 1
    born, died = long[0]
    assert abs(born - 2 * math.sin(math.pi / n)) < 1e-12
    # it dies when the first triangle containing the centre appears: arcs a + b + c = n, each < n/2
    best = min(max(2 * math.sin(math.pi * a / n), 2 * math.sin(math.pi * b / n), 2 * math.sin(math.pi * (n - a - b) / n))
               for a in range(1, n) for b in range(1, n - a) if max(a, b, n - a - b) < n / 2)
    assert abs(died - best) < 1e-12, (n, died, best)
    if n % 3 == 0: assert abs(died - math.sqrt(3)) < 1e-12
    print(f"circle, n = {n:2d}: H1 bar [{born:.4f}, {died:.4f})")

# ---- 2. H0 = single linkage: the finite deaths are the minimum spanning tree's edge lengths ----
rnd = random.Random(7)
def noisy_circle(n, s, r=1.0, c=(0, 0)):
    return [(c[0] + (r + s * rnd.gauss(0, 1)) * math.cos(2 * math.pi * (i + 0.3 * rnd.random()) / n),
             c[1] + (r + s * rnd.gauss(0, 1)) * math.sin(2 * math.pi * (i + 0.3 * rnd.random()) / n)) for i in range(n)]
for trial in range(4):
    pts = [(rnd.uniform(-1, 1), rnd.uniform(-1, 1)) for _ in range(12)]
    h0, h1, S = rips(pts)
    # Prim's algorithm
    inT, mst, best = {0}, [], {j: math.dist(pts[0], pts[j]) for j in range(1, 12)}
    while best:
        j = min(best, key=best.get); mst.append(best.pop(j)); inT.add(j)
        for l in best: best[l] = min(best[l], math.dist(pts[j], pts[l]))
    assert sorted(d for b, d in h0 if d < math.inf) == sorted(mst) and sum(d == math.inf for b, d in h0) == 1
print("H0 bars are the minimum spanning tree edge lengths (single-linkage clustering)")

# ---- 3. the persistence pairs give the same Betti numbers as direct rank computations ----
for pts in (noisy_circle(14, 0.08), noisy_circle(9, 0.05, 0.6, (-0.8, 0.2)) + noisy_circle(9, 0.05, 0.5, (0.8, -0.2)),
            [(rnd.uniform(-1.3, 1.3), rnd.uniform(-1.3, 1.3)) for _ in range(14)]):
    h0, h1, _ = rips(pts)
    for e in (0.1, 0.3, 0.45, 0.6, 0.8, 1.0, 1.3, 1.7, 2.5):
        b0, b1, E, T = betti_direct(pts, e)
        assert (b0, b1) == (betti_at(h0, e), betti_at(h1, e)), (e, b0, b1)
print("Betti numbers from barcodes = Betti numbers from ranks, on 27 complexes")

# ---- 4. two circles: two long H1 bars; three clusters: three long H0 bars ----
two = noisy_circle(10, 0.03, 0.62, (-0.78, 0.2)) + noisy_circle(10, 0.03, 0.5, (0.78, -0.2))
_, h1, _ = rips(two)
assert sum(1 for b, d in h1 if d - b > 0.3) == 2
blobs = [(c[0] + 0.16 * rnd.gauss(0, 1), c[1] + 0.16 * rnd.gauss(0, 1)) for i in range(18) for c in [[(-0.8, -0.5), (0.85, -0.35), (0, 0.85)][i % 3]]]
h0, _, _ = rips(blobs)
assert sum(1 for b, d in h0 if d > 0.6) == 3
print("two circles -> 2 long H1 bars; three clusters -> 3 long H0 bars")

# ---- 5. stability: moving every point by at most delta moves each diagram by at most 2 delta in bottleneck distance ----
worst = 0
for trial in range(12):
    X = noisy_circle(12, 0.06)
    delta = rnd.choice((0.02, 0.05, 0.1, 0.2))
    Y = []
    for p in X:
        t = rnd.uniform(0, 2 * math.pi); s = delta * rnd.uniform(0.5, 1)
        Y.append((p[0] + s * math.cos(t), p[1] + s * math.sin(t)))
    hX, hY = rips(X), rips(Y)
    for k in (0, 1):
        A = [b for b in hX[k] if b[1] < math.inf]; B = [b for b in hY[k] if b[1] < math.inf]
        db = bottleneck(A, B)
        assert db <= 2 * delta + 1e-12, (db, delta)
        worst = max(worst, db / (2 * delta))
print(f"stability: bottleneck distance <= 2 delta on 24 diagrams (largest ratio {worst:.3f})")

# ---- 6. the Euler characteristic of the 2-skeleton, V - E + T = b0 - b1 + b2 ----
pts = noisy_circle(10, 0.05)
for e in (0.3, 0.7, 1.2, 2.5):
    b0, b1, E, T = betti_direct(pts, e)
    n = len(pts); d = lambda i, j: math.dist(pts[i], pts[j])
    Es = [(i, j) for i, j in combinations(range(n), 2) if d(i, j) <= e]
    Ts = [t for t in combinations(range(n), 3) if all(d(a, b) <= e for a, b in combinations(t, 2))]
    eid = {x: k for k, x in enumerate(Es)}
    r2 = rank2([sum(1 << eid[f] for f in combinations(t, 2)) for t in Ts])
    b2 = T - r2                                   # no 3-simplices in the 2-skeleton
    assert n - E + T == b0 - b1 + b2
print("Euler characteristic V - E + T = b0 - b1 + b2 at four scales")

print("all checks passed")

"""The probabilistic method: numbers quoted in the tour and text. Run: python3 probmethod.py"""
from math import comb, e, exp, log, sqrt
import numpy as np
rng = np.random.default_rng(0)

# 1. Erdős (1947): if C(n,k) 2^{1 - C(k,2)} < 1, some 2-colouring of K_n has no monochromatic K_k, so R(k,k) > n.
def erdos(k):
    n = k
    while comb(n + 1, k) * 2.0 ** (1 - comb(k, 2)) < 1: n += 1
    return n
def deletion(k):   # R(k,k) > n - C(n,k) 2^{1-C(k,2)} for every n; maximise
    return max(n - comb(n, k) * 2.0 ** (1 - comb(k, 2)) for n in range(k, 20000))
def lll(k):        # symmetric LLL: e p (d + 1) <= 1 with d = C(k,2) C(n, k-2)
    p = 2.0 ** (1 - comb(k, 2)); n = k
    while e * p * (comb(k, 2) * comb(n + 1, k - 2) + 1) <= 1: n += 1
    return n
for k in (4, 5, 6, 8, 10, 15, 20):
    print(f"1. k = {k}: Erdős R(k,k) > {erdos(k)}; deletion > {int(deletion(k)) if k <= 10 else '-'}; local lemma > {lll(k)}; "
          f"2^(k/2) = {2 ** (k / 2):.1f}; k 2^(k/2)/(e sqrt2) = {k * 2 ** (k / 2) / (e * sqrt(2)):.1f}; sqrt2/e k 2^(k/2) = {sqrt(2) / e * k * 2 ** (k / 2):.1f}")
print("   known: R(4,4) = 18, 43 <= R(5,5) <= 46")

# 2. Paley graph P17 (quadratic residues mod 17): no K4 in it or its complement, so R(4,4) > 17.
q = 17; res = {(x * x) % q for x in range(1, q)}
A = np.array([[1 if i != j and (i - j) % q in res else 0 for j in range(q)] for i in range(q)])
from itertools import combinations
def has_clique(A, k):
    n = len(A)
    return any(all(A[a, b] for a, b in combinations(S, 2)) for S in combinations(range(n), k))
print(f"2. Paley(17): K4 in graph? {has_clique(A, 4)}; K4 in complement? {has_clique(1 - A - np.eye(q, dtype=int), 4)}; "
      f"expected monochromatic K4 in a random colouring of K17: {comb(17, 4) * 2 ** (1 - 6):.2f}")
trials = 20000; good = 0
for _ in range(trials):
    U = np.triu(rng.random((17, 17)) < 0.5, 1); B = (U | U.T).astype(int)
    # quick check: any monochromatic K4?
    found = False
    for S in combinations(range(17), 4):
        s = [B[a, b] for a, b in combinations(S, 2)]
        if all(s) or not any(s): found = True; break
    good += not found
    if _ >= 1999: trials = _ + 1; break
print(f"   random colourings of K17 with no monochromatic K4: {good} of {trials}")

# 3. Existence by expectation: a random cut has m/2 edges; Caro-Wei independent sets.
def gnp(n, p, r):
    U = np.triu(r.random((n, n)) < p, 1); return (U | U.T)
n, p = 100, 0.1; G = gnp(n, p, rng); m = G.sum() // 2
cuts = [];
for _ in range(2000):
    s = rng.random(n) < 0.5; cuts.append(G[s][:, ~s].sum())
print(f"3. G(100, 0.1): m = {m}, mean random cut {np.mean(cuts):.1f} (m/2 = {m / 2}), best of 2000 random cuts {max(cuts)}")
d = G.sum(1); cw = np.sum(1 / (d + 1))
best = 0
for _ in range(2000):   # random order greedy: keep v if it precedes all its neighbours
    pi = rng.permutation(n); pos = np.empty(n, int); pos[pi] = np.arange(n)
    I = [v for v in range(n) if all(pos[v] < pos[u] for u in np.nonzero(G[v])[0])]
    best = max(best, len(I))
print(f"   Caro-Wei sum 1/(d+1) = {cw:.2f}; largest independent set found by random-order selection: {best}")

# 4. Thresholds: triangle in G(n, c/n), isolated vertex in G(n, (log n + c)/n), K4 in G(n, c n^{-2/3}).
def triangles(G):
    Gf = G.astype(float); return int(np.trace(Gf @ Gf @ Gf) / 6)
n = 400
for c in (0.5, 1, 1.5, 2, 3):
    T = 1000; z = 0; cnt = []
    for _ in range(T):
        t = triangles(gnp(n, c / n, rng)); cnt.append(t); z += t == 0
    print(f"4. triangles, n = {n}, p = c/n, c = {c}: E[X] = {comb(n, 3) * (c / n) ** 3:.3f} (c^3/6 = {c ** 3 / 6:.3f}); "
          f"mean {np.mean(cnt):.3f}; P(X = 0) = {z / T:.3f} vs exp(-c^3/6) = {exp(-c ** 3 / 6):.3f}")
for c in (-1, 0, 1, 2):
    T = 1000; z = 0
    for _ in range(T): z += (gnp(n, (log(n) + c) / n, rng).sum(1) > 0).all()
    print(f"   isolated vertices, p = (log n + c)/n, c = {c}: P(none) = {z / T:.3f} vs exp(-e^-c) = {exp(-exp(-c)):.3f}")

# 5. Second moment for triangles: Var X / (E X)^2 at p = c/n and p = n^{-1/2}.
def triangle_moments(n, p):
    EX = comb(n, 3) * p ** 3
    # pairs sharing one edge: C(n,3) * 3 * (n - 3) * p^5 ; Var = EX - EX p^3 + shared-edge pairs (p^5 - p^6)
    var = comb(n, 3) * (p ** 3 - p ** 6) + comb(n, 3) * 3 * (n - 3) * (p ** 5 - p ** 6)
    return EX, var
for n, p in ((400, 3 / 400), (400, 10 / 400), (400, 400 ** -0.5)):
    EX, var = triangle_moments(n, p)
    print(f"5. n = {n}, p = {p:.4f}: E[X] = {EX:.2f}, Var = {var:.2f}, Chebyshev P(X = 0) <= Var/E^2 = {var / EX ** 2:.4f}")

# 6. The local lemma, algorithmically: Moser-Tardos on random 10-SAT.
def moser_tardos(nv, clauses, r):
    x = r.random(nv) < 0.5; resamples = 0
    occ = [[] for _ in range(nv)]
    for ci, cl in enumerate(clauses):
        for v, s in cl: occ[v].append(ci)
    def violated(ci): return all(x[v] != s for v, s in clauses[ci])
    bad = [ci for ci in range(len(clauses)) if violated(ci)]
    stack = set(bad)
    while stack:
        ci = stack.pop()
        if not violated(ci): continue
        for v, s in clauses[ci]: x[v] = r.random() < 0.5
        resamples += 1
        for v, s in clauses[ci]:
            for cj in occ[v]:
                if violated(cj): stack.add(cj)
    return resamples, all(not violated(ci) for ci in range(len(clauses)))
for k, nv, m in ((10, 2000, 4000), (10, 2000, 8000), (6, 3000, 3000)):
    clauses = [[(int(v), bool(rng.random() < 0.5)) for v in rng.choice(nv, k, replace=False)] for _ in range(m)]
    occ = np.zeros(nv, int)
    for cl in clauses:
        for v, s in cl: occ[v] += 1
    dmax = max(sum(occ[v] - 1 for v, s in cl) for cl in clauses)
    res, ok = moser_tardos(nv, clauses, rng)
    print(f"6. random {k}-SAT, {nv} vars, {m} clauses: max dependency d <= {dmax}, LLL needs e 2^-k (d+1) <= 1: {e * 2 ** -k * (dmax + 1):.3f}; "
          f"Moser-Tardos resamples {res}, satisfied {ok}; initially violated ~ m 2^-k = {m * 2 ** -k:.1f}")

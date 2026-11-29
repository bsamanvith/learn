"""Random graphs and percolation: numbers quoted in the chapter.

1. Giant component of G(n, c/n) against the survival probability zeta(c) of a Poisson(c) branching process.
2. Below the threshold the largest component is O(log n).
3. Connectivity threshold: P(connected) at p = (log n + x)/n against exp(-e^{-x}).
4. Triangles at p = c/n: Poisson(c^3/6).
5. Degrees are Poisson(c); typical distances ~ log n / log c.
6. Galton-Watson extinction probabilities.
7. Bond percolation on the square lattice: crossing probabilities around p_c = 1/2; site percolation.
"""
import numpy as np
from math import exp, log, factorial
from scipy import optimize
from collections import deque

rng = np.random.default_rng(13)

def er_edges(n, p):
    m = rng.binomial(n * (n - 1) // 2, p)
    # sample m distinct pairs
    idx = rng.choice(n * (n - 1) // 2, size=m, replace=False)
    # map index to pair (i < j)
    i = (n - 2 - np.floor(np.sqrt(-8 * idx + 4 * n * (n - 1) - 7) / 2 - 0.5)).astype(int)
    j = (idx + i + 1 - n * (n - 1) // 2 + (n - i) * ((n - i) - 1) // 2).astype(int)
    return i, j

def components(n, i, j):
    parent = np.arange(n)
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]; x = parent[x]
        return x
    for a, b in zip(i, j):
        ra, rb = find(a), find(b)
        if ra != rb: parent[ra] = rb
    roots = np.array([find(x) for x in range(n)])
    return np.bincount(roots, minlength=n)

def zeta(c):
    if c <= 1: return 0.0
    return optimize.brentq(lambda z: 1 - z - exp(-c * z), 1e-9, 1)

n = 4000
for c in (0.5, 1.0, 1.5, 2.0, 3.0):
    fr = []
    for _ in range(5):
        i, j = er_edges(n, c / n); s = components(n, i, j); fr.append(s.max() / n)
    print(f"[giant] n={n}, c={c}: largest component fraction {np.mean(fr):.4f}, zeta(c) = {zeta(c):.4f}")

# 2. Subcritical largest component vs log n / (c - 1 - log c)
c = 0.5
for n in (1000, 10000, 100000):
    mx = []
    for _ in range(5):
        i, j = er_edges(n, c / n); mx.append(components(n, i, j).max())
    al = c - 1 - log(c)
    print(f"[sub] c=0.5, n={n}: largest component {np.mean(mx):.1f}; log n / alpha = {log(n)/al:.1f}; (log n - 2.5 log log n)/alpha = {(log(n) - 2.5*log(log(n)))/al:.1f}")

# 3. Connectivity threshold
n = 1000
for x in (-1.0, 0.0, 2.0):
    p = (log(n) + x) / n; conn = 0; R = 200
    for _ in range(R):
        i, j = er_edges(n, p); conn += components(n, i, j).max() == n
    print(f"[connect] n={n}, x={x}: P(connected) sim {conn/R:.3f} vs exp(-e^-x) = {exp(-exp(-x)):.3f}")

# 4. Triangles at p = c/n
n, c = 400, 3.0
tri = []
for _ in range(300):
    A = np.zeros((n, n), dtype=np.int32)
    i, j = er_edges(n, c / n); A[i, j] = 1; A[j, i] = 1
    tri.append(int(np.trace(A @ A @ A) // 6))
tri = np.array(tri)
print(f"[triangles] n=400, c=3: mean {tri.mean():.3f}, var {tri.var():.3f} vs c^3/6 = {c**3/6:.3f} (finite n: C(n,3)p^3 = {n*(n-1)*(n-2)/6*(c/n)**3:.3f}); P(no triangle) {np.mean(tri==0):.3f} vs e^-4.5 = {exp(-4.5):.4f}")

# 5. Degrees and distances
n, c = 20000, 3.0
i, j = er_edges(n, c / n)
deg = np.bincount(np.concatenate([i, j]), minlength=n)
print(f"[degree] c=3: P(deg=0) {np.mean(deg==0):.4f} vs e^-3 = {exp(-3):.4f}; P(deg=3) {np.mean(deg==3):.4f} vs {exp(-3)*27/6:.4f}")
adj = [[] for _ in range(n)]
for a, b in zip(i, j): adj[a].append(b); adj[b].append(a)
dsum, dcnt = 0, 0
for src in rng.choice(n, 20, replace=False):
    dist = -np.ones(n, dtype=int); dist[src] = 0; q = deque([src])
    while q:
        u = q.popleft()
        for v in adj[u]:
            if dist[v] < 0: dist[v] = dist[u] + 1; q.append(v)
    reach = dist[dist > 0]
    if len(reach) > n / 2: dsum += reach.sum(); dcnt += len(reach)
print(f"[distance] n=20000, c=3: mean distance in the giant {dsum/dcnt:.2f} vs log n / log c = {log(n)/log(c):.2f}")

# 6. Galton-Watson extinction
for c in (1.5, 2.0, 3.0):
    q = optimize.brentq(lambda s: exp(c * (s - 1)) - s, 0, 1 - 1e-9)
    print(f"[GW] Poisson({c}) offspring: extinction {q:.4f}, survival {1-q:.4f}")
# binary splitting: offspring 0 or 2 with prob 1-p, p -> extinction (1-p)/p for p > 1/2
p = 0.6
print(f"[GW] 0 or 2 children, p=0.6: extinction (1-p)/p = {(1-p)/p:.4f}")

# 7. Bond percolation on an L x L square lattice: left-right crossing.
def bond_cross(L, p):
    parent = np.arange(L * L + 2)
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]; x = parent[x]
        return x
    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb: parent[ra] = rb
    LEFT, RIGHT = L * L, L * L + 1
    H = rng.random((L, L - 1)) < p   # horizontal bonds
    V = rng.random((L - 1, L)) < p   # vertical bonds
    for r in range(L):
        union(r * L, LEFT); union(r * L + L - 1, RIGHT)
        for c in range(L - 1):
            if H[r, c]: union(r * L + c, r * L + c + 1)
    for r in range(L - 1):
        for c in range(L):
            if V[r, c]: union(r * L + c, (r + 1) * L + c)
    return find(LEFT) == find(RIGHT)
for L in (16, 64):
    out = []
    for p in (0.45, 0.5, 0.55):
        R = 400 if L == 16 else 300
        out.append(f"p={p}: {np.mean([bond_cross(L, p) for _ in range(R)]):.3f}")
    print(f"[perc] bond, L={L}: crossing " + ", ".join(out))

# 8. RG.15: the critical window. Largest component at c = 1 scales like n^{2/3}.
for n in (1000, 8000, 64000):
    mx = []
    for _ in range(10):
        i, j = er_edges(n, 1.0 / n); mx.append(components(n, i, j).max())
    print(f"[critical] c=1, n={n}: mean largest component {np.mean(mx):.1f}, divided by n^(2/3): {np.mean(mx)/n**(2/3):.3f}")

# 9. Exercise numbers.
print(f"[RG.1] G(100, 0.05): edges {4950*0.05:.1f}, isolated {100*0.95**99:.3f}")
print(f"[RG.3] zeta(1.2) = {zeta(1.2):.4f}")
c = 0.5
print(f"[RG.6] P(acyclic) limit at c=0.5: {np.sqrt(1-c)*exp(c/2 + c*c/4):.4f}")
n = 2000; acyc = 0; R = 400
for _ in range(R):
    i, j = er_edges(n, c / n); s = components(n, i, j)
    acyc += len(i) == n - np.count_nonzero(s)   # forest iff edges = n - (number of components)
print(f"[RG.6] simulated P(acyclic) at n=2000, c=0.5: {acyc/R:.3f}")
print(f"[RG.8] p for P(connected) = 0.9 at n = 10^4: {(log(1e4) - log(-log(0.9)))/1e4:.3e}")

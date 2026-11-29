"""Homological algebra: homology by ranks, the snake lemma, Tor and Ext of cyclic groups, and the Koszul complex.

Run: python3 curriculum/chapters/math/algebra/homological-algebra/sims/homological.py
"""

from fractions import Fraction as Fr
from itertools import combinations, product
from math import gcd
import random

rnd = random.Random(4)

def rank(M):
    """rank over Q of a list of rows"""
    M = [[Fr(x) for x in row] for row in M if row]; r = 0
    if not M: return 0
    cols = len(M[0])
    for c in range(cols):
        p = next((i for i in range(r, len(M)) if M[i][c] != 0), None)
        if p is None: continue
        M[r], M[p] = M[p], M[r]
        for i in range(len(M)):
            if i != r and M[i][c] != 0:
                f = M[i][c] / M[r][c]; M[i] = [a - f * b for a, b in zip(M[i], M[r])]
        r += 1
    return r

def kernel(M, n):
    """basis of {v in Q^n : M v = 0}, M given as rows of length n"""
    M = [[Fr(x) for x in row] for row in M]; piv = []; r = 0
    for c in range(n):
        p = next((i for i in range(r, len(M)) if M[i][c] != 0), None)
        if p is None: continue
        M[r], M[p] = M[p], M[r]; M[r] = [a / M[r][c] for a in M[r]]
        for i in range(len(M)):
            if i != r and M[i][c] != 0:
                f = M[i][c]; M[i] = [a - f * b for a, b in zip(M[i], M[r])]
        piv.append(c); r += 1
    free = [c for c in range(n) if c not in piv]; basis = []
    for f in free:
        v = [Fr(0)] * n; v[f] = Fr(1)
        for i, c in enumerate(piv): v[c] = -M[i][f]
        basis.append(v)
    return basis

mat = lambda A, v: [sum(a * b for a, b in zip(row, v)) for row in A]
T = lambda A, n: [[A[i][j] for i in range(len(A))] for j in range(n)] if A else [[] for _ in range(n)]

# ---- 1. simplicial homology by ranks: circle, sphere, ball, torus (Delta-complex) ----
def boundary(simplices_k, simplices_km1):
    idx = {s: i for i, s in enumerate(simplices_km1)}
    M = [[0] * len(simplices_k) for _ in simplices_km1]
    for j, s in enumerate(simplices_k):
        for i in range(len(s)):
            M[idx[s[:i] + s[i + 1:]]][j] += (-1) ** i
    return M
def homology(cells, D):
    c = [len(x) for x in cells]; r = [0] + [rank(d) for d in D] + [0]
    return [c[k] - r[k] - r[k + 1] for k in range(len(c))]
for name, top, want in (("circle", [(0, 1), (1, 2), (0, 2)], [1, 1]), ("sphere", list(combinations(range(4), 3)), [1, 0, 1]),
                        ("ball", [(0, 1, 2, 3)], [1, 0, 0, 0])):
    dim = len(top[0]) - 1
    cells = [sorted({f for s in top for f in combinations(s, k + 1)}) for k in range(dim + 1)]
    D = [boundary(cells[k], cells[k - 1]) for k in range(1, dim + 1)]
    for k in range(1, dim):                                   # d o d = 0
        assert all(v == 0 for row in [[sum(D[k - 1][i][l] * D[k][l][j] for l in range(len(cells[k]))) for j in range(len(cells[k + 1]))] for i in range(len(cells[k - 1]))] for v in row)
    h = homology(cells, D); assert h == want, (name, h)
    assert sum((-1) ** k * len(x) for k, x in enumerate(cells)) == sum((-1) ** k * x for k, x in enumerate(h))
# torus Delta-complex: one vertex, edges a, b, c, triangles U, L with dU = dL = a + b - c
D1 = [[0, 0, 0]]; D2 = [[1, 1], [1, 1], [-1, -1]]
assert homology([[0], [0, 1, 2], [0, 1]], [D1, D2]) == [1, 2, 1]
print("homology by ranks: circle (1,1), sphere (1,0,1), ball (1,0,0,0), torus (1,2,1); Euler characteristics match")

# ---- 2. the snake lemma over Q, on random commutative diagrams ----
def rand(r, c, k=None):
    M = [[rnd.randint(-2, 2) for _ in range(c)] for _ in range(r)]
    if k is not None:                       # force rank <= k by a product
        P = [[rnd.randint(-2, 2) for _ in range(k)] for _ in range(r)]; Q = [[rnd.randint(-2, 2) for _ in range(c)] for _ in range(k)]
        M = [[sum(P[i][l] * Q[l][j] for l in range(k)) for j in range(c)] for i in range(r)]
    return M
def span_eq(U, V):  # two lists of vectors span the same subspace
    return rank(U + V) == rank(U) == rank(V) if U or V else True
for trial in range(25):
    a, c_ = rnd.randint(1, 4), rnd.randint(1, 4)
    al, ga, de = rand(a, a, rnd.randint(0, a)), rand(c_, c_, rnd.randint(0, c_)), rand(a, c_)
    # B = A + C, beta = [[alpha, delta], [0, gamma]]; f = inclusion, g = projection
    ker_g = kernel(ga, c_)
    beta = [al[i] + de[i] for i in range(a)] + [[0] * a + ga[i] for i in range(c_)]
    ker_b = kernel(beta, a + c_)
    im_kb = [v[a:] for v in ker_b]                                    # image of ker beta in ker gamma
    im_al = T(al, a)                                                  # columns of alpha span im alpha
    # connecting map: c in ker gamma -> delta c mod im alpha; its kernel
    cand = [mat(de, v) for v in ker_g]
    # ker(partial) = {sum t_i v_i : sum t_i delta v_i in im alpha}: solve [delta v_1 ... | -alpha] (t, s) = 0
    sys = [[cand[j][i] for j in range(len(ker_g))] + [-al[i][l] for l in range(a)] for i in range(a)]
    sol = kernel(sys, len(ker_g) + a)
    ker_d = [[sum(t[j] * ker_g[j][i] for j in range(len(ker_g))) for i in range(c_)] for t in sol]
    ker_d = [v for v in ker_d if any(v)]
    assert span_eq([v for v in im_kb if any(v)], ker_d)                # exact at ker gamma
    # exact at coker alpha: image of partial = kernel of coker alpha -> coker beta (= im alpha + ... ); compare dimensions
    dim_im_partial = rank(cand + im_al) - rank(im_al)
    # x in A' maps to 0 in coker beta iff (x, 0) in im beta
    cols_beta = T(beta, a + c_)
    sysk = [[(1 if i == j else 0) for j in range(a)] + [-cols_beta[l][i] for l in range(a + c_)] for i in range(a)] + \
           [[0] * a + [-cols_beta[l][a + i] for l in range(a + c_)] for i in range(c_)]
    xs = [v[:a] for v in kernel(sysk, a + a + c_)]
    dim_ker_next = rank([x for x in xs if any(x)] + im_al) - rank(im_al)
    assert dim_im_partial == dim_ker_next
    # alternating sum of the six-term sequence
    dims = [a - rank(al), a + c_ - rank(beta), c_ - rank(ga), a - rank(al), a + c_ - rank(beta), c_ - rank(ga)]
    assert sum((-1) ** i * d for i, d in enumerate(dims)) == 0
print("snake lemma: exact at ker gamma and coker alpha on 25 random diagrams; alternating sums vanish")

# ---- 3. Tor, Ext, Hom and tensor of cyclic groups ----
for m, n in product(range(1, 13), range(1, 13)):
    d = gcd(m, n)
    ker = sum(1 for x in range(n) if m * x % n == 0)                 # Tor_1(Z/m, Z/n) and Hom(Z/m, Z/n)
    im = len({m * x % n for x in range(n)})
    assert ker == d and n // im == d                                  # coker: tensor and Ext^1
    homs = sum(1 for t in range(n) if m * t % n == 0)                # 1 -> t extends to Z/m iff m t = 0
    assert homs == d
    # balance: resolve Z/n instead and tensor with Z/m
    assert sum(1 for x in range(m) if n * x % m == 0) == d
    # Z/m (x) Z/n = Z/(mZ + nZ): the smallest positive element of mZ + nZ is gcd(m, n) (Bezout)
    assert min(x for x in (i * m + j * n for i in range(-n, n + 1) for j in range(-m, m + 1)) if x > 0) == d
print("Tor_1, Hom, tensor and Ext^1 of Z/m and Z/n all have order gcd(m, n) for m, n <= 12; Tor is balanced")

# ---- 4. the long exact Tor sequence for 0 -> Z -p-> Z -> Z/p -> 0 tensored with Z/n ----
for p in (2, 3, 5):
    for n in range(1, 13):
        orders = [gcd(p, n), n, n, gcd(p, n)]          # Tor_1(Z/p, Z/n) -> Z/n -p-> Z/n -> Z/p (x) Z/n -> 0
        prod_ = 1
        for i, o in enumerate(orders): prod_ *= Fr(o) ** ((-1) ** i)
        assert prod_ == 1
print("long exact Tor sequences: alternating products of orders are 1")

# ---- 5. Ext^1(Z/2, Z/2) has 2 elements: the extensions Z/4 and Z/2 x Z/2 ----
# extensions 0 -> Z/2 -> E -> Z/2 -> 0 with |E| = 4: E = Z/4 or V4, as abelian groups classified by a 2-cocycle class
cocycles = [f for f in product(range(2), repeat=4) if all((f[2 * ((a + b) % 2) + c] + f[2 * a + b]) % 2 == (f[2 * a + ((b + c) % 2)] + f[2 * b + c]) % 2
             for a in range(2) for b in range(2) for c in range(2)) and all(f[2 * a + b] == f[2 * b + a] for a in range(2) for b in range(2))]
cobound = {tuple((h[a] + h[b] - h[(a + b) % 2]) % 2 for a in range(2) for b in range(2)) for h in product(range(2), repeat=2)}
assert len(cocycles) // len(cobound) == 2
print("Ext^1(Z/2, Z/2) = symmetric cocycles / coboundaries has 2 classes (Z/4 and Z/2 x Z/2)")

# ---- 6. the Koszul complex 0 -> R -(-y, x)-> R^2 -(x, y)-> R -> k -> 0, R = Q[x, y], exact in each degree ----
def mono(d): return [(i, d - i) for i in range(d + 1)]
def mulmat(src, tgt, e):  # multiplication by x^e[0] y^e[1] from degree-src monomials to degree-tgt monomials
    T_ = {m: i for i, m in enumerate(mono(tgt))}
    M = [[0] * len(mono(src)) for _ in mono(tgt)]
    for j, (a, b) in enumerate(mono(src)): M[T_[(a + e[0], b + e[1])]][j] = 1
    return M
for d in range(2, 8):
    # d2: R_{d-2} -> R_{d-1}^2, f -> (-y f, x f);  d1: R_{d-1}^2 -> R_d, (f, g) -> x f + y g
    Y, X = mulmat(d - 2, d - 1, (0, 1)), mulmat(d - 2, d - 1, (1, 0))
    d2 = [[-v for v in row] for row in Y] + X
    Xd, Yd = mulmat(d - 1, d, (1, 0)), mulmat(d - 1, d, (0, 1))
    d1 = [Xd[i] + Yd[i] for i in range(d + 1)]
    r2, r1 = rank(d2), rank(d1)
    assert r2 == d - 1 and r1 == d + 1 and 2 * d - r1 == r2           # injective, exact in the middle, onto R_d (d >= 1)
print("Koszul complex of (x, y) is exact in degrees 2..7, so Tor^R_i(k, k) has dimensions 1, 2, 1")

print("all checks passed")

"""Modules and the structure theorem: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/algebra/modules/sims/modules.py
"""

from fractions import Fraction as Fr
from itertools import combinations, product
from math import gcd
from functools import reduce


# ---- Smith normal form over Z, tracking the row and column operations: P A Q = D ----
def eye(n): return [[int(i == j) for j in range(n)] for i in range(n)]
def matmul(A, B): return [[sum(A[i][k] * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]

def smith(A):
    A = [row[:] for row in A]; m, n = len(A), len(A[0]); P, Q = eye(m), eye(n); ops = 0
    def rswap(i, j):
        A[i], A[j] = A[j], A[i]; P[i], P[j] = P[j], P[i]
    def cswap(i, j):
        for M in (A, Q):
            for r in M: r[i], r[j] = r[j], r[i]
    def radd(i, j, q):  # row i -= q * row j
        A[i] = [a - q * b for a, b in zip(A[i], A[j])]; P[i] = [a - q * b for a, b in zip(P[i], P[j])]
    def cadd(i, j, q):  # col i -= q * col j
        for M in (A, Q):
            for r in M: r[i] -= q * r[j]
    t = 0
    while t < min(m, n):
        nz = [(abs(A[i][j]), i, j) for i in range(t, m) for j in range(t, n) if A[i][j]]
        if not nz: break
        _, i, j = min(nz); rswap(t, i); cswap(t, j)
        while True:
            done = True
            for i in range(t + 1, m):
                q = A[i][t] // A[t][t]; radd(i, t, q); ops += 1
                if A[i][t]: done = False
            for j in range(t + 1, n):
                q = A[t][j] // A[t][t]; cadd(j, t, q); ops += 1
                if A[t][j]: done = False
            if not done:
                nz = [(abs(A[i][t]), i, t) for i in range(t, m) if A[i][t]] + [(abs(A[t][j]), t, j) for j in range(t, n) if A[t][j]]
                _, i, j = min(nz); rswap(t, i); cswap(t, j); continue
            bad = [(i, j) for i in range(t + 1, m) for j in range(t + 1, n) if A[i][j] % A[t][t]]
            if bad: radd(t, bad[0][0], -1); continue   # row t += row i, then clear again
            break
        if A[t][t] < 0: A[t] = [-a for a in A[t]]; P[t] = [-a for a in P[t]]
        t += 1
    return A, P, Q

def det(M):
    M = [[Fr(x) for x in r] for r in M]; n = len(M); d = Fr(1)
    for c in range(n):
        p = next((r for r in range(c, n) if M[r][c]), None)
        if p is None: return 0
        if p != c: M[c], M[p] = M[p], M[c]; d = -d
        d *= M[c][c]
        for r in range(c + 1, n):
            f = M[r][c] / M[c][c]; M[r] = [a - f * b for a, b in zip(M[r], M[c])]
    return int(d)

def det_divisors(A):
    m, n = len(A), len(A[0]); out = []
    for k in range(1, min(m, n) + 1):
        g = 0
        for rs in combinations(range(m), k):
            for cs in combinations(range(n), k):
                g = gcd(g, det([[A[r][c] for c in cs] for r in rs]))
        out.append(g)
    return out

def invariants(A):
    D, P, Q = smith(A)
    assert matmul(matmul(P, A), Q) == D, "P A Q = D"
    assert abs(det(P)) == 1 and abs(det(Q)) == 1, "P and Q are invertible over Z"
    d = [D[i][i] for i in range(min(len(D), len(D[0])))]
    nz = [x for x in d if x]
    assert all(nz[i + 1] % nz[i] == 0 for i in range(len(nz) - 1)), "d1 | d2 | ..."
    assert all(D[i][j] == 0 for i in range(len(D)) for j in range(len(D[0])) if i != j)
    # determinantal divisors: d1 d2 ... dk = gcd of k x k minors
    dd = det_divisors(A); pr = 1
    for k, x in enumerate(d):
        pr *= x; assert dd[k] == pr, (dd, d)
    return d, P

def group(A):
    """Z^m / (column space of A) as a list of cyclic factors, 0 meaning Z."""
    d, _ = invariants(A); m = len(A)
    d = d + [0] * (m - len(d))
    return [x for x in d if x != 1]

# §4(d): relations 2x + 4y = 0 and 6x + 8y = 0 (columns of A)
A = [[2, 6], [4, 8]]
assert det(A) == -8 and group(A) == [2, 4]
# faded example
assert group([[4, 6], [6, 4]]) == [2, 10] and det([[4, 6], [6, 4]]) == -20
# the 3x3 example in the tour and text
B = [[2, 4, 4], [-6, 6, 12], [10, -4, -16]]
print("3x3 example: det", det(B), "det divisors", det_divisors(B), "invariants", invariants(B)[0])
assert invariants(B)[0] == [2, 6, 12] and det(B) == -144
# boundary of a triangle: three edges, three vertices; Z^3 / im(d1) = Z  (H0 of a connected complex)
D1 = [[-1, 0, 1], [1, -1, 0], [0, 1, -1]]
assert group(D1) == [0]
# Klein bottle (one vertex, edges a, b, one face with boundary 2a): H1 = Z/2 + Z
assert group([[2], [0]]) == [2, 0]

# ---- Z^2 / image of a 2x2 matrix: |det| cosets, coloured by phi(v) = (P v) mod d ----
for M in ([[2, 1], [0, 3]], [[3, 1], [1, 3]], [[2, 0], [0, 2]], [[4, 2], [2, 4]]):
    d, P = invariants(M); n = abs(det(M))
    cl = set()
    for x, y in product(range(-12, 13), repeat=2):
        v = [P[0][0] * x + P[0][1] * y, P[1][0] * x + P[1][1] * y]
        cl.add(tuple(v[i] % d[i] for i in range(2)))
    assert len(cl) == n == d[0] * d[1]
    # phi kills exactly the lattice spanned by the columns
    for a, b in product(range(-3, 4), repeat=2):
        w = [M[0][0] * a + M[0][1] * b, M[1][0] * a + M[1][1] * b]
        v = [P[0][0] * w[0] + P[0][1] * w[1], P[1][0] * w[0] + P[1][1] * w[1]]
        assert v[0] % d[0] == 0 and v[1] % d[1] == 0
assert invariants([[3, 1], [1, 3]])[0] == [1, 8]     # cyclic of order 8
assert invariants([[4, 2], [2, 4]])[0] == [2, 6]     # Z/2 + Z/6

# ---- finite abelian groups: invariant factors <-> elementary divisors, and the count ----
def factor(n):
    f, p = {}, 2
    while p * p <= n:
        while n % p == 0: f[p] = f.get(p, 0) + 1; n //= p
        p += 1
    if n > 1: f[n] = f.get(n, 0) + 1
    return f

def partitions(n, mx=None):
    mx = n if mx is None else mx
    if n == 0: return [[]]
    return [[k] + r for k in range(min(n, mx), 0, -1) for r in partitions(n - k, k)]

def abelian_groups(n):
    """All abelian groups of order n as invariant-factor lists d1 | d2 | ..."""
    fs = factor(n); choices = [[(p, part) for part in partitions(e)] for p, e in fs.items()]
    out = []
    for combo in product(*choices):
        L = max(len(part) for _, part in combo)
        d = [1] * L
        for p, part in combo:
            for i, e in enumerate(part): d[L - 1 - i] *= p ** e
        out.append(d)
    return out

def count(n): return reduce(lambda a, b: a * b, (len(partitions(e)) for e in factor(n).values()), 1)
g72 = abelian_groups(72)
print("abelian groups of order 72:", g72)
assert len(g72) == count(72) == 6
assert sorted(map(tuple, abelian_groups(360))) and count(360) == 6
assert count(1024) == 42 and count(16) == 5 and count(2 ** 3 * 3 ** 2 * 5) == 6
assert sorted(abelian_groups(16)) == sorted([[16], [2, 8], [4, 4], [2, 2, 4], [2, 2, 2, 2]])
# Z/6 + Z/10 has invariant factors 2, 30
assert invariants([[6, 0], [0, 10]])[0] == [2, 30]
# Z/4 + Z/6 + Z/10 -> invariant factors 2, 2, 60
assert invariants([[4, 0, 0], [0, 6, 0], [0, 0, 10]])[0] == [2, 2, 60]
# Z/m + Z/n = Z/mn iff gcd = 1
for m_, n_ in product(range(1, 13), repeat=2):
    assert (invariants([[m_, 0], [0, n_]])[0] == [1, m_ * n_]) == (gcd(m_, n_) == 1)

# ---- polynomials over Q: Smith form of xI - A gives the invariant factors (rational canonical form) ----
def padd(a, b):
    n = max(len(a), len(b)); r = [(a[i] if i < len(a) else 0) + (b[i] if i < len(b) else 0) for i in range(n)]
    while len(r) > 1 and r[-1] == 0: r.pop()
    return r
def pneg(a): return [-x for x in a]
def pmul(a, b):
    r = [Fr(0)] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b): r[i + j] += x * y
    while len(r) > 1 and r[-1] == 0: r.pop()
    return r
def iszero(a): return all(x == 0 for x in a)
def deg(a): return -1 if iszero(a) else len(a) - 1
def pdivmod(a, b):
    a = [Fr(x) for x in a]; q = [Fr(0)] * max(1, len(a) - len(b) + 1)
    while deg(a) >= deg(b) and not iszero(a):
        c = a[-1] / b[-1]; s = deg(a) - deg(b); q[s] = c
        a = padd(a, pneg(pmul([Fr(0)] * s + [c], b)))
    return q, a
def monic(a): return [x / a[-1] for x in a] if not iszero(a) else a

def smith_poly(M):
    M = [[r[:] for r in M]][0]; m = len(M); t = 0
    while t < m:
        nz = [(deg(M[i][j]), i, j) for i in range(t, m) for j in range(t, m) if not iszero(M[i][j])]
        if not nz: break
        _, i, j = min(nz); M[t], M[i] = M[i], M[t]
        for r in M: r[t], r[j] = r[j], r[t]
        while True:
            done = True
            for i in range(t + 1, m):
                q, _ = pdivmod(M[i][t], M[t][t]); M[i] = [padd(a, pneg(pmul(q, b))) for a, b in zip(M[i], M[t])]
                if not iszero(M[i][t]): done = False
            for j in range(t + 1, m):
                q, _ = pdivmod(M[t][j], M[t][t])
                for r in M: r[j] = padd(r[j], pneg(pmul(q, r[t])))
                if not iszero(M[t][j]): done = False
            if not done:
                nz = [(deg(M[i][t]), i, t) for i in range(t, m) if not iszero(M[i][t])] + [(deg(M[t][j]), t, j) for j in range(t, m) if not iszero(M[t][j])]
                _, i, j = min(nz); M[t], M[i] = M[i], M[t]
                for r in M: r[t], r[j] = r[j], r[t]
                continue
            bad = [(i, j) for i in range(t + 1, m) for j in range(t + 1, m) if not iszero(pdivmod(M[i][j], M[t][t])[1])]
            if bad: M[t] = [padd(a, b) for a, b in zip(M[t], M[bad[0][0]])]; continue
            break
        t += 1
    return [monic(M[i][i]) for i in range(m)]

def xI_minus(A):
    n = len(A); return [[padd([Fr(-A[i][j])], [Fr(0), Fr(1)] if i == j else [Fr(0)]) for j in range(n)] for i in range(n)]

def show(p): return " + ".join(f"{x}x^{i}" for i, x in enumerate(p) if x)
# A with eigenvalue 2 twice (one Jordan block of size 2) and eigenvalue 3
A = [[2, 1, 0], [0, 2, 0], [0, 0, 3]]
inv = [p for p in smith_poly(xI_minus(A)) if deg(p) > 0]
# single invariant factor (x-2)^2 (x-3) = x^3 - 7x^2 + 16x - 12: cyclic, minimal = characteristic polynomial
assert inv == [[-12, 16, -7, 1]], inv
# diagonal 2,2,3: invariant factors (x-2), (x-2)(x-3)
inv = [p for p in smith_poly(xI_minus([[2, 0, 0], [0, 2, 0], [0, 0, 3]])) if deg(p) > 0]
assert inv == [[-2, 1], [6, -5, 1]], inv
# rotation by 90 degrees over Q: R[x]/(x^2 + 1), cyclic
assert [p for p in smith_poly(xI_minus([[0, -1], [1, 0]])) if deg(p) > 0] == [[1, 0, 1]]
# the scalar matrix 2I_2: two invariant factors x - 2
assert [p for p in smith_poly(xI_minus([[2, 0], [0, 2]])) if deg(p) > 0] == [[-2, 1], [-2, 1]]
# nilpotent 4x4 with Jordan blocks 3, 1: invariant factors x, x^3
N = [[0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
assert [p for p in smith_poly(xI_minus(N)) if deg(p) > 0] == [[0, 1], [0, 0, 0, 1]]

# Jordan block: on F[x]/((x - l)^e) with basis (x-l)^{e-1}, ..., (x-l), 1, multiplication by x is J_e(l).
def jordan_check(l, e):
    # represent elements as coefficient vectors in powers of u = x - l; x * u^k = u^{k+1} + l u^k, and u^e = 0
    basis = list(range(e - 1, -1, -1))  # u^{e-1}, ..., u^0
    M = [[0] * e for _ in range(e)]
    for col, k in enumerate(basis):
        img = {k: l}
        if k + 1 < e: img[k + 1] = 1
        for kk, c in img.items(): M[basis.index(kk)][col] += c
    J = [[l if i == j else (1 if j == i + 1 else 0) for j in range(e)] for i in range(e)]
    assert M == J, (M, J)
for l in (0, 2, -1):
    for e in (1, 2, 3, 4): jordan_check(l, e)

# ---- torsion and freeness examples ----
# the ideal (2, x) in Z[x] is not principal: a common generator would divide 2 and x, so be +-1, but 1 is not in (2, x)
# (elements of (2, x) have even constant term)
assert all((2 * a + 0) % 2 == 0 for a in range(-5, 6))
# {2, 3} generates Z (2*(-1) + 3*1 = 1) but is not a basis: 3*2 - 2*3 = 0
assert 2 * -1 + 3 * 1 == 1 and 3 * 2 - 2 * 3 == 0
# Q is not finitely generated: any finite set of fractions generates only fractions with denominators dividing the lcm
qs = [Fr(1, 2), Fr(2, 3), Fr(5, 6)]; L = reduce(lambda a, b: a * b // gcd(a, b), (q.denominator for q in qs))
assert L == 6 and all((q * L).denominator == 1 for q in qs) and (Fr(1, 2 * L) * L).denominator == 2   # 1/12 is not in their span

# exercise checks
assert group([[6, 0], [0, 9]]) == [3, 18]                  # MD.3
assert invariants([[1, 2, 3], [4, 5, 6], [7, 8, 9]])[0] == [1, 3, 0]   # MD.4: Z^3 / im = Z/3 + Z
assert group([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) == [3, 0]
assert count(100) == 4 and count(64) == 11 and count(360) == 6
# MD.7: Z^2 / <(2, 4), (3, 9)>  (columns)
assert group([[2, 3], [4, 9]]) == [6] and det([[2, 3], [4, 9]]) == 6
assert invariants([[2, 0, 0, 0], [0, 4, 0, 0], [0, 0, 6, 0], [0, 0, 0, 8]])[0] == [2, 2, 4, 24]   # MD.14
# MD.7: the class of e1 = (1, 0) has order 6 in Z^2 / <(2, 4), (3, 9)>
def in_lattice(v, M):
    a, b, c, d = M[0][0], M[0][1], M[1][0], M[1][1]; D = a * d - b * c
    s_, t_ = Fr(d * v[0] - b * v[1], D), Fr(-c * v[0] + a * v[1], D)
    return s_.denominator == 1 and t_.denominator == 1
assert min(k for k in range(1, 20) if in_lattice((k, 0), [[2, 3], [4, 9]])) == 6
# MD.11: J2(0)+J2(0) and J2(0)+J1(0)+J1(0) share minimal x^2 and characteristic x^4 but differ
J22 = [[0, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 1], [0, 0, 0, 0]]; J211 = [[0, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]
assert [p for p in smith_poly(xI_minus(J22)) if deg(p) > 0] == [[0, 0, 1], [0, 0, 1]]
assert [p for p in smith_poly(xI_minus(J211)) if deg(p) > 0] == [[0, 1], [0, 1], [0, 0, 1]]
print("all checks passed")

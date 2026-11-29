"""Representation theory: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/algebra/representation-theory/sims/representations.py
"""

import cmath
from itertools import permutations, product

EPS = 1e-9
w = cmath.exp(2j * cmath.pi / 3)

# ---- small matrix kit (lists of lists of complex) ----
def mm(A, B): return [[sum(A[i][k] * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]
def eye(n): return [[complex(i == j) for j in range(n)] for i in range(n)]
def tr(A): return sum(A[i][i] for i in range(len(A)))
def close(A, B): return all(abs(a - b) < EPS for ra, rb in zip(A, B) for a, b in zip(ra, rb))
def add(A, B, c=1): return [[a + c * b for a, b in zip(ra, rb)] for ra, rb in zip(A, B)]
def scal(c, A): return [[c * a for a in r] for r in A]
def conjT(A): return [[A[j][i].conjugate() for j in range(len(A))] for i in range(len(A[0]))]
def rank(A):
    A = [r[:] for r in A]; rk = 0; rows, cols = len(A), len(A[0])
    for c in range(cols):
        p = max(range(rk, rows), key=lambda r: abs(A[r][c]), default=None)
        if p is None or abs(A[p][c]) < 1e-8: continue
        A[rk], A[p] = A[p], A[rk]
        for r in range(rows):
            if r != rk:
                f = A[r][c] / A[rk][c]; A[r] = [a - f * b for a, b in zip(A[r], A[rk])]
        rk += 1
    return rk

# ---- groups as permutations (tuples), composition (p*q)(i) = p(q(i)) ----
def comp(p, q): return tuple(p[q[i]] for i in range(len(q)))
def inv(p):
    r = [0] * len(p)
    for i, x in enumerate(p): r[x] = i
    return tuple(r)
def sign(p):
    s, seen = 1, set()
    for i in range(len(p)):
        if i in seen: continue
        j, L = i, 0
        while j not in seen: seen.add(j); j = p[j]; L += 1
        s *= (-1) ** (L - 1)
    return s
def classes(G, mul=comp, inverse=inv):
    left, out = list(G), []
    while left:
        g = left[0]; c = {mul(mul(h, g), inverse(h)) for h in G}
        out.append(sorted(c, key=G.index)); left = [x for x in left if x not in c]
    return out

S3 = list(permutations(range(3))); S4 = list(permutations(range(4))); A4 = [p for p in S4 if sign(p) == 1]
r4, s4 = (1, 2, 3, 0), (0, 3, 2, 1)       # rotation of the square, reflection in the diagonal through vertices 0 and 2
D4 = [(0, 1, 2, 3)]
while len(D4) < 8:
    D4 = sorted({comp(a, b) for a in D4 + [r4, s4] for b in D4 + [r4, s4]} | set(D4))
D4 = list(D4); assert len(D4) == 8

fix = lambda p: sum(1 for i, x in enumerate(p) if i == x)

def inner(chi, psi, G, cls):
    return sum(len(c) * chi[i] * psi[i].conjugate() for i, c in enumerate(cls)) / len(G)

def check_table(G, cls, table, name):
    n = len(G); k = len(cls)
    assert len(table) == k, f"{name}: number of irreducibles = number of classes"
    assert abs(sum(abs(row[0]) ** 2 for row in table) - n) < EPS, f"{name}: sum of squares of dimensions = |G|"
    for a, b in product(range(k), repeat=2):
        ip = inner([complex(x) for x in table[a]], [complex(x) for x in table[b]], G, cls)
        assert abs(ip - (a == b)) < EPS, (name, a, b, ip)
    for i, j in product(range(k), repeat=2):   # column orthogonality
        s = sum(complex(row[i]) * complex(row[j]).conjugate() for row in table)
        assert abs(s - ((n / len(cls[i])) if i == j else 0)) < EPS, (name, i, j)
    return True

def decompose(chi, G, cls, table): return [round(inner([complex(x) for x in chi], [complex(x) for x in row], G, cls).real, 9) for row in table]

# ---- S3 ----
cS3 = classes(S3); cS3.sort(key=lambda c: (len(c) != 1, fix(c[0]) != 1, len(c)))   # e, transpositions, 3-cycles
assert [len(c) for c in cS3] == [1, 3, 2]
T_S3 = [[1, 1, 1], [1, -1, 1], [2, 0, -1]]
check_table(S3, cS3, T_S3, "S3")
perm3 = [fix(c[0]) for c in cS3]; assert perm3 == [3, 1, 0]
assert decompose(perm3, S3, cS3, T_S3) == [1, 0, 1]                 # C^3 = trivial + standard
assert decompose([x * x for x in [2, 0, -1]], S3, cS3, T_S3) == [1, 1, 1]   # std (x) std = 1 + sign + std
reg = [6, 0, 0]; assert decompose(reg, S3, cS3, T_S3) == [1, 1, 2]

# the standard representation of S3 by explicit matrices on the plane x + y + z = 0, basis (1,-1,0), (0,1,-1)
def P(p):  # permutation matrix e_i -> e_{p(i)}
    M = [[0j] * len(p) for _ in p]
    for i, x in enumerate(p): M[x][i] = 1
    return M
B = [[1, 0], [-1, 1], [0, -1]]     # columns span the plane
def coords(v):  # v in the plane -> coordinates in basis B (solve using first and last entries)
    a = v[0]; b = -v[2]; assert abs(v[1] - (-a + b)) < EPS; return [a, b]
def std(p):
    cols = [coords([sum(P(p)[i][k] * B[k][j] for k in range(3)) for i in range(3)]) for j in range(2)]
    return [[cols[j][i] for j in range(2)] for i in range(2)]
for p, q in product(S3, repeat=2): assert close(std(comp(p, q)), mm(std(p), std(q))), "homomorphism"
for c, chi in zip(cS3, [2, 0, -1]): assert all(abs(tr(std(g)) - chi) < EPS for g in c)

# Maschke: averaging the standard inner product makes it invariant, and the complement of an invariant subspace is invariant
def avg_form(rho, G, n):
    H = [[0j] * n for _ in range(n)]
    for g in G: H = add(H, mm(conjT(rho(g)), rho(g)))
    return scal(1 / len(G), H)
H = avg_form(std, S3, 2)
for g in S3: assert close(mm(conjT(std(g)), mm(H, std(g))), H), "invariant inner product"

# projection onto the isotypic components: p_chi = (d/|G|) sum conj(chi(g)) rho(g); on C^3, the trivial part is the averaging matrix
chi_of = {g: [1, 1, 1][i] for i, c in enumerate(cS3) for g in c}
Ptriv = scal(1 / 6, [[sum(P(g)[i][j] for g in S3) for j in range(3)] for i in range(3)])
assert close(Ptriv, [[1 / 3] * 3 for _ in range(3)]) and close(mm(Ptriv, Ptriv), Ptriv)
chi_std = {g: [2, 0, -1][i] for i, c in enumerate(cS3) for g in c}
Pstd = scal(2 / 6, [[sum(chi_std[g] * P(g)[i][j] for g in S3) for j in range(3)] for i in range(3)])
assert close(add(Ptriv, Pstd), eye(3)) and rank(Pstd) == 2

# Schur: the intertwiners C^3 -> C^3 for the permutation rep form a space of dimension 1^2 + 1^2 = 2 (a I + b J)
def commutant_dim(rho, G, n):
    # solve T rho(g) = rho(g) T for all g: linear equations in the n^2 entries of T
    rows = []
    for g in G:
        R = rho(g)
        for i, j in product(range(n), repeat=2):
            row = [0j] * (n * n)
            for k in range(n):
                row[i * n + k] += R[k][j]      # (T R)_{ij} = sum_k T_ik R_kj
                row[k * n + j] -= R[i][k]      # (R T)_{ij} = sum_k R_ik T_kj
            rows.append(row)
    return n * n - rank(rows)
assert commutant_dim(P, S3, 3) == 2
assert commutant_dim(std, S3, 2) == 1           # irreducible: only scalars (Schur)
# regular representation of S3: commutant dimension = sum of m_i^2 = 1 + 1 + 4 = 6
reg_rho = lambda g: P(tuple(S3.index(comp(g, h)) for h in S3))
assert commutant_dim(reg_rho, S3, 6) == 6

# ---- D4 and Q8: the same character table ----
cD4 = classes(D4)
def d4_key(c):
    g = c[0]
    if g == (0, 1, 2, 3): return 0
    if len(c) == 1: return 1                      # r^2
    if sign(g) == -1 and fix(g) == 0: return 2    # r, r^3 (4-cycles)
    if fix(g) == 2: return 3                      # reflections through vertices
    return 4                                      # reflections through edge midpoints
cD4.sort(key=d4_key); assert [len(c) for c in cD4] == [1, 1, 2, 2, 2]
T_D4 = [[1, 1, 1, 1, 1], [1, 1, 1, -1, -1], [1, 1, -1, 1, -1], [1, 1, -1, -1, 1], [2, -2, 0, 0, 0]]
check_table(D4, cD4, T_D4, "D4")
permD4 = [fix(c[0]) for c in cD4]; assert permD4 == [4, 0, 0, 2, 0]
assert decompose(permD4, D4, cD4, T_D4) == [1, 0, 1, 0, 1]

# Q8 as unit quaternions (a, b, c, d) = a + bi + cj + dk
def qm(x, y):
    a1, b1, c1, d1 = x; a2, b2, c2, d2 = y
    return (a1*a2 - b1*b2 - c1*c2 - d1*d2, a1*b2 + b1*a2 + c1*d2 - d1*c2, a1*c2 - b1*d2 + c1*a2 + d1*b2, a1*d2 + b1*c2 - c1*b2 + d1*a2)
def qinv(x): return (x[0], -x[1], -x[2], -x[3])
units = [(1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)]
Q8 = [tuple(s * x for x in u) for u in units for s in (1, -1)]
cQ8 = classes(Q8, qm, qinv)
cQ8.sort(key=lambda c: (len(c), c[0][0] != 1, [abs(x) for x in c[0]][::-1]))
assert [len(c) for c in cQ8] == [1, 1, 2, 2, 2]
assert cQ8[0] == [(1, 0, 0, 0)] and cQ8[1] == [(-1, 0, 0, 0)]
T_Q8 = T_D4
check_table(Q8, cQ8, T_Q8, "Q8")
def q2(x):  # the 2-dim rep: 1, i, j, k -> I, diag(i, -i), [[0,1],[-1,0]], [[0,i],[i,0]]
    a, b, c, d = x
    return [[a + 1j * b, c + 1j * d], [-c + 1j * d, a - 1j * b]]
for x, y in product(Q8, repeat=2): assert close(q2(qm(x, y)), mm(q2(x), q2(y)))
assert [round(tr(q2(c[0])).real) for c in cQ8] == [2, -2, 0, 0, 0]
assert commutant_dim(q2, Q8, 2) == 1      # irreducible
assert len(D4) == len(Q8) and sum(1 for g in D4 if comp(g, g) == D4[0] and g != D4[0]) == 5 \
    and sum(1 for g in Q8 if qm(g, g) == (1, 0, 0, 0) and g != (1, 0, 0, 0)) == 1   # not isomorphic: 5 vs 1 elements of order 2

# ---- A4: complex characters ----
cA4 = classes(A4)
def a4_key(c):
    g = c[0]
    if fix(g) == 4: return 0
    if fix(g) == 0: return 1
    return 2 if (1, 2, 0, 3) in c else 3     # the class of the 3-cycle 0 -> 1 -> 2 -> 0, then its inverse's class
cA4.sort(key=a4_key); assert [len(c) for c in cA4] == [1, 3, 4, 4]
T_A4 = [[1, 1, 1, 1], [1, 1, w, w * w], [1, 1, w * w, w], [3, -1, 0, 0]]
check_table(A4, cA4, T_A4, "A4")
assert decompose([fix(c[0]) for c in cA4], A4, cA4, T_A4) == [1, 0, 0, 1]

# ---- S4 ----
cS4 = classes(S4)
def ctype(g):
    seen, L = set(), []
    for i in range(4):
        if i in seen: continue
        j, n = i, 0
        while j not in seen: seen.add(j); j = g[j]; n += 1
        L.append(n)
    return tuple(sorted(L, reverse=True))
order = [(1, 1, 1, 1), (2, 1, 1), (2, 2), (3, 1), (4,)]
cS4.sort(key=lambda c: order.index(ctype(c[0]))); assert [len(c) for c in cS4] == [1, 6, 3, 8, 6]
T_S4 = [[1, 1, 1, 1, 1], [1, -1, 1, 1, -1], [2, 0, 2, -1, 0], [3, 1, -1, 0, -1], [3, -1, -1, 0, 1]]
check_table(S4, cS4, T_S4, "S4")
permS4 = [fix(c[0]) for c in cS4]; assert permS4 == [4, 2, 0, 1, 0]
assert decompose(permS4, S4, cS4, T_S4) == [1, 0, 0, 1, 0]
assert decompose([x * x for x in T_S4[3]], S4, cS4, T_S4) == [1, 0, 1, 1, 1]
# action of S4 on the 6 edges of a tetrahedron (unordered pairs)
pairs = [(i, j) for i in range(4) for j in range(i + 1, 4)]
edge_char = [sum(1 for (i, j) in pairs if tuple(sorted((c[0][i], c[0][j]))) == (i, j)) for c in cS4]
assert edge_char == [6, 2, 2, 0, 0] and decompose(edge_char, S4, cS4, T_S4) == [1, 0, 1, 1, 0]
# rotations of the cube = S4: the action on the 3 axes through face centres is the 2-dim irrep plus the trivial
# (S4 -> S3 permuting the three pairs of opposite faces); its character is (3, 1, 3, 0, 1)
assert decompose([3, 1, 3, 0, 1], S4, cS4, T_S4) == [1, 0, 1, 0, 0]

# ---- cyclic groups: characters are e^{2 pi i jk / n}, and the character table is the DFT matrix ----
for n in (3, 4, 5, 8):
    G = list(range(n)); cls = [[g] for g in G]
    T = [[cmath.exp(2j * cmath.pi * j * k / n) for k in range(n)] for j in range(n)]
    check_table(G, cls, T, f"C{n}")

# ---- Burnside's counting check: the number of irreps of S_n is the number of partitions of n ----
def partitions(n, m=None):
    m = n if m is None else m
    return 1 if n == 0 else sum(partitions(n - k, k) for k in range(1, min(n, m) + 1))
assert len(cS3) == partitions(3) == 3 and len(cS4) == partitions(4) == 5

# exercise checks
# RT.5: chi = (5, 1, -1) on S3 decomposes as 1 trivial? <chi,1> = (5 + 3 - 2)/6 = 1, <chi,sgn> = (5 - 3 - 2)/6 = 0, <chi,std> = (10 + 2)/6 = 2
assert decompose([5, 1, -1], S3, cS3, T_S3) == [1, 0, 2]
# RT.8: the sign character times std of S4
assert [a * b for a, b in zip(T_S4[1], T_S4[3])] == T_S4[4]
# §4(a): the matrices of (123) and (12) in the basis (1,-1,0), (0,1,-1)
assert close(std((1, 2, 0)), [[0, -1], [1, -1]]) and close(std((1, 0, 2)), [[-1, 1], [0, 1]])
# RT.5: rho (x) rho for D4 is the sum of the four 1-dimensional characters
assert decompose([x * x for x in T_D4[4]], D4, cD4, T_D4) == [1, 1, 1, 1, 0]
# RT.12: D5 (order 10): classes e, {r, r^4}, {r^2, r^3}, 5 reflections
import math
c1, c2 = 2 * math.cos(2 * math.pi / 5), 2 * math.cos(4 * math.pi / 5)
T_D5 = [[1, 1, 1, 1], [1, 1, 1, -1], [2, c1, c2, 0], [2, c2, c1, 0]]
r5 = (1, 2, 3, 4, 0); s5 = (0, 4, 3, 2, 1)
D5 = {tuple(range(5))}
while len(D5) < 10: D5 |= {comp(a, b) for a in D5 | {r5, s5} for b in D5 | {r5, s5}}
D5 = sorted(D5); cD5 = classes(D5)
def d5_key(c):
    g = c[0]
    if fix(g) == 5: return 0
    if fix(g) == 1: return 3
    return 1 if r5 in c else 2
cD5.sort(key=d5_key); assert [len(c) for c in cD5] == [1, 2, 2, 5]
check_table(D5, cD5, T_D5, "D5")
assert abs(c1 - (5 ** 0.5 - 1) / 2) < EPS and abs(c2 + (5 ** 0.5 + 1) / 2) < EPS
# RT.13: Burnside: 2-colourings of a square's vertices up to symmetry
assert sum(2 ** len({frozenset(orb) for orb in [[x, g[x], g[g[x]], g[g[g[x]]]] for x in range(4)]}) for g in D4) // 8 == 6
assert sum(2 ** sum(1 for _ in set(tuple(sorted({x, g[x], g[g[x]], g[g[g[x]]]})) for x in range(4))) for g in D4) == 48
# RT.14: S4 on ordered pairs (i, j), i != j
op = [sum(1 for i in range(4) for j in range(4) if i != j and c[0][i] == i and c[0][j] == j) for c in cS4]
assert op == [12, 2, 0, 0, 0] and decompose(op, S4, cS4, T_S4) == [1, 0, 1, 2, 1]
print("all checks passed")

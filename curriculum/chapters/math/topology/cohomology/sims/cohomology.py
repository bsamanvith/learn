"""Cohomology and de Rham's theorem: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/topology/cohomology/sims/cohomology.py
"""

from fractions import Fraction as Fr
from itertools import combinations, product
import math, random

# ---- linear algebra over Q or Z/p ----
def rank(M, p=None):
    M = [[(Fr(x) if p is None else x % p) for x in r] for r in M]
    if not M or not M[0]: return 0
    rk, rows, cols = 0, len(M), len(M[0])
    for c in range(cols):
        piv = next((r for r in range(rk, rows) if M[r][c] != 0), None)
        if piv is None: continue
        M[rk], M[piv] = M[piv], M[rk]
        inv = (1 / M[rk][c]) if p is None else pow(M[rk][c], p - 2, p)
        M[rk] = [(x * inv) if p is None else (x * inv) % p for x in M[rk]]
        for r in range(rows):
            if r != rk and M[r][c] != 0:
                f = M[r][c]; M[r] = [(a - f * b) if p is None else (a - f * b) % p for a, b in zip(M[r], M[rk])]
        rk += 1
    return rk

def nullspace(M, p):
    """Basis of {x : M x = 0} over Z/p (M as list of rows)."""
    rows, cols = len(M), len(M[0])
    A = [[x % p for x in r] for r in M]; piv_cols = []; rk = 0
    for c in range(cols):
        piv = next((r for r in range(rk, rows) if A[r][c]), None)
        if piv is None: continue
        A[rk], A[piv] = A[piv], A[rk]; inv = pow(A[rk][c], p - 2, p)
        A[rk] = [(x * inv) % p for x in A[rk]]
        for r in range(rows):
            if r != rk and A[r][c]: f = A[r][c]; A[r] = [(a - f * b) % p for a, b in zip(A[r], A[rk])]
        piv_cols.append(c); rk += 1
    free = [c for c in range(cols) if c not in piv_cols]; basis = []
    for fc in free:
        v = [0] * cols; v[fc] = 1
        for i, pc in enumerate(piv_cols): v[pc] = (-A[i][fc]) % p
        basis.append(v)
    return basis

# ---- simplicial complexes from top simplices; cochains and coboundaries ----
class Complex:
    def __init__(self, tops):
        S = set()
        for t in tops:
            t = tuple(sorted(t))
            for k in range(1, len(t) + 1):
                for f in combinations(t, k): S.add(f)
        self.simp = {k: sorted(s for s in S if len(s) == k + 1) for k in range(3)}
        self.idx = {k: {s: i for i, s in enumerate(self.simp[k])} for k in self.simp}
    def delta(self, k):
        """Coboundary C^k -> C^{k+1} as a matrix (rows: (k+1)-simplices, cols: k-simplices): (df)(s) = sum_i (-1)^i f(face_i s)."""
        rows, cols = self.simp.get(k + 1, []), self.simp[k]
        M = [[0] * len(cols) for _ in rows]
        for r, s in enumerate(rows):
            for i in range(len(s)):
                M[r][self.idx[k][s[:i] + s[i + 1:]]] += (-1) ** i
        return M
    def betti_coh(self, p=None):
        n = [len(self.simp[k]) for k in range(3)]
        d0, d1 = self.delta(0), self.delta(1)
        r0 = rank(d0, p) if d0 else 0; r1 = rank(d1, p) if d1 else 0
        return [n[0] - r0, n[1] - r1 - r0, n[2] - r1]
    def cup11(self, a, b):
        """(a cup b)[v0 v1 v2] = a[v0 v1] b[v1 v2] for 1-cochains, as a 2-cochain."""
        return [a[self.idx[1][(s[0], s[1])]] * b[self.idx[1][(s[1], s[2])]] for s in self.simp[2]]

# ---- the annulus of the scene: 3x3 grid of squares minus the middle one, each square cut by a diagonal ----
V = lambda i, j: 4 * j + i
tri = []
for i, j in product(range(3), repeat=2):
    if (i, j) == (1, 1): continue
    tri += [(V(i, j), V(i + 1, j), V(i + 1, j + 1)), (V(i, j), V(i + 1, j + 1), V(i, j + 1))]
A = Complex(tri)
assert len(A.simp[0]) == 16 and len(A.simp[2]) == 16
assert A.betti_coh() == [1, 1, 0], A.betti_coh()        # H^0 = Z, H^1 = Z: one hole
# the "cut" cocycle: 1 on the edges crossing the ray to the right of the hole
cut = [0] * len(A.simp[1])
for e in [(V(2, 1), V(2, 2)), (V(2, 1), V(3, 2)), (V(3, 1), V(3, 2))]: cut[A.idx[1][e]] = 1
d1 = A.delta(1)
assert all(sum(r[c] * cut[c] for c in range(len(cut))) == 0 for r in d1), "closed"
# pair with the loop around the hole: (1,1)->(2,1)->(2,2)->(1,2)->(1,1)
def loop_value(f, verts):
    tot = 0
    for u, v in zip(verts, verts[1:] + verts[:1]):
        e = tuple(sorted((u, v))); s = 1 if (u, v) == e else -1
        tot += s * f[A.idx[1][e]]
    return tot
hole = [V(1, 1), V(2, 1), V(2, 2), V(1, 2)]
outer = [V(0, 0), V(1, 0), V(2, 0), V(3, 0), V(3, 1), V(3, 2), V(3, 3), V(2, 3), V(1, 3), V(0, 3), V(0, 2), V(0, 1)]
assert loop_value(cut, hole) == 1 and loop_value(cut, outer) == 1
# coboundaries pair to zero with every loop; adding one does not change the class
rng = random.Random(1)
for _ in range(20):
    g = [rng.randint(-3, 3) for _ in A.simp[0]]
    dg = [sum(r[c] * g[c] for c in range(len(g))) for r in A.delta(0)]
    assert loop_value(dg, hole) == 0 and loop_value(dg, outer) == 0
    f = [a + b for a, b in zip(cut, dg)]
    assert all(sum(r[c] * f[c] for c in range(len(f))) == 0 for r in d1) and loop_value(f, hole) == 1

# ---- the torus: 3x3 grid with opposite sides glued; H^1 = Z^2 and the cup product of the two generators ----
T = lambda i, j: 3 * (j % 3) + (i % 3)
ttri = []
for i, j in product(range(3), repeat=2):
    ttri += [(T(i, j), T(i + 1, j), T(i + 1, j + 1)), (T(i, j), T(i + 1, j + 1), T(i, j + 1))]
TT = Complex(ttri)
assert len(TT.simp[0]) == 9 and len(TT.simp[1]) == 27 and len(TT.simp[2]) == 18
assert TT.betti_coh() == [1, 2, 1] and TT.betti_coh(2) == [1, 2, 1]
# fundamental class: orient each triangle as drawn (counterclockwise in the grid), sign relative to sorted order
def perm_sign(t):
    s = 1
    for a, b in combinations(range(3), 2):
        if t[a] > t[b]: s = -s
    return s
fund = [0] * len(TT.simp[2])
for t in ttri: fund[TT.idx[2][tuple(sorted(t))]] += perm_sign(t)
assert all(abs(x) == 1 for x in fund)
# it is a cycle: boundary zero (coboundary matrix transposed)
d1T = TT.delta(1)
assert all(sum(d1T[r][c] * fund[r] for r in range(len(fund))) == 0 for c in range(len(TT.simp[1])))
# cocycles a ("crosses the vertical cut x = 2.5") and b ("crosses the horizontal cut y = 2.5"): value 1 on edges going from column 2 to column 0 (resp. row 2 to row 0)
def cross_cocycle(axis):
    f = [0] * len(TT.simp[1])
    for i, j in product(range(3), repeat=2):
        # the grid edges leaving square (i, j) in the +x, +y and diagonal directions
        for (di, dj) in ((1, 0), (0, 1), (1, 1)):
            u, v = T(i, j), T(i + di, j + dj)
            step = di if axis == 0 else dj
            coord = i if axis == 0 else j
            if step == 1 and coord == 2:            # wraps around: crosses the cut
                e = tuple(sorted((u, v))); f[TT.idx[1][e]] += 1 if (u, v) == e else -1
    return f
a, b = cross_cocycle(0), cross_cocycle(1)
for f in (a, b): assert all(sum(r[c] * f[c] for c in range(len(f))) == 0 for r in d1T), "cocycle"
ev = lambda c2: sum(x * y for x, y in zip(c2, fund))
ab, ba, aa = ev(TT.cup11(a, b)), ev(TT.cup11(b, a)), ev(TT.cup11(a, a))
print("torus: <a cup b, [T]> =", ab, " <b cup a, [T]> =", ba, " <a cup a, [T]> =", aa)
assert abs(ab) == 1 and ba == -ab and aa == 0          # graded commutativity: a cup b = - b cup a in H^2

# ---- RP^2 (6 vertices, 10 triangles): over Z/2, H^1 = Z/2 and the generator squares to the generator of H^2 ----
rp2 = [(1, 2, 3), (1, 3, 4), (1, 4, 5), (1, 5, 6), (1, 6, 2), (2, 3, 5), (3, 4, 6), (4, 5, 2), (5, 6, 3), (6, 2, 4)]
R = Complex(rp2)
edges_count = {}
for t in rp2:
    for e in combinations(sorted(t), 2): edges_count[e] = edges_count.get(e, 0) + 1
assert len(edges_count) == 15 and all(c == 2 for c in edges_count.values()), "a closed surface"
assert R.betti_coh(2) == [1, 1, 1] and R.betti_coh() == [1, 0, 0]      # Z/2 sees the twist, Q does not
d1R = R.delta(1)
Z1 = nullspace(d1R, 2)
B1 = [[sum(r[c] * g[c] for c in range(len(g))) % 2 for r in R.delta(0)] for g in ([1 if i == k else 0 for i in range(6)] for k in range(6))]
# find a cocycle not a coboundary
def in_span(v, vs, p=2): return rank(vs + [v], p) == rank(vs, p) if vs else not any(x % p for x in v)
alpha = next(z for z in Z1 if not in_span(z, B1))
sq = [x % 2 for x in R.cup11(alpha, alpha)]
assert sum(sq) % 2 == 1, "alpha cup alpha is nonzero on the fundamental class mod 2"
chi = lambda bs: bs[0] - bs[1] + bs[2]
assert chi(R.betti_coh()) == chi(R.betti_coh(2)) == 1 and chi(TT.betti_coh()) == 0

# ---- de Rham: integrating forms numerically ----
def line_integral(P, Q, curve, n=4000):
    tot = 0.0
    for k in range(n):
        t0, t1 = k / n, (k + 1) / n
        (x0, y0), (x1, y1) = curve(t0), curve(t1)
        xm, ym = (x0 + x1) / 2, (y0 + y1) / 2
        tot += P(xm, ym) * (x1 - x0) + Q(xm, ym) * (y1 - y0)
    return tot
Pt = lambda x, y: -y / (x * x + y * y); Qt = lambda x, y: x / (x * x + y * y)
circ = lambda cx, cy, r: (lambda t: (cx + r * math.cos(2 * math.pi * t), cy + r * math.sin(2 * math.pi * t)))
assert abs(line_integral(Pt, Qt, circ(0, 0, 1)) - 2 * math.pi) < 1e-5
assert abs(line_integral(Pt, Qt, circ(0.3, -0.2, 1.5)) - 2 * math.pi) < 1e-5
assert abs(line_integral(Pt, Qt, circ(2, 0, 1))) < 1e-5                    # doesn't enclose 0
# closed: dQ/dx - dP/dy = 0 away from 0
h = 1e-5
for x, y in ((1, 2), (-0.5, 0.3), (2, -1)):
    curl = (Qt(x + h, y) - Qt(x - h, y)) / (2 * h) - (Pt(x, y + h) - Pt(x, y - h)) / (2 * h)
    assert abs(curl) < 1e-6
# an exact form d(xy) = y dx + x dy integrates to 0 around any loop
assert abs(line_integral(lambda x, y: y, lambda x, y: x, circ(0, 0, 1))) < 1e-9
# a figure-eight-ish path winding twice: the integral is 4 pi
twice = lambda t: (math.cos(4 * math.pi * t) * (1 + 0.3 * math.cos(2 * math.pi * t)), math.sin(4 * math.pi * t) * (1 + 0.3 * math.cos(2 * math.pi * t)))
assert abs(line_integral(Pt, Qt, twice, 20000) - 4 * math.pi) < 1e-4
# on the torus R^2 / Z^2, dx is closed, not exact: its integral over the loop t -> (t, 0) is 1
# and the integral of dx ^ dy over the torus is 1, the de Rham cup product of the generators
assert line_integral(lambda x, y: 1, lambda x, y: 0, lambda t: (t, 0)) == 1.0
# Stokes on a square: integral of d(omega) = integral of omega on the boundary, for omega = x^2 y dx + x y^3 dy
P2 = lambda x, y: x * x * y; Q2 = lambda x, y: x * y ** 3
def square(t):
    s = 4 * t
    if s < 1: return (s, 0)
    if s < 2: return (1, s - 1)
    if s < 3: return (3 - s, 1)
    return (0, 4 - s)
lhs = line_integral(P2, Q2, square, 40000)
rhs = sum((((j + .5) / 200) ** 3 - ((i + .5) / 200) ** 2) / 40000 for i in range(200) for j in range(200))  # Q_x - P_y = y^3 - x^2, midpoint rule
assert abs(lhs - rhs) < 1e-4, (lhs, rhs)

# ---- exercise checks ----
# CO.4: a 2-sphere (boundary of a tetrahedron): H^* = Z, 0, Z
S2 = Complex([(0, 1, 2), (0, 1, 3), (0, 2, 3), (1, 2, 3)])
assert S2.betti_coh() == [1, 0, 1]
# CO.6: wedge of two circles (two triangles sharing a vertex, edges only): H^1 = Z^2 and all cup products vanish (no 2-cells)
W = Complex([(0, 1), (1, 2), (0, 2), (0, 3), (3, 4), (0, 4)])
assert W.betti_coh()[:2] == [1, 2]
print("all checks passed")

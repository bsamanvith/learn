"""Simplicial homology: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/topology/simplicial-homology/sims/homology.py
"""

from fractions import Fraction
from itertools import combinations
import numpy as np

# ---- linear algebra over Q, Z/2, and the Smith normal form over Z ----
def rank_q(M):
    M = [[Fraction(x) for x in row] for row in M]; r = 0
    rows, cols = len(M), len(M[0]) if M else 0
    for c in range(cols):
        piv = next((i for i in range(r, rows) if M[i][c] != 0), None)
        if piv is None: continue
        M[r], M[piv] = M[piv], M[r]
        for i in range(rows):
            if i != r and M[i][c] != 0:
                f = M[i][c] / M[r][c]; M[i] = [a - f * b for a, b in zip(M[i], M[r])]
        r += 1
    return r
def rank_2(M):
    M = [[x % 2 for x in row] for row in M]; r = 0
    rows, cols = len(M), len(M[0]) if M else 0
    for c in range(cols):
        piv = next((i for i in range(r, rows) if M[i][c]), None)
        if piv is None: continue
        M[r], M[piv] = M[piv], M[r]
        for i in range(rows):
            if i != r and M[i][c]: M[i] = [(a + b) % 2 for a, b in zip(M[i], M[r])]
        r += 1
    return r
def smith_diag(M):
    """Nonzero diagonal entries of the Smith normal form of an integer matrix."""
    A = [row[:] for row in M]; m = len(A); n = len(A[0]) if m else 0; d = []; t = 0
    while t < min(m, n):
        nz = [(abs(A[i][j]), i, j) for i in range(t, m) for j in range(t, n) if A[i][j]]
        if not nz: break
        _, i, j = min(nz)
        A[t], A[i] = A[i], A[t]
        for row in A: row[t], row[j] = row[j], row[t]
        while True:
            changed = False
            for i in range(t + 1, m):
                q = A[i][t] // A[t][t]
                if q: A[i] = [a - q * b for a, b in zip(A[i], A[t])]
                if A[i][t]:
                    A[t], A[i] = A[i], A[t]; changed = True
            for j in range(t + 1, n):
                q = A[t][j] // A[t][t]
                if q:
                    for row in A: row[j] -= q * row[t]
                if A[t][j]:
                    for row in A: row[t], row[j] = row[j], row[t]
                    changed = True
            if not changed:
                bad = next(((i, j) for i in range(t + 1, m) for j in range(t + 1, n) if A[i][j] % A[t][t]), None)
                if bad is None: break
                A[t] = [a + b for a, b in zip(A[t], A[bad[0]])]
        d.append(abs(A[t][t])); t += 1
    return d

# ---- complexes given by their maximal simplices (vertex labels); orient simplices by sorting ----
def simplicial(maximal):
    S = set()
    for s in maximal:
        for k in range(1, len(s) + 1): S |= {tuple(sorted(f)) for f in combinations(s, k)}
    return [sorted(x for x in S if len(x) == k + 1) for k in range(max(len(s) for s in maximal))]
def boundary(cells, k):
    """Matrix of ∂_k: C_k → C_{k−1}, rows indexed by (k−1)-simplices."""
    idx = {s: i for i, s in enumerate(cells[k - 1])}
    M = [[0] * len(cells[k]) for _ in cells[k - 1]]
    for j, s in enumerate(cells[k]):
        for i in range(len(s)):
            M[idx[s[:i] + s[i + 1:]]][j] += (-1) ** i
    return M

def homology(dims, D, rank):
    """Betti numbers from boundary matrices D[k] = ∂_k (k ≥ 1) and cell counts dims[k]."""
    r = {k: (rank(D[k]) if k in D and D[k] and D[k][0] else 0) for k in range(len(dims) + 1)}
    return [dims[k] - r.get(k, 0) - r.get(k + 1, 0) for k in range(len(dims))]

def analyse(cells, D):
    dims = [len(c) for c in cells]
    bq, b2 = homology(dims, D, rank_q), homology(dims, D, rank_2)
    tors = {k: [x for x in smith_diag(D[k + 1]) if x > 1] for k in range(len(dims) - 1) if k + 1 in D}
    chi = sum((-1) ** k * n for k, n in enumerate(dims))
    return dims, bq, b2, tors, chi

# ---- ∂∂ = 0 on a 4-simplex ----
cells = simplicial([(0, 1, 2, 3, 4)])
D = {k: boundary(cells, k) for k in range(1, len(cells))}
for k in range(2, len(cells)):
    P = np.array(D[k - 1]) @ np.array(D[k])
    assert not P.any()
print("∂∂ = 0 for every pair of boundary maps of the 4-simplex")

# ---- small examples ----
def report(name, maximal, expect_q, expect_chi):
    cells = simplicial(maximal); D = {k: boundary(cells, k) for k in range(1, len(cells))}
    dims, bq, b2, tors, chi = analyse(cells, D)
    assert bq == expect_q and chi == expect_chi, (name, bq, chi)
    assert chi == sum((-1) ** k * b for k, b in enumerate(bq))
    print(f"{name}: cells {dims}, Betti over Q {bq}, χ = {chi}")
    return dims, bq, b2, tors
report("hollow triangle", [(0, 1), (1, 2), (0, 2)], [1, 1], 0)
report("filled triangle", [(0, 1, 2)], [1, 0, 0], 1)
report("boundary of a tetrahedron (S²)", list(combinations(range(4), 3)), [1, 0, 1], 2)
report("solid tetrahedron", [(0, 1, 2, 3)], [1, 0, 0, 0], 1)
report("figure-eight", [(0, 1), (1, 2), (0, 2), (0, 3), (3, 4), (0, 4)], [1, 2], -1)
report("two disjoint triangles", [(0, 1), (1, 2), (0, 2), (3, 4), (4, 5), (3, 5)], [2, 2], 0)
# the octahedron and icosahedron are spheres: V − E + F = 2
oct_faces = [(a, b, c) for a in (0, 1) for b in (2, 3) for c in (4, 5)]
report("octahedron", oct_faces, [1, 0, 1], 2)

# ---- surfaces as squares with sides glued: an n×n grid, triangulated, as a Δ-complex ----
def glued_square(kind, n=4):
    """Return (vertex canon, edge canon, triangles) for the square [0,n]² with sides glued.
    kind: 'torus', 'klein', 'rp2', 'sphere', 'mobius', 'cylinder', 'disc'."""
    def moves(p):
        i, j = p; out = []
        if kind in ("torus", "cylinder") and i in (0, n): out.append((n - i, j))
        if kind in ("klein", "mobius") and i in (0, n): out.append((n - i, n - j))
        if kind in ("torus", "klein") and j in (0, n): out.append((i, n - j))
        if kind == "rp2":
            if i in (0, n): out.append((n - i, n - j))
            if j in (0, n): out.append((n - i, n - j))
        if kind == "sphere":   # word a a⁻¹... : bottom ↔ left, top ↔ right, with (t,0) ~ (0,t) and (n,t) ~ (t,n)
            if j == 0: out.append((0, i))
            if i == 0: out.append((j, 0))
            if i == n: out.append((j, n))
            if j == n: out.append((n, i))
        return out
    def orbit(p):
        seen = {p}; todo = [p]
        while todo:
            q = todo.pop()
            for r in moves(q):
                if r not in seen: seen.add(r); todo.append(r)
        return seen
    vcanon = {}
    for i in range(n + 1):
        for j in range(n + 1): vcanon[(i, j)] = min(orbit((i, j)))
    # an edge on a glued side is identified with its image under the gluing (both endpoints moved by the same side map)
    def side_maps(p, q):
        maps = []
        if kind in ("torus", "cylinder"): maps += [lambda x: (n - x[0], x[1])] if p[0] == q[0] and p[0] in (0, n) else []
        if kind in ("klein", "mobius"): maps += [lambda x: (n - x[0], n - x[1])] if p[0] == q[0] and p[0] in (0, n) else []
        if kind in ("torus", "klein"): maps += [lambda x: (x[0], n - x[1])] if p[1] == q[1] and p[1] in (0, n) else []
        if kind == "rp2":
            if (p[0] == q[0] and p[0] in (0, n)) or (p[1] == q[1] and p[1] in (0, n)): maps += [lambda x: (n - x[0], n - x[1])]
        if kind == "sphere":
            if p[1] == q[1] == 0: maps += [lambda x: (0, x[0])]
            if p[0] == q[0] == 0: maps += [lambda x: (x[1], 0)]
            if p[0] == q[0] == n: maps += [lambda x: (x[1], n)]
            if p[1] == q[1] == n: maps += [lambda x: (n, x[0])]
        return maps
    def ecanon(p, q):
        reps = [(p, q)]
        for m in side_maps(p, q): reps.append((m(p), m(q)))
        best = min(tuple(sorted(r)) for r in reps)
        for a, b in reps:
            if (a, b) == best: return best, 1
            if (b, a) == best: return best, -1
    tris = []
    for i in range(n):
        for j in range(n):
            a, b, c, d = (i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)
            tris += [(a, b, c), (a, c, d)]
    return vcanon, ecanon, tris

def surface(kind, n=4):
    vc, ec, tris = glued_square(kind, n)
    V = sorted(set(vc.values())); vi = {v: i for i, v in enumerate(V)}
    E = {}
    for t in tris:
        for p, q in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            e, _ = ec(p, q); E.setdefault(e, len(E))
    D1 = [[0] * len(E) for _ in V]
    for (p, q), j in E.items():
        D1[vi[vc[q]]][j] += 1; D1[vi[vc[p]]][j] -= 1
    D2 = [[0] * len(tris) for _ in E]
    for j, t in enumerate(tris):
        for p, q in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            e, s = ec(p, q); D2[E[e]][j] += s
    assert not (np.array(D1) @ np.array(D2)).any()
    cells = [V, list(E), tris]; D = {1: D1, 2: D2}
    return analyse(cells, D)

expect = {"sphere": ([1, 0, 1], [1, 0, 1], 2, {0: [], 1: []}),
          "torus": ([1, 2, 1], [1, 2, 1], 0, {0: [], 1: []}),
          "rp2": ([1, 0, 0], [1, 1, 1], 1, {0: [], 1: [2]}),
          "klein": ([1, 1, 0], [1, 2, 1], 0, {0: [], 1: [2]}),
          "mobius": ([1, 1, 0], [1, 1, 0], 0, {0: [], 1: []}),
          "cylinder": ([1, 1, 0], [1, 1, 0], 0, {0: [], 1: []}),
          "disc": ([1, 0, 0], [1, 0, 0], 1, {0: [], 1: []})}
for kind, (bq_e, b2_e, chi_e, tors_e) in expect.items():
    dims, bq, b2, tors, chi = surface(kind)
    assert bq == bq_e and b2 == b2_e and chi == chi_e and tors == tors_e, (kind, dims, bq, b2, tors, chi)
    print(f"{kind}: (V, E, F) = {tuple(dims)}, χ = {chi}, Betti over Q {bq}, over Z/2 {b2}, torsion in H₁: {tors[1] or 'none'}")
# the torus triangulation with a 3×3 grid: 9 vertices, 27 edges, 18 triangles
dims, *_ = surface("torus", 3)
assert dims == [9, 27, 18]
print("torus from a 3×3 grid: (V, E, F) = (9, 27, 18), χ = 0")
# H₁(torus) = Z², H₁(Klein) = Z ⊕ Z/2, H₁(RP²) = Z/2: rank from Q, torsion from the Smith form
print("H₁: torus Z², Klein bottle Z ⊕ Z/2, projective plane Z/2")

# ---- Euler's formula for the Platonic solids and the 1-skeleton count ----
for name, (V, E, F) in {"tetrahedron": (4, 6, 4), "cube": (8, 12, 6), "octahedron": (6, 12, 8), "dodecahedron": (20, 30, 12), "icosahedron": (12, 30, 20)}.items():
    assert V - E + F == 2
print("V − E + F = 2 for all five Platonic solids")
# a connected graph has b₁ = E − V + 1 independent cycles
assert 12 - 8 + 1 == 5
print("the cube's edge graph: b₁ = E − V + 1 = 5 independent cycles")
# the 6-vertex projective plane and the 5-vertex Möbius band (exercises SH.5 and SH.15)
rp2_6 = [(1, 2, 3), (1, 3, 4), (1, 4, 5), (1, 5, 6), (1, 6, 2), (2, 3, 5), (3, 4, 6), (4, 5, 2), (5, 6, 3), (6, 2, 4)]
cells = simplicial(rp2_6); D = {k: boundary(cells, k) for k in range(1, len(cells))}
assert analyse(cells, D) == ([6, 15, 10], [1, 0, 0], [1, 1, 1], {0: [], 1: [2]}, 1)
cells = simplicial([(0, 1, 2), (1, 2, 3), (2, 3, 4), (3, 4, 0), (4, 0, 1)]); D = {k: boundary(cells, k) for k in range(1, len(cells))}
assert analyse(cells, D) == ([5, 10, 5], [1, 1, 0], [1, 1, 0], {0: [], 1: []}, 0)
print("6-vertex RP²: (6, 15, 10), H₁ = Z/2; 5-vertex Möbius band: (5, 10, 5), H₁ = Z")
print("all checks passed")

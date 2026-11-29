"""Solid geometry: every number in the tour, text and exercises, recomputed; the Platonic solids built and counted;
volumes checked by slicing and by Monte Carlo.

Run: python3 curriculum/chapters/math/geometry/solid-geometry/sims/solids.py
"""

import itertools
import math

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {got} (expected {want})")
    assert ok


rng = np.random.default_rng(7)
pi = math.pi

# The ice-cream puzzle
cone = pi * 9 * 12 / 3
hemi = 2 / 3 * pi * 27
check("cone volume", cone, 36 * pi)
check("hemisphere volume", hemi, 18 * pi)
y = 12 * 0.5 ** (1 / 3)
check("melted fill height", round(y, 2), 9.52)
check("fill volume", cone * (y / 12) ** 3, hemi)

# The Platonic solids from coordinates: count V, E, F and check Euler and Descartes
PHI = (1 + 5**0.5) / 2


def signs(p):
    out = [[]]
    for v in p:
        out = [q + [s * v] for q in out for s in ((1,) if v == 0 else (1, -1))]
    return out


def cyc(pts):
    return [p for a, b, c in pts for p in ([a, b, c], [b, c, a], [c, a, b])]


SOLIDS = {
    "tetrahedron": (3, 3, [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]),
    "cube": (4, 3, signs([1, 1, 1])),
    "octahedron": (3, 4, cyc(signs([1, 0, 0]))),
    "dodecahedron": (5, 3, signs([1, 1, 1]) + cyc(signs([0, 1 / PHI, PHI]))),
    "icosahedron": (3, 5, cyc(signs([0, 1, PHI]))),
}
want = {"tetrahedron": (4, 6, 4), "cube": (8, 12, 6), "octahedron": (6, 12, 8), "dodecahedron": (20, 30, 12), "icosahedron": (12, 30, 20)}
for name, (p, q, verts) in SOLIDS.items():
    P = np.array(verts, float)
    D = np.linalg.norm(P[:, None] - P[None], axis=2)
    m = D[D > 1e-9].min()
    E = int(((D > 1e-9) & (D < m * 1.001)).sum() // 2)
    V = len(P)
    # faces: count the supporting planes that contain exactly p vertices (all vertices on one side)
    faces = set()
    for tri in itertools.combinations(range(V), 3):
        n = np.cross(P[tri[1]] - P[tri[0]], P[tri[2]] - P[tri[0]])
        if np.linalg.norm(n) < 1e-9:
            continue
        s = (P - P[tri[0]]) @ n
        if (s <= 1e-9).all() or (s >= -1e-9).all():
            faces.add(frozenset(np.where(abs(s) < 1e-9)[0]))
    F = len(faces)
    assert all(len(f) == p for f in faces)
    assert all(((D[i] > 1e-9) & (D[i] < m * 1.001)).sum() == q for i in range(V))
    assert (V, E, F) == want[name], (name, V, E, F)
    angle = 180 * (1 - 2 / p)
    defect = 360 - q * angle
    assert math.isclose(V * defect, 720)
    assert V - E + F == 2
    assert E == 2 * p * q / (2 * p + 2 * q - p * q)
    print(f"ok  {name}: V, E, F = {V}, {E}, {F}; V - E + F = 2; total defect {V * defect:.0f}°")
sols = [(p, q) for p in range(3, 20) for q in range(3, 20) if (p - 2) * (q - 2) < 4]
assert sorted(sols) == [(3, 3), (3, 4), (3, 5), (4, 3), (5, 3)]
print("ok  (p-2)(q-2) < 4 has exactly five solutions")

# Football, worked example (a)
F = 32
E = (12 * 5 + 20 * 6) // 2
V = (12 * 5 + 20 * 6) // 3
check("football V - E + F", V - E + F, 2)
check("football E", E, 90)
check("football V", V, 60)
check("Great Pyramid (millions m^3)", round(230**2 * 146 / 3 / 1e6, 2), 2.57)
check("cone (c) volume", pi * 9 * 4 / 3, 12 * pi)
check("cone (c) total area", pi * 3 * 5 + pi * 9, 24 * pi)
check("Archimedes volume ratio", (4 / 3 * pi) / (2 * pi), 2 / 3)
check("Archimedes area ratio", (4 * pi) / (2 * pi * 2 + 2 * pi), 2 / 3)
check("tetrahedron (e)", abs(np.linalg.det(np.diag([1, 2, 3]))) / 6, 1)
check("cube diagonal angle", math.degrees(math.acos(1 / 3)), 70.5288, 1e-5)
check("distance to plane (g)", abs(1 + 4 + 6 - 5) / 3, 2)

# Cube dissection: the three pyramids with apex (1,1,1) and bases x=0, y=0, z=0 tile the cube.
# A point lies in pyramid i iff its i-th coordinate is the smallest. Check by sampling, and each has volume 1/3.
X = rng.random((300000, 3))
which = X.argmin(axis=1)
for i in range(3):
    frac = (which == i).mean()
    assert abs(frac - 1 / 3) < 0.005, frac
# and that "smallest coordinate is x" is exactly the pyramid over x = 0: X = A + t (base point - A) with t in [0,1]
for x in X[:2000]:
    i = x.argmin()
    t = 1 - x[i]  # the base face is at coordinate 0, the apex at 1
    base = (x - (1 - t) * 1.0) / t
    assert -1e-9 <= base.min() and base.max() <= 1 + 1e-9 and abs(base[i]) < 1e-9
print("ok  three pyramids (smallest coordinate x, y or z) tile the cube, each 1/3")

# Volumes by slicing (midpoint rule) and by Monte Carlo
N = 200000
zs = (np.arange(N) + 0.5) / N
R = 1.0
check("ball by slicing", 2 * np.sum(pi * (R**2 - zs**2)) / N, 4 / 3 * pi, 1e-8)
check("pyramid by slicing (B = h = 1)", np.sum((1 - zs) ** 2) / N, 1 / 3, 1e-8)
check("cylinder minus cone", np.sum(pi * (1 - zs**2)) / N, 2 / 3 * pi, 1e-8)
P = rng.uniform(-1, 1, (1000000, 3))
check("ball by Monte Carlo", 8 * (np.linalg.norm(P, axis=1) <= 1).mean(), 4 / 3 * pi, 0.01)
# cone of radius 1, height 1 (apex at the top): inside iff sqrt(x²+y²) <= 1 - z, z in [0,1]
Q = np.column_stack([rng.uniform(-1, 1, 1000000), rng.uniform(-1, 1, 1000000), rng.random(1000000)])
check("cone by Monte Carlo", 4 * (np.hypot(Q[:, 0], Q[:, 1]) <= 1 - Q[:, 2]).mean(), pi / 3, 0.01)
# Archimedes' slices are equal at every height
for z in rng.random(20):
    assert math.isclose(pi * (1 - z * z), pi * 1 - pi * z * z)
print("ok  hemisphere and cylinder-minus-cone slices agree")

# Frustum
fr = lambda R, r, h: pi * h / 3 * (R * R + R * r + r * r)
for _ in range(100):
    Rr, rr, h = rng.uniform(1, 5), rng.uniform(0, 1), rng.uniform(0.5, 4)
    rr *= Rr
    H = h * Rr / (Rr - rr)
    assert math.isclose(fr(Rr, rr, h), pi * Rr * Rr * H / 3 - pi * rr * rr * (H - h) / 3, rel_tol=1e-9)
print("ok  frustum formula = big cone - small cone, 100 random frustums")

# Vectors: cross product, Lagrange's identity, determinant = triple product
for _ in range(500):
    u, v, w = rng.normal(size=(3, 3))
    c = np.cross(u, v)
    assert abs(c @ u) < 1e-9 and abs(c @ v) < 1e-9
    assert math.isclose(c @ c, (u @ u) * (v @ v) - (u @ v) ** 2, rel_tol=1e-9, abs_tol=1e-12)
    assert math.isclose(w @ c, np.linalg.det(np.array([u, v, w])), rel_tol=1e-9, abs_tol=1e-12)
    # cosine rule identity
    th = math.acos((u @ v) / (np.linalg.norm(u) * np.linalg.norm(v)))
    assert math.isclose(np.linalg.norm(u - v) ** 2, u @ u + v @ v - 2 * np.linalg.norm(u) * np.linalg.norm(v) * math.cos(th))
print("ok  u×v ⟂ u, v; |u×v|² = |u|²|v|² − (u·v)²; w·(u×v) = det; 500 random triples")
# tetrahedron volume by determinant vs Monte Carlo in its bounding box
A0, A1, A2, A3 = np.array([0, 0, 0]), np.array([1, 0, 0]), np.array([0, 2, 0]), np.array([0, 0, 3])
M = np.column_stack([A1 - A0, A2 - A0, A3 - A0])
S = rng.random((400000, 3)) * [1, 2, 3]
bary = np.linalg.solve(M, S.T).T
inside = (bary >= 0).all(axis=1) & (bary.sum(axis=1) <= 1)
check("tetrahedron by Monte Carlo", 6 * inside.mean(), 1, 0.02)

# Quick checks
check("QC1", 10 + 7 - 2, 15)
check("QC3 sphere", 4 / 3 * pi * 1.25**3, 8.18, 1e-3)

# Exercises
check("SG.1 V", pi * 4 * 5, 20 * pi)
check("SG.1 A", 2 * pi * 2 * 5 + 2 * pi * 4, 28 * pi)
check("SG.2 l", math.hypot(5, 12), 13)
check("SG.2 total", pi * 5 * 13 + pi * 25, 90 * pi)
check("SG.3 V", 4 / 3 * pi * 216, 288 * pi)
check("SG.5 area factor", 2 ** (2 / 3), 1.587, 1e-3)
r = (330 / (2 * pi)) ** (1 / 3)
h = 330 / (pi * r * r)
check("SG.6 r", round(r, 2), 3.74)
check("SG.6 h = 2r", h, 2 * r)
rs = np.linspace(1, 8, 70001)
check("SG.6 grid argmin", rs[np.argmin(2 * pi * rs**2 + 660 / rs)], r, 1e-4)
check("SG.7", fr(4, 2, 3), 28 * pi)
check("SG.8 edge", math.degrees(math.acos(1 / math.sqrt(3))), 54.7356, 1e-5)
T = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 1]])
assert all(math.isclose(np.linalg.norm(T[i] - T[j]), math.sqrt(2)) for i in range(4) for j in range(i + 1, 4))
check("SG.9 volume", abs(np.linalg.det(T[1:] - T[0])) / 6, 1 / 3)
X0, n, d = np.array([2, -1, 4]), np.array([2, -1, 2]), 3
check("SG.10 distance", abs(n @ X0 - d) / np.linalg.norm(n), 10 / 3)
foot = X0 - (n @ X0 - d) / (n @ n) * n
check("SG.10 foot on plane", n @ foot, 3)
assert np.allclose(foot, [-2 / 9, 1 / 9, 16 / 9])
# SG.13: band area between z = a and z = b on the unit sphere equals 2π(b − a), numerically
for a_, b_ in [(-1, 1), (0, 0.5), (0.3, 0.9)]:
    t = np.linspace(math.asin(a_), math.asin(b_), 200001)
    band = np.trapezoid(2 * pi * np.cos(t), t)
    check(f"SG.13 band {a_}..{b_}", band, 2 * pi * (b_ - a_), 1e-8)
check("SG.13 ice cream area", 2 * pi * 9, 18 * pi)
check("SG.14 paraboloid", np.sum(pi * zs) / N * 1, pi / 2, 1e-8)

# SG.15: unit balls in n dimensions
for n_, wantf in [(2, 0.785), (3, 0.524), (5, 0.164), (10, 0.0025)]:
    exact = pi ** (n_ / 2) / math.gamma(n_ / 2 + 1) / 2**n_
    est = (np.sum(rng.uniform(-1, 1, (1000000, n_)) ** 2, axis=1) <= 1).mean()
    print(f"    SG.15 n = {n_}: Monte Carlo {est:.4f}, exact {exact:.4f}")
    assert abs(est - exact) < 0.003
    assert math.isclose(round(exact, 4 if n_ == 10 else 3), wantf, abs_tol=1e-4)
vols = [pi ** (n_ / 2) / math.gamma(n_ / 2 + 1) for n_ in range(1, 15)]
assert int(np.argmax(vols)) + 1 == 5
print("ok  the unit ball's volume peaks at n = 5")

print("all solid geometry checks passed")

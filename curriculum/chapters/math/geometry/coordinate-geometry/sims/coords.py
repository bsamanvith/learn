"""Coordinate geometry: every number in the tour, text and exercises, recomputed, and the theorems tested on random figures.

Run: python3 curriculum/chapters/math/geometry/coordinate-geometry/sims/coords.py
"""

import math
from fractions import Fraction as F

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {got} (expected {want})")
    assert ok


rng = np.random.default_rng(3)
dist = lambda P, Q: math.hypot(Q[0] - P[0], Q[1] - P[1])


def solve2(a1, b1, c1, a2, b2, c2):
    """Solve a1 x + b1 y = c1, a2 x + b2 y = c2 exactly (Cramer)."""
    det = F(a1 * b2 - a2 * b1)
    return (F(c1 * b2 - c2 * b1) / det, F(a1 * c2 - a2 * c1) / det)


def line_dist(x0, y0, a, b, c):
    return abs(a * x0 + b * y0 + c) / math.hypot(a, b)


def shoelace(pts):
    n = len(pts)
    return abs(sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))) / 2


# The river puzzle: reflect B in y = 0 and walk straight; compare with a fine grid search.
A, B = (1, 3), (7, 1)
Bp = (7, -1)
t = A[1] / (A[1] - Bp[1])  # fraction of the way along A -> B' where y = 0
check("river t", t, 0.75)
check("river x", A[0] + t * (Bp[0] - A[0]), 5.5)
check("river length", dist(A, Bp), math.sqrt(52))
xs = np.linspace(0, 10, 100001)
walk = np.hypot(xs - 1, 3) + np.hypot(7 - xs, 1)
check("river grid argmin", xs[walk.argmin()], 5.5, 1e-4)
check("river grid min", walk.min(), math.sqrt(52), 1e-8)

# Distance, midpoint, section
check("|(1,2)(4,6)|", dist((1, 2), (4, 6)), 5)
P, Q = np.array([1, 2]), np.array([6, 12])
X = (3 * P + 2 * Q) / 5
check("section x", X[0], 3)
check("section y", X[1], 6)
check("section ratio", dist(P, X) / dist(X, Q), 2 / 3)
sides = sorted([dist((0, 0), (4, 0)) ** 2, dist((4, 0), (1, 3)) ** 2, dist((0, 0), (1, 3)) ** 2])
print("triangle (0,0),(4,0),(1,3) squared sides", [round(s, 9) for s in sides])
assert not math.isclose(sides[0] + sides[1], sides[2])

# Lines
m = F(8 - 2, 3 - 1)
check("slope (1,2)(3,8)", m, 3)
check("intercept", 2 - m * 1, -1)
check("perp slope", -1 / F(2, 3), F(-3, 2))
check("perp intercept", 5 - F(-3, 2) * 2, 8)
x, y = solve2(2, 3, 12, 1, -1, 1)
check("2x+3y=12, x-y=1: x", x, 3)
check("2x+3y=12, x-y=1: y", y, 2)
# collinearity determinant (Theorem 3) and check 2
det = lambda P, Q, R: (Q[0] - P[0]) * (R[1] - P[1]) - (R[0] - P[0]) * (Q[1] - P[1])
check("collinear (1,1),(4,5),(10,13)", det((1, 1), (4, 5), (10, 13)), 0)

# Perpendicular slopes multiply to -1, at random
for _ in range(1000):
    th = rng.uniform(0.05, math.pi / 2 - 0.05)
    m1 = math.tan(th)
    m2 = math.tan(th + math.pi / 2)
    assert math.isclose(m1 * m2, -1, rel_tol=1e-9)
print("ok  m1 m2 = -1 for 1000 random perpendicular pairs")

# Point-to-line distance against brute force
check("(1,-3) to 3x-4y+5", line_dist(1, -3, 3, -4, 5), 4)
check("parallel 3x-4y+5, 3x-4y-10", abs(5 - (-10)) / 5, 3)
check("(0,0) to x+y=4", line_dist(0, 0, 1, 1, -4), 2 * math.sqrt(2))
for _ in range(200):
    a, b, c, x0, y0 = rng.normal(size=5) * 3
    ts = np.linspace(-60, 60, 200001)
    # parametrise the line: a point on it plus t times the direction (-b, a)
    p0 = np.array([-a * c, -b * c]) / (a * a + b * b)
    pts = p0[:, None] + np.outer([-b, a], ts) / math.hypot(a, b)
    brute = np.hypot(pts[0] - x0, pts[1] - y0).min()
    assert math.isclose(brute, line_dist(x0, y0, a, b, c), abs_tol=1e-4), (brute, line_dist(x0, y0, a, b, c))
print("ok  distance formula matches brute force on 200 random lines")

# Circles: completing the square, circle through three points, line meets circle
D, E, Fc = -6, 4, -12
check("centre x", -D / 2, 3)
check("centre y", -E / 2, -2)
check("r^2", (D * D + E * E) / 4 - Fc, 25)
D, E, Fc = 8, -2, 8
check("check 3 r^2", (D * D + E * E) / 4 - Fc, 9)
check("check 3 centre", -D / 2, -4)
pts3 = [(-3, 0), (1, 3), (3, -2)]
cx, cy = solve2(8, 6, 1, 12, -4, 4)
check("circumcentre x", cx, F(7, 26))
check("circumcentre y", cy, F(-5, 26))
r2 = [(px - cx) ** 2 + (py - cy) ** 2 for px, py in pts3]
assert r2[0] == r2[1] == r2[2]
check("circumradius^2", r2[0], F(3625, 338))
check("circumradius", round(math.sqrt(r2[0]), 2), 3.27)
roots = sorted(np.roots([2, 2, -24]).real)  # x^2 + (x+1)^2 = 25
check("line meets circle x1", roots[0], -4)
check("line meets circle x2", roots[1], 3)
check("power of (2,2)", 4 + 4 - 8 - 4 - 4, -8)  # x^2+y^2-4x-2y-4 at (2,2): inside

# Coordinate proofs on random figures: Varignon, centroid, rhombus diagonals
for _ in range(500):
    V = rng.normal(size=(4, 2)) * 4
    M = (V + np.roll(V, -1, axis=0)) / 2
    assert np.allclose(M[1] - M[0], M[2] - M[3])
    A_, B_, C_ = rng.normal(size=(3, 2)) * 4
    G = (A_ + B_ + C_) / 3
    for P_, Q_, R_ in [(A_, B_, C_), (B_, C_, A_), (C_, A_, B_)]:
        assert np.allclose(G, P_ + 2 / 3 * ((Q_ + R_) / 2 - P_))
    a = rng.uniform(1, 5)
    ang = rng.uniform(0.2, 3)
    O_, Aa, Cc = np.zeros(2), np.array([a, 0]), a * np.array([math.cos(ang), math.sin(ang)])
    Bb = Aa + Cc
    assert abs(np.dot(Bb - O_, Cc - Aa)) < 1e-9
print("ok  Varignon, centroid 2:1 and rhombus diagonals on 500 random figures")

# Shoelace against fan triangulation of a convex polygon, and the worked numbers
check("shoelace pentagon", shoelace([(0, 0), (4, 0), (5, 3), (2, 5), (-1, 2)]), 20)
for _ in range(200):
    angs = np.sort(rng.uniform(0, 2 * math.pi, 7))
    poly = [(math.cos(t) * 3, math.sin(t) * 2) for t in angs]
    fan = sum(shoelace([poly[0], poly[i], poly[i + 1]]) for i in range(1, len(poly) - 1))
    assert math.isclose(fan, shoelace(poly))
print("ok  shoelace = fan triangulation on 200 random convex heptagons")

# Exercises
check("CG.1 distance", dist((-2, 5), (4, -3)), 10)
m = F(-4 - 4, 3 - (-1))
check("CG.2 slope", m, -2)
check("CG.2 intercept", 4 - m * (-1), 2)
x, y = solve2(2, -1, 3, 1, 3, 12)
check("CG.3 x", x, 3)
check("CG.3 y", y, 3)
s = [dist((1, 1), (5, 3)) ** 2, dist((5, 3), (3, 7)) ** 2, dist((1, 1), (3, 7)) ** 2]
check("CG.4 Pythagoras", s[0] + s[1], s[2])
check("CG.4 area", shoelace([(1, 1), (5, 3), (3, 7)]), 10)
# CG.5: points equidistant from (2,1) and (6,5) satisfy y = -x + 7
for xx in rng.uniform(-5, 5, 20):
    assert math.isclose(dist((xx, 7 - xx), (2, 1)), dist((xx, 7 - xx), (6, 5)))
print("ok  CG.5 bisector y = -x + 7")
check("CG.6", abs(3 - (-7)) / math.sqrt(5), 2 * math.sqrt(5))
check("CG.7 radius", dist((-1, 2), (5, 10)) / 2, 5)
check("CG.8 tangent 1 touches", 3 * 3 + 4 * 4, 25)
# tangent x + 3y = 5 to (x-1)^2 + (y+2)^2 = 10: distance from centre equals radius
check("CG.8 tangent 2", line_dist(1, -2, 1, 3, -5), math.sqrt(10))
p = np.array([5, 1])
u = np.array([1, 2])
proj = p @ u / (u @ u) * u
refl = 2 * proj - p
check("CG.9 x", refl[0], -11 / 5)
check("CG.9 y", refl[1], 23 / 5)
check("CG.9 perpendicular", (refl - p) @ u, 0)
check("CG.10", shoelace([(2, 1), (7, 3), (4, 8)]), 15.5)
for _ in range(200):
    a_, b_ = rng.uniform(0.5, 5, 2)
    Mh = (a_ / 2, b_ / 2)
    ds = [dist(Mh, V) for V in [(0, 0), (a_, 0), (0, b_)]]
    assert math.isclose(ds[0], ds[1]) and math.isclose(ds[1], ds[2])
    uu, vv = rng.normal(size=(2, 2))
    assert math.isclose(np.sum((uu + vv) ** 2) + np.sum((uu - vv) ** 2), 2 * np.sum(uu**2) + 2 * np.sum(vv**2))
print("ok  CG.11 hypotenuse midpoint and CG.12 parallelogram law on 200 random figures")
for _ in range(200):
    R = rng.uniform(1, 5)
    A_, B_, C_ = [R * np.array([math.cos(t), math.sin(t)]) for t in rng.uniform(0, 2 * math.pi, 3)]
    H = A_ + B_ + C_
    for P_, Q_, R_ in [(A_, B_, C_), (B_, C_, A_), (C_, A_, B_)]:
        assert abs((H - P_) @ (Q_ - R_)) < 1e-9
    G = (A_ + B_ + C_) / 3
    assert math.isclose(np.linalg.norm(H), 3 * np.linalg.norm(G))
print("ok  CG.13 orthocentre A+B+C and OH = 3 OG on 200 random triangles")
check("CG.14 determinant at k=6", 2 * 3 - 6 * 1, 0)
check("CG.14 same line when c=2", F(4, 2), 2)

# CG.15: algebraic least-squares circle fit
th = rng.uniform(0, 2 * math.pi, 50)
xs = 2 + 3 * np.cos(th) + rng.normal(0, 0.05, 50)
ys = -1 + 3 * np.sin(th) + rng.normal(0, 0.05, 50)
M = np.column_stack([xs, ys, np.ones(50)])
(D, E, Fc), *_ = np.linalg.lstsq(M, -(xs**2 + ys**2), rcond=None)
cx, cy = -D / 2, -E / 2
r = math.sqrt(cx * cx + cy * cy - Fc)
print(f"CG.15 fit: centre ({cx:.3f}, {cy:.3f}), radius {r:.3f}")
check("CG.15 centre x", cx, 2, 0.03)
check("CG.15 centre y", cy, -1, 0.03)
check("CG.15 radius", r, 3, 0.03)

print("all coordinate geometry checks passed")

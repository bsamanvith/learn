"""Power of a point and radical axes: the power along random lines, the converse, radical axes as differences of
circle equations, radical centres and orthogonal circles, the two coaxal families, the worked examples, and
IMO 1995 Problem 1 and IMO 1985 Problem 5 on random configurations.

Run: python3 curriculum/chapters/math/geometry/power-of-a-point-and-radical-axes/sims/radical.py
"""

import math
from fractions import Fraction as F

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {float(got):.10g} (expected {float(want):.10g})")
    assert ok


rng = np.random.default_rng(11)
nrm = np.linalg.norm


def cr(u, v):
    return u[0] * v[1] - u[1] * v[0]


def meet(p1, p2, q1, q2):
    d1, d2 = p2 - p1, q2 - q1
    return p1 + cr(q1 - p1, d2) / cr(d1, d2) * d1


def pw(X, O, r):
    return np.dot(X - O, X - O) - r * r


def line_circle(P, u, O, r):
    """Signed parameters t of the intersections of P + t u (|u| = 1) with the circle, or None."""
    b = np.dot(u, P - O)
    disc = b * b - pw(P, O, r)
    if disc < 0:
        return None
    return -b - math.sqrt(disc), -b + math.sqrt(disc)


def second(P, X, O, r):
    """Second intersection of line PX with the circle (O, r), X being on it."""
    u = (X - P) / nrm(X - P)
    ts = line_circle(P, u, O, r)
    tx = np.dot(X - P, u)
    t = ts[0] if abs(ts[1] - tx) < abs(ts[0] - tx) else ts[1]
    return P + t * u


def circum(A, B, C):
    perp = lambda v: np.array([-v[1], v[0]])
    O = meet((A + B) / 2, (A + B) / 2 + perp(B - A), (B + C) / 2, (B + C) / 2 + perp(C - B))
    return O, nrm(A - O)


def axis(O1, r1, O2, r2):
    """Radical axis as (n, c) with n.X = c."""
    return 2 * (O2 - O1), np.dot(O2, O2) - np.dot(O1, O1) - r2 * r2 + r1 * r1


worst = {}


def rec(name, err):
    worst[name] = max(worst.get(name, 0.0), abs(float(err)))


for _ in range(3000):
    O, r = rng.normal(size=2) * 2, rng.uniform(0.3, 3)
    P = rng.normal(size=2) * 3
    vals = []
    for _ in range(4):
        th = rng.uniform(0, math.pi)
        ts = line_circle(P, np.array([math.cos(th), math.sin(th)]), O, r)
        if ts:
            vals.append(ts[0] * ts[1])
    for v in vals:
        rec("power of a point along random lines", v - pw(P, O, r))
    # converse: two lines through P, equal products => concyclic
    u1, u2 = (np.array([math.cos(t), math.sin(t)]) for t in rng.uniform(0, math.pi, size=2))
    if abs(cr(u1, u2)) > 0.2:
        a, b, c = rng.uniform(-3, 3, size=3)
        if min(abs(a), abs(b), abs(c)) > 0.2:
            d = a * b / c
            A, B, C, D = P + a * u1, P + b * u1, P + c * u2, P + d * u2
            Oc, rc = circum(A, B, C)
            rec("converse: D on circle ABC", (nrm(D - Oc) - rc) / (1 + rc))
    # radical axis = difference of equations; equal tangents on it; through common points
    O1, O2 = rng.normal(size=(2, 2)) * 2
    r1, r2 = rng.uniform(0.3, 2.5, size=2)
    n, c0 = axis(O1, r1, O2, r2)
    X = n * c0 / np.dot(n, n) + rng.normal() * np.array([-n[1], n[0]])
    rec("equal powers on the radical axis", pw(X, O1, r1) - pw(X, O2, r2))
    d = nrm(O2 - O1)
    if abs(r1 - r2) < d < r1 + r2:
        a_ = (d * d + r1 * r1 - r2 * r2) / (2 * d)
        h = math.sqrt(r1 * r1 - a_ * a_)
        e = (O2 - O1) / d
        for s in (1, -1):
            Y = O1 + a_ * e + s * h * np.array([-e[1], e[0]])
            rec("common points on the radical axis", np.dot(n, Y) - c0)
    if d > r1 + r2:  # external common tangent midpoints
        # external tangent: direction angle phi with n . (O2 - O1) = r1 - r2 for unit normal
        base = math.atan2(*(O2 - O1)[::-1])
        for s in (1, -1):
            for sgn in (1, -1):  # external (r1 - r2) and internal (r1 + r2) tangents
                rr = r1 - r2 if sgn == 1 else r1 + r2
                al = math.acos(rr / d)
                nv = np.array([math.cos(base + s * al), math.sin(base + s * al)])
                T1, T2 = O1 + r1 * nv, O2 + sgn * r2 * nv
                M = (T1 + T2) / 2
                rec("tangent midpoints on the radical axis", np.dot(n, M) - c0)
                rec("tangent really tangent", np.dot(T2 - T1, nv))
    # radical centre and the orthogonal circle
    O3, r3 = rng.normal(size=2) * 2, rng.uniform(0.3, 2.5)
    if abs(cr(O2 - O1, O3 - O1)) > 0.5:
        n2, c2 = axis(O2, r2, O3, r3)
        Z = np.linalg.solve(np.array([n, n2]), np.array([c0, c2]))
        p1, p2, p3 = pw(Z, O1, r1), pw(Z, O2, r2), pw(Z, O3, r3)
        rec("radical centre: equal powers", max(abs(p1 - p2), abs(p2 - p3)) / (1 + abs(p1)))
        if p1 > 0:
            for Oi, ri in ((O1, r1), (O2, r2), (O3, r3)):
                rec("orthogonal circle: d^2 = r^2 + rho^2", (nrm(Z - Oi) ** 2 - ri * ri - p1) / (1 + p1))
    # coaxal families with U, V = (-c, 0), (c, 0)
    cc = rng.uniform(0.5, 2)
    U, V = np.array([-cc, 0.0]), np.array([cc, 0.0])
    k = rng.uniform(0.2, 5)
    if abs(k - 1) > 0.05:
        hh = cc * (k * k + 1) / (k * k - 1)
        rho = math.sqrt(hh * hh - cc * cc)
        th = rng.uniform(0, 2 * math.pi)
        Xa = np.array([hh + rho * math.cos(th), rho * math.sin(th)])
        rec("Apollonian circle: XU/XV = k", nrm(Xa - U) / nrm(Xa - V) - k)
        rec("U, V inverse in the Apollonian circle", (hh + cc) * (hh - cc) - rho * rho)
        m = rng.normal() * 2
        rec("families orthogonal", hh * hh + m * m - (cc * cc + m * m) - rho * rho)

for name, err in worst.items():
    ok = err < 1e-8
    print(f"{'ok ' if ok else 'BAD'} {name}: worst error {err:.2e}")
    assert ok

# IMO 1995 Problem 1
n95 = 0
for _ in range(3000):
    a, b, c, d = np.sort(rng.uniform(0, 10, size=4))
    if min(b - a, c - b, d - c) < 0.3:
        continue
    A, B, C, D = (np.array([t, 0.0]) for t in (a, b, c, d))
    O1, r1, O2, r2 = (A + C) / 2, (c - a) / 2, (B + D) / 2, (d - b) / 2
    n, c0 = axis(O1, r1, O2, r2)
    z = c0 / n[0]  # the radical axis is the vertical line x = z
    P = np.array([z, rng.uniform(-8, 8)])
    if abs(P[1]) < 0.2:
        continue
    M, N = second(P, C, O1, r1), second(P, B, O2, r2)
    if min(nrm(M - A), nrm(N - D)) < 1e-3:
        continue
    Q = meet(A, M, D, N)
    rec("IMO 1995: AM, DN, XY concurrent", (Q[0] - z) / (1 + abs(Q[1])))
    n95 += 1
print(f"ok  IMO 1995/1 on {n95} random configurations: worst {worst['IMO 1995: AM, DN, XY concurrent']:.1e}")
assert worst["IMO 1995: AM, DN, XY concurrent"] < 1e-8

# IMO 1985 Problem 5
n85 = 0
for _ in range(5000):
    O, r = rng.normal(size=2), rng.uniform(0.5, 2)
    ang = np.sort(rng.uniform(0, 2 * math.pi, size=4))
    A, K, N, C = (O + r * np.array([math.cos(t), math.sin(t)]) for t in ang)
    try:
        B = meet(A, K, C, N)
    except ZeroDivisionError:
        continue
    # K must be strictly between A and B, and N between C and B
    tk, tn = np.dot(K - A, B - A) / np.dot(B - A, B - A), np.dot(N - C, B - C) / np.dot(B - C, B - C)
    if not (0.02 < tk < 0.98 and 0.02 < tn < 0.98) or nrm(B) > 50:
        continue
    (Oa, ra), (Ok, rk) = circum(A, B, C), circum(K, B, N)
    # second intersection: reflect B in the line of centres
    e = (Ok - Oa) / nrm(Ok - Oa)
    Mf = Oa + e * np.dot(B - Oa, e)
    M = 2 * Mf - B
    if nrm(M - B) < 1e-2:
        continue
    rec("IMO 1985: OM perpendicular to BM", np.dot(O - M, B - M) / (nrm(O - M) * nrm(B - M)))
    P = meet(A, C, K, N)
    rec("IMO 1985: BM passes through P = AC cap KN", cr(M - B, P - B) / (nrm(M - B) * nrm(P - B)))
    n85 += 1
print(f"ok  IMO 1985/5 on {n85} random configurations: worst {worst['IMO 1985: OM perpendicular to BM']:.1e}")
assert worst["IMO 1985: OM perpendicular to BM"] < 1e-8 and worst["IMO 1985: BM passes through P = AC cap KN"] < 1e-8

print("\n== Numbers in the tour, text and exercises ==")
R = 6371
check("tower horizon (km)", round(math.sqrt(0.1 * (2 * R + 0.1)), 2), 35.70)
check("Everest horizon (km)", round(math.sqrt(8.849 * (2 * R + 8.849)), 1), 335.9)
check("relative error, tower", math.sqrt(1 + 0.1 / (2 * R)) - 1, 0.1 / (4 * R), tol=1e-6)
check("PR.2 tangent", math.sqrt(13**2 - 5**2), 12)
check("PR.2 PY", 144 / 9, 16)
check("PR.3 power of (4,5) to circle 1", 16 + 25 - 25, 16)
check("PR.3 power of (4,5) to circle 2", (4 - 6) ** 2 + 25 - 13, 16)
check("PR.3 (4,3) on circle 2", (4 - 6) ** 2 + 9, 13)
Z = (F(13, 8), F(1))
p1 = Z[0] ** 2 + Z[1] ** 2 - 1
p2 = (Z[0] - 4) ** 2 + Z[1] ** 2 - 4
p3 = Z[0] ** 2 + (Z[1] - 4) ** 2 - 9
check("PR.4 power to circle 1", p1, F(169, 64))
check("PR.4 power to circle 2", p2, F(169, 64))
check("PR.4 power to circle 3", p3, F(169, 64))
check("quick check 4: shortest chord", 2 * math.sqrt(9), 6)
check("check 3: orthogonal 3-4-5", 3**2 + 4**2, 5**2)
print("\nAll checks passed.")

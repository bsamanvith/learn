"""Cyclic quadrilaterals: the cyclic criteria, Ptolemy's theorem and inequality, Brahmagupta's and Bretschneider's
formulas, the Simson line and Euler's pedal-area formula, Miquel's theorem and the Miquel point of four lines,
Steiner's theorem and every number in the tour, text and exercises.

Run: python3 curriculum/chapters/math/geometry/cyclic-quadrilaterals/sims/cyclic.py
"""

import math

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {float(got):.10g} (expected {float(want):.10g})")
    assert ok


rng = np.random.default_rng(5)
nrm = np.linalg.norm


def cr(u, v):
    return u[0] * v[1] - u[1] * v[0]


def shoelace(*P):
    return abs(sum(cr(P[i], P[(i + 1) % len(P)]) for i in range(len(P)))) / 2


def meet(p1, p2, q1, q2):
    d1, d2 = p2 - p1, q2 - q1
    return p1 + cr(q1 - p1, d2) / cr(d1, d2) * d1


def foot(P, U, V):
    d = V - U
    return U + d * np.dot(P - U, d) / np.dot(d, d)


def circum(A, B, C):
    perp = lambda v: np.array([-v[1], v[0]])
    O = meet((A + B) / 2, (A + B) / 2 + perp(B - A), (B + C) / 2, (B + C) / 2 + perp(C - B))
    return O, nrm(A - O)


def angle(V, X, W):
    u, v = X - V, W - V
    return math.atan2(abs(cr(u, v)), np.dot(u, v))


worst = {}


def rec(name, err):
    worst[name] = max(worst.get(name, 0.0), abs(float(err)))


on = lambda t, R=1.0, O=np.zeros(2): O + R * np.array([math.cos(t), math.sin(t)])

for _ in range(4000):
    R, O = rng.uniform(0.5, 3), rng.normal(size=2)
    ts = np.sort(rng.uniform(0, 2 * math.pi, size=4))
    if np.min(np.diff(np.r_[ts, ts[0] + 2 * math.pi])) < 0.15:
        continue
    A, B, C, D = (on(t, R, O) for t in ts)
    a, b, c, d = nrm(A - B), nrm(B - C), nrm(C - D), nrm(D - A)
    p, q = nrm(A - C), nrm(B - D)
    s = (a + b + c + d) / 2
    K = shoelace(A, B, C, D)
    rec("opposite angles sum to 180", angle(A, B, D) + angle(C, B, D) - math.pi)
    rec("equal angles on a chord", angle(B, A, D) - angle(C, A, D))
    P = meet(A, C, B, D)
    rec("intersecting chords PA.PC = PB.PD", nrm(P - A) * nrm(P - C) - nrm(P - B) * nrm(P - D))
    rec("Ptolemy (relative)", (p * q) / (a * c + b * d) - 1)
    rec("Brahmagupta (relative)", math.sqrt((s - a) * (s - b) * (s - c) * (s - d)) / K - 1)
    # non-cyclic: move D off the circle
    D2 = D + rng.normal(size=2) * 0.5
    if shoelace(A, B, C, D2) > 0.1 and abs(nrm(D2 - O) - R) > 0.05:
        a2, c2, d2 = nrm(A - B), nrm(C - D2), nrm(D2 - A)
        rec("Ptolemy inequality strict off the circle (violations)", max(0.0, nrm(A - C) * nrm(B - D2) - (a2 * c2 + b * d2) + 1e-9))
        # Bretschneider for the convex quadrilateral A B C D2 (only if convex)
        crs = [cr(Y - X, Z - Y) for X, Y, Z in ((A, B, C), (B, C, D2), (C, D2, A), (D2, A, B))]
        if all(x > 0 for x in crs) or all(x < 0 for x in crs):
            s2 = (a2 + b + c2 + d2) / 2
            Bang, Dang = angle(B, A, C), angle(D2, C, A)
            bret = (s2 - a2) * (s2 - b) * (s2 - c2) * (s2 - d2) - a2 * b * c2 * d2 * math.cos((Bang + Dang) / 2) ** 2
            rec("Bretschneider (relative)", bret / shoelace(A, B, C, D2) ** 2 - 1)
    # triangle ABC, its circumcircle (O, R), random P: pedal triangle
    Pp = O + rng.normal(size=2) * R
    fs = [foot(Pp, U, V) for U, V in ((B, C), (C, A), (A, B))]
    ped = shoelace(*fs)
    rec("Euler pedal area", ped - abs(R * R - nrm(Pp - O) ** 2) / (4 * R * R) * shoelace(A, B, C))
    # Simson: P on the circle
    Ps = on(rng.uniform(0, 2 * math.pi), R, O)
    fs = [foot(Ps, U, V) for U, V in ((B, C), (C, A), (A, B))]
    rec("Simson line: feet collinear", cr(fs[1] - fs[0], fs[2] - fs[0]))
    # Steiner: the Simson line passes through the midpoint of PH
    H = A + B + C - 2 * O
    M = (Ps + H) / 2
    rec("Steiner: Simson line bisects PH", cr(fs[1] - fs[0], M - fs[0]) / (1 + nrm(fs[1] - fs[0])))
    rec("midpoint of PH on the nine-point circle", nrm(M - (O + H) / 2) - R / 2)
    # Miquel
    E, F, G = (U + rng.uniform(-0.5, 1.5) * (V - U) for U, V in ((B, C), (C, A), (A, B)))
    try:
        c1, c2, c3 = circum(A, F, G), circum(B, G, E), circum(C, E, F)
    except ZeroDivisionError:
        continue
    if max(c1[1], c2[1], c3[1]) > 50:
        continue
    # second intersection of c1 and c2: reflect G in the line of centres
    Mq = 2 * foot(G, c1[0], c2[0]) - G
    if nrm(Mq - G) < 1e-3:
        continue
    rec("Miquel: third circle through M", nrm(Mq - c3[0]) - c3[1])
    # Miquel point of four lines: E, F, G collinear
    t1, t2 = rng.uniform(-0.5, 1.5, size=2)
    E4, F4 = B + t1 * (C - B), C + t2 * (A - C)
    try:
        G4 = meet(E4, F4, A, B)
        cs = [circum(A, F4, G4), circum(B, G4, E4), circum(C, E4, F4)]
    except ZeroDivisionError:
        continue
    if max(x[1] for x in cs) > 50 or nrm(G4) > 100:
        continue
    M4 = 2 * foot(G4, cs[0][0], cs[1][0]) - G4
    if nrm(M4 - G4) < 1e-3:
        continue
    rec("four-line Miquel point on circle ABC", nrm(M4 - O) - R)

for name, err in worst.items():
    ok = err < 1e-7
    print(f"{'ok ' if ok else 'BAD'} {name}: worst error {err:.2e}")
    assert ok

print("\n== Numbers in the tour, text and exercises ==")
phi = (1 + 5**0.5) / 2
check("pentagon diagonal", 2 * math.sin(2 * math.pi / 5) / (2 * math.sin(math.pi / 5)), phi)
check("d^2 = d + 1", phi**2, phi + 1)
check("Brahmagupta 25-39-52-60", math.sqrt(63 * 49 * 36 * 28), 1764)
check("two right triangles", 25 * 60 / 2 + 39 * 52 / 2, 1764)
check("25^2 + 60^2 = 65^2", 25**2 + 60**2, 65**2)
check("39^2 + 52^2 = 65^2", 39**2 + 52**2, 65**2)
check("Ptolemy AC", (25 * 52 + 39 * 60) / 65, 56)
# build it: BD a diameter of length 65, A and C on opposite sides
Bq, Dq = np.array([0.0, 0.0]), np.array([65.0, 0.0])
Aq = np.array([25 * 25 / 65, 25 * 60 / 65])
Cq = np.array([39 * 39 / 65, -39 * 52 / 65])
check("built AB", nrm(Aq - Bq), 25)
check("built AD", nrm(Aq - Dq), 60)
check("built BC", nrm(Cq - Bq), 39)
check("built CD", nrm(Cq - Dq), 52)
check("built AC", nrm(Aq - Cq), 56)
check("check 4: square", math.sqrt(5**4), 25)
check("check 4: 3-4-3-4", math.sqrt(4 * 3 * 4 * 3), 12)
check("quick check 4: PD", 2 * 6 / 3, 4)
check("CQ.3 roots", 4 * 9, 36)
check("CQ.4 max area", math.sqrt(6 * 5 * 4 * 3), 6 * math.sqrt(10))
for al, be in ((0.4, 0.9), (1.2, 0.3)):
    check(f"CQ.6 sin({al}+{be})", math.sin(al + be), math.sin(al) * math.cos(be) + math.cos(al) * math.sin(be))
# CQ.5 van Schooten
A5, B5, C5 = (on(t) for t in (math.pi / 2, math.pi / 2 + 2 * math.pi / 3, math.pi / 2 + 4 * math.pi / 3))
for t in np.linspace(math.pi / 2 + 2 * math.pi / 3 + 0.01, math.pi / 2 + 4 * math.pi / 3 - 0.01, 7):
    P5 = on(t)
    rec("CQ.5 PA = PB + PC", nrm(P5 - A5) - nrm(P5 - B5) - nrm(P5 - C5))
P5 = np.array([0.3, -0.2])
assert nrm(P5 - A5) < nrm(P5 - B5) + nrm(P5 - C5)
print(f"ok  CQ.5 van Schooten: worst {worst['CQ.5 PA = PB + PC']:.1e}, strict inside")
# CQ.9 Brahmagupta's theorem: perpendicular diagonals
for _ in range(200):
    u, v, w, z = rng.uniform(0.3, 2, size=4)
    A9, C9, B9 = np.array([-u, 0.0]), np.array([w, 0.0]), np.array([0.0, v])
    O9, R9 = circum(A9, B9, C9)
    D9 = np.array([0.0, O9[1] - math.sqrt(R9 * R9 - O9[0] ** 2)])  # other end of the vertical chord through P = 0
    X = foot(np.zeros(2), B9, C9)
    M9 = meet(np.zeros(2), X, A9, D9)
    rec("CQ.9 bisects the opposite side", nrm(M9 - (A9 + D9) / 2))
print(f"ok  CQ.9: worst {worst['CQ.9 bisects the opposite side']:.1e}")
assert worst["CQ.9 bisects the opposite side"] < 1e-9
# CQ.13 spiral similarity
for _ in range(200):
    A3, B3, C3, D3 = rng.normal(size=(4, 2)) * 2
    X3 = meet(A3, B3, C3, D3)
    k1, k2 = circum(X3, A3, C3), circum(X3, B3, D3)
    if max(k1[1], k2[1]) > 50:
        continue
    M3 = 2 * foot(X3, k1[0], k2[0]) - X3
    z = lambda P: complex(*(P - M3))
    rec("CQ.13 MAB ~ MCD directly", abs(z(C3) / z(A3) - z(D3) / z(B3)) / abs(z(C3) / z(A3)))
print(f"ok  CQ.13: worst {worst['CQ.13 MAB ~ MCD directly']:.1e}")
assert worst["CQ.13 MAB ~ MCD directly"] < 1e-8
print("\nAll checks passed.")

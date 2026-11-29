"""Ceva and Menelaus: the theorems checked with signed ratios on random triangles, cevians and transversals;
the ratio lemma, trigonometric Ceva and isogonal conjugates; mass points; Routh's formula against the actual inner
triangle; and every number in the tour, text and exercises (including Desargues, Monge and the symmedian).

Run: python3 curriculum/chapters/math/geometry/ceva-and-menelaus/sims/ceva.py
"""

import math
from fractions import Fraction as F

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {float(got):.10g} (expected {float(want):.10g})")
    assert ok


rng = np.random.default_rng(3)


def cr(u, v):
    return u[0] * v[1] - u[1] * v[0]


def meet(p1, p2, q1, q2):
    """Intersection of lines p1p2 and q1q2."""
    d1, d2 = p2 - p1, q2 - q1
    den = cr(d1, d2)
    t = cr(q1 - p1, d2) / den
    return p1 + t * d1


def ratio(U, X, V):
    """Signed ratio UX/XV for X on line UV."""
    t = np.dot(X - U, V - U) / np.dot(V - U, V - U)
    return t / (1 - t)


def at(U, V, lam):
    """The point X of line UV with UX/XV = lam."""
    return (U + lam * V) / (1 + lam)


def area(P, Q, R):
    return cr(Q - P, R - P) / 2


def tri():
    while True:
        A, B, C = rng.normal(size=(3, 2)) * 3
        if abs(area(A, B, C)) > 1:
            return A, B, C


worst = {}


def rec(name, err):
    worst[name] = max(worst.get(name, 0.0), abs(float(err)))


print("== Random checks ==")
for _ in range(4000):
    A, B, C = tri()
    a, b, c = np.linalg.norm(B - C), np.linalg.norm(C - A), np.linalg.norm(A - B)
    # Ceva, forward: a random point P (inside or outside), not near a side line
    P = rng.normal(size=2) * 3
    if min(abs(area(P, B, C)), abs(area(A, P, C)), abs(area(A, B, P))) < 0.2:
        continue
    D, E, Fp = meet(A, P, B, C), meet(B, P, C, A), meet(C, P, A, B)
    x, y, z = ratio(B, D, C), ratio(C, E, A), ratio(A, Fp, B)
    rec("Ceva: concurrent => xyz = 1", x * y * z - 1)
    rec("BD/DC = [ABP]/[CAP]", x - area(A, B, P) / area(C, A, P))
    # barycentric coordinates of P are the signed areas ([PBC] : [APC] : [ABP])
    al, be, ga = area(P, B, C), area(A, P, C), area(A, B, P)
    rec("mass points: x = gamma/beta", x - ga / be)
    rec("mass points: AP/PD = (beta + gamma)/alpha", ratio(A, P, D) - (be + ga) / al)
    rec("Van Aubel", ratio(A, P, D) - (z + 1 / y))
    # ratio lemma and trig Ceva (unsigned, P inside)
    if al > 0 and be > 0 and ga > 0 or al < 0 and be < 0 and ga < 0:
        def ang(V, X, W):
            u, v = X - V, W - V
            return math.atan2(abs(cr(u, v)), np.dot(u, v))
        rec("ratio lemma", x - c * math.sin(ang(A, B, D)) / (b * math.sin(ang(A, D, C))))
        t = (math.sin(ang(A, B, D)) / math.sin(ang(A, D, C))) * (math.sin(ang(B, C, E)) / math.sin(ang(B, E, A))) * (math.sin(ang(C, A, Fp)) / math.sin(ang(C, Fp, B)))
        rec("trig Ceva product = 1", t - 1)
        # isogonal conjugate (a^2/alpha : b^2/beta : c^2/gamma): its cevians are the reflected ones
        Q = (a * a / al * A + b * b / be * B + c * c / ga * C) / (a * a / al + b * b / be + c * c / ga)
        rec("isogonal: angle BAQ = angle PAC", ang(A, B, Q) - ang(A, P, C))
        rec("isogonal: angle CBQ = angle PBA", ang(B, C, Q) - ang(B, P, A))
    # Ceva, converse: random x, y and z = 1/(xy): the three cevians meet
    x, y = rng.uniform(-4, 4, size=2)
    if min(abs(x + 1), abs(y + 1), abs(x), abs(y), abs(x * y + 1)) < 0.1:
        continue
    z = 1 / (x * y)
    D, E, Fp = at(B, C, x), at(C, A, y), at(A, B, z)
    X1, X2 = meet(A, D, B, E), meet(B, E, C, Fp)
    rec("Ceva converse: cevians meet", np.linalg.norm(X1 - X2) / (1 + np.linalg.norm(X1)))
    # Menelaus: a random line through two random points
    P1, P2 = rng.normal(size=(2, 2)) * 3
    try:
        D, E, Fp = meet(P1, P2, B, C), meet(P1, P2, C, A), meet(P1, P2, A, B)
    except ZeroDivisionError:
        continue
    if max(np.linalg.norm(D), np.linalg.norm(E), np.linalg.norm(Fp)) > 1e4:
        continue
    rec("Menelaus: xyz = -1", ratio(B, D, C) * ratio(C, E, A) * ratio(A, Fp, B) + 1)
    # Menelaus converse
    x, y = rng.uniform(-4, 4, size=2)
    if min(abs(x + 1), abs(y + 1), abs(x), abs(y), abs(x * y - 1)) < 0.1:
        continue
    z = -1 / (x * y)
    D, E, Fp = at(B, C, x), at(C, A, y), at(A, B, z)
    rec("Menelaus converse: collinear", area(D, E, Fp) / (1 + np.linalg.norm(D - E) * np.linalg.norm(E - Fp)))
    # Routh: random positive ratios
    x, y, z = rng.uniform(0.1, 5, size=3)
    D, E, Fp = at(B, C, x), at(C, A, y), at(A, B, z)
    X1, X2, X3 = meet(A, D, B, E), meet(B, E, C, Fp), meet(C, Fp, A, D)
    routh = (x * y * z - 1) ** 2 / ((x * y + x + 1) * (y * z + y + 1) * (z * x + z + 1))
    rec("Routh's formula", abs(area(X1, X2, X3)) / abs(area(A, B, C)) - routh)
    rec("Routh: AD meets BE at (xy : 1 : x)", np.linalg.norm(X1 - (x * y * A + B + x * C) / (x * y + 1 + x)))
    # harmonic conjugate (CM.9)
    if abs(x - 1) > 0.05:
        zc = 1 / (x * y)
        Fc = at(A, B, zc)
        Dp = meet(E, Fc, B, C)
        rec("harmonic: BD'/D'C = -x", ratio(B, Dp, C) + x)
    # symmedian (CM.13): tangents at B and C meet at T, AT meets BC at c^2 : b^2
    O = meet((A + B) / 2, (A + B) / 2 + np.array([-(B - A)[1], (B - A)[0]]), (B + C) / 2, (B + C) / 2 + np.array([-(C - B)[1], (C - B)[0]]))
    tB, tC = np.array([-(B - O)[1], (B - O)[0]]), np.array([-(C - O)[1], (C - O)[0]])
    if abs(cr(tB, tC)) > 1e-3 * np.dot(tB, tB):
        T = meet(B, B + tB, C, C + tC)
        Ds = meet(A, T, B, C)
        rec("symmedian ratio c^2/b^2", abs(ratio(B, Ds, C)) / (c * c / (b * b)) - 1)
    # Desargues (CM.14)
    Oc = rng.normal(size=2) * 3
    A2, B2, C2 = (Oc + rng.uniform(0.3, 2.5) * (V - Oc) for V in (A, B, C))
    Z, X, Y = meet(A, B, A2, B2), meet(B, C, B2, C2), meet(C, A, C2, A2)
    sc = 1 + np.linalg.norm(X - Y) * np.linalg.norm(Y - Z)
    if sc < 1e6:
        rec("Desargues: X, Y, Z collinear", area(X, Y, Z) / sc)
    # Monge (CM.10)
    r1, r2, r3 = rng.uniform(0.3, 2, size=3)
    if min(abs(r1 - r2), abs(r2 - r3), abs(r3 - r1)) > 0.05:
        X12, X23, X31 = at(A, B, -r1 / r2), at(B, C, -r2 / r3), at(C, A, -r3 / r1)
        sc = 1 + np.linalg.norm(X12 - X23) * np.linalg.norm(X23 - X31)
        if sc < 1e6:
            rec("Monge: centres of similitude collinear", area(X12, X23, X31) / sc)

for name, err in worst.items():
    ok = err < 1e-7
    print(f"{'ok ' if ok else 'BAD'} {name}: worst error {err:.2e}")
    assert ok

print("\n== Numbers in the tour, text and exercises ==")
routh = lambda x, y, z: F((x * y * z - 1) ** 2) / ((x * y + x + 1) * (y * z + y + 1) * (z * x + z + 1))
check("puzzle: Routh at 2, 2, 2", routh(2, 2, 2), F(1, 7))
check("CM.8 equal ratios k = 1/2 also gives 1/7", routh(F(1, 2), F(1, 2), F(1, 2)), F(1, 7))
k = (3 + 5**0.5) / 2
check("CM.8 area 1/4", (k - 1) ** 2 / (k * k + k + 1), 0.25)
check("check 1: AF/FB", 1 / (F(2, 3) * F(1, 2)), 3)
check("check 3: CE/EA", -1 / (F(-2) * 1), F(1, 2))
check("check 4: AP/PD with masses 1, 2, 3", F(2 + 3, 1), 5)
al, be, ga = 2, 1, 3
check("CM.3 AF/FB", F(be, al), F(1, 2))
check("CM.3 BD/DC", F(ga, be), 3)
check("CM.3 AP/PD", F(be + ga, al), 2)
check("CM.3 CP/PF", F(al + be, ga), 1)
check("CM.3 CE/EA", F(al, ga), F(2, 3))
# CM.3 by coordinates
A, B, C = np.array([0.3, 2.0]), np.array([-1.0, 0.0]), np.array([2.0, -0.2])
Fp, D = at(A, B, 0.5), at(B, C, 3.0)
P = meet(A, D, C, Fp)
check("CM.3 AP/PD by coordinates", ratio(A, P, D), 2)
check("CM.3 CP/PF by coordinates", ratio(C, P, Fp), 1)
check("CM.3 CE/EA by coordinates", ratio(C, meet(B, P, C, A), A), 2 / 3)
check("CM.4 CE/EA", -1 / (F(-2) * F(2, 3)), F(3, 4))
# CM.11 parallel cevians example
A, B, C = np.array([0.0, 1.0]), np.array([0.0, 0.0]), np.array([1.0, 0.0])
dv = np.array([1.0, -2.0])
D, E, Fp = meet(A, A + dv, B, C), meet(B, B + dv, C, A), meet(C, C + dv, A, B)
check("CM.11 D", D[0], 0.5)
check("CM.11 E", E[0] + 10 * E[1], -1 + 20)
check("CM.11 F", Fp[1], 2)
check("CM.11 product", ratio(B, D, C) * ratio(C, E, A) * ratio(A, Fp, B), 1)
# CM.6: the isogonal conjugate of H = (tan A : tan B : tan C) is O = (sin 2A : sin 2B : sin 2C)
Aa, Bb = 1.1, 0.8
Cc = math.pi - Aa - Bb
a, b, c = (math.sin(t) for t in (Aa, Bb, Cc))
h = [math.tan(t) for t in (Aa, Bb, Cc)]
iso = [a * a / h[0], b * b / h[1], c * c / h[2]]
o = [math.sin(2 * t) for t in (Aa, Bb, Cc)]
check("CM.6 isogonal of H is O", iso[1] / iso[0], o[1] / o[0])
check("CM.6 isogonal of H is O (second ratio)", iso[2] / iso[0], o[2] / o[0])
print("\nAll checks passed.")

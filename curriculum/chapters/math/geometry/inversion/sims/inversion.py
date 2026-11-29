"""Inversion: the involution and distance formula, images of lines and circles, preservation of angles, fixed
orthogonal circles, Ptolemy's inequality, the concentric reduction, Steiner chains and Steiner's formula, Pappus's
chain, and every number in the tour, text and exercises.

Run: python3 curriculum/chapters/math/geometry/inversion/sims/inversion.py
"""

import math

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {float(got):.10g} (expected {float(want):.10g})")
    assert ok


rng = np.random.default_rng(13)
nrm = np.linalg.norm


def inv(P, O=np.zeros(2), r=1.0):
    d = P - O
    return O + d * r * r / np.dot(d, d)


def inv_circle(K, s, O=np.zeros(2), r=1.0):
    """Image of a circle not through O: (centre, radius)."""
    p = np.dot(K - O, K - O) - s * s
    return O + (K - O) * r * r / p, r * r * s / abs(p)


def on_circle(K, s, t):
    return K + s * np.stack([np.cos(t), np.sin(t)], axis=-1)


worst = {}


def rec(name, err):
    worst[name] = max(worst.get(name, 0.0), abs(float(err)))


for _ in range(3000):
    O, r = rng.normal(size=2), rng.uniform(0.3, 3)
    P, Q = rng.normal(size=(2, 2)) * 3
    rec("involution", nrm(inv(inv(P, O, r), O, r) - P))
    rec("OP . OP* = r^2", nrm(P - O) * nrm(inv(P, O, r) - O) - r * r)
    rec("distance formula", nrm(inv(P, O, r) - inv(Q, O, r)) - r * r * nrm(P - Q) / (nrm(P - O) * nrm(Q - O)))
    # line not through O -> circle through O with diameter r^2/h
    u = rng.normal(size=2); u /= nrm(u)
    F = O + u * rng.uniform(0.3, 3)  # foot of the perpendicular from O
    n = np.array([-u[1], u[0]])
    h = nrm(F - O)
    Kc, rc = O + u * r * r / (2 * h), r * r / (2 * h)
    for t in rng.uniform(-5, 5, size=5):
        rec("line -> circle through O", nrm(inv(F + t * n, O, r) - Kc) - rc)
    # circle not through O -> circle; centre is not the inverse of the centre
    K, s = rng.normal(size=2) * 2, rng.uniform(0.2, 2)
    if abs(nrm(K - O) - s) > 0.2:
        K2, s2 = inv_circle(K, s, O, r)
        pts = on_circle(K, s, rng.uniform(0, 2 * math.pi, size=6))
        for X in pts:
            rec("circle -> circle", (nrm(inv(X, O, r) - K2) - s2) / (1 + s2))
    # circle through O -> line perpendicular to OK at distance r^2/(2s)
    s = rng.uniform(0.3, 2)
    K = O + s * u
    for t in rng.uniform(-math.pi + 0.2, math.pi - 0.2, size=5):
        X = K + s * (math.cos(t) * u + math.sin(t) * n)  # t = pi is O itself
        rec("circle through O -> line", np.dot(inv(X, O, r) - O, u) - r * r / (2 * s))
    # angles: two circles through P; angle between them at P equals the angle between the images at P*
    P = O + rng.normal(size=2) * 2
    if nrm(P - O) > 0.3:
        K1, K2 = P + rng.normal(size=2), P + rng.normal(size=2)
        s1, s2 = nrm(P - K1), nrm(P - K2)
        if min(abs(nrm(K1 - O) - s1), abs(nrm(K2 - O) - s2)) > 0.1:
            def angle(Ka, Kb, X):  # angle between circles at X = angle between radii
                a, b = X - Ka, X - Kb
                return math.acos(min(1, abs(np.dot(a, b)) / (nrm(a) * nrm(b))))
            J1, t1 = inv_circle(K1, s1, O, r)
            J2, t2 = inv_circle(K2, s2, O, r)
            Ps = inv(P, O, r)
            rec("image circles pass through P*", max(abs(nrm(Ps - J1) - t1), abs(nrm(Ps - J2) - t2)) / (1 + t1 + t2))
            rec("angle preserved", angle(K1, K2, P) - angle(J1, J2, Ps))
    # orthogonal circles are fixed
    K = O + rng.normal(size=2) * 3
    if nrm(K - O) > r + 0.1:
        s = math.sqrt(np.dot(K - O, K - O) - r * r)
        K2, s2 = inv_circle(K, s, O, r)
        rec("orthogonal circle fixed", nrm(K2 - K) + abs(s2 - s))
    # Ptolemy's inequality and the equality case
    A, B, C, D = rng.normal(size=(4, 2)) * 2
    lhs, rhs = nrm(A - C) * nrm(B - D), nrm(A - B) * nrm(C - D) + nrm(A - D) * nrm(B - C)
    rec("Ptolemy inequality (violations)", max(0.0, lhs - rhs))
    ts = np.sort(rng.uniform(0, 2 * math.pi, size=4))
    A, B, C, D = on_circle(np.zeros(2), 1.3, ts)
    rec("Ptolemy equality via inversion", nrm(A - C) * nrm(B - D) - nrm(A - B) * nrm(C - D) - nrm(A - D) * nrm(B - C))
    Bs, Cs, Ds = (inv(X, A, 1.0) for X in (B, C, D))
    rec("cyclic -> collinear images", abs(Bs[0] * (Cs[1] - Ds[1]) + Cs[0] * (Ds[1] - Bs[1]) + Ds[0] * (Bs[1] - Cs[1])) / 2)

for name, err in worst.items():
    ok = err < 1e-8
    print(f"{'ok ' if ok else 'BAD'} {name}: worst error {err:.2e}")
    assert ok

print("\n== Steiner chains ==")
for n in range(3, 13):
    sn = math.sin(math.pi / n)
    a = (1 - sn) / (1 + sn)
    m, w = (1 + a) / 2, (1 - a) / 2
    for e in (0.0, 0.3, 0.6, 0.9):
        Kx = np.array([1.25 + 3.2 * (1 - e), 0.0])
        (Co, Ro), (Ci, Ri) = inv_circle(np.zeros(2), 1.0, Kx), inv_circle(np.zeros(2), a, Kx)
        t0 = rng.uniform()
        chain = [inv_circle(m * np.array([math.cos(2 * math.pi * (i + t0) / n), math.sin(2 * math.pi * (i + t0) / n)]), w, Kx) for i in range(n)]
        for i, (c, s) in enumerate(chain):
            rec("chain touches outer (internally)", nrm(c - Co) - (Ro - s))
            rec("chain touches inner (externally)", nrm(c - Ci) - (Ri + s))
            c2, s2 = chain[(i + 1) % n]
            rec("chain touches neighbour", nrm(c - c2) - (s + s2))
        d = nrm(Co - Ci)
        rec("Steiner's formula", ((Ro - Ri) ** 2 - 4 * Ro * Ri * math.tan(math.pi / n) ** 2 - d * d) / Ro**2)
for k_ in ("chain touches outer (internally)", "chain touches inner (externally)", "chain touches neighbour", "Steiner's formula"):
    print(f"ok  {k_}: worst {worst[k_]:.1e}")
    assert worst[k_] < 1e-9

print("\n== Pappus chain ==")
for c in (0.3, 0.5, 0.7):
    alpha_, beta_ = (np.array([0.5, 0.0]), 0.5), (np.array([c / 2, 0.0]), c / 2)
    wd = 1 / c - 1
    x0 = (1 + 1 / c) / 2
    circles = [inv_circle(np.array([x0, k * wd]), wd / 2) for k in range(8)]
    for k, (K, s) in enumerate(circles):
        rec("Pappus: touches the big circle", nrm(K - alpha_[0]) - (alpha_[1] - s))
        rec("Pappus: touches the small circle", nrm(K - beta_[0]) - (beta_[1] + s))
        if k:
            K0, s0 = circles[k - 1]
            rec("Pappus: touches the previous one", nrm(K - K0) - (s + s0))
        rec("Pappus: height = n d_n", K[1] - k * 2 * s)
        rec("Pappus: d_n formula", 2 * s - c * (1 - c) / (c + k * k * (1 - c) ** 2))
for k_ in [x for x in worst if x.startswith("Pappus")]:
    print(f"ok  {k_}: worst {worst[k_]:.1e}")
    assert worst[k_] < 1e-9

print("\n== Numbers in the tour, text and exercises ==")
for P, want in (((1, 1), (2, 2)), ((4, 0), (1, 0)), ((0, -0.5), (0, -8)), ((3, 4), (0.48, 0.64))):
    got = inv(np.array(P, float), r=2.0)
    check(f"IV.1 {P}", nrm(got - np.array(want)), 0)
K2, s2 = inv_circle(np.array([3.0, 0.0]), 1.0)
check("IV.2 circle centre", K2[0], 3 / 8)
check("IV.2 circle radius", s2, 1 / 8)
check("IV.2 inverse of old centre", inv(np.array([3.0, 0.0]))[0], 1 / 3)
check("IV.2 (1,1) on image of x = 1", nrm(inv(np.array([1.0, 1.0])) - np.array([0.5, 0])), 0.5)
for K, s in (((2, 0), 3**0.5), ((0, 5), 24**0.5), ((1, 1), 1)):
    check(f"IV.3 {K} orthogonal", np.dot(K, K) - s * s, 1)
check("IV.4", nrm(inv(np.array([1.0, 0])) - inv(np.array([0, 2.0]))), 5**0.5 / 2)
# IV.8
U, V = 4.5 - 1.5 * 5**0.5, 4.5 + 1.5 * 5**0.5
check("IV.8 U V = 9", U * V, 9)
check("IV.8 (U-1)(V-1) = 1", (U - 1) * (V - 1), 1)
(c1, r1), (c2, r2) = inv_circle(np.zeros(2), 3.0, np.array([U, 0.0])), inv_circle(np.array([1.0, 0]), 1.0, np.array([U, 0.0]))
check("IV.8 concentric", nrm(c1 - c2), 0)
check("IV.8 common centre is V*", c1[0], U + 1 / (V - U))
check("IV.8 ratio of radii", r2 / r1, (3 + 5**0.5) / 2)
check("IV.8 r1", round(r1, 3), 0.390)
check("IV.8 r2", round(r2, 3), 1.022)
# IV.10: sqrt(bc) inversion swaps B and C and sends line BC to the circumcircle
A, B, C = np.array([0.3, 2.1]), np.array([-1.7, -0.4]), np.array([2.2, -0.9])
b, c = nrm(C - A), nrm(B - A)
bis = (B - A) / c + (C - A) / b
bis /= nrm(bis)
Phi = lambda X: A + 2 * np.dot(inv(X, A, math.sqrt(b * c)) - A, bis) * bis - (inv(X, A, math.sqrt(b * c)) - A)
check("IV.10 B -> C", nrm(Phi(B) - C), 0)
from_line = [Phi(B + t * (C - B)) for t in (-1.3, 0.2, 0.7, 2.5)]
M = np.array([[2 * (B - A)[0], 2 * (B - A)[1]], [2 * (C - A)[0], 2 * (C - A)[1]]])
Oc = np.linalg.solve(M, [np.dot(B, B) - np.dot(A, A), np.dot(C, C) - np.dot(A, A)])
for X in from_line:
    check("IV.10 line BC -> circumcircle", nrm(X - Oc), nrm(A - Oc))
# IV.13: four externally tangent circles in a cycle; tangency points concyclic
for _ in range(200):
    O1 = np.zeros(2); r1_ = rng.uniform(0.5, 1.5); r2_ = rng.uniform(0.5, 1.5)
    O2 = np.array([r1_ + r2_, 0.0])
    r3_, r4_ = rng.uniform(0.5, 1.5, size=2)
    # O3 tangent to circle 2, O4 tangent to circle 1 and 3: choose O3 at angle, then solve O4
    th = rng.uniform(0.3, 2.5)
    O3 = O2 + (r2_ + r3_) * np.array([math.cos(th), math.sin(th)])
    d13, d34 = r1_ + r4_, r3_ + r4_
    D = nrm(O3 - O1)
    if not (abs(d13 - d34) < D < d13 + d34) or nrm(O3 - O1) < r1_ + r3_:
        continue
    a_ = (D * D + d13 * d13 - d34 * d34) / (2 * D)
    hh = math.sqrt(d13 * d13 - a_ * a_)
    e_ = (O3 - O1) / D
    O4 = O1 + a_ * e_ + hh * np.array([-e_[1], e_[0]])
    if nrm(O4 - O2) < r4_ + r2_:
        continue
    P = O1 + r1_ * (O2 - O1) / nrm(O2 - O1); Q = O2 + r2_ * (O3 - O2) / nrm(O3 - O2)
    R = O3 + r3_ * (O4 - O3) / nrm(O4 - O3); Sx = O4 + r4_ * (O1 - O4) / nrm(O1 - O4)
    M = np.array([[2 * (Q - P)[0], 2 * (Q - P)[1]], [2 * (R - P)[0], 2 * (R - P)[1]]])
    if abs(np.linalg.det(M)) < 1e-6:
        continue
    Oc = np.linalg.solve(M, [np.dot(Q, Q) - np.dot(P, P), np.dot(R, R) - np.dot(P, P)])
    rec("IV.13 P, Q, R, S concyclic", nrm(Sx - Oc) - nrm(P - Oc))
print(f"ok  IV.13: worst {worst['IV.13 P, Q, R, S concyclic']:.1e}")
assert worst["IV.13 P, Q, R, S concyclic"] < 1e-9
# IV.14
for a_, c_ in ((1.0, 4.0), (2.0, 3.0)):
    b_ = 1 / (1 / math.sqrt(a_) + 1 / math.sqrt(c_)) ** 2
    check(f"IV.14 AB + BC = AC for a={a_}, c={c_}", 2 * math.sqrt(a_ * b_) + 2 * math.sqrt(b_ * c_), 2 * math.sqrt(a_ * c_))
print("\nAll checks passed.")

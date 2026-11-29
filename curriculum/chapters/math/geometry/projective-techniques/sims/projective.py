"""Projective techniques: invariance of the cross-ratio under projection and on a circle, harmonic ranges from
bisectors and complete quadrilaterals, La Hire and the harmonic property of polars, Brocard's theorem, Desargues
(both directions), Pascal for random and crossed hexagons, Brianchon, Pappus, the butterfly, and every number in the
text and exercises.

Run: python3 curriculum/chapters/math/geometry/projective-techniques/sims/projective.py
"""

import math

import numpy as np

rng = np.random.default_rng(7)
nrm = np.linalg.norm
worst = {}


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {float(got):.10g} (expected {float(want):.10g})")
    assert ok


def rec(name, err):
    worst[name] = max(worst.get(name, 0.0), abs(float(err)))


def report(tol=1e-8):
    for k, v in worst.items():
        print(f"{'ok ' if v < tol else 'BAD'} {k}: worst error {v:.1e}")
        assert v < tol
    worst.clear()


def cr2(u, v):
    return u[0] * v[1] - u[1] * v[0]


def meet(P1, P2, Q1, Q2):
    """Intersection of lines P1P2 and Q1Q2."""
    d, e = P2 - P1, Q2 - Q1
    t = cr2(Q1 - P1, e) / cr2(d, e)
    return P1 + t * d


def coord(X, A, B):
    """Signed coordinate of X along line AB (A = 0, B = 1)."""
    d = B - A
    return np.dot(X - A, d) / np.dot(d, d)


def cross(A, B, C, D):
    """(A, B; C, D) for collinear points (2D) or reals."""
    if np.ndim(A) == 0:
        a, b, c, d = A, B, C, D
    else:
        a, b, c, d = (coord(X, A, B) for X in (A, B, C, D))
    return ((a - c) / (b - c)) / ((a - d) / (b - d))


def collinear(P, Q, R):
    """Normalized area: distance of R from line PQ, scaled."""
    return cr2(Q - P, R - P) / (nrm(Q - P) * max(nrm(R - P), 1.0))


def on_circle(n, r=1.0):
    th = rng.uniform(0, 2 * math.pi, size=n)
    return [r * np.array([math.cos(t), math.sin(t)]) for t in th]


def polar_has(P, X, r=1.0):
    return np.dot(X, P) - r * r


# --- Numbers in the text and exercises ---------------------------------------------------------------------
print("Worked examples and exercises")
check("cross-ratio (0, 1; 3, 4) = 9/8", cross(0.0, 1.0, 3.0, 4.0), 9 / 8)
check("PT.1 (1, 0; 3, 4) = 8/9", cross(1.0, 0.0, 3.0, 4.0), 8 / 9)
check("PT.1 (3, 4; 0, 1) = 9/8", cross(3.0, 4.0, 0.0, 1.0), 9 / 8)
check("PT.2 harmonic conjugate of 3 w.r.t. 0, 1 is 3/5", cross(0.0, 1.0, 3.0, 3 / 5), -1)
for c in (0.2, 2.0, -3.0, 7.0):
    check(f"PT.2 conjugate of {c} is c/(2c - 1)", cross(0.0, 1.0, c, c / (2 * c - 1)), -1)
check("bisector example (0, 9; 3, -9)", cross(0.0, 9.0, 3.0, -9.0), -1)
# polar of (2, 1)
P = np.array([2.0, 1.0])
for T in (np.array([0.0, 1.0]), np.array([0.8, -0.6])):
    check(f"polar 2x + y = 1 contains contact point {T}", polar_has(P, T), 0)
    check(f"  {T} on unit circle", nrm(T), 1)
    check(f"  tangent at {T} passes through P", np.dot(T, P - T), 0)
X, Y, Z = np.array([0.0, -1.0]), np.array([1.0, 0.0]), np.array([2 / 3, -1 / 3])
check("PT.3 Z on polar", polar_has(P, Z), 0)
check("PT.3 (X, Y; P, Z) = -1", cross(X, Y, P, Z), -1)
# PT.4
check("PT.4 (A, B; C, D) = -1 for 0, 5, 2, -10", cross(0.0, 5.0, 2.0, -10.0), -1)
check("PT.4 MA*MB = MC^2", (0 + 4) * (5 + 4), (2 + 4) ** 2)
for _ in range(200):
    a, b = rng.uniform(0.2, 3, size=2) * rng.choice([-1, 1])
    if a * b <= 0:
        continue
    c = math.sqrt(a * b)
    rec("PT.4 ab = c^2 => harmonic", cross(a, b, c, -c) + 1)
# PT.6
for p in (1.5, 2.0, 5.0):
    rec("PT.6 axis harmonic property", cross(-1.0, 1.0, p, 1 / p) + 1)
    Q = np.array([1 / p, 5.0])
    rec("PT.6 La Hire", np.dot(np.array([p, 0.0]), Q) - 1)
# PT.7
B, C, A, Pp = np.array([0.0, 0]), np.array([4.0, 0]), np.array([0.0, 4]), np.array([1.0, 1])
D, E, F = meet(A, Pp, B, C), meet(B, Pp, C, A), meet(C, Pp, A, B)
Dp = meet(E, F, B, C)
for name, got, want in (("D", D, (4 / 3, 0)), ("E", E, (2, 2)), ("F", F, (0, 4 / 3)), ("D'", Dp, (-4, 0))):
    rec(f"PT.7 {name}", nrm(got - np.array(want)))
rec("PT.7 (B, C; D, D') = -1", cross(B, C, D, Dp) + 1)
# PT.8
A, B, C, D = np.array([1.0, 0]), np.array([0.0, 1]), np.array([-1.0, 0]), np.array([0.6, -0.8])
P, Q, R = meet(A, C, B, D), meet(A, B, C, D), meet(A, D, B, C)
for name, got, want in (("P", P, (1 / 3, 0)), ("Q", Q, (3, -2)), ("R", R, (3, 4))):
    rec(f"PT.8 {name}", nrm(got - np.array(want)))
for (U, V, W) in ((P, Q, R), (Q, R, P), (R, P, Q)):
    rec("PT.8 polar of each vertex is the opposite side", polar_has(U, V))
    rec("PT.8 polar of each vertex is the opposite side", polar_has(U, W))
    rec("PT.8 O is the orthocentre", np.dot(U, W - V))
# PT.9: tangents at B and D meet at (3, 1) on QR
TB = meet(B, B + np.array([1.0, 0]), D, D + np.array([0.8, 0.6]))
rec("PT.9 tangents at B, D meet at (3, 1)", nrm(TB - np.array([3.0, 1.0])))
rec("PT.9 ... on QR", collinear(Q, R, TB))
report()

# --- Theorem 1: invariance under projection, and PT.5 ------------------------------------------------------
print("\nTheorem 1 and PT.5: cross-ratio under projection")
for _ in range(2000):
    L0, Ld, M0, Md, V = (rng.normal(size=2) * 2 for _ in range(5))
    ts = rng.normal(size=4) * 2
    pts = [L0 + t * Ld for t in ts]
    imgs = [meet(V, X, M0, M0 + Md) for X in pts]
    if min(nrm(X - V) for X in pts) < 0.1 or max(nrm(X) for X in imgs) > 1e3:
        continue
    c1, c2 = cross(*pts), cross(*imgs)
    rec("projection preserves the cross-ratio", (c1 - c2) / max(1, abs(c1)))
    # PT.5: the map t -> s is fractional linear; recover it from three points and test the fourth
    ss = [coord(Y, M0, M0 + Md) for Y in imgs]
    al, be, ga, de = rng.normal(size=4)
    f = lambda t: (al * t + be) / (ga * t + de)  # noqa: E731
    if min(abs(ga * t + de) for t in ts) > 0.05:
        c3 = cross(*[f(t) for t in ts])
        rec("PT.5 fractional linear maps preserve the cross-ratio", (c3 - cross(*ts)) / max(1, abs(c3)))
report(1e-7)

# --- Theorem 2: points on a circle ------------------------------------------------------------------------
print("\nTheorem 2: cross-ratio of four concyclic points")


def pencil(V, A, B, C, D):
    """Cross-ratio of the pencil V(A, B; C, D), read on a fixed transversal."""
    L0, L1 = V + np.array([3.1, -1.7]), V + np.array([-0.9, 2.6])
    return cross(*[meet(V, X, L0, L1) for X in (A, B, C, D)])


for _ in range(500):
    A, B, C, D, V1, V2 = on_circle(6)
    k1, k2 = pencil(V1, A, B, C, D), pencil(V2, A, B, C, D)
    rec("same cross-ratio from any point of the circle", (k1 - k2) / max(1, abs(k1)))
    # PT.12: absolute value = chord ratio
    rec("PT.12 |cross-ratio| = CA*DB / (CB*DA)",
        (abs(k1) - nrm(C - A) * nrm(D - B) / (nrm(C - B) * nrm(D - A))) / max(1, abs(k1)))
report(1e-7)

# --- Theorem 3 --------------------------------------------------------------------------------------------
print("\nTheorem 3: harmonic ranges")
for _ in range(500):
    P, A, B = (rng.normal(size=2) * 2 for _ in range(3))
    ua, ub = (A - P) / nrm(A - P), (B - P) / nrm(B - P)
    if abs(cr2(ua, ub)) < 0.1:
        continue
    C, D = meet(P, P + ua + ub, A, B), meet(P, P + ua - ub, A, B)
    rec("bisector feet are harmonic", cross(A, B, C, D) + 1)
    # (b) complete quadrilateral
    A, B, C = (rng.normal(size=2) * 2 for _ in range(3))
    w = rng.dirichlet([1, 1, 1])
    G = w[0] * A + w[1] * B + w[2] * C
    D, E, F = meet(A, G, B, C), meet(B, G, C, A), meet(C, G, A, B)
    if abs(cr2(F - E, C - B)) < 1e-2 * nrm(F - E) * nrm(C - B):
        continue
    rec("(b) cevian foot and EF meet BC harmonically", cross(B, C, D, meet(E, F, B, C)) + 1)
# converse of (a) by angles (faded example)
for _ in range(500):
    a, b, c = rng.uniform(0, math.pi, size=3)
    dirs = [np.array([math.cos(x), math.sin(x)]) for x in (a, b, c, c + math.pi / 2)]
    k = (math.sin(a - c) / math.sin(b - c)) / (math.sin(a - c - math.pi / 2) / math.sin(b - c - math.pi / 2))
    rec("faded example: pencil cross-ratio = tan(a-c)/tan(b-c)", k - math.tan(a - c) / math.tan(b - c))
    cb = (a + b) / 2
    kb = math.tan(a - cb) / math.tan(b - cb)
    rec("faded example: bisector direction gives -1", kb + 1)
report(1e-7)

# --- Theorems 4-6: polars ---------------------------------------------------------------------------------
print("\nTheorems 4-6: La Hire, the harmonic property, Brocard")
for _ in range(1000):
    r = rng.uniform(0.5, 2)
    P = rng.normal(size=2) * 2
    if abs(nrm(P) - r) < 0.05:
        continue
    # La Hire: Q on polar of P
    n = np.array([-P[1], P[0]])
    Q = P * r * r / np.dot(P, P) + rng.normal() * n
    rec("La Hire", polar_has(Q, P, r))
    # harmonic property
    th = rng.uniform(0, math.pi)
    v = np.array([math.cos(th), math.sin(th)])
    bq, cq = np.dot(P, v), np.dot(P, P) - r * r
    disc = bq * bq - cq
    if disc < 1e-3 or abs(bq) < 1e-3:
        continue
    tX, tY = -bq + math.sqrt(disc), -bq - math.sqrt(disc)
    tZ = (r * r - np.dot(P, P)) / bq
    rec("harmonic property of the polar", cross(tX, tY, 0.0, tZ) + 1)
    rec("Z is on the polar", polar_has(P, P + tZ * v, r))
    # tangent points of an outside point lie on the polar
    if nrm(P) > r:
        d = nrm(P)
        phi = math.acos(r / d)
        base = math.atan2(P[1], P[0])
        for s in (1, -1):
            T = r * np.array([math.cos(base + s * phi), math.sin(base + s * phi)])
            rec("contact points are on the polar", polar_has(P, T, r))
            rec("contact points: OT perpendicular to PT", np.dot(T, P - T))
for _ in range(1000):
    A, B, C, D = sorted(on_circle(4), key=lambda X: math.atan2(X[1], X[0]))
    if rng.random() < 0.5:
        B, C = C, B  # also crossed quadrilaterals
    try:
        P, Q, R = meet(A, C, B, D), meet(A, B, C, D), meet(A, D, B, C)
    except ZeroDivisionError:
        continue
    if max(nrm(P), nrm(Q), nrm(R)) > 50:
        continue
    for (U, V, W) in ((P, Q, R), (Q, R, P), (R, P, Q)):
        sc = max(1, nrm(U)) * max(1, nrm(V))
        rec("Brocard: polar of each vertex is the opposite side", polar_has(U, V) / sc)
        rec("Brocard: O is the orthocentre", np.dot(U, W - V) / (sc * max(1, nrm(W))))
    # PT.9 and PT.14: tangents at A, C meet on QR (= polar of P)
    TAC = meet(A, A + np.array([-A[1], A[0]]), C, C + np.array([-C[1], C[0]]))
    if nrm(TAC) < 50:
        rec("PT.9 tangents at A and C meet on QR", collinear(Q, R, TAC) / max(1, nrm(TAC)))
report(1e-7)

# --- Desargues, Pascal, Brianchon, Pappus, butterfly -------------------------------------------------------
print("\nTheorems 7-8 and friends")
for _ in range(1000):
    O, A, B, C = (rng.normal(size=2) * 2 for _ in range(4))
    A2, B2, C2 = (O + rng.uniform(-2, 3) * (X - O) for X in (A, B, C))
    X, Y, Z = meet(B, C, B2, C2), meet(C, A, C2, A2), meet(A, B, A2, B2)
    if max(nrm(X), nrm(Y), nrm(Z)) > 100:
        continue
    rec("Desargues", collinear(X, Y, Z) / max(1, nrm(X), nrm(Y), nrm(Z)))
    # converse: build A', B', C' from a line, check AA', BB', CC' concur
    L0, Ld = rng.normal(size=2), rng.normal(size=2)
    X, Y, Z = (L0 + t * Ld for t in rng.normal(size=3) * 2)
    A2 = rng.normal(size=2) * 2
    B2 = A2 + rng.uniform(0.3, 2) * (Z - A2)  # B' on line A'Z
    C2 = meet(A2, Y, B2, X)  # C' on A'Y and B'X
    # A, B, C must satisfy: Z on AB, Y on CA, X on BC
    A = rng.normal(size=2) * 2
    B = A + rng.uniform(0.3, 2) * (Z - A)
    C = meet(A, Y, B, X)
    if max(nrm(C), nrm(C2)) > 50:
        continue
    O1, O2 = meet(A, A2, B, B2), meet(A, A2, C, C2)
    if max(nrm(O1), nrm(O2)) > 100:
        continue
    rec("Desargues converse", nrm(O1 - O2) / max(1, nrm(O1)))

for _ in range(2000):
    H = on_circle(6)  # random order: crossed hexagons too
    A, B, C, D, E, F = H
    X, Y, Z = meet(A, B, D, E), meet(B, C, E, F), meet(C, D, F, A)
    if max(nrm(X), nrm(Y), nrm(Z)) > 100:
        continue
    rec("Pascal (random, possibly crossed hexagons)", collinear(X, Y, Z) / max(1, nrm(X), nrm(Y), nrm(Z)))
    # Brianchon: tangents at the six points form a circumscribed hexagon; its main diagonals concur
    tang = [(T, T + np.array([-T[1], T[0]])) for T in H]
    V = [meet(*tang[i], *tang[(i + 1) % 6]) for i in range(6)]
    if max(nrm(v) for v in V) > 30:
        continue
    K1, K2 = meet(V[0], V[3], V[1], V[4]), meet(V[0], V[3], V[2], V[5])
    rec("Brianchon", nrm(K1 - K2) / max(1, nrm(K1)))

for _ in range(1000):
    l0, ld, m0, md = (rng.normal(size=2) for _ in range(4))
    A, C, E = (l0 + t * ld for t in rng.normal(size=3) * 2)
    B, D, F = (m0 + t * md for t in rng.normal(size=3) * 2)
    X, Y, Z = meet(A, B, D, E), meet(B, C, E, F), meet(C, D, F, A)
    if max(nrm(X), nrm(Y), nrm(Z)) > 100:
        continue
    rec("Pappus (PT.11)", collinear(X, Y, Z) / max(1, nrm(X), nrm(Y), nrm(Z)))

for _ in range(1000):
    # butterfly: chord PQ of the unit circle at height h, midpoint M = (0, h)
    h = rng.uniform(-0.8, 0.8)
    w = math.sqrt(1 - h * h)
    P, Q, M = np.array([-w, h]), np.array([w, h]), np.array([0.0, h])

    def through_M(th):
        v = np.array([math.cos(th), math.sin(th)])
        b, c = np.dot(M, v), np.dot(M, M) - 1
        s = math.sqrt(b * b - c)
        return M + (-b + s) * v, M + (-b - s) * v  # first point above-ish, second the other end

    A, B = through_M(rng.uniform(0.2, math.pi - 0.2))
    C, D = through_M(rng.uniform(0.2, math.pi - 0.2))
    X, Y = meet(A, D, P, Q), meet(B, C, P, Q)
    if max(nrm(X), nrm(Y)) > 100:
        continue
    rec("butterfly (PT.13): M is the midpoint of XY", nrm((X + Y) / 2 - M) / max(1, nrm(X)))
    # the two cross-ratios of the proof
    rec("butterfly: (P, Q; X, M) = (P, Q; M, Y)", cross(P, Q, X, M) - cross(P, Q, M, Y))
report(1e-7)

# PT.14: the straightedge construction gives tangents
for _ in range(500):
    P = rng.normal(size=2) * 3
    if nrm(P) < 1.2:
        continue
    pts = []
    for _ in range(2):
        u = -P / nrm(P)
        th = rng.uniform(-0.6, 0.6) * math.asin(1 / nrm(P))
        v = np.array([u[0] * math.cos(th) - u[1] * math.sin(th), u[0] * math.sin(th) + u[1] * math.cos(th)])
        b, c = np.dot(P, v), np.dot(P, P) - 1
        s = math.sqrt(b * b - c)
        pts += [P + (-b - s) * v, P + (-b + s) * v]
    A, B, D, C = pts
    S, R = meet(A, C, B, D), meet(A, D, B, C)
    d = R - S
    # intersect line SR with the unit circle
    a2, b2, c2 = np.dot(d, d), 2 * np.dot(S, d), np.dot(S, S) - 1
    disc = b2 * b2 - 4 * a2 * c2
    for sg in (1, -1):
        T = S + (-b2 + sg * math.sqrt(disc)) / (2 * a2) * d
        rec("PT.14 constructed points give tangents", np.dot(T, P - T) / max(1, nrm(P)))
report(1e-7)
print("\nAll checks passed.")

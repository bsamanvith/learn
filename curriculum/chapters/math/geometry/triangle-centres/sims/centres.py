"""Triangle centres: every number in the tour, text and exercises recomputed exactly for the 13-14-15 triangle,
then the theorems checked on thousands of random triangles (Euler line, nine-point circle, reflections of H,
the incentre-excentre lemma, Euler's formula, Feuerbach's theorem and the exercises' identities).

Run: python3 curriculum/chapters/math/geometry/triangle-centres/sims/centres.py
"""

import math
from fractions import Fraction as F

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {float(got):.10g} (expected {float(want):.10g})")
    assert ok


# ---- exact geometry with fractions ----
def sub(p, q):
    return (p[0] - q[0], p[1] - q[1])


def d2(p, q):
    v = sub(p, q)
    return v[0] ** 2 + v[1] ** 2


def wsum(pts, ws):
    t = sum(ws)
    return (sum(w * p[0] for p, w in zip(pts, ws)) / t, sum(w * p[1] for p, w in zip(pts, ws)) / t)


def circumcentre(A, B, C):
    ax, ay = A
    bx, by = B
    cx, cy = C
    d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by))
    ux = ((ax**2 + ay**2) * (by - cy) + (bx**2 + by**2) * (cy - ay) + (cx**2 + cy**2) * (ay - by)) / d
    uy = ((ax**2 + ay**2) * (cx - bx) + (bx**2 + by**2) * (ax - cx) + (cx**2 + cy**2) * (bx - ax)) / d
    return (ux, uy)


print("== The 13-14-15 triangle, exactly ==")
A, B, C = (F(5), F(12)), (F(0), F(0)), (F(14), F(0))
a, b, c = 14, 15, 13
check("BC", math.sqrt(d2(B, C)), a)
check("CA", math.sqrt(d2(C, A)), b)
check("AB", math.sqrt(d2(A, B)), c)
s = F(a + b + c, 2)
K = abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2
check("s", s, 21)
check("K", K, 84)
r, R = K / s, F(a * b * c) / (4 * K)
check("r", r, 4)
check("R", R, F(65, 8))
O = circumcentre(A, B, C)
check("O.x", O[0], 7)
check("O.y", O[1], F(33, 8))
H = (A[0] + B[0] + C[0] - 2 * O[0], A[1] + B[1] + C[1] - 2 * O[1])
check("H.x", H[0], 5)
check("H.y", H[1], F(15, 4))
G = wsum([A, B, C], [1, 1, 1])
check("G = (19/3, 4)", G[0] + G[1], F(19, 3) + 4)
I = wsum([A, B, C], [a, b, c])
check("I.x", I[0], 6)
check("I.y", I[1], 4)
N = ((O[0] + H[0]) / 2, (O[1] + H[1]) / 2)
check("N.y", N[1], F(63, 16))
check("OI^2 (puzzle)", d2(O, I), F(65, 64))
check("OI^2 = R^2 - 2Rr", d2(O, I), R * R - 2 * R * r)
check("OH^2", d2(O, H), F(265, 64))
check("OH^2 = 9R^2 - sum a^2", d2(O, H), 9 * R * R - (a * a + b * b + c * c))
check("NI = R/2 - r", math.sqrt(d2(N, I)), R / 2 - r)
ra, rb, rc = K / (s - a), K / (s - b), K / (s - c)
check("r_a", ra, 12)
check("r_b", rb, 14)
check("r_c", rc, F(21, 2))
check("r_a + r_b + r_c = 4R + r (TC.6)", ra + rb + rc, 4 * R + r)
check("1/r = sum 1/r_a (TC.5)", 1 / r, 1 / ra + 1 / rb + 1 / rc)
cosA = F(b * b + c * c - a * a, 2 * b * c)
check("AH = 2R cos A (faded)", math.sqrt(d2(A, H)), 2 * R * cosA)
check("AH = 8.25", math.sqrt(d2(A, H)), 8.25)
IA = wsum([A, B, C], [-a, b, c])
check("I_A.x", IA[0], 8)
check("I_A.y", IA[1], -12)
L = (O[0], O[1] - R)
check("L = (7, -4)", L[1], -4)
for nm, P in (("LB", B), ("LC", C), ("LI", I), ("LI_A", IA)):
    check(f"{nm}^2 = 65 (TC.10)", d2(L, P), 65)
check("OI_A^2 = R^2 + 2R r_a (TC.12)", d2(O, IA), R * R + 2 * R * ra)
check("NI_A = R/2 + r_a", math.sqrt(d2(N, IA)), R / 2 + ra)
check("incircle touches BC at x = s - b (TC.3)", s - b, 6)
check("excircle touches BC at x = s - c (TC.3)", s - c, 8)

print("\n== Small cases ==")
# TC.1: 6-8-10 with C = (0,0), B = (8,0), A = (0,6)
A1, B1, C1 = (F(0), F(6)), (F(8), F(0)), (F(0), F(0))
O1 = circumcentre(A1, B1, C1)
I1 = wsum([A1, B1, C1], [8, 6, 10])  # a = BC = 8, b = CA = 6, c = AB = 10
check("TC.1 O", O1[0] + 10 * O1[1], 4 + 30)
check("TC.1 I", I1[0] + 10 * I1[1], 2 + 20)
check("TC.1 OI^2 = R^2 - 2Rr", d2(O1, I1), 25 - 2 * 5 * 2)
# TC.2: equilateral of side 6
check("TC.2 R", 6 / (2 * math.sin(math.pi / 3)), 2 * math.sqrt(3))
check("TC.2 r_a", (9 * math.sqrt(3)) / 3, 3 * math.sqrt(3))

print("\n== Random triangles ==")
rng = np.random.default_rng(1)


def P(x):
    return np.array(x, dtype=float)


def line_meet(p1, d1, p2, d2_):
    m = np.array([d1, -d2_]).T
    t = np.linalg.solve(m, p2 - p1)
    return p1 + t[0] * d1


def foot(p, u, v):
    d = v - u
    return u + d * np.dot(p - u, d) / np.dot(d, d)


def cr(u, v):
    return u[0] * v[1] - u[1] * v[0]


def perp(v):
    return np.array([-v[1], v[0]])


worst = {}


def rec(name, err):
    worst[name] = max(worst.get(name, 0.0), abs(err))


n = 0
while n < 5000:
    A, B, C = rng.normal(size=(3, 2)) * 3
    a, b, c = np.linalg.norm(B - C), np.linalg.norm(C - A), np.linalg.norm(A - B)
    K = abs(cr(B - A, C - A)) / 2
    if K < 0.3 or min(a, b, c) < 0.3:
        continue
    n += 1
    s = (a + b + c) / 2
    R, r = a * b * c / (4 * K), K / s
    ra, rb, rc = K / (s - a), K / (s - b), K / (s - c)
    O = line_meet((A + B) / 2, perp(B - A), (B + C) / 2, perp(C - B))
    rec("O on third bisector", np.dot(O - (C + A) / 2, C - A) / b)
    rec("|OA| = |OB| = |OC| = R", max(abs(np.linalg.norm(O - X) - R) for X in (A, B, C)))
    Hl = line_meet(A, perp(C - B), B, perp(A - C))
    rec("altitudes concur", np.dot(Hl - C, B - A) / c)
    H = A + B + C - 2 * O
    rec("H = A + B + C (O = 0)", np.linalg.norm(H - Hl))
    G = (A + B + C) / 3
    rec("OH = 3 OG", np.linalg.norm(H - O - 3 * (G - O)))
    rec("OH^2 = 9R^2 - sum a^2", np.dot(H - O, H - O) - (9 * R * R - (a * a + b * b + c * c)))
    I = (a * A + b * B + c * C) / (a + b + c)
    rec("dist(I, sides) = r", max(abs(abs(cr(V - U, I - U)) / np.linalg.norm(V - U) - r) for U, V in ((A, B), (B, C), (C, A))))
    N = (O + H) / 2
    nine = [(B + C) / 2, (C + A) / 2, (A + B) / 2, foot(A, B, C), foot(B, C, A), foot(C, A, B), (A + H) / 2, (B + H) / 2, (C + H) / 2]
    rec("nine points at R/2 from N", max(abs(np.linalg.norm(X - N) - R / 2) for X in nine))
    refl = [2 * foot(H, U, V) - H for U, V in ((B, C), (C, A), (A, B))] + [U + V - H for U, V in ((B, C), (C, A), (A, B))]
    rec("reflections of H on circumcircle", max(abs(np.linalg.norm(X - O) - R) for X in refl))
    # incentre-excentre lemma: L = second intersection of AI with circumcircle
    u = (I - A) / np.linalg.norm(I - A)
    L = A + u * (-2 * np.dot(A - O, u))
    IA = (-a * A + b * B + c * C) / (-a + b + c)
    rec("LB = LC = LI = LI_A", max(abs(np.linalg.norm(L - X) - np.linalg.norm(L - B)) for X in (C, I, IA)))
    rec("OI^2 = R^2 - 2Rr", np.dot(O - I, O - I) - (R * R - 2 * R * r))
    rec("R >= 2r", min(0.0, R - 2 * r))
    IB = (a * A - b * B + c * C) / (a - b + c)
    IC = (a * A + b * B - c * C) / (a + b - c)
    rec("Feuerbach NI = R/2 - r", np.linalg.norm(N - I) - abs(R / 2 - r))
    for X, rx in ((IA, ra), (IB, rb), (IC, rc)):
        rec("Feuerbach NI_X = R/2 + r_x", np.linalg.norm(N - X) - (R / 2 + rx))
        rec("OI_X^2 = R^2 + 2R r_x (relative)", np.dot(O - X, O - X) / (R * R + 2 * R * rx) - 1)
    rec("r_a + r_b + r_c = 4R + r", ra + rb + rc - 4 * R - r)
    rec("1/r = sum 1/r_x", 1 / r - 1 / ra - 1 / rb - 1 / rc)
    rec("IH^2 = 4R^2 + 4Rr + 3r^2 - s^2", np.dot(I - H, I - H) - (4 * R * R + 4 * R * r + 3 * r * r - s * s))
    rec("sum a^2 = 2s^2 - 2r^2 - 8Rr", a * a + b * b + c * c - (2 * s * s - 2 * r * r - 8 * R * r))
    rec("AH^2 + a^2 = 4R^2", np.dot(A - H, A - H) + a * a - 4 * R * R)
    rec("circumradius of BHC = R", np.linalg.norm(B - C) * np.linalg.norm(B - H) * np.linalg.norm(C - H) / (2 * abs(cr(B - H, C - H))) - R)

for name, err in worst.items():
    scale = 1e-6
    ok = err < scale
    print(f"{'ok ' if ok else 'BAD'} {name}: worst error {err:.2e} over {n} triangles")
    assert ok

# TC.8: Euler line parallel to BC iff tan B tan C = 3, in acute triangles
cnt = 0
for _ in range(2000):
    Bang = rng.uniform(0.2, 1.5)
    Cang = math.atan(3 / math.tan(Bang))
    Aang = math.pi - Bang - Cang
    if max(Aang, Bang, Cang) >= math.pi / 2 or Aang <= 0:
        continue
    Bp, Cp = np.zeros(2), np.array([1.0, 0.0])
    Ap = np.array([math.sin(Cang) / math.sin(Aang) * math.cos(Bang), math.sin(Cang) / math.sin(Aang) * math.sin(Bang)])
    Op = line_meet((Ap + Bp) / 2, perp(Bp - Ap), (Bp + Cp) / 2, perp(Cp - Bp))
    Hp = Ap + Bp + Cp - 2 * Op
    rec("TC.8 O and H at equal height", Op[1] - Hp[1])
    cnt += 1
print(f"{'ok '} TC.8: Euler line parallel to BC in {cnt} acute triangles with tan B tan C = 3, worst {worst['TC.8 O and H at equal height']:.1e}")
assert worst["TC.8 O and H at equal height"] < 1e-9

# TC.14: A = 60 degrees: B, C, O, I, H concyclic, AH = AO, OI = IH
for _ in range(500):
    Bang = rng.uniform(math.pi / 6 + 0.05, math.pi / 2 - 0.05)
    Cang = 2 * math.pi / 3 - Bang
    Bp, Cp = np.zeros(2), np.array([1.0, 0.0])
    k = math.sin(Cang) / math.sin(math.pi / 3)
    Ap = k * np.array([math.cos(Bang), math.sin(Bang)])
    a_, b_, c_ = 1.0, np.linalg.norm(Ap - Cp), np.linalg.norm(Ap - Bp)
    Op = line_meet((Ap + Bp) / 2, perp(Bp - Ap), (Bp + Cp) / 2, perp(Cp - Bp))
    Hp = Ap + Bp + Cp - 2 * Op
    Ip = (a_ * Ap + b_ * Bp + c_ * Cp) / (a_ + b_ + c_)
    Q = line_meet((Bp + Cp) / 2, perp(Cp - Bp), (Bp + Op) / 2, perp(Op - Bp))
    rho = np.linalg.norm(Q - Bp)
    rec("TC.14 O, I, H on circle BC", max(abs(np.linalg.norm(Q - X) - rho) for X in (Cp, Op, Ip, Hp)))
    rec("TC.14 AH = AO", np.linalg.norm(Ap - Hp) - np.linalg.norm(Ap - Op))
    rec("TC.14 OI = IH", np.linalg.norm(Op - Ip) - np.linalg.norm(Hp - Ip))
for k_ in ("TC.14 O, I, H on circle BC", "TC.14 AH = AO", "TC.14 OI = IH"):
    print(f"ok  {k_}: worst {worst[k_]:.1e}")
    assert worst[k_] < 1e-9
print("\nAll checks passed.")

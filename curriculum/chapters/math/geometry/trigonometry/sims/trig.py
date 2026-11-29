"""Trigonometry: every number in the text and exercises, recomputed, and the identities tested at random angles.

Run: python3 curriculum/chapters/math/geometry/trigonometry/sims/trig.py
"""

import math
from fractions import Fraction as F

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {got} (expected {want})")
    assert ok


d = math.radians
rng = np.random.default_rng(2)

# Heights and distances
check("tower", 50 / (1 / math.tan(d(30)) - 1), 68.30, 1e-4)
check("ladder", round(6 * math.sin(d(70)), 2), 5.64)
check("road", round(math.degrees(math.atan(1 / 8)), 2), 7.13)
check("TR.1", round(math.degrees(math.atan(2 / 3.4)), 2), 30.47)

# Exact values
for deg, s, c in [(30, 1 / 2, math.sqrt(3) / 2), (45, math.sqrt(2) / 2, math.sqrt(2) / 2), (60, math.sqrt(3) / 2, 1 / 2)]:
    check(f"sin {deg}", math.sin(d(deg)), s)
    check(f"cos {deg}", math.cos(d(deg)), c)
check("sin 75", math.sin(d(75)), (math.sqrt(6) + math.sqrt(2)) / 4)
check("tan 15", math.tan(d(15)), 2 - math.sqrt(3))
check("sin 15 two ways", (math.sqrt(6) - math.sqrt(2)) / 4, math.sqrt(2 - math.sqrt(3)) / 2)

# Identities at random angles
for _ in range(1000):
    a, b, t = rng.uniform(-10, 10, 3)
    s, c = math.sin, math.cos
    assert abs(s(a + b) - (s(a) * c(b) + c(a) * s(b))) < 1e-12
    assert abs(c(a + b) - (c(a) * c(b) - s(a) * s(b))) < 1e-12
    assert abs(c(a - b) - (c(a) * c(b) + s(a) * s(b))) < 1e-12
    assert abs(s(2 * t) - 2 * s(t) * c(t)) < 1e-12 and abs(c(2 * t) - (1 - 2 * s(t) ** 2)) < 1e-12
    assert abs(c(t) ** 2 - (1 + c(2 * t)) / 2) < 1e-12
    assert abs(c(3 * t) - (4 * c(t) ** 3 - 3 * c(t))) < 1e-10
    assert abs(s(math.pi - t) - s(t)) < 1e-12 and abs(s(math.pi / 2 - t) - c(t)) < 1e-12
    assert abs(c(a) + c(b) - 2 * c((a + b) / 2) * c((a - b) / 2)) < 1e-12
    if abs(c(a + b)) > 1e-3 and abs(1 - math.tan(a) * math.tan(b)) > 1e-6:
        assert abs(math.tan(a + b) - (math.tan(a) + math.tan(b)) / (1 - math.tan(a) * math.tan(b))) < 1e-6 * max(1, abs(math.tan(a + b)))
    A, Bc = rng.uniform(-5, 5, 2)
    r, phi = math.hypot(A, Bc), math.atan2(Bc, A)
    assert abs(A * c(t) + Bc * s(t) - r * c(t - phi)) < 1e-12
print("ok  addition, double-angle, half-angle, triple-angle, tangent, product-to-sum, harmonic addition (1000 random angles)")
check("TR.10 phase", round(math.degrees(math.atan2(4, 3)), 2), 53.13)

# Solving triangles
A, B = d(40), d(60)
check("ASA b", round(10 * math.sin(B) / math.sin(A), 2), 13.47)
check("ASA c", round(10 * math.sin(math.pi - A - B) / math.sin(A), 2), 15.32)
a = math.sqrt(49 + 81 - 126 * math.cos(d(50)))
check("SAS a", round(a, 2), 7.00)
check("SAS B", round(math.degrees(math.acos((a * a + 81 - 49) / (2 * a * 9))), 1), 50.0)
for (x, y, z), want in [((7, 8, 9), 48.19), ((8, 9, 7), 58.41), ((9, 7, 8), 73.40)]:
    check(f"SSS angle opposite {x}", round(math.degrees(math.acos((y * y + z * z - x * x) / (2 * y * z))), 2), want)
sB = 5 * math.sin(d(40)) / 4
check("SSA sin B", round(sB, 4), 0.8035)
check("TR.6 short diagonal", math.sqrt(36 + 100 - 120 * math.cos(d(60))), math.sqrt(76))
check("TR.6 long diagonal", math.sqrt(36 + 100 - 120 * math.cos(d(120))), 14)
check("TR.7", round(math.sqrt(25 + 64 - 80 * math.cos(d(120))), 2), 11.36)
K = math.sqrt(12 * 5 * 4 * 3)
check("TR.8 R two ways", 7 / (2 * math.sin(math.acos(2 / 3))), 7 * 8 * 9 / (4 * K))
check("area 5, 8, 30 deg", 0.5 * 5 * 8 * math.sin(d(30)), 10)

# Area and 2R against coordinates, for random triangles
for _ in range(300):
    P = rng.uniform(-5, 5, (3, 2))
    a, b, c = (np.linalg.norm(P[(i + 1) % 3] - P[(i + 2) % 3]) for i in range(3))
    Aang = math.acos(np.clip((b * b + c * c - a * a) / (2 * b * c), -1, 1))
    u, v = P[1] - P[0], P[2] - P[0]
    area = abs(u[0] * v[1] - u[1] * v[0]) / 2
    if area < 1e-3:
        continue
    assert abs(0.5 * b * c * math.sin(Aang) - area) < 1e-9
    # circumcentre from perpendicular bisectors
    M = np.array([P[1] - P[0], P[2] - P[0]]) * 2
    rhs = np.array([P[1] @ P[1] - P[0] @ P[0], P[2] @ P[2] - P[0] @ P[0]])
    O = np.linalg.solve(M, rhs)
    assert abs(a / math.sin(Aang) - 2 * np.linalg.norm(O - P[0])) < 1e-6
print("ok  area = bc sin A / 2 and a / sin A = 2R (random triangles)")


# SSA: count triangles directly and compare with the case rule
def count_direct(a, b, A):
    C = np.array([b * math.cos(A), b * math.sin(A)])
    h = C[1]
    if a < h - 1e-12:
        return 0
    r = math.sqrt(max(0.0, a * a - h * h))
    if r < 1e-6:
        return int(C[0] > 1e-9)
    xs = {round(x, 9) for x in (C[0] - r, C[0] + r) if x > 1e-9}
    return len(xs)


def count_rule(a, b, A):
    h = b * math.sin(A)
    if A >= math.pi / 2:
        return 1 if a > b else 0
    if a < h:
        return 0
    if math.isclose(a, h):
        return 1
    return 2 if a < b else 1


for _ in range(3000):
    a, b = rng.uniform(0.2, 10, 2)
    A = rng.uniform(0.05, 3.0)
    assert count_direct(a, b, A) == count_rule(a, b, A), (a, b, A)
print("ok  SSA case rule matches a direct count (3000 random cases)")
for a, want in [(4, 0), (5, 1), (7, 2), (10, 1), (12, 1)]:
    check(f"TR.9 a = {a}", count_direct(a, 10, d(30)), want)

# Inverse functions and atan2
check("arcsin 1/2", math.asin(0.5), math.pi / 6)
check("arccos -1/2", math.acos(-0.5), 2 * math.pi / 3)
check("atan2(-1, -1)", math.atan2(-1, -1), -3 * math.pi / 4)
check("arcsin(sin 5pi/6)", math.asin(math.sin(5 * math.pi / 6)), math.pi / 6)
for _ in range(1000):
    x, y = rng.uniform(-3, 3, 2)
    th = math.atan2(y, x)
    assert np.allclose([x, y], math.hypot(x, y) * np.array([math.cos(th), math.sin(th)]))
    if x > 0:
        assert abs(th - math.atan(y / x)) < 1e-12
print("ok  atan2 recovers the angle in every quadrant")

# TR.11, TR.13: exact with fractions
tadd = lambda p, q: (p + q) / (1 - p * q)
check("TR.11", tadd(F(1, 2), F(1, 3)), 1)
t2 = tadd(F(1, 5), F(1, 5)); t4 = tadd(t2, t2)
check("tan 4 arctan 1/5", t4, F(120, 119))
check("Machin", tadd(t4, F(-1, 239)), 1)
check("Machin numerically", 4 * math.atan(1 / 5) - math.atan(1 / 239), math.pi / 4)
check("TR.14 angle", round(math.degrees(math.acos(4 / 9)), 2), 63.61)

# TR.15: shifting position is a fixed rotation of the encoding
om = 1 / 10000 ** (np.arange(8) / 8)
enc = lambda p: np.concatenate([[math.sin(p * w), math.cos(p * w)] for w in om])
D = 7.0
Rot = np.zeros((16, 16))
for i, w in enumerate(om):
    c, s = math.cos(D * w), math.sin(D * w)
    Rot[2 * i:2 * i + 2, 2 * i:2 * i + 2] = [[c, s], [-s, c]]
for p in (0.0, 3.0, 41.5, 1000.0):
    assert np.allclose(enc(p + D), Rot @ enc(p))
print("ok  enc(p + D) = R_D enc(p) for every p")
print("all checks passed")

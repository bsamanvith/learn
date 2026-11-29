"""Circles: every number in the text and exercises, recomputed, and the theorems tested on random examples.

Run: python3 curriculum/chapters/math/geometry/circles/sims/circles.py
"""

import math
from fractions import Fraction as F

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {got} (expected {want})")
    assert ok


def angle(P, Q, R):
    u, v = P - Q, R - Q
    return math.acos(np.clip(u @ v / (np.linalg.norm(u) * np.linalg.norm(v)), -1, 1))


rng = np.random.default_rng(1)
on = lambda t, r=1.0: np.array([r * math.cos(t), r * math.sin(t)])

check("rope gap (m)", 1 / (2 * math.pi), 0.159, 1e-2)
check("arc", 5 * 1.2, 6)
check("sector", 0.5 * 25 * 1.2, 15)
check("chord", round(10 * math.sin(0.6), 2), 5.65)
check("45 degree arc, r = 8", 8 * math.pi / 4, 2 * math.pi)
check("pizza slice", round(0.5 * 18**2 * 2 * math.pi / 8, 1), 127.2)
check("segment, theta = pi/2", round(0.5 * (math.pi / 2 - 1), 3), 0.285)
check("1 rad in degrees", round(math.degrees(1), 2), 57.30)

# Inscribed angle theorem on random points, including reflex central angles
for _ in range(2000):
    tA, tB, tP = rng.uniform(0, 2 * math.pi, 3)
    A, B, P = on(tA), on(tB), on(tP)
    d = (tB - tA) % (2 * math.pi)
    central = 2 * math.pi - d if (tP - tA) % (2 * math.pi) < d else d  # arc AB not containing P
    assert abs(angle(A, P, B) - central / 2) < 1e-7
print("ok  inscribed angle = half the central angle (2000 random cases)")
# Cyclic quadrilaterals: opposite angles sum to pi
for _ in range(500):
    t = np.sort(rng.uniform(0, 2 * math.pi, 4))
    Q = [on(x) for x in t]
    assert abs(angle(Q[3], Q[0], Q[1]) + angle(Q[1], Q[2], Q[3]) - math.pi) < 1e-7
print("ok  cyclic quadrilateral opposite angles")

# Power of a point
for _ in range(2000):
    r = rng.uniform(0.5, 3)
    P = rng.uniform(-5, 5, 2)
    u = on(rng.uniform(0, math.pi))
    b, c = P @ u, P @ P - r * r
    disc = b * b - c
    if disc <= 0:
        continue
    t1, t2 = -b - math.sqrt(disc), -b + math.sqrt(disc)
    assert abs(abs(t1 * t2) - abs(P @ P - r * r)) < 1e-9
print("ok  PA * PB = |OP^2 - r^2| (random points and lines)")
check("tangent from 13 to radius 5", math.sqrt(169 - 25), 12)
check("crossing chords", 3 * 8 / 4, 6)
check("secant 4, 9 tangent", math.sqrt(4 * 9), 6)
check("horizon from 1.7 m (km)", round(math.sqrt(2 * 6371e3 * 1.7 + 1.7**2) / 1000, 2), 4.65)
check("horizon from 100 m (km)", round(math.sqrt(2 * 6371e3 * 100 + 100**2) / 1000, 1), 35.7)
check("horizon from 330 m (km)", round(math.sqrt(2 * 6371e3 * 330 + 330**2) / 1000, 1), 64.8)

# Exercises
check("CI.1", math.degrees(2.5), 143.239, 1e-5)
check("CI.2 distance", math.sqrt(100 - 64), 6)
check("CI.2 angle", round(math.degrees(2 * math.asin(0.8)), 2), 106.26)
check("CI.3 angle", abs((90 + 40 * 0.5) - 240), 130)
check("CI.3 arc", 12 * 5 * math.pi / 6, 10 * math.pi)
check("CI.4 stagger", round(2 * math.pi * 1.22, 2), 7.67)
for r in (1, 2.5, 7):
    R = math.sqrt(r * r + 25)
    check(f"CI.5 washer, r = {r}", math.pi * (R * R - r * r), 25 * math.pi)
check("CI.7 angle", round(math.degrees(2 * math.asin(0.6)), 2), 73.74)
check("CI.7 chord", 2 * 6 * 8 / 10, 9.6)
check("CI.8", 60 / 6 - 6, 4)
s = 21
check("CI.10 inradius", math.sqrt(s * (s - 13) * (s - 14) * (s - 15)) / s, 4)
# Ptolemy on random cyclic quadrilaterals
for _ in range(300):
    t = np.sort(rng.uniform(0, 2 * math.pi, 4))
    A, B, C, D = (on(x, 2.0) for x in t)
    n = np.linalg.norm
    assert abs(n(A - C) * n(B - D) - (n(A - B) * n(C - D) + n(A - D) * n(B - C))) < 1e-9
print("ok  Ptolemy's theorem")

# Archimedes
for n, lo, hi in [(6, 3.000000, 3.464102), (12, 3.105829, 3.215390), (24, 3.132629, 3.159660), (48, 3.139350, 3.146086), (96, 3.141032, 3.142715)]:
    check(f"p_{n}", round(n * math.sin(math.pi / n), 6), lo)
    check(f"P_{n}", round(n * math.tan(math.pi / n), 6), hi)
    assert n * (math.tan(math.pi / n) - math.sin(math.pi / n)) <= math.pi**3 / (math.sqrt(3) * n * n)
p, P, n = 3.0, 2 * math.sqrt(3), 6
for _ in range(4):
    P = 2 * p * P / (p + P); p = math.sqrt(p * P); n *= 2
check("recursion reaches p_96", p, 96 * math.sin(math.pi / 96))
check("recursion reaches P_96", P, 96 * math.tan(math.pi / 96))
assert F(223, 71) < F(p).limit_denominator(10**9) and F(P).limit_denominator(10**9) < F(22, 7)
print("ok  3 10/71 < p_96 < P_96 < 3 1/7")
p, P = 3.0, 2 * math.sqrt(3)
best = 0
for k in range(20):
    P = 2 * p * P / (p + P); p = math.sqrt(p * P)
    best = max(best, -math.log10(abs((p + P) / 2 - math.pi)))
print(f"CI.15: after 20 doublings p = {p!r}, P = {P!r}, about {best:.0f} correct digits")
assert best > 12
print("all checks passed")

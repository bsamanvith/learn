"""Euclidean geometry: every number in the text and exercises, recomputed.

Run: python3 curriculum/chapters/math/geometry/euclidean-geometry/sims/euclid.py
"""

import math
from fractions import Fraction as F

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {got} (expected {want})")
    assert ok


def heron(a, b, c):
    s = (a + b + c) / 2
    return math.sqrt(s * (s - a) * (s - b) * (s - c))


def shoelace(P):
    (x1, y1), (x2, y2), (x3, y3) = P
    return abs(x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2)) / 2


# Similar triangles
check("tree", 14 * 1.8 / 1.2, 21)
check("lamp-post", 1.6 / 2 * 6, 4.8)
check("altitude of 6-8-10", 6 * 8 / 10, 4.8)
check("segments 3.6", 36 / 10, 3.6)
check("altitude^2 = product", 4.8**2, 3.6 * 6.4)

# Angle chasing
check("third angle", 180 - 47 - 68, 65)
check("base angles", (180 - 40) / 2, 70)
B = 180 / 6
check("EG.1", (2 * B, B, 3 * B)[2], 90)
check("EG.2 sides", 360 / (180 - 156), 15)

# Pythagoras
check("ladder", math.sqrt(25 - 1.4**2), 4.8)
check("screen width", round(65 * 16 / math.hypot(16, 9), 2), 56.65)
check("screen height", round(65 * 9 / math.hypot(16, 9), 2), 31.87)
check("20x21 diagonal", math.hypot(20, 21), 29)
check("box diagonal", math.sqrt(9 + 16 + 144), 13)
for m in range(2, 12):
    for n in range(1, m):
        a, b, c = m * m - n * n, 2 * m * n, m * m + n * n
        assert a * a + b * b == c * c
print("ok  (m^2 - n^2, 2mn, m^2 + n^2) is always a triple")
tr = [(a, b, c) for c in range(1, 101) for b in range(1, c) for a in range(1, b) if a * a + b * b == c * c]
check("triples with c <= 100", len(tr), 52)
check("primitive ones", sum(math.gcd(a, b) == 1 for a, b, _ in tr), 16)
for a, b, c, kind in [(6, 8, 10, 0), (7, 8, 11, 1), (20, 21, 29, 0), (1, math.sqrt(3), 2, 0)]:
    d = a * a + b * b - c * c
    assert (abs(d) < 1e-9) == (kind == 0) and (d < -1e-9) == (kind == 1)
print("ok  EG.10 classification")

# Rearrangement: the leftover area is c^2 in one arrangement and a^2 + b^2 in the other
for a in np.linspace(0.5, 6.5, 13):
    s, b = 7, 7 - a
    left = s * s - 4 * (a * b / 2)
    assert math.isclose(left, a * a + b * b) and math.isclose(left, math.hypot(a, b) ** 2)
print("ok  rearrangement areas")
check("Garfield", 0.5 * (3 + 4) ** 2, 3 * 4 + 0.5 * 25)

# Areas
check("Heron 13-14-15", heron(13, 14, 15), 84)
check("height onto 14", 2 * 84 / 14, 12)
check("split 5 + 9", math.sqrt(13**2 - 12**2) + math.sqrt(15**2 - 12**2), 14)
check("Heron 7-8-9", heron(7, 8, 9), 12 * math.sqrt(5))
check("shortest altitude", 2 * heron(7, 8, 9) / 9, 8 * math.sqrt(5) / 3)
check("hexagon side 1", 6 * math.sqrt(3) / 4, 2.598, 1e-3)
rng = np.random.default_rng(0)
worst = 0
for _ in range(1000):
    P = rng.uniform(-5, 5, (3, 2))
    a, b, c = (np.linalg.norm(P[i] - P[(i + 1) % 3]) for i in range(3))
    worst = max(worst, abs(heron(a, b, c) - shoelace(P)) / max(shoelace(P), 1e-9))
check("Heron = shoelace (max rel err < 1e-6)", worst < 1e-6, True)

# Polygons
for n, want in [(5, 108), (6, 120), (10, 144)]:
    check(f"regular {n}-gon angle", (n - 2) * 180 / n, want)
tilings = [n for n in range(3, 50) if (360 / ((n - 2) * 180 / n)).is_integer()]
check("regular tilings", tilings == [3, 4, 6], True)

# SSA: b = 5, a = 4, A = 40 degrees
A = math.radians(40)
B1 = math.asin(5 * math.sin(A) / 4)
cs = sorted(4 * math.sin(math.pi - A - Bb) / math.sin(A) for Bb in (B1, math.pi - B1))
check("SSA short c", round(cs[0], 2), 1.45)
check("SSA long c", round(cs[1], 2), 6.21)

# Trisection: cos 20 degrees solves 8x^3 - 6x - 1 = 0, which has no rational root
x = math.cos(math.radians(20))
check("8x^3 - 6x - 1 at cos 20", 8 * x**3 - 6 * x - 1, 0, 1e-12)
cands = {F(p, q) * s for p in (1,) for q in (1, 2, 4, 8) for s in (1, -1)}
check("rational roots", sum(8 * r**3 - 6 * r - 1 == 0 for r in cands), 0)
print("all checks passed")

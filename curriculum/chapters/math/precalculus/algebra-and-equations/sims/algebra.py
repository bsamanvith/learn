"""Algebra, equations and inequalities: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/precalculus/algebra-and-equations/sims/algebra.py
"""

import itertools
import math

import numpy as np

# Identities, checked numerically at random points.
rng = np.random.default_rng(0)
a, b = rng.normal(size=2)
print("(a + b)^2 - (a^2 + 2ab + b^2) =", (a + b) ** 2 - (a * a + 2 * a * b + b * b))
print("(a - b)(a + b) - (a^2 - b^2) =", (a - b) * (a + b) - (a * a - b * b))
print("a^3 - b^3 - (a - b)(a^2 + ab + b^2) =", a**3 - b**3 - (a - b) * (a * a + a * b + b * b))
print("49 * 51 =", 49 * 51, "= 50^2 - 1 =", 50**2 - 1, "; 103^2 =", 103**2)

# Hook: w (w + 7) = 60.
roots = np.roots([1, 7, -60])
print("w^2 + 7w - 60 = 0 roots:", sorted(roots), "; completing the square: (w + 3.5)^2 =", 60 + 3.5**2)

# Linear system: 2x + y = 4, x + k y = c.
for k, c in [(1.5, 1), (0.6, 1), (0.51, 1), (0.5, 1), (0.5, 2)]:
    det = 2 * k - 1
    if abs(det) < 1e-12:
        print(f"k = {k}, c = {c}: det = 0,", "same line" if c == 2 else "parallel, no solution")
        continue
    x, y = (4 * k - c) / det, (2 * c - 4) / det
    x2, y2 = (4 * k - (c + 0.1)) / det, (2 * (c + 0.1) - 4) / det
    print(f"k = {k}, c = {c}: det = {det:.3f}, (x, y) = ({x:.4f}, {y:.4f}); c + 0.1 moves it by {math.hypot(x2 - x, y2 - y):.4f}")

# Three equations in three unknowns.
A = np.array([[1, 1, 1], [2, -1, 1], [1, 2, -1]], float)
rhs = np.array([6, 3, 2], float)
print("3x3 system solution:", np.linalg.solve(A, rhs))

# Quadratics: formula, discriminant, Vieta.
for (qa, qb, qc) in [(1, -5, 6), (2, 3, -2), (1, 2, 5), (1, -6, 9), (1, -1, -1)]:
    d = qb * qb - 4 * qa * qc
    r = np.roots([qa, qb, qc])
    print(f"{qa}x^2 + {qb}x + {qc}: disc {d}, roots {np.round(r, 6)}, sum {np.round(r.sum(), 6)} = -b/a = {-qb / qa}, product {np.round(np.prod(r), 6)} = c/a = {qc / qa}")

# Cancellation: x^2 - 1e8 x + 1 = 0.
qb = -1e8
naive = (-qb - math.sqrt(qb * qb - 4)) / 2
stable_big = (-qb + math.sqrt(qb * qb - 4)) / 2
stable_small = 1 / stable_big
print(f"small root of x^2 - 1e8 x + 1: naive {naive:.6e}, stable c/(a x_big) = {stable_small:.6e}")

# Inequalities.
xs = np.linspace(-5, 5, 100001)
sol = xs[xs**2 - xs - 6 < 0]
print("x^2 - x - 6 < 0 on", round(sol.min(), 3), "to", round(sol.max(), 3))
with np.errstate(divide="ignore", invalid="ignore"):
    sol = xs[(xs - 1) / (xs + 2) >= 0]
print("(x - 1)/(x + 2) >= 0: x <", round(sol[sol < 0].max(), 3), "or x >=", round(sol[sol > 0].min(), 3))
sol = xs[np.abs(2 * xs - 1) <= 5]
print("|2x - 1| <= 5 on", round(sol.min(), 3), "to", round(sol.max(), 3))

# Means.
a, b = 7, 3
am, gm, hm, qm = (a + b) / 2, math.sqrt(a * b), 2 * a * b / (a + b), math.sqrt((a * a + b * b) / 2)
print(f"a = 7, b = 3: HM {hm:.4f} <= GM {gm:.4f} <= AM {am:.4f} <= QM {qm:.4f}")
# Fixed perimeter 20: area of a rectangle with sides x and 10 - x.
print("rectangle with perimeter 20: max area", max(x * (10 - x) for x in np.linspace(0, 10, 1001)), "at a square of side 5")
# x + 1/x >= 2.
print("min of x + 1/x on x > 0:", min(x + 1 / x for x in np.linspace(0.01, 10, 100000)))
# AM-GM for n numbers, random check.
worst = min(np.mean(v) - np.prod(v) ** (1 / len(v)) for v in (rng.uniform(0, 10, size=rng.integers(2, 8)) for _ in range(10000)))
print("AM - GM over 10000 random lists, minimum:", round(worst, 6), ">= 0")
# Cauchy-Schwarz by the discriminant.
u, v = np.array([1.0, 2, 3]), np.array([4.0, -1, 2])
print("Cauchy-Schwarz: (u.v)^2 =", (u @ v) ** 2, "<= |u|^2 |v|^2 =", (u @ u) * (v @ v))
# Bernoulli's inequality.
print("Bernoulli: 1.03^10 =", round(1.03**10, 6), ">= 1 + 10(0.03) =", 1.3)

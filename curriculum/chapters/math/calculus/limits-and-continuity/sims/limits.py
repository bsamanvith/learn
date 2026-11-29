"""Limits and continuity: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/calculus/limits-and-continuity/sims/limits.py
"""

import math

import numpy as np

# Hook: sin x / x near 0.
for x in (0.1, 0.01, 0.001):
    print(f"hook: sin({x})/{x} = {math.sin(x) / x:.10f}, 1 - x^2/6 = {1 - x * x / 6:.10f}")


def largest_delta(f, a, L, eps, reach=2.0, n=400_001):
    """inf{|x - a| : x != a, |f(x) - L| >= eps}, scanned on a fine grid on both sides."""
    t = np.linspace(reach / n, reach, n)
    bad = (np.abs(f(a + t) - L) >= eps) | (np.abs(f(a - t) - L) >= eps)
    return t[np.argmax(bad)] if bad.any() else reach


# (a) x^2 at 2: the proof's delta against the best delta.
for eps in (0.5, 0.1, 0.01):
    proof = min(1, eps / 5)
    best = min(math.sqrt(4 + eps) - 2, 2 - math.sqrt(4 - eps))
    print(f"\n(a) x^2 at 2, eps = {eps}: proof delta = min(1, eps/5) = {proof:.5f}, largest delta = {best:.5f} (grid {largest_delta(lambda x: x * x, 2, 4, eps):.5f})")

# (b) 1/x at 3: delta = min(1, 6 eps).
for eps in (0.1, 0.01):
    print(f"(b) 1/x at 3, eps = {eps}: proof delta = {min(1, 6 * eps):.4f}, largest {largest_delta(lambda x: 1 / x, 3, 1 / 3, eps):.4f}")

# (c) sqrt x at 4: |sqrt x - 2| = |x - 4| / (sqrt x + 2) <= |x - 4| / 2, so delta = 2 eps works.
print(f"(c) sqrt x at 4, eps = 0.1: proof delta 0.2, largest {largest_delta(lambda x: np.sqrt(np.abs(x)), 4, 2, 0.1):.4f}")

# (d) Squeeze: x sin(1/x).
g = lambda x: np.where(x == 0, 0.0, x * np.sin(1 / np.where(x == 0, 1, x)))
print(f"(d) x sin(1/x) at 0, eps = 0.1: largest delta {largest_delta(g, 0, 0, 0.1, reach=1):.4f} (delta = eps always works)")

# (e) No limit: sin(1/x) and the step.
for k in (1, 10, 100):
    print(f"(e) sin(1/x) at x = 1/(2 pi k + pi/2) = {1 / (2 * math.pi * k + math.pi / 2):.5f}: 1; at 1/(2 pi k - pi/2): -1")

# Faded example: 3x + 1 at 2, and x^2 + x at 1.
print(f"\nfaded: x^2 + x at 1, eps = 0.03: proof delta = min(1, eps/4) = {min(1, 0.03 / 4):.4f}, largest {largest_delta(lambda x: x * x + x, 1, 2, 0.03):.5f}")

# Bisection on x^3 - x - 2 over [1, 2].
f = lambda x: x**3 - x - 2
lo, hi = 1.0, 2.0
rows = []
for k in range(20):
    m = (lo + hi) / 2
    if f(lo) * f(m) <= 0:
        hi = m
    else:
        lo = m
    if k < 6:
        rows.append(f"[{lo:.5f}, {hi:.5f}]")
print("\nbisection x^3 - x - 2 on [1, 2], first 6 intervals:", " ".join(rows))
r = 1.5213797068045676
print(f"  after 20 steps: [{lo:.8f}, {hi:.8f}], width {hi - lo:.2e} = 2^-20, root {r:.7f}")
# cos x - x on [0, 1].
lo, hi = 0.0, 1.0
for _ in range(30):
    m = (lo + hi) / 2
    lo, hi = (lo, m) if (math.cos(lo) - lo) * (math.cos(m) - m) <= 0 else (m, hi)
print(f"  cos x = x: {lo:.7f}")
# A sign change without a root: 1/(x - 1.3) on [1, 2].
lo, hi = 1.0, 2.0
for _ in range(40):
    m = (lo + hi) / 2
    lo, hi = (lo, m) if (1 / (lo - 1.3)) * (1 / (m - 1.3)) <= 0 else (m, hi)
print(f"  1/(x - 1.3): bisection homes in on {lo:.6f}, where the function blows up (not continuous, IVT does not apply)")

# Steps needed for accuracy 1e-6 from width 1.
print(f"  steps for width < 1e-6: {math.ceil(math.log2(1e6))}")

# Extreme values: x(1 - x) on [0, 1], 1/x on (0, 1].
print(f"\nEVT: max of x(1 - x) on [0, 1] is 0.25 at 0.5; 1/x on (0, 1] is unbounded; x on (0, 1) has sup 1 not attained")

# Exercises.
print(f"\nLC.3: (sqrt(1 + x) - 1)/x at x = 1e-4: {(math.sqrt(1 + 1e-4) - 1) / 1e-4:.6f} -> 1/2")
print(f"LC.4: (1 - cos x)/x^2 at x = 1e-3: {(1 - math.cos(1e-3)) / 1e-6:.6f} -> 1/2")
print(f"LC.10: x^5 + x - 1 root by bisection: ", end="")
lo, hi = 0.0, 1.0
for _ in range(40):
    m = (lo + hi) / 2
    lo, hi = (lo, m) if (lo**5 + lo - 1) * (m**5 + m - 1) <= 0 else (m, hi)
print(f"{lo:.6f}")
# Thomae's function at a few points.
from fractions import Fraction
for q in (Fraction(1, 2), Fraction(3, 7), Fraction(5, 12)):
    print(f"Thomae at {q}: 1/{q.denominator} = {1 / q.denominator:.4f}")

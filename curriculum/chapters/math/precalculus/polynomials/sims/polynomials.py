"""Polynomials and rational functions: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/precalculus/polynomials/sims/polynomials.py
"""

from fractions import Fraction as F
import itertools

import numpy as np


def synthetic(coeffs, a):
    """Divide a polynomial (highest power first) by x - a. Returns quotient and remainder."""
    out = [coeffs[0]]
    for c in coeffs[1:]:
        out.append(c + a * out[-1])
    return out[:-1], out[-1]


def longdiv(n, d):
    """Long division, highest power first, exact with Fractions."""
    n = [F(c) for c in n]
    q = []
    while len(n) >= len(d):
        t = n[0] / d[0]
        q.append(t)
        n = [c - t * e for c, e in zip(n, list(d) + [0] * (len(n) - len(d)))][1:]
    return q, n


# Factor theorem and synthetic division: x^3 - 6x^2 + 11x - 6.
p = [1, -6, 11, -6]
print("p(1) =", np.polyval(p, 1), "; p divided by x - 1:", synthetic(p, 1))
print("roots of x^3 - 6x^2 + 11x - 6:", sorted(np.roots(p).real))
# Remainder theorem.
q = [1, 0, -3, 1, -5]
print("x^4 - 3x^2 + x - 5 at 2 =", np.polyval(q, 2), "; remainder on dividing by x - 2:", synthetic(q, 2)[1])
# Long division.
qq, rr = longdiv([2, 3, -1, 5], [1, 0, 1])
print("(2x^3 + 3x^2 - x + 5)/(x^2 + 1): quotient", [str(c) for c in qq], "remainder", [str(c) for c in rr])

# Rational root theorem: 2x^3 - 3x^2 - 3x + 2.
p = [2, -3, -3, 2]
cands = sorted({F(s * a, b) for a in (1, 2) for b in (1, 2) for s in (1, -1)})
print("candidates", [str(c) for c in cands], "-> roots", [str(c) for c in cands if sum(F(ci) * c ** (3 - i) for i, ci in enumerate(p)) == 0])

# Multiplicity and end behaviour: (x + 2)(x - 1)^2 and x^3 - 3x.
print("x^3 - 3x turning points at", sorted(np.roots(np.polyder([1, 0, -3, 0])).real), "values", [np.polyval([1, 0, -3, 0], t) for t in (-1, 1)])
# Default roots in the scene: -2, 0.5, 2.5, leading coefficient 1.
c = np.poly([-2, 0.5, 2.5])
print("(x + 2)(x - 0.5)(x - 2.5) =", np.round(c, 4), "; sum of roots", -c[1], "; product", -c[3])
# Vieta for a cubic.
r = np.roots([1, -6, 11, -6])
print("e1, e2, e3 of roots 1, 2, 3:", r.sum().real, (r[0] * r[1] + r[0] * r[2] + r[1] * r[2]).real, np.prod(r).real)

# Rational functions.
# r(x) = (x + 2)(x - 1)/x = x + 1 - 2/x.
num, den = np.poly([-2, 1]), np.poly([0])
qt, rm = np.polydiv(num, den)
print("(x + 2)(x - 1)/x: quotient", qt, "remainder", rm, "-> slant asymptote y = x + 1")
print("   r(100) - (100 + 1) =", np.polyval(num, 100) / np.polyval(den, 100) - 101)
# (2x^2 + 1)/(x^2 - 4): horizontal asymptote 2, poles +-2.
print("(2x^2 + 1)/(x^2 - 4) at 1000:", (2e6 + 1) / (1e6 - 4))
# Hole: (x^2 - 1)/(x - 1).
print("(x^2 - 1)/(x - 1) near 1:", [(x * x - 1) / (x - 1) for x in (0.999, 1.001)], "-> hole at (1, 2)")
# Partial fractions: 1/(x(x + 1)) = 1/x - 1/(x + 1).
print("1/(x(x + 1)) at 3:", 1 / 12, "= 1/3 - 1/4 =", 1 / 3 - 1 / 4)

# Interpolation.
xs, ys = [0, 1, 2], [1, 3, 7]
print("through (0, 1), (1, 3), (2, 7):", np.round(np.polyfit(xs, ys, 2), 10))


def lagrange_max_err(n, nodes):
    if nodes == "equi":
        x = np.linspace(-1, 1, n)
    else:
        x = -np.cos((2 * np.arange(n) + 1) * np.pi / (2 * n))
    y = 1 / (1 + 25 * x**2)
    w = np.array([1 / np.prod([x[i] - x[j] for j in range(n) if j != i]) for i in range(n)])
    t = np.linspace(-1, 1, 20001)
    t = t[~np.isin(t, x)]
    P = (w * y / (t[:, None] - x)).sum(1) / (w / (t[:, None] - x)).sum(1)
    return np.abs(P - 1 / (1 + 25 * t**2)).max()


for n in (5, 9, 11, 15, 21):
    print(f"Runge, n = {n}: max error equally spaced {lagrange_max_err(n, 'equi'):.4f}, Chebyshev {lagrange_max_err(n, 'cheb'):.4f}")

# The Vandermonde determinant is nonzero for distinct nodes.
x = np.array([0.0, 1, 2, 4])
V = np.vander(x, increasing=True)
print("Vandermonde det", round(np.linalg.det(V), 6), "= prod (xj - xi) =", np.prod([x[j] - x[i] for i, j in itertools.combinations(range(4), 2)]))

# Hook: Moser's circle problem, C(n, 4) + C(n, 2) + 1.
from math import comb
print("regions:", [(n**4 - 6 * n**3 + 23 * n**2 - 18 * n + 24) // 24 for n in range(1, 8)], "=", [comb(n, 4) + comb(n, 2) + 1 for n in range(1, 8)])
print("x^100 + 1 at -1:", (-1) ** 100 + 1)
# Bound on roots (Cauchy): |root| <= 1 + max |a_i / a_n|.
p = [1, -6, 11, -6]
print("Cauchy bound for x^3 - 6x^2 + 11x - 6:", 1 + max(abs(c) for c in p[1:]), ">= largest root 3")

"""Riemann surfaces: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/complex/riemann-surfaces/sims/riemann.py
"""

import cmath, math
from math import gcd

# ---- analytic continuation along a path, by always choosing the nearest value ----
def continue_along(values_at, path, w0):
    """values_at(z) lists all values of a multi-valued function at z; follow the one starting at w0."""
    w = w0
    for z in path:
        w = min(values_at(z), key=lambda v: abs(v - w))
    return w

def circle(c, r, turns=1, n=2000, start=0.0):
    return [c + r * cmath.exp(1j * (start + 2 * math.pi * turns * t / n)) for t in range(n + 1)]

sqrt_vals = lambda z: [cmath.sqrt(z), -cmath.sqrt(z)]
def nth_vals(n, g):
    return lambda z: [abs(g(z)) ** (1 / n) * cmath.exp(1j * (cmath.phase(g(z)) + 2 * math.pi * j) / n) for j in range(n)]

# sqrt z round 0: the sign flips; twice round: it comes back
w1 = continue_along(sqrt_vals, circle(0, 1), 1)
w2 = continue_along(sqrt_vals, circle(0, 1, turns=2), 1)
assert abs(w1 + 1) < 1e-9 and abs(w2 - 1) < 1e-9
# cube root: one loop multiplies by omega = e^{2 pi i/3}
cb = nth_vals(3, lambda z: z)
w = continue_along(cb, circle(0, 1), 1)
assert abs(w - cmath.exp(2j * math.pi / 3)) < 1e-9
# sqrt(z^2 - 1): round +1 alone flips, round both branch points does not
f = lambda z: [cmath.sqrt(z * z - 1), -cmath.sqrt(z * z - 1)]
z0 = 1 + 0.7
wa = continue_along(f, circle(1, 0.7), cmath.sqrt(z0 * z0 - 1))
assert abs(wa + cmath.sqrt(z0 * z0 - 1)) < 1e-9
wb = continue_along(f, circle(0, 1.9), cmath.sqrt(1.9 ** 2 - 1))
assert abs(wb - cmath.sqrt(1.9 ** 2 - 1)) < 1e-9
# log: one loop adds 2 pi i (track the argument continuously)
arg = 0.0; pts = circle(0, 1)
for a, b in zip(pts, pts[1:]): arg += cmath.phase(b / a)
assert abs(arg - 2 * math.pi) < 1e-9
print("monodromy: sqrt z -> -sqrt z, cbrt z -> w cbrt z, sqrt(z^2-1): flip round +1, none round both, log: +2 pi i")

# ---- Riemann-Hurwitz for w^n = (z - a_1)...(z - a_k) ----
def genus_rh(n, k):
    R = k * (n - 1) + (n - gcd(n, k))      # sum of (e_p - 1): full ramification over each a_i, gcd(n,k) points over infinity
    chi = -2 * n + R                       # 2g - 2 = n (2g(S^2) - 2) + R
    assert chi % 2 == 0
    return 1 + chi // 2

# the number of points over infinity, from monodromy: continue w round a big circle and read off the permutation of the n values
def points_over_infinity(n, pts):
    g = lambda z: math.prod((z - a) for a in pts)
    vals = nth_vals(n, g)
    path = circle(0, 10, n=6000)
    start = vals(path[0])
    perm = []
    for v in start:
        end = continue_along(vals, path, v)
        perm.append(min(range(n), key=lambda j: abs(start[j] - end)))
    seen, cycles = set(), 0
    for i in range(n):
        if i in seen: continue
        cycles += 1; j = i
        while j not in seen: seen.add(j); j = perm[j]
    return cycles

samples = [0.9, -0.4 + 1.1j, -1.2 - 0.3j, 0.3 - 1.0j, 1.4 + 0.8j, -0.7 + 0.2j, 0.1 + 0.5j, 1.0 - 1.3j]
for n in range(2, 6):
    for k in range(1, 9):
        assert points_over_infinity(n, samples[:k]) == gcd(n, k), (n, k)
print("points over infinity = gcd(n, k), checked by monodromy for n = 2..5, k = 1..8")

# hyperelliptic: g = ceil(k/2) - 1
for k in range(1, 12): assert genus_rh(2, k) == (k + 1) // 2 - 1
# Fermat curves x^n + y^n = 1 (w^n = 1 - z^n): genus (n - 1)(n - 2)/2, the plane-curve formula
for n in range(2, 9): assert genus_rh(n, n) == (n - 1) * (n - 2) // 2
# z -> z^n on the sphere: two branch points of index n
for n in range(1, 9): assert -2 == n * -2 + 2 * (n - 1)          # sphere over sphere: 2g - 2 = -2, so g = 0
# exercise values
assert genus_rh(2, 5) == 2 and genus_rh(2, 6) == 2 and genus_rh(3, 4) == 3 and genus_rh(2, 3) == 1 and genus_rh(4, 4) == 3
print("genera: y^2 = cubic -> 1, y^2 = quintic -> 2, w^3 = quartic -> 3, Fermat quartic -> 3")

# ---- the elliptic curve as a torus: Weierstrass p for the square lattice Z + Zi ----
N = 60
lattice = [m + n * 1j for m in range(-N, N + 1) for n in range(-N, N + 1) if (m, n) != (0, 0)]
def wp(z): return 1 / z ** 2 + sum(1 / (z - w) ** 2 - 1 / w ** 2 for w in lattice)
def wpp(z): return -2 / z ** 3 - 2 * sum(1 / (z - w) ** 3 for w in lattice)
g2 = 60 * sum(w ** -4 for w in lattice); g3 = 140 * sum(w ** -6 for w in lattice)
assert abs(g3) < 1e-9 and abs(g2.imag) < 1e-9
for z in [0.31 + 0.17j, 0.12 + 0.43j, 0.27 + 0.29j]:
    lhs, rhs = wpp(z) ** 2, 4 * wp(z) ** 3 - g2 * wp(z) - g3
    assert abs(lhs - rhs) / abs(lhs) < 2e-3, (z, lhs, rhs)
# periodicity: p(z + 1) = p(z) (up to truncation)
assert abs(wp(0.31 + 0.17j + 1) - wp(0.31 + 0.17j)) < 0.05
print(f"square lattice: g2 = {g2.real:.4f}, g3 = 0, and (p')^2 = 4p^3 - g2 p holds")
assert abs(g2.real - 189.07) < 0.2     # g2 = 189.07... for Z + Zi (truncated sum)

# ---- uniformisation: the Cayley map and the exponential ----
cay = lambda z: (z - 1j) / (z + 1j)
for z in [0.3 + 0.2j, -4 + 0.01j, 2 + 7j]: assert abs(cay(z)) < 1
for x in [-3.0, 0.0, 5.0]: assert abs(abs(cay(x)) - 1) < 1e-12
# exp: C -> C* is a covering with deck group z -> z + 2 pi i
for z in [0.3 + 0.2j, -1 + 2j]: assert abs(cmath.exp(z + 2j * math.pi) - cmath.exp(z)) < 1e-12

print("all checks passed")

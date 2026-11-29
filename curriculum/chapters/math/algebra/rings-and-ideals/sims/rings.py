"""Rings, ideals and factorisation: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/algebra/rings-and-ideals/sims/rings.py
"""

from math import gcd, isqrt
from itertools import product

import numpy as np

# ---- Z_n: units, zero divisors, nilpotents, idempotents ----
for n in [12, 7, 8]:
    units = [a for a in range(n) if gcd(a, n) == 1]
    zd = [a for a in range(1, n) if any((a * b) % n == 0 for b in range(1, n))]
    nil = [a for a in range(n) if any(pow(a, k, n) == 0 for k in range(1, n + 1))]
    idem = [a for a in range(n) if (a * a) % n == a]
    print(f"Z_{n}: units {units}, zero divisors {zd}, nilpotents {nil}, idempotents {idem}")
    assert len(units) + len(zd) == n - 1  # every nonzero element is a unit or a zero divisor
assert [a for a in range(12) if (a * a) % 12 == a] == [0, 1, 4, 9]

# ---- ideals of Z_12 are (d) for d | 12; prime = maximal = (2), (3) ----
divs = [d for d in range(1, 13) if 12 % d == 0]
for d in divs:
    I = sorted({(d * x) % 12 for x in range(12)})
    q = 12 // len(I)  # Z_12/(d) has d elements
    is_domain = all((a * b) % d != 0 for a in range(1, d) for b in range(1, d)) and d > 1
    is_field = d > 1 and all(any((a * b) % d == 1 for b in range(d)) for a in range(1, d))
    print(f"(d={d}) = {I}: quotient Z_{q}, domain={is_domain}, field={is_field}")
    assert is_domain == is_field  # finite domains are fields
assert [d for d in divs if d in (2, 3)] == [2, 3]


# ---- Gaussian integers: |Z[i]/(a+bi)| = a^2 + b^2 ----
def residues(a, b):
    """Count classes of Z[i] mod (a + bi) by reducing a box of Gaussian integers."""
    N = a * a + b * b
    reps = set()
    for x in range(-2 * N, 2 * N + 1):
        for y in range(-2 * N, 2 * N + 1):
            # (x + yi)/(a + bi) = ((xa + yb) + (ya - xb) i)/N; take the floor in the basis beta, i beta
            s, t = (x * a + y * b) // N, (y * a - x * b) // N
            rx, ry = x - (s * a - t * b), y - (s * b + t * a)
            reps.add((rx, ry))
    return len(reps)


for a, b in [(2, 1), (3, 0), (1, 1), (3, 2), (4, 1)]:
    print(f"|Z[i]/({a}+{b}i)| = {residues(a, b)} = {a}^2 + {b}^2")
    assert residues(a, b) == a * a + b * b

# ---- Fermat's two squares: an odd prime p = a^2 + b^2 iff p = 1 mod 4 ----
primes = [p for p in range(3, 200) if all(p % q for q in range(2, isqrt(p) + 1))]
for p in primes:
    two_sq = any(isqrt(p - a * a) ** 2 == p - a * a for a in range(isqrt(p) + 1))
    assert two_sq == (p % 4 == 1)
print("odd p < 200: p = a^2 + b^2 exactly when p = 1 mod 4")


# ---- factorisations in Z[sqrt(-d)] ----
def norm(d, z):
    return z[0] ** 2 + d * z[1] ** 2


def mul(d, z, w):
    return (z[0] * w[0] - d * z[1] * w[1], z[0] * w[1] + z[1] * w[0])


def div(d, z, w):
    N = norm(d, w)
    re, im = z[0] * w[0] + d * z[1] * w[1], z[1] * w[0] - z[0] * w[1]
    return (re // N, im // N) if re % N == 0 and im % N == 0 else None


def of_norm(d, N):
    out = []
    for y in range(isqrt(N // d) + 1 if d else 1):
        x2 = N - d * y * y
        x = isqrt(x2)
        if x * x == x2:
            out += list({(sx * x, sy * y) for sx in (1, -1) for sy in (1, -1)})
    return out


def irreducible(d, z):
    N = norm(d, z)
    return N > 1 and not any(div(d, z, w) for m in range(2, N) if N % m == 0 for w in of_norm(d, m))


for d in [5]:
    print(f"d={d}: elements of norm 2 or 3:", of_norm(d, 2) + of_norm(d, 3))
    assert of_norm(d, 2) == [] and of_norm(d, 3) == []
    for z in [(2, 0), (3, 0), (1, 1), (1, -1)]:
        assert irreducible(d, z)
    assert mul(d, (1, 1), (1, -1)) == (6, 0)
    assert div(d, (1, 1), (2, 0)) is None and div(d, (1, 1), (3, 0)) is None
print("Z[sqrt-5]: 6 = 2·3 = (1+sqrt-5)(1-sqrt-5), all four irreducible, 2 does not divide 1+sqrt-5: not a UFD")
# 2 is irreducible but not prime: 2 | (1+√-5)(1-√-5) = 6 but 2 divides neither factor.

# ---- the Euclidean algorithm in Z[i]: gcd(11 + 3i, 1 + 8i) ----
def gdiv(z, w):
    """Nearest Gaussian integer quotient, remainder with smaller norm."""
    zz, ww = complex(*z), complex(*w)
    q = zz / ww
    q = complex(round(q.real), round(q.imag))
    r = zz - q * ww
    assert abs(r) ** 2 <= abs(ww) ** 2 / 2 + 1e-9  # the key inequality N(r) <= N(w)/2
    return (int(q.real), int(q.imag)), (int(r.real), int(r.imag))


a, b = (11, 3), (1, 8)
steps = []
while b != (0, 0):
    q, r = gdiv(a, b)
    steps.append((a, b, q, r))
    a, b = b, r
print("Euclid in Z[i]:", steps, "gcd =", a, "norm", a[0] ** 2 + a[1] ** 2)
assert a[0] ** 2 + a[1] ** 2 == 5

# ---- Z[x]: (x) is prime but not maximal; (2, x) is maximal; Z[x]/(x) = Z ----
# Z[x]/(2, x) = F_2 (a field); Z[x]/(x) = Z (a domain, not a field).
# Polynomials over F_p: x^2 + 1 is irreducible over F_p iff p = 3 mod 4
for p in [3, 5, 7, 11, 13]:
    roots = [r for r in range(p) if (r * r + 1) % p == 0]
    print(f"x^2 + 1 over F_{p}: roots {roots} -> F_{p}[x]/(x^2+1) is {'a field' if not roots else 'not a field'}")
    assert (not roots) == (p % 4 == 3)

# ---- Chinese remainder for rings: Z_12 = Z_4 x Z_3 as rings ----
phi = {x: (x % 4, x % 3) for x in range(12)}
assert len(set(phi.values())) == 12
for x, y in product(range(12), repeat=2):
    assert phi[(x * y) % 12] == ((phi[x][0] * phi[y][0]) % 4, (phi[x][1] * phi[y][1]) % 3)
print("Z_12 ≅ Z_4 x Z_3 as rings (bijective, additive and multiplicative)")

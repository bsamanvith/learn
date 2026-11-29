"""Quadratic residues and reciprocity: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/number-theory/quadratic-reciprocity/sims/reciprocity.py
Pure Python.
"""

import cmath
from math import gcd, isqrt
import random

def primes_upto(n):
    s = bytearray([1]) * (n + 1); s[0] = s[1] = 0
    for i in range(2, isqrt(n) + 1):
        if s[i]:
            s[i * i::i] = bytearray(len(s[i * i::i]))
    return [i for i in range(n + 1) if s[i]]

ODD = [p for p in primes_upto(200) if p > 2]

def squares(p):
    return sorted({x * x % p for x in range(1, p)})

def legendre_count(a, p):
    """(a/p) from the definition: is a a nonzero square mod p?"""
    a %= p
    return 0 if a == 0 else (1 if a in set(squares(p)) else -1)

def euler(a, p):
    r = pow(a, (p - 1) // 2, p)
    return -1 if r == p - 1 else r

# ---- residues ----
assert squares(11) == [1, 3, 4, 5, 9] and squares(13) == [1, 3, 4, 9, 10, 12]
print("squares mod 11:", squares(11), " mod 13:", squares(13))
for p in ODD:
    assert len(squares(p)) == (p - 1) // 2
    assert sum(legendre_count(a, p) for a in range(1, p)) == 0
    # number of solutions of x² ≡ a is 1 + (a/p)
    for a in range(p):
        assert sum(1 for x in range(p) if x * x % p == a) == 1 + legendre_count(a, p)
print("half the nonzero residues are squares, and #{x: x² ≡ a} = 1 + (a/p), for all odd p < 200")

# ---- Euler's criterion ----
for p in ODD:
    for a in range(1, p):
        assert euler(a, p) == legendre_count(a, p)
print("Euler's criterion holds for all odd p < 200")

# ---- supplementary laws ----
for p in ODD:
    assert legendre_count(-1, p) == (-1) ** ((p - 1) // 2)
    assert legendre_count(2, p) == (-1) ** ((p * p - 1) // 8)
    assert (legendre_count(2, p) == 1) == (p % 8 in (1, 7))
print("(−1/p) = (−1)^((p−1)/2), (2/p) = (−1)^((p²−1)/8)")

# ---- Gauss's lemma ----
def gauss_lemma(a, p):
    h = (p - 1) // 2
    rs = [k * a % p for k in range(1, h + 1)]
    return rs, sum(r > h for r in rs)
rs, mu = gauss_lemma(5, 13)
print("Gauss's lemma, a = 5, p = 13:", rs, "upper half:", mu)
assert rs == [5, 10, 2, 7, 12, 4] and mu == 3 and legendre_count(5, 13) == -1
for p in ODD:
    for a in range(1, p):
        assert (-1) ** gauss_lemma(a, p)[1] == legendre_count(a, p)

# ---- reciprocity ----
pairs = 0
for p in ODD:
    for q in ODD:
        if p < q:
            assert legendre_count(p, q) * legendre_count(q, p) == (-1) ** (((p - 1) // 2) * ((q - 1) // 2))
            pairs += 1
print(f"quadratic reciprocity checked for all {pairs} pairs of odd primes below 200")
# Eisenstein's lattice-point count: Σ⌊kq/p⌋ + Σ⌊kp/q⌋ = (p−1)/2 · (q−1)/2
for p in ODD[:20]:
    for q in ODD[:20]:
        if p != q:
            s = sum(k * q // p for k in range(1, (p - 1) // 2 + 1)) + sum(k * p // q for k in range(1, (q - 1) // 2 + 1))
            assert s == ((p - 1) // 2) * ((q - 1) // 2)
            # and Eisenstein's lemma: (q/p) = (−1)^Σ⌊kq/p⌋ for odd q
            assert (-1) ** sum(k * q // p for k in range(1, (p - 1) // 2 + 1)) == legendre_count(q, p)
# the table in the tour: (p/q)(q/p) = −1 exactly when p ≡ q ≡ 3 mod 4
assert all((legendre_count(p, q) * legendre_count(q, p) == -1) == (p % 4 == 3 and q % 4 == 3) for p in ODD for q in ODD if p != q)

# ---- Jacobi symbol and a worked example ----
def jacobi(a, n):
    assert n > 0 and n % 2 == 1
    a %= n; t = 1
    while a:
        while a % 2 == 0:
            a //= 2
            if n % 8 in (3, 5):
                t = -t
        a, n = n, a
        if a % 4 == 3 and n % 4 == 3:
            t = -t
        a %= n
    return t if n == 1 else 0
assert legendre_count(219, 383) == jacobi(219, 383) == 1
roots = [x for x in range(383) if x * x % 383 == 219]
print("(219/383) = +1; square roots of 219 mod 383:", roots)
# 383 ≡ 3 mod 4, so a root is 219^((383+1)/4)
r = pow(219, (383 + 1) // 4, 383); assert r * r % 383 == 219 and r in roots
for n in range(3, 400, 2):
    for a in range(0, 60):
        # Jacobi = product of Legendre symbols over the prime factors of n
        m, prod = n, 1
        for p in primes_upto(n):
            while m % p == 0:
                prod *= legendre_count(a, p) if p > 2 else 1; m //= p
        assert jacobi(a, n) == prod
# Jacobi +1 does not mean square: (2/15) = (2/3)(2/5) = (−1)(−1) = 1, but 2 is not a square mod 15
assert jacobi(2, 15) == 1 and not any(x * x % 15 == 2 for x in range(15))
print("(2/15) = +1 but 2 is not a square mod 15")
# (1001/9907): 9907 is prime
assert all(9907 % p for p in primes_upto(isqrt(9907)))
print("(1001/9907) =", jacobi(1001, 9907), "=", legendre_count(1001, 9907))
assert jacobi(1001, 9907) == -1

# ---- Gauss sums: g² = (−1/p)·p ----
for p in [5, 7, 13, 17, 19]:
    g = sum(legendre_count(a, p) * cmath.exp(2j * cmath.pi * a / p) for a in range(1, p))
    assert abs(g * g - legendre_count(-1, p) * p) < 1e-9
print("Gauss sums: g² = p for p ≡ 1 mod 4, −p for p ≡ 3 mod 4 (p = 5, 7, 13, 17, 19)")

# ---- primality tests ----
def euler_liars(n):
    return [a for a in range(1, n) if gcd(a, n) == 1 and pow(a, (n - 1) // 2, n) == jacobi(a, n) % n]

def strong_liar(a, n):
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2; s += 1
    x = pow(a, d, n)
    if x in (1, n - 1):
        return True
    for _ in range(s - 1):
        x = x * x % n
        if x == n - 1:
            return True
    return False

phi = lambda n: sum(1 for a in range(1, n + 1) if gcd(a, n) == 1)
n = 561  # 3 · 11 · 17, a Carmichael number
fermat_liars = sum(1 for a in range(1, n) if gcd(a, n) == 1 and pow(a, n - 1, n) == 1)
el = len(euler_liars(n)); sl = sum(1 for a in range(1, n) if gcd(a, n) == 1 and strong_liar(a, n))
print(f"561: φ = {phi(n)}, Fermat liars {fermat_liars}, Euler liars {el}, strong liars {sl}")
assert fermat_liars == phi(n) == 320 and el == 80 and sl == 10
assert el <= phi(n) // 2 and sl <= phi(n) // 4
# the worst case over small odd composites
worst_e = max(len(euler_liars(m)) / phi(m) for m in range(9, 3000, 2) if any(m % p == 0 for p in primes_upto(isqrt(m))))
worst_s = max(sum(1 for a in range(1, m) if gcd(a, m) == 1 and strong_liar(a, m)) / phi(m) for m in range(11, 1500, 2) if any(m % p == 0 for p in primes_upto(isqrt(m))))
print(f"odd composites: Euler liars at most {worst_e:.3f} of units (< 3000), strong liars at most {worst_s:.3f} (11 ≤ n < 1500; n = 9 has 2 of 6)")
assert worst_e <= 0.5 and worst_s <= 0.25
# smallest strong pseudoprime to base 2
spsp2 = next(m for m in range(3, 10000, 2) if strong_liar(2, m) and any(m % p == 0 for p in primes_upto(isqrt(m))))
print("smallest strong pseudoprime to base 2:", spsp2, "= 23 · 89")
assert spsp2 == 2047 == 23 * 89
# 3215031751 = 151 · 751 · 28351 is a strong pseudoprime to bases 2, 3, 5, 7 but not 11
N = 3215031751
assert N == 151 * 751 * 28351 and all(strong_liar(a, N) for a in (2, 3, 5, 7)) and not strong_liar(11, N)
print("3215031751 = 151·751·28351 fools Miller–Rabin with bases 2, 3, 5, 7; base 11 catches it")
# Miller–Rabin with bases 2, 3, 5, 7 is correct below that bound: spot-check against a sieve up to 10^6
P = set(primes_upto(10 ** 6))
assert all((all(strong_liar(a, m) for a in (2, 3, 5, 7) if a % m) ) == (m in P) for m in range(11, 10 ** 6, 2))
print("Miller–Rabin with bases 2, 3, 5, 7 agrees with the sieve for every odd n < 10^6")
print("all checks passed")

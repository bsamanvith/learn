"""Elliptic curves: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/number-theory/elliptic-curves/sims/elliptic.py
"""

from fractions import Fraction as Fr
from math import isqrt, sqrt
import random

O = None   # the point at infinity

# ---- the group law on y² = x³ + ax + b over any field (Fractions, or integers mod p via inv) ----
def make(a, b, inv=lambda t: 1 / t, mod=None):
    red = (lambda t: t % mod) if mod else (lambda t: t)
    def add(P, Q):
        if P is O: return Q
        if Q is O: return P
        (x1, y1), (x2, y2) = P, Q
        if red(x1 - x2) == 0 and red(y1 + y2) == 0: return O
        if red(x1 - x2) == 0: lam = red((3 * x1 * x1 + a) * inv(red(2 * y1)))
        else: lam = red((y2 - y1) * inv(red(x2 - x1)))
        x3 = red(lam * lam - x1 - x2)
        return (x3, red(lam * (x1 - x3) - y1))
    def neg(P): return O if P is O else (P[0], red(-P[1]))
    def mul(k, P):
        if k < 0: return mul(-k, neg(P))
        R = O
        while k:
            if k & 1: R = add(R, P)
            P = add(P, P); k >>= 1
        return R
    def on(P): return P is O or red(P[1] ** 2 - P[0] ** 3 - a * P[0] - b) == 0
    return add, neg, mul, on

# ---- associativity, checked on rational points of y² = x³ + 17 ----
add, neg, mul, on = make(0, 17)
P1, P2 = (Fr(-2), Fr(3)), (Fr(-1), Fr(4))
assert on(P1) and on(P2)
pts = [P1, P2, add(P1, P2), add(P1, P1), neg(P2), add(add(P1, P2), P2)]
for A in pts:
    for B in pts:
        for Cc in pts:
            assert add(add(A, B), Cc) == add(A, add(B, Cc))
print("associativity holds on 216 triples of rational points of y² = x³ + 17")
# integral points of y² = x³ + 17 come from small combinations mP₁ + nP₂ (Nagell: x = −2, −1, 2, 4, 8, 43, 52, 5234)
found = set()
for m in range(-4, 5):
    for n in range(-4, 5):
        R = add(mul(m, P1), mul(n, P2))
        if R is not O and R[0].denominator == 1 and R[1].denominator == 1: found.add(int(R[0]))
assert found == {-2, -1, 2, 4, 8, 43, 52, 5234}
assert (5234 ** 3 + 17) == 378661 ** 2
print("integral points of y² = x³ + 17 from mP₁ + nP₂, |m|, |n| ≤ 4: x ∈", sorted(found), "(5234³ + 17 = 378661²)")

# ---- Bachet: doubling (3, 5) on y² = x³ − 2 ----
add2, neg2, mul2, on2 = make(0, -2)
D = mul2(2, (Fr(3), Fr(5)))
assert D == (Fr(129, 100), Fr(-383, 1000)) and on2(D)
print("on y² = x³ − 2, 2·(3, 5) = (129/100, −383/1000); heights grow: 3P has x with", len(str(mul2(3, (Fr(3), Fr(5)))[0].denominator)), "digit denominator")

# ---- torsion: y² = x³ + 1 has the cyclic group of order 6 ----
add3, neg3, mul3, on3 = make(0, 1)
T = (Fr(2), Fr(3))
orbit = [mul3(k, T) for k in range(1, 7)]
assert orbit[-1] is O and all(x is not O for x in orbit[:-1])
assert set(orbit[:-1]) == {(2, 3), (0, 1), (-1, 0), (0, -1), (2, -3)}
print("y² = x³ + 1: (2, 3) has order 6, with multiples (0, 1), (−1, 0), (0, −1), (2, −3), O")

# ---- congruent numbers: n is congruent iff y² = x³ − n²x has a point with y ≠ 0 ----
def triangle(n, x, y):
    # (a, b, c) = ((x² − n²)/y, 2nx/y, (x² + n²)/y), area n
    x, y = Fr(x), Fr(y)
    a, b, c = abs((x * x - n * n) / y), abs(2 * n * x / y), abs((x * x + n * n) / y)
    assert a * a + b * b == c * c and a * b / 2 == n
    return a, b, c
assert triangle(6, -3, 9) == (3, 4, 5)
assert triangle(5, -4, 6) == (Fr(3, 2), Fr(20, 3), Fr(41, 6))
print("congruent numbers: (−3, 9) on y² = x³ − 36x gives the 3-4-5 triangle; (−4, 6) on y² = x³ − 25x gives (3/2, 20/3, 41/6), area 5")

# ---- curves over F_p: counts, Hasse's bound, group orders ----
def count(a, b, p):
    sq = {}
    for y in range(p): sq[y * y % p] = sq.get(y * y % p, 0) + 1
    return 1 + sum(sq.get((x ** 3 + a * x + b) % p, 0) for x in range(p))
def primes(n):
    return [q for q in range(3, n) if all(q % d for d in range(2, isqrt(q) + 1))]
worst = 0
for p in primes(400):
    for a in range(5):
        for b in range(1, 5):
            if (4 * a ** 3 + 27 * b ** 2) % p == 0: continue
            N = count(a, b, p); worst = max(worst, abs(N - p - 1) / (2 * sqrt(p)))
            assert abs(N - (p + 1)) <= 2 * sqrt(p)
print(f"Hasse: |N − (p + 1)| ≤ 2√p for all nonsingular y² = x³ + ax + b, 0 ≤ a < 5, 1 ≤ b < 5, p < 400 (largest ratio {worst:.3f})")
p = 97; a, b = 2, 3
N = count(a, b, p)
assert N == 100
inv = lambda t: pow(t, p - 2, p)
addp, negp, mulp, onp = make(a, b, inv, p)
allpts = [(x, y) for x in range(p) for y in range(p) if (y * y - x ** 3 - a * x - b) % p == 0]
assert len(allpts) + 1 == N
orders = {}
for P in allpts:
    k = 1; Q = P
    while Q is not O: Q = addp(Q, P); k += 1
    orders[k] = orders.get(k, 0) + 1
assert sum(orders.values()) == 99 and max(orders) == 50 and 100 not in orders
print(f"y² = x³ + 2x + 3 over F_97: N = {N} points; element orders {dict(sorted(orders.items()))} (no point of order 100: the group is ℤ/2 × ℤ/50)")
# anomalous counts: the trace a_p = p + 1 − N
assert p + 1 - N == -2
print("its trace of Frobenius is a₉₇ = 97 + 1 − 100 = −2")

# ---- ECDH on a toy curve ----
P0 = allpts[0]
random.seed(4)
alice, bob = random.randrange(2, 50), random.randrange(2, 50)
A_pub, B_pub = mulp(alice, P0), mulp(bob, P0)
assert mulp(alice, B_pub) == mulp(bob, A_pub)
print(f"toy ECDH on F_97: Alice sends {alice}·P, Bob sends {bob}·P, both compute {mulp(alice, B_pub)}")

# ---- secp256k1 (Bitcoin): y² = x³ + 7 over p = 2²⁵⁶ − 2³² − 977, generator of prime order n ----
p = 2 ** 256 - 2 ** 32 - 977
n = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
G = (0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798,
     0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8)
addk, negk, mulk, onk = make(0, 7, lambda t: pow(t, p - 2, p), p)
assert onk(G) and mulk(n, G) is O and mulk(n - 1, G) == negk(G)
assert abs(n - (p + 1)) < 2 * isqrt(p) + 2
print("secp256k1: G lies on y² = x³ + 7, n·G = O for the 256-bit prime n, and n is within Hasse's bound of p + 1")

# ---- the Frey curve's discriminant: for aᵖ + bᵖ = cᵖ, y² = x(x − aᵖ)(x + bᵖ) has Δ = 16(abc)^(2p) ----
def disc_cubic(r1, r2, r3):     # y² = (x − r1)(x − r2)(x − r3): Δ = 16 ∏(rᵢ − rⱼ)²
    return 16 * ((r1 - r2) * (r1 - r3) * (r2 - r3)) ** 2
A, B = 3 ** 5, 4 ** 5                     # not a Fermat solution, just the algebra: (A + B) plays the role of cᵖ
assert disc_cubic(0, A, -B) == 16 * (A * B * (A + B)) ** 2
print("the Frey curve y² = x(x − aᵖ)(x + bᵖ) has discriminant 16(aᵖbᵖcᵖ)² when aᵖ + bᵖ = cᵖ: a perfect p-th power up to 16")
# ---- the cannonball problem: y² = x(x + 1)(2x + 1)/6 ----
cb = lambda x: x * (x + 1) * (2 * x + 1) / Fr(6)
def third(P, Q):      # third intersection of the line PQ with y² = cb(x) = x³/3 + x²/2 + x/6 (leading coefficient 1/3)
    lam = (Q[1] - P[1]) / (Q[0] - P[0]); x3 = 3 * (lam * lam - Fr(1, 2)) - P[0] - Q[0]
    return (x3, P[1] + lam * (x3 - P[0]))
R1 = third((Fr(0), Fr(0)), (Fr(1), Fr(1)))
assert R1 == (Fr(1, 2), Fr(1, 2)) and R1[1] ** 2 == cb(R1[0])
R2 = third((Fr(1, 2), Fr(-1, 2)), (Fr(1), Fr(1)))
assert R2 == (24, 70) and sum(k * k for k in range(1, 25)) == 70 ** 2
print("cannonballs: the line through (0, 0), (1, 1) gives (½, ½); through (½, −½) and (1, 1) it gives (24, 70): 1² + … + 24² = 70²")

# ---- the faded example on y² = x³ + 17 ----
assert add(P1, P2) == (4, -9)
assert mul(2, P2) == (Fr(137, 64), Fr(-2651, 512))
print("y² = x³ + 17: (−2, 3) + (−1, 4) = (4, −9) and 2·(−1, 4) = (137/64, −2651/512)")

# ---- by hand over F_5: y² = x³ + x + 1 has 9 points, a cyclic group ----
p5 = 5
add5, neg5, mul5, on5 = make(1, 1, lambda t: pow(t, 3, 5), 5)
pts5 = [(x, y) for x in range(5) for y in range(5) if (y * y - x ** 3 - x - 1) % 5 == 0]
assert len(pts5) + 1 == 9
o = lambda P, ad: next(k for k in range(1, 20) if (lambda Q: Q is O)(mul5(k, P)))
assert o((0, 1), add5) == 9
print("y² = x³ + x + 1 over F_5: 8 affine points + O = 9, and (0, 1) generates: the group is ℤ/9")

# ---- supersingular: y² = x³ − x has exactly p + 1 points when p ≡ 3 (mod 4) ----
for q in primes(200):
    if q % 4 == 3: assert count(-1, 0, q) == q + 1
print("y² = x³ − x over F_p has exactly p + 1 points for every p ≡ 3 (mod 4) below 200")
# point count as a character sum: N = p + 1 + Σ_x (x³ + ax + b | p)
leg = lambda t, q: 0 if t % q == 0 else (1 if pow(t, (q - 1) // 2, q) == 1 else -1)
for q in (11, 53, 97):
    assert count(2, 3, q) == q + 1 + sum(leg(x ** 3 + 2 * x + 3, q) for x in range(q))
print("N = p + 1 + Σ (x³ + ax + b | p), checked for p = 11, 53, 97")
# ---- exercise checks ----
assert add((Fr(-2), Fr(3)), (Fr(2), Fr(5))) == (Fr(1, 4), Fr(-33, 8))
assert count(0, 1, 7) == 12
a6, n6, m6, o6 = make(-43, 166)
Pt = (Fr(3), Fr(8)); assert o6(Pt)
assert m6(7, Pt) is O and all(m6(k, Pt) is not O for k in range(1, 7))
print("exercises: (−2, 3) + (2, 5) = (1/4, −33/8); y² = x³ + 1 has 12 points over F_7; (3, 8) has order 7 on y² = x³ − 43x + 166")
assert (25 ** 3 - 49 * 25) == 120 ** 2 and triangle(7, 25, 120) == (Fr(24, 5), Fr(35, 12), Fr(337, 60))
G5 = (0, 1)
assert mul5(3, G5) == (2, 1) and mul5(5, G5) == (3, 1) and mul5(15, G5) == mul5(6, G5) == (2, 4)
print("7 is congruent: (25, 120) gives (24/5, 35/12, 337/60); toy ECDH on F_5: 3G = (2, 1), 5G = (3, 1), shared 15G = 6G = (2, 4)")
a8, n8, m8, o8 = make(0, 8)
for Pt in ((Fr(1), Fr(3)), (Fr(2), Fr(4))):
    assert m8(2, Pt)[0] == Fr(-7, 4)
assert m8(2, (Fr(-2), Fr(0))) is O
print("y² = x³ + 8: (1, 3) and (2, 4) double to x = −7/4, so they have infinite order; the torsion is {O, (−2, 0)}")
for q in primes(300):
    if q % 3 == 2: assert count(0, 7, q) == q + 1
print("y² = x³ + 7 over F_p has p + 1 points whenever p ≡ 2 (mod 3)")
print("all checks passed")

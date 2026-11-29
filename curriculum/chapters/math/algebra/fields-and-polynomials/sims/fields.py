"""Fields and polynomials: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/algebra/fields-and-polynomials/sims/fields.py
Pure Python (fractions and integers mod p); no libraries needed.
"""

from fractions import Fraction as Fr
from itertools import product
from math import gcd, cos, pi, sqrt, isclose

# ---------------- polynomials over Q, as coefficient lists, lowest degree first ----------------
def trim(f):
    while len(f) > 1 and f[-1] == 0:
        f = f[:-1]
    return f

def pmul(f, g):
    h = [0] * (len(f) + len(g) - 1)
    for i, a in enumerate(f):
        for j, b in enumerate(g):
            h[i + j] += a * b
    return trim(h)

def pdivmod(f, g):
    f = [Fr(c) for c in f]; q = [Fr(0)] * max(1, len(f) - len(g) + 1)
    while len(f) >= len(g) and any(f):
        c = f[-1] / g[-1]; d = len(f) - len(g); q[d] = c
        for i, b in enumerate(g):
            f[i + d] -= c * b
        f = trim(f[:-1]) if f[-1] == 0 else trim(f)
    return trim(q), trim(f)

def peval(f, x):
    return sum(c * x ** i for i, c in enumerate(f))

def rational_roots(f):
    """Rational roots of an integer polynomial, by the rational root test."""
    a0, an = int(f[0]), int(f[-1])
    if a0 == 0:
        return [Fr(0)]
    ps = [d for d in range(1, abs(a0) + 1) if a0 % d == 0]
    qs = [d for d in range(1, abs(an) + 1) if an % d == 0]
    return sorted({Fr(s * p, q) for p in ps for q in qs for s in (1, -1) if peval(f, Fr(s * p, q)) == 0})

# ---- Q(√2): inverses ----
# (a + b√2)^(-1) = (a − b√2)/(a² − 2b²)
def inv_sqrt2(a, b):
    n = Fr(a * a - 2 * b * b)
    return (Fr(a) / n, Fr(-b) / n)
assert inv_sqrt2(1, 1) == (-1, 1)       # 1/(1 + √2) = √2 − 1
assert inv_sqrt2(3, 2) == (3, -2)       # 1/(3 + 2√2) = 3 − 2√2 (norm 1)
print("1/(1+√2) = −1 + √2;  1/(3+2√2) = 3 − 2√2")

# ---- minimal polynomials ----
x4 = [1, 0, -10, 0, 1]   # x⁴ − 10x² + 1
a = sqrt(2) + sqrt(3)
assert isclose(peval(x4, a), 0, abs_tol=1e-9)
assert rational_roots(x4) == []
# a quadratic factorisation over Z would be (x² + px + q)(x² − px + r) with qr = 1, r + q − p² = −10, p(r − q) = 0
quad = [(p, q, r) for q, r in ((1, 1), (-1, -1)) for p in range(-5, 6) if q + r - p * p == -10]
print("x⁴ − 10x² + 1: no rational roots; integer quadratic factorisations:", quad)
assert quad == []  # p² = 12 or 8 has no integer solution; Gauss's lemma says Z-factorisations are enough
print("√2 + √3 has degree 4; basis 1, √2, √3, √6")

# x³ − 2 (Eisenstein at 2), x³ − 3x − 1 (2cos 20°), x³ + x² − 2x − 1 (2cos 2π/7): cubic with no rational root ⇒ irreducible
for f, name, val in [([-2, 0, 0, 1], "x³ − 2", 2 ** (1 / 3)), ([-1, -3, 0, 1], "x³ − 3x − 1", 2 * cos(pi / 9)),
                     ([-1, -2, 1, 1], "x³ + x² − 2x − 1", 2 * cos(2 * pi / 7))]:
    assert rational_roots(f) == [] and isclose(peval(f, val), 0, abs_tol=1e-9)
    print(f"{name}: root {val:.6f}, no rational roots, so irreducible of degree 3 (not constructible)")
# triple-angle: cos 3θ = 4cos³θ − 3cosθ, so with θ = 20°, c = cos 20°: 4c³ − 3c = 1/2, i.e. (2c)³ − 3(2c) − 1 = 0
c = cos(pi / 9); assert isclose(4 * c ** 3 - 3 * c, 0.5)

# ζ₅: x⁴ + x³ + x² + x + 1, and 2cos(2π/5) = (√5 − 1)/2 satisfies x² + x − 1
assert isclose(2 * cos(2 * pi / 5), (sqrt(5) - 1) / 2) and isclose(((sqrt(5) - 1) / 2) ** 2 + (sqrt(5) - 1) / 2 - 1, 0, abs_tol=1e-12)
print("2cos(2π/5) = (√5 − 1)/2: the pentagon is constructible")

# ---- Gauss–Wantzel: the n-gon is constructible iff φ(n) is a power of 2 ----
def phi(n):
    return sum(1 for k in range(1, n + 1) if gcd(k, n) == 1)
cons = [n for n in range(3, 31) if phi(n) & (phi(n) - 1) == 0]
print("constructible n-gons, 3 ≤ n ≤ 30:", cons)
assert cons == [3, 4, 5, 6, 8, 10, 12, 15, 16, 17, 20, 24, 30]
# equivalently n = 2^k × distinct Fermat primes (3, 5, 17, 257, 65537)
FERMAT = [3, 5, 17, 257, 65537]
def gauss_form(n):
    while n % 2 == 0:
        n //= 2
    for p in FERMAT:
        if n % p == 0:
            n //= p
            if n % p == 0:
                return False
    return n == 1
assert all(gauss_form(n) == (n in cons) for n in range(3, 31))

# ---------------- polynomials over F_p, as tuples lowest degree first ----------------
def fp_trim(f):
    f = list(f)
    while len(f) > 1 and f[-1] == 0:
        f.pop()
    return f

def fp_mod(f, g, p):
    f = [c % p for c in f]; inv = pow(g[-1], p - 2, p)
    while len(f) >= len(g):
        c = f[-1] * inv % p; d = len(f) - len(g)
        for i, b in enumerate(g):
            f[i + d] = (f[i + d] - c * b) % p
        f.pop()
        while len(f) > 1 and f[-1] == 0:
            f.pop()
        if len(f) < len(g):
            break
    return fp_trim(f) if f else [0]

def fp_mul(f, g, p):
    h = [0] * (len(f) + len(g) - 1)
    for i, a in enumerate(f):
        for j, b in enumerate(g):
            h[i + j] = (h[i + j] + a * b) % p
    return fp_trim(h)

def monics(n, p):
    for low in product(range(p), repeat=n):
        yield list(low) + [1]

def irreducible(f, p):
    n = len(f) - 1
    for d in range(1, n // 2 + 1):
        for g in monics(d, p):
            if fp_mod(f, g, p) == [0]:
                return False
    return True

def mobius(n):
    r, m, q = 1, n, 2
    while q * q <= m:
        if m % q == 0:
            m //= q
            if m % q == 0:
                return 0
            r = -r
        q += 1
    return -r if m > 1 else r

def count_irred_formula(n, p):
    return sum(mobius(d) * p ** (n // d) for d in range(1, n + 1) if n % d == 0) // n

for p, N in [(2, 8), (3, 4), (5, 3)]:
    counts = [sum(irreducible(f, p) for f in monics(n, p)) for n in range(1, N + 1)]
    formula = [count_irred_formula(n, p) for n in range(1, N + 1)]
    print(f"monic irreducibles over F_{p}, degrees 1..{N}:", counts)
    assert counts == formula
assert [count_irred_formula(n, 2) for n in range(1, 9)] == [2, 1, 2, 3, 6, 9, 18, 30]

# ---- F_8 = F_2[x]/(x³ + x + 1) ----
f8 = [1, 1, 0, 1]
assert irreducible(f8, 2)
powers = [[1]]
for e in range(1, 8):
    powers.append(fp_mod(fp_mul(powers[-1], [0, 1], 2), f8, 2))
name = lambda v: " + ".join([["1", "α", "α²"][i] for i in range(len(v) - 1, -1, -1) if v[i]]) or "0"
print("powers of α in F_8:", [name(v) for v in powers[:7]])
assert powers[7] == [1] and all(powers[e] != [1] for e in range(1, 7))  # α has order 7
assert [name(v) for v in powers[:7]] == ["1", "α", "α²", "α + 1", "α² + α", "α² + α + 1", "α² + 1"]
# α³ · α⁵ = α⁸ = α, and (α + 1)(α² + α + 1) = α³ · α⁵ = α
assert fp_mod(fp_mul([1, 1], [1, 1, 1], 2), f8, 2) == [0, 1]
# x⁸ − x = x (x + 1)(x³ + x + 1)(x³ + x² + 1) over F_2
prod = [1]
for g in ([0, 1], [1, 1], [1, 1, 0, 1], [1, 0, 1, 1]):
    prod = fp_mul(prod, g, 2)
assert prod == [0, 1, 0, 0, 0, 0, 0, 0, 1]
print("x⁸ − x = x(x + 1)(x³ + x + 1)(x³ + x² + 1) over F_2")
# x^(p^n) − x is the product of the monic irreducibles of degree dividing n: degree count p^n = Σ_{d|n} d·N_d
for p, n in [(2, 4), (2, 6), (3, 2), (3, 3), (5, 2)]:
    assert sum(d * count_irred_formula(d, p) for d in range(1, n + 1) if n % d == 0) == p ** n

# ---- Frobenius and subfields ----
# In F_16 = F_2[x]/(x⁴ + x + 1), a ↦ a² is a bijection and fixes exactly F_2; a ↦ a⁴ fixes a copy of F_4.
f16 = [1, 1, 0, 0, 1]; assert irreducible(f16, 2)
elts = [list(v) for v in product(range(2), repeat=4)]
sq = lambda v: tuple(fp_trim(fp_mod(fp_mul(v, v, 2), f16, 2)) + [0] * 0)
norm = lambda v: tuple(fp_trim(v))
images = {sq(v) for v in elts}
assert len(images) == 16
fixed2 = [norm(v) for v in elts if sq(v) == norm(v)]
fixed4 = [norm(v) for v in elts if sq(sq(v)) == norm(v)]
print(f"F_16: Frobenius is a bijection; fixes {len(fixed2)} elements (F_2); its square fixes {len(fixed4)} (F_4)")
assert len(fixed2) == 2 and len(fixed4) == 4
# F_8 has no subfield of order 4: the elements fixed by a ↦ a⁴ in F_8 are just F_2 (a⁴ = a means a¹² ... here a^(4−1)=a³=1 or a=0)
e8 = [list(v) for v in product(range(2), repeat=3)]
sq8 = lambda v: tuple(fp_trim(fp_mod(fp_mul(v, v, 2), f8, 2)))
assert sum(sq8(sq8(v)) == tuple(fp_trim(v)) for v in e8) == 2
print("F_8 has no subfield with 4 elements (2 ∤ 3)")

# ---- primitive elements: φ(q − 1) of them ----
def order_mod(v, f, p, q):
    w, e = v, 1
    while fp_trim(w) != [1]:
        w = fp_mod(fp_mul(w, v, p), f, p); e += 1
        if e > q:
            return None
    return e
f9 = [1, 0, 1]  # x² + 1 over F_3 is irreducible (−1 is not a square mod 3)
assert irreducible(f9, 3)
els9 = [list(v) for v in product(range(3), repeat=2) if any(v)]
ords9 = [order_mod(v, f9, 3, 9) for v in els9]
print("orders in F_9* (via x² + 1):", sorted(ords9), "primitive:", ords9.count(8))
assert ords9.count(8) == phi(8) == 4
assert sum(order_mod(v, f8, 2, 8) == 7 for v in e8 if any(v)) == phi(7) == 6
# x² + 1 is irreducible but x is NOT primitive in F_3[x]/(x² + 1): x² = −1, so x has order 4
assert order_mod([0, 1], f9, 3, 9) == 4
# x² + x + 2 is primitive over F_3
assert irreducible([2, 1, 1], 3) and order_mod([0, 1], [2, 1, 1], 3, 9) == 8

# ---- AES: F_2[x]/(x⁸ + x⁴ + x³ + x + 1) ----
aes = [1, 1, 0, 1, 1, 0, 0, 0, 1]
assert irreducible(aes, 2)
o_x = order_mod([0, 1], aes, 2, 256); o_x1 = order_mod([1, 1], aes, 2, 256)
print(f"AES polynomial x⁸ + x⁴ + x³ + x + 1: irreducible; x has order {o_x}, x + 1 has order {o_x1}")
assert o_x == 51 and o_x1 == 255
# inverse of 0x53 is 0xCA (the worked example in FIPS-197)
def to_poly(b):
    return [(b >> i) & 1 for i in range(8)]
def to_byte(v):
    return sum(c << i for i, c in enumerate(v))
assert to_byte(fp_mod(fp_mul(to_poly(0x53), to_poly(0xCA), 2), aes, 2)) == 1
print("in AES's field, 0x53 · 0xCA = 0x01")

# ---- degrees and towers ----
# [Q(∛2, ω) : Q] = 6: x² + x + 1 has no root in Q(∛2) ⊂ R, so the tower is 3 · 2
# [Q(∜2) : Q] = 4 = [Q(∜2) : Q(√2)] · [Q(√2) : Q] = 2 · 2; x⁴ − 2 is Eisenstein at 2
print("towers: [Q(∛2, ω) : Q] = 3·2 = 6; [Q(∜2) : Q] = 2·2 = 4")
# ∛2 ∉ Q(√2): 3 does not divide 2. And √2 ∉ Q(∛2): 2 does not divide 3.
print("all checks passed")

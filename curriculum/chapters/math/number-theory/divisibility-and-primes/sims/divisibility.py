"""Divisibility, primes and the Euclidean algorithm: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/number-theory/divisibility-and-primes/sims/divisibility.py
"""

from math import gcd, log, sqrt, isqrt, prod

import numpy as np


def euclid_steps(a, b):
    steps = []
    while b:
        q, r = divmod(a, b)
        steps.append((a, q, b, r))
        a, b = b, r
    return a, steps


def ext_gcd(a, b):
    """Return (g, x, y) with a x + b y = g = gcd(a, b)."""
    x0, x1, y0, y1 = 1, 0, 0, 1
    while b:
        q, a, b = a // b, b, a % b
        x0, x1 = x1, x0 - q * x1
        y0, y1 = y1, y0 - q * y1
    return a, x0, y0


print("1. Euclid on (84, 30)")
g, steps = euclid_steps(84, 30)
for a, q, b, r in steps:
    print(f"   {a} = {q}·{b} + {r}")
g, x, y = ext_gcd(84, 30)
print(f"   gcd = {g}; Bézout: 84·({x}) + 30·({y}) = {84 * x + 30 * y}")

print("\n2. Worst case: consecutive Fibonacci numbers")
F = [1, 1]
while len(F) < 30:
    F.append(F[-1] + F[-2])
phi = (1 + sqrt(5)) / 2
for a, b in [(89, 55), (F[25], F[24])]:
    g, s = euclid_steps(a, b)
    bound = log(b * sqrt(5)) / log(phi) - 1
    print(f"   ({a}, {b}): {len(s)} steps, all quotients 1 except the last: {[q for _, q, _, _ in s]}; Lamé-type bound log_φ(√5·b) − 1 = {bound:.2f}")
rng = np.random.default_rng(1)
pairs = rng.integers(1, 10**6, size=(20000, 2))
avg = np.mean([len(euclid_steps(int(max(p)), int(min(p)))[1]) for p in pairs])
print(f"   average steps on random pairs below 10^6: {avg:.2f};  Heilbronn–Porter constant 12 ln2/π² · ln N = {12 * log(2) / np.pi**2 * log(10**6):.2f}")

print("\n3. Bézout and linear Diophantine equations")
g, x, y = ext_gcd(12, 42)
print(f"   gcd(12, 42) = {g} = 12·({x}) + 42·({y})")
print(f"   12x + 42y = 30: particular solution x = {x * 5}, y = {y * 5}; general x = {x * 5} + 7t, y = {y * 5} − 2t")
print("   check t = 1:", 12 * (x * 5 + 7) + 42 * (y * 5 - 2))
print("   12x + 42y = 20 solvable?", 20 % g == 0)
# smallest positive value of 84x + 30y over a box of x, y
vals = {84 * x + 30 * y for x in range(-20, 21) for y in range(-20, 21)}
print("   smallest positive 84x + 30y:", min(v for v in vals if v > 0))
# Chicken McNugget: largest n not of the form 6a + 9b + 20c? and two-coin Frobenius ab - a - b
a, b = 5, 7
rep = {a * i + b * j for i in range(30) for j in range(30)}
print(f"   largest n not 5i + 7j with i, j ≥ 0: {max(n for n in range(200) if n not in rep)} = 5·7 − 5 − 7 = {a * b - a - b}")

print("\n4. Unique factorisation, and where it fails")


def factor(n):
    f, p = {}, 2
    while p * p <= n:
        while n % p == 0:
            f[p] = f.get(p, 0) + 1
            n //= p
        p += 1
    if n > 1:
        f[n] = f.get(n, 0) + 1
    return f


for n in (360, 1001, 2**10 - 1, 9999991, 600851475143):
    print(f"   {n} = " + " · ".join(f"{p}^{e}" if e > 1 else str(p) for p, e in factor(n).items()))
# gcd and lcm from exponents
a, b = 360, 84
fa, fb = factor(a), factor(b)
ps = set(fa) | set(fb)
G = prod(p ** min(fa.get(p, 0), fb.get(p, 0)) for p in ps)
Lc = prod(p ** max(fa.get(p, 0), fb.get(p, 0)) for p in ps)
print(f"   gcd(360, 84) = {G} (= {gcd(a, b)}), lcm = {Lc}, gcd·lcm = {G * Lc} = 360·84 = {a * b}")
# Hilbert's monoid 1 mod 4: 441 = 9·49 = 21·21, and 9, 21, 49 are "primes" there
H = [n for n in range(1, 500) if n % 4 == 1]
irr = [n for n in H if n > 1 and not any(n % d == 0 and (n // d) % 4 == 1 and 1 < d < n for d in H)]
print("   in {1, 5, 9, 13, …}: 9, 21, 49 irreducible:", all(v in irr for v in (9, 21, 49)), "; 441 = 9·49 = 21·21")

print("\n5. Primes")
N = 10**7
sieve = np.ones(N + 1, dtype=bool)
sieve[:2] = False
for p in range(2, isqrt(N) + 1):
    if sieve[p]:
        sieve[p * p::p] = False
primes = np.flatnonzero(sieve)
for k in range(1, 8):
    x = 10**k
    pi = int(np.searchsorted(primes, x, side="right"))
    print(f"   π(10^{k}) = {pi:>8,}   x/ln x = {x / log(x):>11,.0f}   ratio {pi / (x / log(x)):.4f}")
# Euclid numbers p# + 1
pr = [int(p) for p in primes[:8]]
for k in range(1, 8):
    E = prod(pr[:k]) + 1
    print(f"   {'·'.join(map(str, pr[:k]))} + 1 = {E}  factors: {factor(E)}")
gaps = np.diff(primes)
i = int(np.argmax(gaps))
print(f"   largest prime gap below 10^7: {gaps[i]} after {primes[i]}")
# a run of 10 composites: 11! + 2, ..., 11! + 11
from math import factorial
start = factorial(11) + 2
print("   11! + 2 … 11! + 11 all composite:", all(not sieve[start + j] if start + j <= N else factor(start + j) != {start + j: 1} for j in range(10)))
print("   twin primes below 10^7:", int(np.sum(gaps == 2)))
mod4 = primes[primes > 2] % 4
print(f"   primes < 10^7 that are 1 mod 4: {int(np.sum(mod4 == 1)):,}; 3 mod 4: {int(np.sum(mod4 == 3)):,}")
print(f"   sum of 1/p for p < 10^7: {np.sum(1.0 / primes):.4f};  ln ln 10^7 + 0.2615 (Mertens) = {log(log(N)) + 0.2615:.4f}")

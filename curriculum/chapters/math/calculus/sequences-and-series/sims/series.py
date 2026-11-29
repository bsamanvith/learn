"""Sequences and series: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/calculus/sequences-and-series/sims/series.py
"""

import math

import numpy as np

# Hook: the harmonic series grows like log n.
g = 0.5772156649015329
for n in (10, 1000, 10**6):
    H = math.fsum(1 / k for k in range(1, n + 1))
    print(f"hook: H_{n} = {H:.5f}, log n + gamma = {math.log(n) + g:.5f}")
print(f"      H_n > 100 needs n about e^(100 - gamma) = {math.exp(100 - g):.3e}")

# (a) (1 + 1/n)^n increases to e.
for n in (1, 10, 100, 1000, 10**6):
    print(f"(a) (1 + 1/{n})^{n} = {(1 + 1 / n) ** n:.6f}")
print(f"    e = {math.e:.6f}")

# (b) Geometric series and discounting.
for gam in (0.9, 0.99):
    T = math.ceil(math.log(0.01) / math.log(gam))
    print(f"(b) gamma = {gam}: sum gamma^t = {1 / (1 - gam):.0f}; weight below 1% after t = {T} (gamma^T = {gam**T:.4f}); gamma^100 = {gam**100:.4f}")
print(f"    0.999... = 9/10 / (1 - 1/10) = {0.9 / (1 - 0.1):.1f}; repeating 0.1212... = 12/99 = {12 / 99:.6f}")

# (c) p-series and the integral test.
S = math.fsum(1 / k**2 for k in range(1, 1001))
print(f"\n(c) sum_(k<=1000) 1/k^2 = {S:.6f}, pi^2/6 = {math.pi**2 / 6:.6f}, gap {math.pi**2 / 6 - S:.6f} (integral bounds 1/1001 = {1 / 1001:.6f} and 1/1000)")
print(f"    sum k/2^k = {math.fsum(k / 2**k for k in range(1, 200)):.6f}; ratio test limit 1/2")
print(f"    sum 1/k! = {math.fsum(1 / math.factorial(k) for k in range(0, 30)):.6f}")
print(f"    sum 1/(k(k + 1)) telescopes: partial sum at 100 = {math.fsum(1 / (k * (k + 1)) for k in range(1, 101)):.6f} = 1 - 1/101")
print(f"    sum k^2/3^k = {math.fsum(k * k / 3**k for k in range(1, 200)):.6f}")

# (d) Alternating harmonic and a rearrangement.
A = math.fsum((-1) ** (k + 1) / k for k in range(1, 10**6 + 1))
print(f"\n(d) alternating harmonic, 10^6 terms: {A:.7f}, log 2 = {math.log(2):.7f}, error {math.log(2) - A:.2e} (bound 1/(n + 1) = {1 / (10**6 + 1):.1e})")
# Two positive terms, then one negative: sum = (3/2) log 2.
pos = (1 / k for k in range(1, 10**7, 2))
neg = (1 / k for k in range(2, 10**7, 2))
s, terms = 0.0, 0
for _ in range(300_000):
    s += next(pos) + next(pos) - next(neg)
print(f"    two up, one down: {s:.6f}, (3/2) log 2 = {1.5 * math.log(2):.6f}")
# Greedy rearrangement towards any target.
def rearrange(target, n):
    p, q, s = 1, 2, 0.0
    for _ in range(n):
        if s <= target:
            s += 1 / p
            p += 2
        else:
            s -= 1 / q
            q += 2
    return s
for t in (0.0, 2.0, -1.0, math.pi):
    print(f"    greedy rearrangement to {t:.4f}: after 10^5 terms {rearrange(t, 10**5):.5f}")

# (e) Power series.
x = 0.5
print(f"\n(e) sum x^k/k at x = 0.5: {math.fsum(x**k / k for k in range(1, 200)):.6f} = -log(1 - x) = {-math.log(1 - x):.6f}")
print(f"    sum k x^(k-1) at 0.5: {math.fsum(k * x ** (k - 1) for k in range(1, 200)):.6f} = 1/(1 - x)^2 = {1 / (1 - x) ** 2:.6f}")
print(f"    radius of sum k! x^k: 0; of sum x^k / k!: infinity; of sum 2^k x^k: 1/2")

# Faded example: sum 1/(k^2 + k) and sum (2^k + 3^k)/5^k.
print(f"\nfaded: sum (2^k + 3^k)/5^k from k = 0: {math.fsum((2**k + 3**k) / 5**k for k in range(0, 200)):.6f} = 5/3 + 5/2 = {5 / 3 + 5 / 2:.6f}")

# Exercises.
S4 = math.fsum(1 / (k * math.log(k) ** 2) for k in range(2, 10**6))
print(f"\nSS.4: sum 1/(k (log k)^2) from 2, 10^6 terms: {S4:.4f}; tail about 1/log(10^6) = {1 / math.log(10**6):.4f}, so the sum is about {S4 + 1 / math.log(10**6):.3f}")
print(f"SS.6: sum (-1)^k/sqrt(k+1) from 0, 10^6 terms: {math.fsum((-1) ** k / math.sqrt(k + 1) for k in range(10**6)):.4f}")
print(f"SS.7: radius of sum k^2 x^k / 2^k: 2; sum x^k/(k 3^k): 3")
gam, r = 0.95, 2.0
print(f"SS.9: reward 2 forever at gamma = 0.95: return {r / (1 - gam):.0f}; truncated at T = 100: {r * (1 - gam**100) / (1 - gam):.3f}")
print(f"SS.12: Basel partial sums with the Euler-Maclaurin tail correction: S_100 + 1/100 - 1/(2 100^2) = {math.fsum(1 / k**2 for k in range(1, 101)) + 1 / 100 - 1 / 20000:.8f}, pi^2/6 = {math.pi**2 / 6:.8f}")
print(f"SS.13: sqrt(2) by a_(n+1) = (a_n + 2/a_n)/2 from 1:", end=" ")
a = 1.0
for _ in range(5):
    a = (a + 2 / a) / 2
    print(f"{a:.10f}", end=" ")
print()
# Fixed point of cos: a_(n+1) = cos a_n.
a = 1.0
for _ in range(100):
    a = math.cos(a)
print(f"SS.14 iterate cos: {a:.7f}")

"""Generating functions: numbers quoted in the tour and text. Run: python3 genfun.py"""
from fractions import Fraction
from math import comb, factorial, sqrt, pi, exp, e, log
import numpy as np

def mul(a, b, N):
    """Product of two power series, truncated to degree N (lists of exact integers or Fractions)."""
    c = [0] * (N + 1)
    for i, ai in enumerate(a[:N + 1]):
        if ai:
            for j, bj in enumerate(b[:N + 1 - i]): c[i + j] += ai * bj
    return c

# 1. Change for a dollar: coefficient of x^100 in prod 1/(1 - x^c).
def ways(n, coins):
    a = [1] + [0] * n
    for c in coins:                       # multiply by 1/(1 - x^c): a_k += a_{k-c}
        for k in range(c, n + 1): a[k] += a[k - c]
    return a
print("1. ways to change 100 cents with {1,5,10,25,50}:", ways(100, [1, 5, 10, 25, 50])[100],
      "| with {1,5,10,25}:", ways(100, [1, 5, 10, 25])[100], "| with {1,5,10,25,50,100}:", ways(100, [1, 5, 10, 25, 50, 100])[100])
w = ways(1000, [1, 2, 5])
print("   coins {1,2,5}: a_10 =", w[10], ", a_100 =", w[100], ", a_1000 =", w[1000], "; n^2/20 + 2n/5:",
      [round(n * n / 20 + 2 * n / 5, 2) for n in (10, 100, 1000)], "; a_n = round((n+4)^2/20) for all n <= 1000:",
      all(w[n] == round((n + 4) ** 2 / 20) for n in range(1001)))

# 2. Fibonacci from F(x) = x / (1 - x - x^2), and Binet.
phi, psi = (1 + sqrt(5)) / 2, (1 - sqrt(5)) / 2
f = [0, 1]
for _ in range(60): f.append(f[-1] + f[-2])
print("2. F_30 =", f[30], "; Binet phi^30/sqrt5 =", f"{phi ** 30 / sqrt(5):.4f}", "; F_60 =", f[60],
      "; singularities of x/(1-x-x^2):", f"{-psi:.6f}, {-phi:.6f}", "(1/phi =", f"{1 / phi:.6f})")

# 3. A two-term recurrence: a_n = 5 a_{n-1} - 6 a_{n-2}, a_0 = 0, a_1 = 1  ->  a_n = 3^n - 2^n.
a = [0, 1]
for n in range(2, 11): a.append(5 * a[-1] - 6 * a[-2])
print("3. a_n = 5a_{n-1} - 6a_{n-2}:", a, "; 3^n - 2^n:", [3 ** n - 2 ** n for n in range(11)])

# 4. Catalan numbers: C(x) = 1 + x C(x)^2  ->  C_n = binom(2n, n)/(n+1); asymptotics 4^n / (n^{3/2} sqrt(pi)).
N = 100
C = [1] + [0] * N
for n in range(1, N + 1): C[n] = sum(C[k] * C[n - 1 - k] for k in range(n))
assert all(C[n] == comb(2 * n, n) // (n + 1) for n in range(N + 1))
for n in (10, 20, 100):
    asy = 4 ** n / (n ** 1.5 * sqrt(pi))
    print(f"4. C_{n} = {C[n]}; 4^n/(n^1.5 sqrt pi) = {asy:.4g}; ratio {C[n] / asy:.4f}; with (1 - 9/(8n)): {C[n] / (asy * (1 - 9 / (8 * n))):.5f}")

# 5. Exponential generating functions: derangements e^{-x}/(1-x), Bell numbers exp(e^x - 1), involutions exp(x + x^2/2).
D = [1, 0]
for n in range(2, 21): D.append((n - 1) * (D[-1] + D[-2]))
print("5. derangements D_n:", D[:11], "; D_10 / 10! =", f"{D[10] / factorial(10):.10f}", "1/e =", f"{1 / e:.10f}",
      "; D_10 = round(10!/e)?", D[10] == round(factorial(10) / e))
def egf_coeffs(series, N):  # series: list of Fractions a_k (as coefficients of x^k); return n! [x^n]
    return [int(series[n] * factorial(n)) for n in range(N + 1)]
def exp_series(g, N):      # exp of a power series g with g[0] = 0, via h' = g' h
    h = [Fraction(1)] + [Fraction(0)] * N
    for n in range(1, N + 1):
        h[n] = sum(k * g[k] * h[n - k] for k in range(1, n + 1)) / n
    return h
M = 15
g = [Fraction(0)] + [Fraction(1, factorial(k)) for k in range(1, M + 1)]     # e^x - 1
bell = egf_coeffs(exp_series(g, M), M)
g2 = [Fraction(0), Fraction(1), Fraction(1, 2)] + [Fraction(0)] * (M - 2)  # x + x^2/2
inv = egf_coeffs(exp_series(g2, M), M)
print("   Bell numbers:", bell[:11], "; involutions:", inv[:11])
# Stirling numbers of the second kind from (e^x - 1)^k / k!
def stirling2(n, k):
    return sum((-1) ** (k - j) * comb(k, j) * j ** n for j in range(k + 1)) // factorial(k)
print("   S(10, k) for k = 1..10:", [stirling2(10, k) for k in range(1, 11)], "sum", sum(stirling2(10, k) for k in range(1, 11)))
# Cycles: permutations of n with all cycles of length <= 2 = involutions; the number of cycles of a random permutation
# has PGF prod (s + j)/(j+1)... mean H_n
n = 10
Hn = sum(1 / j for j in range(1, n + 1))
rng = np.random.default_rng(0)
cyc = []
for _ in range(20000):
    p = rng.permutation(n); seen = np.zeros(n, bool); c = 0
    for i in range(n):
        if not seen[i]:
            c += 1; j = i
            while not seen[j]: seen[j] = True; j = p[j]
    cyc.append(c)
print(f"   cycles of a random permutation of 10: mean {np.mean(cyc):.3f} (H_10 = {Hn:.3f})")

# 6. Probability generating functions. Three dice: [s^10] ((s + ... + s^6)/6)^3.
die = [0] + [1] * 6
three = mul(mul(die, die, 18), die, 18)
print("6. three dice: ways to total 10 =", three[10], "of 216; total 9:", three[9], "; mean via G'(1) =",
      sum(k * c for k, c in enumerate(three)) / 216, "; variance =",
      sum(k * k * c for k, c in enumerate(three)) / 216 - (sum(k * c for k, c in enumerate(three)) / 216) ** 2)
# Galton-Watson extinction with Poisson(m) offspring: q = G(q) = exp(m (q - 1)).
for m in (0.8, 1.5, 2.0):
    q = 0.0
    for _ in range(10000): q = exp(m * (q - 1))
    ext = 0; T = 20000
    for _ in range(T):
        z = 1
        for gen in range(60):
            if z == 0 or z > 2000: break
            z = rng.poisson(m * z)
        ext += z == 0
    print(f"   Galton-Watson Poisson({m}): extinction q = {q:.4f}; simulated {ext / T:.4f}")
# Derangements as a PGF fact: P(no fixed point) for n = 10 by simulation
fp = np.mean([not np.any(rng.permutation(10) == np.arange(10)) for _ in range(20000)])
print(f"   P(random permutation of 10 has no fixed point): simulated {fp:.4f}, exact {D[10] / factorial(10):.4f}")

# 7. Integer partitions: prod 1/(1 - x^k); Hardy-Ramanujan exp(pi sqrt(2n/3)) / (4 n sqrt 3).
P = ways(1000, list(range(1, 1001)))
for n in (10, 100, 200, 1000):
    hr = exp(pi * sqrt(2 * n / 3)) / (4 * n * sqrt(3))
    print(f"7. p({n}) = {P[n]}; Hardy-Ramanujan {hr:.4e}; ratio {P[n] / hr:.4f}")
# partitions into distinct parts = partitions into odd parts (Euler)
dist = [1] + [0] * 50
for k in range(1, 51):
    for n in range(50, k - 1, -1): dist[n] += dist[n - k]
odd = ways(50, list(range(1, 51, 2)))
print("   distinct-part partitions of 1..12:", dist[1:13], "; odd-part:", odd[1:13], "; equal up to 50:", dist == odd)

# 8. Growth rate from the nearest singularity: compositions with parts in {1, 2, 3} (tribonacci) and strings without 00.
T3 = [1, 1, 2]
for n in range(3, 41): T3.append(T3[-1] + T3[-2] + T3[-3])
r = np.roots([1, 1, 1, -1]).real                 # 1 - x - x^2 - x^3 = 0  ->  x^3 + x^2 + x - 1 = 0
rho = min(abs(z) for z in np.roots([1, 1, 1, -1]))
print(f"8. compositions into 1,2,3: a_40/a_39 = {T3[40] / T3[39]:.6f}; 1/rho = {1 / rho:.6f} (rho = {rho:.6f})")
# A random walk return generating function: P(first return at 2n) has GF 1 - sqrt(1 - s^2); the sqrt singularity at s = 1
# makes returns certain but with infinite mean.
u = [comb(2 * n, n) / 4 ** n for n in range(0, 2001)]
print(f"   simple random walk: P(at 0 at time 2n) ~ 1/sqrt(pi n): n=1000 {u[1000]:.6f} vs {1 / sqrt(pi * 1000):.6f}")

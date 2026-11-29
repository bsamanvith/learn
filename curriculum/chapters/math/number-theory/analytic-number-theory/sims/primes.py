"""Analytic number theory: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/number-theory/analytic-number-theory/sims/primes.py
"""

import cmath, math
from fractions import Fraction as Fr

N = 10 ** 6
spf = list(range(N + 1))
for i in range(2, int(N ** 0.5) + 1):
    if spf[i] == i:
        for j in range(i * i, N + 1, i):
            if spf[j] == j: spf[j] = i
is_p = lambda n: n >= 2 and spf[n] == n
P = [p for p in range(2, N + 1) if spf[p] == p]

# ---- prime counts, theta and psi ----
pi = {10 ** k: sum(1 for p in P if p <= 10 ** k) for k in range(1, 7)}
assert [pi[10 ** k] for k in range(1, 7)] == [4, 25, 168, 1229, 9592, 78498]
theta_ = [0.0] * (N + 1); psi_ = [0.0] * (N + 1)
for n in range(2, N + 1):
    p = spf[n]; m = n
    while m % p == 0: m //= p
    theta_[n] = theta_[n - 1] + (math.log(n) if p == n else 0)
    psi_[n] = psi_[n - 1] + (math.log(p) if m == 1 else 0)

# Chebyshev: theta(x) < x log 4 (from the middle binomial coefficient), and the explicit Chebyshev constants
assert all(theta_[x] < x * math.log(4) for x in range(2, N + 1, 97))
A = math.log(2 ** 0.5 * 3 ** (1 / 3) * 5 ** 0.2 / 30 ** (1 / 30))
assert abs(A - 0.92129) < 1e-5
for x in range(100, N + 1, 991):
    assert A * x - 2.5 * math.log(x) - 1 < psi_[x] < 1.2 * A * x + 3 / (4 * math.log(6)) * math.log(x) ** 2 + 1.25 * math.log(x) + 1
print(f"Chebyshev: A = {A:.5f}; {A:.4f} x - O(log x) < psi(x) < {1.2 * A:.4f} x + O(log^2 x) for 100 <= x <= 10^6")
# C(2n, n) >= 4^n / (2n + 1), and every prime in (n, 2n] divides it
for n in (10, 50, 200):
    c = math.comb(2 * n, n)
    assert c * (2 * n + 1) >= 4 ** n and all(c % p == 0 for p in P if n < p <= 2 * n)
# Bertrand: a prime in (n, 2n] for every n up to 5 * 10^5
nxt = [0] * (N + 2); q = None
for n in range(N, 0, -1):
    if is_p(n + 1) if n + 1 <= N else False: q = n + 1
    nxt[n] = q
assert all(nxt[n] is not None and nxt[n] <= 2 * n for n in range(1, N // 2))
# psi(x) - theta(x) = theta(x^(1/2)) + theta(x^(1/3)) + ... is O(sqrt x)
for x in (10 ** 4, 10 ** 5, 10 ** 6):
    extra = sum(theta_[int(round(x ** (1 / k)) if round(x ** (1 / k)) ** k <= x else int(x ** (1 / k)))] for k in range(2, 21))
    assert abs(psi_[x] - theta_[x] - extra) < 1e-6 and extra < 1.5 * math.sqrt(x)
print("pi(10^k) for k = 1..6:", [pi[10 ** k] for k in range(1, 7)], f"; psi(10^6) = {psi_[N]:.1f}")

# ---- Euler products and Mertens ----
def euler_prod(s, bound=N): return math.prod(1 / (1 - p ** -s) for p in P if p <= bound)
assert abs(euler_prod(2) - math.pi ** 2 / 6) < 1e-6 and abs(euler_prod(3) - 1.2020569031595942) < 1e-9
M = sum(1 / p for p in P) - math.log(math.log(N))
assert abs(M - 0.2614972128) < 2e-3, M
mert3 = math.prod(1 - 1 / p for p in P) * math.log(N)
assert abs(mert3 - math.exp(-0.5772156649)) < 2e-3
# sum over primes of 1/p diverges like log log x; the partial sum up to 10^6 is only about 2.89
assert 2.88 < sum(1 / p for p in P) < 2.89
print(f"Euler products: zeta(2), zeta(3) to 1e-6; Mertens constant ~ {M:.4f}, prod(1-1/p) log x ~ {mert3:.4f}")

# ---- the prime number theorem, numerically ----
def li(x):  # Ramanujan's series for li(x) = PV integral_0^x dt / log t
    g = 0.5772156649015329; lx = math.log(x); s = 0; term = 1; ins = 0
    for n in range(1, 200):
        term *= lx / n
        if (n - 1) % 2 == 0: ins += 1 / n
        s += (-1) ** (n - 1) * term / 2 ** (n - 1) * ins
    return g + math.log(lx) + math.sqrt(x) * s
assert abs(li(10 ** 6) - 78627.549) < 0.01 and abs(li(2) - 1.045163780) < 1e-8
ratios = [(x, pi[x] * math.log(x) / x, pi[x] / li(x)) for x in sorted(pi)]
assert abs(ratios[-1][1] - 1.0844) < 1e-3 and abs(ratios[-1][2] - 0.99836) < 1e-4
assert abs(psi_[N] / N - 1) < 2e-3
print("pi(x) log x / x and pi(x)/li(x) at 10^6:", round(ratios[-1][1], 4), round(ratios[-1][2], 5))

# ---- zeta and its first 30 zeros (Euler-Maclaurin + Hardy's Z) ----
def bern(n):
    B = [Fr(1)]
    for m in range(1, n + 1): B.append(-sum(math.comb(m + 1, k) * B[k] for k in range(m)) / Fr(m + 1))
    return B
BB = bern(40)
def zeta(s, Nt=60, Mt=16):
    tot = sum(n ** -s for n in range(1, Nt)) + Nt ** (1 - s) / (s - 1) + Nt ** -s / 2
    fac = s; tp = Nt ** (-s - 1)
    for k in range(1, Mt + 1):
        tot += float(BB[2 * k]) / math.factorial(2 * k) * fac * tp
        fac *= (s + 2 * k - 1) * (s + 2 * k); tp /= Nt * Nt
    return tot
def theta(t):
    z = 0.25 + 0.5j * t; acc = 0; sh = 0
    while abs(z + sh) < 30: acc += cmath.log(z + sh); sh += 1
    w = z + sh
    lg = (w - 0.5) * cmath.log(w) - w + 0.5 * math.log(2 * math.pi) + 1 / (12 * w) - 1 / (360 * w ** 3) + 1 / (1260 * w ** 5) - acc
    return lg.imag - t / 2 * math.log(math.pi)
Z = lambda t: (cmath.exp(1j * theta(t)) * zeta(0.5 + 1j * t)).real
ZZ = [14.134725, 21.022040, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073, 48.005151, 49.773832,
      52.970321, 56.446248, 59.347044, 60.831779, 65.112544, 67.079811, 69.546402, 72.067158, 75.704691, 77.144840,
      79.337375, 82.910381, 84.735493, 87.425275, 88.809111, 92.491899, 94.651344, 95.870634, 98.831194, 101.317851]
for g in ZZ:
    a, b = g - 1e-5, g + 1e-5
    assert Z(a) * Z(b) < 0, g          # a sign change within 1e-5 of each listed ordinate
# and there are no others below 102: count sign changes on a fine grid
ts = [10 + 0.02 * i for i in range(int(92 / 0.02))]
signs = [Z(t) > 0 for t in ts]
assert sum(1 for u, v in zip(signs, signs[1:]) if u != v) == 30
print("30 zeros of zeta on the critical line below t = 102, each to 1e-5")

# ---- the explicit formula for psi with the first 30 pairs of zeros ----
def psi_explicit(x, nz):
    lx, r = math.log(x), math.sqrt(x)
    s = x - math.log(2 * math.pi) - 0.5 * math.log(1 - x ** -2)
    for g in ZZ[:nz]: s -= 2 * r * (0.5 * math.cos(g * lx) + g * math.sin(g * lx)) / (0.25 + g * g)
    return s
errs = [abs(psi_explicit(x + 0.5, 30) - psi_[x]) for x in range(10, 101)]
errs0 = [abs(psi_explicit(x + 0.5, 0) - psi_[x]) for x in range(10, 101)]
assert max(errs) < 2.0 and sum(errs) < 0.5 * sum(errs0), (max(errs), sum(errs), sum(errs0))
print(f"explicit formula with 30 zero pairs: mean |error| on [10, 100] = {sum(errs) / len(errs):.3f} (with none: {sum(errs0) / len(errs0):.3f})")

# ---- Dirichlet: primes in progressions ----
def race(q, x):
    cls = [a for a in range(1, q) if math.gcd(a, q) == 1]
    return {a: sum(1 for p in P if p <= x and p % q == a) for a in cls}
r4 = race(4, N); r3 = race(3, N)
assert r4 == {1: 39175, 3: 39322} and r3 == {1: 39231, 2: 39266}
r10 = race(10, N); assert sum(r10.values()) == pi[N] - 2 and max(r10.values()) / min(r10.values()) < 1.01
# Chebyshev's bias mod 4: 3 mod 4 leads for all x < 26861, and 26861 is the first lead change
lead = 0; first = None
for p in P:
    if p % 4 == 1: lead += 1
    elif p % 4 == 3: lead -= 1
    if lead > 0 and first is None: first = p
assert first == 26861
# L(1, chi_4) = 1 - 1/3 + 1/5 - ... = pi/4 != 0, and L(1, chi_3) = pi / (3 sqrt 3)
L4 = sum((-1) ** k / (2 * k + 1) for k in range(10 ** 6)); assert abs(L4 - math.pi / 4) < 1e-6
chi3 = lambda n: 0 if n % 3 == 0 else (1 if n % 3 == 1 else -1)
L3 = sum(chi3(n) / n for n in range(1, 3 * 10 ** 6 + 1)); assert abs(L3 - math.pi / (3 * math.sqrt(3))) < 1e-6
# the Euler product for L(s, chi_4) at s = 2 matches Catalan's constant
assert abs(math.prod(1 / (1 - (1 if p % 4 == 1 else -1) / p ** 2) for p in P if p > 2) - 0.9159655941772190) < 1e-6
print(f"mod 4 up to 10^6: {r4}; 1 mod 4 first leads at p = {first}; L(1, chi_4) = pi/4")

print("all checks passed")

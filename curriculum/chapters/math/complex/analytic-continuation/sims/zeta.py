"""Analytic continuation and the zeta function: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/complex/analytic-continuation/sims/zeta.py
"""

import cmath, math
from fractions import Fraction as Fr

# ---- Bernoulli numbers B_0..B_30 exactly, from sum_{k<m+1} C(m+1, k) B_k = 0 ----
def bernoulli(N):
    B = [Fr(1)]
    for m in range(1, N + 1):
        B.append(-sum(math.comb(m + 1, k) * B[k] for k in range(m)) / Fr(m + 1))
    return B
B = bernoulli(30)
assert B[1] == Fr(-1, 2) and B[2] == Fr(1, 6) and B[4] == Fr(-1, 30) and B[12] == Fr(-691, 2730)

# ---- zeta by Euler-Maclaurin: valid for every s != 1 with Re s > 1 - 2M - ... ----
def zeta(s, N=None, M=12):
    s = complex(s)
    if N is None: N = 20 if s.real > -1 else 4   # few explicit terms for Re s < 0: the sum n^{-s} then grows, and cancellation would cost digits
    if s == 1: raise ZeroDivisionError
    tot = sum(n ** -s for n in range(1, N))
    tot += N ** (1 - s) / (s - 1) + N ** -s / 2
    fac = s; term_pow = N ** (-s - 1)
    for k in range(1, M + 1):
        tot += float(B[2 * k]) / math.factorial(2 * k) * fac * term_pow
        fac *= (s + 2 * k - 1) * (s + 2 * k); term_pow /= N * N
    return tot

close = lambda a, b, e=1e-10: abs(a - b) < e
assert close(zeta(2), math.pi ** 2 / 6) and close(zeta(4), math.pi ** 4 / 90)
assert close(zeta(0), -0.5) and close(zeta(-1), -1 / 12) and close(zeta(-3), 1 / 120)
assert all(abs(zeta(-2 * k)) < 1e-9 for k in range(1, 6)), "trivial zeros"
# zeta(1 - 2k) = -B_2k / 2k
for k in range(1, 6): assert close(zeta(1 - 2 * k), -float(B[2 * k]) / (2 * k), 1e-8)
# zeta(2k) = (-1)^{k+1} B_2k (2 pi)^{2k} / (2 (2k)!)
for k in range(1, 6): assert close(zeta(2 * k), (-1) ** (k + 1) * float(B[2 * k]) * (2 * math.pi) ** (2 * k) / (2 * math.factorial(2 * k)), 1e-9)
# near the pole: zeta(s) - 1/(s-1) -> Euler's gamma
s1 = 1 + 1e-6; assert close(zeta(s1) - 1 / (s1 - 1), 0.5772156649, 1e-5)

# ---- Euler product at s = 2 ----
def primes(n):
    sv = bytearray([1]) * (n + 1); sv[0] = sv[1] = 0
    for i in range(2, int(n ** 0.5) + 1):
        if sv[i]: sv[i * i::i] = bytearray(len(sv[i * i::i]))
    return [i for i in range(n + 1) if sv[i]]
P = primes(100000)
prod = 1.0
for p in P: prod *= 1 / (1 - p ** -2)
assert abs(prod - math.pi ** 2 / 6) < 1e-5
# the product over primes up to 7 at s = 2
prod7 = 1.0
for p in (2, 3, 5, 7): prod7 *= 1 / (1 - p ** -2)
print("Euler product over 2, 3, 5, 7 at s = 2:", round(prod7, 4), " zeta(2) =", round(math.pi ** 2 / 6, 4))
assert abs(prod7 - 1.5951) < 1e-4

# ---- the eta function and the alternating series continuation ----
def eta_partial(s, n): return sum((-1) ** (k + 1) * k ** -s for k in range(1, n + 1))
s = 0.5 + 3j
# average of consecutive partial sums converges faster
e = (eta_partial(s, 200000) + eta_partial(s, 200001)) / 2
assert abs(e - (1 - 2 ** (1 - s)) * zeta(s)) < 1e-4
assert close((1 - 2 ** (1 - 0.5)) * zeta(0.5), eta_partial(0.5, 10 ** 6) + 0.5 * (10 ** 6 + 1) ** -0.5 * (-1) ** (10 ** 6 + 2), 1e-5)
assert close(zeta(0.5), -1.4603545088, 1e-9)

# ---- Gamma by Lanczos, and the functional equation ----
G_ = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
      12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]
def gamma(z):
    z = complex(z)
    if z.real < 0.5: return math.pi / (cmath.sin(math.pi * z) * gamma(1 - z))
    z -= 1; x = G_[0]
    for i in range(1, 9): x += G_[i] / (z + i)
    t = z + 7.5
    return math.sqrt(2 * math.pi) * t ** (z + 0.5) * cmath.exp(-t) * x
assert close(gamma(5), 24) and close(gamma(0.5), math.sqrt(math.pi))
for s in (0.3 + 2j, -1.7 + 0.5j, 2.5 - 7j, 0.5 + 14j):
    lhs = zeta(s)
    rhs = 2 ** s * math.pi ** (s - 1) * cmath.sin(math.pi * s / 2) * gamma(1 - s) * zeta(1 - s)
    assert abs(lhs - rhs) < 1e-6 * max(1, abs(lhs)), (s, lhs, rhs)
# the completed zeta xi(s) = 1/2 s (s-1) pi^{-s/2} Gamma(s/2) zeta(s) is symmetric
xi = lambda s: 0.5 * s * (s - 1) * math.pi ** (-s / 2) * gamma(s / 2) * zeta(s)
for s in (0.3 + 2j, 0.8 + 10j, 2.0 + 1j): assert abs(xi(s) - xi(1 - s)) < 1e-9 * abs(xi(s))

# ---- the nontrivial zeros: Hardy's Z(t) = e^{i theta(t)} zeta(1/2 + it) is real; count sign changes ----
def theta(t):  # Riemann-Siegel theta, from log Gamma: Im log Gamma(1/4 + it/2) - (t/2) log pi
    z = 0.25 + 0.5j * t
    # log Gamma via shift to large argument + Stirling
    shift = 0
    acc = 0
    while abs(z + shift) < 20: acc += cmath.log(z + shift); shift += 1
    w = z + shift
    lg = (w - 0.5) * cmath.log(w) - w + 0.5 * math.log(2 * math.pi) + 1 / (12 * w) - 1 / (360 * w ** 3) + 1 / (1260 * w ** 5)
    lg -= acc
    # branch: unwrap imaginary part continuously by integrating digamma would be exact; Stirling sum is already continuous in t
    return lg.imag - t / 2 * math.log(math.pi)
def Z(t): return (cmath.exp(1j * theta(t)) * zeta(0.5 + 1j * t))
for t in (5, 14, 20, 33.3, 47):
    assert abs(Z(t).imag) < 1e-8, (t, Z(t))
zeros = []
ts = [i / 200 for i in range(200, 50 * 200 + 1)]
prev = Z(ts[0]).real
for a, b in zip(ts, ts[1:]):
    zb = Z(b).real
    if prev * zb < 0:
        lo, hi = a, b
        for _ in range(50):
            mid = (lo + hi) / 2
            if Z(lo).real * Z(mid).real <= 0: hi = mid
            else: lo = mid
        zeros.append((lo + hi) / 2)
    prev = zb
print("zeros on the critical line with 0 < t < 50:", [round(z, 6) for z in zeros])
known = [14.134725, 21.022040, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073, 48.005151, 49.773832]
assert len(zeros) == 10 and all(abs(a - b) < 1e-5 for a, b in zip(zeros, known))
assert abs(zeta(0.5 + 1j * zeros[0])) < 1e-9
# Riemann-von Mangoldt: N(T) ~ T/2pi log(T/2pi e) + 7/8
NT = lambda T: T / (2 * math.pi) * math.log(T / (2 * math.pi * math.e)) + 7 / 8
assert abs(NT(50) - 10) < 1 and abs(NT(100) - 29) < 0.1   # N(100) = 29 is the known count
# off the line there are no zeros nearby: |zeta(0.75 + it)| stays away from 0 for t in [10, 50]
assert min(abs(zeta(0.75 + 1j * (10 + i / 20))) for i in range(800)) > 0.1

# ---- analytic continuation of log along a circle: re-expand the power series disc by disc ----
def log_series_at(c, w, terms=80):
    # log(c + h) = log c + sum (-1)^{n+1} (h/c)^n / n, with the branch carried in log c
    h = (w - c) / c
    return sum((-1) ** (n + 1) * h ** n / n for n in range(1, terms))
val = 0j; c = 1 + 0j
steps = 16
for k in range(1, steps + 1):
    w = cmath.exp(2j * math.pi * k / steps)
    val += log_series_at(c, w); c = w
assert abs(val - 2j * math.pi) < 1e-9, val
# for sqrt: going round once multiplies by -1
def sqrt_series_at(c, w, terms=80):
    h = (w - c) / c; tot, coef = 0, 1
    for n in range(terms): tot += coef * h ** n; coef *= (0.5 - n) / (n + 1)
    return tot   # sqrt(w) = sqrt(c) * this
r = 1 + 0j; c = 1 + 0j
for k in range(1, steps + 1):
    w = cmath.exp(2j * math.pi * k / steps); r *= sqrt_series_at(c, w); c = w
assert abs(r + 1) < 1e-9
# 1/(1-z): the geometric series at 0 has radius 1; re-expanding at -1/2 gives radius 3/2 and reaches z = -1.8
def geo_at(c, w, terms=400):  # 1/(1-w) = sum (w-c)^n / (1-c)^{n+1}
    return sum((w - c) ** n / (1 - c) ** (n + 1) for n in range(terms))
assert abs(geo_at(-0.5, -1.8) - 1 / 2.8) < 1e-9

# ---- the identity theorem: sin^2 + cos^2 - 1 vanishes on the reals, so everywhere ----
for z in (1 + 2j, -3 + 0.5j, 0.1 - 4j): assert abs(cmath.sin(z) ** 2 + cmath.cos(z) ** 2 - 1) < 1e-9
# a non-example: exp(-1/x^2) is smooth with all derivatives 0 at 0 but not analytic; sin(1/z) has zeros 1/(k pi) accumulating at 0, which is not in its domain
zs = [1 / (k * math.pi) for k in range(1, 50)]
assert all(abs(math.sin(1 / z)) < 1e-9 for z in zs)

# ---- exercise checks ----
assert close(zeta(-5), -1 / 252) and close(zeta(6), math.pi ** 6 / 945)
# ZC.7: sum of 1/n^2 over odd n is (1 - 1/4) zeta(2) = pi^2/8
assert close(sum(1 / n ** 2 for n in range(1, 2000001, 2)), math.pi ** 2 / 8, 1e-6)
print("all checks passed")

"""Modes of convergence: numbers quoted in the chapter.

1. The typewriter sequence: in probability (and in L^p) to 0, but not almost surely.
2. The escaping spike n·1(U < 1/n): almost surely to 0, but E X_n = 1 for every n.
3. Borel-Cantelli: independent events with P(A_n) = n^-s, finitely or infinitely many.
4. Records: P(record at n) = 1/n, independent, so infinitely many records (second Borel-Cantelli).
5. Maximum of exponentials: M_n - log n -> Gumbel in law, M_n / log n -> 1 almost surely.
6. Slutsky: coverage of the t-interval for skewed (exponential) data.
7. Delta method: sqrt(n) log(mean) for exponential data.
"""
import numpy as np
from math import exp, log, pi, sqrt

rng = np.random.default_rng(3)

# 1. Typewriter: X_n = 1 on [j/2^k, (j+1)/2^k), n = 2^k + j.
def typewriter(n, w):
    k = int(np.floor(np.log2(n))); j = n - 2 ** k
    return (j / 2 ** k <= w) & (w < (j + 1) / 2 ** k)
w = rng.random(10000)
N = 2 ** 12
hits = sum(typewriter(n, w) for n in range(1, N))
print(f"[typewriter] n < {N}: every omega is hit {hits.min()}..{hits.max()} times (one per level, 12 levels); "
      f"P(X_n = 1) at n = 4095 is 2^-11 = {2**-11:.5f}")

# 2. Escaping spike.
U = rng.random(200000)
for n in (10, 100, 1000):
    X = n * (U < 1 / n)
    print(f"[spike] n={n}: P(X_n != 0) = {np.mean(X > 0):.4f} (1/n = {1/n:.4f}), E X_n = {X.mean():.3f} (exact 1)")
# sqrt(n) spike: L1 -> 0, L2 norm^2 = 1
n = 1000; Y = sqrt(n) * (U < 1 / n)
print(f"[spike] sqrt(n) version, n=1000: E|Y| = {Y.mean():.4f} (exact {1/sqrt(n):.4f}), E Y^2 = {np.mean(Y**2):.3f} (exact 1)")

# 3. Borel-Cantelli with P(A_n) = n^-s, n = 1..N.
Nn = 100000; ns = np.arange(1, Nn + 1)
for s in (2.0, 1.0):
    reps = 400
    counts = np.array([np.sum(rng.random(Nn) < ns ** -s) for _ in range(reps)])
    print(f"[BC] s={s}: mean number of A_n with n <= {Nn}: {counts.mean():.3f}; sum of P(A_n) = {np.sum(ns ** -s):.3f}")
# P(no A_n for n > m) when s = 2: prod_{n>m} (1 - 1/n^2) = m/(m+1)
m = 10
print(f"[BC] s=2: P(no A_n with n > 10) = prod(1 - 1/n^2) = {np.prod(1 - 1 / np.arange(11, 10**6) ** 2.0):.4f} vs 10/11 = {10/11:.4f}")
print(f"[BC] pi^2/6 = {pi**2/6:.4f}; H_100000 = {np.sum(1/ns):.3f} (log N + 0.5772 = {log(Nn) + 0.5772:.3f})")

# 4. Records among i.i.d. uniforms.
reps = 2000; n = 1000
Z = rng.random((reps, n))
rec = (Z == np.maximum.accumulate(Z, axis=1)).sum(axis=1)
print(f"[records] n=1000: mean number of records {rec.mean():.3f} vs H_1000 = {np.sum(1/np.arange(1, 1001)):.3f}")

# 5. Max of exponentials.
for n in (10, 1000):
    M = rng.exponential(size=(20000, n)).max(axis=1) - log(n)
    x = 1.0
    print(f"[max] n={n}: P(M_n - log n <= 1) sim {np.mean(M <= x):.4f}, exact {(1 - exp(-x) / n) ** n:.4f}, Gumbel {exp(-exp(-x)):.4f}")
E = rng.exponential(size=10 ** 6)
Mrun = np.maximum.accumulate(E)
for n in (10 ** 2, 10 ** 4, 10 ** 6):
    print(f"[max] one path: M_n / log n at n={n}: {Mrun[n-1] / log(n):.3f}")

# 6. Slutsky: t-interval coverage for Exp(1) data, true mean 1.
from scipy import stats
for n in (5, 10, 30, 100, 1000):
    X = rng.exponential(size=(20000, n)); xb = X.mean(1); s = X.std(1, ddof=1)
    T = sqrt(n) * (xb - 1) / s
    q = stats.t.ppf(0.975, n - 1)
    print(f"[slutsky] n={n}: coverage of 95% t-interval = {np.mean(np.abs(T) <= q):.4f}; P(T <= -1.96) = {np.mean(T <= -1.96):.4f}, P(T >= 1.96) = {np.mean(T >= 1.96):.4f}")

# 7. Delta method: sqrt(n)(log xbar - 0) -> N(0, 1) for Exp(1) since g'(1) = 1, sigma = 1.
for n in (10, 50, 500):
    X = rng.exponential(size=(20000, n)); L = sqrt(n) * np.log(X.mean(1))
    print(f"[delta] n={n}: sqrt(n) log(xbar): mean {L.mean():.3f}, sd {L.std():.3f} (limit N(0, 1))")
# variance of sqrt(n)(xbar^2 - mu^2) for N(mu, 1), mu = 2: limit 4 mu^2 = 16
mu = 2; n = 400
X = rng.normal(mu, 1, size=(20000, n)); D = sqrt(n) * (X.mean(1) ** 2 - mu ** 2)
print(f"[delta] N(2,1), n=400: var of sqrt(n)(xbar^2 - 4) = {D.var():.2f} (limit (2 mu)^2 = 16)")

# 8. In distribution, not in probability: X_n = -X for symmetric X.
X = rng.normal(size=100000)
print(f"[dist-only] X_n = -X ~ N(0,1) for all n, but P(|X_n - X| > 1) = P(|X| > 1/2) = {np.mean(np.abs(2*X) > 1):.4f} (exact {2*(1-stats.norm.cdf(0.5)):.4f})")

# 9. SLLN by fourth moments: E S_n^4 = n E X^4 + 3 n (n-1) sigma^4 for +-1 steps.
n = 50
S = rng.choice([-1, 1], size=(200000, n)).sum(1)
print(f"[slln] +-1 steps, n=50: E S^4 sim {np.mean(S.astype(float)**4):.0f}, formula {n + 3*n*(n-1)}")

# 10. CV.15: t-interval coverage for lognormal(0, 1) data (heavier skew), true mean e^{1/2}.
mu = exp(0.5)
for n in (10, 100, 1000):
    X = rng.lognormal(0, 1, size=(20000, n)); xb = X.mean(1); s = X.std(1, ddof=1)
    T = sqrt(n) * (xb - mu) / s; q = stats.t.ppf(0.975, n - 1)
    print(f"[CV.15] lognormal n={n}: coverage {np.mean(np.abs(T) <= q):.4f}, lower misses {np.mean(T < -q):.4f}, upper misses {np.mean(T > q):.4f}")

# 11. CV.5: n(1 - max of n uniforms) -> Exp(1).
n = 50; M = rng.random((50000, n)).max(1)
print(f"[CV.5] n=50: P(n(1 - M_n) > 1) sim {np.mean(n * (1 - M) > 1):.4f}, exact (1-1/n)^n = {(1 - 1/n)**n:.4f}, limit e^-1 = {exp(-1):.4f}")

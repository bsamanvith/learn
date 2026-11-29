"""Numbers for the Monte Carlo tour and exercises MO.8-15 (code/monte-carlo.py covers the text).

Run: python3 sims/monte_carlo.py
"""
import math
import numpy as np
from scipy import stats

rng = np.random.default_rng(1)

print("1. Darts for pi")
p = math.pi / 4; sig = 4 * math.sqrt(p * (1 - p))
print(f"  sd of one dart's estimate 4*1{{inside}}: {sig:.4f}")
for n in [100, 10_000, 1_000_000]:
    est = [4 * np.mean(np.sum(rng.random((n if n <= 10_000 else 10_000, 2)) ** 2, 1) < 1) for _ in range(1)]
    print(f"  n = {n:>9,}: predicted sd {sig / math.sqrt(n):.5f}")
runs = np.array([4 * np.mean(np.sum(rng.random((10_000, 2)) ** 2, 1) < 1) for _ in range(2000)])
print(f"  2000 runs of 10,000 darts: sd {runs.std():.5f}; fraction within 0.01 of pi: {np.mean(abs(runs - math.pi) < 0.01):.3f}")
print(f"  MO.8 darts for |error| < 0.005 with 95%: (1.96*sigma/0.005)^2 = {(1.96 * sig / 0.005) ** 2:,.0f}")
# Antithetic darts: (u, v) with (1-u, 1-v)
u = rng.random((1_000_000, 2)); f1 = (np.sum(u ** 2, 1) < 1); f2 = (np.sum((1 - u) ** 2, 1) < 1)
print(f"  antithetic correlation of the two indicators {np.corrcoef(f1, f2)[0, 1]:.4f}")

print("\n2. Stratified sampling, E[e^U] with n = 1000")
n, R = 1000, 2000
plain = [np.exp(rng.random(n)).mean() for _ in range(R)]
strat = [np.exp((np.arange(n) + rng.random(n)) / n).mean() for _ in range(R)]
print(f"  sd plain {np.std(plain):.3e}, stratified (1000 strata, one point each) {np.std(strat):.3e}, ratio of variances {np.var(strat) / np.var(plain):.2e}")

print("\n3. Self-normalised importance sampling: E[x] under N(1, 1) from q = N(0, 2^2), target known up to a constant")
n = 1000; R = 4000; ests = []
for _ in range(R):
    x = rng.normal(0, 2, n); lw = -0.5 * (x - 1) ** 2 - (-0.5 * (x / 2) ** 2); w = np.exp(lw - lw.max())
    ests.append(np.sum(w * x) / np.sum(w))
ests = np.array(ests)
x = rng.normal(0, 2, 1_000_000); w = 2 * np.exp(-0.5 * (x - 1) ** 2 + 0.5 * (x / 2) ** 2)  # normalised weights p/q
print(f"  mean {ests.mean():.4f} (true 1), sd {ests.std():.4f}; delta-method sd sqrt(E_q[w^2 (x-1)^2]/n) = {math.sqrt(np.mean(w ** 2 * (x - 1) ** 2) / n):.4f}")
print(f"  Kong's ESS n/(1 + Var_q w) for n = 1000: {1000 / (1 + np.var(w)):.0f}")

print("\n4. Importance sampling in high dimension: p = N(0, I_d), q = N(0, 1.2^2 I_d)")
s2 = 1.44
for d in [1, 10, 100, 500]:
    m2 = (s2 / math.sqrt(2 * s2 - 1)) ** d
    print(f"  d = {d:>3}: E_q[w^2] = {m2:.4g}; ESS fraction 1/E_q[w^2] = {1 / m2:.3g}")

print("\n5. Quasi-Monte Carlo (Halton) against plain MC on prod (pi/2) sin(pi x_i), integral 1")
def halton(n, d):
    primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29][:d]; out = np.zeros((n, d))
    for j, b in enumerate(primes):
        i = np.arange(1, n + 1); f = 1.0; r = np.zeros(n)
        while np.any(i > 0):
            f /= b; r += f * (i % b); i //= b
        out[:, j] = r
    return out
fint = lambda x: np.prod(np.pi / 2 * np.sin(np.pi * x), axis=1)
for d in [2, 10]:
    for n in [1_000, 100_000]:
        qmc = abs(fint(halton(n, d)).mean() - 1)
        mc = np.sqrt(np.mean([(fint(rng.random((n, d))).mean() - 1) ** 2 for _ in range(30 if n > 1000 else 200)]))
        print(f"  d = {d:>2}, n = {n:>7,}: Halton error {qmc:.2e}, MC RMS error {mc:.2e}")

print("\n6. Optimal baseline for the score-function gradient of E[x^2], x ~ N(1, 0.5^2)")
mu, s = 1.0, 0.5; x = rng.normal(mu, s, 2_000_000); sc = (x - mu) / s ** 2; f = x ** 2
for name, b in [("none", 0.0), ("E[f]", np.mean(f)), ("optimal E[f s^2]/E[s^2]", np.mean(f * sc ** 2) / np.mean(sc ** 2))]:
    print(f"  baseline {name:24s} b = {b:.3f}: sd of one sample {np.std((f - b) * sc):.3f}")

print("\n7. Gumbel-max sampling from p = (0.5, 0.3, 0.2)")
pp = np.array([0.5, 0.3, 0.2]); G = rng.gumbel(size=(200_000, 3))
idx = np.argmax(np.log(pp) + G, 1)
print(f"  frequencies {np.bincount(idx) / len(idx)}")

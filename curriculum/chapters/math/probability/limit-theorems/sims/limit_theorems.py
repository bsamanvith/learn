"""Limit theorems: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/probability/limit-theorems/sims/limit_theorems.py
"""

import math
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)

print("1. Hook: 10,000 fair coin flips, P(4900 <= heads <= 5100)")
n = 10_000
exact = stats.binom.cdf(5100, n, 0.5) - stats.binom.cdf(4899, n, 0.5)
clt = stats.norm.cdf(100.5 / 50) - stats.norm.cdf(-100.5 / 50)
cheb = 1 - 1 / (101 / 50) ** 2  # |H - 5000| <= 100  <=>  |H - 5000| < 101
print(f"   exact {exact:.4f}   CLT with continuity correction {clt:.4f}   Chebyshev guarantees >= {cheb:.4f}")
sims = rng.binomial(n, 0.5, size=200_000)
print(f"   simulated {np.mean((sims >= 4900) & (sims <= 5100)):.4f}")

print("\n2. Markov and Chebyshev against the truth")
# Exponential(1): mean 1, sd 1.
for a in [2, 3, 5]:
    print(f"   Exp(1): P(X >= {a}) = {math.exp(-a):.4f}, Markov bound {1/a:.4f}")
for k in [1.5, 2, 3]:
    print(f"   N(0,1): P(|Z| >= {k}) = {2*stats.norm.sf(k):.4f}, Chebyshev bound {1/k**2:.4f}")
# The Chebyshev bound is attained: X = -k, 0, k with probs 1/(2k^2), 1 - 1/k^2, 1/(2k^2).
k = 2
p = np.array([1/(2*k*k), 1 - 1/(k*k), 1/(2*k*k)]); x = np.array([-k, 0, k])
print(f"   three-point law with k=2: Var = {np.sum(p*x*x):.4f}, P(|X| >= 2) = {p[0]+p[2]:.4f} = 1/k^2")

print("\n3. Polling: margin 3 points at 95%")
n_clt = math.ceil(1.96**2 * 0.25 / 0.03**2)
n_cheb = math.ceil(0.25 / (0.05 * 0.03**2))
print(f"   CLT: n = {n_clt}   Chebyshev: n = {n_cheb}")
votes = rng.random((20_000, n_clt)) < 0.5
cover = np.mean(np.abs(votes.mean(axis=1) - 0.5) <= 0.03)
print(f"   simulated coverage with n = {n_clt}: {cover:.4f}")

print("\n4. Monte Carlo pi: error falls like 1/sqrt(n)")
sd = math.sqrt((math.pi / 4) * (1 - math.pi / 4)) * 4
for m in [100, 10_000, 1_000_000]:
    pts = rng.random((m, 2))
    est = 4 * np.mean((pts ** 2).sum(axis=1) < 1)
    print(f"   n = {m:>9,}: estimate {est:.5f}, CLT standard error {sd/math.sqrt(m):.5f}")
print(f"   per-draw sd of 4*1[inside] = {sd:.4f}")

print("\n5. The CLT for skewed draws: P(S_n standardised <= 0) vs 1/2 (Exp(1) summands)")
for m in [1, 5, 30, 200]:
    # The sum of m Exp(1) is Gamma(m, 1); standardised value 0 means sum = m.
    print(f"   n = {m:>3}: P(Z_n <= 0) = {stats.gamma.cdf(m, m):.4f}   sup-distance to N(0,1) "
          f"{np.max(np.abs(stats.gamma.cdf(m + np.sqrt(m)*np.linspace(-4,4,4001), m) - stats.norm.cdf(np.linspace(-4,4,4001)))):.4f}")
# Berry-Esseen constant 0.4748 (Shevtsova 2011), rho = E|X - 1|^3 for Exp(1).
rho = stats.expon.expect(lambda x: abs(x - 1) ** 3)
for m in [5, 30, 200]:
    print(f"   Berry–Esseen bound at n = {m}: {0.4748 * rho / math.sqrt(m):.4f}  (rho = {rho:.4f})")

print("\n6. Cauchy: the sample mean does not settle")
for m in [10, 1000, 100_000]:
    means = rng.standard_cauchy((2000, m)).mean(axis=1)
    print(f"   n = {m:>7,}: P(|mean| > 1) simulated {np.mean(np.abs(means) > 1):.3f} (exactly 0.5 for every n)")

print("\n7. In probability but not almost surely: independent X_n ~ Bernoulli(1/n)")
N = 100_000
paths = rng.random((200, N)) < 1 / np.arange(1, N + 1)
late = paths[:, N // 2:].any(axis=1).mean()
print(f"   P(X_n = 1) = 1/n -> 0, yet P(some X_n = 1 for n in ({N//2:,}, {N:,}]) simulated {late:.3f}, exact {1 - (N//2)/N:.3f}")

print("\n8. MGF convergence: Rademacher sum, M_n(t) = cosh(t/sqrt n)^n -> e^{t^2/2}")
for m in [1, 10, 100, 10_000]:
    print(f"   n = {m:>6}: M_n(1) = {math.cosh(1/math.sqrt(m))**m:.6f}   e^(1/2) = {math.exp(0.5):.6f}")

print("\n9. Faded example: 100 Exp(1) service times, P(total > 110)")
print(f"   CLT 1 - Phi(1) = {stats.norm.sf(1):.4f}   exact Gamma(100, 1) tail {stats.gamma.sf(110, 100):.4f}")
print(f"   Chebyshev (two-sided, so also one-sided) bound <= {1/1**2:.4f}  (useless at one sd)")

print("\n10. Die rolled 600 times, P(total > 2150)")
sd600 = math.sqrt(600 * 35 / 12)
print(f"   sd {sd600:.2f}; CLT {stats.norm.sf(50/sd600):.4f}; with continuity correction {stats.norm.sf(50.5/sd600):.4f}")
tot = rng.integers(1, 7, size=(200_000, 600), dtype=np.int8).sum(axis=1, dtype=np.int32)
print(f"   simulated {np.mean(tot > 2150):.4f}")

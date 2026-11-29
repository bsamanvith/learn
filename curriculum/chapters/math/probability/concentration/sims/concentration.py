"""Concentration inequalities: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/probability/concentration/sims/concentration.py
"""

import math
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)
kl = lambda q, p: q * math.log(q / p) + (1 - q) * math.log((1 - q) / (1 - p))

print("1. Hook: 1,000 fair coins, P(mean >= 0.55)")
n, p, t = 1000, 0.5, 0.05
exact = stats.binom.sf(549, n, p)
print(f"   exact {exact:.2e}")
print(f"   Chebyshev (two-sided)     {p*(1-p)/(n*t*t):.4f}")
print(f"   Cantelli (one-sided)      {p*(1-p)/(p*(1-p) + n*t*t):.4f}")
print(f"   Hoeffding exp(-2nt^2)     {math.exp(-2*n*t*t):.2e}")
print(f"   Chernoff exp(-n KL)       {math.exp(-n*kl(p+t, p)):.2e}   (KL = {kl(p+t,p):.5f} nats)")
print(f"   CLT 1 - Phi               {stats.norm.sf(t*math.sqrt(n)/0.5):.2e}")

print("\n2. Rare events: n = 1000 Bernoulli(0.01), P(mean >= 0.02)")
n, p, t = 1000, 0.01, 0.01
s2 = p * (1 - p)
print(f"   exact {stats.binom.sf(19, n, p):.4f}")
print(f"   Chebyshev {s2/(n*t*t):.4f}   Hoeffding {math.exp(-2*n*t*t):.4f}")
print(f"   Bernstein exp(-n t^2 / (2 sigma^2 + 2 c t / 3)), c = 1: {math.exp(-n*t*t/(2*s2 + 2*t/3)):.4f}")
print(f"   Chernoff-KL {math.exp(-n*kl(p+t, p)):.4f}")

print("\n3. How many samples? Every one of K = 100 arms within 0.05 of its mean, w.p. 0.95 (rewards in [0,1])")
K, eps, delta = 100, 0.05, 0.05
nH = math.log(2 * K / delta) / (2 * eps**2)
print(f"   Hoeffding + union bound: n >= ln(2K/delta) / (2 eps^2) = {nH:.1f} -> {math.ceil(nH)} per arm")
print(f"   one arm alone: {math.ceil(math.log(2/delta)/(2*eps**2))}")
# Check by simulation with Bernoulli(0.5) arms (the worst case for variance).
n_arm = math.ceil(nH)
bad = 0
for _ in range(2000):
    means = rng.binomial(n_arm, 0.5, size=K) / n_arm
    bad += np.any(np.abs(means - 0.5) > eps)
print(f"   simulated P(some arm off by > 0.05) with n = {n_arm}: {bad/2000:.4f}  (guarantee <= 0.05)")

print("\n4. Sub-Gaussian MGF bound: Rademacher, E e^{lambda X} = cosh(lambda) <= e^{lambda^2/2}")
for lam in [0.5, 1, 2, 4]:
    print(f"   lambda = {lam}: cosh = {math.cosh(lam):.4f}, bound {math.exp(lam*lam/2):.4f}")

print("\n5. Hoeffding's lemma on [0,1]: log E e^{lambda(X - p)} <= lambda^2 / 8 for Bernoulli(p)")
worst = max(math.log((1 - q) * math.exp(-l * q) + q * math.exp(l * (1 - q))) - l * l / 8
            for q in np.linspace(0.01, 0.99, 99) for l in np.linspace(-10, 10, 201))
print(f"   max over p, lambda of (log-MGF - lambda^2/8) = {worst:.2e}  (<= 0)")

print("\n6. Johnson–Lindenstrauss: N = 10^6 points, eps = 0.1")
N, e = 10**6, 0.1
print(f"   k >= 12 ln N / (eps^2 - eps^3) = {12*math.log(N)/(e*e - e**3):.0f}")
# Simulate: 60 points in d = 2000, project to k dims, record the distortion of all pairwise squared distances.
d, M = 2000, 60
X = rng.standard_normal((M, d))
for k in [50, 200, 800]:
    A = rng.standard_normal((k, d)) / math.sqrt(k)
    Y = X @ A.T
    i, j = np.triu_indices(M, 1)
    r = ((Y[i] - Y[j])**2).sum(1) / ((X[i] - X[j])**2).sum(1)
    print(f"   k = {k:>3}: distortion of {len(r)} squared distances in [{r.min():.3f}, {r.max():.3f}], "
          f"sd {r.std():.4f} (theory sqrt(2/k) = {math.sqrt(2/k):.4f}), "
          f"one-pair bound P(|r-1| > 0.2) <= {min(1, 2*math.exp(-k*(0.04-0.008)/4)):.3g}, observed {np.mean(np.abs(r-1) > 0.2):.4f}")

print("\n7. Chi-square tail used in the JL proof: P(chi2_k >= (1+eps) k) vs ((1+eps) e^{-eps})^{k/2}")
for k in [10, 100, 1000]:
    print(f"   k = {k:>4}, eps = 0.2: exact {stats.chi2.sf(1.2*k, k):.3e}, Chernoff {((1.2)*math.exp(-0.2))**(k/2):.3e}")

print("\n8. Gaussian max: E max of n iid N(0,1) <= sqrt(2 ln n)")
for m in [10, 1000, 100_000]:
    mx = rng.standard_normal((200, m)).max(axis=1).mean()
    print(f"   n = {m:>6}: simulated E max {mx:.3f}, bound {math.sqrt(2*math.log(m)):.3f}")

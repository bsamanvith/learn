"""Point estimation: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/point-estimation/sims/point_estimation.py
"""

import numpy as np

rng = np.random.default_rng(2)

print("1. German tank problem: serials 19, 40, 42, 60 from 1..N")
s = np.array([19, 40, 42, 60]); k, m = len(s), s.max()
print(f"   MoM 2*mean - 1 = {2*s.mean()-1:.1f}; max = {m}; unbiased max + max/k - 1 = {m + m/k - 1:.1f}")
# Simulate the three estimators at N = 74, k = 4 (sampling without replacement).
N, R = 74, 200000
S = np.array([rng.choice(N, k, replace=False) + 1 for _ in range(R)])
ests = {"2*mean-1": 2 * S.mean(1) - 1, "max": S.max(1).astype(float), "max(1+1/k)-1": S.max(1) * (1 + 1 / k) - 1}
for name, e in ests.items():
    print(f"   N={N}: {name:14s} mean {e.mean():6.2f} bias {e.mean()-N:6.2f} sd {e.std():5.2f} rmse {np.sqrt(((e-N)**2).mean()):5.2f}")

print("\n2. Continuous version: Uniform(0, theta), n = 10, theta = 1: MSEs")
n, th = 10, 1.0
X = rng.uniform(0, th, (400000, n)); M = X.max(1)
cands = {"2 xbar": 2 * X.mean(1), "max": M, "(n+1)/n max": (n + 1) / n * M, "(n+2)/(n+1) max": (n + 2) / (n + 1) * M}
theory = {"2 xbar": th**2 / (3 * n), "max": 2 * th**2 / ((n + 1) * (n + 2)), "(n+1)/n max": th**2 / (n * (n + 2)), "(n+2)/(n+1) max": th**2 / (n + 1) ** 2}
for nm, e in cands.items():
    print(f"   {nm:16s} bias {e.mean()-th:+.4f}  var {e.var():.5f}  MSE {((e-th)**2).mean():.5f}  theory MSE {theory[nm]:.5f}")

print("\n3. Gaussian variance: divide by n-1, n, n+1 (n = 10, sigma^2 = 1)")
Z = rng.standard_normal((400000, 10)); SS = ((Z - Z.mean(1, keepdims=True)) ** 2).sum(1)
for d in [9, 10, 11]:
    e = SS / d; print(f"   divide by {d}: bias {e.mean()-1:+.4f} MSE {((e-1)**2).mean():.4f}  theory {(2*9 + 81)/d**2 - 2*9/d + 1:.4f}")

print("\n4. Mean vs median for normal and Laplace data, n = 101: variance ratio")
for name, draw in [("normal", lambda s: rng.standard_normal(s)), ("laplace", lambda s: rng.laplace(0, 1 / np.sqrt(2), s)), ("t3", lambda s: rng.standard_t(3, s))]:
    X = draw((100000, 101)); vm, vd = X.mean(1).var(), np.median(X, 1).var()
    print(f"   {name}: var(mean) {vm:.5f} var(median) {vd:.5f} ratio med/mean {vd/vm:.3f}")
print("   theory normal pi/2 =", round(np.pi / 2, 3), "; laplace 1/2")

print("\n5. Consistency: P(|mean - mu| > 0.1) for exponential data")
for n in [10, 100, 1000]:
    X = rng.exponential(1, (20000, n)).mean(1); print(f"   n={n}: {np.mean(np.abs(X-1)>0.1):.4f}  Chebyshev bound {min(1, 1/(n*0.01)):.3f}")

print("\n6. Method of moments for a Gamma(alpha, rate beta): alpha = xbar^2/s2, beta = xbar/s2")
a, b = 3.0, 2.0
X = rng.gamma(a, 1 / b, 500); xb, s2 = X.mean(), X.var()
print(f"   n=500 one sample: alpha-hat {xb**2/s2:.3f} beta-hat {xb/s2:.3f} (true 3, 2)")
reps = rng.gamma(a, 1 / b, (20000, 500)); xb, s2 = reps.mean(1), reps.var(1)
print(f"   over 20000 samples: alpha-hat mean {np.mean(xb**2/s2):.3f} sd {np.std(xb**2/s2):.3f}")

print("\n7. James-Stein, d = 10, theta = 0.5*ones")
d = 10; theta = np.full(d, 0.5)
X = theta + rng.standard_normal((200000, d))
js = (1 - (d - 2) / (X ** 2).sum(1, keepdims=True)) * X
jsp = np.maximum(0, 1 - (d - 2) / (X ** 2).sum(1, keepdims=True)) * X
for nm, e in [("X", X), ("JS", js), ("JS+", jsp)]:
    print(f"   {nm:3s} risk E||est - theta||^2 = {((e-theta)**2).sum(1).mean():.3f}")
for c in [0, 1, 3, 10]:
    th = np.full(d, c / np.sqrt(d)); X = th + rng.standard_normal((100000, d))
    js = (1 - (d - 2) / (X ** 2).sum(1, keepdims=True)) * X
    print(f"   ||theta|| = {c}: JS risk {((js-th)**2).sum(1).mean():.3f} (X has risk {d})")

print("\n8. Baseball-style shrinkage: 18 players, true averages spread sd 0.03 around .265, 45 at-bats each")
p = rng.normal(0.265, 0.03, (20000, 18)); h = rng.binomial(45, np.clip(p, 0.01, 0.99)) / 45
sig2 = 0.265 * 0.735 / 45; gm = h.mean(1, keepdims=True)
B = (18 - 3) * sig2 / ((h - gm) ** 2).sum(1, keepdims=True)
shr = gm + np.maximum(0, 1 - B) * (h - gm)
print(f"   total squared error: raw {((h-p)**2).sum(1).mean():.4f}  shrunk {((shr-p)**2).sum(1).mean():.4f}  mean shrink factor {np.mean(np.maximum(0,1-B)):.3f}")

print("\n9. Exercises")
print("   PE.3 Poisson: var of xbar at lambda=4, n=25:", 4 / 25)
print("   PE.6 exponential rate MoM 1/xbar bias at n=10 (E = n/(n-1) lambda):", 10 / 9)
X = rng.exponential(1, (400000, 10)); print("      simulated E[1/xbar]:", (1 / X.mean(1)).mean().round(4))

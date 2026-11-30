"""Bayesian nonparametrics: CRP cluster counts, stick-breaking, a DP mixture fitted by collapsed Gibbs, and a GP posterior.

Run: python3 bnp.py   (numpy only)
"""
import numpy as np

rng = np.random.default_rng(3)

print("1. Chinese restaurant process: number of tables K_n")
def crp(n, a, rng):
    counts = []
    for i in range(n):
        p = np.array(counts + [a], float) / (i + a)
        k = rng.choice(len(p), p=p)
        if k == len(counts):
            counts.append(1)
        else:
            counts[k] += 1
    return counts

for a in [0.5, 1, 5, 20]:
    for n in [100, 1000]:
        exact = sum(a / (a + i) for i in range(n))
        sims = [len(crp(n, a, rng)) for _ in range(300 if n == 100 else 60)]
        print(f"  alpha {a:4}: n {n:5}: E K_n = {exact:6.2f} (alpha log(1+n/alpha) = {a*np.log(1+n/a):6.2f}); simulated {np.mean(sims):6.2f}")

print("\n   largest table share, n = 1000, alpha = 1 (mean over 200 runs; Golomb–Dickman limit 0.624):",
      np.mean([max(c) / 1000 for c in (crp(1000, 1, rng) for _ in range(200))]).round(3))

print("\n2. Stick-breaking: sticks needed for 99% of the mass")
for a in [1, 5, 20]:
    k = np.log(0.01) / np.log(a / (1 + a))
    print(f"  alpha {a:3}: E(remaining after k sticks) = (alpha/(1+alpha))^k; 99% at k = {k:6.1f}")
# check by simulation for alpha = 5
a = 5
need = []
for _ in range(2000):
    rem, k = 1.0, 0
    while rem > 0.01:
        rem *= 1 - rng.beta(1, a)
        k += 1
    need.append(k)
print(f"  alpha 5: simulated sticks until remaining < 1%: median {np.median(need)}, mean {np.mean(need):.1f}")

print("\n3. DP posterior: predictive and the posterior mean CDF")
a, n = 2.0, 50
print(f"  alpha {a}, n {n}: weight on prior G0 in the posterior mean = alpha/(alpha+n) = {a/(a+n):.3f}")
print(f"  P(next draw is new | n draws, continuous G0) = {a/(a+n):.3f}")

print("\n4. DP mixture of normals, collapsed Gibbs (known sigma = 1, prior on means N(0, 3^2))")
true_mu = np.array([-4.0, 0.0, 5.0])
z_true = rng.choice(3, size=150, p=[0.3, 0.4, 0.3])
x = true_mu[z_true] + rng.normal(size=150)
s2, t2 = 1.0, 9.0

def pred(xi, sx, nk):
    # posterior predictive N(m, s2 + v) for a cluster with nk points summing to sx
    v = 1 / (1 / t2 + nk / s2)
    m = v * sx / s2
    var = s2 + v
    return np.exp(-(xi - m) ** 2 / (2 * var)) / np.sqrt(2 * np.pi * var)

def gibbs(x, a, iters, rng):
    n = len(x)
    z = np.zeros(n, int)
    Ks = []
    for it in range(iters):
        for i in range(n):
            z[i] = -1
            labels, cnt = np.unique(z[z >= 0], return_counts=True)
            sums = np.array([x[z == l].sum() for l in labels])
            w = [c * pred(x[i], s, c) for c, s in zip(cnt, sums)] + [a * pred(x[i], 0.0, 0)]
            w = np.array(w) / sum(w)
            k = rng.choice(len(w), p=w)
            z[i] = labels[k] if k < len(labels) else (z.max() + 1)
            # relabel compactly
            _, z[:] = np.unique(z, return_inverse=True)
        big = np.sum(np.bincount(z) >= 5)
        Ks.append((len(np.unique(z)), big))
    return Ks, z

for a in [0.1, 1.0, 5.0]:
    Ks, z = gibbs(x, a, 400, np.random.default_rng(int(a * 10) + 1))
    K = np.array([k for k, _ in Ks[100:]])
    B = np.array([b for _, b in Ks[100:]])
    print(f"  alpha {a:4}: posterior mean of K {K.mean():.2f} (P(K = 3) = {np.mean(K == 3):.2f}); clusters with >= 5 points: mean {B.mean():.2f}; final sizes {sorted(np.bincount(z).tolist(), reverse=True)}")
print("  true sizes:", sorted(np.bincount(z_true).tolist(), reverse=True))

print("\n5. Gaussian-process prior: posterior at a new point")
def k(a, b, ell=1.0, sf=1.0):
    return sf ** 2 * np.exp(-(a[:, None] - b[None, :]) ** 2 / (2 * ell ** 2))
X = np.array([-2.0, -1.0, 0.5, 2.0])
y = np.sin(X)
sn2 = 0.01
K = k(X, X) + sn2 * np.eye(4)
for xs in [0.0, 1.0, 4.0]:
    ks = k(np.array([xs]), X)[0]
    mu = ks @ np.linalg.solve(K, y)
    var = 1 - ks @ np.linalg.solve(K, ks)
    print(f"  x* = {xs}: posterior mean {mu:.3f} (sin = {np.sin(xs):.3f}), sd {np.sqrt(var):.3f}")

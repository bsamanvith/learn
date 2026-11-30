"""Reward models: every number in the chapter, recomputed.

1. Bradley-Terry: fitting rewards from pairwise preferences by maximum likelihood.
2. The accuracy ceiling: the best possible held-out accuracy when labels follow Bradley-Terry.
3. Best-of-n: its KL divergence from the base policy, log n - (n - 1)/n, checked by simulation.
4. Over-optimisation: best-of-n against a proxy reward that likes length, while the true reward
   penalises excess length.
Run: python code/reward-models.py
"""
import numpy as np

rng = np.random.default_rng(0)
sig = lambda z: 1 / (1 + np.exp(-z))

print("1. Bradley-Terry fit")
K = 30
r_true = rng.normal(0, 1.5, K)
def pairs(n):
    i = rng.integers(0, K, n); j = (i + rng.integers(1, K, n)) % K
    y = rng.random(n) < sig(r_true[i] - r_true[j])
    return i, j, y
def fit(i, j, y, steps=3000, lr=0.5, l2=1e-3):
    r = np.zeros(K)
    for _ in range(steps):
        p = sig(r[i] - r[j]); g = np.zeros(K)
        np.add.at(g, i, y - p); np.add.at(g, j, -(y - p))
        r += lr * (g / len(i) - l2 * r)
    return r
it, jt, yt = pairs(20000)
for n in (200, 2000, 20000):
    i, j, y = pairs(n); r = fit(i, j, y)
    acc = np.mean((r[it] > r[jt]) == yt)
    print(f"  {n:6d} labelled pairs: correlation with true rewards {np.corrcoef(r, r_true)[0, 1]:.3f}; held-out accuracy {acc:.3f}")
best = np.mean((r_true[it] > r_true[jt]) == yt)
print(f"  accuracy of the true rewards themselves on the same held-out labels: {best:.3f}")
print(f"  shift invariance: the likelihood is unchanged by r -> r + c (fitted mean {r.mean():.3f} only fixed by the L2 term)")

print("2. the accuracy ceiling under Bradley-Terry labels")
for s in (0.5, 1.0, 2.0, 4.0):
    d = rng.normal(0, s, 1_000_000)
    print(f"  reward gaps ~ N(0, {s}^2): best possible accuracy E[sigma(|gap|)] = {np.mean(sig(np.abs(d))):.3f}")

print("3. best-of-n: KL from the base policy")
M = 400_000
for n in (2, 4, 16, 64, 256):
    # draw n uniform 'reward ranks', keep the max: density n u^(n-1) on [0, 1]; KL = E[log(n U^(n-1))]
    u = rng.random((M // n + 1, n)).max(1)
    sim = np.mean(np.log(n) + (n - 1) * np.log(u))
    print(f"  n = {n:3d}: log n - (n-1)/n = {np.log(n) - (n - 1) / n:.4f}; simulated {sim:.4f}")

print("4. over-optimisation: best-of-n against a proxy that likes length")
# A response has quality q (bounded: uniform with sd 1) and length l (standard normal).
# True reward q - c l^2: quality helps, excess length in either direction hurts.
# Proxy reward q + b l + noise: the reward model has learned that longer answers tend to be preferred.
c, noise = 0.25, 0.7
def bon(n, b, reps=6000):
    q = rng.uniform(-np.sqrt(3), np.sqrt(3), (reps, n)); l = rng.normal(size=(reps, n))
    proxy = q + b * l + noise * rng.normal(size=(reps, n))
    k = proxy.argmax(1); rr = np.arange(reps)
    return (q[rr, k] - c * l[rr, k] ** 2).mean(), proxy[rr, k].mean(), l[rr, k].mean()
ns = (1, 2, 4, 8, 16, 32, 64, 256, 1024, 4096)
for name, b in (("small reward model (length bias 0.6)", 0.6), ("large reward model (length bias 0.3)", 0.3)):
    row = [(n,) + bon(n, b) for n in ns]
    peak = max(row, key=lambda z: z[1])
    print(f"  {name}:")
    print("    " + "; ".join(f"n={n}: true {t:+.2f}, proxy {p:.2f}" for n, t, p, _ in row))
    kl = np.log(peak[0]) - (peak[0] - 1) / peak[0]
    print(f"    true reward peaks at n = {peak[0]} (KL {kl:.2f} nats, true {peak[1]:+.2f}), then falls to {row[-1][1]:+.2f} at n = 4096 while the proxy keeps rising; length chosen at n = 4096: {row[-1][3]:+.2f} sd")

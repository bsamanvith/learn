"""Multiple testing and false discovery rates. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/multiple-testing/sims/multiple_testing.py
"""

import numpy as np
from scipy import stats


def bh(p, q):
    """Benjamini-Hochberg: boolean mask of rejections at level q."""
    m = len(p); o = np.argsort(p); ok = p[o] <= q * np.arange(1, m + 1) / m
    k = np.max(np.nonzero(ok)[0]) + 1 if ok.any() else 0
    rej = np.zeros(m, bool); rej[o[:k]] = True; return rej


def holm(p, a):
    m = len(p); o = np.argsort(p); rej = np.zeros(m, bool)
    for i, j in enumerate(o):
        if p[j] <= a / (m - i): rej[j] = True
        else: break
    return rej


def by(p, q):
    m = len(p); return bh(p, q / np.sum(1 / np.arange(1, m + 1)))


def screen(seed, m=1000, m1=100, mu=3.0):
    r = np.random.default_rng(seed)
    z = r.standard_normal(m); z[:m1] += mu
    p = 2 * stats.norm.sf(np.abs(z)); truth = np.arange(m) < m1
    return p, truth


def summary(rej, truth):
    R = rej.sum(); V = (rej & ~truth).sum(); S = R - V
    return R, V, S, V / max(R, 1)


print("== 20 tests at 5%")
print(f"P(at least one false positive) = {1 - 0.95**20:.3f}; expected number = {20 * 0.05:.1f}")
print(f"Bonferroni per-test level 0.05/20 = {0.05 / 20}")

print("\n== Hook: 1000 tests, 100 real effects (mean 3), averaged over 400 screens")
rules = {"none": lambda p: p <= 0.05, "Bonferroni": lambda p: p <= 0.05 / len(p),
         "Holm": lambda p: holm(p, 0.05), "BH q=0.1": lambda p: bh(p, 0.1), "BY q=0.1": lambda p: by(p, 0.1)}
acc = {k: [] for k in rules}
for s in range(400):
    p, t = screen(s)
    for k, f in rules.items(): acc[k].append(summary(f(p), t))
for k, v in acc.items():
    v = np.array(v, float)
    print(f"{k:11s} discoveries {v[:,0].mean():6.1f}  false {v[:,1].mean():5.2f}  true {v[:,2].mean():5.1f}  "
          f"mean FDP {v[:,3].mean():.3f}  P(V>=1) {(v[:,1] >= 1).mean():.3f}")
print("theory: power unadjusted", stats.norm.sf(1.96 - 3) + stats.norm.cdf(-1.96 - 3))
zb = stats.norm.isf(0.05 / 2000)
print(f"Bonferroni z threshold {zb:.3f}, power {stats.norm.sf(zb - 3) + stats.norm.cdf(-zb - 3):.3f}")
print("BH theory FDR = m0 q / m =", 900 * 0.1 / 1000)

print("\n== Worked example: 10 p-values")
pv = np.array([0.0002, 0.0009, 0.0041, 0.0098, 0.013, 0.021, 0.036, 0.29, 0.51, 0.84])
m = len(pv)
print("BH line q=0.05:", np.round(0.05 * np.arange(1, m + 1) / m, 4))
print("BH rejects:", bh(pv, 0.05).sum(), " Holm rejects:", holm(pv, 0.05).sum(), " Bonferroni:", (pv <= 0.005).sum())
print("Holm thresholds:", np.round(0.05 / (m - np.arange(m)), 4))
adj = np.minimum.accumulate((pv * m / np.arange(1, m + 1))[::-1])[::-1]
print("BH adjusted p:", np.round(np.minimum(adj, 1), 4))

print("\n== Faded example: 8 p-values")
pf = np.array([0.001, 0.008, 0.012, 0.03, 0.041, 0.06, 0.2, 0.7])
print("BH line q=0.1:", np.round(0.1 * np.arange(1, 9) / 8, 4), "rejects", bh(pf, 0.1).sum())
print("Holm 0.05 rejects", holm(pf, 0.05).sum(), "Bonferroni", (pf <= 0.05 / 8).sum())

print("\n== Optional stopping: peek every 10 obs up to n, stop at |z|>1.96 (null true), 20000 paths")
r = np.random.default_rng(7)
x = r.standard_normal((20000, 1000)); cs = np.cumsum(x, 1)
for looks in [1, 2, 5, 10, 20, 50, 100]:
    ns = np.linspace(1000 / looks, 1000, looks).astype(int)
    zz = cs[:, ns - 1] / np.sqrt(ns)
    print(f"looks {looks:3d}: false-positive rate {(np.abs(zz) > 1.96).any(1).mean():.3f}")

print("\n== Forking paths: k analyses with pairwise correlation 0.5, null true, 20000 sims")
for k in [1, 4, 8, 16]:
    C = 0.5 * np.ones((k, k)) + 0.5 * np.eye(k)
    zz = r.multivariate_normal(np.zeros(k), C, 20000)
    print(f"k={k:2d}: P(min p < 0.05) = {(np.abs(zz) > 1.96).any(1).mean():.3f}   independent: {1 - 0.95**k:.3f}")

print("\n== PPV (Ioannidis): prior odds R, power 1-b, alpha 0.05")
for R in [1, 0.25, 0.1]:
    for pw in [0.8, 0.2]:
        print(f"R={R:5.2f} power={pw}: PPV = {pw * R / (pw * R + 0.05):.3f}")

print("\n== Exercise MT.2: Sidak vs Bonferroni, m=20")
print(f"Sidak level {1 - 0.95**(1/20):.6f}, Bonferroni {0.05/20:.6f}")
print("\n== Exercise MT.5: dependence, BH FDR with equicorrelated nulls rho=0.8, m=100 all null, 5000 sims")
for rho in [0.0, 0.8]:
    zz = np.sqrt(rho) * r.standard_normal((5000, 1)) + np.sqrt(1 - rho) * r.standard_normal((5000, 100))
    pp = 2 * stats.norm.sf(np.abs(zz))
    any_rej = np.array([bh(row, 0.1).any() for row in pp])
    print(f"rho={rho}: FDR (= P(any) when all null) {any_rej.mean():.3f}")
print("\n== MT.14: Storey pi0 estimate at lambda=0.5 for the hook screen (seed 0)")
p, t = screen(0)
print("pi0 hat =", round(np.mean(p > 0.5) / 0.5, 3), "true 0.9")

print("\n== MT.3")
p3 = np.array([0.003, 0.006, 0.011, 0.021, 0.044, 0.09, 0.31, 0.62]); m = 8
print("Bonf", (p3 <= 0.05 / m).sum(), "Holm", holm(p3, 0.05).sum(), "BH.05", bh(p3, 0.05).sum(), "BH.1", bh(p3, 0.1).sum())
raw = p3 * m / np.arange(1, m + 1); print("adjusted", np.round(np.minimum.accumulate(raw[::-1])[::-1], 4))
print("\n== MT.6 one-sided Bonferroni power, mu=3")
for mm in [1, 10, 100, 1000, 10**6]:
    z = stats.norm.isf(0.05 / mm); print(mm, round(z, 3), round(stats.norm.sf(z - 3), 4))
print("\n== MT.7", 0.5 / 19 / (0.5 / 19 + 0.05), 0.05 / (0.05 + 1 / 19))
print("\n== MT.14 Storey vs BH, 400 reps")
def storey(p, q):
    pi0 = min(1, np.mean(p > 0.5) / 0.5); return bh(p, q / pi0)
for m1 in [100, 500]:
    res = {"BH": [], "Storey": []}
    for s in range(400):
        p, t = screen(1000 + s, m1=m1)
        for k, f in [("BH", bh), ("Storey", storey)]: res[k].append(summary(f(p, 0.1), t))
    for k, v in res.items():
        v = np.array(v, float); print(f"m1={m1} {k}: discoveries {v[:,0].mean():.1f} FDR {v[:,3].mean():.3f}")

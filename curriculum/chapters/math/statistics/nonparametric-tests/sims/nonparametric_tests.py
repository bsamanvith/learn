"""Nonparametric and permutation tests. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/nonparametric-tests/sims/nonparametric_tests.py
"""

import itertools
import math
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)


def perm_test(x, y, B=2000, stat=lambda a, b: a.mean() - b.mean(), r=rng):
    z = np.concatenate([x, y]); n = len(x); t = stat(x, y); c = 0
    for _ in range(B):
        r.shuffle(z); c += abs(stat(z[:n], z[n:])) >= abs(t) - 1e-12
    return (1 + c) / (1 + B)


print("== Hook: power at n = 15 per group, shift 1, 2000 datasets, two-sided 5%")
def contam(n, r):
    x = r.standard_normal(n); bad = r.random(n) < 0.1; x[bad] *= 5; return x
for name, gen in [("normal", lambda n, r: r.standard_normal(n)), ("contaminated (10% sd 5)", contam),
                  ("t, 2 df", lambda n, r: r.standard_t(2, n))]:
    r = np.random.default_rng(1); rt = rw = 0; R = 2000
    for _ in range(R):
        x = gen(15, r) + 1.0; y = gen(15, r)
        rt += stats.ttest_ind(x, y).pvalue < 0.05
        rw += stats.mannwhitneyu(x, y, alternative="two-sided").pvalue < 0.05
    print(f"{name:26s} t-test {rt / R:.3f}   Mann-Whitney {rw / R:.3f}")

print("\n== Permutation test of mean difference, same settings (500 datasets, B=500)")
for name, gen in [("normal", lambda n, r: r.standard_normal(n)), ("contaminated (10% sd 5)", contam)]:
    r = np.random.default_rng(2); rp = 0; R = 500
    for _ in range(R):
        x = gen(15, r) + 1.0; y = gen(15, r); rp += perm_test(x, y, 500, r=r) < 0.05
    print(f"{name:26s} permutation (mean diff) {rp / R:.3f}")

print("\n== Size under the null (contaminated, 2000 datasets)")
r = np.random.default_rng(3); rt = rw = 0
for _ in range(2000):
    x = contam(15, r); y = contam(15, r)
    rt += stats.ttest_ind(x, y).pvalue < 0.05; rw += stats.mannwhitneyu(x, y, alternative="two-sided").pvalue < 0.05
print(f"t-test {rt / 2000:.3f}  Mann-Whitney {rw / 2000:.3f}")

print("\n== Lady tasting tea: 8 cups, 4 milk-first, she picks 4")
print("ways:", math.comb(8, 4), " P(all 4 right) =", 1 / 70, " P(>=3 right) =", (1 + 16) / 70)
print("hypergeometric P(k right):", [math.comb(4, k) * math.comb(4, 4 - k) for k in range(5)])

print("\n== Worked example: exact permutation test, small groups")
A = np.array([19, 22, 25, 26]); Bg = np.array([14, 15, 17, 20, 23])
z = np.concatenate([A, Bg]); t = A.mean() - Bg.mean(); cnt = tot = 0
for idx in itertools.combinations(range(9), 4):
    a = z[list(idx)]; b = np.delete(z, idx); d = a.mean() - b.mean(); tot += 1; cnt += d >= t - 1e-12
print(f"observed diff {t:.3f}; splits {tot}; one-sided p = {cnt}/{tot} = {cnt / tot:.4f}")
ranks = stats.rankdata(z); W = ranks[:4].sum(); U = W - 4 * 5 / 2
print("ranks", ranks, "rank sum A", W, "U", U, "E U", 4 * 5 / 2, "Var U", 4 * 5 * 10 / 12)
print("exact MW one-sided p:", stats.mannwhitneyu(A, Bg, alternative="greater", method="exact").pvalue)
cntU = sum(1 for idx in itertools.combinations(range(9), 4) if ranks[list(idx)].sum() >= W)
print("by enumeration:", cntU, "/ 126 =", cntU / 126)

print("\n== Mendel's dihybrid cross: 315, 108, 101, 32 vs 9:3:3:1")
obs = np.array([315, 108, 101, 32]); exp = obs.sum() * np.array([9, 3, 3, 1]) / 16
chi = ((obs - exp)**2 / exp).sum(); print("expected", exp, "chi2", round(chi, 3), "p", round(stats.chi2.sf(chi, 3), 3))

print("\n== KS test critical values and an example")
print("1.36/sqrt(n) for n=20,100:", 1.358 / math.sqrt(20), 1.358 / math.sqrt(100))
r = np.random.default_rng(4); x = r.exponential(1, 50); x = (x - x.mean()) / x.std(ddof=1)
print("KS vs N(0,1) on standardised Exp(1), n=50 (seed 4):", stats.kstest(x, "norm"))
r = np.random.default_rng(5); pw = {}
for nm, g in [("exp", lambda r: r.exponential(1, 50) - 1), ("t3", lambda r: r.standard_t(3, 50) / math.sqrt(3)), ("unif", lambda r: (r.random(50) - 0.5) * math.sqrt(12))]:
    pw[nm] = np.mean([stats.kstest(g(r), "norm").pvalue < 0.05 for _ in range(2000)])
print("KS power vs N(0,1), n=50, mean 0 var 1 alternatives:", pw)

print("\n== Contingency: 2x2 example (treatment vs recovered)")
T = np.array([[12, 3], [5, 10]])
print("Fisher exact two-sided p:", stats.fisher_exact(T).pvalue, " one-sided:", stats.fisher_exact(T, alternative="greater").pvalue)
c2 = stats.chi2_contingency(T, correction=False); print("chi2 (no Yates)", round(c2.statistic, 3), "p", round(c2.pvalue, 4), "expected", c2.expected_freq)

print("\n== ARE of Wilcoxon vs t: normal 3/pi =", 3 / math.pi, " lower bound 108/125 =", 108 / 125)

print("\n== Exercise NP.3: signed-rank example, differences")
d = np.array([1.8, -0.4, 2.6, 0.9, 3.1, -1.2, 1.5, 2.2])
rk = stats.rankdata(np.abs(d)); Wp = rk[d > 0].sum(); print("ranks |d|", rk, "W+", Wp)
print("exact p one-sided:", stats.wilcoxon(d, alternative="greater").pvalue)
cnt = sum(1 for s in itertools.product([0, 1], repeat=8) if sum(r_ for r_, si in zip(range(1, 9), s) if si) >= Wp)
print("enumeration:", cnt, "/ 256 =", cnt / 256)

print("\n== NP.6: chi-square for a die, 120 rolls")
o = np.array([14, 27, 22, 16, 18, 23]); e = 20
cs = ((o - e)**2 / e).sum(); print("chi2", cs, "p", stats.chi2.sf(cs, 5))

print("\n== NP.14: Monte Carlo p-value with B permutations: SE")
for B in [99, 999, 9999]:
    print(B, "SE at p=0.05:", math.sqrt(0.05 * 0.95 / B))

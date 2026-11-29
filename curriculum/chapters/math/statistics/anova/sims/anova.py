"""Analysis of variance: one-way and two-way ANOVA, ANOVA as regression, and multiple comparisons.

Run: python3 curriculum/chapters/math/statistics/anova/sims/anova.py
"""

import numpy as np
from scipy import stats
from itertools import combinations

# PlantGrowth (Dobson 1983): dried plant weight under a control and two treatments, 10 plants each.
G = {"ctrl": [4.17, 5.58, 5.18, 6.11, 4.50, 4.61, 5.17, 4.53, 5.33, 5.14],
     "trt1": [4.81, 4.17, 4.41, 3.59, 5.87, 3.83, 6.03, 4.89, 4.32, 4.69],
     "trt2": [6.31, 5.12, 5.54, 5.50, 5.37, 5.29, 4.92, 6.15, 5.80, 5.26]}
y = np.concatenate(list(G.values())); g = np.repeat(np.arange(3), 10); k, n = 3, 30
means = np.array([np.mean(v) for v in G.values()]); gm = y.mean()
SSB = 10 * np.sum((means - gm) ** 2); SSW = sum(np.sum((np.array(v) - np.mean(v)) ** 2) for v in G.values()); SST = np.sum((y - gm) ** 2)
F = (SSB / (k - 1)) / (SSW / (n - k))
print("== One-way ANOVA, PlantGrowth")
print("group means", means.round(3), "grand mean", round(gm, 3))
print(f"SSB {SSB:.3f} SSW {SSW:.3f} SST {SST:.3f}; MSB {SSB / 2:.3f} MSW {SSW / 27:.4f}; F {F:.3f} p {stats.f.sf(F, 2, 27):.4f}; R^2 {SSB / SST:.3f}")
print("scipy f_oneway:", stats.f_oneway(*G.values()))

# ANOVA as regression: dummies for trt1, trt2.
X = np.column_stack([np.ones(n), g == 1, g == 2]).astype(float)
b, *_ = np.linalg.lstsq(X, y, rcond=None); r = y - X @ b
print("\n== Regression on dummies: intercept", b[0].round(3), "trt1 - ctrl", b[1].round(3), "trt2 - ctrl", b[2].round(3), "; RSS", round(r @ r, 3))
s2 = r @ r / 27; se = np.sqrt(np.diag(s2 * np.linalg.inv(X.T @ X)))
print("t for trt1, trt2:", (b[1:] / se[1:]).round(3), "p", (2 * stats.t.sf(np.abs(b[1:] / se[1:]), 27)).round(4))

# Pairwise comparisons.
print("\n== Pairwise: unadjusted t (pooled s), Bonferroni, Tukey HSD")
names = list(G); sp = np.sqrt(SSW / 27)
for i, j in combinations(range(3), 2):
    d = means[j] - means[i]; t = d / (sp * np.sqrt(2 / 10)); p = 2 * stats.t.sf(abs(t), 27)
    q = abs(d) / (sp / np.sqrt(10)); pt = stats.studentized_range.sf(q, 3, 27)
    print(f"  {names[j]} - {names[i]}: diff {d:.3f}, t {t:.2f}, p {p:.4f}, Bonferroni {min(1, 3 * p):.4f}, Tukey {pt:.4f}")
qc = stats.studentized_range.ppf(0.95, 3, 27); print("Tukey critical q", round(qc, 3), "HSD", round(qc * sp / np.sqrt(10), 3))
print("scipy tukey_hsd:", stats.tukey_hsd(*G.values()).pvalue.round(4).tolist())

# Family-wise error of all pairwise t-tests under the null.
print("\n== Family-wise error rate of all pairwise 5% t-tests, groups of 10, under H0 (20000 sims)")
r_ = np.random.default_rng(1)
for kk in [3, 5, 10]:
    hits = hitsF = hitsT = 0; R = 20000; dfw = kk * 9
    qcrit = stats.studentized_range.ppf(0.95, kk, dfw); tcrit = stats.t.ppf(0.975, dfw)
    for _ in range(R):
        Y = r_.standard_normal((kk, 10)); m = Y.mean(1); spp = np.sqrt(Y.var(1, ddof=1).mean())
        rng_ = m.max() - m.min()
        hits += rng_ / (spp * np.sqrt(0.2)) > tcrit; hitsT += rng_ / (spp / np.sqrt(10)) > qcrit
        Fv = 10 * np.sum((m - m.mean()) ** 2) / (kk - 1) / spp ** 2; hitsF += Fv > stats.f.ppf(0.95, kk - 1, dfw)
    print(f"  k = {kk:2d} ({kk * (kk - 1) // 2} pairs): any pairwise t significant {hits / R:.3f}; Tukey {hitsT / R:.3f}; F-test {hitsF / R:.3f}")

# Two-way ANOVA with interaction, simulated 2 x 3 design, 10 per cell.
print("\n== Two-way: factor A (2 levels) x B (3 levels), 10 per cell")
r_ = np.random.default_rng(4)
mu = np.array([[10, 14, 18], [10, 12, 13]], float)  # B effect stronger at A = 1: interaction
Y = mu[:, :, None] + 2.5 * r_.standard_normal((2, 3, 10))
cm = Y.mean(2); a_m = Y.mean((1, 2)); b_m = Y.mean((0, 2)); gm2 = Y.mean()
SSA = 30 * np.sum((a_m - gm2) ** 2); SSB2 = 20 * np.sum((b_m - gm2) ** 2)
SSAB = 10 * np.sum((cm - a_m[:, None] - b_m[None, :] + gm2) ** 2); SSE = np.sum((Y - cm[:, :, None]) ** 2)
MSE = SSE / 54
for nm, ss, df in [("A", SSA, 1), ("B", SSB2, 2), ("AB", SSAB, 2)]:
    print(f"  {nm}: SS {ss:.1f} df {df} F {ss / df / MSE:.2f} p {stats.f.sf(ss / df / MSE, df, 54):.2g}")
print("  error: SS", round(SSE, 1), "df 54 MSE", round(MSE, 2), "; cell means", cm.round(2).tolist())

# Power of the one-way F test.
print("\n== Power: 3 groups of n, means 0, 0, delta, sd 1, alpha 0.05")
for nn in [10, 20, 40]:
    for delta in [0.5, 1.0]:
        lam = nn * np.sum((np.array([0, 0, delta]) - delta / 3) ** 2)
        print(f"  n {nn}, delta {delta}: noncentrality {lam:.2f}, power {stats.ncf.sf(stats.f.ppf(0.95, 2, 3 * nn - 3), 2, 3 * nn - 3, lam):.3f}")

print("\n== Exercises")
print("AN.2: F critical 5% for (2, 27):", round(stats.f.ppf(0.95, 2, 27), 3))
print("AN.3: t^2 = F for two groups; ctrl vs trt2 t", round((means[2] - means[0]) / np.sqrt((np.var(G['ctrl'], ddof=1) + np.var(G['trt2'], ddof=1)) / 2 * 0.2), 3))

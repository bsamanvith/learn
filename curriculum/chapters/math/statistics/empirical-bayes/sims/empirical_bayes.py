"""Empirical Bayes and James-Stein shrinkage. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/empirical-bayes/sims/empirical_bayes.py
"""

import numpy as np
from scipy import stats

print("== Hook: Efron and Morris's 1970 batting averages (hits in first 45 at-bats; rest-of-season average)")
names = ["Clemente", "F. Robinson", "F. Howard", "Johnstone", "Berry", "Spencer", "Kessinger", "L. Alvarado", "Santo",
         "Swoboda", "Unser", "Williams", "Scott", "Petrocelli", "E. Rodriguez", "Campaneris", "Munson", "Alvis"]
hits = np.array([18, 17, 16, 15, 14, 14, 13, 12, 11, 11, 10, 10, 10, 10, 10, 9, 8, 7]); y = hits / 45
truth = np.array([.346, .298, .276, .222, .273, .270, .263, .210, .269, .230, .264, .256, .303, .264, .226, .286, .316, .200])
k = len(y); pb = y.mean(); s2 = pb * (1 - pb) / 45; S = np.sum((y - pb)**2); c = 1 - (k - 3) * s2 / S; js = pb + c * (y - pb)
print(f"grand mean {pb:.4f}, sigma^2 {s2:.5f}, S {S:.4f}, shrinkage factor c {c:.3f}")
for nm, a, b, t in zip(names, y, js, truth): print(f"  {nm:13s} MLE {a:.3f}  JS {b:.3f}  truth {t:.3f}")
print("total squared error: MLE", round(np.sum((y - truth)**2), 4), "JS", round(np.sum((js - truth)**2), 4), "ratio", round(np.sum((y - truth)**2) / np.sum((js - truth)**2), 2))
print("players closer with JS:", int(np.sum(np.abs(js - truth) < np.abs(y - truth))), "of", k)
tau2 = max(0.0, S / (k - 1) - s2); print("method-of-moments tau^2", round(tau2, 6), "tau", round(np.sqrt(tau2), 4), "B = tau^2/(tau^2+s^2)", round(tau2 / (tau2 + s2), 3))

print("\n== Risk of James-Stein toward 0, sigma = 1, by simulation (200000 reps)")
r = np.random.default_rng(0)
for kk, theta in [(3, np.zeros(3)), (3, np.full(3, 2.0)), (10, np.zeros(10)), (10, np.linspace(-2, 2, 10)), (10, np.full(10, 5.0)), (100, r.normal(0, 1, 100))]:
    X = theta + r.standard_normal((200000, kk)); n2 = np.sum(X**2, 1)
    J = (1 - (kk - 2) / n2)[:, None] * X; Jp = np.maximum(0, 1 - (kk - 2) / n2)[:, None] * X
    risk = lambda E: np.mean(np.sum((E - theta)**2, 1))
    print(f"k {kk:3d} |theta|^2 {np.sum(theta**2):7.2f}: MLE {risk(X):7.3f}  JS {risk(J):7.3f}  JS+ {risk(Jp):7.3f}  Bayes-oracle k*tau2/(1+tau2) {kk * (np.sum(theta**2) / kk) / (1 + np.sum(theta**2) / kk):7.3f}")
# Exact JS risk at theta = 0: k - (k-2)^2 E[1/chi2_k] = k - (k-2) = 2.
print("exact JS risk at theta = 0 is 2 for every k >= 3")

print("\n== Tweedie's formula and selection bias: 5000 cases, theta = 0 w.p. 0.9, N(3, 1) w.p. 0.1; x = theta + N(0, 1)")
r = np.random.default_rng(1); N = 5000; nonnull = r.random(N) < 0.1; theta = np.where(nonnull, r.normal(3, 1, N), 0.0); x = theta + r.standard_normal(N)
def f_true(z): return 0.9 * stats.norm.pdf(z) + 0.1 * stats.norm.pdf(z, 3, np.sqrt(2))
def fprime_true(z): return 0.9 * -z * stats.norm.pdf(z) + 0.1 * -(z - 3) / 2 * stats.norm.pdf(z, 3, np.sqrt(2))
tw_true = x + fprime_true(x) / f_true(x)
# Lindsey's method: Poisson regression of histogram counts on a polynomial in x (degree 4, and 5 for comparison).
edges = np.linspace(x.min() - 0.01, x.max() + 0.01, 81); cnt, _ = np.histogram(x, edges); mid = (edges[1:] + edges[:-1]) / 2; d = edges[1] - edges[0]
def lindsey(deg):
    P = np.column_stack([mid**j for j in range(deg + 1)]); b = np.zeros(deg + 1); b[0] = np.log(cnt.mean() + 1)
    for _ in range(200):
        mu = np.exp(P @ b); z = P @ b + (cnt - mu) / mu
        bn = np.linalg.solve(P.T @ (P * mu[:, None]), P.T @ (mu * z))
        if np.max(np.abs(bn - b)) < 1e-10: return bn
        b = bn
    return b
top = np.argsort(x)[-20:]
print("top 20 by x: mean x", round(x[top].mean(), 3), "mean theta", round(theta[top].mean(), 3), "Tweedie (true f)", round(tw_true[top].mean(), 3))
print("MSE over top 20: x", round(np.mean((x[top] - theta[top])**2), 3), "Tweedie true f", round(np.mean((tw_true[top] - theta[top])**2), 3))
print("MSE over all: x", round(np.mean((x - theta)**2), 3), "Tweedie true f", round(np.mean((tw_true - theta)**2), 3))
for deg in [3, 4, 5, 6, 7]:
    bb = lindsey(deg); dl = lambda z, bb=bb, deg=deg: sum(j * bb[j] * z**(j - 1) for j in range(1, deg + 1)); tw = x + dl(x)
    print(f"Lindsey degree {deg}: top-20 mean {tw[top].mean():.3f}, top-20 MSE {np.mean((tw[top] - theta[top])**2):.3f}, all MSE {np.mean((tw - theta)**2):.3f}",
          "E[theta|x] at 2, 3, 4:", [round(z0 + dl(z0), 3) for z0 in [2.0, 3.0, 4.0]])
beta = lindsey(4)
for z0 in [2.0, 3.0, 4.0]: print(f"  E[theta | x = {z0}] true {z0 + fprime_true(z0) / f_true(z0):.3f}")

print("\n== Local false discovery rate on the same data (test theta = 0)")
fdr_true = lambda z: 0.9 * stats.norm.pdf(z) / f_true(z)
fhat = lambda z: np.exp(sum(beta[j] * z**j for j in range(5))) / (N * d)
for z0 in [2.0, 2.5, 3.0, 3.5]: print(f"  fdr({z0}) true {fdr_true(z0):.3f}, estimated (pi0 = 0.9 known) {0.9 * stats.norm.pdf(z0) / fhat(z0):.3f}")
# Reject where fdr <= 0.2 vs BH at q = 0.1 (one-sided p-values).
rej_fdr = fdr_true(x) <= 0.2; p = stats.norm.sf(x); o = np.sort(p); kmax = np.max(np.where(o <= 0.1 * np.arange(1, N + 1) / N)[0]) + 1; rej_bh = p <= o[kmax - 1]
for nm, rj in [("fdr <= 0.2", rej_fdr), ("BH q = 0.1", rej_bh)]:
    print(f"  {nm}: {rj.sum()} rejections, false discovery proportion {np.mean(~nonnull[rj]):.3f}, threshold x > {x[rj].min():.2f}")
# Tail-area Fdr at the BH threshold.
zt = x[rej_bh].min(); print("  tail-area Fdr at that threshold:", round(0.9 * stats.norm.sf(zt) / np.mean(x >= zt), 3))

print("\n== Exercises")
xx = np.array([3.0, -1.0, 2.0, 0.5, 1.5]); kk = 5; c0 = 1 - (kk - 2) / np.sum(xx**2)
print("EB.1 JS toward 0 for x =", xx, "factor", round(c0, 4), "estimate", np.round(c0 * xx, 3))
xb = xx.mean(); c1 = 1 - (kk - 3) / np.sum((xx - xb)**2); print("     toward the mean", round(xb, 2), "factor", round(c1, 4), "estimate", np.round(xb + c1 * (xx - xb), 3))
print("EB.2 Bayes risk ratio tau^2/(tau^2+1) at tau^2 = 1/4, 1, 4:", [round(t / (t + 1), 3) for t in [0.25, 1, 4]])
print("EB.6 Poisson Tweedie (Robbins): counts 0..4 with frequencies", [7840, 1317, 239, 42, 14], "->",
      [round((j + 1) * f1 / f0, 3) for j, (f0, f1) in enumerate(zip([7840, 1317, 239, 42], [1317, 239, 42, 14]))])

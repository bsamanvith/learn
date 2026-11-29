"""Model selection: cross-validation, AIC and BIC. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/model-selection/sims/model_selection.py
"""

import numpy as np
from scipy import stats

rng = np.random.default_rng(12)


def ols(X, y):
    n, p = X.shape
    Q, R = np.linalg.qr(X)
    b = np.linalg.solve(R, Q.T @ y); e = y - X @ b; rss = e @ e
    s2 = rss / (n - p); XtXi = np.linalg.inv(R.T @ R)
    se = np.sqrt(s2 * np.diag(XtXi)); t = b / se
    return dict(b=b, rss=rss, p=2 * stats.t.sf(np.abs(t), n - p), h=(Q**2).sum(1), e=e)


def freedman(n=100, p=50, alpha=0.25, g=rng):
    X = g.normal(size=(n, p)); y = g.normal(size=n)
    X1 = np.c_[np.ones(n), X]; r = ols(X1, y)
    keep = np.where(r["p"][1:] < alpha)[0]
    X2 = np.c_[np.ones(n), X[:, keep]]; r2 = ols(X2, y)
    tss = ((y - y.mean()) ** 2).sum(); R2 = 1 - r2["rss"] / tss; q = len(keep)
    F = (R2 / q) / ((1 - R2) / (n - q - 1)) if q else 0
    pF = stats.f.sf(F, q, n - q - 1) if q else 1
    return q, int((r2["p"][1:] < 0.05).sum()), R2, pF


print("1. Hook: Freedman's paradox, n = 100, 50 noise predictors, screen at p < 0.25")
q, s, R2, pF = freedman(g=np.random.default_rng(1983))
print(f"   one run: kept {q}, significant at 0.05 after refit {s}, R^2 {R2:.3f}, overall F p = {pF:.4f}")
res = np.array([freedman(g=np.random.default_rng(i)) for i in range(2000)])
print(f"   2000 runs: mean kept {res[:,0].mean():.1f}, mean significant {res[:,1].mean():.1f}, mean R^2 {res[:,2].mean():.3f}, "
      f"P(F p < 0.05) = {np.mean(res[:,3] < 0.05):.3f}")

print("\n2. Optimism of the training error (fixed design): E train = s2(1 - p/n), E in-sample test = s2(1 + p/n)")
n, sig = 20, 1.0
for p in (2, 5, 10):
    print(f"   n = {n}, p = {p}: train {sig*(1-p/n):.2f}, test {sig*(1+p/n):.2f}, optimism 2p/n = {2*p/n:.2f}")

print("\n3. Worked: polynomial degree, f(x) = sin(3x) on [-1, 1], n = 20, sigma = 0.3")
f = lambda x: np.sin(3 * x)
cheb = lambda x, d: np.polynomial.chebyshev.chebvander(x, d)
g = np.random.default_rng(7)
x = np.sort(g.uniform(-1, 1, 20)); y = f(x) + 0.3 * g.normal(size=20)
xg = np.linspace(-1, 1, 2001)
rows = []
for d in range(0, 11):
    X = cheb(x, d); r = ols(X, y); n, p = X.shape
    loo = np.mean((r["e"] / (1 - r["h"])) ** 2)
    aic = n * np.log(r["rss"] / n) + 2 * (p + 1); bic = n * np.log(r["rss"] / n) + np.log(n) * (p + 1)
    test = 0.09 + np.mean((f(xg) - cheb(xg, d) @ r["b"]) ** 2)
    rows.append((d, r["rss"] / n, loo, aic, bic, test))
    print(f"   degree {d:2d}: train {r['rss']/n:.4f}  LOOCV {loo:.4f}  AIC {aic:7.2f}  BIC {bic:7.2f}  test {test:.4f}")
R = np.array(rows)
for j, nm in [(2, "LOOCV"), (3, "AIC"), (4, "BIC"), (5, "test (oracle)")]:
    print(f"   {nm} picks degree {int(R[np.argmin(R[:, j]), 0])}")
# 5-fold CV
idx = g.permutation(20); folds = np.array_split(idx, 5)
cv5 = []
for d in range(0, 11):
    err = 0
    for fo in folds:
        tr = np.setdiff1d(idx, fo); r = ols(cheb(x[tr], d), y[tr])
        err += ((y[fo] - cheb(x[fo], d) @ r["b"]) ** 2).sum()
    cv5.append(err / 20)
print("   5-fold CV:", " ".join(f"{v:.3f}" for v in cv5), "-> picks", int(np.argmin(cv5)))

print("\n4. AIC vs BIC over 2000 datasets: true degree 3 (cubic), n = 30 and 300")
for n in (30, 300):
    picks = {"AIC": [], "BIC": [], "LOOCV": []}
    for i in range(2000):
        gg = np.random.default_rng(10_000 + i)
        x = gg.uniform(-1, 1, n); y = x - 1.5 * x**3 + 0.3 * gg.normal(size=n)
        sc = {"AIC": [], "BIC": [], "LOOCV": []}
        for d in range(0, 9):
            X = cheb(x, d); r = ols(X, y); p = d + 1
            sc["AIC"].append(n * np.log(r["rss"] / n) + 2 * (p + 1))
            sc["BIC"].append(n * np.log(r["rss"] / n) + np.log(n) * (p + 1))
            sc["LOOCV"].append(np.mean((r["e"] / (1 - r["h"])) ** 2))
        for k in picks: picks[k].append(int(np.argmin(sc[k])))
    for k, v in picks.items():
        v = np.array(v)
        print(f"   n = {n}, {k}: P(pick 3) = {np.mean(v == 3):.3f}, P(pick > 3) = {np.mean(v > 3):.3f}, P(pick < 3) = {np.mean(v < 3):.3f}")
print(f"   P(chi2_1 > 2) = {stats.chi2.sf(2, 1):.3f}; P(chi2_1 > log 300) = {stats.chi2.sf(np.log(300), 1):.4f}")

print("\n5. Faded: LOOCV shortcut on five points")
x = np.array([1., 2, 3, 4, 5]); y = np.array([1.2, 1.9, 3.2, 3.8, 5.6])
X = np.c_[np.ones(5), x]; r = ols(X, y)
print("   residuals", np.round(r["e"], 3), "leverages", np.round(r["h"], 3))
loo_e = r["e"] / (1 - r["h"]); print("   LOO residuals", np.round(loo_e, 3), "LOOCV", round(np.mean(loo_e**2), 4))
# brute force check
bf = []
for i in range(5):
    m = np.arange(5) != i; rr = ols(X[m], y[m]); bf.append(y[i] - X[i] @ rr["b"])
print("   brute force", np.round(bf, 3))

print("\n6. Post-selection: naive CI coverage for the selected coefficient")
# pick the larger of two noisy estimates and report its naive 95% CI; true effects both 0
z = rng.normal(size=(200000, 2)); j = np.abs(z).argmax(1); sel = z[np.arange(len(z)), j]
print(f"   coverage of naive CI for the winner (both true effects 0): {np.mean(np.abs(sel) < 1.96):.3f}")
z = rng.normal(size=(200000, 10)); sel = np.abs(z).max(1)
print(f"   with 10 candidates: {np.mean(sel < 1.96):.3f}")

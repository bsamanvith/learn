"""Linear models: Gauss–Markov and inference. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/linear-models/sims/linear_models.py
"""

import numpy as np
from scipy import stats

rng = np.random.default_rng(4)

def ols(X, y):
    n, p = X.shape
    XtXi = np.linalg.inv(X.T @ X); b = XtXi @ X.T @ y
    e = y - X @ b; rss = e @ e; s2 = rss / (n - p)
    se = np.sqrt(s2 * np.diag(XtXi)); t = b / se
    return dict(b=b, se=se, t=t, p=2 * stats.t.sf(np.abs(t), n - p), rss=rss, s2=s2, XtXi=XtXi, e=e)

print("1. Hook: two nearly collinear predictors")
n = 40
g = np.random.default_rng(11)
x1 = g.normal(0, 1, n); x2 = 0.98 * x1 + np.sqrt(1 - 0.98**2) * g.normal(0, 1, n)
y = 1 + 0.5 * x1 + 0.5 * x2 + g.normal(0, 1, n)
X = np.c_[np.ones(n), x1, x2]; r = ols(X, y)
print(f"   corr(x1,x2) = {np.corrcoef(x1, x2)[0,1]:.3f}")
for j, nm in enumerate(["intercept", "x1", "x2"]):
    print(f"   {nm}: b {r['b'][j]:.3f} se {r['se'][j]:.3f} t {r['t'][j]:.2f} p {r['p'][j]:.3f}")
r0 = ols(np.ones((n, 1)), y)
F = ((r0['rss'] - r['rss']) / 2) / (r['rss'] / (n - 3))
print(f"   F (both slopes 0) = {F:.2f} on (2, {n-3}), p = {stats.f.sf(F, 2, n-3):.2e}")
R2 = 1 - r['rss'] / r0['rss']; print(f"   R^2 = {R2:.3f}")
for nm, xx in [("x1", x1), ("x2", x2)]:
    rr = ols(np.c_[np.ones(n), xx], y); print(f"   {nm} alone: b {rr['b'][1]:.3f} se {rr['se'][1]:.3f} t {rr['t'][1]:.2f}")
rho = np.corrcoef(x1, x2)[0, 1]; print(f"   VIF = 1/(1 - r^2) = {1/(1-rho**2):.1f}; sqrt = {np.sqrt(1/(1-rho**2)):.2f}")
print(f"   b1 + b2 = {r['b'][1]+r['b'][2]:.3f}, se {np.sqrt(r['s2']*(r['XtXi'][1,1]+r['XtXi'][2,2]+2*r['XtXi'][1,2])):.3f}")

print("\n2. Simple regression by hand: 8 points")
xs = np.array([1, 2, 3, 4, 5, 6, 7, 8], float); ys = np.array([2.1, 2.9, 3.2, 4.8, 5.1, 5.3, 6.8, 7.4])
r = ols(np.c_[np.ones(8), xs], ys)
Sxx = ((xs - xs.mean())**2).sum(); Sxy = ((xs - xs.mean()) * (ys - ys.mean())).sum()
print(f"   xbar {xs.mean()}, ybar {ys.mean():.4f}, Sxx {Sxx}, Sxy {Sxy:.4f}")
print(f"   slope {r['b'][1]:.4f} intercept {r['b'][0]:.4f} RSS {r['rss']:.4f} s {np.sqrt(r['s2']):.4f}")
print(f"   se(slope) {r['se'][1]:.4f} t {r['t'][1]:.2f} p {r['p'][1]:.2e}; t_6 97.5% {stats.t.ppf(0.975, 6):.3f}")
lo, hi = r['b'][1] - stats.t.ppf(0.975, 6) * r['se'][1], r['b'][1] + stats.t.ppf(0.975, 6) * r['se'][1]
print(f"   95% CI slope ({lo:.3f}, {hi:.3f})")
x0 = 10; yhat = r['b'][0] + r['b'][1] * x0; s = np.sqrt(r['s2'])
se_mean = s * np.sqrt(1 / 8 + (x0 - xs.mean())**2 / Sxx); se_pred = s * np.sqrt(1 + 1 / 8 + (x0 - xs.mean())**2 / Sxx)
q = stats.t.ppf(0.975, 6)
print(f"   at x=10: yhat {yhat:.3f}; mean CI +- {q*se_mean:.3f}; prediction PI +- {q*se_pred:.3f}")
H = np.c_[np.ones(8), xs] @ r['XtXi'] @ np.c_[np.ones(8), xs].T
print(f"   leverages {np.diag(H).round(3)} sum {np.trace(H):.3f}")

print("\n3. Gauss-Markov: OLS vs another linear unbiased estimator (slope from endpoints)")
R = 200000
E = rng.normal(0, 1, (R, 8)); Y = 1 + 0.7 * xs + E
b_ols = ((xs - xs.mean()) * (Y - Y.mean(1, keepdims=True))).sum(1) / Sxx
b_end = (Y[:, -1] - Y[:, 0]) / (xs[-1] - xs[0])
print(f"   OLS slope var {b_ols.var():.5f} (theory 1/Sxx = {1/Sxx:.5f}); endpoints var {b_end.var():.5f} (theory 2/49 = {2/49:.5f})")
# Heteroscedastic errors: weighted LS beats OLS.
sd = xs / 4; Y = 1 + 0.7 * xs + rng.normal(0, 1, (R, 8)) * sd
b_ols = ((xs - xs.mean()) * (Y - Y.mean(1, keepdims=True))).sum(1) / Sxx
Xd = np.c_[np.ones(8), xs]; W = np.diag(1 / sd**2); A = np.linalg.inv(Xd.T @ W @ Xd) @ Xd.T @ W
b_wls = Y @ A[1]
print(f"   heteroscedastic (sd = x/4): OLS var {b_ols.var():.5f}, WLS var {b_wls.var():.5f}")
naive = []
for i in range(2000):
    rr = ols(Xd, Y[i]); naive.append(rr['se'][1] ** 2)
print(f"   mean of naive OLS se^2 {np.mean(naive):.5f} vs true OLS var {b_ols.var():.5f}")

print("\n4. s^2 unbiased and RSS/sigma^2 ~ chi2_{n-p}; t-interval coverage")
n, p = 20, 4
X = np.c_[np.ones(n), rng.normal(size=(n, p - 1))]; beta = np.array([1, 2, -1, 0.5]); XtXi = np.linalg.inv(X.T @ X)
Y = X @ beta + rng.normal(0, 2, (R, n)); B = Y @ (XtXi @ X.T).T
rss = ((Y - B @ X.T) ** 2).sum(1)
print(f"   E[RSS]/(n-p) = {rss.mean()/(n-p):.3f} (sigma^2 = 4); var(RSS/4) = {(rss/4).var():.2f} (2(n-p) = {2*(n-p)})")
se = np.sqrt(rss / (n - p) * XtXi[1, 1]); q = stats.t.ppf(0.975, n - p)
print(f"   coverage of 95% t-interval for beta_1: {np.mean(np.abs(B[:,1]-2) <= q*se):.4f}")
print(f"   corr(b1, RSS) = {np.corrcoef(B[:,1], rss)[0,1]:.4f}")

print("\n5. F-test for a nested model: 3 groups as dummies (from the anova-style example)")
groups = [np.array([5.1, 4.8, 5.6, 5.0, 5.3]), np.array([5.9, 6.2, 5.7, 6.4, 6.0]), np.array([5.2, 5.5, 4.9, 5.4, 5.6])]
yy = np.concatenate(groups); G = np.repeat([0, 1, 2], 5)
X1 = np.c_[np.ones(15), G == 1, G == 2].astype(float); r1 = ols(X1, yy); r0 = ols(np.ones((15, 1)), yy)
F = ((r0['rss'] - r1['rss']) / 2) / (r1['rss'] / 12)
print(f"   RSS0 {r0['rss']:.4f} RSS1 {r1['rss']:.4f} F {F:.2f} p {stats.f.sf(F, 2, 12):.2e}  F_2,12 95% {stats.f.ppf(0.95,2,12):.3f}")
print("   scipy f_oneway:", stats.f_oneway(*groups))

print("\n6. Exercises")
print(f"   LM.3 t_20 97.5% {stats.t.ppf(0.975, 20):.3f}")
print(f"   LM.9 VIF at R_j^2 = 0.9: {1/(1-0.9):.0f}, se factor {np.sqrt(10):.2f}")
print(f"   LM.6 F with R^2: n=50, p=4 (3 slopes), R^2=0.2: F = {(0.2/3)/(0.8/46):.3f}, p = {stats.f.sf((0.2/3)/(0.8/46), 3, 46):.4f}")

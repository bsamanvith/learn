"""Regression diagnostics. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/regression-diagnostics/sims/regression_diagnostics.py
"""

import numpy as np
from scipy import stats


def ols(X, y):
    XtXi = np.linalg.inv(X.T @ X); b = XtXi @ X.T @ y; e = y - X @ b
    n, p = X.shape; s2 = e @ e / (n - p); h = np.einsum("ij,jk,ik->i", X, XtXi, X)
    return b, e, s2, h, XtXi


def design(x): return np.column_stack([np.ones(len(x)), x])


print("== Hook: Anscombe's quartet")
x123 = np.array([10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5], float)
Y = {"I": [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68],
     "II": [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74],
     "III": [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73],
     "IV": [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89]}
X4 = np.array([8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8], float)
for k, y in Y.items():
    x = X4 if k == "IV" else x123; y = np.array(y); b, e, s2, h, _ = ols(design(x), y)
    r = np.corrcoef(x, y)[0, 1]
    print(f"{k:3s} mean x {x.mean():.2f} var x {x.var(ddof=1):.2f} mean y {y.mean():.2f} var y {y.var(ddof=1):.3f} r {r:.3f} "
          f"line {b[0]:.2f} + {b[1]:.3f}x R2 {r*r:.3f} max h {h.max():.3f}")
# Dataset III without its outlier; dataset IV's leverage.
x, y = x123, np.array(Y["III"]); keep = y < 12; b = ols(design(x[keep]), y[keep])[0]; print("III without outlier: line", np.round(b, 4))
b, e, s2, h, _ = ols(design(x), y); n, p = 11, 2; r_int = e / np.sqrt(s2 * (1 - h))
r_ext = r_int * np.sqrt((n - p - 1) / (n - p - r_int**2)); i = np.argmax(np.abs(r_ext))
print("III outlier: internally studentised", round(r_int[i], 3), "externally", round(r_ext[i], 2),
      "Bonferroni p", round(min(1, n * 2 * stats.t.sf(abs(r_ext[i]), n - p - 1)), 5))
D = r_int**2 * h / (p * (1 - h)); print("III Cook's D at outlier", round(D[i], 3))

print("\n== Worked (a): leverage and influence. 20 points y = 2 + 0.5x + N(0,1), x ~ U(0,10), plus one at (25, 5)")
r = np.random.default_rng(3); x = np.sort(r.uniform(0, 10, 20)); y = 2 + 0.5 * x + r.standard_normal(20)
b0 = ols(design(x), y)[0]; print("fit without the point:", np.round(b0, 3))
xa, ya = np.append(x, 25), np.append(y, 5.0); n, p = 21, 2
b, e, s2, h, XtXi = ols(design(xa), ya); r_int = e / np.sqrt(s2 * (1 - h)); D = r_int**2 * h / (p * (1 - h))
r_ext = r_int * np.sqrt((n - p - 1) / (n - p - r_int**2))
print("fit with:", np.round(b, 3), "leverage", round(h[-1], 3), "2p/n", round(2 * p / n, 3), "raw residual", round(e[-1], 3),
      "studentised (int, ext)", round(r_int[-1], 2), round(r_ext[-1], 2), "Cook's D", round(D[-1], 3), "next largest D", round(np.sort(D)[-2], 3))
print("sum of leverages", round(h.sum(), 6), "F(2,19) median", round(stats.f.median(p, n - p), 3))
# Leave-one-out identity.
loo = b - XtXi @ design(xa)[-1] * e[-1] / (1 - h[-1]); print("leave-one-out by formula", np.round(loo, 4), "direct", np.round(b0, 4))
print("deleted residual e/(1-h)", round(e[-1] / (1 - h[-1]), 3), "direct", round(5 - (b0[0] + 25 * b0[1]), 3))
# The same x but y on the line: high leverage, no influence.
yg = np.append(y, b0[0] + 25 * b0[1] + 0.3); bg, eg, s2g, hg, _ = ols(design(xa), yg)
rg = eg / np.sqrt(s2g * (1 - hg)); print("good leverage point: Cook's D", round((rg**2 * hg / (p * (1 - hg)))[-1], 4), "slope", round(bg[1], 3))

print("\n== Worked (b): heteroscedasticity, y = 1 + 2x + e, sd(e) = x, x ~ Exp(1), n = 50; coverage of the slope CI")
R = 20000; r = np.random.default_rng(5); cov = {"classical": 0, "HC0": 0, "HC3": 0}; ratios = []
for _ in range(R):
    x = r.exponential(1, 50); X = design(x); y = 1 + 2 * x + x * r.standard_normal(50)
    b, e, s2, h, XtXi = ols(X, y); se_c = np.sqrt(s2 * XtXi[1, 1])
    M0 = XtXi @ (X.T * e**2) @ X @ XtXi; M3 = XtXi @ (X.T * (e / (1 - h))**2) @ X @ XtXi
    q = stats.t.isf(0.025, 48)
    for name, se in [("classical", se_c), ("HC0", np.sqrt(M0[1, 1])), ("HC3", np.sqrt(M3[1, 1]))]:
        cov[name] += abs(b[1] - 2) < q * se
    ratios.append(np.sqrt(M3[1, 1]) / se_c)
print({k: round(v / R, 4) for k, v in cov.items()}, "median HC3/classical SE", round(np.median(ratios), 3))
# One sample: Breusch-Pagan.
r = np.random.default_rng(11); x = r.exponential(1, 50); X = design(x); y = 1 + 2 * x + x * r.standard_normal(50)
b, e, s2, h, XtXi = ols(X, y); aux = ols(X, e**2); R2 = 1 - np.sum(aux[1]**2) / np.sum((e**2 - np.mean(e**2))**2); print("Koenker n R^2", round(50 * R2, 2), "p", round(stats.chi2.sf(50 * R2, 1), 4))
M3 = XtXi @ (X.T * (e / (1 - h))**2) @ X @ XtXi; print("this sample: slope", round(b[1], 3), "classical SE", round(np.sqrt(s2 * XtXi[1, 1]), 3), "HC3 SE", round(np.sqrt(M3[1, 1]), 3))
# WLS with weights 1/x^2.
w = 1 / x**2; Xw = X * np.sqrt(w)[:, None]; yw = y * np.sqrt(w); bw, ew, s2w, _, XtXiw = ols(Xw, yw)
print("WLS slope", round(bw[1], 3), "SE", round(np.sqrt(s2w * XtXiw[1, 1]), 3))

print("\n== Collinearity: VIF and condition number")
for rho in [0.5, 0.9, 0.95, 0.99]: print("rho", rho, "VIF", round(1 / (1 - rho**2), 2), "sd inflation", round(np.sqrt(1 / (1 - rho**2)), 2))
r = np.random.default_rng(7); n = 100; z1 = r.standard_normal(n); z2 = 0.95 * z1 + np.sqrt(1 - 0.95**2) * r.standard_normal(n); z3 = r.standard_normal(n)
Z = np.column_stack([z1, z2, z3]); Zs = (Z - Z.mean(0)) / Z.std(0); Rm = np.corrcoef(Z.T); vif = np.diag(np.linalg.inv(Rm))
ev = np.linalg.eigvalsh(Zs.T @ Zs / n); print("sample VIFs", np.round(vif, 2), "eigenvalues of correlation", np.round(ev, 4), "condition number", round(np.sqrt(ev.max() / ev.min()), 2))

print("\n== Residual-vs-fitted for a missed curve: y = x^2 + noise fitted with a line, x in [0, 3]")
r = np.random.default_rng(2); x = np.linspace(0, 3, 40); y = x**2 + 0.5 * r.standard_normal(40); b, e, *_ = ols(design(x), y)
print("R2 of the line", round(1 - e @ e / np.sum((y - y.mean())**2), 3), "residuals at ends and middle", np.round([e[:5].mean(), e[18:22].mean(), e[-5:].mean()], 3))
b2, e2, *_ = ols(np.column_stack([np.ones(40), x, x**2]), y); print("with x^2: R2", round(1 - e2 @ e2 / np.sum((y - y.mean())**2), 3))

print("\n== Exercises")
# RD.1 leverage in simple regression
x = np.array([1, 2, 3, 4, 10.0]); h = ols(design(x), x * 0 + np.arange(5.0))[3]; print("RD.1 leverages", np.round(h, 3))
# RD.4 Cook's D from summary numbers: r_int = 2.5, h = 0.4, p = 3
print("RD.4 Cook's D", round(2.5**2 * 0.4 / (3 * 0.6), 4))
# RD.5 externally studentised from internal: r = 2.5, n = 30, p = 3
ri = 2.5; print("RD.5 external", round(ri * np.sqrt((30 - 3 - 1) / (30 - 3 - ri**2)), 3), "Bonferroni cut", round(stats.t.isf(0.05 / 60, 26), 3))
# RD.6 VIF from R_j^2 = 0.8: 5; sd inflation 2.236
print("RD.6 VIF", 1 / (1 - 0.8), round(np.sqrt(5), 3))
# RD.7 outlier test with n = 20, p = 2, r = 3.2
ri, n, p = 3.2, 20, 2; t = ri * np.sqrt((n - p - 1) / (n - p - ri**2)); print("RD.7 external", round(t, 3), "Bonferroni cut", round(stats.t.isf(0.05 / 40, n - p - 1), 3), "p", round(min(1, 2 * n * stats.t.sf(t, n - p - 1)), 4))
# RD.6 kurtosis of the design: exponential x has kurtosis 9
r = np.random.default_rng(0); x = r.exponential(1, 10**6); d = x - x.mean(); print("RD.6 kurtosis of Exp(1)", round(len(d) * np.sum(d**4) / np.sum(d**2)**2, 2))
# RD.14 at n = 500
R = 5000; r = np.random.default_rng(9); cov = np.zeros(3)
for _ in range(R):
    x = r.exponential(1, 500); X = design(x); y = 1 + 2 * x + x * r.standard_normal(500)
    b, e, s2, h, XtXi = ols(X, y); q = stats.t.isf(0.025, 498)
    ses = [np.sqrt(s2 * XtXi[1, 1]), np.sqrt((XtXi @ (X.T * e**2) @ X @ XtXi)[1, 1]), np.sqrt((XtXi @ (X.T * (e / (1 - h))**2) @ X @ XtXi)[1, 1])]
    cov += [abs(b[1] - 2) < q * se for se in ses]
print("RD.14 coverage at n = 500 (classical, HC0, HC3):", np.round(cov / R, 4))

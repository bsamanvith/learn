"""Ridge, lasso and sparse regression. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/regularised-regression/sims/regularised_regression.py
Coordinate descent is written out (no scikit-learn needed).
"""

import numpy as np

soft = lambda z, t: np.sign(z) * np.maximum(np.abs(z) - t, 0.0)


def lasso_cd(X, y, lam, b=None, iters=300, tol=1e-7):
    """Minimise (1/2n)||y - Xb||^2 + lam ||b||_1 for standardised X, centred y."""
    n, p = X.shape; b = np.zeros(p) if b is None else b.copy()
    r = y - X @ b; cn = (X**2).sum(0) / n
    for _ in range(iters):
        mx = 0.0
        for j in range(p):
            old = b[j]; z = X[:, j] @ r / n + cn[j] * old
            b[j] = soft(z, lam) / cn[j]
            if b[j] != old: r -= X[:, j] * (b[j] - old); mx = max(mx, abs(b[j] - old))
        if mx < tol: break
    return b


def ridge(X, y, lam):
    """Minimise (1/2n)||y - Xb||^2 + (lam/2)||b||^2."""
    n, p = X.shape
    return np.linalg.solve(X.T @ X / n + lam * np.eye(p), X.T @ y / n)


def make(n, p, rho, beta, sigma, g):
    C = rho ** np.abs(np.subtract.outer(np.arange(p), np.arange(p)))
    X = g.multivariate_normal(np.zeros(p), C, size=n)
    return X, X @ beta + sigma * g.normal(size=n), C


def standardise(X, y):
    mx, sx = X.mean(0), X.std(0); my = y.mean()
    return (X - mx) / sx, y - my, (mx, sx, my)


def cv_path(X, y, lams, fit, k=5, g=None):
    n = len(y); idx = g.permutation(n); folds = np.array_split(idx, k); err = np.zeros((k, len(lams)))
    for f, te in enumerate(folds):
        tr = np.setdiff1d(idx, te); Xs, ys, (mx, sx, my) = standardise(X[tr], y[tr]); b = None
        for i, lam in enumerate(lams):
            b = fit(Xs, ys, lam) if fit is ridge else lasso_cd(Xs, ys, lam, b)
            pred = ((X[te] - mx) / sx) @ b + my; err[f, i] = np.mean((y[te] - pred) ** 2)
    m = err.mean(0); se = err.std(0, ddof=1) / np.sqrt(k)
    return m, se


REPS = 40
print("1. Hook: n = 60, p = 30, 5 true non-zero coefficients, AR(0.6) correlation, sigma = 2")
p = 30; beta = np.zeros(p); beta[[0, 4, 9, 14, 19]] = [2, -1.5, 1, 0.8, -0.5]
lamL = np.exp(np.linspace(np.log(1.5), np.log(0.005), 40)); lamR = np.exp(np.linspace(np.log(500), np.log(1e-3), 40))
res = []
for rep in range(REPS):
    g = np.random.default_rng(rep)
    X, y, Cm = make(60, p, 0.6, beta, 2.0, g)
    Xs, ys, (mx, sx, my) = standardise(X, y)
    # prediction error on new x: (b - beta)^T C (b - beta), coefficients back on the original scale
    pe = lambda bs: (bs / sx - beta) @ Cm @ (bs / sx - beta)
    ols = np.linalg.lstsq(Xs, ys, rcond=None)[0]
    mR, _ = cv_path(X, y, lamR, ridge, g=g); bR = ridge(Xs, ys, lamR[np.argmin(mR)])
    mL, seL = cv_path(X, y, lamL, lasso_cd, g=g); bL = lasso_cd(Xs, ys, lamL[np.argmin(mL)])
    i1 = np.where(mL <= mL.min() + seL[np.argmin(mL)])[0][0]; b1 = lasso_cd(Xs, ys, lamL[i1])
    sup = beta != 0; bo = np.zeros(p); bo[sup] = np.linalg.lstsq(Xs[:, sup], ys, rcond=None)[0]
    res.append([pe(ols), pe(bR), pe(bL), pe(b1), pe(bo), (bL != 0).sum(), (b1 != 0).sum(), (bL[sup] != 0).sum(), (b1[sup] != 0).sum()])
    if rep == 0:
        print(f"   rep 0: excess prediction error OLS {pe(ols):.2f}, ridge {pe(bR):.2f}, lasso {pe(bL):.2f}, lasso 1-SE {pe(b1):.2f}, oracle {pe(bo):.2f}; lasso non-zeros {(bL!=0).sum()}")
R = np.array(res)
print(f"   mean over {REPS}: OLS {R[:,0].mean():.2f}, ridge {R[:,1].mean():.2f}, lasso (min CV) {R[:,2].mean():.2f}, lasso 1-SE {R[:,3].mean():.2f}, oracle OLS {R[:,4].mean():.2f}")
print(f"   lasso non-zeros: min-CV {R[:,5].mean():.1f} (true ones kept {R[:,7].mean():.2f} of 5), 1-SE {R[:,6].mean():.1f} (kept {R[:,8].mean():.2f})")
print(f"   noise variance sigma^2 = 4, so test MSE = 4 + these")

print("\n2. Orthonormal design: beta_ols = (3, 1.2, 0.4, -0.1), lambda = 0.5")
b = np.array([3, 1.2, 0.4, -0.1]); lam = 0.5
print("   ridge b/(1+lam):", np.round(b / (1 + lam), 3))
print("   lasso soft(b, lam):", soft(b, lam))
print("   best subset (hard threshold at sqrt(2 lam) =", round(np.sqrt(2 * lam), 3), "):", np.where(np.abs(b) > np.sqrt(2 * lam), b, 0))

print("\n3. Ridge beats OLS, one coefficient, orthonormal: MSE(lam) = (s2 + lam^2 b^2)/(1+lam)^2")
s2, bb = 1.0, 1.0
for lam in (0, 0.5, 1, 2):
    print(f"   s2 = 1, beta = 1, lam = {lam}: MSE {(s2 + lam**2 * bb**2) / (1 + lam)**2:.3f}")
print("   optimum lam* = s2/beta^2 = 1, MSE = s2 beta^2/(s2 + beta^2) = 0.5")

print("\n4. SVD shrinkage: two standardised predictors with correlation 0.9, n = 100")
Cm = np.array([[1, .9], [.9, 1]]); ev = np.linalg.eigvalsh(Cm)[::-1]; d2 = 100 * ev
for lam in (1, 10, 100):
    print(f"   lambda = {lam} (on X^T X scale): shrink factors d^2/(d^2+lam) = {np.round(d2 / (d2 + lam), 3)}; df = {np.sum(d2/(d2+lam)):.3f}")

print("\n5. Tibshirani's example: beta = (3, 1.5, 0, 0, 2, 0, 0, 0), rho = 0.5, sigma = 3, n = 40")
beta8 = np.array([3, 1.5, 0, 0, 2, 0, 0, 0.])
g = np.random.default_rng(1996); X, y, C8 = make(40, 8, 0.5, beta8, 3.0, g)
Xs, ys, (mx, sx, my) = standardise(X, y)
lams = np.exp(np.linspace(np.log(2.5), np.log(0.005), 60)); m, se = cv_path(X, y, lams, lasso_cd, g=g)
imin = np.argmin(m); i1 = np.where(m <= m[imin] + se[imin])[0][0]
print(f"   lambda_min = {lams[imin]:.3f}, CV {m[imin]:.2f}; lambda_1se = {lams[i1]:.3f}, CV {m[i1]:.2f}")
print("   lasso at lambda_min (original scale):", np.round(lasso_cd(Xs, ys, lams[imin]) / sx, 2))
print("   lasso at lambda_1se:", np.round(lasso_cd(Xs, ys, lams[i1]) / sx, 2))
print("   OLS:", np.round(np.linalg.lstsq(Xs, ys, rcond=None)[0] / sx, 2))
print(f"   lambda_max (all zero) = max |x_j^T y|/n = {np.max(np.abs(Xs.T @ ys))/40:.3f}")

print("\n6. Faded: one coordinate-descent step")
z = 0.83; lam = 0.3
print(f"   z = {z}, lambda = {lam}: soft(z) = {soft(z, lam):.2f}; z = -0.2 -> {soft(-0.2, lam):.2f}; z = -0.65 -> {soft(-0.65, lam):.2f}")

"""High-dimensional statistics: the lasso's s log d / n rate, the max of Gaussians, spiked covariance (BBP), and minimax lower bounds.

Run: python3 curriculum/chapters/math/statistics/high-dimensional-statistics/sims/high_dimensional.py
"""

import numpy as np


def lasso_cd(X, y, lam, iters=500, tol=1e-8, b=None):
    """Coordinate descent for (1/2n)||y - Xb||^2 + lam ||b||_1."""
    n, d = X.shape; b = np.zeros(d) if b is None else b.copy(); r = y - X @ b; cn = (X ** 2).sum(0) / n
    for _ in range(iters):
        mx = 0.0
        for j in range(d):
            bj = b[j]; rho = X[:, j] @ r / n + cn[j] * bj
            nb = np.sign(rho) * max(abs(rho) - lam, 0) / cn[j]
            if nb != bj: r -= X[:, j] * (nb - bj); b[j] = nb; mx = max(mx, abs(nb - bj))
        if mx < tol: break
    return b


def problem(n, d, s, r, sigma=1.0, amp=1.0):
    X = r.standard_normal((n, d)); beta = np.zeros(d); idx = r.choice(d, s, replace=False); beta[idx] = amp * r.choice([-1, 1], s)
    return X, beta, X @ beta + sigma * r.standard_normal(n)


# 1. Hook: n = 200, d = 1000, s = 10.
r = np.random.default_rng(0); n, d, s = 200, 1000, 10
X, beta, y = problem(n, d, s, r)
lam = 2 * np.sqrt(2 * np.log(d) / n)  # sigma = 1
b = lasso_cd(X, y, lam)
S = np.flatnonzero(beta); bo = np.zeros(d); bo[S] = np.linalg.lstsq(X[:, S], y, rcond=None)[0]
sup = np.flatnonzero(b)
print(f"1. n = {n}, d = {d}, s = {s}: lambda = {lam:.3f}")
print(f"  lasso error ||b - beta||^2 = {np.sum((b - beta) ** 2):.3f}; oracle least squares on the true support {np.sum((bo - beta) ** 2):.3f} (s/n = {s / n:.3f})")
print(f"  lasso selects {len(sup)} variables, {len(set(sup) & set(S))} of the {s} true; s log d / n = {s * np.log(d) / n:.3f}")
# relaxed lasso: refit on selected
br = np.zeros(d); br[sup] = np.linalg.lstsq(X[:, sup], y, rcond=None)[0]; print(f"  least squares refit on the lasso's support: error {np.sum((br - beta) ** 2):.3f}")
# least squares with d > n: minimum-norm solution
bmn = np.linalg.pinv(X) @ y; print(f"  minimum-norm least squares (d > n): error {np.sum((bmn - beta) ** 2):.3f} (||beta||^2 = {s})")
# lambda from cross-validation-free choice: lambda * 0.5 and * 2
for m in [0.25, 0.5, 2]:
    bm = lasso_cd(X, y, lam * m); print(f"  lambda x {m}: error {np.sum((bm - beta) ** 2):.3f}, {np.count_nonzero(bm)} selected")

# 2. The rate: error vs n, averaged.
print("\n2. Lasso error against n (d = 1000, s = 10, 10 reps), and the ratio to s log d / n")
rows = []
for n in [100, 200, 400, 800]:
    errs = []
    for rep in range(10):
        r = np.random.default_rng(100 + rep); X, beta, y = problem(n, d, s, r); lam = 2 * np.sqrt(2 * np.log(d) / n); b = lasso_cd(X, y, lam)
        errs.append(np.sum((b - beta) ** 2))
    e = np.mean(errs); rows.append((n, e)); print(f"  n = {n}: mean error {e:.3f}; s log d / n = {s * np.log(d) / n:.3f}; ratio {e / (s * np.log(d) / n):.2f}; oracle s/n {s / n:.3f}")
sl = np.polyfit(np.log([r_[0] for r_ in rows]), np.log([r_[1] for r_ in rows]), 1)[0]; print(f"  log-log slope {sl:.2f}")

# 3. Error vs d at fixed n: log d dependence.
print("\n3. Error against d (n = 200, s = 5, 10 reps)")
for dd in [50, 200, 1000, 5000]:
    errs = []
    for rep in range(10):
        r = np.random.default_rng(200 + rep); X, beta, y = problem(200, dd, 5, r); lam = 2 * np.sqrt(2 * np.log(dd) / 200); b = lasso_cd(X, y, lam)
        errs.append(np.sum((b - beta) ** 2))
    print(f"  d = {dd}: mean error {np.mean(errs):.3f}; 5 log d / 200 = {5 * np.log(dd) / 200:.3f}")

# 4. The max of d Gaussians.
print("\n4. E max_j |Z_j| against sqrt(2 log d)")
r = np.random.default_rng(4)
for dd in [10, 100, 1000, 10000, 100000]:
    Z = r.standard_normal((200, dd)); print(f"  d = {dd}: {np.abs(Z).max(1).mean():.3f}; sqrt(2 log d) = {np.sqrt(2 * np.log(dd)):.3f}; sqrt(2 log 2d) = {np.sqrt(2 * np.log(2 * dd)):.3f}")

# 5. Spiked covariance: BBP transition.
print("\n5. Spiked model Sigma = I + theta v v^T, p = 400, n = 800 (gamma = 0.5), sqrt(gamma) = 0.707")
p, n = 400, 800; g = p / n; r = np.random.default_rng(5)
v = np.zeros(p); v[0] = 1
for th in [0.3, 0.5, 0.707, 1.0, 2.0, 4.0]:
    Z = r.standard_normal((n, p)); Z[:, 0] *= np.sqrt(1 + th); Sx = Z.T @ Z / n
    w, V = np.linalg.eigh(Sx); top = w[-1]; ov = V[0, -1] ** 2
    lt = (1 + th) * (1 + g / th) if th > np.sqrt(g) else (1 + np.sqrt(g)) ** 2
    ot = (1 - g / th ** 2) / (1 + g / th) if th > np.sqrt(g) else 0
    print(f"  theta = {th}: top eigenvalue {top:.3f} (theory {lt:.3f}; edge {(1 + np.sqrt(g)) ** 2:.3f}); overlap^2 {ov:.3f} (theory {ot:.3f})")

# 6. Sample covariance operator-norm error ~ sqrt(p/n).
print("\n6. ||S - I||_op against sqrt(p/n), Sigma = I")
r = np.random.default_rng(6)
for p, n in [(10, 1000), (100, 1000), (500, 1000), (1000, 1000)]:
    Z = r.standard_normal((n, p)); e = np.abs(np.linalg.eigvalsh(Z.T @ Z / n) - 1).max()
    print(f"  p = {p}, n = {n}: {e:.3f}; 2 sqrt(p/n) + p/n = {2 * np.sqrt(p / n) + p / n:.3f}")

# 7. Minimax: the Fano bound count. Number of s-sparse sign vectors with pairwise Hamming >= s/2 (Gilbert-Varshamov style).
print("\n7. log of the packing: (s/2) log((d - s)/(s/2)) for d = 1000, s = 10:", round(5 * np.log(990 / 5), 2), "; s log(d/s) =", round(10 * np.log(100), 2))

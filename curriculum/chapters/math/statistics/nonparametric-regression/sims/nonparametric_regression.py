"""Nonparametric regression: kernel and local linear smoothers, smoothing splines, choosing smoothness, additive models.

Run: python3 curriculum/chapters/math/statistics/nonparametric-regression/sims/nonparametric_regression.py
"""

import numpy as np
from scipy.interpolate import make_smoothing_spline

SIG = 0.5
f = lambda x: np.sin(12 * (x + 0.2)) / (x + 0.2)  # wiggly near 0, gentle near 1
grid = np.linspace(0, 1, 401)
F = f(grid)


def data(r, n):
    x = np.sort(r.uniform(size=n)); return x, f(x) + SIG * r.normal(size=n)


def weights(x, at, h, kind):
    """Rows of the smoother matrix: fitted value at `at` = W @ y."""
    d = at[:, None] - x[None, :]; k = np.exp(-0.5 * (d / h) ** 2)
    if kind == "nw":
        return k / k.sum(1, keepdims=True)
    s1 = (k * d).sum(1, keepdims=True); s2 = (k * d * d).sum(1, keepdims=True)
    w = k * (s2 - d * s1)  # local linear: kernel times (s2 - (x0 - xi) s1)
    return w / w.sum(1, keepdims=True)


def loocv(x, y, h, kind):
    S = weights(x, x, h, kind); r = (y - S @ y) / (1 - np.diag(S)); return np.mean(r ** 2), np.trace(S)


def mse(est):
    return np.mean((est - F) ** 2)


def spline(x, y, lam=None):
    s = make_smoothing_spline(x, y, lam=lam); return s


def spline_df(x, lam):
    # trace of the hat matrix: fit the spline to each unit vector (n small enough)
    n = len(x); return sum(make_smoothing_spline(x, np.eye(n)[i], lam=lam)(x[i]) for i in range(n))


print("f(x) = sin(12(x + 0.2))/(x + 0.2) on [0, 1], sigma = 0.5")
print(f"range of f on [0,1]: {F.min():.2f} to {F.max():.2f}")

# 1. Hook: one sample, n = 150
r = np.random.default_rng(3); x, y = data(r, 150)
print("\n1. One sample, n = 150: MSE against the truth on [0, 1]")
for deg in (3, 10, 20):
    p = np.polynomial.Legendre.fit(x, y, deg); e = p(grid)
    print(f"  polynomial degree {deg:2d}: MSE {mse(e):.4f}, max |error| {np.abs(e - F).max():.2f}")
s = spline(x, y); lamg = s.__dict__.get("lam", None)
hs = np.exp(np.linspace(np.log(0.005), np.log(0.3), 80))
cv = [loocv(x, y, h, "ll")[0] for h in hs]; hcv = hs[int(np.argmin(cv))]
ll = weights(x, grid, hcv, "ll") @ y
print(f"  local linear, LOOCV h = {hcv:.4f}: MSE {mse(ll):.4f}, df {loocv(x, y, hcv, 'll')[1]:.1f}")
# smoothing spline by GCV
lams = np.exp(np.linspace(np.log(1e-9), np.log(1e-2), 60))
def gcv_spline(lam):
    fit = make_smoothing_spline(x, y, lam=lam)(x); df = spline_df(x, lam)
    return len(x) * np.sum((y - fit) ** 2) / (len(x) - df) ** 2, df
G = [gcv_spline(l) for l in lams]; i = int(np.argmin([g[0] for g in G])); lam_best = lams[i]
sp = make_smoothing_spline(x, y, lam=lam_best)(grid)
print(f"  smoothing spline, GCV lambda = {lam_best:.2e}: MSE {mse(sp):.4f}, df {G[i][1]:.1f}")
nw = weights(x, grid, hcv, "nw") @ y
print(f"  Nadaraya-Watson at the same h: MSE {mse(nw):.4f}")
# oracle
orc = [(mse(weights(x, grid, h, 'll') @ y), h) for h in hs]; print(f"  oracle local linear: MSE {min(orc)[0]:.4f} at h = {min(orc)[1]:.4f}")

# 2. Boundary bias: NW vs local linear, h = 0.05, 1000 reps, n = 200
print("\n2. Bias at the boundary and inside, h = 0.05, n = 200, 1000 samples")
r = np.random.default_rng(7); pts = np.array([0.0, 0.02, 0.3, 0.5, 1.0])
acc = {k: [] for k in ("nw", "ll")}
for _ in range(1000):
    x, y = data(r, 200)
    for k in acc: acc[k].append(weights(x, pts, 0.05, k) @ y)
for k, v in acc.items():
    v = np.array(v); print(f"  {k}: bias " + ", ".join(f"x={p}: {b:+.3f}" for p, b in zip(pts, v.mean(0) - f(pts))) + f"; sd at 0: {v[:, 0].std():.3f}, at 0.5: {v[:, 3].std():.3f}")
print(f"  f'(0) = {(f(1e-5) - f(0)) / 1e-5:.2f}, f'(1) = {(f(1) - f(1 - 1e-5)) / 1e-5:.2f}")

# 3. Rates: best MISE of local linear vs n
print("\n3. Best MISE of local linear (over h) against n, 100 samples each")
r = np.random.default_rng(11); hs2 = np.exp(np.linspace(np.log(0.006), np.log(0.15), 25)); out = []
for n in (100, 400, 1600, 6400):
    reps = 100 if n < 6400 else 30; M = np.zeros(len(hs2))
    for _ in range(reps):
        x, y = data(r, n); g = grid[::4]; Fg = f(g)
        for j, h in enumerate(hs2): M[j] += np.mean((weights(x, g, h, "ll") @ y - Fg) ** 2)
    M /= reps; j = int(np.argmin(M)); out.append((n, M[j], hs2[j])); print(f"  n = {n:5d}: MISE {M[j]:.5f} at h = {hs2[j]:.4f}")
ns, ms, hh = map(np.array, zip(*out)); print(f"  fitted rate: MISE ~ n^{np.polyfit(np.log(ns), np.log(ms), 1)[0]:.2f}, h ~ n^{np.polyfit(np.log(ns), np.log(hh), 1)[0]:.2f}")

# 4. Effective df and the selectors on one sample (n = 150, seed 3)
print("\n4. Effective degrees of freedom of the local linear smoother, n = 150 (seed 3)")
r = np.random.default_rng(3); x, y = data(r, 150)
for h in (0.01, 0.02, 0.04, 0.08, 0.16, 0.32):
    c, df = loocv(x, y, h, "ll"); S = weights(x, x, h, "ll"); res = np.sum((y - S @ y) ** 2)
    gcv = len(x) * res / (len(x) - df) ** 2; e = mse(weights(x, grid, h, "ll") @ y)
    print(f"  h = {h:.2f}: df {df:5.1f}, LOOCV {c:.3f}, GCV {gcv:.3f}, true MSE {e:.4f} (+ sigma^2 = {e + SIG**2:.3f})")

# 5. Additive model vs full-dimensional smoothing
print("\n5. y = sum_j g_j(x_j) + noise, d = 4, n = 500; test MSE against the truth")
gs = [lambda t: np.sin(2 * np.pi * t), lambda t: 4 * (t - 0.5) ** 2, lambda t: np.exp(2 * t) / 4, lambda t: np.where(t > 0.5, 1.0, 0.0) * 0 + np.cos(3 * t)]
def gen(r, n, d=4, rho=0.0):
    z = r.normal(size=(n, d)); c = np.sqrt(1 - rho) * z + np.sqrt(rho) * r.normal(size=(n, 1))
    from scipy.stats import norm
    X = norm.cdf(c); m = sum(gs[j](X[:, j]) for j in range(d)); return X, m, m + SIG * r.normal(size=n)
def smooth1(x, yy, h, at=None):
    at = x if at is None else at; return weights(x, at, h, "ll") @ yy
def backfit(X, y, h, iters=50, tol=1e-6):
    n, d = X.shape; a = y.mean(); g = np.zeros((n, d)); hist = []
    for it in range(iters):
        old = g.copy()
        for j in range(d):
            rj = y - a - g.sum(1) + g[:, j]; g[:, j] = smooth1(X[:, j], rj, h); g[:, j] -= g[:, j].mean()
        ch = np.abs(g - old).max(); hist.append(ch)
        if ch < tol: break
    return a, g, it + 1
def predict_gam(X, y, a, g, h, Xt):
    out = np.full(len(Xt), a)
    for j in range(X.shape[1]):
        rj = y - a - g.sum(1) + g[:, j]; out += smooth1(X[:, j], rj, h, Xt[:, j]) - smooth1(X[:, j], rj, h).mean()
    return out
def nw_d(X, y, Xt, h):
    d2 = ((Xt[:, None, :] - X[None, :, :]) ** 2).sum(2); k = np.exp(-0.5 * d2 / h ** 2); return (k @ y) / k.sum(1)
r = np.random.default_rng(5); X, m, y = gen(r, 500); Xt, mt, _ = gen(r, 2000)
best = None
for h in (0.04, 0.06, 0.08, 0.12):
    a, g, it = backfit(X, y, h); e = np.mean((predict_gam(X, y, a, g, h, Xt) - mt) ** 2); print(f"  additive (backfitting, h = {h}): test MSE {e:.4f}, {it} sweeps")
for h in (0.08, 0.12, 0.16, 0.24):
    e = np.mean((nw_d(X, y, Xt, h) - mt) ** 2); print(f"  full 4-D kernel smoother, h = {h}: test MSE {e:.4f}")
print(f"  variance of the true regression function: {mt.var():.3f}")
# backfitting speed against correlation
for rho in (0.0, 0.5, 0.9):
    X, m, y = gen(np.random.default_rng(9), 500, rho=rho); a, g, it = backfit(X, y, 0.08, iters=500, tol=1e-4)
    print(f"  correlation {rho}: backfitting converges in {it} sweeps (tol 1e-4)")

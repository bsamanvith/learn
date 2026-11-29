"""Quantile regression: the pinball loss, linear programming, heteroscedastic data, intervals, efficiency.

Run: python3 curriculum/chapters/math/statistics/quantile-regression/sims/quantile_regression.py
"""

import numpy as np
from scipy import optimize, stats


def qr(X, y, tau):
    """Linear quantile regression as a linear program: min tau*sum(u+) + (1-tau)*sum(u-), X b + u+ - u- = y."""
    n, p = X.shape
    c = np.concatenate([np.zeros(p), tau * np.ones(n), (1 - tau) * np.ones(n)])
    A = np.hstack([X, np.eye(n), -np.eye(n)])
    bounds = [(None, None)] * p + [(0, None)] * (2 * n)
    r = optimize.linprog(c, A_eq=A, b_eq=y, bounds=bounds, method="highs")
    return r.x[:p]


def data(r, n, noise="normal", het=1.5):
    x = r.uniform(size=n)
    e = {"normal": r.normal(size=n), "skewed": r.exponential(size=n) - 1, "t3": r.standard_t(3, size=n)}[noise]
    return x, 1 + 2 * x + (0.25 + het * x) * e


def zq(noise, tau):
    return {"normal": stats.norm.ppf(tau), "skewed": stats.expon.ppf(tau) - 1, "t3": stats.t.ppf(tau, 3)}[noise]


X_ = lambda x: np.column_stack([np.ones_like(x), x])

# 1. True and estimated quantile lines, one sample n = 300
r = np.random.default_rng(1); x, y = data(r, 300)
print("1. y = 1 + 2x + (0.25 + 1.5x) e, e ~ N(0,1), n = 300: slopes of the conditional quantiles")
for tau in (0.05, 0.25, 0.5, 0.75, 0.95):
    b = qr(X_(x), y, tau); z = zq("normal", tau)
    print(f"  tau = {tau:.2f}: estimated intercept {b[0]:.2f} slope {b[1]:.2f}; true {1 + 0.25 * z:.2f}, {2 + 1.5 * z:.2f}")
    res = y - X_(x) @ b
    print(f"     residuals < 0: {np.sum(res < -1e-9)}, = 0: {np.sum(np.abs(res) <= 1e-9)}, n*tau = {300 * tau:.0f}")
bo = np.polyfit(x, y, 1); print(f"  OLS: intercept {bo[1]:.2f}, slope {bo[0]:.2f}")

# 2. Hook: 90% prediction intervals, coverage overall and by x-third, 1000 training samples, each tested on 2000 fresh points
print("\n2. 90% prediction intervals: coverage of new y (1000 training sets of n = 300)")
for noise in ("normal", "skewed"):
    r = np.random.default_rng(2); cov = {"ols": [], "qr": []}; width = {"ols": [], "qr": []}
    for rep in range(1000):
        x, y = data(r, 300, noise); xt, yt = data(r, 2000, noise)
        b = np.polyfit(x, y, 1); s = np.sqrt(np.sum((y - np.polyval(b, x)) ** 2) / 298); t = stats.t.ppf(0.95, 298)
        lo, hi = np.polyval(b, xt) - t * s, np.polyval(b, xt) + t * s
        bl, bh = qr(X_(x), y, 0.05), qr(X_(x), y, 0.95)
        lo2, hi2 = X_(xt) @ bl, X_(xt) @ bh
        for k, (l, h) in {"ols": (lo, hi), "qr": (lo2, hi2)}.items():
            inn = (yt >= l) & (yt <= h)
            cov[k].append([inn.mean(), inn[xt < 1 / 3].mean(), inn[xt > 2 / 3].mean()]); width[k].append([(h - l)[xt < 1 / 3].mean(), (h - l)[xt > 2 / 3].mean()])
        if noise == "skewed" and rep >= 299: break
    for k in cov:
        c = np.mean(cov[k], 0); w = np.mean(width[k], 0)
        print(f"  {noise:6s} {k:3s}: overall {c[0]:.3f}, x < 1/3: {c[1]:.3f}, x > 2/3: {c[2]:.3f}; width low {w[0]:.2f}, high {w[1]:.2f}")

# 3. Efficiency of median regression vs OLS, homoscedastic errors, n = 200, 2000 reps
print("\n3. Variance of the slope: OLS / median regression (homoscedastic, n = 200, 2000 samples)")
for noise, f0 in (("normal", stats.norm.pdf(0)), ("t3", stats.t.pdf(0, 3)), ("cauchy", 1 / np.pi)):
    r = np.random.default_rng(3); bo, bm = [], []
    for _ in range(2000):
        x = r.uniform(size=200); e = r.normal(size=200) if noise == "normal" else r.standard_t(3, 200) if noise == "t3" else r.standard_cauchy(200)
        y = 1 + 2 * x + e; bo.append(np.polyfit(x, y, 1)[0]); bm.append(qr(X_(x), y, 0.5)[1])
    bo, bm = np.array(bo), np.array(bm)
    iq = lambda v: (np.percentile(v, 75) - np.percentile(v, 25)) / 1.349
    th = {"normal": 1, "t3": 3, "cauchy": np.inf}[noise] * 4 * f0 ** 2
    print(f"  {noise:6s}: sd OLS {bo.std():.3f} (robust {iq(bo):.3f}), sd median {bm.std():.3f}; var ratio OLS/median {bo.var() / bm.var():.2f}, theory sigma^2 * 4 f(0)^2 = {th:.2f}")

# 4. Asymptotic sd of the median slope vs formula tau(1-tau)/f^2 (X'X)^-1
r = np.random.default_rng(4); x = r.uniform(size=200); Xm = X_(x)
V = 0.25 / stats.norm.pdf(0) ** 2 * np.linalg.inv(Xm.T @ Xm)
print(f"\n4. Formula sd of the median-regression slope (normal errors, this design): {np.sqrt(V[1, 1]):.3f}; OLS: {np.sqrt(np.linalg.inv(Xm.T @ Xm)[1, 1]):.3f}")

# 5. Crossing: tau = 0.9 and 0.95 lines, n = 50, how often do they cross inside [0, 1]?
r = np.random.default_rng(5); cross = 0; reps = 1000
for _ in range(reps):
    x, y = data(r, 50, het=0.3); b9, b95 = qr(X_(x), y, 0.9), qr(X_(x), y, 0.95)
    d0, d1 = (b95 - b9) @ [1, 0], (b95 - b9) @ [1, 1]
    cross += (d0 < 0) or (d1 < 0)
print(f"\n5. tau = 0.90 and 0.95 lines cross inside [0, 1] in {cross / reps:.1%} of samples of n = 50 (het 0.3)")

# 6. A worked example: five points
xs = np.array([1, 2, 3, 4, 5.]); ys = np.array([2, 1, 4, 3, 7.])
for tau in (0.5, 0.8):
    b = qr(X_(xs), ys, tau); print(f"\n6. five points, tau = {tau}: intercept {b[0]:.3f}, slope {b[1]:.3f}; residuals {np.round(ys - X_(xs) @ b, 3)}")
    loss = lambda b: np.sum(np.maximum(tau * (ys - X_(xs) @ b), (tau - 1) * (ys - X_(xs) @ b)))
    print(f"   loss {loss(b):.3f}")

"""Extreme value theory: the numbers quoted in the chapter.

Convention: GEV(mu, sigma, xi) has CDF exp(-(1 + xi (x - mu)/sigma)^(-1/xi)); scipy's genextreme uses c = -xi.
"""
import warnings
import numpy as np
warnings.filterwarnings("ignore", category=RuntimeWarning)
from scipy import stats, optimize

rng = np.random.default_rng(7)

# 1. Hook: 50 years of daily data with a heavy tail; estimate the 100-year level.
print("== hook: daily |t_4| values, 365 a year, 50 years; the 100-year level")
dist = stats.t(4)
def daily_q(p): return dist.ppf(0.5 + p / 2)          # quantile of |T|
true100 = daily_q(0.99 ** (1 / 365))
print(f"true 100-year level (quantile 0.99 of the annual max) = {true100:.2f}")
print(f"P(at least one 100-year event in 50 years) = {1 - 0.99**50:.3f}; in 100 years = {1 - 0.99**100:.3f}")
res = {"normal": [], "gumbel": [], "gev": [], "empirical max": []}
cover = []
for r in range(500):
    M = np.abs(dist.rvs(size=(50, 365), random_state=rng)).max(axis=1)
    res["normal"].append(stats.norm(M.mean(), M.std(ddof=1)).ppf(0.99))
    lg, sg = stats.gumbel_r.fit(M); res["gumbel"].append(stats.gumbel_r(lg, sg).ppf(0.99))
    c, loc, sc = stats.genextreme.fit(M, -0.2, loc=M.mean(), scale=M.std())
    res["gev"].append(stats.genextreme(c, loc, sc).ppf(0.99))
    res["empirical max"].append(M.max())
for k, v in res.items():
    v = np.array(v)
    print(f"{k:14s}: median estimate {np.median(v):6.2f}, P(estimate < truth) {np.mean(v < true100):.2f}, 10-90% range [{np.percentile(v,10):.2f}, {np.percentile(v,90):.2f}]")

# 2. Convergence of maxima: exact via F^n.
print("== maxima of n draws, normalised, compared with the limit (sup |CDF difference|)")
xs = np.linspace(-4, 12, 4001)
for nm in ["exponential", "normal", "uniform", "pareto(2)"]:
    out = []
    for n in [10, 100, 1000, 10000]:
        if nm == "exponential":
            Fn = (1 - np.exp(-(xs + np.log(n)))).clip(0) ** n; G = np.exp(-np.exp(-xs))
        elif nm == "normal":
            b = np.sqrt(2 * np.log(n)) - (np.log(np.log(n)) + np.log(4 * np.pi)) / (2 * np.sqrt(2 * np.log(n))); a = 1 / np.sqrt(2 * np.log(n))
            Fn = stats.norm.cdf(b + a * xs) ** n; G = np.exp(-np.exp(-xs))
        elif nm == "uniform":
            y = 1 + xs / n; Fn = np.where(xs >= 0, 1.0, np.clip(y, 0, 1) ** n); G = np.where(xs >= 0, 1.0, np.exp(-np.abs(xs) * (xs < 0)))
        else:
            z = np.sqrt(n) * np.maximum(xs, 1e-12); Fn = np.where(xs > 0, np.clip(1 - z ** -2.0, 0, 1) ** n, 0); G = np.where(xs > 0, np.exp(-np.maximum(xs, 1e-12) ** -2.0), 0)
        out.append(np.max(np.abs(Fn - G)))
    print(f"{nm:12s}", " ".join(f"n={n}: {d:.4f}" for n, d in zip([10, 100, 1000, 10000], out)))

# 3. Peaks over threshold and the Hill estimator on t_4 (xi = 0.25).
print("== POT and Hill on |t_4|, n = 20000 (xi = 0.25)")
x = np.abs(dist.rvs(size=20000, random_state=rng))
xsort = np.sort(x)[::-1]
for k in [50, 200, 500, 1000, 4000]:
    hill = np.mean(np.log(xsort[:k])) - np.log(xsort[k])
    print(f"Hill with k = {k}: xi = {hill:.3f} (sd approx xi/sqrt(k) = {hill/np.sqrt(k):.3f})")
for u in [2.0, 3.0, 4.5]:
    exc = x[x > u] - u
    c, loc, sc = stats.genpareto.fit(exc, floc=0)
    print(f"GPD above u = {u}: {len(exc)} exceedances, xi = {c:.3f}, sigma = {sc:.3f}; mean excess {exc.mean():.3f}")
# mean excess theory for GPD: sigma_u/(1 - xi), sigma_u = sigma + xi u (linear in u)
# Hill repeated: bias vs k
hills = {k: [] for k in [50, 200, 1000, 4000]}
for r in range(200):
    x = np.sort(np.abs(dist.rvs(size=20000, random_state=rng)))[::-1]
    for k in hills: hills[k].append(np.mean(np.log(x[:k])) - np.log(x[k]))
for k, v in hills.items(): print(f"Hill k={k}: mean {np.mean(v):.3f}, sd {np.std(v):.3f}")

# 4. Return levels and intervals: GEV with xi = 0.1, 50 years.
print("== return level CI: GEV(0, 1, 0.1), 50 annual maxima, 300 data sets")
xi = 0.1; g = stats.genextreme(-xi, 0, 1); z100 = g.ppf(0.99)
print(f"true z100 = {z100:.3f}")
def nll(p, M):
    mu, ls, x_ = p; s = np.exp(ls); y = 1 + x_ * (M - mu) / s
    if np.any(y <= 0): return 1e10
    if abs(x_) < 1e-6: z = (M - mu) / s; return len(M) * ls + np.sum(z + np.exp(-z))
    return len(M) * ls + (1 + 1 / x_) * np.sum(np.log(y)) + np.sum(y ** (-1 / x_))
def zp(mu, s, x_, p=0.01): yp = -np.log(1 - p); return mu - s / x_ * (1 - yp ** (-x_)) if abs(x_) > 1e-6 else mu - s * np.log(yp)
cov_d, cov_p, widths_d, widths_p, ests = 0, 0, [], [], []
R = 300
for r in range(R):
    M = g.rvs(size=50, random_state=rng)
    fit = optimize.minimize(nll, [M.mean(), np.log(M.std()), 0.05], args=(M,), method="Nelder-Mead", options={"xatol": 1e-6, "fatol": 1e-8, "maxiter": 4000})
    mu, ls, x_ = fit.x; z = zp(mu, np.exp(ls), x_); ests.append(z)
    # delta method with numerical Hessian
    def hess(f, p, h=1e-4):
        p = np.array(p, float); H = np.zeros((3, 3))
        for i in range(3):
            for j in range(3):
                e_i = np.eye(3)[i] * h; e_j = np.eye(3)[j] * h
                H[i, j] = (f(p + e_i + e_j) - f(p + e_i - e_j) - f(p - e_i + e_j) + f(p - e_i - e_j)) / (4 * h * h)
        return H
    H = hess(lambda p: nll(p, M), fit.x)
    try:
        V = np.linalg.inv(H)
        f = lambda p: zp(p[0], np.exp(p[1]), p[2])
        gr = np.array([(f(fit.x + np.eye(3)[i] * 1e-5) - f(fit.x - np.eye(3)[i] * 1e-5)) / 2e-5 for i in range(3)])
        se = np.sqrt(gr @ V @ gr)
        cov_d += (z - 1.96 * se <= z100 <= z + 1.96 * se); widths_d.append(2 * 1.96 * se)
    except np.linalg.LinAlgError:
        pass
    # profile likelihood for z: reparametrise mu = z + s/x (1 - yp^-x)
    yp = -np.log(0.99)
    def prof(zz):
        def f(q):
            ls, x_ = q; s = np.exp(ls)
            mu = zz + (s / x_ * (1 - yp ** (-x_)) if abs(x_) > 1e-6 else s * np.log(yp))
            return nll([mu, ls, x_], M)
        best = min((optimize.minimize(f, q0, method="Nelder-Mead", options={"xatol": 1e-6, "fatol": 1e-8}) for q0 in [[ls, x_], [ls, 0.0], [ls, 0.2]]), key=lambda r: r.fun)
        return best.fun
    lmin = fit.fun; crit = stats.chi2.ppf(0.95, 1) / 2
    lo = optimize.brentq(lambda zz: prof(zz) - lmin - crit, z - 20, z) if prof(z - 20) - lmin > crit else -np.inf
    hi = optimize.brentq(lambda zz: prof(zz) - lmin - crit, z, z + 60) if prof(z + 60) - lmin > crit else np.inf
    cov_p += lo <= z100 <= hi; widths_p.append(hi - lo)
ests = np.array(ests)
print(f"MLE z100: median {np.median(ests):.3f}, mean {ests.mean():.3f}")
print(f"delta method 95% coverage {cov_d/R:.3f}, median width {np.median(widths_d):.2f}")
print(f"profile likelihood 95% coverage {cov_p/R:.3f}, median width {np.median(widths_p):.2f}")
# one example data set for the text
M = g.rvs(size=50, random_state=np.random.default_rng(100))
fit = optimize.minimize(nll, [M.mean(), np.log(M.std()), 0.05], args=(M,), method="Nelder-Mead", options={"xatol": 1e-6, "fatol": 1e-8, "maxiter": 4000})
mu, ls, x_ = fit.x
print(f"example fit: mu {mu:.3f}, sigma {np.exp(ls):.3f}, xi {x_:.3f}, z100 {zp(mu, np.exp(ls), x_):.3f}")

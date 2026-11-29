"""Missing data: mechanisms, complete-case analysis, single and multiple imputation, and EM for a bivariate normal.

Run: python3 curriculum/chapters/math/statistics/missing-data/sims/missing_data.py
"""

import numpy as np
from scipy import stats

MU = np.array([0.0, 0.0]); RHO = 0.6   # x always observed, y sometimes missing; true mean of y is 0, sd 1


def make(r, n, mech, frac=0.4):
    x = r.standard_normal(n); y = RHO * x + np.sqrt(1 - RHO ** 2) * r.standard_normal(n)
    if mech == "MCAR": p = np.full(n, frac)
    elif mech == "MAR": p = 1 / (1 + np.exp(-(np.log(frac / (1 - frac)) + 1.5 * x)))      # more missing when x is high
    else: p = 1 / (1 + np.exp(-(np.log(frac / (1 - frac)) + 1.5 * y)))                    # MNAR: depends on y itself
    miss = r.uniform(size=n) < p
    return x, y, miss


def reg_fit(x, y):
    X = np.column_stack([np.ones(len(x)), x]); b, *_ = np.linalg.lstsq(X, y, rcond=None); res = y - X @ b
    s2 = res @ res / (len(x) - 2); return b, s2, np.linalg.inv(X.T @ X)


def methods(x, y, miss, r, m=20):
    n = len(x); o = ~miss; out = {}
    yc = y[o]; out["complete case"] = (yc.mean(), yc.std(ddof=1) / np.sqrt(o.sum()))
    ym = y.copy(); ym[miss] = yc.mean(); out["mean imputation"] = (ym.mean(), ym.std(ddof=1) / np.sqrt(n))
    b, s2, V = reg_fit(x[o], y[o])
    yr = y.copy(); yr[miss] = b[0] + b[1] * x[miss]; out["regression imputation"] = (yr.mean(), yr.std(ddof=1) / np.sqrt(n))
    ys = yr.copy(); ys[miss] += np.sqrt(s2) * r.standard_normal(miss.sum()); out["stochastic imputation"] = (ys.mean(), ys.std(ddof=1) / np.sqrt(n))
    # Proper multiple imputation: draw (beta, sigma^2) from their posterior, then impute.
    q, u = [], []
    no = o.sum()
    for _ in range(m):
        s2d = s2 * (no - 2) / r.chisquare(no - 2); bd = r.multivariate_normal(b, s2d * V)
        yi = y.copy(); yi[miss] = bd[0] + bd[1] * x[miss] + np.sqrt(s2d) * r.standard_normal(miss.sum())
        q.append(yi.mean()); u.append(yi.var(ddof=1) / n)
    q, u = np.array(q), np.array(u); W = u.mean(); B = q.var(ddof=1); T = W + (1 + 1 / m) * B
    out["multiple imputation"] = (q.mean(), np.sqrt(T))
    out["_mi"] = (W, B, T, (1 + 1 / m) * B / T)
    return out, (ym, yr, ys)


r = np.random.default_rng(2)
print("== One survey of n = 500, 40% of y missing")
for mech in ["MCAR", "MAR", "MNAR"]:
    x, y, miss = make(r, 500, mech)
    out, (ym, yr, ys) = methods(x, y, miss, r)
    print(f" {mech}: missing {miss.mean():.2f}; true sample mean of y {y.mean():.3f}")
    for k, v in out.items():
        if k[0] != "_": print(f"   {k:22s} {v[0]:7.3f}  SE {v[1]:.3f}")
    W, B, T, lam = out["_mi"]; print(f"   MI: W {W:.5f} B {B:.5f} T {T:.5f} fraction of missing information {lam:.2f}")
    if mech == "MAR":
        o = ~miss
        print("   sd of y: full", round(y.std(ddof=1), 3), "mean-imputed", round(ym.std(ddof=1), 3), "regression-imputed", round(yr.std(ddof=1), 3), "stochastic", round(ys.std(ddof=1), 3))
        print("   corr(x,y): full", round(np.corrcoef(x, y)[0, 1], 3), "complete cases", round(np.corrcoef(x[o], y[o])[0, 1], 3), "mean-imp", round(np.corrcoef(x, ym)[0, 1], 3),
              "reg-imp", round(np.corrcoef(x, yr)[0, 1], 3), "stochastic", round(np.corrcoef(x, ys)[0, 1], 3))
        b_cc, *_ = reg_fit(x[o], y[o]); print("   complete-case regression of y on x: slope", round(b_cc[1], 3), "(true 0.6)")

print("\n== 2000 surveys of n = 200, 40% missing: bias and coverage of 95% intervals for the mean of y (true 0)")
r = np.random.default_rng(7)
for mech in ["MCAR", "MAR", "MNAR"]:
    acc = {}
    for _ in range(2000):
        x, y, miss = make(r, 200, mech); out, _ = methods(x, y, miss, r, m=10)
        for k, v in out.items():
            if k[0] == "_": continue
            est, se = v
            a = acc.setdefault(k, [0, 0]); a[0] += est; a[1] += abs(est) < 1.96 * se
    print(" ", mech + ":", "; ".join(f"{k} bias {v[0] / 2000:+.3f} cov {v[1] / 2000:.3f}" for k, v in acc.items()))

# EM for the bivariate normal with y missing (x complete).
print("\n== EM for (x, y) bivariate normal, y missing at random, n = 500")
r = np.random.default_rng(2)
x, y, miss = make(r, 500, "MAR"); o = ~miss
mx, my, sxx, syy, sxy = x.mean(), y[o].mean(), x.var(), y[o].var(), 0.0
hist = []
for it in range(60):
    b1 = sxy / sxx; b0 = my - b1 * mx; s2 = syy - b1 * sxy                        # conditional y | x
    Ey = np.where(o, y, b0 + b1 * x); Ey2 = np.where(o, y ** 2, (b0 + b1 * x) ** 2 + s2)  # E-step
    my_new = Ey.mean(); syy = Ey2.mean() - my_new ** 2; sxy = np.mean(x * Ey) - mx * my_new   # M-step
    hist.append(my_new); my = my_new
d = np.abs(np.diff(hist)); rate = d[5:15] / d[4:14]
print("EM mean of y after 1, 2, 5, 60 iterations:", [round(hist[i], 4) for i in [0, 1, 4, 59]])
print("observed-data MLE (regression on x, averaged over all x):", round(np.mean(reg_fit(x[o], y[o])[0][0] + reg_fit(x[o], y[o])[0][1] * x), 4))
print("convergence ratio of successive steps:", round(rate.mean(), 3), "; share missing", round(miss.mean(), 3), "; 1 - R^2 among missing", round(1 - RHO ** 2, 2))

print("\n== Exercises")
print("MD.2 Rubin: m=5, W=0.04, B=0.01: T =", 0.04 + 1.2 * 0.01, "lambda =", round(1.2 * 0.01 / 0.052, 3), "df =", round(4 * (1 + 0.04 / (1.2 * 0.01)) ** 2, 1))
print("MD.3 efficiency of m imputations (1 + lambda/m)^-1, lambda 0.3: m=5", round(1 / (1 + 0.3 / 5), 3), "m=20", round(1 / (1 + 0.3 / 20), 3))

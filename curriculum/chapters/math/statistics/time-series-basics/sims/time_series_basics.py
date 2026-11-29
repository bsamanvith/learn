"""Time series: stationarity and autocorrelation. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/time-series-basics/sims/time_series_basics.py
"""

import numpy as np
from scipy import stats


def acf(x, H):
    x = np.asarray(x, float) - np.mean(x); n = len(x); c0 = x @ x / n
    return np.array([x[:n - h] @ x[h:] / n / c0 for h in range(H + 1)])


def pacf(x, H):
    r = acf(x, H); out = [1.0]
    for k in range(1, H + 1):
        R = np.array([[r[abs(i - j)] for j in range(k)] for i in range(k)])
        out.append(np.linalg.solve(R, r[1:k + 1])[-1])
    return np.array(out)


def ols_t(y, x):
    X = np.column_stack([np.ones_like(x), x]); b, *_ = np.linalg.lstsq(X, y, rcond=None)
    e = y - X @ b; n = len(y); s2 = e @ e / (n - 2); se = np.sqrt(s2 * np.linalg.inv(X.T @ X)[1, 1])
    r2 = 1 - e @ e / ((y - y.mean()) @ (y - y.mean()))
    return b[1] / se, r2


print("== Hook: spurious regression of two independent random walks, n = 100, 5000 pairs")
r = np.random.default_rng(0); rej = 0; R2 = []; rejd = 0
for _ in range(5000):
    x = np.cumsum(r.standard_normal(100)); y = np.cumsum(r.standard_normal(100))
    t, r2 = ols_t(y, x); rej += abs(t) > 1.98; R2.append(r2)
    td, _ = ols_t(np.diff(y), np.diff(x)); rejd += abs(td) > 1.98
R2 = np.array(R2)
print(f"levels: reject 'no relation' {rej / 5000:.3f}; median R^2 {np.median(R2):.3f}; P(R^2 > 0.5) {(R2 > 0.5).mean():.3f}")
print(f"differences: reject {rejd / 5000:.3f}")
print("t crit df 98:", stats.t.isf(0.025, 98))

print("\n== Worked (a): AR(1) phi=0.6")
phi = 0.6; print("ACF", [round(phi**h, 3) for h in range(4)], "Var", 1 / (1 - phi**2))
r = np.random.default_rng(1); n = 2000; x = np.zeros(n); e = r.standard_normal(n)
for t in range(1, n): x[t] = phi * x[t - 1] + e[t]
print("sample ACF", np.round(acf(x, 3), 3), "sample PACF", np.round(pacf(x, 3), 3))

print("\n== Worked (b): MA(1) theta=0.5: rho1 =", 0.5 / 1.25)
r = np.random.default_rng(2); e = r.standard_normal(2001); y = e[1:] + 0.5 * e[:-1]
print("sample ACF", np.round(acf(y, 3), 3), "sample PACF", np.round(pacf(y, 3), 3))
print("theory PACF MA(1) lag2 = -th^2/(1+th^2+th^4) =", -0.25 / (1 + 0.25 + 0.0625))

print("\n== Worked (c): variance of the mean under AR(1), phi = 0.8, n = 200")
phi = 0.8; f = (1 + phi) / (1 - phi); print("inflation factor", f, "effective n", 200 / f)
r = np.random.default_rng(3); means = []
for _ in range(4000):
    e = r.standard_normal(200 + 200); x = np.zeros(400)
    for t in range(1, 400): x[t] = phi * x[t - 1] + e[t]
    means.append(x[200:].mean())
var_x = 1 / (1 - phi**2)
print("simulated Var(mean)", np.var(means), " naive var_x/n", var_x / 200, " ratio", np.var(means) / (var_x / 200))
print("naive 95% CI coverage", np.mean(np.abs(means) < 1.96 * np.sqrt(var_x / 200)))

print("\n== White-noise bands and Ljung-Box")
print("1.96/sqrt(200) =", 1.96 / np.sqrt(200))
r = np.random.default_rng(4); w = r.standard_normal(200); a = acf(w, 20)
print("white noise: lags outside band", int(np.sum(np.abs(a[1:]) > 1.96 / np.sqrt(200))), "of 20")
Q = 200 * 202 * np.sum(a[1:11]**2 / (200 - np.arange(1, 11))); print("Ljung-Box Q(10)", round(Q, 2), "p", round(stats.chi2.sf(Q, 10), 3))

print("\n== Random walk: Var(X_t) = t; P(sample ACF lag 10 > 0.5) for n=200")
r = np.random.default_rng(5); v = [acf(np.cumsum(r.standard_normal(200)), 10)[10] for _ in range(2000)]
print("mean lag-10 ACF of a random walk:", round(np.mean(v), 3))

print("\n== Decomposition example: trend + seasonal(12) + AR(0.5) noise; MA(12) trend recovery")
r = np.random.default_rng(6); n = 120; t = np.arange(n)
season = 2 * np.sin(2 * np.pi * t / 12); trend = 0.05 * t; e = np.zeros(n); z = r.standard_normal(n)
for i in range(1, n): e[i] = 0.5 * e[i - 1] + z[i]
y = trend + season + e
w = np.r_[0.5, np.ones(11), 0.5] / 12; tr = np.convolve(y, w, mode="valid")
print("2x12 MA trend vs true, RMSE:", np.sqrt(np.mean((tr - trend[6:-6])**2)).round(3))

print("\n== Exercise TS.3: AR(2) x = 0.5 x1 + 0.3 x2 + e: Yule-Walker rho1 = phi1/(1-phi2)")
p1, p2 = 0.5, 0.3; r1 = p1 / (1 - p2); r2 = p1 * r1 + p2; r3 = p1 * r2 + p2 * r1
print("rho1..3", round(r1, 4), round(r2, 4), round(r3, 4))
print("\n== TS.6: phi for which effective n is half of n: (1-phi)/(1+phi)=0.5 -> phi =", 1 / 3)
print("\n== TS.14: seasonal differencing of the decomposition example removes season; lag-12 ACF")
d12 = y[12:] - y[:-12]; print("ACF of y at 12:", round(acf(y, 12)[12], 3), " of seasonal difference at 12:", round(acf(d12, 12)[12], 3), " mean of d12", round(d12.mean(), 3), "(trend 0.05*12 = 0.6)")

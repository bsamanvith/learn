"""Forecasting in practice: the numbers quoted in the chapter.

Rolling-origin backtests on the airline series (log scale), exponential smoothing, a leakage demo, and proper scores.
"""
import numpy as np
from scipy import optimize, stats

AIR = np.array([112, 118, 132, 129, 121, 135, 148, 148, 136, 119, 104, 118, 115, 126, 141, 135, 125, 149, 170, 170, 158, 133, 114, 140,
                145, 150, 178, 163, 172, 178, 199, 199, 184, 162, 146, 166, 171, 180, 193, 181, 183, 218, 230, 242, 209, 191, 172, 194,
                196, 196, 236, 235, 229, 243, 264, 272, 237, 211, 180, 201, 204, 188, 235, 227, 234, 264, 302, 293, 259, 229, 203, 229,
                242, 233, 267, 269, 270, 315, 364, 347, 312, 274, 237, 278, 284, 277, 317, 313, 318, 374, 413, 405, 355, 306, 271, 306,
                315, 301, 356, 348, 355, 422, 465, 467, 404, 347, 305, 336, 340, 318, 362, 348, 363, 435, 491, 505, 404, 359, 310, 337,
                360, 342, 406, 396, 420, 472, 548, 559, 463, 407, 362, 405, 417, 391, 419, 461, 472, 535, 622, 606, 508, 461, 390, 432], float)


def arma_sim(phi, theta, n, r, burn=500):
    p, q = len(phi), len(theta); e = r.standard_normal(n + burn); x = np.zeros(n + burn)
    for t in range(n + burn):
        x[t] = e[t] + sum(phi[i] * x[t - 1 - i] for i in range(p) if t - 1 - i >= 0) + sum(theta[j] * e[t - 1 - j] for j in range(q) if t - 1 - j >= 0)
    return x[burn:]


def acf(x, K):
    x = x - x.mean(); c0 = x @ x / len(x); return np.array([x[:len(x) - k] @ x[k:] / len(x) / c0 for k in range(K + 1)])
LY = np.log(AIR)
rng = np.random.default_rng(3)

# ---------- methods: each takes history y (log) and horizon H, returns (point forecasts, residual sd per horizon) ----------
def naive(y, H): return np.full(H, y[-1])
def snaive(y, H): return np.array([y[len(y) - 12 + (h % 12)] for h in range(H)])
def drift(y, H): b = (y[-1] - y[0]) / (len(y) - 1); return y[-1] + b * np.arange(1, H + 1)
def snaive_drift(y, H):
    d = y[12:] - y[:-12]; b = d.mean() / 12
    return snaive(y, H) + b * 12 * (np.arange(H) // 12 + 1)

def ses_filter(y, a):
    l = y[0]; e = []
    for v in y[1:]:
        e.append(v - l); l = l + a * (v - l)
    return l, np.array(e)
def ses(y, H):
    a = optimize.minimize_scalar(lambda a: np.sum(ses_filter(y, a)[1] ** 2), bounds=(0.01, 0.99), method="bounded").x
    return np.full(H, ses_filter(y, a)[0])

def hw_filter(y, p, m=12):
    a, b, g = p
    l = y[:m].mean(); tr = (y[m:2 * m].mean() - y[:m].mean()) / m; s = list(y[:m] - l)
    e = []
    for t in range(m, len(y)):
        f = l + tr + s[t - m]; e.append(y[t] - f)
        ln = a * (y[t] - s[t - m]) + (1 - a) * (l + tr)
        tr = b * (ln - l) + (1 - b) * tr
        s.append(g * (y[t] - ln) + (1 - g) * s[t - m]); l = ln
    return l, tr, s, np.array(e)
def hw_fit(y):
    obj = lambda p: np.sum(hw_filter(y, p)[3] ** 2)
    best = min((optimize.minimize(obj, x0, bounds=[(0.01, 0.99), (0.0, 0.5), (0.01, 0.99)], method="L-BFGS-B") for x0 in [(0.3, 0.05, 0.3), (0.6, 0.01, 0.6), (0.1, 0.1, 0.1)]), key=lambda r: r.fun)
    return best.x
def hw(y, H, m=12):
    p = hw_fit(y); l, tr, s, e = hw_filter(y, p)
    n = len(y)
    return np.array([l + (h + 1) * tr + s[n - m + (h % m)] for h in range(H)])

def airline_resid(y, th, Th):
    d = np.diff(y); w = d[12:] - d[:-12]
    e = np.zeros(len(w))
    for t in range(len(w)):
        e[t] = w[t] - (th * e[t - 1] if t >= 1 else 0) - (Th * e[t - 12] if t >= 12 else 0) - (th * Th * e[t - 13] if t >= 13 else 0)
    return e
def airline(y, H):
    r = optimize.minimize(lambda p: np.sum(airline_resid(y, *p)[13:] ** 2), (-0.3, -0.5), bounds=[(-0.99, 0.99)] * 2, method="L-BFGS-B")
    th, Th = r.x; e = airline_resid(y, th, Th)
    n = len(y); ee = np.zeros(n + H); ee[13:n] = e
    yy = list(y)
    for h in range(H):
        t = n + h
        yy.append(yy[t - 1] + yy[t - 12] - yy[t - 13] + th * ee[t - 1] + Th * ee[t - 12] + th * Th * ee[t - 13])
    return np.array(yy[n:])

METHODS = {"naive": naive, "seasonal naive": snaive, "drift": drift, "seasonal naive + drift": snaive_drift, "SES": ses, "Holt-Winters": hw, "airline ARIMA": airline}

# 1. Rolling-origin backtest: origins at the end of each month from Dec 1953 (t=60) to Dec 1959 - 12, horizons 1..12.
print("== rolling-origin backtest on airline (log), origins n = 60..132, H = 12")
H = 12
origins = list(range(60, 133))
err = {k: np.zeros((len(origins), H)) for k in METHODS}
for i, n in enumerate(origins):
    y = LY[:n]
    for k, f in METHODS.items():
        err[k][i] = np.exp(f(y, H)) - AIR[n:n + H]
# MASE scale: in-sample seasonal naive MAE on raw scale over first 60 months
scale = np.mean(np.abs(AIR[12:60] - AIR[:48]))
print(f"MASE scale (seasonal naive MAE on 1949-1953) = {scale:.2f}")
for k in METHODS:
    ape = np.abs(err[k]) / AIR[np.array(origins)[:, None] + np.arange(H)]
    print(f"{k:24s} MAPE h=1 {100*ape[:,0].mean():5.1f}%  h=12 {100*ape[:,11].mean():5.1f}%  all {100*ape.mean():5.1f}%  MASE {np.abs(err[k]).mean()/scale:.2f}")

# 2. One split vs rolling: rank on a single test year (1960, origin 132) vs rolling.
print("== single split: train to end-1959, test 1960")
for k, f in METHODS.items():
    e = np.exp(f(LY[:132], 12)) - AIR[132:144]
    print(f"{k:24s} MAPE {100*np.mean(np.abs(e)/AIR[132:144]):5.1f}%")

# 3. SES = ARIMA(0,1,1): show alpha and theta for a simulated ARIMA(0,1,1)
print("== SES and ARIMA(0,1,1)")
n = 2000; th = -0.6
e = rng.standard_normal(n); x = np.cumsum(e + th * np.r_[0, e[:-1]])
a = optimize.minimize_scalar(lambda a: np.sum(ses_filter(x, a)[1] ** 2), bounds=(0.01, 0.99), method="bounded").x
print(f"theta = {th}: SES alpha fitted {a:.3f}, theory 1 + theta = {1+th:.3f}")
# weights of SES
al = 0.3
print("SES weights alpha(1-alpha)^j, alpha = 0.3:", [round(al * (1 - al) ** j, 3) for j in range(6)], f"half the weight on the last {np.ceil(np.log(0.5)/np.log(1-al)):.0f} values")

# 4. Leakage: random K-fold CV vs rolling for choosing AR order on a random walk w/ AR(1) differences; simpler demo:
# fit k-nearest-neighbour-in-time (average of neighbours at t-1, t+1) -> random CV looks great, forecasting is useless.
print("== leakage: interpolation vs forecasting on a random walk")
reps = 300; cv_mse = []; fc_mse = []
for r in range(reps):
    y = np.cumsum(rng.standard_normal(300))
    # random 10-fold CV of the 'model' predict y_t by the mean of its neighbours in time that are in the training fold
    idx = rng.permutation(300); folds = np.array_split(idx, 10); se = []
    for f in folds:
        tr = np.setdiff1d(np.arange(300), f)
        for t in f:
            lo = tr[tr < t]; hi = tr[tr > t]
            nb = ([y[lo[-1]]] if len(lo) else []) + ([y[hi[0]]] if len(hi) else [])
            se.append((y[t] - np.mean(nb)) ** 2)
    cv_mse.append(np.mean(se))
    # honest: forecast y_t from the past only (last value), which is optimal for a random walk
    fc_mse.append(np.mean(np.diff(y) ** 2))
print(f"random 10-fold CV MSE {np.mean(cv_mse):.3f} vs honest one-step forecast MSE {np.mean(fc_mse):.3f} (best possible: 1)")

# 5. Proper scoring: CRPS of Gaussian forecasts; calibration.
print("== probabilistic forecasts: N(0,1) truth")
def crps_norm(mu, s, y):
    z = (y - mu) / s
    return s * (z * (2 * stats.norm.cdf(z) - 1) + 2 * stats.norm.pdf(z) - 1 / np.sqrt(np.pi))
y = rng.standard_normal(200000)
for s in [0.5, 0.8, 1.0, 1.25, 2.0]:
    cov = np.mean(np.abs(y) <= 1.96 * s)
    print(f"sd {s:4.2f}: 95% interval coverage {100*cov:5.1f}%, width {2*1.96*s:.2f}, mean CRPS {crps_norm(0, s, y).mean():.4f}, mean log score {-stats.norm.logpdf(y, 0, s).mean():.4f}")
print("theory: a correct N(0, s^2) forecast has mean CRPS s/sqrt(pi) =", 1 / np.sqrt(np.pi))
# interval score vs pinball
def pinball(q, y, tau): return np.mean(np.maximum(tau * (y - q), (tau - 1) * (y - q)))
for qv in [1.0, 1.645, 2.0]:
    print(f"pinball at tau=0.95 for quantile {qv}: {pinball(qv, y, 0.95):.4f}")
# a biased forecast: mean 0.5
print(f"biased mean 0.5, sd 1: CRPS {crps_norm(0.5, 1, y).mean():.4f}; mean 0 sd 1: {crps_norm(0,1,y).mean():.4f}")

# 6. Coverage of airline intervals in the rolling backtest at h = 1 and 12 (Gaussian on log scale, sd from psi weights)
print("== airline interval coverage in the backtest")
cov = {1: [], 12: []}
for n in origins:
    y = LY[:n]
    r = optimize.minimize(lambda p: np.sum(airline_resid(y, *p)[13:] ** 2), (-0.3, -0.5), bounds=[(-0.99, 0.99)] * 2, method="L-BFGS-B")
    th, Th = r.x; e = airline_resid(y, th, Th)[13:]; s2 = np.mean(e ** 2)
    ma = lambda q: {0: 1, 1: th, 12: Th, 13: th * Th}.get(q, 0)
    psi = []
    for j in range(12):
        psi.append(ma(j) + (psi[j - 1] if j >= 1 else 0) + (psi[j - 12] if j >= 12 else 0) - (psi[j - 13] if j >= 13 else 0))
    sd = np.sqrt(s2 * np.cumsum(np.array(psi) ** 2))
    fc = airline(y, 12)
    for h in [1, 12]:
        if n + h - 1 < 144:
            cov[h].append(abs(LY[n + h - 1] - fc[h - 1]) <= 1.96 * sd[h - 1])
for h in cov: print(f"h={h}: 95% coverage {100*np.mean(cov[h]):.1f}% over {len(cov[h])} origins")

# 7. Fitted smoothing parameters on 1949-1959.
y = LY[:132]
a = optimize.minimize_scalar(lambda a: np.sum(ses_filter(y, a)[1] ** 2), bounds=(0.01, 0.99), method="bounded").x
print(f"== SES alpha on log airline 1949-1959: {a:.3f}; Holt-Winters (alpha, beta, gamma) = {np.round(hw_fit(y), 3)}")

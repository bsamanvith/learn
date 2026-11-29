"""ARIMA models: ACF and PACF signatures, stationarity, fitting by conditional least squares, the Dickey-Fuller distribution,
forecast intervals, and the airline model on the Box-Jenkins airline passenger series.

Run: python3 curriculum/chapters/math/statistics/arima/sims/arima.py
"""

import numpy as np
from scipy import optimize, stats

# Monthly international airline passengers (thousands), 1949-1960: Box and Jenkins' series G.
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


def pacf(x, K):
    """Durbin-Levinson on the sample ACF."""
    rho = acf(x, K); out = [1.0]; phi = np.zeros(0)
    for k in range(1, K + 1):
        a = (rho[k] - phi @ rho[1:k][::-1]) / (1 - phi @ rho[1:k]); phi = np.append(phi - a * phi[::-1], a); out.append(a)
    return np.array(out)


def psi_weights(phi, theta, K):
    psi = np.zeros(K + 1); psi[0] = 1
    for j in range(1, K + 1):
        psi[j] = (theta[j - 1] if j <= len(theta) else 0) + sum(phi[i] * psi[j - 1 - i] for i in range(len(phi)) if j - 1 - i >= 0)
    return psi


r = np.random.default_rng(0)
# 1. Signatures.
print("1. ACF and PACF signatures (n = 500)")
for name, phi, theta in [("AR(1) phi = 0.8", [0.8], []), ("AR(2) phi = (1.0, -0.5)", [1.0, -0.5], []), ("MA(1) theta = 0.7", [], [0.7]), ("ARMA(1,1) 0.6, 0.4", [0.6], [0.4])]:
    x = arma_sim(phi, theta, 500, r); a = acf(x, 5); pa = pacf(x, 5)
    print(f"  {name}: ACF {np.round(a[1:], 2)}  PACF {np.round(pa[1:], 2)}")
print("  bounds +-2/sqrt(500) =", round(2 / np.sqrt(500), 3))
print("  AR(2) (1.0, -0.5): roots of 1 - z + 0.5 z^2:", np.round(np.roots([0.5, -1, 1]), 3), "modulus", np.round(np.abs(np.roots([0.5, -1, 1])), 3))
print("  its ACF damps with period 2 pi / arccos(1 / (2 sqrt 0.5)) =", round(2 * np.pi / np.arccos(1 / (2 * np.sqrt(0.5))), 2))
print("  theoretical MA(1) rho_1 = theta/(1 + theta^2) =", round(0.7 / 1.49, 3), "; theta = 1/0.7 gives the same:", round((1 / 0.7) / (1 + 1 / 0.49), 3))

# 2. Fitting ARMA(1,1) by conditional least squares.
def css(params, x, p, q):
    phi, theta = params[:p], params[p:p + q]; e = np.zeros(len(x))
    for t in range(len(x)):
        e[t] = x[t] - sum(phi[i] * x[t - 1 - i] for i in range(p) if t - 1 - i >= 0) - sum(theta[j] * e[t - 1 - j] for j in range(q) if t - 1 - j >= 0)
    return e
est = []
for rep in range(200):
    x = arma_sim([0.6], [0.4], 300, np.random.default_rng(100 + rep))
    res = optimize.minimize(lambda b: np.sum(css(b, x, 1, 1)[1:] ** 2), [0.0, 0.0], method="Nelder-Mead"); est.append(res.x)
est = np.array(est)
print(f"\n2. ARMA(1,1) phi = 0.6, theta = 0.4, n = 300, 200 fits by CSS: mean {np.round(est.mean(0), 3)}, sd {np.round(est.std(0), 3)}")
# asymptotic sd for ARMA(1,1): var(phi) = (1 - phi^2)(1 + phi theta)^2 / ((phi + theta)^2 n)
ph, th, n = 0.6, 0.4, 300
print(f"  asymptotic sd: phi {np.sqrt((1 - ph ** 2) * (1 + ph * th) ** 2 / ((ph + th) ** 2 * n)):.3f}, theta {np.sqrt((1 - th ** 2) * (1 + ph * th) ** 2 / ((ph + th) ** 2 * n)):.3f}")

# 3. AIC order selection on ARMA(1,1) data.
cnt = {}
for rep in range(100):
    x = arma_sim([0.6], [0.4], 300, np.random.default_rng(500 + rep)); best = None
    for p in range(3):
        for q in range(3):
            if p + q == 0: continue
            res = optimize.minimize(lambda b: np.sum(css(b, x, p, q)[2:] ** 2), np.zeros(p + q), method="Nelder-Mead", options={"maxiter": 2000})
            s2 = res.fun / (len(x) - 2); aic = (len(x) - 2) * np.log(s2) + 2 * (p + q + 1)
            if best is None or aic < best[0]: best = (aic, p, q)
    cnt[best[1:]] = cnt.get(best[1:], 0) + 1
print("\n3. AIC choice over p, q <= 2 for ARMA(1,1) data (100 reps):", dict(sorted(cnt.items(), key=lambda kv: -kv[1])))

# 4. Dickey-Fuller: t-statistic of rho in dx_t = a + rho x_{t-1} + e under a random walk.
ts = []
for rep in range(20000):
    rr = np.random.default_rng(10 ** 6 + rep); x = np.cumsum(rr.standard_normal(200)); dx = np.diff(x); X = np.column_stack([np.ones(199), x[:-1]])
    b, res, *_ = np.linalg.lstsq(X, dx, rcond=None); s2 = res[0] / (199 - 2); se = np.sqrt(s2 * np.linalg.inv(X.T @ X)[1, 1]); ts.append(b[1] / se)
ts = np.array(ts)
print(f"\n4. Dickey-Fuller t (with constant, n = 200): 5% quantile {np.quantile(ts, 0.05):.2f} (normal -1.645); 1% {np.quantile(ts, 0.01):.2f}; mean {ts.mean():.2f}")
print(f"   naive test at -1.645 rejects a true unit root in {np.mean(ts < -1.645):.3f}")

# 5. Forecast intervals for AR(1).
phi = 0.8; print("\n5. AR(1) phi = 0.8: h-step forecast sd / sigma =", [round(np.sqrt((1 - phi ** (2 * h)) / (1 - phi ** 2)), 3) for h in [1, 2, 5, 10, 50]])
cov = []
for rep in range(4000):
    x = arma_sim([0.8], [], 201, np.random.default_rng(2 * 10 ** 6 + rep), burn=200)
    f = phi ** 10 * x[190]; sd = np.sqrt((1 - phi ** 20) / (1 - phi ** 2)); cov.append(abs(x[200] - f) <= 1.96 * sd)
print(f"   coverage of the 95% 10-step interval (true phi): {np.mean(cov):.3f}")

# 6. The airline model on log passengers: (0,1,1)(0,1,1)_12, fitted on 1949-1958, forecasting 1959-1960.
y = np.log(AIR); ntr = 120
def airline_resid(th, Th, w):
    e = np.zeros(len(w))
    for t in range(len(w)):
        e[t] = w[t] - (th * e[t - 1] if t >= 1 else 0) - (Th * e[t - 12] if t >= 12 else 0) - (th * Th * e[t - 13] if t >= 13 else 0)
    return e
def wdiff(z): d = np.diff(z); return d[12:] - d[:-12]
w = wdiff(y[:ntr])
res = optimize.minimize(lambda b: np.sum(airline_resid(b[0], b[1], w)[13:] ** 2), [-0.3, -0.5], method="Nelder-Mead")
th, Th = res.x; e = airline_resid(th, Th, w); s2 = np.sum(e[13:] ** 2) / (len(w) - 13 - 2)
print(f"\n6. Airline model on log passengers (train 1949-1958): theta = {th:.3f}, Theta = {Th:.3f}, sigma = {np.sqrt(s2):.4f}")
wf = wdiff(y); ef = airline_resid(th, Th, wf)  # full-sample residuals, used only up to ntr
# forecast: y_t = y_{t-1} + y_{t-12} - y_{t-13} + e_t + th e_{t-1} + Th e_{t-12} + th Th e_{t-13}
H = 24; yy = list(y[:ntr]); ee = list(np.concatenate([np.zeros(13), e]))  # e aligned to y index
ee = [0.0] * (ntr - len(e)) + list(e)
for h in range(H):
    t = ntr + h
    eh = lambda k: ee[t - k] if t - k < ntr else 0.0
    yy.append(yy[t - 1] + yy[t - 12] - yy[t - 13] + th * eh(1) + Th * eh(12) + th * Th * eh(13))
fc = np.array(yy[ntr:])
# psi weights of the full nonstationary model (for intervals)
K = H; ar = np.zeros(K + 14); ar[0] = 1; ma = np.zeros(K + 14); ma[0] = 1; ma[1] = th; ma[12] = Th; ma[13] = th * Th
# (1 - B)(1 - B^12) = 1 - B - B^12 + B^13
psi = np.zeros(K); 
for j in range(K):
    psi[j] = ma[j] + (psi[j - 1] if j >= 1 else 0) + (psi[j - 12] if j >= 12 else 0) - (psi[j - 13] if j >= 13 else 0)
sd = np.sqrt(s2 * np.cumsum(psi ** 2))
actual = y[ntr:]
mape = np.mean(np.abs(np.exp(fc) - AIR[ntr:]) / AIR[ntr:])
snaive = np.concatenate([AIR[ntr - 12:ntr] * 1, AIR[ntr - 12:ntr]]); mape_sn = np.mean(np.abs(snaive - AIR[ntr:]) / AIR[ntr:])
growth = np.exp(np.mean(y[ntr - 12:ntr] - y[ntr - 24:ntr - 12])); sn2 = np.concatenate([AIR[ntr - 12:ntr] * growth, AIR[ntr - 12:ntr] * growth ** 2]); mape_sn2 = np.mean(np.abs(sn2 - AIR[ntr:]) / AIR[ntr:])
print(f"   24-month forecast MAPE {100 * mape:.1f}%; seasonal naive (repeat 1958) {100 * mape_sn:.1f}%; seasonal naive with last year's growth {100 * mape_sn2:.1f}%")
inside80 = np.mean(np.abs(actual - fc) <= 1.2816 * sd); inside95 = np.mean(np.abs(actual - fc) <= 1.96 * sd)
print(f"   actual values inside the 80% interval: {inside80:.2f}, inside 95%: {inside95:.2f}; 95% interval half-width at h = 1, 12, 24 (in %): {np.round(100 * (np.exp(1.96 * sd[[0, 11, 23]]) - 1), 1)}")
print("   forecasts Dec 1960:", round(float(np.exp(fc[-1])), 1), "actual", AIR[-1])

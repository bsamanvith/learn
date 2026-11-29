"""State-space models and the Kalman filter. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/kalman-filter/sims/kalman_filter.py
"""

import numpy as np


def kf(y, F, H, Q, R, m0, P0):
    """Kalman filter. Returns predicted and filtered means/covariances and the log-likelihood."""
    n = len(y); d = len(m0); mp, Pp, mf, Pf = [], [], [], []; m, P = m0, P0; ll = 0.0
    for t in range(n):
        m_ = F @ m; P_ = F @ P @ F.T + Q
        S = H @ P_ @ H.T + R; K = P_ @ H.T @ np.linalg.inv(S); v = y[t] - H @ m_
        m = m_ + K @ v; P = (np.eye(d) - K @ H) @ P_
        ll += -0.5 * (np.log(np.linalg.det(2 * np.pi * S)) + v @ np.linalg.solve(S, v))
        mp.append(m_); Pp.append(P_); mf.append(m); Pf.append(P)
    return np.array(mp), np.array(Pp), np.array(mf), np.array(Pf), ll


def rts(F, mp, Pp, mf, Pf):
    n = len(mf); ms = mf.copy(); Ps = Pf.copy()
    for t in range(n - 2, -1, -1):
        G = Pf[t] @ F.T @ np.linalg.inv(Pp[t + 1])
        ms[t] = mf[t] + G @ (ms[t + 1] - mp[t + 1]); Ps[t] = Pf[t] + G @ (Ps[t + 1] - Pp[t + 1]) @ G.T
    return ms, Ps


print("== Worked (a): one update, prior N(10, 4), measurement 13 with variance 1")
K = 4 / 5; print("K", K, "mean", 10 + K * 3, "var", (1 - K) * 4)

print("\n== Hook: local level, q = 0.5, r = 4, n = 200, 500 runs")
q, r = 0.5, 4.0; F = np.eye(1); H = np.eye(1)
res = {"raw": [], "MA5": [], "filter": [], "smoother": []}
cover = []
rng = np.random.default_rng(0)
for _ in range(500):
    x = np.cumsum(rng.normal(0, np.sqrt(q), 200)); y = x + rng.normal(0, np.sqrt(r), 200)
    mp, Pp, mf, Pf, _ = kf(y[:, None], F, H, q * np.eye(1), r * np.eye(1), np.zeros(1), 100 * np.eye(1))
    ms, Ps = rts(F, mp, Pp, mf, Pf)
    ma = np.array([y[max(0, t - 4):t + 1].mean() for t in range(200)])
    s = slice(20, 200)
    res["raw"].append(np.sqrt(np.mean((y - x)[s]**2))); res["MA5"].append(np.sqrt(np.mean((ma - x)[s]**2)))
    res["filter"].append(np.sqrt(np.mean((mf[:, 0] - x)[s]**2))); res["smoother"].append(np.sqrt(np.mean((ms[:, 0] - x)[s]**2)))
    cover.append(np.mean(np.abs(mf[s, 0] - x[s]) < 1.96 * np.sqrt(Pf[s, 0, 0])))
for k, v in res.items(): print(f"{k:9s} RMSE {np.mean(v):.3f}")
print("filter 95% band coverage", np.mean(cover))

print("\n== Worked (b): steady state of the local level model")
M = (q + np.sqrt(q * q + 4 * q * r)) / 2; Kss = M / (M + r); Pss = Kss * r
print(f"P- = {M:.4f}, K = {Kss:.4f}, P = {Pss:.4f}, filter sd {np.sqrt(Pss):.3f}, smoother-ish")
print("check from the run:", Pf[-1, 0, 0], "smoothed var mid-series", Ps[100, 0, 0], "sd", np.sqrt(Ps[100, 0, 0]))
print("theoretical filter RMSE sqrt(P) =", np.sqrt(Pss))

print("\n== Worked (c): constant velocity, dt = 1, q = 0.1, r = 1, position measured")
dt = 1.0; qa = 0.1; F2 = np.array([[1, dt], [0, 1]]); H2 = np.array([[1.0, 0]])
Q2 = qa * np.array([[dt**3 / 3, dt**2 / 2], [dt**2 / 2, dt]]); R2 = np.eye(1)
P = 10 * np.eye(2)
for t in range(200):
    P_ = F2 @ P @ F2.T + Q2; S = H2 @ P_ @ H2.T + R2; K2 = P_ @ H2.T / S; P = (np.eye(2) - K2 @ H2) @ P_
print("steady-state gain", K2.ravel().round(4), "P", P.round(4))
rng = np.random.default_rng(1); xs = np.zeros((100, 2)); s_ = np.zeros(2)
for t in range(100):
    s_ = F2 @ s_ + rng.multivariate_normal([0, 0], Q2); xs[t] = s_
ys = xs[:, :1] + rng.normal(0, 1, (100, 1))
mp, Pp, mf, Pf, ll = kf(ys, F2, H2, Q2, R2, np.zeros(2), 10 * np.eye(2))
print("velocity RMSE (never measured)", np.sqrt(np.mean((mf[20:, 1] - xs[20:, 1])**2)).round(3), " position RMSE", np.sqrt(np.mean((mf[20:, 0] - xs[20:, 0])**2)).round(3))

print("\n== Innovations are white when the model is right; estimating q by maximum likelihood")
rng = np.random.default_rng(2); x = np.cumsum(rng.normal(0, np.sqrt(0.5), 300)); y = x + rng.normal(0, 2, 300)
grid = [0.05, 0.1, 0.2, 0.5, 1, 2, 5]
lls = [kf(y[:, None], F, H, g * np.eye(1), 4 * np.eye(1), np.zeros(1), 100 * np.eye(1))[4] for g in grid]
print("loglik by q:", dict(zip(grid, np.round(lls, 1))), "best", grid[int(np.argmax(lls))])
mp, Pp, mf, Pf, _ = kf(y[:, None], F, H, 0.5 * np.eye(1), 4 * np.eye(1), np.zeros(1), 100 * np.eye(1))
v = (y - mp[:, 0, ]) / np.sqrt(Pp[:, 0, 0] + 4); v = v[10:]
print("standardised innovations: mean", v.mean().round(3), "sd", v.std().round(3), "lag-1 corr", np.corrcoef(v[1:], v[:-1])[0, 1].round(3))
mp, Pp, mf, Pf, _ = kf(y[:, None], F, H, 0.01 * np.eye(1), 4 * np.eye(1), np.zeros(1), 100 * np.eye(1))
v = (y - mp[:, 0, ]) / np.sqrt(Pp[:, 0, 0] + 4); v = v[10:]
print("with q too small (0.01): sd", v.std().round(3), "lag-1 corr", np.corrcoef(v[1:], v[:-1])[0, 1].round(3))

print("\n== Exercise KF.2: exponential smoothing alpha for q/r = 1")
for ratio in [0.01, 0.125, 1, 10]:
    M = (ratio + np.sqrt(ratio**2 + 4 * ratio)) / 2; print(f"q/r = {ratio}: K = {M / (M + 1):.4f}")
print("\n== KF.4: two measurements of a constant: prior N(0, 100), y=(4.8, 5.6) var 1 each")
m, P = 0.0, 100.0
for yy in [4.8, 5.6]:
    K = P / (P + 1); m = m + K * (yy - m); P = (1 - K) * P; print(f"K {K:.4f} m {m:.4f} P {P:.4f}")

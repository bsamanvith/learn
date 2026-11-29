"""Linear mixed-effects models: REML by hand, BLUPs, and what ignoring the grouping costs.

Run: python3 curriculum/chapters/math/statistics/mixed-effects-models/sims/mixed_effects_models.py
"""

import numpy as np
from scipy import optimize, stats

T = np.arange(10.0); NS = 18
BETA = np.array([250.0, 10.0]); SD0, SD1, RHO, SIG = 25.0, 6.0, 0.1, 26.0
PSI = np.array([[SD0**2, RHO * SD0 * SD1], [RHO * SD0 * SD1, SD1**2]])
Xi = np.column_stack([np.ones(10), T]); Zi = Xi  # random intercept and slope, balanced design


def simulate(r, ns=NS):
    b = r.multivariate_normal([0, 0], PSI, ns)
    return np.array([Xi @ (BETA + b[i]) + SIG * r.standard_normal(10) for i in range(ns)]), b


def fit_lmm(Y, reml=True):
    """Y: (ns, 10). Parameters: log sigma and the Cholesky factor of Psi/sigma^2."""
    ns = Y.shape[0]
    def unpack(p):
        s = np.exp(p[0]); Lc = np.array([[np.exp(p[1]), 0], [p[2], np.exp(p[3])]]); return s, s**2 * Lc @ Lc.T
    def nll(p):
        s, Psi = unpack(p); V = Zi @ Psi @ Zi.T + s**2 * np.eye(10); Vi = np.linalg.inv(V); _, ld = np.linalg.slogdet(V)
        A = ns * Xi.T @ Vi @ Xi; beta = np.linalg.solve(A, Xi.T @ Vi @ Y.sum(0)); R = Y - Xi @ beta
        q = np.einsum("ij,jk,ik->", R, Vi, R); val = 0.5 * (ns * ld + q)
        if reml: val += 0.5 * np.linalg.slogdet(A)[1]
        return val
    best = None
    for start in [np.array([np.log(25), 0.0, 0.0, -1.5]), np.array([np.log(30), -0.5, 0.0, -2.0])]:
        res = optimize.minimize(nll, start, method="Nelder-Mead", options={"maxiter": 4000, "xatol": 1e-7, "fatol": 1e-9})
        if best is None or res.fun < best.fun: best = res
    s, Psi = unpack(best.x); V = Zi @ Psi @ Zi.T + s**2 * np.eye(10); Vi = np.linalg.inv(V)
    A = ns * Xi.T @ Vi @ Xi; beta = np.linalg.solve(A, Xi.T @ Vi @ Y.sum(0)); covb = np.linalg.inv(A)
    blup = (Psi @ Zi.T @ Vi @ (Y - Xi @ beta).T).T
    return beta, covb, s, Psi, blup


print("== Hook: 18 subjects x 10 days, random intercepts (sd 25) and slopes (sd 6), residual sd 26")
r = np.random.default_rng(2003); Y, b = simulate(r)
X = np.tile(Xi, (NS, 1)); y = Y.ravel(); bo = np.linalg.lstsq(X, y, rcond=None)[0]; e = y - X @ bo
se_ols = np.sqrt(e @ e / (len(y) - 2) * np.linalg.inv(X.T @ X)[1, 1])
beta, covb, s, Psi, blup = fit_lmm(Y)
slopes = np.array([np.polyfit(T, Y[i], 1)[0] for i in range(NS)])
print("pooled OLS slope", round(bo[1], 2), "SE", round(se_ols, 2))
print("LMM (REML) slope", round(beta[1], 2), "SE", round(np.sqrt(covb[1, 1]), 2), "intercept", round(beta[0], 1))
print("two-stage: mean of 18 per-subject slopes", round(slopes.mean(), 2), "SE", round(slopes.std(ddof=1) / np.sqrt(NS), 2))
print("variance components: sigma", round(s, 1), "sd intercept", round(np.sqrt(Psi[0, 0]), 1), "sd slope", round(np.sqrt(Psi[1, 1]), 2),
      "corr", round(Psi[0, 1] / np.sqrt(Psi[0, 0] * Psi[1, 1]), 2))
true_sl = BETA[1] + b[:, 1]
print("per-subject slopes: MSE of no-pooling", round(np.mean((slopes - true_sl)**2), 2), "MSE of BLUP", round(np.mean((beta[1] + blup[:, 1] - true_sl)**2), 2))
print("shrinkage of slope BLUPs: sd of no-pooling slopes", round(slopes.std(ddof=1), 2), "sd of BLUP slopes", round((beta[1] + blup[:, 1]).std(ddof=1), 2))

print("\n== Coverage of nominal 95% intervals for the fixed slope, 1000 datasets")
r = np.random.default_rng(1); cov = {"pooled OLS": 0, "LMM REML": 0, "two-stage": 0}; R = 1000; ses = []
for _ in range(R):
    Y, _ = simulate(r); y = Y.ravel(); bo = np.linalg.lstsq(X, y, rcond=None)[0]; e = y - X @ bo
    so = np.sqrt(e @ e / (len(y) - 2) * np.linalg.inv(X.T @ X)[1, 1]); cov["pooled OLS"] += abs(bo[1] - BETA[1]) < 1.96 * so
    beta, covb, *_ = fit_lmm(Y); sl = np.sqrt(covb[1, 1]); cov["LMM REML"] += abs(beta[1] - BETA[1]) < stats.t.isf(0.025, NS - 1) * sl
    sls = np.array([np.polyfit(T, Y[i], 1)[0] for i in range(NS)]); st = sls.std(ddof=1) / np.sqrt(NS)
    cov["two-stage"] += abs(sls.mean() - BETA[1]) < stats.t.isf(0.025, NS - 1) * st; ses.append((so, sl))
print({k: round(v / R, 3) for k, v in cov.items()}, "median SE ratio OLS/LMM", round(np.median([a / b for a, b in ses]), 2))
print("true sd of slope estimate:", round(np.sqrt((SD1**2 + SIG**2 / np.sum((T - T.mean())**2)) / NS), 3))

print("\n== ML vs REML: random-intercept sd with 6 groups of 5, tau = 2, sigma = 1, 2000 datasets")
def fit_ri(Y, reml):
    g, m = Y.shape
    def nll(p):
        t2, s2 = np.exp(2 * p[0]), np.exp(2 * p[1]); V = s2 * np.eye(m) + t2; Vi = np.linalg.inv(V); _, ld = np.linalg.slogdet(V)
        one = np.ones(m); A = g * one @ Vi @ one; mu = one @ Vi @ Y.sum(0) / A; R = Y - mu
        val = 0.5 * (g * ld + np.einsum("ij,jk,ik->", R, Vi, R)); return val + (0.5 * np.log(A) if reml else 0)
    res = optimize.minimize(nll, [0.0, 0.0], method="Nelder-Mead", options={"xatol": 1e-8, "fatol": 1e-10}); return np.exp(res.x[0])
r = np.random.default_rng(4); ml, rl = [], []
for _ in range(2000):
    Y = 2 * r.standard_normal((6, 1)) + r.standard_normal((6, 5)); ml.append(fit_ri(Y, False)); rl.append(fit_ri(Y, True))
ml, rl = np.array(ml), np.array(rl)
print("mean tau^2 estimate: ML", round(np.mean(ml**2), 3), "REML", round(np.mean(rl**2), 3), "true 4;  share of estimates below 0.1: ML", round(np.mean(ml < 0.1), 3), "REML", round(np.mean(rl < 0.1), 3))

print("\n== Design effect: clusters of m with intra-class correlation rho")
for m, rho in [(10, 0.05), (10, 0.2), (30, 0.05), (100, 0.01)]:
    print(f"  m {m:3d} rho {rho:4.2f}: design effect {1 + (m - 1) * rho:5.2f}, naive SE too small by x{np.sqrt(1 + (m - 1) * rho):4.2f}")
# Simulated check: 20 clusters of 10, rho = 0.2, naive CI for the mean.
r = np.random.default_rng(6); hit = 0
for _ in range(20000):
    x = np.sqrt(0.2) * r.standard_normal((20, 1)) + np.sqrt(0.8) * r.standard_normal((20, 10)); hit += abs(x.mean()) < 1.96 * x.std(ddof=1) / np.sqrt(200)
print("  naive 95% CI coverage, 20 clusters of 10, rho 0.2:", round(hit / 20000, 3), "predicted", round(2 * stats.norm.cdf(1.96 / np.sqrt(2.8)) - 1, 3))

print("\n== Exercises")
print("ME.1 ICC with tau = 25, sigma = 26:", round(625 / (625 + 676), 3))
print("ME.2 BLUP weight for a group mean of m = 4 obs, tau^2 = 4, sigma^2 = 1:", round(4 / (4 + 1 / 4), 3), "; m = 1:", round(4 / 5, 3))
print("ME.5 two-stage slope variance per subject: SD1^2 + SIG^2/Sxx =", round(SD1**2 + SIG**2 / np.sum((T - T.mean())**2), 2))

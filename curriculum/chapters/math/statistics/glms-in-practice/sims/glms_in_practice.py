"""Generalised linear models in practice. Every number in the text, recomputed with a hand-written IRLS.

Run: python3 curriculum/chapters/math/statistics/glms-in-practice/sims/glms_in_practice.py
"""

import numpy as np
from scipy import stats, special, optimize

LINKS = {
    "logit": (special.logit, special.expit, lambda mu: 1 / (mu * (1 - mu))),
    "probit": (stats.norm.ppf, stats.norm.cdf, lambda mu: 1 / stats.norm.pdf(stats.norm.ppf(mu))),
    "cloglog": (lambda mu: np.log(-np.log(1 - mu)), lambda e: 1 - np.exp(-np.exp(e)), lambda mu: -1 / ((1 - mu) * np.log(1 - mu))),
    "log": (np.log, np.exp, lambda mu: 1 / mu),
}


def irls(X, y, family, link, m=None, offset=0.0, iters=50, trace=False, phi=1.0):
    """IRLS for binomial (proportions y with trials m) or Poisson. Returns beta, mu, cov, history."""
    g, ginv, gprime = LINKS[link]
    mu = (y * m + 0.5) / (m + 1) if family == "binomial" else y + 0.5
    eta = g(mu); hist = []
    for it in range(iters):
        V = mu * (1 - mu) / m if family == "binomial" else mu
        z = eta - offset + (y - mu) * gprime(mu); w = 1 / (V * gprime(mu)**2)
        beta = np.linalg.solve(X.T @ (X * w[:, None]), X.T @ (w * z))
        eta = X @ beta + offset; mu = ginv(eta); hist.append(beta.copy())
        if it and np.max(np.abs(hist[-1] - hist[-2])) < 1e-10: break
    V = mu * (1 - mu) / m if family == "binomial" else mu; w = 1 / (V * gprime(mu)**2)
    return beta, mu, np.linalg.inv(X.T @ (X * w[:, None])) * phi, hist


def xlogy(a, b): return np.where(a > 0, a * np.log(np.where(a > 0, a, 1) / b), 0.0)


def dev_binom(y, mu, m): k = y * m; return 2 * np.sum(xlogy(k, m * mu) + xlogy(m - k, m * (1 - mu)))
def dev_pois(y, mu): return 2 * np.sum(xlogy(y, mu) - (y - mu))


print("== Hook: Bliss's beetle data (1935): dose of CS2, number exposed, number killed")
dose = np.array([1.6907, 1.7242, 1.7552, 1.7842, 1.8113, 1.8369, 1.8610, 1.8839])
m = np.array([59, 60, 62, 56, 63, 59, 62, 60.]); k = np.array([6, 13, 18, 28, 52, 53, 61, 60.]); y = k / m
X = np.column_stack([np.ones(8), dose])
w = m; bl = np.linalg.solve(X.T @ (X * w[:, None]), X.T @ (w * y)); print("linear probability model (weighted):", np.round(bl, 3), "fitted at extremes", np.round(X @ bl, 3)[[0, -1]])
for link in ["logit", "probit", "cloglog"]:
    b, mu, cov, hist = irls(X, y, "binomial", link, m=m)
    D = dev_binom(y, mu, m); X2 = np.sum((k - m * mu)**2 / (m * mu * (1 - mu)))
    print(f"{link:8s} beta {np.round(b, 2)} se {np.round(np.sqrt(np.diag(cov)), 2)} deviance {D:.2f} on 6 df p {stats.chi2.sf(D, 6):.3f} Pearson X2 {X2:.2f} iters {len(hist)}")
b, mu, cov, hist = irls(X, y, "binomial", "logit", m=m)
print("logit IRLS path:", [np.round(h, 2).tolist() for h in hist[:6]])
print("LD50 = -b0/b1 =", round(-b[0] / b[1], 4), "slope per 0.01 dose: odds ratio", round(np.exp(0.01 * b[1]), 3))
print("fitted vs observed (logit):", np.round(m * mu, 1), k)
bc, muc, *_ = irls(X, y, "binomial", "cloglog", m=m); print("fitted (cloglog):", np.round(m * muc, 1))
# Null deviance and the LR test for dose.
mu0 = np.full(8, k.sum() / m.sum()); print("null deviance", round(dev_binom(y, mu0, m), 2), "on 7 df")

print("\n== Worked (b): Poisson with exposure, two groups: 30 events in 10 units vs 18 in 10")
yy = np.array([30., 18.]); off = np.log([10., 10.]); Xg = np.array([[1, 1], [1, 0.]])
b, mu, cov, _ = irls(Xg, yy, "poisson", "log", offset=off); print("beta", np.round(b, 4), "rate ratio", round(np.exp(b[1]), 4), "se", round(np.sqrt(cov[1, 1]), 4),
    "95% CI for RR", np.round(np.exp(b[1] + np.array([-1.96, 1.96]) * np.sqrt(cov[1, 1])), 3))
mu0 = np.full(2, 24.0); print("deviance drop (LR) =", round(dev_pois(yy, mu0) - dev_pois(yy, mu), 4), "Wald z^2", round(b[1]**2 / cov[1, 1], 4))

print("\n== Worked (c): overdispersion. Counts with mean exp(1 + 0.5x), NB with size 2, n = 100; Poisson vs quasi-Poisson vs NB")
r = np.random.default_rng(4); x = r.uniform(-1, 1, 100); Xc = np.column_stack([np.ones(100), x]); muT = np.exp(1 + 0.5 * x)
yc = r.negative_binomial(2, 2 / (2 + muT)).astype(float)
b, mu, cov, _ = irls(Xc, yc, "poisson", "log"); X2 = np.sum((yc - mu)**2 / mu); phi = X2 / 98; D = dev_pois(yc, mu)
print("Poisson beta", np.round(b, 3), "se", np.round(np.sqrt(np.diag(cov)), 3), "deviance", round(D, 1), "Pearson X2", round(X2, 1), "on 98 df, phi", round(phi, 2))
print("quasi-Poisson se", np.round(np.sqrt(np.diag(cov) * phi), 3))
def nb_nll(par):
    bb, lk = par[:2], par[2]; kk = np.exp(lk); mu_ = np.exp(Xc @ bb)
    return -np.sum(special.gammaln(yc + kk) - special.gammaln(kk) - special.gammaln(yc + 1) + kk * np.log(kk / (kk + mu_)) + yc * np.log(mu_ / (kk + mu_)))
res = optimize.minimize(nb_nll, np.r_[b, 0.0], method="BFGS"); Hinv = res.hess_inv
print("NB beta", np.round(res.x[:2], 3), "size k", round(np.exp(res.x[2]), 2), "se (BFGS approx)", np.round(np.sqrt(np.diag(Hinv))[:2], 3))
# Coverage over replications.
R = 4000; r = np.random.default_rng(8); cov_ok = np.zeros(2)
for _ in range(R):
    x = r.uniform(-1, 1, 100); Xc_ = np.column_stack([np.ones(100), x]); muT = np.exp(1 + 0.5 * x)
    y_ = r.negative_binomial(2, 2 / (2 + muT)).astype(float); b, mu, cv, _ = irls(Xc_, y_, "poisson", "log")
    ph = np.sum((y_ - mu)**2 / mu) / 98; se = np.sqrt(cv[1, 1])
    cov_ok += [abs(b[1] - 0.5) < 1.96 * se, abs(b[1] - 0.5) < stats.t.isf(0.025, 98) * se * np.sqrt(ph)]
print("coverage of 95% CI for slope: Poisson", round(cov_ok[0] / R, 4), "quasi-Poisson", round(cov_ok[1] / R, 4))

print("\n== Exercises")
# GL.1 odds ratio from a coefficient.
print("GL.1 exp(0.7) =", round(np.exp(0.7), 3), "; p at eta = 0.5:", round(special.expit(0.5), 4), "-> eta 1.2:", round(special.expit(1.2), 4))
# GL.2 Poisson coefficient: exp(-0.3)
print("GL.2 exp(-0.3) =", round(np.exp(-0.3), 4))
# GL.4 one IRLS step for an intercept-only Poisson model, y = (2, 4, 9), start mu = 1.
yy = np.array([2, 4, 9.]); mu = np.ones(3); eta = np.log(mu); z = eta + (yy - mu) / mu; w = mu; b1 = np.sum(w * z) / np.sum(w)
print("GL.4 first IRLS step from mu = 1:", round(b1, 4), "MLE log(mean)", round(np.log(yy.mean()), 4))
# second step
mu = np.full(3, np.exp(b1)); z = b1 + (yy - mu) / mu; b2 = np.sum(mu * z) / np.sum(mu); print("   second step", round(b2, 4))
# GL.5 deviance for Poisson y = (2, 4, 9) intercept-only
mu = np.full(3, 5.0); print("GL.5 deviance", round(dev_pois(yy, mu), 4), "Pearson", round(np.sum((yy - mu)**2 / mu), 4))
# GL.7 separation
print("GL.7 (separation) no finite MLE")
b = 0.0; path_ = []
for _ in range(7): b = b - 1 + 5 * np.exp(-b); path_.append(round(b, 3))
print("GL.4 full Newton path from 0:", path_)
print("GL.6 max change per 0.01 log dose:", round(34.27 * 0.01 / 4, 4))
print("GL.8 phi", round(298 / 114, 3), "quasi z", round(3.1 / np.sqrt(298 / 114), 3))

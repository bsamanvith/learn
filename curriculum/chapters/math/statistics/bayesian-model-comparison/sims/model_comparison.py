"""Bayesian model comparison: Bayes factors, Lindley's paradox, the Occam factor, Laplace and BIC, posterior predictive checks, LOO and WAIC.

Run: python3 curriculum/chapters/math/statistics/bayesian-model-comparison/sims/model_comparison.py
"""

import numpy as np
from scipy import stats, special

# 1. Lindley's paradox: a coin, M0: p = 1/2 against M1: p ~ U(0, 1).
print("1. Fair coin against p ~ U(0, 1)")
for n, x in [(100, 60), (1000, 532), (10000, 5100), (100000, 50310)]:
    z = (x - n / 2) / np.sqrt(n / 4); pv = 2 * stats.norm.sf(abs(z))
    logm0 = special.gammaln(n + 1) - special.gammaln(x + 1) - special.gammaln(n - x + 1) - n * np.log(2)
    logm1 = -np.log(n + 1)
    print(f"  n = {n}, x = {x}: z = {z:.2f}, two-sided p = {pv:.4f}; Bayes factor BF01 = {np.exp(logm0 - logm1):.3f}")

# Laplace and BIC for the coin's M1 marginal likelihood
print("\n2. Laplace and BIC approximations to log p(x | M1) (uniform prior)")
for n, x in [(20, 14), (100, 60), (10000, 5100)]:
    exact = -np.log(n + 1); ph = x / n
    loglik = special.gammaln(n + 1) - special.gammaln(x + 1) - special.gammaln(n - x + 1) + x * np.log(ph) + (n - x) * np.log(1 - ph)
    H = n / (ph * (1 - ph)); lap = loglik + 0 + 0.5 * np.log(2 * np.pi) - 0.5 * np.log(H)
    bic = loglik - 0.5 * np.log(n)
    print(f"  n = {n}: exact {exact:.3f}, Laplace {lap:.3f}, BIC-style log lik - (1/2) log n = {bic:.3f}")

# 3. Polynomial regression in the Legendre basis: evidence, training fit, BIC, exact LOO and WAIC.
print("\n3. Polynomial degree, Legendre basis, prior w ~ N(0, I / alpha), alpha = 1, known sigma = 0.25, n = 30")
from numpy.polynomial import legendre
f = lambda t: 1 - 1.5 * t - 0.5 * t ** 2 + 2 * t ** 3
print("  true function in the Legendre basis:", np.round(legendre.poly2leg([1, -1.5, -0.5, 2]), 3))
n = 30; sigma = 0.25; alpha = 1.0
def design(t, k): return legendre.legvander(t, k)
def cov(Phi, a, s): return s ** 2 * np.eye(len(Phi)) + Phi @ Phi.T / a
def evidence(Phi, y, a, s):
    C = cov(Phi, a, s); return -0.5 * (len(y) * np.log(2 * np.pi) + np.linalg.slogdet(C)[1] + y @ np.linalg.solve(C, y))
def loo_exact(Phi, y, a, s):
    """Exact leave-one-out log predictive density: y ~ N(0, C), so y_i | y_-i ~ N(y_i - g_i / c_ii, 1 / c_ii) with g = C^-1 y, c_ii = (C^-1)_ii."""
    Ci = np.linalg.inv(cov(Phi, a, s)); g = Ci @ y; d = np.diag(Ci)
    return np.sum(-0.5 * np.log(2 * np.pi / d) - 0.5 * g ** 2 / d)
def posterior(Phi, y, a, s):
    A = a * np.eye(Phi.shape[1]) + Phi.T @ Phi / s ** 2; V = np.linalg.inv(A); return V @ Phi.T @ y / s ** 2, V

r = np.random.default_rng(0); x = np.sort(r.uniform(-1, 1, n)); y = f(x) + sigma * r.standard_normal(n)
xt = np.linspace(-1, 1, 400); ytest = f(xt); rows = []
for k in range(0, 10):
    Phi = design(x, k); ev = evidence(Phi, y, alpha, sigma); m, V = posterior(Phi, y, alpha, sigma)
    wls = np.linalg.lstsq(Phi, y, rcond=None)[0]; ll = stats.norm.logpdf(y, Phi @ wls, sigma).sum()
    bic = ll - 0.5 * (k + 1) * np.log(n); loo = loo_exact(Phi, y, alpha, sigma)
    W = r.multivariate_normal(m, V, 4000); lp = stats.norm.logpdf(y[None, :], W @ Phi.T, sigma)
    lppd = np.sum(np.log(np.mean(np.exp(lp), 0))); pw = np.sum(np.var(lp, 0)); waic = lppd - pw
    test = np.mean((design(xt, k) @ m - ytest) ** 2)
    rows.append((k, ev, ll, bic, loo, waic, pw, test))
    print(f"  degree {k}: log evidence {ev:7.2f}  max log lik {ll:7.2f}  BIC/(-2) {bic:7.2f}  elpd_loo {loo:7.2f}  WAIC {waic:7.2f} (p_waic {pw:.2f})  test MSE {test:.4f}")
for name, j in [("evidence", 1), ("max log lik", 2), ("BIC", 3), ("LOO", 4), ("WAIC", 5)]:
    print(f"  best by {name}: degree {max(rows, key=lambda q: q[j])[0]}")
print(f"  best test error: degree {min(rows, key=lambda q: q[7])[0]}")
k = 3; Phi = design(x, k); m, V = posterior(Phi, y, alpha, sigma)
llm = stats.norm.logpdf(y, Phi @ m, sigma).sum(); lprior = stats.multivariate_normal(np.zeros(k + 1), np.eye(k + 1) / alpha).logpdf(m)
occ = lprior + 0.5 * np.linalg.slogdet(2 * np.pi * V)[1]
print(f"  degree 3: log p(y | w_MAP) = {llm:.2f}, log Occam factor = {occ:.2f}, sum = {llm + occ:.2f} (evidence {rows[3][1]:.2f}; exact, since the model is Gaussian)")
k = 9; Phi = design(x, k); m, V = posterior(Phi, y, alpha, sigma)
llm = stats.norm.logpdf(y, Phi @ m, sigma).sum(); occ = stats.multivariate_normal(np.zeros(k + 1), np.eye(k + 1) / alpha).logpdf(m) + 0.5 * np.linalg.slogdet(2 * np.pi * V)[1]
print(f"  degree 9: log p(y | w_MAP) = {llm:.2f}, log Occam factor = {occ:.2f}")
cnt = {key: np.zeros(10) for key in ["evidence", "LOO", "BIC"]}
for seed in range(300):
    rr = np.random.default_rng(1000 + seed); xx = np.sort(rr.uniform(-1, 1, n)); yy = f(xx) + sigma * rr.standard_normal(n)
    ev = [evidence(design(xx, k), yy, alpha, sigma) for k in range(10)]; lo = [loo_exact(design(xx, k), yy, alpha, sigma) for k in range(10)]
    bi = [stats.norm.logpdf(yy, design(xx, k) @ np.linalg.lstsq(design(xx, k), yy, rcond=None)[0], sigma).sum() - 0.5 * (k + 1) * np.log(n) for k in range(10)]
    for key, v in [("evidence", ev), ("LOO", lo), ("BIC", bi)]: cnt[key][int(np.argmax(v))] += 1
for key, v in cnt.items(): print(f"  over 300 data sets, {key} picks degree 3 in {v[3] / 300:.0%}, degree >= 4 in {v[4:].sum() / 300:.0%}")

# 4. Prior sensitivity: the Bayes factor moves with the prior scale, LOO barely does.
print("\n4. Prior sensitivity: log BF(3 vs 5) and elpd_loo(3) - elpd_loo(5) as the prior precision alpha changes")
for a in [100, 1, 1e-2, 1e-4, 1e-6]:
    e3 = evidence(design(x, 3), y, a, sigma); e5 = evidence(design(x, 5), y, a, sigma)
    print(f"  alpha = {a:g}: log BF = {e3 - e5:.2f}; LOO difference = {loo_exact(design(x, 3), y, a, sigma) - loo_exact(design(x, 5), y, a, sigma):.2f}")

# 5. Posterior predictive check: Poisson model, overdispersed data.
print("\n5. Posterior predictive check, Poisson-Gamma model with Gamma(1, 0.1) prior")
r = np.random.default_rng(5); n = 60
for name, data in [("Poisson(4)", r.poisson(4, n)), ("NegBin(mean 4, size 1.5)", r.negative_binomial(1.5, 1.5 / (1.5 + 4), n))]:
    a0, b0 = 1, 0.1; a, b = a0 + data.sum(), b0 + n
    lam = r.gamma(a, 1 / b, 4000); rep = r.poisson(lam[:, None], (4000, n))
    T = lambda d: d.var(-1) / d.mean(-1); Z = lambda d: (d == 0).mean(-1)
    t_obs, z_obs = T(data), Z(data)
    print(f"  {name}: mean {data.mean():.2f}, var/mean {t_obs:.2f} (ppp {np.mean(T(rep) >= t_obs):.3f}); zeros {z_obs:.3f} (ppp {np.mean(Z(rep) >= z_obs):.3f})")
    # LOO for Poisson-Gamma: negative binomial predictive
    loo = 0
    for i in range(n):
        ai, bi = a - data[i], b - 1; loo += stats.nbinom.logpmf(data[i], ai, bi / (bi + 1))
    print(f"    elpd_loo Poisson-Gamma = {loo:.2f}")

# 6. Bayes factor with a vague prior: the Jeffreys-Lindley effect on a normal mean.
print("\n6. Normal mean, x-bar = 0.2 from n = 100 (sigma = 1, z = 2): BF01 against prior N(0, tau^2)")
for tau in [0.1, 0.5, 1, 10, 100]:
    s2 = 1 / 100; bf01 = stats.norm.pdf(0.2, 0, np.sqrt(s2)) / stats.norm.pdf(0.2, 0, np.sqrt(s2 + tau ** 2))
    print(f"  tau = {tau}: BF01 = {bf01:.3f}")

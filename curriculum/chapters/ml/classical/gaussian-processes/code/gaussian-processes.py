import numpy as np
rng = np.random.default_rng(0)

def k_rbf(A, B, ell, s2=1.0):
    """Squared-exponential kernel s2 exp(-|a - b|^2 / 2 ell^2) on 1-D inputs."""
    return s2 * np.exp(-(A[:, None] - B[None, :]) ** 2 / (2 * ell ** 2))

def gp_posterior(x, y, xs, ell, noise):
    """Posterior mean and variance at xs, and the log marginal likelihood, via one Cholesky factorisation."""
    K = k_rbf(x, x, ell) + noise ** 2 * np.eye(len(x))
    L = np.linalg.cholesky(K)                                   # K = L L^T, O(n^3) once
    alpha = np.linalg.solve(L.T, np.linalg.solve(L, y))         # (K + noise^2 I)^-1 y
    Ks = k_rbf(x, xs, ell)
    mean = Ks.T @ alpha
    V = np.linalg.solve(L, Ks); var = 1.0 - (V ** 2).sum(0)     # k(x*, x*) - k*^T (K + noise^2 I)^-1 k*
    logml = -0.5 * y @ alpha - np.log(np.diag(L)).sum() - 0.5 * len(x) * np.log(2 * np.pi)
    return mean, var, logml

# Data: noisy samples of a smooth function on [0, 5], with a gap in the middle
f = lambda x: np.sin(1.5 * x) + 0.3 * x
x = np.r_[rng.uniform(0, 2, 12), rng.uniform(3.5, 5, 8)]; noise = 0.15
y = f(x) + noise * rng.normal(size=len(x))
xs = np.linspace(0, 5, 501)

# 1. The posterior: error bars shrink near data and grow in the gap
mean, var, _ = gp_posterior(x, y, xs, ell=0.8, noise=noise)
for xq in (1.0, 2.75, 4.5):
    i = np.argmin(np.abs(xs - xq))
    print(f"x = {xq:4.2f}: mean {mean[i]:6.3f}  true {f(xq):6.3f}  posterior sd {np.sqrt(var[i]):.3f}")

# 2. The posterior mean is kernel ridge regression with penalty lambda = noise^2
K = k_rbf(x, x, 0.8); krr = k_rbf(xs, x, 0.8) @ np.linalg.solve(K + noise ** 2 * np.eye(len(x)), y)
print(f"max |GP mean - kernel ridge| = {np.abs(mean - krr).max():.1e}")

# 3. Learning the length-scale by maximising the marginal likelihood
print("length-scale   log p(y | ell)   RMS error on [0, 5]")
for ell in (0.05, 0.2, 0.5, 0.8, 1.5, 5.0):
    m, _, lml = gp_posterior(x, y, xs, ell, noise)
    print(f"   {ell:5.2f}        {lml:8.2f}         {np.sqrt(np.mean((m - f(xs)) ** 2)):.3f}")

# 4. Calibration: how often does the truth fall inside the 95% interval? (many datasets, the true prior)
hits = []
for _ in range(200):
    xt = rng.uniform(0, 5, 15); Kall = k_rbf(np.r_[xt, xs[::25]], np.r_[xt, xs[::25]], 0.8) + 1e-9 * np.eye(15 + len(xs[::25]))
    g = np.linalg.cholesky(Kall) @ rng.normal(size=len(Kall))   # a function drawn from the prior
    yt = g[:15] + noise * rng.normal(size=15)
    m, v, _ = gp_posterior(xt, yt, xs[::25], 0.8, noise)
    hits.append(np.abs(g[15:] - m) < 1.96 * np.sqrt(v))
print(f"fraction of true values inside the 95% band: {np.mean(hits):.3f}")

# x = 1.00: mean  1.296  true  1.297  posterior sd 0.094
# x = 2.75: mean  0.224  true -0.007  posterior sd 0.428
# x = 4.50: mean  1.867  true  1.800  posterior sd 0.086
# max |GP mean - kernel ridge| = 4.4e-15
# length-scale   log p(y | ell)   RMS error on [0, 5]
#     0.05          -26.28         0.684
#     0.20          -14.01         0.216
#     0.50           -3.93         0.099
#     0.80           -1.01         0.125
#     1.50           -2.47         0.097
#     5.00          -85.76         0.709
# fraction of true values inside the 95% band: 0.947

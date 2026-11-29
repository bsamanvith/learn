"""Information geometry: numbers quoted in the tour and text. Run: python3 infogeo.py"""
import numpy as np
rng = np.random.default_rng(0)

# Data for fitting a Gaussian: n = 1000 samples from N(3, 1).
x = rng.normal(3, 1, 1000); xbar, s2 = x.mean(), x.var()
def nll(mu, sig): return np.log(sig) + (s2 + (mu - xbar) ** 2) / (2 * sig ** 2)     # average NLL, without the constant
nll_star = nll(xbar, np.sqrt(s2))
print(f"0. data: mean {xbar:.4f}, sd {np.sqrt(s2):.4f}; minimum average NLL (no constant) {nll_star:.6f}")

# 1. Fit (mu, sigma) by plain gradient descent in three parametrisations, and by the natural gradient.
def grads(mu, sig):
    return (mu - xbar) / sig ** 2, 1 / sig - (s2 + (mu - xbar) ** 2) / sig ** 3     # d/dmu, d/dsigma
def run(param, mu, sig, eta, tol=1e-10, maxit=100000):
    for k in range(maxit):
        if not np.isfinite(mu) or not np.isfinite(sig) or sig <= 0: return "diverged"
        if nll(mu, sig) - nll_star < tol: return k
        gm, gs = grads(mu, sig)
        if param == "sigma":   mu, sig = mu - eta * gm, sig - eta * gs
        elif param == "logsig": mu, sig = mu - eta * gm, sig * np.exp(-eta * gs * sig)          # chain rule: d/dlog sig = sig d/dsig
        elif param == "var":   v = sig ** 2 - eta * gs / (2 * sig); mu = mu - eta * gm; sig = np.sqrt(v) if v > 0 else np.nan
        elif param == "natural": mu, sig = mu - eta * sig ** 2 * gm, sig - eta * sig ** 2 / 2 * gs  # F^-1 = diag(sig^2, sig^2/2)
    return f">{maxit}"
for (m0, s0) in ((0, 5), (0, 0.2)):
    for eta in (0.01, 0.1, 0.5, 1.0):
        r = {p: run(p, m0, s0, eta) for p in ("sigma", "logsig", "var", "natural")}
        print(f"1. start (mu, sigma) = ({m0}, {s0}), step {eta}: GD in sigma {r['sigma']}, in log sigma {r['logsig']}, "
              f"in sigma^2 {r['var']}; natural gradient {r['natural']}")

# 2. The Fisher information is the Hessian of KL. Bernoulli: F(p) = 1 / (p (1 - p)).
def kl_bern(p, q): return p * np.log(p / q) + (1 - p) * np.log((1 - p) / (1 - q))
for p in (0.5, 0.1, 0.01):
    d = 1e-3 * min(p, 1 - p)
    print(f"2. Bernoulli p = {p}: KL(p || p + d) / (d^2 / 2) = {kl_bern(p, p + d) / (d * d / 2):.3f}, F(p) = {1 / (p * (1 - p)):.3f}")
# Gaussian in (mu, sigma): F = diag(1/sigma^2, 2/sigma^2). Check by Monte Carlo of the score outer product.
mu, sig = 1.0, 0.5; z = rng.normal(mu, sig, 2_000_000)
score = np.stack([(z - mu) / sig ** 2, -1 / sig + (z - mu) ** 2 / sig ** 3])
print(f"2. Gaussian (mu, sigma) = (1, 0.5): Monte Carlo E[score score^T] = {np.round(score @ score.T / z.size, 3).tolist()}, "
      f"theory diag({1/sig**2:.0f}, {2/sig**2:.0f})")

# 3. Invariance: one natural-gradient step with small eta in three parametrisations lands on the same distribution.
mu0, s0, eta = 0.5, 2.0, 1e-3
gm, gs = grads(mu0, s0)
a = (mu0 - eta * s0 ** 2 * gm, s0 - eta * s0 ** 2 / 2 * gs)                                     # (mu, sigma)
ls = np.log(s0); g_ls = gs * s0; a2 = (mu0 - eta * s0 ** 2 * gm, np.exp(ls - eta * g_ls / 2))  # (mu, log sigma): F = diag(1/s^2, 2)
v0 = s0 ** 2; g_v = gs / (2 * s0); v1 = v0 - eta * (2 * v0 ** 2) * g_v; a3 = (mu0 - eta * s0 ** 2 * gm, np.sqrt(v1))  # (mu, var): F_vv = 1/(2 v^2)
pg = [(mu0 - eta * gm, s0 - eta * gs), (mu0 - eta * gm, np.exp(ls - eta * g_ls)), (mu0 - eta * gm, np.sqrt(v0 - eta * g_v))]
print(f"3. natural step, sigma after one step: (mu,sigma) {a[1]:.8f}, (mu,log sigma) {a2[1]:.8f}, (mu,var) {a3[1]:.8f}")
print(f"3. plain step,   sigma after one step: (mu,sigma) {pg[0][1]:.8f}, (mu,log sigma) {pg[1][1]:.8f}, (mu,var) {pg[2][1]:.8f}")

# 4. Cramer-Rao. Bernoulli MLE attains p(1-p)/n. Cauchy location: the median has variance pi^2/(4n), the bound is 2/n.
n, reps = 400, 20000
for p in (0.5, 0.1):
    phat = rng.binomial(n, p, reps) / n
    print(f"4. Bernoulli p = {p}, n = {n}: n Var(p_hat) = {n * phat.var():.4f}, Cramer-Rao bound p(1-p) = {p * (1 - p):.4f}")
C = rng.standard_cauchy((reps // 4, n))
med = np.median(C, axis=1)
def cauchy_mle(row, it=30):
    t = np.median(row)
    for _ in range(it):                       # Newton on the log-likelihood, from the median
        r = row - t; g = np.sum(2 * r / (1 + r * r)); h = np.sum(2 * (r * r - 1) / (1 + r * r) ** 2)
        t = t - g / h
    return t
mle = np.array([cauchy_mle(r) for r in C[:2000]])
print(f"4. Cauchy location, n = {n}: n Var(median) = {n * med.var():.3f} (theory pi^2/4 = {np.pi**2/4:.3f}); "
      f"n Var(MLE) = {n * mle.var():.3f}; Cramer-Rao bound 1/I = 2")

# 5. Natural gradient = Fisher scoring for logistic regression; compare with GD and a diagonal-Fisher scaling.
N = 2000; X = np.c_[np.ones(N), rng.normal(0, 1, N), rng.normal(0, 30, N)]
wtrue = np.array([0.5, -1.0, 0.05]); y = (rng.uniform(size=N) < 1 / (1 + np.exp(-X @ wtrue))).astype(float)
def loss(w): z = X @ w; return np.mean(np.logaddexp(0, z) - y * z)
w_star = np.zeros(3)
for _ in range(50):
    pz = 1 / (1 + np.exp(-X @ w_star)); g = X.T @ (pz - y) / N; F = (X * (pz * (1 - pz))[:, None]).T @ X / N
    w_star = w_star - np.linalg.solve(F, g)
L_star = loss(w_star)
def fit(kind, eta, maxit=200000, tol=1e-8):
    w = np.zeros(3)
    for k in range(maxit):
        if loss(w) - L_star < tol: return k
        pz = 1 / (1 + np.exp(-X @ w)); g = X.T @ (pz - y) / N
        if kind == "gd": w = w - eta * g
        elif kind == "fisher": F = (X * (pz * (1 - pz))[:, None]).T @ X / N; w = w - eta * np.linalg.solve(F, g)
        elif kind == "diag": F = (X * (pz * (1 - pz))[:, None]).T @ X / N; w = w - eta * g / np.diag(F)
        if not np.all(np.isfinite(w)): return "diverged"
    return f">{maxit}"
print(f"5. logistic regression with feature scales 1 and 30: GD step 0.02 {fit('gd', 0.02)} steps, step 0.025 {fit('gd', 0.025, maxit=30000)}; "
      f"diagonal Fisher (step 0.5) {fit('diag', 0.5)}; natural gradient = Fisher scoring (step 1) {fit('fisher', 1.0)}")

# 6. The Fisher-Rao distance on the simplex: p -> 2 sqrt(p) maps it onto a sphere of radius 2.
def fr(p, q): return 2 * np.arccos(np.clip(np.sum(np.sqrt(p * q)), -1, 1))
for p, q in (((0.5, 0.5), (0.9, 0.1)), ((0.9, 0.1), (0.99, 0.01)), ((0.5, 0.5), (0.6, 0.4))):
    p, q = np.array(p), np.array(q)
    print(f"6. Fisher-Rao distance {p.tolist()} to {q.tolist()}: {fr(p, q):.4f}; sqrt(2 KL) = {np.sqrt(2 * np.sum(p * np.log(p / q))):.4f}")

# 7. A KL trust-region step for a softmax policy over 4 actions: step = sqrt(2 eps / g^T F^-1 g) F^-1 g.
theta = np.array([0.2, -0.1, 0.5, 0.0]); pi = np.exp(theta) / np.exp(theta).sum()
adv = np.array([1.0, -0.5, 0.3, 0.0])
g = pi * (adv - pi @ adv)                         # gradient of E_pi[adv] in the logits
F = np.diag(pi) - np.outer(pi, pi)                # Fisher of the softmax in the logits (singular along 1)
Fp = np.linalg.pinv(F); nat = Fp @ g
for eps in (0.01, 0.001):
    step = np.sqrt(2 * eps / (g @ nat)) * nat; new = np.exp(theta + step); new /= new.sum()
    print(f"7. trust region eps = {eps}: KL(pi_old || pi_new) = {np.sum(pi * np.log(pi / new)):.5f}; "
          f"gain in E[adv] {new @ adv - pi @ adv:.4f}")
print(f"7. natural gradient direction = advantage minus a constant: F^+ g = {np.round(nat, 4).tolist()}")

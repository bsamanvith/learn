import numpy as np
rng = np.random.default_rng(0)

def fit_gaussians(X, y, shared):
    """Class priors, means and covariances (one shared, or one per class) by maximum likelihood."""
    pri = np.array([np.mean(y == c) for c in (0, 1)])
    mu = np.array([X[y == c].mean(0) for c in (0, 1)])
    S = [np.cov(X[y == c].T, bias=True) for c in (0, 1)]
    if shared:
        Sp = sum(pri[c] * S[c] for c in (0, 1)); S = [Sp, Sp]
    return pri, mu, S

def log_joint(X, pri, mu, S, naive=False):
    """log p(y = c) + log N(x | mu_c, S_c) for each class; naive keeps only the diagonals."""
    out = []
    for c in (0, 1):
        Sc = np.diag(np.diag(S[c])) if naive else S[c]
        D = X - mu[c]; P = np.linalg.inv(Sc)
        out.append(np.log(pri[c]) - 0.5 * np.einsum('ij,jk,ik->i', D, P, D) - 0.5 * np.linalg.slogdet(2 * np.pi * Sc)[1])
    return np.array(out).T

def logistic(X, y, steps=30, lam=1e-6):
    """Logistic regression by Newton's method (with a tiny ridge for safety)."""
    Xb = np.c_[X, np.ones(len(X))]; w = np.zeros(Xb.shape[1])
    for _ in range(steps):
        p = 1 / (1 + np.exp(-Xb @ w))
        H = Xb.T @ (Xb * (p * (1 - p))[:, None]) + lam * np.eye(len(w))
        w -= np.linalg.solve(H, Xb.T @ (p - y) + lam * w)
    return w

def sample(n, d, rho=0.5, sep=2.0, heavy=False):
    """Two classes with equal priors, shared correlated covariance; heavy=True makes class 1 non-Gaussian."""
    C = rho * np.ones((d, d)) + (1 - rho) * np.eye(d); L = np.linalg.cholesky(C)
    y = rng.integers(0, 2, n); Z = rng.normal(size=(n, d))
    if heavy: Z[y == 1] = rng.standard_t(2, size=(np.sum(y == 1), d)) / 2
    delta = sep * (-1.0) ** np.arange(d) / np.sqrt(d)          # the class means differ along an alternating direction
    return Z @ L.T + y[:, None] * delta, y

# 1. With a shared covariance, the LDA posterior is exactly logistic: compare its weights with a logistic fit
X, y = sample(200000, 2)
pri, mu, S = fit_gaussians(X, y, shared=True)
P = np.linalg.inv(S[0])
w_lda = P @ (mu[1] - mu[0]); b_lda = -0.5 * (mu[1] @ P @ mu[1] - mu[0] @ P @ mu[0]) + np.log(pri[1] / pri[0])
print("LDA weights  ", np.round(np.r_[w_lda, b_lda], 3))
print("logistic fit ", np.round(logistic(X, y), 3))

# 2. Naive Bayes ignores the correlation; LDA, QDA and logistic regression don't
X, y = sample(4000, 8, rho=0.8); Xt, yt = sample(20000, 8, rho=0.8)
for name, shared, naive in [("naive Bayes", False, True), ("LDA", True, False), ("QDA", False, False)]:
    g = fit_gaussians(X, y, shared)
    print(f"{name:12s} test error {np.mean(log_joint(Xt, *g, naive=naive).argmax(1) != yt):.3f}")
w = logistic(X, y); print(f"{'logistic':12s} test error {np.mean(((np.c_[Xt, np.ones(len(Xt))] @ w) > 0) != yt):.3f}")

# 3. Ng and Jordan: generative wins with little data, discriminative with a lot (when the model is wrong)
d = 10; Xt, yt = sample(20000, d, heavy=True)
print("n      LDA    logistic   (class 1 heavy-tailed, so LDA's model is wrong)")
for n in (20, 40, 100, 400, 2000, 10000):
    e = np.zeros(2)
    for rep in range(20):
        X, y = sample(n, d, heavy=True)
        g = fit_gaussians(X, y, True); e[0] += np.mean(log_joint(Xt, *g).argmax(1) != yt)
        w = logistic(X, y, lam=1e-2); e[1] += np.mean(((np.c_[Xt, np.ones(len(Xt))] @ w) > 0) != yt)
    print(f"{n:5d}  {e[0] / 20:.3f}  {e[1] / 20:.3f}")

# LDA weights   [ 2.813 -2.814 -3.975]
# logistic fit  [ 2.802 -2.812 -3.954]
# naive Bayes  test error 0.022
# LDA          test error 0.013
# QDA          test error 0.013
# logistic     test error 0.013
# n      LDA    logistic   (class 1 heavy-tailed, so LDA's model is wrong)
#    20  0.202  0.204
#    40  0.129  0.144
#   100  0.112  0.116
#   400  0.097  0.099
#  2000  0.096  0.094
# 10000  0.097  0.091

import numpy as np
rng = np.random.default_rng(0)

# Data: three elongated Gaussian clusters in 2-D
means = np.array([[0, 0], [4, 1], [1, 4]]); covs = [np.array([[2.0, 1.2], [1.2, 1.0]]), np.array([[0.4, 0], [0, 1.5]]), np.array([[1.0, -0.6], [-0.6, 0.8]])]
z = rng.choice(3, 600, p=[0.5, 0.3, 0.2])
X = np.array([rng.multivariate_normal(means[k], covs[k]) for k in z])

# 1. k-means (Lloyd): the within-cluster sum of squares never increases
C = X[rng.choice(len(X), 3, replace=False)]
obj = []
for it in range(20):
    D = ((X[:, None, :] - C[None]) ** 2).sum(2); lab = D.argmin(1)      # assign
    obj.append(D.min(1).sum())
    C = np.array([X[lab == k].mean(0) for k in range(3)])               # update
print("k-means objective:", " ".join(f"{o:.1f}" for o in obj[:6]), "...", f"{obj[-1]:.1f}")
print("never increased:", all(np.diff(obj) <= 1e-9))

# 2. EM for a Gaussian mixture: the log-likelihood never decreases
def log_gauss(X, m, S):
    D = X - m; P = np.linalg.inv(S)
    return -0.5 * np.einsum('ij,jk,ik->i', D, P, D) - 0.5 * np.linalg.slogdet(2 * np.pi * S)[1]
pi, mu, Sig = np.ones(3) / 3, X[rng.choice(len(X), 3, replace=False)], [np.eye(2)] * 3
ll = []
for it in range(100):
    Lg = np.array([np.log(pi[k]) + log_gauss(X, mu[k], Sig[k]) for k in range(3)]).T     # log pi_k N(x | mu_k, Sigma_k)
    mx = Lg.max(1, keepdims=True); lse = mx[:, 0] + np.log(np.exp(Lg - mx).sum(1))
    ll.append(lse.sum())
    R = np.exp(Lg - lse[:, None])                                     # E-step: responsibilities
    Nk = R.sum(0); pi = Nk / len(X)                                   # M-step
    mu = (R.T @ X) / Nk[:, None]
    Sig = [((R[:, k, None] * (X - mu[k])).T @ (X - mu[k])) / Nk[k] + 1e-6 * np.eye(2) for k in range(3)]
print("EM log-likelihood:", " ".join(f"{v:.1f}" for v in ll[:5]), "...", f"{ll[-1]:.2f}")
print("never decreased:", all(np.diff(ll) >= -1e-8), "  mixing weights", np.round(np.sort(pi), 3))

# 3. The ELBO: for any q, log p(x) = ELBO(q) + KL(q || posterior); the E-step makes the KL zero
q = rng.dirichlet(np.ones(3), size=len(X))                            # an arbitrary q
Lg = np.array([np.log(pi[k]) + log_gauss(X, mu[k], Sig[k]) for k in range(3)]).T
lse = np.log(np.exp(Lg).sum(1)); post = np.exp(Lg - lse[:, None])
elbo = np.sum(q * (Lg - np.log(q))); kl = np.sum(q * (np.log(q) - np.log(post)))
print(f"log p(X) = {lse.sum():.4f},  ELBO + KL = {elbo + kl:.4f},  KL = {kl:.2f} for a random q, 0 for q = posterior")

# 4. Spectral clustering finds two rings that k-means cannot
n = 400; t = rng.uniform(0, 2 * np.pi, n); ring = np.arange(n) % 2
Y = np.c_[np.cos(t), np.sin(t)] * np.where(ring, 1.0, 2.5)[:, None] + 0.1 * rng.normal(size=(n, 2))
def kmeans(Z, k, iters=50):
    Cz = Z[rng.choice(len(Z), k, replace=False)]
    for _ in range(iters):
        l = ((Z[:, None] - Cz[None]) ** 2).sum(2).argmin(1); Cz = np.array([Z[l == j].mean(0) for j in range(k)])
    return l
agree = lambda l: max(np.mean(l == ring), np.mean(l != ring))
W = np.exp(-((Y[:, None] - Y[None]) ** 2).sum(2) / (2 * 0.15 ** 2)); np.fill_diagonal(W, 0)
d = W.sum(1); Lsym = np.eye(n) - W / np.sqrt(np.outer(d, d))
vals, vecs = np.linalg.eigh(Lsym)
E = vecs[:, :2] / np.linalg.norm(vecs[:, :2], axis=1, keepdims=True)  # embed with the bottom two eigenvectors
print(f"two rings: k-means accuracy {agree(kmeans(Y, 2)):.3f}, spectral clustering accuracy {agree(kmeans(E, 2)):.3f}, smallest eigenvalues {np.round(vals[:3], 4)}")

# k-means objective: 1709.2 1230.6 1180.3 1178.9 1178.9 1178.9 ... 1178.9
# never increased: True
# EM log-likelihood: -3082.7 -2263.8 -2211.6 -2181.3 -2159.4 ... -2087.13
# never decreased: True   mixing weights [0.24  0.309 0.451]
# log p(X) = -2087.1265,  ELBO + KL = -2087.1265,  KL = 7453.25 for a random q, 0 for q = posterior
# two rings: k-means accuracy 0.512, spectral clustering accuracy 1.000, smallest eigenvalues [0.     0.     0.0001]

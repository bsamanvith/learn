import numpy as np
rng = np.random.default_rng(0)
def pca(X, k):
    Xc = X - X.mean(0); U, s, Vt = np.linalg.svd(Xc, full_matrices=False)
    return Xc @ Vt[:k].T, Vt[:k], s**2 / (len(X) - 1)

# 1. Units matter: height in metres vs millimetres, and standardising
n = 500; h = rng.normal(1.7, 0.1, n); w = 70 + 60 * (h - 1.7) + rng.normal(0, 8, n); age = rng.normal(40, 12, n)
for name, X in [("height in m", np.c_[h, w, age]), ("height in mm", np.c_[1000 * h, w, age])]:
    _, V, var = pca(X, 1); print(f"{name:13s}: first PC loadings (height, weight, age) = {np.round(np.abs(V[0]), 3).tolist()}, explains {var[0] / var.sum():.0%}")
Z = np.c_[h, w, age]; Z = (Z - Z.mean(0)) / Z.std(0, ddof=1)
_, V, var = pca(Z, 3); print(f"standardised : first PC loadings = {np.round(np.abs(V[0]), 3).tolist()}, variances {np.round(var, 3).tolist()}")
S, V, var = pca(Z, 3); Wh = S / np.sqrt(var)
print(f"whitened scores: covariance = identity? {np.allclose(np.cov(Wh.T), np.eye(3))}")

# 2. How many components? scree and explained variance on data with 5 latent factors in 50 dimensions
Lf = rng.standard_normal((5, 50)) * np.array([5, 4, 3, 2, 1.5])[:, None]; X = rng.standard_normal((1000, 5)) @ Lf + rng.standard_normal((1000, 50))
_, _, var = pca(X, 50); cum = np.cumsum(var) / var.sum()
print("eigenvalues:", np.round(var[:8], 1).tolist(), "...  cumulative explained:", [f"{c:.2f}" for c in cum[:7]])
print(f"components for 90% of variance: {np.argmax(cum >= 0.9) + 1}; eigenvalues above the noise level 1·(1+√(50/1000))² = {(1 + np.sqrt(0.05))**2:.2f}: {np.sum(var > (1 + np.sqrt(0.05))**2)}")

# 3. Kernel PCA: two concentric circles are not linearly separable, but RBF kernel PCA separates them
m = 200; t = rng.uniform(0, 2 * np.pi, m); rad = np.r_[np.ones(m // 2), 3 * np.ones(m // 2)] + 0.1 * rng.standard_normal(m)
X = np.c_[rad * np.cos(t), rad * np.sin(t)]; lab = np.r_[np.zeros(m // 2), np.ones(m // 2)]
def kpca(X, k, gamma):
    D2 = ((X[:, None] - X[None]) ** 2).sum(-1); K = np.exp(-gamma * D2)
    J = np.eye(len(X)) - 1 / len(X); Kc = J @ K @ J                                # centre in feature space
    ev, U = np.linalg.eigh(Kc); idx = np.argsort(ev)[::-1][:k]
    return U[:, idx] * np.sqrt(ev[idx])
def sep(z):                                                                         # best 1-D threshold accuracy
    o = np.argsort(z); l = lab[o]; acc = [(np.sum(l[:i] == 0) + np.sum(l[i:] == 1)) / m for i in range(m + 1)]
    return max(max(acc), 1 - min(acc))
lin, _, _ = pca(X, 2); kp = kpca(X, 2, gamma=0.5)
print(f"circles: best threshold on linear PC1 {sep(lin[:, 0]):.2f}, on PC2 {sep(lin[:, 1]):.2f}; on kernel PC1 {sep(kp[:, 0]):.2f}")

# 4. t-SNE from scratch: keeps neighbourhoods, not sizes or distances
def tsne(X, perp=30, its=600, seed=1):
    r = np.random.default_rng(seed); n = len(X); D = ((X[:, None] - X[None]) ** 2).sum(-1); P = np.zeros((n, n))
    for i in range(n):                                                              # binary search for each point's bandwidth
        lo, hi = 1e-10, 1e10
        for _ in range(60):
            beta = np.sqrt(lo * hi); p = np.exp(-beta * np.maximum(D[i] - D[i][D[i] > 0].min(), 0)); p[i] = 0; p /= p.sum()
            H = -np.sum(p[p > 0] * np.log(p[p > 0]))
            if H > np.log(perp): lo = beta
            else: hi = beta
        P[i] = p
    P = (P + P.T) / (2 * n); Y = 1e-4 * r.standard_normal((n, 2)); vel = np.zeros_like(Y)
    for it in range(its):
        ex = 12 if it < 100 else 1                                                  # early exaggeration
        W = 1 / (1 + ((Y[:, None] - Y[None]) ** 2).sum(-1)); np.fill_diagonal(W, 0); Q = W / W.sum()
        G = 4 * (((ex * P - Q) * W)[:, :, None] * (Y[:, None] - Y[None])).sum(1)
        vel = (0.5 if it < 250 else 0.8) * vel - 100 * G; Y += vel
    return Y
c1 = rng.standard_normal((100, 10)) * 0.2; c2 = rng.standard_normal((100, 10)) * 3.0 + 25; c3 = rng.standard_normal((100, 10)) * 0.2 + np.r_[3, np.zeros(9)]
X = np.r_[c1, c2, c3]; g = np.repeat([0, 1, 2], 100); Y = tsne(X)
spread = lambda A, gi: np.sqrt(((A[g == gi] - A[g == gi].mean(0)) ** 2).sum(1).mean())
cd = lambda A, a, b: np.linalg.norm(A[g == a].mean(0) - A[g == b].mean(0))
print("three clusters in 10-D: tight A at 0, wide B (15x larger) far away, tight C close to A")
print(f"  input : spread A {spread(X, 0):.2f}, B {spread(X, 1):.2f}, C {spread(X, 2):.2f};  distance A–C {cd(X, 0, 2):.1f}, A–B {cd(X, 0, 1):.1f}  (ratio {cd(X, 0, 1) / cd(X, 0, 2):.0f})")
print(f"  t-SNE : spread A {spread(Y, 0):.2f}, B {spread(Y, 1):.2f}, C {spread(Y, 2):.2f};  distance A–C {cd(Y, 0, 2):.1f}, A–B {cd(Y, 0, 1):.1f}  (ratio {cd(Y, 0, 1) / cd(Y, 0, 2):.1f})")
nn = lambda A: np.argsort(((A[:, None] - A[None]) ** 2).sum(-1), 1)[:, 1:11]
kx, ky = nn(X), nn(Y); print(f"  10-nearest-neighbour overlap between input and t-SNE map: {np.mean([len(set(a) & set(b)) / 10 for a, b in zip(kx, ky)]):.2f}")

# 5. Looking at representations: PCA of a random network's hidden layer recovers a 2-D latent
z = rng.uniform(-1, 1, (800, 2)); Win = rng.standard_normal((2, 30)); X = np.tanh(z @ Win) @ rng.standard_normal((30, 200))   # 200-D "inputs"
Hh = np.maximum(0, X @ rng.standard_normal((200, 512)) / np.sqrt(200))             # 512 ReLU activations
S, _, var = pca(Hh, 2); fit = np.linalg.lstsq(np.c_[S, np.ones(800)], z, rcond=None)[0]
r2 = 1 - ((np.c_[S, np.ones(800)] @ fit - z) ** 2).sum(0) / ((z - z.mean(0)) ** 2).sum(0)
print(f"512-D activations: top 2 PCs explain {(var[:2].sum() / np.var(Hh - Hh.mean(0), 0, ddof=1).sum()):.0%} of variance; "
      f"a linear map from them recovers the hidden coordinates with R² = {r2[0]:.2f}, {r2[1]:.2f}")

# height in m  : first PC loadings (height, weight, age) = [0.0, 0.007, 1.0], explains 61%
# height in mm : first PC loadings (height, weight, age) = [0.998, 0.061, 0.003], explains 98%
# standardised : first PC loadings = [0.707, 0.707, 0.025], variances [1.632, 1.0, 0.367]
# whitened scores: covariance = identity? True
# eigenvalues: [1123.7, 769.4, 473.1, 254.4, 91.9, 1.4, 1.4, 1.4] ...  cumulative explained: ['0.41', '0.69', '0.86', '0.95', '0.98', '0.98', '0.98']
# components for 90% of variance: 4; eigenvalues above the noise level 1·(1+√(50/1000))² = 1.50: 5
# circles: best threshold on linear PC1 0.69, on PC2 0.66; on kernel PC1 1.00
# three clusters in 10-D: tight A at 0, wide B (15x larger) far away, tight C close to A
#   input : spread A 0.61, B 9.68, C 0.63;  distance A–C 3.0, A–B 79.0  (ratio 27)
#   t-SNE : spread A 2.65, B 2.70, C 2.71;  distance A–C 20.9, A–B 23.7  (ratio 1.1)
#   10-nearest-neighbour overlap between input and t-SNE map: 0.47
# 512-D activations: top 2 PCs explain 79% of variance; a linear map from them recovers the hidden coordinates with R² = 0.98, 0.99

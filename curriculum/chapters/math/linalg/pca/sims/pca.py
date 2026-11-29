"""Principal component analysis: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/linalg/pca/sims/pca.py
"""

import numpy as np

np.set_printoptions(precision=4, suppress=True)

# (a) The four-point example.
X = np.array([[3.0, 3.0], [-3.0, -3.0], [1.0, -1.0], [-1.0, 1.0]])
n = len(X)
print("mean", X.mean(0))
S = X.T @ X / n
lam, V = np.linalg.eigh(S)
print("covariance (1/n) S =", S.tolist(), " eigenvalues", lam[::-1])
w = np.array([1.0, 1.0]) / np.sqrt(2)
scores = X @ w
print("PC1 scores", scores, " variance", scores.var(), " (=λ1 = 9)")
recon = np.outer(scores, w)
print("rank-1 reconstruction\n", recon, "\n mean squared residual", ((X - recon) ** 2).sum(1).mean(), " (=λ2 = 1)")
for deg in (0, 30, 45, 60, 90):
    t = np.radians(deg); u = np.array([np.cos(t), np.sin(t)])
    var = u @ S @ u; res = ((X - np.outer(X @ u, u)) ** 2).sum(1).mean()
    print(f"  direction {deg:2d}°: variance {var:.4f} + residual {res:.4f} = {var + res:.4f}")

# (b) Through the SVD.
U, s, Vt = np.linalg.svd(X, full_matrices=False)
print("\nSVD of centred X: singular values", s, " σ²/n =", s**2 / n, " V^T =\n", Vt)
print("scores U Σ =\n", U * s)

# (c) Faded example.
Y = np.array([[4.0, 2.0], [-4.0, -2.0], [1.0, -2.0], [-1.0, 2.0]])
Sy = Y.T @ Y / len(Y)
ly, Vy = np.linalg.eigh(Sy)
print("\nfaded: S =", Sy.tolist(), " eigenvalues", ly[::-1], " PC1 ∝", Vy[:, -1] / Vy[0, -1] * 2, " kept", ly[-1] / ly.sum())

# (d) Variance kept by k components on correlated 10-D data, and the scree.
rng = np.random.default_rng(0)
Z = rng.standard_normal((2000, 3)) @ rng.standard_normal((3, 10)) + 0.3 * rng.standard_normal((2000, 10))
Zc = Z - Z.mean(0)
ev = np.linalg.eigvalsh(np.cov(Zc.T, bias=True))[::-1]
print("\n10-D data built from 3 factors + noise: eigenvalues", ev)
print("cumulative variance kept:", np.cumsum(ev) / ev.sum())
for k in (1, 2, 3, 4):
    Vk = np.linalg.svd(Zc, full_matrices=False)[2][:k].T
    err = ((Zc - Zc @ Vk @ Vk.T) ** 2).sum(1).mean()
    print(f"  k={k}: mean squared reconstruction error {err:.4f} = sum of the rest {ev[k:].sum():.4f}")

# (e) The scores are uncorrelated.
T = Zc @ np.linalg.svd(Zc, full_matrices=False)[2][:4].T
print("\ncovariance of the first 4 scores (diagonal = eigenvalues):\n", np.cov(T.T, bias=True))

# (f) Scaling matters: the same data in different units.
H = np.column_stack([rng.normal(170, 10, 500), rng.normal(70, 12, 500)])   # height cm, weight kg
H[:, 1] += 0.6 * (H[:, 0] - 170)
Hc = H - H.mean(0)
pc_cm = np.linalg.eigh(np.cov(Hc.T))[1][:, -1]
Hm = Hc * [0.01, 1.0]                                                       # height in metres
pc_m = np.linalg.eigh(np.cov(Hm.T))[1][:, -1]
Hs = Hc / Hc.std(0)
pc_s = np.linalg.eigh(np.cov(Hs.T))[1][:, -1]
print("\nPC1 with height in cm:", pc_cm, " in metres:", pc_m, " standardised:", pc_s)

# (g) Probabilistic PCA: the maximum-likelihood noise variance is the mean of the discarded eigenvalues.
k = 3
sigma2 = ev[k:].mean()
print(f"\nPPCA with k={k}: σ² = mean of discarded eigenvalues = {sigma2:.4f} (true noise variance 0.09)")
Wml = np.linalg.svd(Zc, full_matrices=False)[2][:k].T * np.sqrt(ev[:k] - sigma2)
C = Wml @ Wml.T + sigma2 * np.eye(10)
print("  model covariance matches data on the top-3 subspace:", np.allclose(np.linalg.eigvalsh(C)[::-1][:k], ev[:k]))

# (h) Power iteration finds PC1 without forming S.
v = rng.standard_normal(10)
for _ in range(50):
    v = Zc.T @ (Zc @ v); v /= np.linalg.norm(v)
print("\npower iteration on X^T X: |cos| with PC1 =", abs(v @ np.linalg.svd(Zc, full_matrices=False)[2][0]))

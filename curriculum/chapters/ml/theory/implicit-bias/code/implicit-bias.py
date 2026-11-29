"""Implicit bias of gradient descent, from scratch with NumPy.

1. Least squares with more parameters than data: GD from w0 converges to the interpolant closest to w0.
2. Logistic loss on separable data: the weights grow without bound, but their direction converges
   (slowly, like 1/log t) to the hard-margin SVM direction.
3. Diagonal linear networks w = u*u - v*v: small initialisation finds a sparse (min-L1) solution,
   large initialisation a dense (min-L2) one. Same model, same data, same loss.
4. Matrix factorisation X = U U^T: small initialisation recovers a low-rank matrix from few entries.
5. Step size as a bias: GD cannot settle in a minimum whose curvature exceeds 2/eta.
Run: python3 implicit-bias.py
"""
import numpy as np
rng = np.random.default_rng(0)

# 1. Minimum-norm interpolation ---------------------------------------------------------------
n, d = 20, 100
X = rng.normal(size=(n, d)); y = rng.normal(size=n)
def gd_ls(w, steps=20000):
    eta = 1.0 / np.linalg.norm(X, 2) ** 2
    for _ in range(steps): w = w - eta * X.T @ (X @ w - y)
    return w
w_gd = gd_ls(np.zeros(d)); w_pinv = np.linalg.pinv(X) @ y
w0 = rng.normal(size=d); w_gd0 = gd_ls(w0.copy())
P = np.linalg.pinv(X) @ X                              # projector onto the row space
w_pred = w_pinv + (np.eye(d) - P) @ w0                 # closest interpolant to w0
print("1. least squares, n = 20, d = 100")
print(f"   from 0:  train residual {np.linalg.norm(X @ w_gd - y):.1e}, |w_gd - pinv y| = {np.linalg.norm(w_gd - w_pinv):.1e}, |w| = {np.linalg.norm(w_gd):.3f}")
print(f"   from w0: |w_gd - (pinv y + (I-P) w0)| = {np.linalg.norm(w_gd0 - w_pred):.1e}, |w| = {np.linalg.norm(w_gd0):.3f}")

# 2. Logistic regression on separable data ----------------------------------------------------
m = 40
Z = rng.normal(size=(m, 2)); lab = np.sign(Z @ np.array([1.0, 0.4]) + 0.0); Z += 0.3 * lab[:, None] * np.array([1.0, 0.4]) / np.linalg.norm([1, 0.4])
angles = np.linspace(0, 2 * np.pi, 200001)
U = np.stack([np.cos(angles), np.sin(angles)], 1)
margins = (lab[:, None] * (Z @ U.T)).min(0)
w_svm = U[margins.argmax()]; gamma = margins.max()
print(f"2. logistic loss, {m} separable points in 2D (no bias); max margin {gamma:.4f}")
w = np.zeros(2); eta = 1.0; t = 0
for T in [10, 100, 1000, 10000, 100000]:
    while t < T:
        mz = lab * (Z @ w); g = -(Z * (lab * 0.5 * (1 - np.tanh(mz / 2)))[:, None]).mean(0)
        w -= eta * g; t += 1
    ang = np.degrees(np.arccos(np.clip(w @ w_svm / np.linalg.norm(w), -1, 1)))
    print(f"   t = {T:6d}: |w| = {np.linalg.norm(w):6.2f}, angle to SVM {ang:6.3f} deg, normalised margin {(lab * (Z @ w)).min() / np.linalg.norm(w):.4f}")

# 3. Diagonal linear networks ------------------------------------------------------------------
n, d, k = 30, 100, 3
A = rng.normal(size=(n, d)) / np.sqrt(n); ws = np.zeros(d); ws[:k] = [1.0, -1.0, 1.0]; b = A @ ws
def diag_net(alpha, steps=200000, eta=0.02):
    u = alpha * np.ones(d); v = alpha * np.ones(d)
    for _ in range(steps):
        r = A @ (u * u - v * v) - b; g = A.T @ r
        u, v = u - eta * 2 * u * g, v + eta * 2 * v * g
    return u * u - v * v
w_l2 = np.linalg.pinv(A) @ b
print("3. sparse regression, n = 30, d = 100, 3 nonzeros; w = u*u - v*v")
print(f"   min-L2 interpolant: |w|_1 = {np.abs(w_l2).sum():.3f}, error to truth {np.linalg.norm(w_l2 - ws):.3f}")
for alpha in [1.0, 0.1, 0.01, 0.001]:
    wd = diag_net(alpha)
    print(f"   init alpha = {alpha:5}: residual {np.linalg.norm(A @ wd - b):.1e}, |w|_1 = {np.abs(wd).sum():.3f}, error to truth {np.linalg.norm(wd - ws):.3f}")

# 4. Matrix completion by factorisation --------------------------------------------------------
N, r = 20, 2
G = rng.normal(size=(N, r)); M = G @ G.T / np.sqrt(N)
mask = rng.random((N, N)) < 0.35; mask = mask | mask.T
print(f"4. matrix completion, {N}x{N} PSD rank {r}, {mask.mean():.0%} of entries seen; X = U U^T with U {N}x{N}")
for scale in [1e-3, 0.5]:
    Uf = scale * rng.normal(size=(N, N)); eta = 0.01
    for _ in range(30000):
        R = mask * (Uf @ Uf.T - M); Uf -= eta * 2 * R @ Uf
    Xh = Uf @ Uf.T; s = np.linalg.svd(Xh, compute_uv=False)
    print(f"   init scale {scale:6}: seen-entry error {np.linalg.norm(mask * (Xh - M)):.1e}, unseen error {np.linalg.norm(~mask * (Xh - M)) / np.linalg.norm(~mask * M):.3f} (relative), top singular values {np.round(s[:4], 3)}")

# 5. Step size selects flat minima ----------------------------------------------------------------
# f(x) has a sharp minimum at x = -1 (curvature 50) and a flat one at x = 2 (curvature 2).
def fp(x): return 50 * (x + 1) if x < 0.5 else 2 * (x - 2) if x > 0.5 else 0.0
print("5. 1D loss with a sharp minimum (curvature 50 at x = -1) and a flat one (curvature 2 at x = 2)")
for eta in [0.01, 0.03, 0.045, 0.05]:
    x = -0.9
    for _ in range(2000):
        x -= eta * fp(x)
        if abs(x) > 1e6: break
    print(f"   eta = {eta:5}: 2/eta = {2 / eta:6.1f}, started at -0.9, ended at {x:8.3f}")

"""The singular value decomposition: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/linalg/svd/sims/svd.py
"""

import numpy as np

np.set_printoptions(precision=4, suppress=True)

# (a) The running example A = [[3, 0], [4, 5]].
A = np.array([[3.0, 0.0], [4.0, 5.0]])
U, s, Vt = np.linalg.svd(A)
print("A =", A.tolist())
print("A^T A =", (A.T @ A).tolist(), " eigenvalues", np.linalg.eigvalsh(A.T @ A))
print("singular values", s, " = sqrt(45), sqrt(5):", np.sqrt(45), np.sqrt(5))
v1, v2 = np.array([1.0, 1.0]) / np.sqrt(2), np.array([-1.0, 1.0]) / np.sqrt(2)
u1, u2 = A @ v1 / np.sqrt(45), A @ v2 / np.sqrt(5)
print("u1 = A v1 / σ1 =", u1, " = (1, 3)/sqrt10:", np.array([1, 3]) / np.sqrt(10))
print("u2 = A v2 / σ2 =", u2, " = (-3, 1)/sqrt10:", np.array([-3, 1]) / np.sqrt(10))
recon = np.sqrt(45) * np.outer(u1, v1) + np.sqrt(5) * np.outer(u2, v2)
print("σ1 u1 v1^T + σ2 u2 v2^T =", recon.tolist())
print("|det A| =", abs(np.linalg.det(A)), " = σ1 σ2 =", s.prod())
print("||A||_2 =", np.linalg.norm(A, 2), " ||A||_F =", np.linalg.norm(A), " sqrt(σ1²+σ2²) =", np.sqrt((s**2).sum()))
A1 = np.sqrt(45) * np.outer(u1, v1)
print("best rank-1 A_1 =", A1.tolist(), " error ||A - A_1||_2 =", np.linalg.norm(A - A1, 2), "= σ2")

# (b) A rectangular matrix and its four subspaces.
B = np.array([[2.0, 2.0], [1.0, 1.0], [2.0, 2.0]])
U, s, Vt = np.linalg.svd(B)
print("\nB =", B.tolist(), " singular values", s, " rank", np.linalg.matrix_rank(B))
print("σ1 = 3 sqrt2 =", 3 * np.sqrt(2), " v1 =", Vt[0], " u1 =", U[:, 0])
print("null space of B (last row of V^T):", Vt[1], " left null space (last columns of U):\n", U[:, 1:])

# (c) The pseudo-inverse gives the minimum-norm least-squares solution.
b = np.array([1.0, 2.0, 3.0])
Bp = np.linalg.pinv(B)
x = Bp @ b
print("\nB+ =", Bp.tolist(), "\nx = B+ b =", x, " residual", b - B @ x, " B^T r =", B.T @ (b - B @ x))
print("another least-squares solution x + (1, -1):", x + [1, -1], " same fit:", B @ (x + [1, -1]), " larger norm:", np.linalg.norm(x + [1, -1]), ">", np.linalg.norm(x))

# (d) Eckart-Young on a random matrix: truncation beats random rank-k guesses.
rng = np.random.default_rng(0)
M = rng.standard_normal((40, 30)) @ np.diag(0.8 ** np.arange(30)) @ rng.standard_normal((30, 30))
U, s, Vt = np.linalg.svd(M, full_matrices=False)
k = 5
Mk = U[:, :k] @ np.diag(s[:k]) @ Vt[:k]
print(f"\nEckart-Young, k={k}: ||M - M_k||_F = {np.linalg.norm(M - Mk):.6f}, sqrt(tail σ²) = {np.sqrt((s[k:]**2).sum()):.6f}")
print(f"  ||M - M_k||_2 = {np.linalg.norm(M - Mk, 2):.6f}, σ_(k+1) = {s[k]:.6f}")
best_random = min(np.linalg.norm(M - (P := rng.standard_normal((40, k))) @ np.linalg.lstsq(P, M, rcond=None)[0]) for _ in range(200))
print(f"  best of 200 random rank-{k} projections: {best_random:.4f} (never below the SVD)")

# (e) A picture compressed (the same synthetic picture as the figure: a wall, a roof, a sun).
N = 48
img = np.full((N, N), 0.15)
yy, xx = np.mgrid[0:N, 0:N] / (N - 1)
img[(yy > 0.55) & (xx > 0.1) & (xx < 0.55)] = 0.85
img[(yy > 0.3) & (yy <= 0.55) & (np.abs(xx - 0.325) < (yy - 0.3) * 0.95)] = 0.6
img[(xx - 0.78) ** 2 + (yy - 0.22) ** 2 < 0.018] = 1.0
img[yy > 0.88] = (0.45 + 0.1 * np.sin(20 * xx))[yy > 0.88]
s = np.linalg.svd(img, compute_uv=False)
print("\npicture: rank", np.linalg.matrix_rank(img), " top singular values", s[:6])
for k in (1, 4, 10, 20):
    print(f"  rank {k:2d}: storage {k * (2 * N + 1):4d} of {N * N}, energy kept {100 * (s[:k]**2).sum() / (s**2).sum():.2f}%, ||A - A_k||_F = {np.sqrt((s[k:]**2).sum()):.4f}")
bump = np.exp(-((xx - 0.5) ** 2 + (yy - 0.45) ** 2) / 0.05)
print("Gaussian bump: numerical rank", np.linalg.matrix_rank(bump), "(it is exp(-x²)·exp(-y²), an outer product)")

# (f) Polar decomposition A = (U V^T)(V Σ V^T).
U, s, Vt = np.linalg.svd(A)
Qp, Pp = U @ Vt, Vt.T @ np.diag(s) @ Vt
print("\npolar: A = Q P with Q orthogonal:", np.allclose(Qp.T @ Qp, np.eye(2)), " P symmetric PSD:", np.allclose(Pp, Pp.T), np.linalg.eigvalsh(Pp), " QP = A:", np.allclose(Qp @ Pp, A))

# (g) Faded example: C = [[2, 2], [-1, 1]].
C = np.array([[2.0, 2.0], [-1.0, 1.0]])
print("\nfaded C =", C.tolist(), " C^T C =", (C.T @ C).tolist(), " singular values", np.linalg.svd(C, compute_uv=False))

# (h) Randomised SVD (Halko, Martinsson, Tropp) on a 2000 x 500 matrix of rank about 20.
G = rng.standard_normal((2000, 20)) @ rng.standard_normal((20, 500)) + 0.01 * rng.standard_normal((2000, 500))
Om = rng.standard_normal((500, 30))
Q, _ = np.linalg.qr(G @ Om)
s_r = np.linalg.svd(Q.T @ G, compute_uv=False)[:20]
s_t = np.linalg.svd(G, compute_uv=False)[:20]
print("\nrandomised SVD: max relative error in top 20 singular values", np.max(abs(s_r - s_t) / s_t))

# (i) The hook's ratings table.
R = np.array([[5, 5, 1, 1], [4, 5, 2, 1], [1, 2, 5, 4], [2, 1, 4, 5], [5, 4, 1, 2]], dtype=float)
U, s, Vt = np.linalg.svd(R)
R2 = U[:, :2] @ np.diag(s[:2]) @ Vt[:2]
print("\nratings: singular values", s, " ||R||_F² =", (R**2).sum(), " top two keep", f"{100 * (s[:2]**2).sum() / (s**2).sum():.1f}%")
print("  largest error of the rank-2 table:", np.abs(R - R2).max(), " null vector", Vt[3] / Vt[3, 0])
print("  second singular vectors (signs = the genre axis): people", np.sign(U[:, 1]), " films", np.sign(Vt[1]))

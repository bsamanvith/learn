"""The spectral theorem: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/linalg/spectral-theorem/sims/spectral.py
"""

import numpy as np

np.set_printoptions(precision=4, suppress=True)

# (a) The 2 x 2 example.
S = np.array([[2.0, 1.0], [1.0, 2.0]])
lam, Q = np.linalg.eigh(S)            # ascending eigenvalues, orthonormal columns
print("S =", S.tolist(), " eigenvalues", lam, "\nQ =\n", Q)
print("Q^T Q = I:", np.allclose(Q.T @ Q, np.eye(2)), " Q Λ Q^T = S:", np.allclose(Q @ np.diag(lam) @ Q.T, S))
print("rank-one pieces: 3 q1 q1^T + 1 q2 q2^T =", (3 * np.outer([1, 1], [1, 1]) / 2 + np.outer([1, -1], [1, -1]) / 2).tolist())
sqrtS = Q @ np.diag(np.sqrt(lam)) @ Q.T
print("square root of S:\n", sqrtS, "\n squared:", (sqrtS @ sqrtS).tolist())
print("exact: ((sqrt3+1)/2, (sqrt3-1)/2) =", (np.sqrt(3) + 1) / 2, (np.sqrt(3) - 1) / 2)

# (b) The quadratic form 5x^2 + 8xy + 5y^2.
T = np.array([[5.0, 4.0], [4.0, 5.0]])
lam_T, Q_T = np.linalg.eigh(T)
print("\nT =", T.tolist(), " eigenvalues", lam_T, " semi-axes of x^T T x = 1:", 1 / np.sqrt(lam_T))
x = np.array([1.0, -1.0]) / np.sqrt(2) / 1.0
print("point on the long axis, (1,-1)/sqrt2:", x, " q =", x @ T @ x)
x = np.array([1.0, 1.0]) / np.sqrt(2) / 3.0
print("point on the short axis, (1,1)/(3 sqrt2):", x, " q =", x @ T @ x)

# (c) The second-difference matrix and its eigenvalues 2 - 2cos(k pi / (n+1)).
K = np.array([[2.0, -1, 0], [-1, 2, -1], [0, -1, 2]])
lam_K, Q_K = np.linalg.eigh(K)
print("\nK eigenvalues", lam_K, " formula 2 - 2cos(k pi/4):", [2 - 2 * np.cos(k * np.pi / 4) for k in (1, 2, 3)])
print("eigenvectors (columns, sin pattern):\n", Q_K)
print("pivots of K (LU without pivoting):", [2, 3 / 2, 4 / 3], " product", 2 * 1.5 * 4 / 3, "= det", np.linalg.det(K))
print("leading minors:", [np.linalg.det(K[:i, :i]) for i in (1, 2, 3)])
L = np.linalg.cholesky(K)
print("Cholesky factor L (K = L L^T):\n", L)

# (d) Rayleigh quotient bounds and min-max.
rng = np.random.default_rng(0)
xs = rng.standard_normal((100000, 3))
R = np.einsum("ij,jk,ik->i", xs, K, xs) / np.einsum("ij,ij->i", xs, xs)
print("\nRayleigh quotient of K over 100000 random x: min", R.min(), " max", R.max(), " (eigen range", lam_K[0], lam_K[-1], ")")
x = np.array([1.0, 1.0, 1.0])
print("R(1,1,1) =", x @ K @ x / (x @ x), " (an upper bound for λ_min = 2 - sqrt2 =", 2 - np.sqrt(2), ")")
x = np.array([1.0, np.sqrt(2), 1.0])
print("R(1, sqrt2, 1) =", x @ K @ x / (x @ x), " = λ_min exactly")

# (e) Weyl's inequality: eigenvalues move by at most ||E||_2.
B = rng.standard_normal((6, 6)); A = (B + B.T) / 2
E = rng.standard_normal((6, 6)); E = 1e-3 * (E + E.T) / 2
shift = np.abs(np.linalg.eigvalsh(A + E) - np.linalg.eigvalsh(A)).max()
print("\nWeyl: max eigenvalue shift", shift, " <= ||E||_2 =", np.linalg.norm(E, 2))

# (f) Indefinite: the saddle x^2 + 4xy + y^2.
U = np.array([[1.0, 2.0], [2.0, 1.0]])
print("\nsaddle [[1,2],[2,1]] eigenvalues", np.linalg.eigvalsh(U), " q(1,-1) =", np.array([1, -1]) @ U @ np.array([1, -1]))

# (g) A non-symmetric matrix with the same eigenvalues has non-orthogonal eigenvectors.
N = np.array([[3.0, 1.0], [0.0, 1.0]])
w, V = np.linalg.eig(N)
print("\nnon-symmetric [[3,1],[0,1]]: eigenvalues", w, " cos(angle between eigenvectors) =", abs(V[:, 0] @ V[:, 1]))

# (h) The Hessian test: f(x, y) = x^2 + 3xy + y^2 at the origin.
H = np.array([[2.0, 3.0], [3.0, 2.0]])
print("\nHessian of x^2 + 3xy + y^2:", H.tolist(), " eigenvalues", np.linalg.eigvalsh(H), "-> saddle")

# (i) Faded example: [[6, 2], [2, 3]].
F = np.array([[6.0, 2.0], [2.0, 3.0]])
lf, qf = np.linalg.eigh(F)
print("\nfaded example [[6,2],[2,3]]: eigenvalues", lf, " eigenvectors\n", qf * np.sqrt(5))

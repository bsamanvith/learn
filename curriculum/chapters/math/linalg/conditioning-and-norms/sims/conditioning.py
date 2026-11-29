"""Norms and conditioning: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/linalg/conditioning-and-norms/sims/conditioning.py
"""

import numpy as np

np.set_printoptions(precision=6, suppress=True)

# (a) Vector norms.
x = np.array([3.0, -4.0, 1.0])
print("x =", x, " ||x||_1 =", np.linalg.norm(x, 1), " ||x||_2 =", np.linalg.norm(x), " ||x||_inf =", np.linalg.norm(x, np.inf))
n = len(x)
print("  chain: inf <= 2 <= 1 <= sqrt(n)*2:", np.linalg.norm(x, np.inf) <= np.linalg.norm(x) <= np.linalg.norm(x, 1) <= np.sqrt(n) * np.linalg.norm(x))

# (b) Matrix norms of [[1, 2], [3, 4]].
A = np.array([[1.0, 2.0], [3.0, 4.0]])
s = np.linalg.svd(A, compute_uv=False)
print("\nA =", A.tolist())
print("  ||A||_1 (max column sum) =", np.linalg.norm(A, 1), " ||A||_inf (max row sum) =", np.linalg.norm(A, np.inf))
print("  ||A||_2 = σ1 =", s[0], " ||A||_F =", np.linalg.norm(A), "= sqrt(30) =", np.sqrt(30), " σ2 =", s[1])
print("  κ_2(A) =", s[0] / s[1], " numpy cond:", np.linalg.cond(A))
print("  κ_1(A) =", np.linalg.norm(A, 1) * np.linalg.norm(np.linalg.inv(A), 1), " A^-1 =", np.linalg.inv(A).tolist())

# (c) A nearly singular system.
B = np.array([[1.0, 1.0], [1.0, 1.0001]])
b1, b2 = np.array([2.0, 2.0001]), np.array([2.0, 2.0002])
x1, x2 = np.linalg.solve(B, b1), np.linalg.solve(B, b2)
print("\nB =", B.tolist(), " κ_2(B) =", np.linalg.cond(B))
print("  b =", b1, "-> x =", x1, ";  b' =", b2, "-> x' =", x2)
rel_b = np.linalg.norm(b2 - b1) / np.linalg.norm(b1); rel_x = np.linalg.norm(x2 - x1) / np.linalg.norm(x1)
print(f"  relative change in b {rel_b:.3e}, in x {rel_x:.3e}, ratio {rel_x / rel_b:.0f}  (bound κ = {np.linalg.cond(B):.0f})")
U, sB, Vt = np.linalg.svd(B)
print("  σ_min =", sB[1], " = distance to the nearest singular matrix; that matrix:", (B - sB[1] * np.outer(U[:, 1], Vt[1])).tolist())

# (d) Hilbert matrices: digits lost ~ log10 κ.
print("\nHilbert matrices, solve H x = H·1 in double precision:")
for m in (4, 6, 8, 10, 12):
    H = 1.0 / (np.arange(m)[:, None] + np.arange(m)[None, :] + 1)
    k = np.linalg.cond(H)
    xh = np.linalg.solve(H, H @ np.ones(m))
    err = np.linalg.norm(xh - 1, np.inf)
    print(f"  n={m:2d}: κ = {k:.2e}, error {err:.1e}, digits lost ≈ log10 κ = {np.log10(k):.1f}, digits correct {-np.log10(err + 1e-300):.1f}")

# (e) Gradient descent on a quadratic with condition number κ.
for kappa in (10.0, 100.0):
    lam = np.array([1.0, kappa])
    eta = 2 / (lam[0] + lam[1])
    w = np.array([1.0, 1.0]); f0 = 0.5 * (lam * w**2).sum()
    steps = 0
    while 0.5 * (lam * w**2).sum() > 1e-6 * f0:
        w = w - eta * lam * w; steps += 1
    rate = (kappa - 1) / (kappa + 1)
    print(f"\nGD, κ = {kappa:.0f}: best step 2/(1+κ) = {eta:.4f}, rate (κ-1)/(κ+1) = {rate:.4f}; steps to cut f by 1e6: {steps}"
          f" (predicted {np.ceil(np.log(1e-6) / (2 * np.log(rate))):.0f}); κ·ln(10^6)/4 ≈ {kappa * np.log(1e6) / 4:.0f}")
    for e in (1.9 / kappa, 2.1 / kappa):
        print(f"  step {e:.4f}: |1 - step·λ_max| = {abs(1 - e * kappa):.3f}", "diverges" if abs(1 - e * kappa) > 1 else "converges")

# (f) Preconditioning: rescaling the coordinates makes κ = 1; Jacobi scaling of a badly scaled matrix.
M = np.array([[1e4, 30.0], [30.0, 1.0]])
D = np.diag(1 / np.sqrt(np.diag(M)))
print("\nbadly scaled SPD M =", M.tolist(), " κ =", np.linalg.cond(M), "; Jacobi-scaled D M D:", (D @ M @ D).tolist(), " κ =", np.linalg.cond(D @ M @ D))

# (g) Normal equations square κ.
t = np.linspace(0, 1, 50)
X = np.vander(t, 8, increasing=True)
print("\npolynomial design, degree 7: κ(X) = %.2e, κ(X^T X) = %.2e = κ(X)^2 = %.2e" % (np.linalg.cond(X), np.linalg.cond(X.T @ X), np.linalg.cond(X) ** 2))

# (h) Faded example: C = [[2, 0], [0, 0.01]] and a perturbation of A itself.
C = np.array([[2.0, 0.0], [0.0, 0.01]])
print("\nfaded: κ(C) =", np.linalg.cond(C), " ||C||_2 =", np.linalg.norm(C, 2), " ||C^-1||_2 =", np.linalg.norm(np.linalg.inv(C), 2))
bc = np.array([2.0, 0.01]); xc = np.linalg.solve(C, bc)
db = np.array([0.0, 0.001]); dx = np.linalg.solve(C, db)
print("  x =", xc, " δb =", db, " δx =", dx, " rel b", np.linalg.norm(db) / np.linalg.norm(bc), " rel x", np.linalg.norm(dx) / np.linalg.norm(xc))
print("  worst case b along u_1 = (1,0), δb along u_2: b = (2, 0), x =", np.linalg.solve(C, [2.0, 0.0]), " δx =", np.linalg.solve(C, [0.0, 0.002]),
      " amplification", (np.linalg.norm(np.linalg.solve(C, [0.0, 0.002])) / 1) / (0.002 / 2))

import numpy as np
rng = np.random.default_rng(0)

# 1. LU with and without pivoting
def lu(A, pivot=True):
    A = A.astype(float).copy(); n = len(A); perm = np.arange(n); flops = 0
    for k in range(n - 1):
        if pivot:
            p = k + np.argmax(abs(A[k:, k])); A[[k, p]] = A[[p, k]]; perm[[k, p]] = perm[[p, k]]
        A[k+1:, k] /= A[k, k]                                         # multipliers l_ik
        A[k+1:, k+1:] -= np.outer(A[k+1:, k], A[k, k+1:]); flops += 2 * (n - k - 1)**2
    return np.tril(A, -1) + np.eye(n), np.triu(A), perm, flops
def lu_solve(L, U, perm, b):
    y = b[perm].astype(float)
    for i in range(len(y)): y[i] -= L[i, :i] @ y[:i]                  # forward substitution
    x = y.copy()
    for i in reversed(range(len(x))): x[i] = (x[i] - U[i, i+1:] @ x[i+1:]) / U[i, i]
    return x
A = np.array([[1e-20, 1.0], [1.0, 1.0]]); b = np.array([1.0, 2.0])   # exact x ≈ (1, 1)
for piv in [False, True]:
    L, U, p, _ = lu(A, piv)
    print(f"2x2 with a tiny pivot, {'with' if piv else 'without'} pivoting: x = {lu_solve(L, U, p, b)}")
for n in [100, 200, 400]:
    _, _, _, f = lu(rng.standard_normal((n, n)))
    print(f"LU flops at n = {n}: {f:.3e}, (2/3)n³ = {2 * n**3 / 3:.3e}")
n = 200; A = rng.standard_normal((n, n)); xt = rng.standard_normal(n); b = A @ xt
L, U, p, _ = lu(A); x = lu_solve(L, U, p, b)
print(f"random 200x200: growth factor max|U|/max|A| = {abs(U).max() / abs(A).max():.1f}, "
      f"backward error {np.linalg.norm(b - A @ x) / (np.linalg.norm(A, 2) * np.linalg.norm(x)):.0e}")
W = np.tril(-np.ones((60, 60)), -1) + np.eye(60); W[:, -1] = 1            # Wilkinson's worst case for partial pivoting
_, U, _, _ = lu(W); print(f"Wilkinson's 60x60 matrix: growth factor {abs(U).max():.3e} = 2^59 = {2.0**59:.3e}")

# 2. Cholesky: A = L Lᵀ for SPD A, n³/3 flops
def cholesky(A):
    n = len(A); L = np.zeros_like(A)
    for j in range(n):
        L[j, j] = np.sqrt(A[j, j] - L[j, :j] @ L[j, :j])
        L[j+1:, j] = (A[j+1:, j] - L[j+1:, :j] @ L[j, :j]) / L[j, j]
    return L
M = rng.standard_normal((300, 300)); S = M @ M.T + 300 * np.eye(300)
L = cholesky(S)
print(f"Cholesky: ||LLᵀ - A|| / ||A|| = {'< 1e-14' if np.linalg.norm(L @ L.T - S) / np.linalg.norm(S) < 1e-14 else 'large'}, matches numpy: {np.allclose(L, np.linalg.cholesky(S))}")
Sig = np.array([[2.0, 1.2], [1.2, 1.0]]); Lc = cholesky(Sig); z = rng.standard_normal((2, 200000))
print(f"sampling N(0, Σ) as L z: sample covariance {np.round(np.cov(Lc @ z), 3).tolist()} vs Σ = {Sig.tolist()}")
with np.errstate(invalid="ignore"):
    print("Cholesky of an indefinite matrix gives", cholesky(np.array([[1.0, 2.0], [2.0, 1.0]]))[1, 1], "(a cheap test for positive definiteness)")

# 3. Least squares: normal equations square the condition number, QR does not
def householder_qr(A):
    A = A.astype(float).copy(); m, n = A.shape; Q = np.eye(m)
    for k in range(n):
        x = A[k:, k]; v = x.copy(); v[0] += np.copysign(np.linalg.norm(x), x[0]); v /= np.linalg.norm(v)
        A[k:, k:] -= 2 * np.outer(v, v @ A[k:, k:]); Q[:, k:] -= 2 * np.outer(Q[:, k:] @ v, v)
    return Q[:, :n], np.triu(A[:n])
t = np.linspace(0, 1, 100)
print(" degree  cond(A)    error normal eqns   error QR")
for deg in [5, 10, 14]:
    A = np.vander(t, deg + 1, increasing=True); ct = np.ones(deg + 1); y = A @ ct
    cn = np.linalg.solve(A.T @ A, A.T @ y)
    Q, R = householder_qr(A); cq = np.linalg.solve(R, Q.T @ y)
    print(f"{deg:5d}   {np.linalg.cond(A):.1e}   {np.linalg.norm(cn - ct) / np.linalg.norm(ct):.0e}              {np.linalg.norm(cq - ct) / np.linalg.norm(ct):.0e}")

# 4. Conjugate gradient iterations grow like sqrt(condition number)
def cg(A, b, tol=1e-8):
    x = np.zeros_like(b); r = b.copy(); p = r.copy(); rr = r @ r
    for k in range(1, 10 * len(b)):
        Ap = A @ p; a = rr / (p @ Ap); x += a * p; r -= a * Ap; rn = r @ r
        if np.sqrt(rn) < tol * np.linalg.norm(b): return x, k
        p = r + rn / rr * p; rr = rn
print(" kappa     CG iterations to 1e-8   sqrt(kappa)")
Qm, _ = np.linalg.qr(rng.standard_normal((500, 500))); b = rng.standard_normal(500)
for kap in [10, 100, 1000, 10000]:
    A = Qm @ np.diag(np.geomspace(1, kap, 500)) @ Qm.T
    _, k = cg(A, b); print(f"{kap:6d}    {k:4d}                   {np.sqrt(kap):6.1f}")

# 5. Structure: tridiagonal in O(n), low-rank plus diagonal by Woodbury
def thomas(a, d, c, r):                                  # sub-, main, super-diagonal
    n = len(d); d = d.copy(); r = r.copy()
    for i in range(1, n):
        w = a[i - 1] / d[i - 1]; d[i] -= w * c[i - 1]; r[i] -= w * r[i - 1]
    x = np.zeros(n); x[-1] = r[-1] / d[-1]
    for i in reversed(range(n - 1)): x[i] = (r[i] - c[i] * x[i + 1]) / d[i]
    return x
n = 1000; T = 2 * np.eye(n) - np.eye(n, k=1) - np.eye(n, k=-1); r = rng.standard_normal(n)
xt = thomas(-np.ones(n - 1), 2 * np.ones(n), -np.ones(n - 1), r)
print(f"tridiagonal n = 1000: Thomas algorithm uses {8 * n} flops instead of {2 * n**3 // 3:.2e}; agrees with dense solve: {np.allclose(xt, np.linalg.solve(T, r))}")
n, k = 2000, 10; Dg = rng.uniform(1, 2, n); Uw = rng.standard_normal((n, k)); r = rng.standard_normal(n)
Dinv_r = r / Dg; Dinv_U = Uw / Dg[:, None]
xw = Dinv_r - Dinv_U @ np.linalg.solve(np.eye(k) + Uw.T @ Dinv_U, Uw.T @ Dinv_r)   # (D + U Uᵀ)⁻¹ r
print(f"diagonal + rank 10, n = 2000: Woodbury solves a 10x10 system; agrees with dense solve: {np.allclose(xw, np.linalg.solve(np.diag(Dg) + Uw @ Uw.T, r))}")

# 2x2 with a tiny pivot, without pivoting: x = [0. 1.]
# 2x2 with a tiny pivot, with pivoting: x = [1. 1.]
# LU flops at n = 100: 6.567e+05, (2/3)n³ = 6.667e+05
# LU flops at n = 200: 5.293e+06, (2/3)n³ = 5.333e+06
# LU flops at n = 400: 4.251e+07, (2/3)n³ = 4.267e+07
# random 200x200: growth factor max|U|/max|A| = 7.4, backward error 1e-15
# Wilkinson's 60x60 matrix: growth factor 5.765e+17 = 2^59 = 5.765e+17
# Cholesky: ||LLᵀ - A|| / ||A|| = < 1e-14, matches numpy: True
# sampling N(0, Σ) as L z: sample covariance [[2.005, 1.203], [1.203, 1.001]] vs Σ = [[2.0, 1.2], [1.2, 1.0]]
# Cholesky of an indefinite matrix gives nan (a cheap test for positive definiteness)
#  degree  cond(A)    error normal eqns   error QR
#     5   3.7e+03   4e-10              2e-13
#    10   2.1e+07   1e-03              7e-10
#    14   2.3e+10   2e+00              6e-07
#  kappa     CG iterations to 1e-8   sqrt(kappa)
#     10      29                      3.2
#    100      93                     10.0
#   1000     276                     31.6
#  10000     796                    100.0
# tridiagonal n = 1000: Thomas algorithm uses 8000 flops instead of 6.67e+08; agrees with dense solve: True
# diagonal + rank 10, n = 2000: Woodbury solves a 10x10 system; agrees with dense solve: True

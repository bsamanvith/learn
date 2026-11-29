import numpy as np
rng = np.random.default_rng(0)
def poisson2d(m):                                          # 5-point Laplacian on an m x m interior grid
    T = 2 * np.eye(m) - np.eye(m, k=1) - np.eye(m, k=-1)
    return np.kron(np.eye(m), T) + np.kron(T, np.eye(m))

# 1. Stationary iterations: x <- x + M^{-1}(b - A x) converges iff rho(I - M^{-1}A) < 1
def stationary(A, b, M_solve, tol=1e-6, maxit=20000):
    x = np.zeros_like(b)
    for k in range(1, maxit):
        r = b - A @ x
        if np.linalg.norm(r) < tol * np.linalg.norm(b): return k
        x = x + M_solve(r)
    return maxit
print(" grid    Jacobi   Gauss-Seidel   SOR(ω*)   rho(Jacobi)   predicted Jacobi its")
for m in [8, 16, 32]:
    A = poisson2d(m); b = np.ones(m * m); D = np.diag(A); Lw = np.tril(A)
    rhoJ = np.cos(np.pi / (m + 1)); w = 2 / (1 + np.sqrt(1 - rhoJ**2))
    Lsor = np.diag(D) / w + np.tril(A, -1)
    kj = stationary(A, b, lambda r: r / D)
    kg = stationary(A, b, lambda r: np.linalg.solve(Lw, r))
    ks = stationary(A, b, lambda r: np.linalg.solve(Lsor, r))
    print(f"{m:3d}x{m:<3d} {kj:6d}   {kg:8d}      {ks:6d}     {rhoJ:.5f}      {np.log(1e-6) / np.log(rhoJ):8.0f}")

# 2. Krylov subspaces: CG's k-th iterate is the best A-norm approximation from K_k(A, b)
def cg(A, b, tol=1e-10, maxit=None, M_solve=None, hist=None):
    M_solve = M_solve or (lambda r: r)
    x = np.zeros_like(b); r = b.copy(); z = M_solve(r); p = z.copy(); rz = r @ z
    for k in range(1, (maxit or 10 * len(b)) + 1):
        Ap = A @ p; a = rz / (p @ Ap); x = x + a * p; r = r - a * Ap
        if hist is not None: hist.append(x.copy())
        if np.linalg.norm(r) < tol * np.linalg.norm(b): return x, k
        z = M_solve(r); rzn = r @ z; p = z + rzn / rz * p; rz = rzn
    return x, k
n = 60; Q, _ = np.linalg.qr(rng.standard_normal((n, n))); A = Q @ np.diag(np.geomspace(1, 50, n)) @ Q.T; b = rng.standard_normal(n)
xs = np.linalg.solve(A, b); hist = []; cg(A, b, maxit=6, hist=hist)
for k in [2, 4, 6]:
    K = np.column_stack([np.linalg.matrix_power(A, j) @ b for j in range(k)]); K, _ = np.linalg.qr(K)
    y = np.linalg.solve(K.T @ A @ K, K.T @ b); best = K @ y                     # A-orthogonal projection onto K_k
    e = lambda v: np.sqrt((v - xs) @ A @ (v - xs))
    print(f"k = {k}: CG A-norm error {e(hist[k - 1]):.6f}, best in Krylov space {e(best):.6f}")

# 3. CG convergence: the sqrt(kappa) bound, and clustered eigenvalues
print(" kappa   CG its (1e-8)   bound log(2/1e-8)·√κ/2   (n = 1000)")
Qb, _ = np.linalg.qr(rng.standard_normal((1000, 1000))); bb = rng.standard_normal(1000)
for kap in [100, 1000, 10000]:
    A = Qb @ np.diag(np.geomspace(1, kap, 1000)) @ Qb.T
    _, k = cg(A, bb, tol=1e-8); print(f"{kap:6d}   {k:5d}           {np.log(2 / 1e-8) * np.sqrt(kap) / 2:6.0f}")
A3 = Q @ np.diag(rng.choice([1.0, 5.0, 40.0], n)) @ Q.T
_, k = cg(A3, b, tol=1e-10); print(f"60x60 matrix with only 3 distinct eigenvalues: CG converges in {k} iterations")

# 4. GMRES for nonsymmetric systems: minimise the residual over K_k with Arnoldi
def gmres(A, b, tol=1e-8, maxit=200):
    n = len(b); Qa = np.zeros((n, maxit + 1)); H = np.zeros((maxit + 1, maxit)); beta = np.linalg.norm(b); Qa[:, 0] = b / beta
    for k in range(maxit):
        v = A @ Qa[:, k]
        for j in range(k + 1): H[j, k] = Qa[:, j] @ v; v -= H[j, k] * Qa[:, j]
        H[k + 1, k] = np.linalg.norm(v); Qa[:, k + 1] = v / H[k + 1, k]
        e1 = np.zeros(k + 2); e1[0] = beta
        y = np.linalg.lstsq(H[:k + 2, :k + 1], e1, rcond=None)[0]
        if np.linalg.norm(H[:k + 2, :k + 1] @ y - e1) < tol * beta: return Qa[:, :k + 1] @ y, k + 1
    return Qa[:, :maxit] @ y, maxit
m = 400; Ad = 2 * np.eye(m) + rng.standard_normal((m, m)) / (2 * np.sqrt(m))   # eigenvalues in the disc |z - 2| <= 1/2
bd = np.ones(m); xg, k = gmres(Ad, bd)
print(f"nonsymmetric 400x400 (eigenvalues near 2 ± 0.5): GMRES residual {np.linalg.norm(Ad @ xg - bd) / np.linalg.norm(bd):.0e} after {k} iterations")

# 5. Preconditioning: badly scaled SPD system, plain CG vs Jacobi-preconditioned CG
m = 30; P2 = poisson2d(m); s = np.geomspace(1, 1e3, m * m); rng.shuffle(s)
A = (P2 + np.eye(m * m)) * np.sqrt(np.outer(s, s)); b = np.ones(m * m); d = np.diag(A)
_, k0 = cg(A, b, tol=1e-8); _, k1 = cg(A, b, tol=1e-8, M_solve=lambda r: r / d)
Dm = 1 / np.sqrt(d); kA = np.linalg.cond(A); kP = np.linalg.cond(Dm[:, None] * A * Dm[None, :])
print(f"badly scaled 900x900: cond {kA:.1e}, CG {k0} its; Jacobi-preconditioned cond {kP:.1e}, CG {k1} its")

#  grid    Jacobi   Gauss-Seidel   SOR(ω*)   rho(Jacobi)   predicted Jacobi its
#   8x8      222        113          27     0.93969           222
#  16x16     797        400          51     0.98297           804
#  32x32    3006       1505          98     0.99547          3044
# k = 2: CG A-norm error 2.331025, best in Krylov space 2.331025
# k = 4: CG A-norm error 1.497844, best in Krylov space 1.497844
# k = 6: CG A-norm error 0.850517, best in Krylov space 0.850517
#  kappa   CG its (1e-8)   bound log(2/1e-8)·√κ/2   (n = 1000)
#    100      94               96
#   1000     293              302
#  10000     892              956
# 60x60 matrix with only 3 distinct eigenvalues: CG converges in 3 iterations
# nonsymmetric 400x400 (eigenvalues near 2 ± 0.5): GMRES residual 3e-09 after 14 iterations
# badly scaled 900x900: cond 1.9e+03, CG 386 its; Jacobi-preconditioned cond 8.8e+00, CG 29 its

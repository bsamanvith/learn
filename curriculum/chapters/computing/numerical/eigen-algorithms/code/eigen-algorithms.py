import numpy as np
rng = np.random.default_rng(0)
def sym_with(eigs):
    Q, _ = np.linalg.qr(rng.standard_normal((len(eigs), len(eigs)))); return Q @ np.diag(eigs) @ Q.T, Q

# 0. Why not the characteristic polynomial: Wilkinson's polynomial (x-1)(x-2)...(x-20)
c = np.poly(np.arange(1, 21)); c2 = c.copy(); c2[1] -= 2.0**-23            # nudge the x^19 coefficient by 2^-23
r = np.roots(c2)
print(f"Wilkinson: changing one coefficient by 2^-23 ≈ 1.2e-7 makes {np.sum(abs(r.imag) > 1e-6)} of the 20 roots complex, "
      f"with imaginary parts up to {abs(r.imag).max():.2f}")

# 1. Power iteration converges at rate |λ2/λ1|
print(" λ2/λ1   iterations to angle < 1e-8   predicted log(1e-8 c1/c2)/log|λ2/λ1|")
for ratio in [0.5, 0.9, 0.99]:
    eigs = np.r_[1.0, ratio, ratio * np.linspace(0.9, 0.1, 48)]; A, Q = sym_with(eigs); v1 = Q[:, 0]
    x = rng.standard_normal(50); x /= np.linalg.norm(x); t0 = abs(x @ Q[:, 1]) / abs(x @ v1); k = 0
    while True:
        k += 1; x = A @ x; x /= np.linalg.norm(x)
        if np.linalg.norm(x - (x @ v1) * v1) < 1e-8: break      # sine of the angle to v1
    print(f" {ratio:<5}   {k:5d}                        {np.log(1e-8 / t0) / np.log(ratio):7.0f}")
A, Q = sym_with(np.r_[1.0, 0.99, np.linspace(0.9, 0.1, 48)]); x = rng.standard_normal(50); x /= np.linalg.norm(x); mu = x @ A @ x
print("Rayleigh quotient iteration (shift by the current estimate, solve):")
for k in range(5):
    y = np.linalg.solve(A - mu * np.eye(50), x); x = y / np.linalg.norm(y); mu = x @ A @ x
    res = np.linalg.norm(A @ x - mu * x); print(f"  step {k + 1}: residual ||Ax - μx|| = {res:.1e}" if res > 1e-14 else f"  step {k + 1}: residual < 1e-14")
    if res < 1e-14: break

# 2. The QR algorithm: A <- RQ is similar to A and converges to triangular (here diagonal)
A0, _ = sym_with(np.array([10.0, 7.0, 4.0, 2.0, 1.0]))
def qr_alg(A, shift, tol=1e-12):
    A = A.copy(); n = len(A); its = 0; found = []
    while n > 1:
        its += 1; mu = A[n - 1, n - 1] if shift else 0.0
        Qk, Rk = np.linalg.qr(A[:n, :n] - mu * np.eye(n)); A[:n, :n] = Rk @ Qk + mu * np.eye(n)
        if abs(A[n - 1, n - 2]) < tol: n -= 1                                    # deflate
    return np.sort(np.diag(A))[::-1], its
for sh in [False, True]:
    ev, its = qr_alg(A0, sh); print(f"QR algorithm {'with Rayleigh shifts' if sh else 'without shifts':22s}: eigenvalues {np.round(ev, 10).tolist()} in {its} iterations")

# 3. Lanczos: extreme eigenvalues of a large sparse symmetric matrix from k matrix-vector products
n = 2000; d = np.sort(rng.uniform(0, 1, n)); d[-3:] = [1.3, 1.6, 2.0]
mv = lambda v: d * v                                                              # a diagonal matrix in a random basis is the same problem
def lanczos(mv, n, k):
    Qk = np.zeros((n, k + 1)); al = np.zeros(k); be = np.zeros(k); q = rng.standard_normal(n); Qk[:, 0] = q / np.linalg.norm(q)
    for j in range(k):
        w = mv(Qk[:, j]); al[j] = Qk[:, j] @ w; w -= al[j] * Qk[:, j] + (be[j - 1] * Qk[:, j - 1] if j else 0)
        w -= Qk[:, :j + 1] @ (Qk[:, :j + 1].T @ w)                               # full reorthogonalisation
        be[j] = np.linalg.norm(w); Qk[:, j + 1] = w / be[j]
    T = np.diag(al) + np.diag(be[:-1], 1) + np.diag(be[:-1], -1); return np.sort(np.linalg.eigvalsh(T))[::-1]
for k in [10, 20, 40]:
    th = lanczos(mv, n, k); print(f"Lanczos k = {k:2d}: top Ritz values {np.round(th[:3], 6).tolist()}  (true 2.0, 1.6, 1.3)")

# 4. Randomised SVD: sketch the range with a random matrix, then a small SVD
m, nn = 2000, 500; U, _ = np.linalg.qr(rng.standard_normal((m, nn))); V, _ = np.linalg.qr(rng.standard_normal((nn, nn)))
sv = 1.0 / np.arange(1, nn + 1); A = (U * sv) @ V.T                              # singular values 1/j
k = 10; best = sv[k]
def rsvd(A, k, p=10, q=0):
    Y = A @ rng.standard_normal((A.shape[1], k + p))
    for _ in range(q): Y = A @ (A.T @ Y)                                         # power iterations sharpen the spectrum
    Qr, _ = np.linalg.qr(Y); Ub, s, Vt = np.linalg.svd(Qr.T @ A, full_matrices=False)
    return (Qr @ Ub[:, :k]) * s[:k] @ Vt[:k]
print(f"rank-{k} approximation of a 2000x500 matrix with singular values 1/j; best possible spectral error σ₁₁ = {best:.4f}")
for q in [0, 1, 2]:
    err = np.linalg.norm(A - rsvd(A, k, q=q), 2); print(f"  randomised SVD, oversampling 10, {q} power iterations: error {err:.4f} ({err / best:.2f} x best)")

# Wilkinson: changing one coefficient by 2^-23 ≈ 1.2e-7 makes 10 of the 20 roots complex, with imaginary parts up to 2.81
#  λ2/λ1   iterations to angle < 1e-8   predicted log(1e-8 c1/c2)/log|λ2/λ1|
#  0.5        27                             27
#  0.9       183                            182
#  0.99     1496                           1496
# Rayleigh quotient iteration (shift by the current estimate, solve):
#   step 1: residual ||Ax - μx|| = 8.8e-02
#   step 2: residual ||Ax - μx|| = 5.1e-03
#   step 3: residual ||Ax - μx|| = 2.6e-06
#   step 4: residual < 1e-14
# QR algorithm without shifts        : eigenvalues [10.0, 7.0, 4.0, 2.0, 1.0] in 82 iterations
# QR algorithm with Rayleigh shifts  : eigenvalues [10.0, 7.0, 4.0, 2.0, 1.0] in 13 iterations
# Lanczos k = 10: top Ritz values [2.0, 1.599983, 0.971006]  (true 2.0, 1.6, 1.3)
# Lanczos k = 20: top Ritz values [2.0, 1.6, 1.3]  (true 2.0, 1.6, 1.3)
# Lanczos k = 40: top Ritz values [2.0, 1.6, 1.3]  (true 2.0, 1.6, 1.3)
# rank-10 approximation of a 2000x500 matrix with singular values 1/j; best possible spectral error σ₁₁ = 0.0909
#   randomised SVD, oversampling 10, 0 power iterations: error 0.1575 (1.73 x best)
#   randomised SVD, oversampling 10, 1 power iterations: error 0.0909 (1.00 x best)
#   randomised SVD, oversampling 10, 2 power iterations: error 0.0909 (1.00 x best)

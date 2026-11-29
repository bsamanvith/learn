"""Matrix calculus: every gradient in the text checked against finite differences, plus the error of a gradient check.

Run: python3 curriculum/chapters/math/calculus/matrix-calculus/sims/matrix_calculus.py
"""

import math

import numpy as np

np.set_printoptions(precision=4, suppress=True)
rng = np.random.default_rng(0)


def num_grad(f, X, h=1e-6):
    """Central differences, one entry at a time."""
    X = np.asarray(X, dtype=float)
    G = np.zeros_like(X)
    for idx in np.ndindex(X.shape):
        E = np.zeros_like(X)
        E[idx] = h
        G[idx] = (f(X + E) - f(X - E)) / (2 * h)
    return G


def gradcheck(name, f, grad, X):
    g = grad(X)
    err = np.max(np.abs(g - num_grad(f, X))) / max(1.0, np.max(np.abs(g)))
    print(f"  {name:46s} relative error {err:.1e}")
    return err


n, d, K = 8, 4, 3
A = rng.standard_normal((n, d))
y = rng.standard_normal(n)
M = rng.standard_normal((d, d))
B = rng.standard_normal((3, d))
Cm = rng.standard_normal((d, 3))
P = rng.standard_normal((d, d))
P = P @ P.T + d * np.eye(d)  # symmetric positive definite

print("Section 4, every gradient against central differences:")
gradcheck("(a) ||Aw - y||^2 -> 2 A^T (Aw - y)", lambda w: np.sum((A @ w - y) ** 2), lambda w: 2 * A.T @ (A @ w - y), rng.standard_normal(d))
gradcheck("(b) w^T M w -> (M + M^T) w", lambda w: w @ M @ w, lambda w: (M + M.T) @ w, rng.standard_normal(d))
gradcheck("(b) tr(B W C) -> B^T C^T", lambda W: np.trace(B @ W @ Cm), lambda W: B.T @ Cm.T, rng.standard_normal((d, d)))
a, b = rng.standard_normal(d), rng.standard_normal(d)
gradcheck("(b) a^T X b -> a b^T", lambda X: a @ X @ b, lambda X: np.outer(a, b), rng.standard_normal((d, d)))
A2, B2, C2 = rng.standard_normal((5, d)), rng.standard_normal((3, 2)), rng.standard_normal((5, 2))
gradcheck("(b) ||A X B - C||_F^2 -> 2 A^T R B^T", lambda X: np.sum((A2 @ X @ B2 - C2) ** 2), lambda X: 2 * A2.T @ (A2 @ X @ B2 - C2) @ B2.T, rng.standard_normal((d, 3)))

# (c) A linear layer feeding L = sum(G0 * Z): then grad_Z L = G0.
X = rng.standard_normal((n, d))
W = rng.standard_normal((K, d))
G0 = rng.standard_normal((n, K))
gradcheck("(c) Z = X W^T: grad_W = G^T X", lambda Wv: np.sum(G0 * (X @ Wv.T)), lambda Wv: G0.T @ X, W)
gradcheck("(c) Z = X W^T: grad_X = G W", lambda Xv: np.sum(G0 * (Xv @ W.T)), lambda Xv: G0 @ W, X)

# (d) Softmax with cross-entropy.
z = np.array([2.0, 1.0, 0.1])
p = np.exp(z - z.max())
p /= p.sum()
ce = lambda zz: np.log(np.sum(np.exp(zz))) - zz[0]
print(f"  (d) logits {z}: p = {p}, L = {ce(z):.4f}, p - e_y = {p - np.eye(3)[0]}")
gradcheck("(d) softmax cross-entropy -> p - e_y", ce, lambda zz: np.exp(zz) / np.exp(zz).sum() - np.eye(3)[0], z)

# (e) Attention scores S = Q K^T / sqrt(dk).
Q, Kk, Gs, dk = rng.standard_normal((3, 4)), rng.standard_normal((5, 4)), rng.standard_normal((3, 5)), 4
gradcheck("(e) S = Q K^T/sqrt(d): grad_Q = G K/sqrt(d)", lambda Qv: np.sum(Gs * (Qv @ Kk.T)) / math.sqrt(dk), lambda Qv: Gs @ Kk / math.sqrt(dk), Q)
gradcheck("(e) S = Q K^T/sqrt(d): grad_K = G^T Q/sqrt(d)", lambda Kv: np.sum(Gs * (Q @ Kv.T)) / math.sqrt(dk), lambda Kv: Gs.T @ Q / math.sqrt(dk), Kk)

# (f) Log-determinant, inverse, and the Gaussian covariance MLE.
gradcheck("log det S -> S^{-T}", lambda S: np.linalg.slogdet(S)[1], lambda S: np.linalg.inv(S).T, P)
Kmat = M @ M.T
gradcheck("tr(S^{-1} K) -> -(S^{-1} K S^{-1})^T", lambda S: np.trace(np.linalg.solve(S, Kmat)), lambda S: -(np.linalg.inv(S) @ Kmat @ np.linalg.inv(S)).T, P)
data = rng.multivariate_normal(np.zeros(d), P, size=500)
S_hat = data.T @ data / len(data)
nll = lambda S: 0.5 * len(data) * np.linalg.slogdet(S)[1] + 0.5 * np.trace(np.linalg.solve(S, data.T @ data))
print(f"  (f) Gaussian NLL gradient at the sample covariance: max |entry| = {np.max(np.abs(num_grad(nll, S_hat))):.1e} (zero up to finite-difference noise)")

# Faded example: tr(X^T A X) -> (A + A^T) X.
Asq = rng.standard_normal((d, d))
gradcheck("faded: tr(X^T A X) -> (A + A^T) X", lambda Xv: np.trace(Xv.T @ Asq @ Xv), lambda Xv: (Asq + Asq.T) @ Xv, rng.standard_normal((d, 3)))

print("\nSection 7:")
Xj = np.array([[2.0, 1.0], [0.5, 3.0]])
dX = 1e-6 * rng.standard_normal((2, 2))
print(f"  Jacobi: det(X + dX) - det X = {np.linalg.det(Xj + dX) - np.linalg.det(Xj):.6e}, det X tr(X^-1 dX) = {np.linalg.det(Xj) * np.trace(np.linalg.solve(Xj, dX)):.6e}")
Av, Xv, Bv = rng.standard_normal((3, 4)), rng.standard_normal((4, 5)), rng.standard_normal((5, 2))
vec = lambda Z: Z.reshape(-1, order="F")
print(f"  vec(AXB) = (B^T kron A) vec X: max difference {np.abs(vec(Av @ Xv @ Bv) - np.kron(Bv.T, Av) @ vec(Xv)).max():.1e}")
print(f"  Jacobian of W -> X W^T for n = 512, d = K = 4096 would have {512 * 4096 * 4096 * 4096:.2e} entries")

# Theorem 6: a VJP equals v^T J without building J.
W1, W2 = rng.standard_normal((300, 200)), rng.standard_normal((100, 300))
xin = rng.standard_normal(200)
v = rng.standard_normal(100)
J = W2 @ (np.diag(1 - np.tanh(W1 @ xin) ** 2) @ W1)  # the full 100 x 200 Jacobian
vjp = W1.T @ ((1 - np.tanh(W1 @ xin) ** 2) * (W2.T @ v))
print(f"  v^T J built explicitly vs by VJPs: max difference {np.max(np.abs(v @ J - vjp)):.1e}")

# Eigenvalue sensitivity (Going deeper, MC.11).
As = np.array([[2.0, 1.0], [1.0, 3.0]])
Es = np.array([[0.0, 1.0], [1.0, 0.0]])
lam, V = np.linalg.eigh(As)
print(f"  d lambda: finite differences {(np.linalg.eigvalsh(As + 1e-6 * Es) - lam) / 1e-6}, q^T dA q = {[V[:, i] @ Es @ V[:, i] for i in range(2)]}")

# Exercises MC.8: the layer-norm VJP.
xl = rng.standard_normal(6)
yb = rng.standard_normal(6)


def layernorm(x):
    c = x - x.mean()
    return c / np.sqrt(np.mean(c**2))


ys = layernorm(xl)
s = np.sqrt(np.mean((xl - xl.mean()) ** 2))
formula = (yb - yb.mean() - (yb @ ys) / len(xl) * ys) / s
print("\nExercises:")
gradcheck("MC.8 layer-norm VJP", lambda x: yb @ layernorm(x), lambda x: formula, xl)
bug = gradcheck("MC.15 planted bug: 2 A R B^T instead of 2 A^T R B^T", lambda X: np.sum((M @ X @ B2 - C2[:4]) ** 2), lambda X: 2 * M @ (M @ X @ B2 - C2[:4]) @ B2.T, rng.standard_normal((d, 3)))

# Theorem 7: the error of a derivative estimate against h, for sin at x = 1.
print("\nTheorem 7: relative error of the derivative of sin at 1")
print("    h      one-sided   central    complex step")
for lh in (-1, -2, -4, -5, -6, -8, -10, -12):
    h = 10.0**lh
    one = (math.sin(1 + h) - math.sin(1)) / h
    cen = (math.sin(1 + h) - math.sin(1 - h)) / (2 * h)
    cs = np.sin(1 + 1j * h).imag / h
    r = math.cos(1)
    print(f"  1e{lh:<4d} {abs(one - r) / r:9.1e}  {abs(cen - r) / r:9.1e}  {abs(cs - r) / r:9.1e}")
eps = 2.0**-52
h2 = (3 * eps * math.sin(1) / math.cos(1)) ** (1 / 3)
h1 = 2 * math.sqrt(eps * math.sin(1) / math.sin(1))
print(f"  best h: central {h2:.1e} (bound {math.cos(1) / 6 * h2**2 + eps * math.sin(1) / h2:.1e}), one-sided {h1:.1e} (bound {2 * math.sqrt(eps * math.sin(1) * math.sin(1)):.1e})")
print(f"  complex step at h = 1e-200: error {abs(np.sin(1 + 1e-200j).imag / 1e-200 - math.cos(1)):.1e}")

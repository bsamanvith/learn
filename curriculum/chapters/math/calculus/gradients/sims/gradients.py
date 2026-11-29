"""Gradients and the loss bowl: the text's claims, checked numerically.

Run: python3 curriculum/chapters/math/calculus/gradients/sims/gradients.py
"""

import numpy as np

np.set_printoptions(precision=4, suppress=True)

# The three-point line from the text, parameters ordered (w, b).
x = np.array([1.0, 2.0, 3.0])
y = np.array([2.0, 4.0, 5.0])
X = np.column_stack([x, np.ones_like(x)])
n = len(y)

J = lambda p: np.mean((X @ p - y) ** 2)
grad = lambda p: 2 / n * X.T @ (X @ p - y)
H = 2 / n * X.T @ X

# 1. The formula against central differences.
p = np.array([0.0, 0.0])
h = 1e-6
numeric = np.array([(J(p + h * e) - J(p - h * e)) / (2 * h) for e in np.eye(2)])
print("gradient at (0, 0): formula", grad(p), " central differences", numeric)

# 2. Steepest ascent: sample 3600 unit directions and measure the slope along each.
angles = np.linspace(0, 2 * np.pi, 3600, endpoint=False)
U = np.column_stack([np.cos(angles), np.sin(angles)])
slopes = np.array([(J(p + h * u) - J(p - h * u)) / (2 * h) for u in U])
best = U[slopes.argmax()]
g = grad(p)
print(f"steepest sampled slope {slopes.max():.4f}, |grad| = {np.linalg.norm(g):.4f}")
print("its direction", best, " grad/|grad|", g / np.linalg.norm(g))
along_contour = np.array([-g[1], g[0]]) / np.linalg.norm(g)
print(f"slope along the contour direction: {(J(p + h * along_contour) - J(p - h * along_contour)) / (2 * h):.2e}")

# 3. The Hessian and the condition number.
lam = np.linalg.eigvalsh(H)
print("\nHessian\n", H, "\neigenvalues", lam, f" kappa {lam[-1] / lam[0]:.1f}  2/lambda_max {2 / lam[-1]:.4f}")

# 4. Theorem 4: J(w) = J(w*) + |X(w - w*)|^2 / n, exactly.
w_star = np.linalg.solve(H, -2 / n * X.T @ (X @ np.zeros(2) - y))
q = np.array([3.0, -1.0])
print(f"\nJ(q) = {J(q):.6f};  J(w*) + |X(q - w*)|^2/n = {J(w_star) + np.sum((X @ (q - w_star)) ** 2) / n:.6f}")

# 5. Gradient descent just below and just above the stability limit.
for eta in [0.9 * 2 / lam[-1], 2 / (lam[0] + lam[-1]), 1.05 * 2 / lam[-1]]:
    w = np.zeros(2)
    for _ in range(300):
        w = w - eta * grad(w)
    print(f"eta {eta:.4f}: after 300 steps |w - w*| = {np.linalg.norm(w - w_star):.2e}")
rho = (lam[-1] / lam[0] - 1) / (lam[-1] / lam[0] + 1)
print(f"best worst-case rate (kappa-1)/(kappa+1) = {rho:.4f}: 300 steps shrink any error by at least {rho ** 300:.1e}")
# From this particular start the error lies almost entirely along the steep eigenvector, so a step size that
# damps that direction hard (the first eta) beats the worst-case-optimal one. Theorem 5 is a guarantee for
# every start, not a prediction for each one.
v_min = np.linalg.eigh(H)[1][:, 0]
print(f"share of the starting error along the shallow direction: {abs(v_min @ w_star) / np.linalg.norm(w_star):.3f}")

# 6. A saddle: f(x, y) = x^2 + 3xy + y^2.
Hs = np.array([[2.0, 3.0], [3.0, 2.0]])
vals, vecs = np.linalg.eigh(Hs)
print("\nsaddle Hessian eigenvalues", vals, "\neigenvectors (columns)\n", vecs)
f = lambda v: v[0] ** 2 + 3 * v[0] * v[1] + v[1] ** 2
print("f along (1,1)/sqrt2 at t=0.1:", f(0.1 * vecs[:, 1]), "  along (1,-1)/sqrt2:", f(0.1 * vecs[:, 0]))

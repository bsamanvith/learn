"""Jacobians and Hessians: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/calculus/jacobians-and-hessians/sims/jacobians_hessians.py
"""

import math

import numpy as np

np.set_printoptions(precision=4, suppress=True)
rng = np.random.default_rng(0)


def grad_fd(f, x, h=1e-6):
    x = np.asarray(x, dtype=float)
    return np.array([(f(x + h * e) - f(x - h * e)) / (2 * h) for e in np.eye(len(x))])


def hess_fd(f, x, h=1e-4):
    x = np.asarray(x, dtype=float)
    n = len(x)
    H = np.zeros((n, n))
    for i in range(n):
        for j in range(n):
            ei, ej = h * np.eye(n)[i], h * np.eye(n)[j]
            H[i, j] = (f(x + ei + ej) - f(x + ei - ej) - f(x - ei + ej) + f(x - ei - ej)) / (4 * h * h)
    return H


def shoelace(P):
    x, y = P[:, 0], P[:, 1]
    return 0.5 * abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1)))


# (a) The complex square: Jacobian, determinant, and the area of a mapped small square.
sq = lambda p: np.array([p[0] ** 2 - p[1] ** 2, 2 * p[0] * p[1]])
p0 = np.array([1.0, 0.5])
J = np.array([[2 * p0[0], -2 * p0[1]], [2 * p0[1], 2 * p0[0]]])
print("(a) J at (1, 0.5) =\n", J, " det", np.linalg.det(J))
for h in (0.1, 0.01, 0.001):
    t = np.linspace(0, 1, 50, endpoint=False)
    edge = np.concatenate([np.c_[t, 0 * t], np.c_[1 + 0 * t, t], np.c_[1 - t, 1 + 0 * t], np.c_[0 * t, 1 - t]])
    img = np.array([sq(p0 + h * e) for e in edge])
    print(f"    square of side {h}: image area / h^2 = {shoelace(img) / h**2:.4f}")

# (b) Change of variables: Y = exp(X), X ~ N(0, 1).
phi = lambda x: math.exp(-x * x / 2) / math.sqrt(2 * math.pi)
print(f"\n(b) p_Y(2) by the formula = {phi(math.log(2)) / 2:.5f}")
Y = np.exp(rng.standard_normal(2_000_000))
print(f"    Monte Carlo: P(1.95 < Y < 2.05)/0.1 = {np.mean((Y > 1.95) & (Y < 2.05)) / 0.1:.5f}")

# (c) Critical points.
f1 = lambda v: v[0] ** 3 - 3 * v[0] + v[1] ** 2
f2 = lambda v: (v[0] ** 2 - 1) ** 2 + (v[1] - v[0] / 2) ** 2
f3 = lambda v: v[0] ** 3 - 3 * v[0] * v[1] ** 2


def classify(f, p):
    g, H = grad_fd(f, p), hess_fd(f, p)
    lam = np.linalg.eigvalsh(H)
    kind = "minimum" if lam.min() > 1e-6 else "maximum" if lam.max() < -1e-6 else "saddle" if lam.min() < -1e-6 < 1e-6 < lam.max() else "degenerate"
    print(f"    {str(p):14s} |grad| {np.linalg.norm(g):.1e}  eigenvalues {lam}  f = {f(np.array(p, dtype=float)):+.3f}  -> {kind}")


print("\n(c) x^3 - 3x + y^2:")
for p in [(1, 0), (-1, 0)]:
    classify(f1, p)
print("    (x^2 - 1)^2 + (y - x/2)^2:")
for p in [(0, 0), (1, 0.5), (-1, -0.5)]:
    classify(f2, p)
print("    monkey saddle x^3 - 3xy^2:")
classify(f3, (0, 0))
for ang in (0, 60, 120, 180, 240, 300):
    u = np.array([math.cos(math.radians(ang)), math.sin(math.radians(ang))])
    print(f"      direction {ang:3d} deg: f(0.1 u) = {f3(0.1 * u):+.5f}")

# Theorem 1's counterexample: unequal mixed partials.
fs = lambda v: v[0] * v[1] * (v[0] ** 2 - v[1] ** 2) / (v[0] ** 2 + v[1] ** 2) if (v[0], v[1]) != (0, 0) else 0.0
dx = lambda x, y, h=1e-7: (fs((x + h, y)) - fs((x - h, y))) / (2 * h)
dy = lambda x, y, h=1e-7: (fs((x, y + h)) - fs((x, y - h))) / (2 * h)
k = 1e-4
print(f"\nSchwarz fails: d/dy (df/dx) at 0 = {(dx(0, k) - dx(0, -k)) / (2 * k):+.4f}, d/dx (df/dy) at 0 = {(dy(k, 0) - dy(-k, 0)) / (2 * k):+.4f}")

# (d) Two ML Hessians.
X = np.array([[1.0, 2.0], [1.0, -1.0], [1.0, 0.5]])
w = np.array([0.2, -0.4])
s = 1 / (1 + np.exp(-X @ w))
Hlog = X.T @ np.diag(s * (1 - s)) @ X
logloss = lambda ww: np.sum(np.log1p(np.exp(-(X @ ww))))  # labels all 1; the Hessian does not depend on labels
print("\n(d) logistic: s =", s, "\n    X^T diag(s(1-s)) X =\n", Hlog, "\n    eigenvalues", np.linalg.eigvalsh(Hlog), " finite-difference Hessian matches:", np.allclose(hess_fd(logloss, w), Hlog, atol=1e-6))
pv = np.array([0.7, 0.2, 0.1])
Hs = np.diag(pv) - np.outer(pv, pv)
print("    softmax: diag(p) - pp^T eigenvalues", np.linalg.eigvalsh(Hs), " H @ 1 =", Hs @ np.ones(3))

# (e) Power iteration with finite-difference Hessian-vector products on the banana.
gb = lambda v: np.array([-2 * (1 - v[0]) - 20 * v[0] * (v[1] - v[0] ** 2), 10 * (v[1] - v[0] ** 2)])
x1 = np.array([1.0, 1.0])
Hb = np.array([[42.0, -20.0], [-20.0, 10.0]])
print("\n(e) banana Hessian at (1, 1): eigenvalues", np.linalg.eigvalsh(Hb), " condition number", round(np.linalg.cond(Hb), 1))
u = np.array([1.0, 0.0])
for it in range(4):
    Hu = (gb(x1 + 1e-5 * u) - gb(x1 - 1e-5 * u)) / 2e-5
    print(f"    power iteration step {it}: u^T H u = {u @ Hu:.5f}")
    u = Hu / np.linalg.norm(Hu)

# Theorem 5: gradient descent on 1/2 (x^2 + 10 y^2).
print("\nTheorem 5, gradient descent on (x^2 + 10 y^2)/2 from (1, 1), 50 steps:")
for eta in (0.1, 0.18, 0.19, 0.21):
    p = np.array([1.0, 1.0])
    for _ in range(50):
        p = p - eta * np.array([p[0], 10 * p[1]])
    print(f"    eta = {eta}: factors (1 - eta, 1 - 10 eta) = ({1 - eta:+.2f}, {1 - 10 * eta:+.2f}), end point {p}")

# JH.15: a one-dimensional flow.
fl = lambda x: x + 0.5 * np.tanh(2 * x)
dfl = lambda x: 1 + 1 / np.cosh(2 * x) ** 2
samples = fl(rng.standard_normal(1_000_000))
for yv in (0.0, 0.88, 2.0):
    lo, hi = -10.0, 10.0
    for _ in range(80):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if fl(mid) < yv else (lo, mid)
    xv = (lo + hi) / 2
    print(f"JH.15: p_Y({yv}) = {phi(xv) / dfl(xv):.4f}, histogram {np.mean(np.abs(samples - yv) < 0.02) / 0.04:.4f}")

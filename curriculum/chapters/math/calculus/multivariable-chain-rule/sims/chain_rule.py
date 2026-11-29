"""The multivariable chain rule: every number in the text, recomputed, plus a tiny reverse-mode autodiff.

Run: python3 curriculum/chapters/math/calculus/multivariable-chain-rule/sims/chain_rule.py
"""

import math
import time

import numpy as np

np.set_printoptions(precision=5, suppress=True)


def num_grad(f, x, h=1e-6):
    """Central differences, one coordinate at a time."""
    x = np.asarray(x, dtype=float)
    g = np.zeros_like(x)
    for idx in np.ndindex(x.shape):
        e = np.zeros_like(x)
        e[idx] = h
        g[idx] = (f(x + e) - f(x - e)) / (2 * h)
    return g


# (a) The hot plate: T = x^2 y along (cos t, sin t).
t = math.pi / 4
x, y = math.cos(t), math.sin(t)
chain = 2 * x * y * (-math.sin(t)) + x * x * math.cos(t)
direct = -2 * math.cos(t) * math.sin(t) ** 2 + math.cos(t) ** 3
print(f"(a) dT/dt by the chain rule {chain:.5f}, directly {direct:.5f}, -sqrt(2)/4 = {-math.sqrt(2) / 4:.5f}")

# (b) Polar coordinates: D(g o P) = (2r, 0) for g = x^2 + y^2.
r, th = 1.7, 0.6
DP = np.array([[math.cos(th), -r * math.sin(th)], [math.sin(th), r * math.cos(th)]])
xy = np.array([r * math.cos(th), r * math.sin(th)])
print("(b) det DP =", round(np.linalg.det(DP), 6), "(r =", r, ")  D(g o P) =", 2 * xy @ DP)

# (c) A two-layer network, forward and backward.
xv = np.array([1.0, 2.0])
W1 = np.array([[0.5, -0.3], [0.2, 0.4]])
w2 = np.array([1.0, -2.0])
target = 0.0
z = W1 @ xv
h = np.tanh(z)
yv = w2 @ h
L = 0.5 * (yv - target) ** 2
print("\n(c) forward: z", z, " h", h, f" y {yv:.5f}  L {L:.5f}")
ybar = yv - target
hbar = ybar * w2
zbar = hbar * (1 - h**2)
W1bar = np.outer(zbar, xv)
w2bar = ybar * h
xbar = W1.T @ zbar
print("    backward: ybar", round(ybar, 5), " hbar", hbar, " zbar", zbar)
print("    W1bar\n", W1bar, "\n    w2bar", w2bar, " xbar", xbar)
loss_W1 = lambda W: 0.5 * (w2 @ np.tanh(W @ xv) - target) ** 2
print("    max |W1bar - finite differences| =", f"{np.abs(W1bar - num_grad(loss_W1, W1)).max():.1e}")

# (d) The product rule as two paths.
x1 = 1.0
print(f"\n(d) paths: 2x sin x = {2 * x1 * math.sin(x1):.5f}, x^2 cos x = {x1**2 * math.cos(x1):.5f}, sum {2 * x1 * math.sin(x1) + x1**2 * math.cos(x1):.5f}")

# (e) The two orders for 1000 -> 1000 -> 1000 -> 1.
n, w, m = 1000, 1000, 1
fwd = w * w * n + m * w * n  # J2 J1 first, then J3 (J2 J1)
rev = m * w * w + m * w * n  # J3 J2 first, then (J3 J2) J1
print(f"(e) right to left {fwd:.3e}, left to right {rev:.3e}, ratio {fwd / rev:.0f}")

# Faded example.
g = lambda v: math.sin(v[0] ** 2) + (v[0] * v[1]) ** 2
print("\nfaded: gradient", num_grad(g, [1.0, 1.0]), " formula", [2 * math.cos(1) + 2, 2])

# Example 2: every directional derivative exists, but it is not linear in the direction.
f2 = lambda v: v[0] ** 2 * v[1] / (v[0] ** 2 + v[1] ** 2) if (v[0], v[1]) != (0, 0) else 0.0
for ang in (0, 45, 90, 135):
    u = np.array([math.cos(math.radians(ang)), math.sin(math.radians(ang))])
    tt = 1e-7
    print(f"Example 2: direction {ang:3d} deg, (f(tu) - f(0))/t = {f2(tt * u) / tt:+.4f}, u1^2 u2 = {u[0]**2 * u[1]:+.4f}, linear prediction 0")


# A tiny reverse-mode autodiff: each Var remembers its parents and the local partials.
class Var:
    def __init__(self, value, parents=()):
        self.value, self.parents, self.grad = value, parents, 0.0

    def __add__(self, o):
        o = o if isinstance(o, Var) else Var(o)
        return Var(self.value + o.value, ((self, 1.0), (o, 1.0)))

    __radd__ = __add__

    def __mul__(self, o):
        o = o if isinstance(o, Var) else Var(o)
        return Var(self.value * o.value, ((self, o.value), (o, self.value)))

    __rmul__ = __mul__

    def sin(self):
        return Var(math.sin(self.value), ((self, math.cos(self.value)),))

    def backward(self):
        # Topological order, then the adjoint recursion  u.grad += v.grad * dv/du.
        order, seen = [], set()

        def visit(v):
            if id(v) in seen:
                return
            seen.add(id(v))
            for p, _ in v.parents:
                visit(p)
            order.append(v)

        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            for p, local in v.parents:
                p.grad += v.grad * local


X, Y = Var(1.2), Var(0.7)
A = X * Y
B = X + Y
Z = A * B.sin()
Z.backward()
fz = lambda v: v[0] * v[1] * math.sin(v[0] + v[1])
print(f"\ntiny autodiff, z = xy sin(x + y) at (1.2, 0.7): z = {Z.value:.5f}, dz/dx = {X.grad:.5f}, dz/dy = {Y.grad:.5f}")
print("finite differences:", num_grad(fz, [1.2, 0.7]))

# MCR.14 and MCR.15 numbers.
sig = 1 / (1 + math.exp(-2))
print(f"\nMCR.14: f = {math.log1p(math.exp(2)):.5f}, df/dx = {2 * sig - math.log1p(math.exp(2)):.5f}, df/dy = {sig:.5f}")
fx15 = lambda v: v[0] * math.sin(v[0] ** 2) * math.exp(v[0])
print(f"MCR.15: f'(0.7) = {num_grad(fx15, [0.7])[0]:.4f}")

# Forward against reverse mode on a deep chain R^n -> R^w -> ... -> R^w -> R, by explicit Jacobian products.
rng = np.random.default_rng(0)
n_in, width, depth = 400, 400, 6
Ws = [rng.standard_normal((width, n_in)) / np.sqrt(n_in)] + [rng.standard_normal((width, width)) / np.sqrt(width) for _ in range(depth - 2)]
v_out = rng.standard_normal(width)
x0 = rng.standard_normal(n_in)
hs = [x0]
for W in Ws:
    hs.append(np.tanh(W @ hs[-1]))
Js = [np.diag(1 - hs[i + 1] ** 2) @ Ws[i] for i in range(len(Ws))]
t0 = time.perf_counter()
M = np.eye(n_in)
for J in Js:
    M = J @ M  # right to left: carries an n_in-column block
grad_fwd = v_out @ M
t1 = time.perf_counter()
u = v_out.copy()
for J in reversed(Js):
    u = u @ J  # left to right: carries one row
t2 = time.perf_counter()
print(f"\nchain of {len(Js)} layers, {n_in} inputs, scalar output: forward {1e3 * (t1 - t0):.1f} ms, reverse {1e3 * (t2 - t1):.2f} ms, same answer: {np.allclose(grad_fwd, u)}")

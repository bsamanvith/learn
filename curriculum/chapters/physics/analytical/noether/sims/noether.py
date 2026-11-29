"""Noether's theorem, checked numerically.

1. A particle in three 2-D potentials: rotation-invariant, x-translation-invariant, neither.
   Leapfrog conserves the matching momentum to round-off; RK4 conserves it only approximately.
2. A symmetry up to a boundary term: uniform gravity, translation in z gives p_z + m g t.
3. Galilean boosts give the centre-of-mass theorem: M x_cm - P t is constant.
4. Time dependence breaks energy conservation: a pendulum with a driven length.
5. Gradient flow and the rescaling symmetry of f(a b): a^2 - b^2, and its exact decay under GD.
6. Deep linear and ReLU networks: the balancedness invariants.
Run: python3 noether.py   (numpy only)
"""
import numpy as np

rng = np.random.default_rng(0)


def leapfrog(q, p, grad, h, n):
    """Kick-drift-kick; records synchronised (q, p) after every full step."""
    out = [(q.copy(), p.copy())]
    for _ in range(n):
        p = p - h / 2 * grad(q)
        q = q + h * p
        p = p - h / 2 * grad(q)
        out.append((q.copy(), p.copy()))
    return out


def rk4(q, p, grad, h, n):
    f = lambda z: np.concatenate([z[2:], -grad(z[:2])])
    z = np.concatenate([q, p]); out = [(q.copy(), p.copy())]
    for _ in range(n):
        k1 = f(z); k2 = f(z + h / 2 * k1); k3 = f(z + h / 2 * k2); k4 = f(z + h * k3)
        z = z + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
        out.append((z[:2].copy(), z[2:].copy()))
    return out


pots = {
    "central   V = r^2/2 + r^4/4      ": lambda q: q * (1 + q @ q),
    "x-free    V = y^2/2 + y^4/4      ": lambda q: np.array([0.0, q[1] + q[1] ** 3]),
    "neither   V = x^2/2 + 2y^2 + xy^2": lambda q: np.array([q[0] + q[1] ** 2, 4 * q[1] + 2 * q[0] * q[1]]),
}
print("1. Noether charges along trajectories, h = 0.05, 4000 steps (t = 200): max |change|")
print("                                        L_z leapfrog   L_z RK4      p_x leapfrog  p_x RK4")
q0, p0 = np.array([1.0, 0.0]), np.array([0.3, 0.8])
for name, g in pots.items():
    row = []
    for integ in (leapfrog, rk4):
        tr = integ(q0, p0, g, 0.05, 4000)
        Lz = np.array([q[0] * p[1] - q[1] * p[0] for q, p in tr]); px = np.array([p[0] for q, p in tr])
        row.append((np.max(abs(Lz - Lz[0])), np.max(abs(px - px[0]))))
    print(f"   {name}  {row[0][0]:.1e}      {row[1][0]:.1e}      {row[0][1]:.1e}       {row[1][1]:.1e}")

# 2. Uniform gravity: L = m zdot^2/2 - m g z changes by -m g eps under z -> z + eps, a total derivative.
m, gr = 2.0, 9.8
t = np.linspace(0, 3, 301); z = 5 + 4 * t - gr * t**2 / 2; pz = m * (4 - gr * t)
Q = pz + m * gr * t
print(f"\n2. Uniform gravity, m = {m}: p_z runs from {pz[0]:.1f} to {pz[-1]:.1f}, but p_z + m g t stays {Q.min():.3f} to {Q.max():.3f}")

# 3. Galilean boosts: two particles with a spring; G = M x_cm - P t.
m1, m2, k = 1.0, 3.0, 5.0
x = np.array([0.0, 1.5]); v = np.array([1.0, -0.2]); h = 1e-3; Gs = []; Ps = []
for i in range(20001):
    tt = i * h; M = m1 + m2; P = m1 * v[0] + m2 * v[1]; xcm = (m1 * x[0] + m2 * x[1]) / M
    Gs.append(M * xcm - P * tt); Ps.append(P)
    F = -k * (x[0] - x[1] - 1.0); a = np.array([F / m1, -F / m2])
    v = v + h * a
    x = x + h * v
Gs = np.array(Gs)
print(f"3. Two bodies on a spring, t = 0..20: P stays {min(Ps):.6f} to {max(Ps):.6f}; G = M x_cm - P t stays {Gs.min():.4f} to {Gs.max():.4f}, "
      f"while x_cm moves by {Ps[0] * 20 / (m1 + m2):.2f}")

# 4. Time dependence: a pendulum whose length is pumped, l(t) = 1 + 0.03 sin(2 w0 t). Energy is not conserved.
g0 = 9.8; w0 = np.sqrt(g0)
def lf(tt): return 1 + 0.03 * np.sin(2 * w0 * tt)
def ld(tt): return 0.06 * w0 * np.cos(2 * w0 * tt)
def rhs(tt, y):
    th, om = y
    return np.array([om, (-g0 * np.sin(th) - 2 * ld(tt) * om) / lf(tt)])
y = np.array([0.05, 0.0]); hh = 1e-3; Es = []; amp = []
for i in range(30001):
    tt = i * hh
    amp.append(abs(y[0]))
    if i % 1000 == 0:
        Es.append(0.5 * (ld(tt) ** 2 + (lf(tt) * y[1]) ** 2) - g0 * lf(tt) * np.cos(y[0]))
    k1 = rhs(tt, y); k2 = rhs(tt + hh / 2, y + hh / 2 * k1); k3 = rhs(tt + hh / 2, y + hh / 2 * k2); k4 = rhs(tt + hh, y + hh * k3)
    y = y + hh / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
amp = np.array(amp)
print(f"\n4. Pumped pendulum, l = 1 + 0.03 sin(2 w0 t), from 0.05 rad at rest: largest swing in the first 5 s {amp[:5000].max():.3f} rad, "
      f"in the last 5 s (t = 25..30) {amp[25000:].max():.3f} rad; energy per unit mass {Es[0]:.4f} -> {Es[-1]:.4f} J/kg "
      f"(the swing energy E + g l grows from {Es[0] + g0:.4f} to {Es[-1] + g0 * lf(30):.4f}): no time symmetry, no energy conservation")

# 5. Gradient flow on f(a, b) = (a b - 1)^2: the rescaling a -> s a, b -> b / s gives the invariant a^2 - b^2.
print("\n5. f(a, b) = (ab - 1)^2 from (a, b) = (2.0, 0.1): a^2 - b^2 starts at 3.99")
for eta in (1e-4, 1e-2, 0.05):
    a, b = 2.0, 0.1; D0 = a * a - b * b; worst = 0
    for _ in range(int(20 / eta)):
        gg = 2 * (a * b - 1)
        a, b = a - eta * gg * b, b - eta * gg * a
    print(f"   GD step {eta:<6}: after t = 20, a = {a:.3f}, b = {b:.3f}, ab = {a * b:.4f}, a^2 - b^2 = {a * a - b * b:.4f} "
          f"(change {(a * a - b * b) / D0 - 1:+.2e})")
a, b, eta = 2.0, 0.1, 0.05; gg = 2 * (a * b - 1); a2, b2 = a - eta * gg * b, b - eta * gg * a
print(f"   one GD step multiplies a^2 - b^2 by exactly 1 - eta^2 g^2: {(a2 * a2 - b2 * b2) / (a * a - b * b):.10f} vs {1 - eta**2 * gg**2:.10f}")

# 6. Deep linear network W2 W1 and a ReLU network: balancedness.
X = rng.normal(size=(5, 200)); Y = rng.normal(size=(3, 5)) @ X
W1 = rng.normal(size=(8, 5)) * 0.5; W2 = rng.normal(size=(3, 8)) * 0.5
B0 = W1 @ W1.T - W2.T @ W2; W10 = W1.copy(); eta = 1e-3
for _ in range(20000):
    R = (W2 @ W1 @ X - Y) / X.shape[1]
    G2 = R @ (W1 @ X).T; G1 = W2.T @ R @ X.T
    W1, W2 = W1 - eta * G1, W2 - eta * G2
loss = 0.5 * np.mean(np.sum((W2 @ W1 @ X - Y) ** 2, 0))
B = W1 @ W1.T - W2.T @ W2
print(f"\n6. Deep linear net (5 -> 8 -> 3), GD step 1e-3, 20,000 steps: loss {loss:.2e}; "
      f"|W1 W1^T - W2^T W2| changed by {np.linalg.norm(B - B0):.2e} (relative {np.linalg.norm(B - B0) / np.linalg.norm(B0):.1e}), while W1 itself moved by {np.linalg.norm(W1 - W10):.2f} (|W1| started at {np.linalg.norm(W10):.2f})")
Xr = rng.normal(size=(4, 300)); yr = np.sin(Xr[0]) + 0.5 * Xr[1] ** 2
Win = rng.normal(size=(16, 4)) * 0.7; aout = rng.normal(size=16) * 0.7
I0 = np.sum(Win**2, 1) - aout**2; N0 = np.sum(Win**2, 1); eta = 2e-3
for _ in range(20000):
    Hh = np.maximum(Win @ Xr, 0); r = (aout @ Hh - yr) / Xr.shape[1]
    ga = Hh @ r; gW = ((aout[:, None] * (Hh > 0)) * r) @ Xr.T
    Win, aout = Win - eta * gW, aout - eta * ga
I1 = np.sum(Win**2, 1) - aout**2
mse = np.mean((aout @ np.maximum(Win @ Xr, 0) - yr) ** 2)
print(f"   ReLU net (4 -> 16 -> 1), GD step 2e-3, 20,000 steps: mse {mse:.3f}; per unit |w_in|^2 - a^2 changed by at most {np.max(abs(I1 - I0)):.1e}, "
      f"while |w_in|^2 itself changed by up to {np.max(abs(np.sum(Win**2, 1) - N0)):.2f}")

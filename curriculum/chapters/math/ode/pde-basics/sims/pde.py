"""Heat, wave and Laplace equations: every number in the text, checked.

Run: python3 curriculum/chapters/math/ode/pde-basics/sims/pde.py
"""

import numpy as np

rng = np.random.default_rng(0)

# 1. Explicit finite differences for u_t = u_xx on [0, pi], u = 0 at both ends, u0 = x (pi - x).
#    Separation of variables: u = sum b_n e^{-n^2 t} sin(n x), b_n = 8 / (pi n^3) for odd n.
L = np.pi
def series(x, t, N=199):
    n = np.arange(1, N + 1, 2)
    return (8 / (np.pi * n[:, None] ** 3) * np.exp(-n[:, None] ** 2 * t) * np.sin(n[:, None] * x[None, :])).sum(0)

def explicit(r, M=50, t_end=0.5):
    x = np.linspace(0, L, M + 1); dx = x[1] - x[0]; dt = r * dx * dx
    u = x * (L - x); steps = int(round(t_end / dt))
    for _ in range(steps):
        u[1:-1] = u[1:-1] + r * (u[2:] - 2 * u[1:-1] + u[:-2])
    return x, u, steps * dt

for r in (0.4, 0.5, 0.52, 0.6):
    x, u, t = explicit(r)
    print(f"1. explicit scheme, r = dt/dx^2 = {r}: at t = {t:.3f}, max |u - series| = {np.max(np.abs(u - series(x, t))):.2e}")
print(f"   first coefficients b_1, b_3, b_5 = {8 / np.pi:.4f}, {8 / (27 * np.pi):.4f}, {8 / (125 * np.pi):.5f}; at t = 0.5 mode 3 has shrunk by e^-4.5 = {np.exp(-4.5):.4f}")

# 2. Smoothing: a square pulse's sine coefficients decay like 1/n; after time t they decay like e^{-n^2 t} / n.
n = np.arange(1, 400)
bsq = 2 / (np.pi * n) * (np.cos(n * np.pi / 3) - np.cos(2 * n * np.pi / 3))   # u0 = 1 on [pi/3, 2pi/3]
for t in (0, 0.001, 0.01, 0.1):
    c = np.abs(bsq * np.exp(-n ** 2 * t))
    print(f"2. square pulse at t = {t}: |b_n| for n = 1, 11, 101: {c[0]:.3f}, {c[10]:.2e}, {c[100]:.2e}")

# 3. Gibbs: partial sums of the square pulse overshoot by about 9% of the jump, however many terms.
x = np.linspace(0, L, 200001)
for N in (11, 101, 1001):
    nn = np.arange(1, N + 1)
    b = 2 / (np.pi * nn) * (np.cos(nn * np.pi / 3) - np.cos(2 * nn * np.pi / 3))
    S = np.zeros_like(x)
    for k in range(N):
        S += b[k] * np.sin(nn[k] * x)
    print(f"3. square pulse, {N} sine terms: max of partial sum {S.max():.4f} (Gibbs constant 1.0895)")

# 4. Heat kernel and Brownian motion: u(x, t) = E[u0(x + sqrt(2t) Z)] on the whole line; u0 = 1 on [-1, 1].
from math import erf
exact = lambda x, t: 0.5 * (erf((x + 1) / np.sqrt(4 * t)) - erf((x - 1) / np.sqrt(4 * t)))
Z = rng.normal(size=1_000_000)
for (x0, t) in ((0.0, 0.25), (1.0, 0.25), (2.0, 1.0)):
    mc = np.mean(np.abs(x0 + np.sqrt(2 * t) * Z) <= 1)
    print(f"4. heat on the line, u0 = 1 on [-1, 1]: u({x0}, {t}) exact {exact(x0, t):.4f}, Brownian Monte Carlo {mc:.4f}")

# 5. Maximum principle and energy decay for the heat equation (series solution, u0 = x(pi - x)).
xs = np.linspace(0, L, 2001)
for t in (0, 0.1, 0.5, 1.0):
    u = series(xs, t)
    E = np.trapezoid(u ** 2, xs)
    print(f"5. heat, t = {t}: max u = {u.max():.4f}, energy int u^2 = {E:.4f}")

# 6. Wave equation u_tt = u_xx on [0, 1] with fixed ends, leapfrog scheme; plucked string (triangle at x = 0.3).
def wave(courant, M=200, t_end=4.0):
    x = np.linspace(0, 1, M + 1); dx = x[1] - x[0]; dt = courant * dx
    u0 = np.where(x < 0.3, x / 0.3, (1 - x) / 0.7) * 0.1
    uprev = u0.copy(); u = u0.copy()
    u[1:-1] = u0[1:-1] + 0.5 * courant ** 2 * (u0[2:] - 2 * u0[1:-1] + u0[:-2])   # zero initial velocity
    energies = []
    steps = int(round(t_end / dt))
    for k in range(1, steps):
        un = np.zeros_like(u)
        un[1:-1] = 2 * u[1:-1] - uprev[1:-1] + courant ** 2 * (u[2:] - 2 * u[1:-1] + u[:-2])
        ut = (un - uprev) / (2 * dt); ux = np.diff(u) / dx
        energies.append(0.5 * np.sum(ut[1:-1] ** 2) * dx + 0.5 * np.sum(ux ** 2) * dx)
        uprev, u = u, un
        if not np.all(np.isfinite(u)) or np.abs(u).max() > 1e6:
            return x, u, energies, k * dt, False
    return x, u, energies, steps * dt, True

for cr in (0.5, 1.0, 1.01):
    x, u, en, t, ok = wave(cr)
    if ok:
        u0 = np.where(x < 0.3, x / 0.3, (1 - x) / 0.7) * 0.1
        print(f"6. wave, Courant number {cr}: t = {t:.2f} (two periods): max |u - u0| = {np.max(np.abs(u - u0)):.2e}; energy drift {(max(en) - min(en)) / en[0]:.2e}")
    else:
        print(f"6. wave, Courant number {cr}: blew up by t = {t:.2f}")

# 7. Laplace on the unit square: u = sin(pi x) on the top edge, 0 elsewhere. Exact sin(pi x) sinh(pi y) / sinh(pi).
for M in (16, 32):
    h = 1 / M; xg = np.linspace(0, 1, M + 1)
    U = np.zeros((M + 1, M + 1)); U[-1, :] = np.sin(np.pi * xg)
    it = 0
    while True:
        Un = U.copy()
        Un[1:-1, 1:-1] = 0.25 * (U[2:, 1:-1] + U[:-2, 1:-1] + U[1:-1, 2:] + U[1:-1, :-2])
        it += 1
        if np.max(np.abs(Un - U)) < 1e-10:
            U = Un; break
        U = Un
    X, Y = np.meshgrid(xg, xg)
    ex = np.sin(np.pi * X) * np.sinh(np.pi * Y) / np.sinh(np.pi)
    print(f"7. Laplace, Jacobi on a {M}x{M} grid: {it} iterations; max error vs exact {np.max(np.abs(U - ex)):.2e}; u(1/2, 1/2) = {U[M // 2, M // 2]:.5f} (exact {np.sinh(np.pi / 2) / np.sinh(np.pi):.5f})")

# 8. Mean-value property: the exact harmonic function's average over a circle equals its centre value.
th = np.linspace(0, 2 * np.pi, 100001)[:-1]
f = lambda x, y: np.sin(np.pi * x) * np.sinh(np.pi * y) / np.sinh(np.pi)
cx, cy, rr = 0.5, 0.5, 0.3
print(f"8. mean over circle r = 0.3 around (0.5, 0.5): {f(cx + rr * np.cos(th), cy + rr * np.sin(th)).mean():.6f}; centre value {f(cx, cy):.6f}")

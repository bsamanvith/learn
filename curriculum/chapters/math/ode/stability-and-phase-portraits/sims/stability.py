"""Stability and phase portraits: every number in the text, checked.

Run: python3 curriculum/chapters/math/ode/stability-and-phase-portraits/sims/stability.py
"""

import numpy as np


def rk4(f, x, h):
    k1 = f(x); k2 = f(x + h / 2 * k1); k3 = f(x + h / 2 * k2); k4 = f(x + h * k3)
    return x + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)


def classify(J):
    tr, det = np.trace(J), np.linalg.det(J)
    disc = tr ** 2 - 4 * det
    if det < 0: kind = "saddle"
    elif abs(tr) < 1e-12: kind = "centre (linear)"
    elif disc < 0: kind = "stable spiral" if tr < 0 else "unstable spiral"
    else: kind = "stable node" if tr < 0 else "unstable node"
    return tr, det, kind


# 1. The damped pendulum th'' + gamma th' + sin th = 0 at gamma = 0.5: linearise at both fixed points.
gamma = 0.5
for th0 in (0.0, np.pi):
    J = np.array([[0, 1], [-np.cos(th0), -gamma]])
    tr, det, kind = classify(J)
    print(f"1. pendulum fixed point ({th0:.4f}, 0): trace {tr:.2f}, det {det:.2f}, eigenvalues {np.round(np.linalg.eigvals(J), 4)}: {kind}")

# 2. Energy is a Lyapunov function: E = th'^2/2 + 1 - cos th, dE/dt = -gamma th'^2.
f_pend = lambda z: np.array([z[1], -np.sin(z[0]) - gamma * z[1]])
z = np.array([2.5, 0.0]); h = 0.01; E = lambda z: z[1] ** 2 / 2 + 1 - np.cos(z[0])
Es = [E(z)]
for _ in range(3000):
    z = rk4(f_pend, z, h); Es.append(E(z))
Es = np.array(Es)
print(f"2. from (2.5, 0): E falls from {Es[0]:.4f} to {Es[-1]:.2e} by t = 30; largest increase over any step {np.max(np.diff(Es)):.1e} (never positive beyond rounding)")
print(f"   final state {np.round(z, 5)}: the spiral sink at the origin")

# 3. Van der Pol x'' - mu (1 - x^2) x' + x = 0: the origin's type, and the limit cycle's amplitude and period.
def vdp(mu):
    return lambda z: np.array([z[1], mu * (1 - z[0] ** 2) * z[1] - z[0]])
for mu in (-0.5, 0.1, 1.0, 5.0):
    J = np.array([[0, 1], [-1, mu]])
    _, _, kind = classify(J)
    if mu <= 0:
        print(f"3. mu = {mu}: origin is a {kind}; no cycle"); continue
    f = vdp(mu); z = np.array([0.5, 0.0]); h = 0.002 if mu < 3 else 0.001
    for _ in range(int(200 / h)): z = rk4(f, z, h)
    # measure amplitude and period from upward zero crossings of x
    t, crossings, amp, prev = 0.0, [], 0.0, z.copy()
    while len(crossings) < 4:
        z = rk4(f, z, h); t += h; amp = max(amp, abs(z[0]))
        if prev[0] < 0 <= z[0]:
            crossings.append(t - h * z[0] / (z[0] - prev[0]))
        prev = z.copy()
    T = np.mean(np.diff(crossings))
    approx = f", relaxation estimate (3 - 2 ln 2) mu = {(3 - 2 * np.log(2)) * mu:.2f}" if mu >= 3 else ""
    print(f"3. mu = {mu}: origin is an {kind}; limit cycle amplitude {amp:.4f}, period {T:.3f} (small-mu: 2, 2 pi = {2 * np.pi:.3f}{approx})")

# 4. Hopf normal form r' = mu r - r^3: the cycle radius sqrt(mu).
for mu in (0.04, 0.25, 1.0):
    f = lambda z: np.array([mu * z[0] - z[1] - z[0] * (z[0] ** 2 + z[1] ** 2), z[0] + mu * z[1] - z[1] * (z[0] ** 2 + z[1] ** 2)])
    z = np.array([0.01, 0.0])
    for _ in range(20000): z = rk4(f, z, 0.01)
    print(f"4. Hopf normal form, mu = {mu}: settled radius {np.hypot(*z):.4f}, sqrt(mu) = {np.sqrt(mu):.4f}")

# 5. A bilinear game min_x max_y xy: the flow is a centre; simultaneous GDA spirals out, alternating GDA stays bounded, extragradient converges.
eta, steps = 0.1, 100
p = np.array([1.0, 0.0])
sim = p.copy(); alt = p.copy(); eg = p.copy()
for _ in range(steps):
    sim = np.array([sim[0] - eta * sim[1], sim[1] + eta * sim[0]])
    x = alt[0] - eta * alt[1]; alt = np.array([x, alt[1] + eta * x])
    half = np.array([eg[0] - eta * eg[1], eg[1] + eta * eg[0]])
    eg = np.array([eg[0] - eta * half[1], eg[1] + eta * half[0]])
print(f"5. min_x max_y xy, eta = {eta}, {steps} steps from (1, 0): simultaneous GDA radius {np.hypot(*sim):.4f} (theory (1 + eta^2)^(k/2) = {(1 + eta ** 2) ** (steps / 2):.4f}),"
      f" alternating {np.hypot(*alt):.4f}, extragradient {np.hypot(*eg):.4f} (theory (1 - eta^2 + eta^4)^(k/2) = {np.sqrt(1 - eta ** 2 + eta ** 4) ** steps:.4f})")

# 6. Lorenz: fixed points, their stability at rho = 28, and the largest Lyapunov exponent.
s, rho, b = 10.0, 28.0, 8 / 3
lor = lambda z: np.array([s * (z[1] - z[0]), z[0] * (rho - z[2]) - z[1], z[0] * z[1] - b * z[2]])
c = np.sqrt(b * (rho - 1))
for name, P in (("origin", np.zeros(3)), ("C+", np.array([c, c, rho - 1]))):
    J = np.array([[-s, s, 0], [rho - P[2], -1, -P[0]], [P[1], P[0], -b]])
    print(f"6. Lorenz {name} {np.round(P, 3)}: eigenvalues {np.round(np.linalg.eigvals(J), 4)}")
print(f"   C+ loses stability at rho_H = s (s + b + 3)/(s - b - 1) = {s * (s + b + 3) / (s - b - 1):.3f}")
z = np.array([1.0, 1.0, 1.0]); h = 0.005
for _ in range(4000): z = rk4(lor, z, h)
d0 = 1e-9; w = z + np.array([d0, 0, 0]); acc = 0.0; T = 0.0
for i in range(200_000):
    z = rk4(lor, z, h); w = rk4(lor, w, h); T += h
    if (i + 1) % 20 == 0:
        d = np.linalg.norm(w - z); acc += np.log(d / d0); w = z + (w - z) * d0 / d
print(f"   largest Lyapunov exponent over t = {T:.0f}: {acc / T:.3f} (literature value about 0.906)")
z = np.array([1.0, 1.0, 1.0]); w = z + np.array([1e-9, 0, 0]); t = 0.0
while np.linalg.norm(w - z) < 1.0:
    z = rk4(lor, z, h); w = rk4(lor, w, h); t += h
print(f"   two starts 1e-9 apart differ by 1 at t = {t:.1f}; ln(1e9)/0.906 = {np.log(1e9) / 0.906:.1f}")

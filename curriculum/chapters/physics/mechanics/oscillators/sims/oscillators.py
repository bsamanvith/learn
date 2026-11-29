"""Oscillators: every number in the text, recomputed.

Run: python3 curriculum/chapters/physics/mechanics/oscillators/sims/oscillators.py
"""

from math import atan2, exp, log, pi, sqrt
import numpy as np

# 1. Simple harmonic motion: a 0.5 kg mass on a 200 N/m spring.
m, k = 0.5, 200.0
w0 = sqrt(k / m)
print(f"mass-spring: omega = {w0:.2f} rad/s, f = {w0 / (2 * pi):.3f} Hz, T = {2 * pi / w0:.4f} s")
print(f"pendulum 1 m: T = {2 * pi * sqrt(1 / 9.81):.4f} s; for T = 2 s, L = {9.81 / pi**2:.4f} m")

# 2. Damping: x'' + 2 zeta w x' + w^2 x = 0. Roots, Q, decay.
for zeta in (0.05, 0.5, 1.0, 2.0):
    r = np.roots([1, 2 * zeta, 1])
    print(f"zeta = {zeta}: roots {np.round(r, 4)}, slowest decay rate {-max(r.real):.4f} (units of omega)" + (f", Q = {1 / (2 * zeta):.1f}, ringing period {2 * pi / sqrt(1 - zeta**2):.4f}" if zeta < 1 else ""))
z = 0.05
print(f"zeta = 0.05: amplitude falls by e^(-2 pi zeta / sqrt(1 - zeta^2)) = {exp(-2 * pi * z / sqrt(1 - z * z)):.4f} per cycle; energy by {exp(-4 * pi * z / sqrt(1 - z * z)):.4f}; 1 - 2 pi / Q = {1 - 2 * pi * 2 * z:.4f}")
# fastest return to rest from x0 = 1, v0 = 0: time to |x| < 0.01, scanning zeta
def settle(zeta, tol=0.01, dt=1e-3, T=40):
    x, v, t, last = 1.0, 0.0, 0.0, 0.0
    while t < T:
        a = -2 * zeta * v - x
        v += a * dt; x += v * dt; t += dt
        if abs(x) >= tol: last = t
    return last
best = min((settle(z), z) for z in np.arange(0.3, 1.5, 0.01))
print(f"settling time to 1%: zeta = 1 gives {settle(1.0):.3f}, best zeta = {best[1]:.2f} gives {best[0]:.3f}, zeta = 0.1 gives {settle(0.1):.3f}, zeta = 3 gives {settle(3.0):.3f} (units of 1/omega)")

# 3. Driven: steady-state amplitude A(W) = (F/m) / sqrt((w^2 - W^2)^2 + (2 zeta w W)^2), w = 1.
def amp(W, zeta):
    return 1 / sqrt((1 - W * W) ** 2 + (2 * zeta * W) ** 2)
for zeta in (0.05, 0.2, 0.5):
    Wr = sqrt(1 - 2 * zeta**2) if zeta < 1 / sqrt(2) else 0
    print(f"zeta = {zeta}: peak at W = {Wr:.4f}, peak amplitude {amp(Wr, zeta):.3f} (formula 1/(2 zeta sqrt(1 - zeta^2)) = {1 / (2 * zeta * sqrt(1 - zeta**2)):.3f}), static {amp(0, zeta):.0f}")
z = 0.05
Ws = np.linspace(0.8, 1.2, 400001); A2 = 1 / ((1 - Ws**2) ** 2 + (2 * z * Ws) ** 2)
half = Ws[A2 >= A2.max() / 2]
print(f"zeta = 0.05: half-power width {half[-1] - half[0]:.4f} vs 1/Q = {2 * z:.4f}")
print(f"phase lag at resonance W = 1: {atan2(2 * z, 0) * 180 / pi:.1f} deg")

# 4. Coupled: two masses (m = 1), wall springs k = 1, coupling spring kc.
for kc in (0.05, 0.2, 1.0):
    K = np.array([[1 + kc, -kc], [-kc, 1 + kc]])
    lam, V = np.linalg.eigh(K)
    w1, w2 = np.sqrt(lam)
    print(f"coupling {kc}: normal modes omega = {w1:.4f} (in phase, {np.round(V[:, 0], 3)}), {w2:.4f} (out of phase); energy-transfer period 2 pi/(w2 - w1) = {2 * pi / (w2 - w1):.2f}")

# 5. Heavy ball (Polyak momentum) vs gradient descent on a quadratic with eigenvalues in [mu, L].
mu, L = 1.0, 100.0
kap = L / mu
gd_rate = (kap - 1) / (kap + 1)
hb_beta = ((sqrt(kap) - 1) / (sqrt(kap) + 1)) ** 2
hb_eta = 4 / (sqrt(L) + sqrt(mu)) ** 2
hb_rate = sqrt(hb_beta)
print(f"kappa = {kap:.0f}: GD best rate {gd_rate:.4f} -> {log(1e-6) / log(gd_rate):.0f} steps to 1e-6; heavy ball eta = {hb_eta:.5f}, beta = {hb_beta:.4f}, rate {hb_rate:.4f} -> {log(1e-6) / log(hb_rate):.0f} steps")
# check the heavy-ball rate numerically: spectral radius of the 2x2 iteration for each eigenvalue
def hb_radius(lam, eta, beta):
    Tm = np.array([[1 + beta - eta * lam, -beta], [1, 0]])
    return max(abs(np.linalg.eigvals(Tm)))
print(f"  heavy-ball spectral radius at mu, mid, L: {hb_radius(mu, hb_eta, hb_beta):.4f}, {hb_radius(50, hb_eta, hb_beta):.4f}, {hb_radius(L, hb_eta, hb_beta):.4f}")
# simulate both on f = (x^2 + 100 y^2)/2 from (1, 1)
def run(eta, beta, n):
    x = np.array([1.0, 1.0]); xp = x.copy(); D = np.array([mu, L])
    for i in range(n):
        xn = x - eta * D * x + beta * (x - xp); xp, x = x, xn
        if np.linalg.norm(x) < 1e-6: return i + 1
    return n
print(f"  simulated steps to |x| < 1e-6: GD (eta = 2/(mu + L)) {run(2 / (mu + L), 0, 5000)}, heavy ball {run(hb_eta, hb_beta, 5000)}")

# 6. Anharmonic: the pendulum's frequency shift, w(A) ~ w0 (1 - A^2/16).
for A in (0.2, 0.5, 1.0):
    # exact via AGM
    a, b = 1.0, sqrt(1 - np.sin(A / 2) ** 2)
    for _ in range(30):
        a, b = (a + b) / 2, sqrt(a * b)
    ratio = a  # w/w0 = pi / (2K) = AGM
    print(f"pendulum amplitude {A} rad: w/w0 = {ratio:.5f}, approximation 1 - A^2/16 = {1 - A * A / 16:.5f}")

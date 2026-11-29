"""Energy, work and momentum: every number in the text, recomputed.

Run: python3 curriculum/chapters/physics/mechanics/energy-and-momentum/sims/energy.py
"""

from math import cos, pi, sin, sqrt
import numpy as np


def ellipk(m):
    """Complete elliptic integral K with parameter m = k^2, by the arithmetic-geometric mean."""
    a, b = 1.0, sqrt(1 - m)
    for _ in range(40):
        a, b = (a + b) / 2, sqrt(a * b)
    return pi / (2 * a)


def turning_integral(f, a, b, n=200000):
    """Integral of f(x) from a to b where f blows up like 1/sqrt at both ends: substitute x = c + h sin(phi)."""
    c, h = (a + b) / 2, (b - a) / 2
    phi = -pi / 2 + (np.arange(n) + 0.5) * pi / n
    x = c + h * np.sin(phi)
    return float(np.sum(f(x) * h * np.cos(phi)) * pi / n)

g = 9.81

# 1. Work along two paths from A = (0, 0) to B = (1, 1).
def line_integral(F, path, n=20000):
    t = np.linspace(0, 1, n + 1)
    pts = np.array([path(s) for s in t])
    mid = 0.5 * (pts[1:] + pts[:-1]); d = pts[1:] - pts[:-1]
    return sum(np.dot(F(*m), dd) for m, dd in zip(mid, d))
cons = lambda x, y: np.array([-2 * x, -1.0 - 2 * y])          # F = -grad(x^2 + y^2 + y)
swirl = lambda x, y: np.array([-y, x])                        # curl 2
straight = lambda s: np.array([s, s])
corner = lambda s: np.array([2 * s, 0.0]) if s < 0.5 else np.array([1.0, 2 * s - 1])
for name, F in [("conservative", cons), ("swirl", swirl)]:
    print(f"{name}: straight {line_integral(F, straight):.4f}, via (1,0) {line_integral(F, corner):.4f}")
print("  conservative: -[U(B) - U(A)] with U = x^2 + y^2 + y:", -(1 + 1 + 1))
print("  swirl: the difference is the loop integral around the triangle, curl x area = 2 x 1/2 =", 1.0)

# 2. Collisions in 1-D: m1 = 1 kg at 4 m/s hits m2 = 3 kg at rest.
def collide(m1, m2, u1, u2, e):
    P = m1 * u1 + m2 * u2; vcm = P / (m1 + m2)
    v1 = vcm - e * (u1 - vcm) * 1; v2 = vcm - e * (u2 - vcm)
    return v1, v2
for e in (1.0, 0.5, 0.0):
    v1, v2 = collide(1, 3, 4, 0, e)
    ke0 = 0.5 * 16; ke1 = 0.5 * v1**2 + 0.5 * 3 * v2**2
    print(f"e = {e}: v1 = {v1:.3f}, v2 = {v2:.3f}, momentum {v1 + 3 * v2:.3f}, KE {ke0:.3f} -> {ke1:.3f} (lost {ke0 - ke1:.3f}); KE of CM motion {0.5 * 4 * 1.0**2:.3f}")
v1, v2 = collide(1, 1, 4, 0, 1)
print(f"equal masses, elastic: v1 = {v1}, v2 = {v2}")
v1, v2 = collide(1, 1000, 4, 0, 1)
print(f"ball on a wall (m2/m1 = 1000): v1 = {v1:.4f}")

# 3. Ballistic pendulum: bullet 10 g at v into 2 kg block, rises h.
m, M, h = 0.010, 2.0, 0.10
V = sqrt(2 * g * h); v = (m + M) / m * V
print(f"ballistic pendulum, rise {h} m: block speed {V:.3f} m/s, bullet speed {v:.0f} m/s, KE kept {0.5 * (m + M) * V**2 / (0.5 * m * v**2) * 100:.2f}%")

# 4. Escape velocity and orbital speed at Earth's surface.
GM, R = 3.986e14, 6.371e6
print(f"escape velocity {sqrt(2 * GM / R) / 1000:.2f} km/s; circular orbit at the surface {sqrt(GM / R) / 1000:.2f} km/s")

# 5. Period from the energy integral: pendulum of length 1 m at large amplitude.
L = 1.0
T0 = 2 * pi * sqrt(L / g)
for deg in (10, 45, 90, 170):
    th0 = deg * pi / 180
    # T = 4 sqrt(L/g) K(k), k = sin(th0/2) (scipy uses parameter m = k^2)
    T = 4 * sqrt(L / g) * ellipk(sin(th0 / 2) ** 2)
    Tq = 2 * turning_integral(lambda th: 1 / np.sqrt(2 * g / L * (np.cos(th) - cos(th0))), -th0, th0)
    print(f"pendulum amplitude {deg} deg: T = {T:.4f} s (quadrature {Tq:.4f}), small-angle {T0:.4f}, ratio {T / T0:.4f}")

# 6. Small oscillations: U = (x^2 - 1)^2 has U'' = 8 at x = +-1, so omega = sqrt(8) for m = 1.
print(f"double well, small oscillations at the bottom: omega = {sqrt(8):.4f}, period {2 * pi / sqrt(8):.4f}")
# exact period at energy E = 0.5 (inside one well): turning points where (x^2 - 1)^2 = E
E = 0.5
a, b = sqrt(1 - sqrt(E)), sqrt(1 + sqrt(E))
Tq = 2 * turning_integral(lambda x: 1 / np.sqrt(2 * (E - (x * x - 1) ** 2)), a, b)
print(f"  at E = {E}: turning points {a:.4f}, {b:.4f}, period {Tq:.4f}")
E = 1.2
c = sqrt(1 + sqrt(E))
Tq = 2 * turning_integral(lambda x: 1 / np.sqrt(2 * (E - (x * x - 1) ** 2)), -c, c)
print(f"  at E = {E} (above the barrier): turning points +-{c:.4f}, period {Tq:.4f}")

# 7. Centre of mass: a 60 kg person walks 4 m along a 120 kg boat; the boat moves back.
mp, mb, d = 60, 120, 4
print(f"boat moves {mp * d / (mp + mb):.3f} m back; person moves {mb * d / (mp + mb):.3f} m relative to the shore")

# 8. Power: a 1200 kg car climbing a 5% grade at 25 m/s.
P = 1200 * g * 0.05 / sqrt(1 + 0.05**2) * 25
print(f"power to climb a 5% grade at 25 m/s: {P / 1000:.1f} kW")

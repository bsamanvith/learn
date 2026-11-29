"""Kinematics and Newton's laws: every number in the text, recomputed.

Run: python3 curriculum/chapters/physics/mechanics/kinematics-and-newton/sims/newton.py
"""

from math import atan, cos, cosh, degrees, exp, log, pi, radians, sin, sqrt, tan, tanh
import numpy as np

g = 9.81

# 1. Constant acceleration: braking car.
v0, a = 27.8, -7.0   # 100 km/h, firm braking
t_stop = -v0 / a
d_stop = -v0**2 / (2 * a)
print(f"braking from {v0} m/s at {a} m/s^2: stops in {t_stop:.2f} s over {d_stop:.1f} m")
print(f"  with 1.5 s reaction time: total {d_stop + 1.5 * v0:.1f} m")

# 2. Projectile without drag: range and max height.
def range_nodrag(v, th):
    return v**2 * sin(2 * th) / g
for deg in (30, 45, 60):
    print(f"no drag, v = 30 m/s at {deg} deg: range {range_nodrag(30, radians(deg)):.1f} m, height {(30 * sin(radians(deg)))**2 / (2 * g):.1f} m")

# 3. Terminal velocities, quadratic drag F = k v^2 with k = 1/2 rho Cd A.
rho = 1.2
def vt(m, d, cd):
    A = pi * (d / 2) ** 2
    k = 0.5 * rho * cd * A
    return sqrt(m * g / k), k
for name, m, d, cd in [("baseball", 0.145, 0.074, 0.35), ("ping-pong ball", 0.0027, 0.040, 0.47), ("raindrop 2 mm", 1000 * pi / 6 * 0.002**3, 0.002, 0.5)]:
    v, k = vt(m, d, cd)
    print(f"terminal speed of a {name}: {v:.1f} m/s (k = {k:.3g} kg/m)")

# 4. Quadratic drag fall from rest: v = vt tanh(g t / vt), x = vt^2/g ln cosh(g t / vt).
v_t = vt(0.145, 0.074, 0.35)[0]
for t in (1, 2, 4, 8):
    print(f"baseball dropped, t = {t}: v = {v_t * tanh(g * t / v_t):.2f} m/s (free fall {g * t:.1f}), fallen {v_t**2 / g * log(cosh(g * t / v_t)):.1f} m (free fall {0.5 * g * t * t:.1f})")
t95 = v_t / g * np.arctanh(0.95)
print(f"  reaches 95% of terminal speed after {t95:.2f} s")

# 5. Projectile with quadratic drag: integrate numerically (RK4) and find the best angle.
def fly(v, th, k_over_m, dt=1e-3):
    s = np.array([0.0, 0.0, v * cos(th), v * sin(th)])
    def f(s):
        vx, vy = s[2], s[3]; sp = sqrt(vx * vx + vy * vy)
        return np.array([vx, vy, -k_over_m * sp * vx, -g - k_over_m * sp * vy])
    hmax = 0.0
    while True:
        k1 = f(s); k2 = f(s + dt / 2 * k1); k3 = f(s + dt / 2 * k2); k4 = f(s + dt * k3)
        n = s + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
        hmax = max(hmax, n[1])
        if n[1] < 0:
            frac = s[1] / (s[1] - n[1])
            return s[0] + frac * (n[0] - s[0]), hmax
        s = n
km = vt(0.145, 0.074, 0.35)[1] / 0.145
for v in (30, 45):
    best = max(((fly(v, radians(d), km)[0], d) for d in range(20, 61)))
    r45 = fly(v, radians(45), km)[0]
    print(f"baseball at {v} m/s: range at 45 deg {r45:.1f} m (vacuum {range_nodrag(v, radians(45)):.1f}); best angle {best[1]} deg, range {best[0]:.1f} m")

# 6. Incline with friction.
for th, mus, muk in [(20, 0.5, 0.4), (30, 0.5, 0.4), (40, 0.5, 0.4)]:
    T = radians(th)
    if tan(T) <= mus:
        print(f"incline {th} deg, mu_s {mus}: block stays (tan = {tan(T):.3f})")
    else:
        print(f"incline {th} deg, mu_k {muk}: slides with a = g(sin - mu cos) = {g * (sin(T) - muk * cos(T)):.2f} m/s^2")
print(f"critical angle for mu_s = 0.5: {degrees(atan(0.5)):.1f} deg")

# 7. Atwood machine: masses 3 and 2 kg.
m1, m2 = 3.0, 2.0
print(f"Atwood 3 kg / 2 kg: a = {(m1 - m2) / (m1 + m2) * g:.3f} m/s^2, tension {2 * m1 * m2 / (m1 + m2) * g:.2f} N")

# 8. Linear drag: v(t) = vt (1 - e^{-t/tau}); at t = tau, 63.2%.
print(f"linear drag: v(tau)/vt = {1 - exp(-1):.3f}, v(3 tau)/vt = {1 - exp(-3):.3f}")

# 9. Rotating frames: Coriolis deflection of a dropped object at the equator, and a ball on a carousel.
Om = 7.292e-5
h = 100.0
t = sqrt(2 * h / g)
print(f"drop from {h} m at the equator: eastward deflection (1/3) Om g t^3 = {Om * g * t**3 / 3 * 1000:.1f} mm")
w, R, u = 1.0, 3.0, 3.0   # carousel 1 rad/s, ball rolled from centre at 3 m/s
tc = R / u
print(f"carousel: ball reaches the rim after {tc:.2f} s; carousel turned {degrees(w * tc):.1f} deg, so the rider sees it land {w * tc * R:.2f} m of arc 'behind'")
print(f"centrifugal acceleration at the equator: {Om**2 * 6.371e6:.4f} m/s^2 ({Om**2 * 6.371e6 / g * 100:.2f}% of g)")

# 10. Euler vs exact for free fall: the global error of explicit Euler is O(dt).
for dt in (0.1, 0.01, 0.001):
    x = v = 0.0
    for _ in range(int(round(2 / dt))):
        x += v * dt; v -= g * dt
    print(f"Euler dt = {dt}: x(2) = {x:.4f} vs exact {-0.5 * g * 4:.4f}, error {x + 2 * g:.4f}")

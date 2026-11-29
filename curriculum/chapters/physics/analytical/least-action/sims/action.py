"""The principle of least action: every number in the text, recomputed.

Run: python3 curriculum/chapters/physics/analytical/least-action/sims/action.py
"""

from math import asin, cos, pi, sin, sqrt
import numpy as np

g = 9.81


def action(path, L, T, n=20000):
    """S = integral of L(q, qdot, t) dt by the midpoint rule, with qdot by central differences."""
    t = np.linspace(0, T, n + 1)
    q = path(t)
    tm = 0.5 * (t[1:] + t[:-1]); qm = 0.5 * (q[1:] + q[:-1]); qd = np.diff(q) / np.diff(t)
    return float(np.sum(L(qm, qd, tm) * np.diff(t)))


# 1. A ball thrown up and caught at the same height after T = 2 s (m = 1).
T = 2.0
true = lambda t: 0.5 * g * t * (T - t)          # y(0) = y(T) = 0
Lf = lambda q, qd, t: 0.5 * qd**2 - g * q
S0 = action(true, Lf, T)
print(f"free fall, T = {T}: action of the true path {S0:.4f} (exact -g^2 T^3/24 = {-g**2 * T**3 / 24:.4f})")
for a in (-2, -1, -0.5, 0.5, 1, 2):
    Sa = action(lambda t: true(t) + a * np.sin(pi * t / T), Lf, T)
    print(f"  add {a:+} sin(pi t/T): S - S0 = {Sa - S0:.4f}; predicted m a^2 pi^2/(4T) = {a * a * pi**2 / (4 * T):.4f}")
Sb = action(lambda t: true(t) + 1.0 * np.sin(2 * pi * t / T), Lf, T)
print(f"  add sin(2 pi t/T): S - S0 = {Sb - S0:.4f}; predicted pi^2/T = {pi**2 / T:.4f}")
# a 'wrong' path: constant speed up then down (a tent) with the same endpoints and peak
tent = lambda t: np.where(t < T / 2, g * T / 4 * t, g * T / 4 * (T - t))
print(f"  tent path with the same peak: S - S0 = {action(tent, Lf, T) - S0:.4f}")

# 2. Harmonic oscillator (omega = 1): the true path is a minimum only for T < pi.
Lo = lambda q, qd, t: 0.5 * qd**2 - 0.5 * q**2
for T in (2.0, 3.0, 4.0):
    # second variation along eta = sin(pi t/T): (1/2) int (eta'^2 - eta^2) = (T/4)((pi/T)^2 - 1)
    d2 = action(lambda t: np.sin(pi * t / T), Lo, T)
    print(f"oscillator T = {T}: second variation along sin(pi t/T) = {d2:.4f} (predicted {(T / 4) * ((pi / T) ** 2 - 1):.4f}) -> {'minimum' if d2 > 0 else 'saddle: not a minimum'}")

# 3. Brachistochrone from (0, 0) to (pi, 2) (y measured downward), r = 1.
def descent_time(xs, ys):
    # time along a polyline from rest: dt = ds / v, v = sqrt(2 g y) at the segment midpoint (exact average handled finely)
    t = 0.0
    for i in range(len(xs) - 1):
        ds = sqrt((xs[i + 1] - xs[i]) ** 2 + (ys[i + 1] - ys[i]) ** 2)
        y0, y1 = ys[i], ys[i + 1]
        # exact time for uniform acceleration along a straight segment between depths y0, y1
        v0, v1 = sqrt(2 * g * y0), sqrt(2 * g * y1)
        t += 2 * ds / (v0 + v1) if v0 + v1 > 0 else 0
    return t
th = np.linspace(0, pi, 200001)
cx, cy = th - np.sin(th), 1 - np.cos(th)
print(f"brachistochrone to (pi, 2): cycloid {descent_time(cx, cy):.4f} s (exact pi sqrt(r/g) = {pi * sqrt(1 / g):.4f})")
s = np.linspace(0, 1, 200001)
print(f"  straight line {descent_time(pi * s, 2 * s):.4f} s (exact sqrt(2 L / (g sin a)) = {sqrt(2 * sqrt(pi**2 + 4) / (g * 2 / sqrt(pi**2 + 4))):.4f})")
for p in (0.3, 0.5, 0.7):
    print(f"  power curve y = 2 (x/pi)^{p}: {descent_time(pi * s, 2 * s**p):.4f} s")
# circle through both points with a vertical tangent at the start: centre (R, 0), R = (pi^2 + 4)/(2 pi)
R = (pi**2 + 4) / (2 * pi)
phi_end = pi - asin(2 / R)   # past the quarter circle: the arc dips below y = 2 and climbs back
ph = np.linspace(0, phi_end, 200001)
print(f"  circular arc (vertical start), R = {R:.4f}: {descent_time(R - R * np.cos(ph), R * np.sin(ph)):.4f} s")

# 4. Snell's law from Fermat: light from (0, 1) to (2, -1) crossing y = 0, speeds 1 above and 1/1.5 below.
xs = np.linspace(0, 2, 2000001)
tt = np.sqrt(xs**2 + 1) / 1.0 + np.sqrt((2 - xs) ** 2 + 1) * 1.5
x = xs[np.argmin(tt)]
s1 = x / sqrt(x * x + 1); s2 = (2 - x) / sqrt((2 - x) ** 2 + 1)
print(f"Fermat: crossing at x = {x:.5f}; sin(i)/sin(r) = {s1 / s2:.5f} (n = 1.5)")

# 5. Euler-Lagrange for the pendulum: L = 1/2 m l^2 thdot^2 + m g l cos th -> thddot = -(g/l) sin th. Check numerically
#    that the true solution makes the discrete action stationary (discrete Euler-Lagrange residual ~ 0).
l, n, Tp = 1.0, 2000, 1.5
h = Tp / n
# integrate the pendulum with RK4 from th0 = 1, w0 = 0
def f(y): return np.array([y[1], -g / l * sin(y[0])])
y = np.array([1.0, 0.0]); traj = [y[0]]
for _ in range(n):
    k1 = f(y); k2 = f(y + h / 2 * k1); k3 = f(y + h / 2 * k2); k4 = f(y + h * k3)
    y = y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); traj.append(y[0])
q = np.array(traj)
# discrete action S_d = sum h [ (q_{k+1}-q_k)^2/(2h^2) + (g/l) cos(q_k) ]; dS/dq_k for interior k:
grad = (2 * q[1:-1] - q[:-2] - q[2:]) / h - h * g / l * np.sin(q[1:-1])
print(f"pendulum: max |dS_d/dq_k| on the true path {np.max(np.abs(grad)):.2e} (vs {np.max(np.abs((2 * q[1:-1] - q[:-2] - q[2:]) / h)):.2e} for the kinetic part alone)")

# 6. Mean-field variational inference as a calculus-of-variations problem: q*(x) for a 2-D Gaussian
#    p = N(0, Sigma), Sigma = [[1, .9], [.9, 1]]: q_i = N(0, 1/Lambda_ii) with Lambda = Sigma^{-1}.
Sig = np.array([[1, .9], [.9, 1]]); Lam = np.linalg.inv(Sig)
print(f"mean-field VI on a correlated Gaussian: q variances {1 / Lam[0, 0]:.4f} vs true marginal 1 (variance underestimated)")

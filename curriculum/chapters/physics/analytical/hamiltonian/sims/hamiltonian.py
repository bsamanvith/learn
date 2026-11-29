"""Hamiltonian mechanics: every number in the text, recomputed.

Run: python3 curriculum/chapters/physics/analytical/hamiltonian/sims/hamiltonian.py
"""

from math import cos, exp, pi, sin, sqrt
import numpy as np

rng = np.random.default_rng(0)


def agm(a, b):
    while abs(a - b) > 1e-15 * a:
        a, b = (a + b) / 2, sqrt(a * b)
    return a


def ellipk(k):
    """Complete elliptic integral K(k) = pi / (2 AGM(1, sqrt(1 - k^2)))."""
    return pi / (2 * agm(1.0, sqrt(1 - k * k)))


# 1. Legendre transforms, computed as sup_v (p v - L(v)) on a fine grid.
v = np.linspace(-60, 60, 1_200_001)


def conj(f, p):
    return float(np.max(p * v - f(v)))


print("1. Legendre transforms H(p) = sup_v (p v - L(v))")
cases = [
    ("1/2 m v^2, m = 2", lambda v: v * v, lambda p: p * p / 4),
    ("v^4 / 4", lambda v: v**4 / 4, lambda p: 0.75 * abs(p) ** (4 / 3)),
    ("relativistic -sqrt(1 - v^2)", lambda v: np.where(abs(v) < 1, -np.sqrt(np.clip(1 - v * v, 0, 1)), np.inf), lambda p: sqrt(1 + p * p)),
]
for name, f, fs in cases:
    errs = [abs(conj(f, p) - fs(p)) for p in (-2.0, -0.5, 0.3, 1.0, 2.5)]
    print(f"  {name:30s} max error against closed form {max(errs):.1e}")
w = lambda v: (v * v - 1) ** 2
ps = np.linspace(-3, 3, 601)
ws = np.array([conj(w, p) for p in ps])
vv = np.linspace(-2, 2, 9)
wss = [float(np.max(x * ps - ws)) for x in vv]
print("  double well (v^2 - 1)^2: f** at v =", " ".join(f"{x:+.1f}:{y:.3f}" for x, y in zip(vv, wss)))
print("  so f** is 0 on [-1, 1] (the convex hull), and equals f outside")

# 2. The pendulum H = p^2/2 - cos q (m l^2 = 1, g/l = 1).
H = lambda q, p: 0.5 * p * p - np.cos(q)


def rk4(f, y, h):
    k1 = f(y); k2 = f(y + h / 2 * k1); k3 = f(y + h / 2 * k2); k4 = f(y + h * k3)
    return y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)


pend = lambda y: np.array([y[1], -np.sin(y[0])])
print("\n2. Pendulum periods, 4 K(sin(theta0/2)) against integration")
for th0 in (10, 90, 170, 179):
    a = th0 * pi / 180
    Tk = 4 * ellipk(sin(a / 2))
    y = np.array([a, 0.0]); t = 0; h = 1e-3; prev = y[1]
    crossings = []
    while len(crossings) < 2:
        y2 = rk4(pend, y, h)
        if y[1] < 0 <= y2[1] or y[1] > 0 >= y2[1]:
            if t > h: crossings.append(t + h * y[1] / (y[1] - y2[1]))
        y = y2; t += h
    print(f"  theta0 = {th0:3d} deg: 4K = {Tk:.4f}, integrated {crossings[1]:.4f}, small-angle 2pi = {2 * pi:.4f}")
print("  separatrix: H = 1, through (q, p) = (0, +-2) and the inverted point (pi, 0)")

# 3. Liouville: the area of a disc of initial states, by its boundary, with refinement.
print("\n3. Liouville: area of a disc of states, radius 0.4 at (q, p) = (0, 1.6)")


def flow(y0, T, gamma=0.0, h=0.01):
    f = lambda y: np.vstack([y[1], -np.sin(y[0]) - gamma * y[1]])
    y = y0.copy(); n = int(round(T / h))
    for _ in range(n):
        y = rk4(f, y, h)
    return y


def area(T, gamma=0.0, c=(0.0, 1.6), r=0.4):
    s = np.linspace(0, 1, 400, endpoint=False)
    for _ in range(12):
        pts = flow(np.vstack([c[0] + r * np.cos(2 * pi * s), c[1] + r * np.sin(2 * pi * s)]), T, gamma)
        gap = np.hypot(*(np.roll(pts, -1, axis=1) - pts))
        bad = np.nonzero(gap > 0.02)[0]
        if len(bad) == 0 or len(s) > 20000:
            break
        s2 = np.concatenate([s, (s[bad] + np.where(bad + 1 < len(s), s[(bad + 1) % len(s)], 1.0)) / 2])
        s = np.sort(s2)
    x, y = pts
    return 0.5 * abs(np.dot(x, np.roll(y, -1)) - np.dot(y, np.roll(x, -1))), len(s), float(np.ptp(x))


print(f"  initial area pi r^2 = {pi * 0.16:.5f}")
for T in (0, 5, 10, 20):
    A, n, w_ = area(T)
    print(f"  t = {T:2d}: area {A:.5f} (boundary points {n}, q-extent {w_:.2f})")
for T in (5, 10):
    A, n, _ = area(T, gamma=0.2)
    print(f"  damped, gamma = 0.2, t = {T:2d}: area {A:.5f}; predicted pi r^2 e^(-gamma t) = {pi * 0.16 * exp(-0.2 * T):.5f}")

# 4. Poisson brackets.
print("\n4. Poisson brackets, by finite differences")


def bracket(F, G, x, eps=1e-5):
    n = len(x) // 2
    gF = np.array([(F(x + eps * e) - F(x - eps * e)) / (2 * eps) for e in np.eye(2 * n)])
    gG = np.array([(G(x + eps * e) - G(x - eps * e)) / (2 * eps) for e in np.eye(2 * n)])
    return float(gF[:n] @ gG[n:] - gF[n:] @ gG[:n])


Lx = lambda z: z[1] * z[5] - z[2] * z[4]
Ly = lambda z: z[2] * z[3] - z[0] * z[5]
Lz = lambda z: z[0] * z[4] - z[1] * z[3]
z = rng.normal(size=6)
print(f"  {{Lx, Ly}} = {bracket(Lx, Ly, z):.6f}, Lz = {Lz(z):.6f}")
Hk = lambda z: 0.5 * (z[3] ** 2 + z[4] ** 2 + z[5] ** 2) - 1 / np.sqrt(z[0] ** 2 + z[1] ** 2 + z[2] ** 2)
print(f"  {{Lz, H_Kepler}} = {bracket(Lz, Hk, z):.2e}; {{q1, p1}} = {bracket(lambda u: u[0], lambda u: u[3], z):.6f}")


def lrl(z):
    r = z[:3]; p = z[3:]
    return np.cross(p, np.cross(r, p)) - r / np.linalg.norm(r)


print(f"  {{A_x, H}} for the Laplace-Runge-Lenz vector = {bracket(lambda u: lrl(u)[0], Hk, z):.2e}")

# 5. Integrators on the oscillator H = (p^2 + q^2)/2.
print("\n5. Integrators on the oscillator, h = 0.1, 1000 steps (t = 100)")


def euler(q, p, h, F):
    return q + h * p, p + h * F(q)


def symp(q, p, h, F):
    p = p + h * F(q); return q + h * p, p


def leap(q, p, h, F):
    p = p + h / 2 * F(q); q = q + h * p; return q, p + h / 2 * F(q)


def rk4s(q, p, h, F):
    y = rk4(lambda y: np.array([y[1], F(y[0])]), np.array([q, p]), h); return y[0], y[1]


osc = lambda q: -q
for name, step in (("Euler", euler), ("symplectic Euler", symp), ("leapfrog", leap), ("RK4", rk4s)):
    q, p = 1.0, 0.0; E = []
    for _ in range(1000):
        q, p = step(q, p, 0.1, osc); E.append(0.5 * (q * q + p * p))
    E = np.array(E)
    print(f"  {name:17s} E(100) / E(0) = {E[-1] / 0.5:.6g}, max |E - E0| / E0 = {np.max(abs(E - 0.5)) / 0.5:.3g}")
print(f"  Euler prediction (1 + h^2)^1000 = {(1.01) ** 1000:.6g}")
h = 0.1
J = {"Euler": np.array([[1, h], [-h, 1]]), "symplectic Euler": np.array([[1 - h * h, h], [-h, 1]]), "leapfrog": np.array([[1 - h * h / 2, h], [-h * (1 - h * h / 4), 1 - h * h / 2]])}
for k_, M in J.items():
    print(f"  one-step Jacobian det, {k_}: {np.linalg.det(M):.6f}; trace {np.trace(M):.6f}")
# leapfrog's exactly conserved quadratic form
q, p = 1.0, 0.0; vals = []
for _ in range(1000):
    q, p = leap(q, p, h, osc); vals.append(p * p / (1 - h * h / 4) + q * q)
print(f"  leapfrog conserves p^2/(1 - h^2/4) + q^2: spread {np.ptp(vals):.2e}")
for hh in (1.9, 1.99, 2.01):
    q, p = 1.0, 0.0
    for _ in range(200):
        q, p = leap(q, p, hh, osc)
    print(f"  leapfrog h = {hh}: |(q, p)| after 200 steps = {np.hypot(q, p):.3g}")

# 6. Pendulum over a long time: leapfrog against RK4, h = 0.2, amplitude 2 rad.
print("\n6. Pendulum, q0 = 2 rad, p0 = 0, h = 0.2, to t = 20000 (about 2400 periods)")
F = lambda q: -np.sin(q)
for name, step in (("leapfrog", leap), ("RK4", rk4s)):
    q, p = 2.0, 0.0; E0 = -cos(2.0); worst = 0; out = []
    for i in range(1, 100_001):
        q, p = step(q, p, 0.2, F)
        e = 0.5 * p * p - cos(q) - E0; worst = max(worst, abs(e))
        if i in (1000, 10_000, 100_000):
            out.append(f"t = {i * 0.2:.0f}: {e:+.2e}")
    print(f"  {name:9s} energy error " + ", ".join(out) + f"; max {worst:.2e}")

# 7. Kepler, eccentricity 0.5, 200 orbits.
print("\n7. Kepler orbit, e = 0.5, a = 1 (period 2 pi), h = 2pi/200, 200 orbits")
Fk = lambda r: -r / np.linalg.norm(r) ** 3
e = 0.5
r0 = np.array([1 - e, 0.0]); v0 = np.array([0.0, sqrt((1 + e) / (1 - e))])
Ek = lambda r, v: 0.5 * v @ v - 1 / np.linalg.norm(r)
Lk = lambda r, v: r[0] * v[1] - r[1] * v[0]
hk = 2 * pi / 200
for name, step in (("Euler", euler), ("leapfrog", leap), ("RK4", rk4s)):
    if name == "RK4":
        y = np.concatenate([r0, v0]); f = lambda y: np.concatenate([y[2:], Fk(y[:2])])
        for _ in range(200 * 200):
            y = rk4(f, y, hk)
        r, vv_ = y[:2], y[2:]
    else:
        r, vv_ = r0.copy(), v0.copy()
        for _ in range(200 * 200):
            r, vv_ = step(r, vv_, hk, Fk)
    ang = np.degrees(np.arctan2(r[1], r[0]))
    print(f"  {name:9s} E = {Ek(r, vv_):+.5f} (exact -0.5), L = {Lk(r, vv_):.5f} (exact {sqrt(1 - e * e):.5f}), |r| = {np.linalg.norm(r):.4f}")
# leapfrog perihelion precession per orbit
r, vv_ = r0.copy(), v0.copy(); peri = []; prev = None; rr = []
for i in range(200 * 200 + 2):
    r, vv_ = leap(r, vv_, hk, Fk); rr.append((np.linalg.norm(r), np.degrees(np.arctan2(r[1], r[0]))))
for i in range(1, len(rr) - 1):
    if rr[i][0] < rr[i - 1][0] and rr[i][0] < rr[i + 1][0]:
        peri.append(rr[i][1])
d = np.unwrap(np.radians(peri))
print(f"  leapfrog perihelion advance per orbit {np.degrees((d[-1] - d[0]) / (len(d) - 1)):.4f} deg over {len(d)} perihelia")

# 8. Why HMC cares: Metropolis acceptance min(1, e^(-dH)) in a 100-d standard Gaussian.
print("\n8. HMC on a 100-dimensional standard Gaussian, 10 leapfrog steps")
U = lambda x: 0.5 * x @ x
for eps in (0.1, 0.2, 0.4, 1.0):
    acc = []
    for _ in range(2000):
        x = rng.normal(size=100); p = rng.normal(size=100); H0 = U(x) + 0.5 * p @ p
        for _ in range(10):
            x, p = leap(x, p, eps, lambda x: -x)
        acc.append(min(1.0, exp(-(U(x) + 0.5 * p @ p - H0))))
    print(f"  step {eps}: mean acceptance {np.mean(acc):.3f}")

# 9. Kepler energy error envelope: first 10 orbits against last 10.
print("\n9. Kepler energy error, max |E + 0.5| in orbits 1-10 and 191-200")
for name in ("leapfrog", "RK4"):
    if name == "RK4":
        y = np.concatenate([r0, v0]); f = lambda y: np.concatenate([y[2:], Fk(y[:2])]); errs = []
        for _ in range(200 * 200):
            y = rk4(f, y, hk); errs.append(abs(Ek(y[:2], y[2:]) + 0.5))
    else:
        r, vv_ = r0.copy(), v0.copy(); errs = []
        for _ in range(200 * 200):
            r, vv_ = leap(r, vv_, hk, Fk); errs.append(abs(Ek(r, vv_) + 0.5))
    errs = np.array(errs)
    print(f"  {name:9s} {errs[:2000].max():.2e} then {errs[-2000:].max():.2e}")

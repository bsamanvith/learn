"""Central forces and orbits, checked numerically.

1. Kepler's second law: equal areas in equal times, on an e = 0.6 orbit.
2. Kepler's first and third laws: the orbit fits a conic, and T^2 / a^3 = 4 pi^2 / k.
3. The effective potential: circular radius, radial frequency, and the apsidal angle for power laws (Bertrand).
4. The two-body problem: barycentres of Earth-Moon and Sun-Jupiter.
5. Perihelion precession from a 1/r^3 correction (the general-relativity form), and Mercury's 43 arcsec/century.
6. Three bodies: the figure-eight returns to itself; the Pythagorean problem amplifies a 1e-9 nudge.
Units: k = G M = 1 unless stated. Run: python3 orbits.py   (numpy only)
"""
import numpy as np


def leapfrog(r, v, acc, h, n, every=1):
    rs, vs = [r.copy()], [v.copy()]
    a = acc(r)
    for i in range(n):
        v = v + h / 2 * a
        r = r + h * v
        a = acc(r)
        v = v + h / 2 * a
        if (i + 1) % every == 0:
            rs.append(r.copy()); vs.append(v.copy())
    return np.array(rs), np.array(vs)


kep = lambda r: -r / np.linalg.norm(r) ** 3

# 1. Equal areas. Start at perihelion r = 1 - e with a = 1, speed from vis-viva.
e = 0.6
r0 = np.array([1 - e, 0.0]); v0 = np.array([0.0, np.sqrt((1 + e) / (1 - e))])
h = 2 * np.pi / 20000
R, V = leapfrog(r0, v0, kep, h, 20000)
Lz = R[:, 0] * V[:, 1] - R[:, 1] * V[:, 0]
# area swept in each tenth of the period, by summing triangles
tri = 0.5 * np.abs(R[:-1, 0] * R[1:, 1] - R[:-1, 1] * R[1:, 0])
areas = tri.reshape(10, 2000).sum(1)
rad = np.linalg.norm(R, axis=1)
print(f"1. e = {e}: angular momentum varies by {Lz.max() - Lz.min():.1e}; area swept in each tenth of the period: "
      f"{areas.min():.5f} to {areas.max():.5f} (pi a b / 10 = {np.pi * np.sqrt(1 - e * e) / 10:.5f}); "
      f"distance ranges over {rad.min():.3f}..{rad.max():.3f}, speed over {np.linalg.norm(V, axis=1).min():.3f}..{np.linalg.norm(V, axis=1).max():.3f}")

# 2. Conic fit and the third law.
p = Lz[0] ** 2  # semi-latus rectum L^2 / k
th = np.arctan2(R[:, 1], R[:, 0])
print(f"2. orbit vs r = p / (1 + e cos theta) with p = L^2/k = {p:.4f}: max |r - conic| = {np.max(abs(rad - p / (1 + e * np.cos(th)))):.1e}")
print("   third law, T measured between upward crossings of the x axis:")
for E in (-0.8, -0.5, -0.3, -0.2):
    a = -1 / (2 * E)
    r0 = np.array([a * 0.5, 0.0]); sp = np.sqrt(2 * (E + 1 / (a * 0.5)))
    R, V = leapfrog(r0, np.array([0.0, sp]), kep, 1e-3, int(2.2 * 2 * np.pi * a ** 1.5 / 1e-3))
    y = R[:, 1]
    cross = [i for i in range(1, len(y)) if y[i - 1] < 0 <= y[i]]
    T = (cross[0] - 1) * 1e-3 + 1e-3 * (-y[cross[0] - 1]) / (y[cross[0]] - y[cross[0] - 1])
    print(f"   E = {E:+.2f}: a = {a:.3f}, T = {T:.4f}, T^2/a^3 = {T * T / a ** 3:.4f} (4 pi^2 = {4 * np.pi ** 2:.4f})")

# 3. Effective potential and apsidal angles for F = -r^n (power-law force), near-circular orbits.
print("\n3. Effective potential U_eff = U + L^2/2r^2. Apsidal angle (perihelion to aphelion) for F = -r^n, slightly eccentric orbits:")
for n in (-2.0, -2.3, -1.5, -1.0, 0.0, 1.0):
    acc = lambda r, n=n: -r * np.linalg.norm(r) ** (n - 1)
    rc = 1.0; vc = np.sqrt(rc ** (n + 1))  # circular speed at r = 1: v^2/r = r^n
    R, V = leapfrog(np.array([rc, 0.0]), np.array([0.0, 1.03 * vc]), acc, 1e-3, 40000)
    rr = np.linalg.norm(R, axis=1)
    i = next(j for j in range(2, len(rr) - 1) if rr[j] > rr[j - 1] and rr[j] >= rr[j + 1])  # first aphelion
    ang = np.arctan2(R[i, 1], R[i, 0]) % (2 * np.pi)
    print(f"   n = {n:+.1f}: measured {np.degrees(ang):7.2f} deg, small-oscillation theory 180/sqrt(n+3) = {180 / np.sqrt(n + 3):7.2f} deg"
          + ("   closed (Kepler)" if n == -2 else "   closed (Hooke)" if n == 1 else ""))
kL = 1.0
print(f"   circular orbit for k = 1, L = {kL}: U_eff minimum at r = L^2/k = 1, depth -k^2/2L^2 = -0.5; radial and orbital frequencies are both 1")

# 4. Two bodies: barycentres.
G = 6.674e-11
for name, m1, m2, d, R1 in (("Earth-Moon", 5.972e24, 7.342e22, 3.844e8, 6.371e6), ("Sun-Jupiter", 1.989e30, 1.898e27, 7.785e11, 6.957e8)):
    rb = d * m2 / (m1 + m2)
    mu = m1 * m2 / (m1 + m2)
    print(f"\n4. {name}: barycentre {rb / 1e3:,.0f} km from the centre of the larger body = {rb / R1:.3f} of its radius; reduced mass = {mu / m2:.4f} m_small" if name == "Earth-Moon"
          else f"   {name}: barycentre {rb / 1e3:,.0f} km from the centre of the larger body = {rb / R1:.3f} of its radius; reduced mass = {mu / m2:.4f} m_small")
T_moon = 2 * np.pi * np.sqrt(3.844e8 ** 3 / (G * (5.972e24 + 7.342e22)))
print(f"   Moon's sidereal period from Kepler III with M + m: {T_moon / 86400:.2f} days (observed 27.32); with M alone {2 * np.pi * np.sqrt(3.844e8 ** 3 / (G * 5.972e24)) / 86400:.2f}")

# 5. Precession: u'' + u = 1/p + eps u^2 (GR adds 3 G M u^2 / c^2). Integrate in phi with RK4.
print("\n5. Orbit equation u'' + u = 1/p + eps u^2: perihelion advance per orbit vs 2 pi eps / p (first order)")
for eps in (0.01, 0.003, 0.001):
    pp, ee = 1.0, 0.5
    y = np.array([(1 + ee) / pp, 0.0]); f = lambda y: np.array([y[1], 1 / pp + eps * y[0] ** 2 - y[0]])
    dphi = 1e-4; phi = 0.0; prev = y.copy(); found = None
    while phi < 2 * np.pi * 1.5:
        k1 = f(y); k2 = f(y + dphi / 2 * k1); k3 = f(y + dphi / 2 * k2); k4 = f(y + dphi * k3)
        yn = y + dphi / 6 * (k1 + 2 * k2 + 2 * k3 + k4); phi += dphi
        if phi > np.pi and y[1] > 0 >= yn[1]:  # u maximum = perihelion
            found = phi - dphi * yn[1] / (yn[1] - y[1]); break
        y = yn
    print(f"   eps = {eps}: advance {found - 2 * np.pi:.6f} rad, predicted {2 * np.pi * eps / pp:.6f}")
GM, c, a, e = 1.32712e20, 2.99792458e8, 5.7909e10, 0.205630
dphi = 6 * np.pi * GM / (c * c * a * (1 - e * e))
orbits = 36525 / 87.969
print(f"   Mercury: 6 pi G M / (c^2 a (1 - e^2)) = {dphi:.3e} rad per orbit, x {orbits:.1f} orbits per century = {np.degrees(dphi * orbits) * 3600:.1f} arcsec per century")


# 6. Three bodies, G = m = 1 (figure eight) and masses 3, 4, 5 (Pythagorean).
def nbody(x, v, m, h, n, soft=0.0):
    def acc(x):
        a = np.zeros_like(x)
        for i in range(len(m)):
            for j in range(len(m)):
                if i != j:
                    d = x[j] - x[i]; a[i] += m[j] * d / (d @ d + soft) ** 1.5
        return a
    xs = [x.copy()]; a = acc(x)
    for _ in range(n):
        v = v + h / 2 * a; x = x + h * v; a = acc(x); v = v + h / 2 * a; xs.append(x.copy())
    return np.array(xs)


x8 = np.array([[0.97000436, -0.24308753], [-0.97000436, 0.24308753], [0.0, 0.0]])
v3 = np.array([-0.93240737, -0.86473146]); v8 = np.array([-v3 / 2, -v3 / 2, v3])
T8 = 6.32591398; n = 6326
X = nbody(x8, v8, np.ones(3), T8 / n, n)
print(f"\n6. Figure eight (period {T8}): after one period every body is back within {np.max(np.linalg.norm(X[-1] - x8, axis=1)):.1e}; "
      f"centre of mass stays at {np.max(abs(X.mean(1))):.1e}")
# Pythagorean problem: masses 3, 4, 5 at rest at the corners of a 3-4-5 triangle. Close encounters need an
# adaptive step, so this uses RK4 with h proportional to (closest distance)^1.5.
mp = np.array([3.0, 4.0, 5.0])
def f3(s):
    x = s[:6].reshape(3, 2); a = np.zeros((3, 2))
    for i in range(3):
        for j in range(3):
            if i != j:
                d = x[j] - x[i]; a[i] += mp[j] * d / (d @ d) ** 1.5
    return np.concatenate([s[6:], a.ravel()])
def pyth(x0, T, fac):
    s = np.concatenate([x0.ravel(), np.zeros(6)]); t = 0.0; out = {0: s.copy()}; nxt = 5
    while t < T:
        x = s[:6].reshape(3, 2)
        dm = min(np.linalg.norm(x[0] - x[1]), np.linalg.norm(x[0] - x[2]), np.linalg.norm(x[1] - x[2]))
        h = min(fac, fac * dm ** 1.5, nxt - t)
        k1 = f3(s); k2 = f3(s + h / 2 * k1); k3 = f3(s + h / 2 * k2); k4 = f3(s + h * k3)
        s = s + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4); t += h
        if abs(t - nxt) < 1e-12: out[nxt] = s.copy(); nxt += 5
    return out
xp = np.array([[1.0, 3.0], [-2.0, -1.0], [1.0, -1.0]]); xq = xp.copy(); xq[0, 0] += 1e-9
A, B = pyth(xp, 65, 0.003), pyth(xq, 65, 0.003)
print("   Pythagorean 3-4-5 from rest; the same run with one body nudged by 1e-9. Largest coordinate difference:")
print("   " + ", ".join(f"t = {t}: {np.max(abs(A[t][:6] - B[t][:6])):.0e}" for t in (10, 20, 30, 40, 50, 60, 65)))

"""Conic sections: every number in the tour, text and exercises, recomputed, and the theorems tested on random conics.

Run: python3 curriculum/chapters/math/geometry/conic-sections/sims/conics.py
"""

import math

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = math.isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {got} (expected {want})")
    assert ok


rng = np.random.default_rng(5)
dist = lambda P, Q: math.hypot(Q[0] - P[0], Q[1] - P[1])


def angle_between(u, v):
    return math.acos(max(-1, min(1, np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v)))))


# The dish
check("dish f", 0.6**2 / (4 * 0.2), 0.45)
check("dish f = w^2/(16 d)", 1.2**2 / (16 * 0.2), 0.45)

# Theorem 1 on random ellipses and hyperbolas: r1 ± r2 = 2a and r = |a ± e x|
for _ in range(300):
    a = rng.uniform(0.5, 4)
    for kind in ["ellipse", "hyperbola"]:
        c = a * rng.uniform(0, 0.95) if kind == "ellipse" else a * rng.uniform(1.05, 3)
        b = math.sqrt(abs(a * a - c * c))
        e = c / a
        t = rng.uniform(-2, 2) if kind == "hyperbola" else rng.uniform(0, 2 * math.pi)
        P = (a * math.cos(t), b * math.sin(t)) if kind == "ellipse" else (rng.choice([-1, 1]) * a * math.cosh(t), b * math.sinh(t))
        r1, r2 = dist(P, (-c, 0)), dist(P, (c, 0))
        assert math.isclose(r1, abs(a + e * P[0]), rel_tol=1e-9) and math.isclose(r2, abs(a - e * P[0]), rel_tol=1e-9)
        if kind == "ellipse":
            assert math.isclose(r1 + r2, 2 * a)
            # focus-directrix: r2 = e * (a/e - x)
            if e > 1e-3:
                assert math.isclose(r2, e * (a / e - P[0]), rel_tol=1e-9)
        else:
            assert math.isclose(abs(r1 - r2), 2 * a)
print("ok  r1 + r2 = 2a, |r1 - r2| = 2a and r = |a ± ex| on 600 random points")

# Worked examples
a, c = 5, 3
b = math.sqrt(a * a - c * c)
check("(a) b", b, 4)
check("(a) directrix", a / (c / a), 25 / 3)
check("(a) area", math.pi * a * b, 20 * math.pi)
# (b): 4x^2 + 9y^2 - 16x + 18y - 11 = 0 is (x-2)^2/9 + (y+1)^2/4 = 1
for t in rng.uniform(0, 2 * math.pi, 20):
    x, y = 2 + 3 * math.cos(t), -1 + 2 * math.sin(t)
    assert abs(4 * x * x + 9 * y * y - 16 * x + 18 * y - 11) < 1e-9
check("(b) e", math.sqrt(9 - 4) / 3, 0.745, 1e-3)
# (c)
x, y = 5, 16 / 3
check("(c) on curve", x * x / 9 - y * y / 16, 1)
check("(c) r1", dist((x, y), (-5, 0)), 34 / 3)
check("(c) r1 - r2", dist((x, y), (-5, 0)) - dist((x, y), (5, 0)), 6)
# (e): 5x^2 - 6xy + 5y^2 = 8
M = np.array([[5, -3], [-3, 5]])
lam, V = np.linalg.eigh(M)
check("(e) eigenvalue 1", lam[0], 2)
check("(e) eigenvalue 2", lam[1], 8)
check("(e) (√2, √2) on curve", 5 * 2 - 6 * 2 + 5 * 2, 8)
# (f) Earth
a, e = 1, 0.0167
check("(f) perihelion", a * (1 - e), 0.9833)
check("(f) aphelion", a * (1 + e), 1.0167)
check("(f) b", round(math.sqrt(1 - e * e), 5), 0.99986)
print(f"    (f) 1 part in {1 / (1 - math.sqrt(1 - e * e)):.0f}")

# Faded example: focus 0, directrix x = 4, e = 1/2
for th in rng.uniform(0, 2 * math.pi, 50):
    r = 2 / (1 + 0.5 * math.cos(th))
    x, y = r * math.cos(th), r * math.sin(th)
    assert math.isclose(math.hypot(x, y), 0.5 * (4 - x))
    assert math.isclose((x + 4 / 3) ** 2 / (64 / 9) + y * y / (16 / 3), 1)
print("ok  faded example: centre (-4/3, 0), a = 8/3, b^2 = 16/3")

# Quick checks and tour checks
check("QC1", 2 * math.sqrt(169 - 25), 24)
check("QC2 e", math.sqrt(1 + 4), math.sqrt(5))
check("QC3 focus", 1 / (4 * 2), 1 / 8)
check("QC4 disc", 4 - 36, -32)
assert 1 + 4 * 3 * 7 > 0  # 3x^2 + x - 7 = 0 has real roots
check("tour 1 c", math.sqrt(25 - 9), 4)
check("tour 2 c", math.sqrt(16 + 9), 5)
lam = np.linalg.eigvalsh([[1, 2], [2, 1]])
check("tour 4 eigen", lam[0], -1)
check("tour 4 eigen", lam[1], 3)

# Theorem 2: polar form gives PF = e * dist(P, D) for random e, and the ellipse/hyperbola parameters
for _ in range(200):
    e, ell = rng.uniform(0.05, 2.5), rng.uniform(0.5, 3)
    d = ell / e
    th = rng.uniform(0, 2 * math.pi)
    den = 1 + e * math.cos(th)
    if den <= 1e-3:
        continue
    r = ell / den
    x, y = r * math.cos(th), r * math.sin(th)
    assert math.isclose(r, e * (d - x), rel_tol=1e-9)
    if abs(e - 1) > 1e-3:
        aa, x0 = ell / abs(1 - e * e), -e * ell / (1 - e * e)
        lhs = (x - x0) ** 2 / aa**2 + y * y / (aa**2 * (1 - e * e))
        assert math.isclose(lhs, 1, rel_tol=1e-7), lhs
        assert math.isclose(abs(x0), aa * e)  # focus at distance ae from the centre
print("ok  polar form r = ℓ/(1 + e cos θ) has PF = e·PD and the right centre and a")

# Theorem 3: reflection, equal angles at random points
for _ in range(200):
    a = rng.uniform(1, 4)
    c = a * rng.uniform(0.1, 0.9)
    b = math.sqrt(a * a - c * c)
    t = rng.uniform(0, 2 * math.pi)
    P = np.array([a * math.cos(t), b * math.sin(t)])
    T = np.array([-a * math.sin(t), b * math.cos(t)])
    a1 = angle_between(np.array([-c, 0]) - P, T)
    a2 = angle_between(np.array([c, 0]) - P, -T)
    assert math.isclose(a1, a2, abs_tol=1e-9)
    # hyperbola: the tangent bisects angle F1 P F2
    c2 = a * rng.uniform(1.1, 3)
    b2 = math.sqrt(c2 * c2 - a * a)
    s = rng.uniform(-2, 2)
    P = np.array([a * math.cosh(s), b2 * math.sinh(s)])
    T = np.array([a * math.sinh(s), b2 * math.cosh(s)])
    a1 = angle_between(np.array([-c2, 0]) - P, T)
    a2 = angle_between(np.array([c2, 0]) - P, T)
    assert math.isclose(a1, a2, abs_tol=1e-9)
    # parabola: angle with PF equals angle with the vertical
    f = rng.uniform(0.2, 3)
    x = rng.uniform(-4, 4)
    P = np.array([x, x * x / (4 * f)])
    T = np.array([1, x / (2 * f)])
    a1 = angle_between(np.array([0, f]) - P, T)
    a2 = angle_between(np.array([0, 1.0]), -T if x > 0 else T)
    assert math.isclose(min(a1, math.pi - a1), min(a2, math.pi - a2), abs_tol=1e-9)
print("ok  reflection properties at 600 random points")

# Theorem 4: the rotation by tan 2θ = B/(A - C) diagonalises, discriminant = -4 det
for _ in range(200):
    A, B, C = rng.normal(size=3) * 2
    th = 0.5 * math.atan2(B, A - C)
    Bp = B * math.cos(2 * th) - (A - C) * math.sin(2 * th)
    assert abs(Bp) < 1e-9
    M = np.array([[A, B / 2], [B / 2, C]])
    R = np.array([[math.cos(th), -math.sin(th)], [math.sin(th), math.cos(th)]])
    D = R.T @ M @ R
    assert abs(D[0, 1]) < 1e-9
    assert np.allclose(sorted(np.diag(D)), np.linalg.eigvalsh(M))
    assert math.isclose(B * B - 4 * A * C, -4 * np.linalg.det(M), abs_tol=1e-9)
print("ok  rotation removes xy and gives the eigenvalues, 200 random quadratics")

# The cone slice: plane z = 1 + x tan φ on x² + y² = z²; section u² cos2φ − 2u sinφ + v² = 1, e = √2 sin φ
for phi_deg in [0, 10, 25, 40, 44, 46, 60, 75]:
    phi = math.radians(phi_deg)
    tp = math.tan(phi)
    for t in rng.uniform(0, 2 * math.pi, 30):
        den = 1 - tp * math.cos(t)
        if den <= 1e-6:
            continue
        r = 1 / den
        x, y, z = r * math.cos(t), r * math.sin(t), r
        assert math.isclose(z, 1 + x * tp, abs_tol=1e-9)
        u, v = x / math.cos(phi), y
        assert math.isclose(u * u * math.cos(2 * phi) - 2 * u * math.sin(phi) + v * v, 1, rel_tol=1e-7)
    A = math.cos(2 * phi)
    if abs(A) > 1e-6:
        # eccentricity from the standard form: e^2 = 1 - A (ellipse) or 1 + |A| (hyperbola)
        e = math.sqrt(1 - A) if A > 0 else math.sqrt(1 + abs(A))
        assert math.isclose(e, math.sqrt(2) * math.sin(phi), abs_tol=1e-12)
print("ok  cone slices satisfy u² cos 2φ − 2u sin φ + v² = 1 with e = √2 sin φ")

# Dandelin: for the ellipse case, PF1 + PF2 is constant (= the generator distance between contact circles)
phi = math.radians(25)
tp = math.tan(phi)
n = np.array([-math.sin(phi), 0, math.cos(phi)])  # unit normal of the plane z - x tan φ = 1
p0 = np.array([0, 0, 1.0])
spheres = []
# sphere centred on the axis at (0,0,h) inside the cone x²+y²=z² (half-angle 45°) has radius h/√2; tangent to plane: |n·(C - p0)| = h/√2
for sgn in [1, -1]:
    # n·(C − p0) = cos φ (h − 1) = sgn h/√2  ->  h
    h = math.cos(phi) / (math.cos(phi) - sgn / math.sqrt(2))
    if h > 0:
        Cc = np.array([0, 0, h])
        F = Cc - np.dot(n, Cc - p0) * n
        spheres.append((h, F))
assert len(spheres) == 2
sums = []
for t in rng.uniform(0, 2 * math.pi, 50):
    r = 1 / (1 - tp * math.cos(t))
    P = np.array([r * math.cos(t), r * math.sin(t), r])
    sums.append(np.linalg.norm(P - spheres[0][1]) + np.linalg.norm(P - spheres[1][1]))
    # the generator from P meets the contact circles (z = h/2) at distance √2 |r − h/2| from P
    gen = sum(math.sqrt(2) * abs(r - hh / 2) for hh, _ in spheres)
    assert math.isclose(sums[-1], gen, rel_tol=1e-9)
assert max(sums) - min(sums) < 1e-9
print(f"ok  Dandelin: PF1 + PF2 = {sums[0]:.6f} for 50 points of the φ = 25° slice")

# Exercises
check("CN.1 c", math.sqrt(49 - 24), 5)
check("CN.2 b^2", 16 - 4, 12)
check("CN.3 c", math.sqrt(16 + 4), 2 * math.sqrt(5))
for x, y in [(2, 4), (8, 8), (0.5, 2)]:
    assert math.isclose(dist((x, y), (2, 0)), x + 2)
print("ok  CN.4 y² = 8x")
for t in rng.uniform(-2, 2, 20):
    x, y = -3 + 2 * math.cosh(t), 2 + math.sinh(t)
    assert abs(x * x - 4 * y * y + 6 * x + 16 * y - 11) < 1e-8
print("ok  CN.5 (x+3)²/4 − (y−2)² = 1")
M = np.array([[7, -3 * math.sqrt(3)], [-3 * math.sqrt(3), 13]])
lam, V = np.linalg.eigh(M)
check("CN.6 λ1", lam[0], 4)
check("CN.6 λ2", lam[1], 16)
check("CN.6 direction", math.degrees(math.atan2(abs(V[1, 0]), abs(V[0, 0]))), 30)
check("CN.7 perihelion", round(17.8 * (1 - 0.967), 2), 0.59)
check("CN.7 aphelion", round(17.8 * (1 + 0.967), 1), 35.0)
check("CN.8 c", math.sqrt(100 - 64), 6)
a, b = 5, 3
c = 4
check("CN.9 latus rectum", 2 * b * math.sqrt(1 - c * c / a**2), 2 * b * b / a)
for _ in range(100):
    a, b = rng.uniform(1, 4, 2)
    c = math.sqrt(abs(a * a - b * b))
    if a < b:
        a, b = b, a
    t0 = rng.uniform(0, 2 * math.pi)
    x0, y0 = a * math.cos(t0), b * math.sin(t0)
    N = math.hypot(x0 / a**2, y0 / b**2)
    d1, d2 = abs(-c * x0 / a**2 - 1) / N, abs(c * x0 / a**2 - 1) / N
    assert math.isclose(d1 * d2, b * b, rel_tol=1e-9)
    # director circle: tangents y = m x ± sqrt(a²m² + b²) through a point of x² + y² = a² + b²
    al = rng.uniform(0, 2 * math.pi)
    X, Y = math.sqrt(a * a + b * b) * math.cos(al), math.sqrt(a * a + b * b) * math.sin(al)
    if abs(abs(X) - a) > 1e-3:
        ms = np.roots([X * X - a * a, -2 * X * Y, Y * Y - b * b])
        assert math.isclose(ms[0] * ms[1], -1, rel_tol=1e-7)
print("ok  CN.12 product of focal distances = b², CN.13 director circle, 100 random ellipses")
t1 = 3.0
f = 1.5
t2 = -4 * f * f / t1
check("CN.13a meet on directrix", t1 * t2 / (4 * f), -f)
for k in [-1.9, 0, 1.5]:
    assert all(np.linalg.eigvalsh([[1, k / 2], [k / 2, 1]]) > 0)
print("ok  CN.14 positive definite for |k| < 2")

# CN.15: integrate an orbit
r = np.array([1.0, 0.0])
v = np.array([0.0, 1.2])
E = 0.5 * v @ v - 1 / np.linalg.norm(r)
h = r[0] * v[1] - r[1] * v[0]
e = math.sqrt(1 + 2 * E * h * h)
a = -1 / (2 * E)
check("CN.15 e", e, 0.44)
check("CN.15 a", a, 1 / 0.56)
T = 2 * math.pi * a**1.5
check("CN.15 period", round(T, 2), 14.99)


def acc(r):
    return -r / np.linalg.norm(r) ** 3


dt = T / 20000
worst, areas = 0, []
for i in range(20000):
    k1v, k1r = acc(r), v
    k2v, k2r = acc(r + dt / 2 * k1r), v + dt / 2 * k1v
    k3v, k3r = acc(r + dt / 2 * k2r), v + dt / 2 * k2v
    k4v, k4r = acc(r + dt * k3r), v + dt * k3v
    r = r + dt / 6 * (k1r + 2 * k2r + 2 * k3r + k4r)
    v = v + dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v)
    th = math.atan2(r[1], r[0])
    worst = max(worst, abs(np.linalg.norm(r) - h * h / (1 + e * math.cos(th))))
    if i % 1000 == 0:
        areas.append(0.5 * (r[0] * v[1] - r[1] * v[0]))
print(f"    CN.15 max |r − ℓ/(1 + e cos θ)| over one orbit: {worst:.2e}")
assert worst < 1e-8
assert np.linalg.norm(r - np.array([1, 0])) < 1e-6
assert max(areas) - min(areas) < 1e-9
print("ok  CN.15 orbit is the conic, closes after 2π a^{3/2}, sweeps area h/2 per unit time")

print("all conic sections checks passed")

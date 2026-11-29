"""Conformal maps and the Riemann mapping theorem: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/complex/conformal-maps/sims/conformal.py
"""

import numpy as np
from math import isclose, pi

rng = np.random.default_rng(0)

# ---- conformality: angles between curves are preserved where f' ≠ 0, multiplied by n at a zero of order n−1 ----
def angle_between(f, z0, u, v, h=1e-6):
    a = (f(z0 + h * u) - f(z0)) / h; b = (f(z0 + h * v) - f(z0)) / h
    return np.angle(b / a)
for f in (np.exp, lambda z: z ** 2, lambda z: z + 1 / z, lambda z: (z - 1j) / (z + 1j)):
    for _ in range(20):
        z0 = complex(*rng.uniform(0.3, 1.5, 2)); u = np.exp(1j * rng.uniform(0, 2 * pi)); v = u * np.exp(0.7j)
        assert isclose(angle_between(f, z0, u, v), 0.7, abs_tol=1e-4)
assert isclose(angle_between(lambda z: z ** 2, 0, 1, np.exp(0.7j), 1e-4), 1.4, abs_tol=1e-6)
print("exp, z², z + 1/z and the Cayley map keep a 0.7 rad angle at 40 random points; z² doubles it at 0")

# ---- Möbius maps send circles and lines to circles and lines ----
def circle_fit(w):
    """Least-squares circle through points: returns (centre, radius, max deviation)."""
    A = np.c_[2 * w.real, 2 * w.imag, np.ones(len(w))]; b = np.abs(w) ** 2
    (cx, cy, c), *_ = np.linalg.lstsq(A, b, rcond=None); r = np.sqrt(c + cx ** 2 + cy ** 2)
    return complex(cx, cy), r, np.max(np.abs(np.abs(w - complex(cx, cy)) - r))
T = lambda z: (2 * z + 1j) / (z - 3)
t = np.linspace(0, 2 * pi, 400, endpoint=False)
for c, r in ((0.5 + 0.2j, 1.0), (-1, 0.5), (2j, 1.7)):
    _, _, dev = circle_fit(T(c + r * np.exp(1j * t)))
    assert dev < 1e-9
print("T(z) = (2z + i)/(z − 3) sends three test circles to circles (deviation < 1e−9)")
# cross ratio is invariant
cr = lambda a, b, c, d: (a - c) * (b - d) / ((a - d) * (b - c))
pts = rng.normal(size=4) + 1j * rng.normal(size=4)
assert isclose(abs(cr(*pts) - cr(*T(pts))), 0, abs_tol=1e-12)
print("the cross ratio of four random points is unchanged by T")

# ---- automorphisms of the disc ----
phi = lambda a, z: (z - a) / (1 - np.conj(a) * z)
for a in (0.5, 0.3 + 0.6j, -0.9j):
    assert np.max(np.abs(np.abs(phi(a, np.exp(1j * t))) - 1)) < 1e-12
    zs = 0.95 * np.sqrt(rng.uniform(size=200)) * np.exp(2j * pi * rng.uniform(size=200))
    assert np.all(np.abs(phi(a, zs)) < 1)
    assert abs(phi(a, a)) == 0
    d = (phi(a, 1e-7) - phi(a, 0)) / 1e-7
    assert isclose(abs(d), 1 - abs(a) ** 2, rel_tol=1e-5)
    assert isclose(abs((phi(a, a + 1e-7) - phi(a, a)) / 1e-7), 1 / (1 - abs(a) ** 2), rel_tol=1e-5)
print("φ_a(z) = (z − a)/(1 − āz) maps the circle to itself and the disc into itself, a ↦ 0, |φ_a'(0)| = 1 − |a|², |φ_a'(a)| = 1/(1 − |a|²)")
# Schwarz–Pick: the pseudo-hyperbolic distance |φ_w(z)| is preserved by automorphisms and not increased by holomorphic self-maps
rho = lambda z, w: abs((z - w) / (1 - np.conj(w) * z))
g = lambda z: z ** 2 * (z - 0.5) / (1 - 0.5 * z)   # a Blaschke product, a self-map of the disc
for _ in range(500):
    z, w = [0.9 * np.sqrt(rng.uniform()) * np.exp(2j * pi * rng.uniform()) for _ in range(2)]
    a = 0.4 - 0.3j
    assert isclose(rho(phi(a, z), phi(a, w)), rho(z, w), rel_tol=1e-9)
    assert rho(g(z), g(w)) <= rho(z, w) + 1e-12
print("Schwarz–Pick: automorphisms preserve |(z − w)/(1 − w̄z)|; the Blaschke product z²(z − ½)/(1 − ½z) never increases it")
# Schwarz's lemma example
for r in (0.2, 0.5, 0.9):
    zz = r * np.exp(1j * t)
    assert np.all(np.abs(g(zz)) <= np.abs(zz) + 1e-12)
print("g(0) = 0 and |g(z)| ≤ |z| on circles r = 0.2, 0.5, 0.9 (Schwarz)")

# ---- Cayley map: upper half-plane → disc ----
cay = lambda z: (z - 1j) / (z + 1j)
zs = rng.normal(size=300) + 1j * np.abs(rng.normal(size=300))
assert np.all(np.abs(cay(zs)) < 1) and np.max(np.abs(np.abs(cay(rng.normal(size=50))) - 1)) < 1e-12
assert cay(1j) == 0
print("the Cayley map (z − i)/(z + i) sends the upper half-plane into the disc, the real line onto the circle, i ↦ 0")

# ---- standard maps: strip → half-plane → disc; sector → half-plane ----
strip = rng.uniform(-3, 3, 200) + 1j * rng.uniform(0.01, pi - 0.01, 200)
assert np.all(np.exp(strip).imag > 0)
assert np.all(np.abs(cay(np.exp(strip))) < 1)
quad = rng.uniform(0.01, 3, 200) + 1j * rng.uniform(0.01, 3, 200)
assert np.all((quad ** 2).imag > 0)
print("e^z maps the strip 0 < Im z < π into the upper half-plane; z² maps the first quadrant into it")

# ---- Joukowski: exterior of the unit disc → plane minus [−2, 2]; flow past a cylinder ----
J = lambda z: z + 1 / z
assert np.max(np.abs(J(np.exp(1j * t)).imag)) < 1e-12 and np.max(np.abs(J(np.exp(1j * t)))) <= 2 + 1e-12
ext = (1.01 + 3 * rng.uniform(size=300)) * np.exp(2j * pi * rng.uniform(size=300))
w = J(ext)
assert np.all(~((np.abs(w.imag) < 1e-9) & (np.abs(w.real) <= 2)))
print("J(z) = z + 1/z maps |z| = 1 onto [−2, 2] and |z| > 1 one-to-one onto the rest of the plane")
# complex potential F = U(z + R²/z): velocity conj(F'), zero at ±R, speed 2U at ±iR, the circle a streamline
U, R = 1.0, 1.0
F = lambda z: U * (z + R ** 2 / z)
dF = lambda z: U * (1 - R ** 2 / z ** 2)
assert abs(dF(R)) == 0 and abs(dF(-R)) == 0 and isclose(abs(dF(1j * R)), 2 * U)
assert np.max(np.abs(F(R * np.exp(1j * t)).imag)) < 1e-12
print("flow past a cylinder: stagnation points at ±R, top speed 2U at ±iR, and Im F = 0 on the cylinder (a streamline)")
# pressure coefficient on the cylinder: 1 − 4 sin²θ, integrating to zero drag and zero lift (d'Alembert)
th = np.linspace(0, 2 * pi, 4001)[:-1]
cp = 1 - np.abs(dF(np.exp(1j * th))) ** 2
assert np.allclose(cp, 1 - 4 * np.sin(th) ** 2)
assert abs(np.sum(cp * np.cos(th))) < 1e-9 and abs(np.sum(cp * np.sin(th))) < 1e-9
print("pressure coefficient 1 − 4sin²θ on the cylinder: zero net drag and lift (d'Alembert's paradox)")

# ---- harmonic functions: the Dirichlet problem on the half-plane via the disc ----
# temperature 1 on (0, ∞), 0 on (−∞, 0): u = arg(z)/π reversed, u(x + iy) = 1 − arg(z)/π
u = lambda z: 1 - np.angle(z) / pi
z0 = 1 + 1j
assert isclose(u(z0), 0.75)
lap = (u(z0 + 1e-4) + u(z0 - 1e-4) + u(z0 + 1e-4j) + u(z0 - 1e-4j) - 4 * u(z0)) / 1e-8
assert abs(lap) < 1e-4
print("u = 1 − arg(z)/π is harmonic in the upper half-plane with boundary values 1 on x > 0 and 0 on x < 0; u(1 + i) = 0.75")

# ---- Riemann mapping, numerically: the map from the disc onto a square is z ↦ ∫ (1 − w⁴)^(−1/2) dw (Schwarz–Christoffel) ----
def sc(z, N=4000):
    s = np.linspace(0, 1, N + 1); w = z * s; f = (1 - w ** 4) ** -0.5
    return np.sum((f[1:] + f[:-1]) / 2) * z / N
K = sc(1 - 1e-9, 200000).real
corners = [sc(0.9999 * 1j ** k, 200000) for k in range(4)]
assert all(isclose(abs(c), abs(corners[0]), rel_tol=1e-2) for c in corners)
side = abs(corners[0] - corners[1])
print(f"Schwarz–Christoffel: the disc maps onto a square with corners ≈ {abs(corners[0]):.3f}·i^k, side ≈ {side:.3f}")
from math import gamma
Kexact = gamma(0.25) ** 2 / (4 * (2 * pi) ** 0.5)
assert isclose(abs(corners[0]), Kexact, rel_tol=1e-2)
print(f"the corner is at ∫₀¹ (1 − t⁴)^(−1/2) dt = Γ(1/4)²/(4√(2π)) ≈ {Kexact:.4f}")
print("all checks passed")

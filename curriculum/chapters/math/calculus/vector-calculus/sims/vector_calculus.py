"""Vector calculus: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/calculus/vector-calculus/sims/vector_calculus.py
"""

import math

import numpy as np

rng = np.random.default_rng(0)
TH = np.linspace(0, 2 * math.pi, 200_001)[:-1]
dth = TH[1] - TH[0]


def circle_flux_circ(F, c=(0.0, 0.0), r=1.0):
    """Outward flux and anticlockwise circulation of F round the circle of radius r about c."""
    x, y = c[0] + r * np.cos(TH), c[1] + r * np.sin(TH)
    P, Q = F(x, y)
    nx, ny = np.cos(TH), np.sin(TH)
    flux = np.sum(P * nx + Q * ny) * r * dth
    circ = np.sum(-P * ny + Q * nx) * r * dth
    return flux, circ


def disc_integral(g, c=(0.0, 0.0), r=1.0, n=1200):
    """Integral of g over the disc, by the midpoint rule in polar coordinates."""
    rr = (np.arange(n) + 0.5) / n * r
    tt = (np.arange(n) + 0.5) / n * 2 * math.pi
    R, T = np.meshgrid(rr, tt, indexing="ij")
    return np.sum(g(c[0] + R * np.cos(T), c[1] + R * np.sin(T)) * R) * (r / n) * (2 * math.pi / n)


def div_curl(F, x, y, h=1e-5):
    Px = (F(x + h, y)[0] - F(x - h, y)[0]) / (2 * h)
    Qy = (F(x, y + h)[1] - F(x, y - h)[1]) / (2 * h)
    Qx = (F(x + h, y)[1] - F(x - h, y)[1]) / (2 * h)
    Py = (F(x, y + h)[0] - F(x, y - h)[0]) / (2 * h)
    return Px + Qy, Qx - Py


fields = {
    "source (x, y)": lambda x, y: (x, y),
    "rotation (-y, x)": lambda x, y: (-y, x),
    "shear (y, 0)": lambda x, y: (y, 0 * x),
    "saddle (x, -y)": lambda x, y: (x, -y),
    "mixed (x^2, xy)": lambda x, y: (x * x, x * y),
}
print("Gauss and Green on the circle of radius 0.7 about (0.4, 0.2):")
c, r = (0.4, 0.2), 0.7
for name, F in fields.items():
    fl, ci = circle_flux_circ(F, c, r)
    dv = disc_integral(lambda x, y: div_curl(F, x, y)[0], c, r)
    cu = disc_integral(lambda x, y: div_curl(F, x, y)[1], c, r)
    print(f"  {name:<18} flux {fl:+.5f} = int div {dv:+.5f};  circulation {ci:+.5f} = int curl {cu:+.5f}")

# (a) Line integrals.
t = np.linspace(0, 1, 1_000_001)
def line(F, xs, ys):
    P, Q = F(xs, ys)
    return np.trapezoid(P * np.gradient(xs, t) + Q * np.gradient(ys, t), t)
G = lambda x, y: (y, x)  # grad of xy
print(f"\n(a) F = grad(xy) from (0,0) to (1,1): straight {line(G, t, t):.6f}, parabola {line(G, t, t * t):.6f}, f(1,1) - f(0,0) = 1")
R = lambda x, y: (-y, x)
print(f"    F = (-y, x): straight {line(R, t, t):.6f}, parabola y = x^2 {line(R, t, t * t):.6f}  (path dependent)")
print(f"    F = (-y, x) round the unit circle: {circle_flux_circ(R)[1]:.6f} = 2 pi = {2 * math.pi:.6f}")
# Work against gravity: F = (0, -m g) on any path from height 0 to 10 with m = 2, g = 9.81.
print(f"    gravity: work by F = (0, -2 * 9.81) from height 0 to 10: {-2 * 9.81 * 10:.1f} J on any path")

# (b) The vortex: zero curl away from the origin, circulation 2 pi round it.
V = lambda x, y: (-y / (x * x + y * y), x / (x * x + y * y))
print(f"\n(b) vortex: curl at (1, 0.5) = {div_curl(V, 1.0, 0.5)[1]:.2e}; circulation round the unit circle {circle_flux_circ(V)[1]:.6f}; round a circle not containing 0: {circle_flux_circ(V, (2, 0), 0.5)[1]:.2e}")
S = lambda x, y: (x / (x * x + y * y), y / (x * x + y * y))
print(f"    point source (x, y)/r^2: div at (1, 0.5) = {div_curl(S, 1.0, 0.5)[0]:.2e}; flux through the unit circle {circle_flux_circ(S)[0]:.6f}")
# 3D point charge: flux of r/|r|^3 through a sphere of any radius = 4 pi.
for rad in (0.5, 2.0):
    print(f"    3D: flux of r/|r|^3 through the sphere of radius {rad}: (1/r^2)(4 pi r^2) = {4 * math.pi:.6f}")

# (c) Area by Green: (1/2) closed integral of x dy - y dx; ellipse a = 3, b = 2.
a, b = 3, 2
x, y = a * np.cos(TH), b * np.sin(TH)
dx, dy = -a * np.sin(TH) * dth, b * np.cos(TH) * dth
print(f"\n(c) ellipse area by Green: {0.5 * np.sum(x * dy - y * dx):.6f} = pi a b = {math.pi * a * b:.6f}")
# Planimeter-style: area of a unit square traversed anticlockwise.
sq = np.array([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]], float)
print(f"    shoelace for the unit square: {0.5 * sum(sq[i, 0] * sq[i + 1, 1] - sq[i + 1, 0] * sq[i, 1] for i in range(4)):.1f}")

# (d) Identities, numerically.
f = lambda x, y, z: x * x * y + np.sin(y * z)
h = 1e-4
def grad(f, p):
    e = np.eye(3) * h
    return np.array([(f(*(p + e[i])) - f(*(p - e[i]))) / (2 * h) for i in range(3)])
p = np.array([0.3, -0.7, 1.1])
def curl_of(Fv, p):
    J = np.array([(Fv(p + np.eye(3)[i] * h) - Fv(p - np.eye(3)[i] * h)) / (2 * h) for i in range(3)]).T  # J[i, j] = dF_i/dx_j
    return np.array([J[2, 1] - J[1, 2], J[0, 2] - J[2, 0], J[1, 0] - J[0, 1]])
print(f"\n(d) curl grad f at p: {curl_of(lambda q: grad(f, q), p).round(5).tolist()}")
A = lambda q: np.array([q[1] * q[2], np.sin(q[0]), q[0] * q[1] ** 2])
def div_of(Fv, p):
    return sum((Fv(p + np.eye(3)[i] * h)[i] - Fv(p - np.eye(3)[i] * h)[i]) / (2 * h) for i in range(3))
print(f"    div curl A at p: {div_of(lambda q: curl_of(A, q), p):.2e}")

# (e) Continuity equation in 1D: v(x) = -x contracts a density; Gaussian variance shrinks as s^2 e^(-2t).
x0 = rng.normal(0, 1, 200_000)
tt = 0.5
xt = x0 * math.exp(-tt)
print(f"\n(e) v = -x for t = 0.5: sd {xt.std():.4f}, predicted e^(-0.5) = {math.exp(-0.5):.4f}; peak density {1 / (math.sqrt(2 * math.pi) * math.exp(-tt)):.4f} (up from {1 / math.sqrt(2 * math.pi):.4f})")
# Check the PDE: d rho/dt + d(rho v)/dx = 0 at x = 0.3 for rho(x, t) = N(0, e^(-2t)).
rho = lambda x, t: np.exp(-x * x / (2 * math.exp(-2 * t))) / math.sqrt(2 * math.pi * math.exp(-2 * t))
xq, k = 0.3, 1e-5
lhs = (rho(xq, tt + k) - rho(xq, tt - k)) / (2 * k) + ((rho(xq + k, tt) * -(xq + k)) - (rho(xq - k, tt) * -(xq - k))) / (2 * k)
print(f"    residual of d rho/dt + d(rho v)/dx at x = 0.3: {lhs:.1e}")
# Ornstein-Uhlenbeck / Fokker-Planck: dX = -X dt + sqrt 2 dW keeps N(0, 1) stationary: flux -x p - p' = 0.
xs = np.linspace(-4, 4, 80_001)
p0 = np.exp(-xs**2 / 2) / math.sqrt(2 * math.pi)
J = -xs * p0 - np.gradient(p0, xs)
print(f"    OU with D = 1: probability flux J = -x p - p' for p = N(0, 1), by finite differences: max |J| = {np.max(np.abs(J[1:-1])):.1e}")
X = rng.normal(0, 3, 100_000)
for _ in range(2000):
    X = X - X * 0.005 + math.sqrt(2 * 0.005) * rng.standard_normal(X.size)
print(f"    simulate dX = -X dt + sqrt 2 dW from sd 3 to t = 10: sd {X.std():.3f} (stationary 1)")

# Faded example: F = (x y, y z, z x) on the unit cube: div = y + z + x, int = 3/2.
print(f"\nfaded: int over the unit cube of div (xy, yz, zx) = int (x + y + z) = 3/2; flux: faces x = 1 give int y = 1/2, three such faces: 3/2")

# Exercises.
print(f"\nVC.3: F = (2x y + z, x^2, x): potential x^2 y + x z; work from (0,0,0) to (1,2,3) = {1 * 2 + 3}")
print(f"VC.5: circulation of (-y^3, x^3) round the unit circle = int (3x^2 + 3y^2) over the disc = 3 pi/2 = {1.5 * math.pi:.5f}; numeric {circle_flux_circ(lambda x, y: (-y**3, x**3))[1]:.5f}")
print(f"VC.6: flux of (x, y, z) out of the sphere of radius 2 = 3 * (4/3) pi 8 = {32 * math.pi:.4f}")
print(f"VC.8: div of r/|r|^3 in 3D away from 0: 0; in 2D (x, y)/r^2: 0")

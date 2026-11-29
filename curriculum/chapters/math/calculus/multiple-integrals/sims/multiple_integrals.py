"""Multiple integrals and change of variables: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/calculus/multiple-integrals/sims/multiple_integrals.py
"""

import math

import numpy as np

rng = np.random.default_rng(0)

# Hook: the Gaussian integral over squares and discs.
for R in (1, 2, 3):
    sq = math.erf(R) ** 2 * math.pi  # (int_-R^R e^-x^2)^2
    disc = math.pi * (1 - math.exp(-R * R))
    print(f"hook: R = {R}: disc {disc:.6f} <= square {sq:.6f} <= disc of radius R sqrt 2 {math.pi * (1 - math.exp(-2 * R * R)):.6f}")
print(f"      limit pi = {math.pi:.6f}, so int e^-x^2 = sqrt(pi) = {math.sqrt(math.pi):.6f}")

# (a) Fubini on a rectangle and on a triangle.
n = 2000
x = (np.arange(n) + 0.5) / n
X, Y = np.meshgrid(x, x, indexing="ij")
print(f"\n(a) int_[0,1]^2 x y^2 = 1/6 = {1 / 6:.6f}; midpoint grid {(X * Y**2).mean():.6f}")
print(f"    int over the triangle 0 <= y <= x <= 1 of x y = 1/8; grid {((X * Y) * (Y <= X)).mean():.6f}")
print(f"    swap the order: int_0^1 int_x^1 e^(y^2) dy dx = int_0^1 y e^(y^2) dy = (e - 1)/2 = {(math.e - 1) / 2:.6f}; grid {(np.exp(Y**2) * (Y >= X)).mean():.6f}")
# Fubini fails without absolute integrability.
# The inner integral in y is [y/(x^2 + y^2)] from 0 to 1 = 1/(1 + x^2); check it at x = 0.5 by quadrature.
t = (np.arange(10**6) + 0.5) / 10**6
xx = 0.5
print(f"    (x^2 - y^2)/(x^2 + y^2)^2: inner dy at x = 0.5: {np.mean((xx**2 - t**2) / (xx**2 + t**2) ** 2):.6f} = 1/(1 + x^2) = {1 / 1.25:.6f}")
print(f"    dy then dx = int_0^1 dx/(1 + x^2) = pi/4 = {math.pi / 4:.6f}; dx then dy = -pi/4 by symmetry; int |f| = infinity")

# (b) Linear change of variables.
A = np.array([[2.0, 1.0], [0.5, 1.5]])
print(f"\n(b) det A = {np.linalg.det(A):.4f}: the unit square maps to a parallelogram of area {abs(np.linalg.det(A)):.4f}")
# Area of the ellipse x^2/a^2 + y^2/b^2 <= 1 is pi a b.
a, b = 3, 2
pts = rng.uniform(-1, 1, (10**6, 2)) * [a, b]
print(f"    ellipse a = 3, b = 2: pi a b = {math.pi * a * b:.4f}; Monte Carlo {4 * a * b * np.mean((pts[:, 0] / a) ** 2 + (pts[:, 1] / b) ** 2 <= 1):.4f}")

# (c) Polar and spherical.
print(f"\n(c) int over the unit disc of (x^2 + y^2) = 2 pi int_0^1 r^3 dr = pi/2 = {math.pi / 2:.6f}")
pts = rng.uniform(-1, 1, (10**6, 2))
r2 = (pts**2).sum(1)
print(f"    Monte Carlo {4 * np.mean(r2 * (r2 <= 1)):.4f}")
print(f"    volume of the unit ball in R^3: 4 pi/3 = {4 * math.pi / 3:.6f}")
print(f"    int_R^3 e^-|x|^2 = pi^(3/2) = {math.pi**1.5:.6f}; spherical 4 pi int r^2 e^-r^2 = 4 pi sqrt(pi)/4 = {4 * math.pi * math.sqrt(math.pi) / 4:.6f}")

# (d) Densities: Y = e^X, X ~ N(0,1), and an affine coupling layer.
y = 2.0
pY = math.exp(-math.log(y) ** 2 / 2) / math.sqrt(2 * math.pi) / y
Z = rng.standard_normal(10**6)
Yv = np.exp(Z)
h = 0.01
print(f"\n(d) lognormal density at y = 2: {pY:.5f}; histogram estimate {np.mean(np.abs(Yv - y) < h) / (2 * h):.5f}")
print(f"    mean of e^X = e^(1/2) = {math.exp(0.5):.5f}; simulated {Yv.mean():.5f}")
# Y = sigma X + mu in d dimensions: log det = sum log sigma.
# A two-dimensional affine coupling: y1 = x1, y2 = x2 e^(s(x1)) + t(x1), s(x1) = 0.5 x1, t = x1^2.
x1, x2 = 0.8, -0.3
s = 0.5 * x1
J = np.array([[1, 0], [0.5 * x2 * math.exp(s) + 2 * x1, math.exp(s)]])
print(f"    coupling layer at x = ({x1}, {x2}): Jacobian {J.round(4).tolist()}, det = e^s = {np.linalg.det(J):.5f} = {math.exp(s):.5f}")
# log-likelihood of y under the flow y = T(x), x ~ N(0, I).
yy = np.array([x1, x2 * math.exp(s) + x1**2])
logp = -0.5 * (x1**2 + x2**2) - math.log(2 * math.pi) - s
print(f"    y = T(x) = {yy.round(4).tolist()}; log p_Y(y) = log p_X(x) - log|det DT| = {-0.5 * (x1**2 + x2**2) - math.log(2 * math.pi):.5f} - {s:.1f} = {logp:.5f}")

# (e) High dimensions.
def V(d):
    return math.exp(d / 2 * math.log(math.pi) - math.lgamma(d / 2 + 1))
print("\n(e) volume of the unit ball:", ", ".join(f"V_{d} = {V(d):.4f}" for d in (1, 2, 3, 4, 5, 6, 10, 20)))
print(f"    largest at d = {max(range(1, 40), key=V)}; V_100 = {V(100):.3e}")
for d in (2, 10, 100, 1000):
    print(f"    d = {d:<5} fraction of the ball within 0.01 of the surface: {1 - 0.99**d:.4f};  ball / cube [-1, 1]^d: 10^{(d / 2 * math.log(math.pi) - math.lgamma(d / 2 + 1) - d * math.log(2)) / math.log(10):.1f}")
for d in (1, 10, 100, 1000):
    r = np.linalg.norm(rng.standard_normal((20000, d)), axis=1)
    print(f"    d = {d:<5} |x| for x ~ N(0, I): mean {r.mean():.3f} (sqrt d = {math.sqrt(d):.3f}), sd {r.std():.3f}")

# Faded example: int over the quarter annulus 1 <= r <= 2, 0 <= theta <= pi/2 of x.
print(f"\nfaded: int of x over the quarter annulus = (8 - 1)/3 = {7 / 3:.5f}")
pts = rng.uniform(0, 2, (10**6, 2))
r = np.hypot(pts[:, 0], pts[:, 1])
print(f"       Monte Carlo {4 * np.mean(pts[:, 0] * ((r >= 1) & (r <= 2))):.4f}")

# Exercises.
print(f"\nMI.3: int_0^2 int_(y/2)^1 e^(x^2) dx dy = e - 1 = {math.e - 1:.5f}")
print(f"MI.5: area of the region bounded by r = 1 + cos theta (cardioid) = 3 pi/2 = {1.5 * math.pi:.5f}")
th = np.linspace(0, 2 * math.pi, 200001)
print(f"      numeric {np.trapezoid(0.5 * (1 + np.cos(th)) ** 2, th):.5f}")
print(f"MI.6: volume of the cone z = 2 - r over r <= 2: 8 pi/3 = {8 * math.pi / 3:.5f}")
print(f"MI.7: E|X| for X ~ N(0, I_3) = 2 sqrt(2/pi) = {2 * math.sqrt(2 / math.pi):.5f}; simulated {np.linalg.norm(rng.standard_normal((10**6, 3)), axis=1).mean():.5f}")
print(f"MI.8: Y = X^2, X ~ U(0, 1): p_Y(y) = 1/(2 sqrt y); P(Y < 1/4) = 1/2")
print(f"MI.11: Box-Muller: R = sqrt(-2 log U1), Theta = 2 pi U2;", end=" ")
U = rng.random((2, 10**6))
z = np.sqrt(-2 * np.log(U[0])) * np.cos(2 * math.pi * U[1])
print(f"mean {z.mean():.4f}, var {z.var():.4f}, P(z < 1) = {np.mean(z < 1):.4f} vs {0.5 * (1 + math.erf(1 / math.sqrt(2))):.4f}")
print(f"MI.12: V_d = (2 pi/d) V_(d-2): V_5 = 2pi/5 * V_3 = {2 * math.pi / 5 * V(3):.4f}")

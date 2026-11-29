"""Holomorphic functions and Cauchy–Riemann: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/complex/holomorphic-functions/sims/holomorphic.py
"""

import numpy as np
from math import factorial

rng = np.random.default_rng(0)


def jacobian(f, z, h=1e-6):
    """Real 2x2 Jacobian of f viewed as a map R^2 -> R^2, by central differences."""
    fx = (f(z + h) - f(z - h)) / (2 * h)
    fy = (f(z + 1j * h) - f(z - 1j * h)) / (2 * h)
    return np.array([[fx.real, fy.real], [fx.imag, fy.imag]])


def cr_residual(f, z):
    J = jacobian(f, z)
    return abs(J[0, 0] - J[1, 1]) + abs(J[0, 1] + J[1, 0])


holo = {"z^2": lambda z: z * z, "e^z": np.exp, "1/z": lambda z: 1 / z, "sin z": np.sin, "z^3 - 2z": lambda z: z**3 - 2 * z}
nonholo = {"conj z": np.conj, "|z|^2": lambda z: abs(z) ** 2 + 0j, "Re z": lambda z: z.real + 0j, "x + 0.4y^2 + 2iy": lambda z: z.real + 0.4 * z.imag**2 + 2j * z.imag}
pts = rng.normal(size=20) + 1j * rng.normal(size=20)
for name, f in holo.items():
    r = max(cr_residual(f, z) for z in pts)
    print(f"{name:10s} max CR residual {r:.1e}")
    assert r < 1e-5
for name, f in nonholo.items():
    r = min(cr_residual(f, z) for z in pts)
    print(f"{name:18s} min CR residual {r:.2f} (fails)")
    assert r > 1e-3
# |z|^2 satisfies CR only at 0
assert cr_residual(lambda z: abs(z) ** 2 + 0j, 0j) < 1e-6

# the Jacobian of a holomorphic map is f'(z) as a rotation-scaling matrix
z0 = 0.8 + 0.5j
J = jacobian(lambda z: z * z, z0)
d = 2 * z0
assert np.allclose(J, [[d.real, -d.imag], [d.imag, d.real]], atol=1e-6)
print("z^2 at 0.8+0.5i: Jacobian", J.round(3).tolist(), "= multiplication by f'(z0) =", d)

# conj z: the difference quotient depends on direction
for direction in [1, 1j, (1 + 1j) / np.sqrt(2)]:
    h = 1e-6 * direction
    print("conj: direction", np.round(direction, 3), "quotient", np.round((np.conj(z0 + h) - np.conj(z0)) / h, 6))


# harmonic: Re z^2, Re e^z, Im z^2
def laplacian(u, x, y, h=1e-4):
    return (u(x + h, y) + u(x - h, y) + u(x, y + h) + u(x, y - h) - 4 * u(x, y)) / h**2


for u in [lambda x, y: x * x - y * y, lambda x, y: np.exp(x) * np.cos(y), lambda x, y: 2 * x * y]:
    assert abs(laplacian(u, 0.3, -0.7)) < 1e-4
print("Re z^2, Re e^z, Im z^2 are harmonic")

# radius of convergence: 1/(1 + x^2) is smooth on R but its Taylor series at 0 has radius 1
coeffs = [(-1) ** (k // 2) if k % 2 == 0 else 0 for k in range(80)]
x = 1.05
partial = np.cumsum([c * x**k for k, c in enumerate(coeffs)])
print("Taylor partial sums of 1/(1+x^2) at x = 1.05:", partial[[10, 20, 40, 79]].round(2), "(diverging; true value", round(1 / (1 + x * x), 4), ")")
assert abs(partial[-1]) > 10

# Taylor coefficients from values on a circle (discrete Cauchy formula): a_n = mean of f(re^{it}) e^{-int} / r^n
M, r = 256, 0.7
t = 2 * np.pi * np.arange(M) / M
vals = np.exp(r * np.exp(1j * t))
a = np.fft.fft(vals) / M / r ** np.arange(M)
for n in range(6):
    assert abs(a[n] - 1 / factorial(n)) < 1e-12
print("coefficients of e^z from its values on |z| = 0.7:", a[:6].real.round(6), "= 1/n!")


# conformality: angle between images of two directions
def image_angle(f, z0, d1, d2, h=1e-6):
    w1 = (f(z0 + h * d1) - f(z0)) / h
    w2 = (f(z0 + h * d2) - f(z0)) / h
    return np.degrees(np.angle(w2 / w1))


for name, f in [("z^2", lambda z: z * z), ("e^z", np.exp), ("sin z", np.sin)]:
    ang = image_angle(f, 0.6 + 0.4j, 1, 1j)
    print(f"{name}: 90° maps to {ang:.4f}°")
    assert abs(ang - 90) < 1e-3
ang0 = image_angle(lambda z: z * z, 0, 1, np.exp(1j * np.pi / 4), h=1e-3)
print("z^2 at 0: 45° maps to", round(ang0, 3), "° (doubled)")
assert abs(ang0 - 90) < 1e-6
print("conj: 90° maps to", round(image_angle(np.conj, 0.6 + 0.4j, 1, 1j), 3), "° (reversed)")

# Mobius map (z - i)/(z + i) sends the upper half plane into the unit disc
z = rng.normal(size=1000) + 1j * np.abs(rng.normal(size=1000))
w = (z - 1j) / (z + 1j)
assert np.all(np.abs(w) < 1)
print("(z - i)/(z + i): 1000 random points of the upper half plane all land in |w| < 1")

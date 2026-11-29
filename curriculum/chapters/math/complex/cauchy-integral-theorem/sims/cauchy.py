"""Cauchy's theorem and integral formula: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/complex/cauchy-integral-theorem/sims/cauchy.py
"""

import numpy as np
from math import factorial, pi, e, sqrt, exp

def circle(c=0, r=1, N=4096):
    t = np.linspace(0, 2 * np.pi, N, endpoint=False)
    z = c + r * np.exp(1j * t)
    dz = 1j * r * np.exp(1j * t) * (2 * np.pi / N)
    return z, dz   # trapezoid rule on a periodic integrand: spectrally accurate

def loop_integral(f, c=0, r=1, N=4096):
    z, dz = circle(c, r, N)
    return np.sum(f(z) * dz)

def path_integral(f, pts, N=20000):
    """Integral along the polygon through pts, by the midpoint rule on each segment."""
    total = 0
    for a, b in zip(pts[:-1], pts[1:]):
        s = (np.arange(N) + 0.5) / N
        z = a + (b - a) * s
        total += np.sum(f(z)) * (b - a) / N
    return total

# ---- the basic integral: ∮ zⁿ dz = 2πi if n = −1, else 0 ----
for n in range(-4, 4):
    I = loop_integral(lambda z: z ** n, c=0, r=1.7)
    assert abs(I - (2j * pi if n == -1 else 0)) < 1e-9
print("∮ zⁿ dz round 0 is 2πi for n = −1 and 0 for other integers n (radius 1.7)")
# round a circle NOT enclosing 0, 1/z integrates to 0
assert abs(loop_integral(lambda z: 1 / z, c=2, r=1)) < 1e-9

# ---- path independence for z², and its failure for z̄ ----
A = path_integral(lambda z: z ** 2, [0, 1 + 1j]); B = path_integral(lambda z: z ** 2, [0, 1, 1 + 1j])
assert abs(A - (1 + 1j) ** 3 / 3) < 1e-8 and abs(B - A) < 1e-8
print(f"∫ z² dz from 0 to 1+i: straight {A:.6f}, via 1: {B:.6f}, exact (1+i)³/3 = {(1 + 1j) ** 3 / 3:.6f}")
A = path_integral(np.conj, [0, 1 + 1j]); B = path_integral(np.conj, [0, 1, 1 + 1j])
print(f"∫ z̄ dz from 0 to 1+i: straight {A:.6f}, via 1: {B:.6f}; difference {B - A:.6f} = 2i × area 1/2")
assert abs(A - 1) < 1e-8 and abs(B - (1 + 1j)) < 1e-8
# ∮ z̄ dz round a circle of radius r = 2πi r² (Green: 2i × area)
for r in (0.5, 1, 2):
    assert abs(loop_integral(np.conj, 0.3 + 0.1j, r) - 2j * pi * r * r) < 1e-9

# ---- the pm-contour presets: 1/(z² + 1) round both poles gives 0, round one gives ±π ----
f = lambda z: 1 / (z * z + 1)
print("∮ 1/(z²+1) round |z| = 2:", np.round(loop_integral(f, 0, 2), 10), "; round i:", np.round(loop_integral(f, 1j, 0.5), 10), "; round −i:", np.round(loop_integral(f, -1j, 0.5), 10))
assert abs(loop_integral(f, 0, 2)) < 1e-9 and abs(loop_integral(f, 1j, 0.5) - pi) < 1e-9 and abs(loop_integral(f, -1j, 0.5) + pi) < 1e-9
assert abs(loop_integral(lambda z: np.exp(z) / z, 0.4, 1) - 2j * pi) < 1e-9

# ---- the integral formula and derivatives ----
a = 0.3 + 0.2j
for n in range(5):
    In = factorial(n) / (2j * pi) * loop_integral(lambda z: np.exp(z) / (z - a) ** (n + 1), 0, 1)
    assert abs(In - np.exp(a)) < 1e-10          # every derivative of eᶻ is eᶻ
print(f"Cauchy's formula: (n!/2πi)∮ eᶻ/(z − a)ⁿ⁺¹ dz = e^a = {np.exp(a):.6f} for n = 0..4")
# Taylor coefficients of 1/(1 − z) from the formula: all 1
for n in range(6):
    cn = loop_integral(lambda z: 1 / (1 - z) / z ** (n + 1), 0, 0.5) / (2j * pi)
    assert abs(cn - 1) < 1e-10
# the radius of convergence of 1/(1 + x²) at 0 is 1: the series Σ(−1)ⁿx²ⁿ diverges at x = 1.2, though the function is smooth
x = 1.2; partial = [sum((-1) ** n * x ** (2 * n) for n in range(N)) for N in (10, 20, 40)]
print(f"Taylor partial sums of 1/(1 + x²) at x = 1.2: {[round(p, 1) for p in partial]}, true value {1 / (1 + x * x):.4f}")
assert abs(partial[-1]) > 1e3

# ---- Cauchy estimates: |f⁽ⁿ⁾(0)| ≤ n! M / rⁿ for eᶻ on |z| = r ----
for n in range(1, 8):
    r = n                                    # the best radius for eᶻ is r = n
    bound = factorial(n) * exp(r) / r ** n
    assert 1 <= bound
print("Cauchy estimate for eᶻ at 0 with r = n: n! eⁿ / nⁿ ≥ 1 = |f⁽ⁿ⁾(0)|, e.g. n = 5:", round(factorial(5) * exp(5) / 5 ** 5, 3))

# ---- mean value property and maximum modulus (pm-maxmod presets) ----
fs = {"poly": lambda z: (z - (0.6 + 0.2j)) * (z + (0.7 + 0.5j)), "cube": lambda z: z ** 3 - z, "exp": np.exp, "cos": np.cos}
c, r = 0.2 + 0.1j, 0.9
for name, g in fs.items():
    z, _ = circle(c, r)
    mean = np.mean(g(z))
    assert abs(mean - g(c)) < 1e-10
    # max over a polar grid of the closed disc is attained on the boundary circle
    rr = np.linspace(0, r, 200)[:, None]; tt = np.linspace(0, 2 * np.pi, 720, endpoint=False)[None, :]
    vals = np.abs(g(c + rr * np.exp(1j * tt)))
    assert vals[:-1].max() <= vals[-1].max() + 1e-12
print("mean value property and maximum on the boundary: checked for the four functions of the maximum-modulus scene")
# |eᶻ| on the closed unit disc has its maximum e at z = 1
z, _ = circle(0, 1); assert abs(np.abs(np.exp(z)).max() - e) < 1e-6

# ---- a real integral by shifting a contour: ∫ e^(−x²) cos(2bx) dx = √π e^(−b²) ----
xs = np.linspace(-12, 12, 400001); dx = xs[1] - xs[0]
for b in (0.5, 1, 2):
    val = np.sum(np.exp(-xs ** 2) * np.cos(2 * b * xs)) * dx
    assert abs(val - sqrt(pi) * exp(-b * b)) < 1e-9
print(f"∫ e^(−x²) cos(2x) dx = {np.sum(np.exp(-xs ** 2) * np.cos(2 * xs)) * dx:.8f} = √π/e = {sqrt(pi) / e:.8f}")
# the vertical sides of the rectangle [−R, R] × [0, b] vanish: |∫| ≤ b · e^(−R² + b²)
print(f"side bound at R = 10, b = 1: {1 * exp(-100 + 1):.2e}")

# ---- Liouville: sin is unbounded: |sin(iy)| = sinh y ----
for y in (1, 5, 10):
    assert abs(abs(np.sin(1j * y)) - np.sinh(y)) < 1e-9 * np.sinh(y)
print("|sin(10i)| = sinh 10 =", round(float(np.sinh(10)), 1))

# ---- winding numbers: (1/2πi)∮ dz/(z − a) for a loop that goes round twice ----
t = np.linspace(0, 4 * np.pi, 20000, endpoint=False); zz = np.exp(1j * t) * (1 + 0.3 * np.cos(3 * t)); dzz = np.roll(zz, -1) - zz
for a, w in [(0, 2), (0.2 + 0.1j, 2), (3, 0)]:
    n = np.sum(dzz / ((zz + np.roll(zz, -1)) / 2 - a)) / (2j * pi)
    assert abs(n - w) < 1e-3
print("winding numbers of a doubly-traversed loop: 2 round 0 and 0.2+0.1i, 0 round 3")
print("all checks passed")

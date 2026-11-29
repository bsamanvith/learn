"""Residues and contour integration: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/complex/residues/sims/residues.py
"""

import numpy as np
from math import pi, e, sqrt, sin, cos, cosh, sinh, exp, factorial

def loop(f, c=0, r=1, N=8192):
    t = np.linspace(0, 2 * np.pi, N, endpoint=False)
    z = c + r * np.exp(1j * t)
    return np.sum(f(z) * 1j * r * np.exp(1j * t)) * 2 * np.pi / N

def res(f, c, r=1e-2):
    """Residue at c as (1/2πi)∮ f round a small circle."""
    return loop(f, c, r) / (2j * pi)

def quad(f, a, b, N=2_000_001):
    x = np.linspace(a, b, N); y = f(x)
    return (b - a) / (N - 1) * (np.sum(y) - (y[0] + y[-1]) / 2)

# ---- Laurent coefficients ----
# e^(1/z) = Σ 1/(n! zⁿ): the coefficient of z^(−n) is 1/n!
f = lambda z: np.exp(1 / z)
for n in range(0, 6):
    cn = loop(lambda z: f(z) * z ** (n - 1), 0, 1) / (2j * pi)   # coefficient of z^(−n)
    assert abs(cn - 1 / factorial(n)) < 1e-12
print("e^(1/z): Laurent coefficients of z^(−n) are 1/n! (n = 0..5); residue 1")
# 1/(z(z − 1)): on 0 < |z| < 1 it is −1/z − 1 − z − z² − …; on |z| > 1 it is 1/z² + 1/z³ + …
g = lambda z: 1 / (z * (z - 1))
inner = [loop(lambda z: g(z) / z ** (k + 1), 0, 0.5) / (2j * pi) for k in (-1, 0, 1, 2)]
outer = [loop(lambda z: g(z) / z ** (k + 1), 0, 2) / (2j * pi) for k in (-3, -2, -1, 0)]
print("1/(z(z−1)) on 0<|z|<1, coefficients of z^-1, z^0, z^1, z^2:", np.round(np.real(inner), 10))
print("              on |z|>1, coefficients of z^-3, z^-2, z^-1, z^0:", np.round(np.real(outer), 10))
assert np.allclose(inner, [-1, -1, -1, -1]) and np.allclose(outer, [1, 1, 0, 0])

# ---- residue formulas ----
assert abs(res(lambda z: np.exp(z) / z ** 2, 0) - 1) < 1e-10                 # pole of order 2: (e^z)' at 0
assert abs(res(lambda z: 1 / np.tan(pi * z), 3) - 1 / pi) < 1e-10            # cot πz has residue 1/π at integers, so π cot πz has 1
assert abs(res(lambda z: (z * z - 1) / (z * z + 1), 1j) - 1j) < 1e-10        # g/h' = −2/(2i) = i
assert abs(res(lambda z: (z * z - 1) / (z * z + 1), -1j) + 1j) < 1e-10
assert abs(res(lambda z: 1 / (z ** 4 + 1), np.exp(1j * pi / 4)) - 1 / (4 * np.exp(3j * pi / 4))) < 1e-10
assert abs(res(lambda z: np.sin(z) / z ** 4, 0) + 1 / 6) < 1e-10               # sin z/z⁴ = 1/z³ − 1/(6z) + …
assert abs(res(lambda z: 1 / (z ** 2 * np.sin(z)), 0) - 1 / 6) < 1e-10          # 1/(z² sin z) = 1/z³ + 1/(6z) + …
print("residues: e^z/z² → 1; cot πz at 3 → 1/π; (z²−1)/(z²+1) at ±i → ±i; sin z/z⁴ → −1/6; 1/(z² sin z) → 1/6")

# ---- real integrals ----
I1 = quad(lambda x: 1 / (1 + x * x), -4000, 4000) + 2 / 4000      # add the tails 2∫_R^∞ dx/x² ≈ 2/R
I2 = quad(lambda x: 1 / (1 + x ** 4), -400, 400)
I3 = quad(lambda x: np.cos(x) / (1 + x * x), -4000, 4000, 8_000_001)
print(f"∫ dx/(1+x²) = {I1:.6f} (π = {pi:.6f});  ∫ dx/(1+x⁴) = {I2:.8f} (π/√2 = {pi / sqrt(2):.8f});  ∫ cos x/(1+x²) = {I3:.6f} (π/e = {pi / e:.6f})")
assert abs(I1 - pi) < 1e-6 and abs(I2 - pi / sqrt(2)) < 1e-7 and abs(I3 - pi / e) < 1e-5
# the semicircle scene: segment + arc = π for every R > 1, and the arc → 0
for R in (1.5, 3, 10):
    t = np.linspace(0, np.pi, 200001); z = R * np.exp(1j * t)
    arc = np.trapezoid(1 / (1 + z * z) * 1j * z, t)
    seg = quad(lambda x: 1 / (1 + x * x), -R, R, 200001)
    assert abs(seg + arc - pi) < 1e-8 and abs(arc) <= pi * R / (R * R - 1) + 1e-12
print("semicircle: segment + arc = π for R = 1.5, 3, 10, and |arc| ≤ πR/(R² − 1)")
# trigonometric integral: ∫₀^{2π} dθ/(2 + cos θ) = 2π/√3
th = np.linspace(0, 2 * pi, 4096, endpoint=False)
I4 = np.mean(1 / (2 + np.cos(th))) * 2 * pi
assert abs(I4 - 2 * pi / sqrt(3)) < 1e-12
print(f"∫₀^2π dθ/(2 + cos θ) = {I4:.10f} = 2π/√3")
# general: ∫₀^{2π} dθ/(a + b cos θ) = 2π/√(a² − b²) for a > |b|
for a_, b_ in ((3, 1), (5, 4), (2, -1.5)):
    assert abs(np.mean(1 / (a_ + b_ * np.cos(th))) * 2 * pi - 2 * pi / sqrt(a_ * a_ - b_ * b_)) < 1e-9
# Dirichlet: ∫₀^∞ sin x / x dx = π/2 (indented contour); check via the sine integral to 2000 plus tail ~ cos(R)/R
x = np.linspace(1e-12, 2000 * pi, 20_000_001); Si = np.trapezoid(np.sin(x) / x, x)
print(f"∫₀^(2000π) sin x/x dx = {Si:.6f}  (π/2 = {pi / 2:.6f})")
assert abs(Si - pi / 2) < 1e-3
# keyhole: ∫₀^∞ x^(a−1)/(1 + x) dx = π / sin(πa); a = 1/3 gives 2π/√3. Substitute x = u³ to remove the singularity:
# x^(−2/3) dx = 3 du, so the integral is ∫₀^∞ 3 du/(1 + u³)
I5 = quad(lambda u: 3 / (1 + u ** 3), 0, 3000) + 3 / (2 * 3000 ** 2)
assert abs(I5 - pi / sin(pi / 3)) < 1e-6
print(f"∫₀^∞ x^(−2/3)/(1 + x) dx = {I5:.6f} = π/sin(π/3) = 2π/√3 = {2 * pi / sqrt(3):.6f}")

# ---- sums by residues: π cot(πz) ----
S2 = sum(1 / n ** 2 for n in range(1, 2_000_001)) + 1 / 2_000_000
assert abs(S2 - pi ** 2 / 6) < 1e-11
for a in (0.5, 1, 2):
    S = 1 / a ** 2 + 2 * sum(1 / (n * n + a * a) for n in range(1, 200001)) + 2 / 200000
    assert abs(S - pi / a / np.tanh(pi * a)) < 1e-8
print(f"Σ 1/n² = π²/6 = {pi ** 2 / 6:.10f};  Σ_(n∈Z) 1/(n² + a²) = (π/a) coth(πa) for a = 0.5, 1, 2")
# the residue of π cot(πz)/z² at 0 is −π²/3
assert abs(res(lambda z: pi / np.tan(pi * z) / z ** 2, 0, 0.3) + pi ** 2 / 3) < 1e-10

# ---- argument principle and Rouché: zeros of z⁵ + 3z + 1 ----
p = lambda z: z ** 5 + 3 * z + 1; dp = lambda z: 5 * z ** 4 + 3
roots = np.roots([1, 0, 0, 0, 3, 1])
for R, expect in ((1, 1), (2, 5)):
    N = loop(lambda z: dp(z) / p(z), 0, R) / (2j * pi)
    assert abs(N - expect) < 1e-9 and sum(abs(roots) < R) == expect
print("z⁵ + 3z + 1: 1 zero in |z| < 1, all 5 in |z| < 2 (argument principle = Rouché = numpy.roots)")
# the pm-phase presets: (z² − 1)/(z² + 1) round a loop containing 1 and i: zeros − poles = 0
rat = lambda z: (z * z - 1) / (z * z + 1)
drat = lambda z: 4 * z / (z * z + 1) ** 2
assert abs(loop(lambda z: drat(z) / rat(z), 0.5 + 0.5j, 0.9) / (2j * pi)) < 1e-9
assert abs(loop(lambda z: drat(z) / rat(z), 0.9, 0.5) / (2j * pi) - 1) < 1e-9

# ---- Fourier transform: ∫ e^(−iξx)/(1 + x²) dx = π e^(−|ξ|) ----
for xi in (0.5, 1, 2):
    F = quad(lambda x: np.cos(xi * x) / (1 + x * x), -4000, 4000, 8_000_001)
    assert abs(F - pi * exp(-abs(xi))) < 1e-5
print("∫ e^(−iξx)/(1 + x²) dx = π e^(−|ξ|) for ξ = 0.5, 1, 2")
print("all checks passed")

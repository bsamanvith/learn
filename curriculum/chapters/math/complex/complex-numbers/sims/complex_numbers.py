"""Complex numbers and the complex plane: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/complex/complex-numbers/sims/complex_numbers.py
"""

import cmath
from math import comb, factorial, pi, cos, sin, e

import numpy as np

print("1. Arithmetic and geometry")
z, w = 3 + 4j, 1 + 2j
print(f"   z = {z}, w = {w}: z + w = {z + w}, zw = {z * w}, z/w = {z / w}")
print(f"   |z| = {abs(z)}, |w| = {abs(w):.4f}, |zw| = {abs(z * w):.4f} = |z||w| = {abs(z) * abs(w):.4f}")
print(f"   arg z = {np.degrees(cmath.phase(z)):.2f}°, arg w = {np.degrees(cmath.phase(w)):.2f}°, arg zw = {np.degrees(cmath.phase(z * w)):.2f}° (sum {np.degrees(cmath.phase(z) + cmath.phase(w)):.2f}°)")
print(f"   z·conj(z) = {z * z.conjugate()} = |z|²;  1/z = conj(z)/|z|² = {z.conjugate() / abs(z)**2}")
print(f"   (1 + i)^8 = {(1 + 1j)**8}  (length √2^8 = 16, angle 8·45° = 360°)")
# Gaussian integers: (2 + i)(2 - i) = 5, and Brahmagupta–Fibonacci
print(f"   (2 + i)(2 − i) = {(2 + 1j) * (2 - 1j)};  (1² + 2²)(3² + 4²) = 125 = |(1 + 2i)(3 + 4i)|² = {abs((1 + 2j) * (3 + 4j))**2:.0f} = {abs(((1 + 2j) * (3 + 4j)).real):.0f}² + {((1 + 2j) * (3 + 4j)).imag:.0f}²")

print("\n2. Euler's formula from the series")
for th in (0.5, pi / 3, pi):
    s = sum((1j * th) ** n / factorial(n) for n in range(40))
    print(f"   θ = {th:.4f}: Σ (iθ)^n/n! = {s:.12f};  cos θ + i sin θ = {complex(cos(th), sin(th)):.12f}")
print(f"   e^(iπ) + 1 = {cmath.exp(1j * pi) + 1:.2e}")
th = 0.7
lhs = (cos(th) + 1j * sin(th)) ** 3
print(f"   de Moivre: (cos θ + i sin θ)^3 = {lhs:.10f} = cos 3θ + i sin 3θ = {complex(cos(3 * th), sin(3 * th)):.10f}")
print(f"   so cos 3θ = 4cos³θ − 3cos θ: {cos(3 * th):.10f} vs {4 * cos(th)**3 - 3 * cos(th):.10f}")
print(f"   i^i = e^(−π/2) = {(1j) ** (1j):.6f} (principal value), e^(-π/2) = {e ** (-pi / 2):.6f}")
print(f"   log(−1) principal = {cmath.log(-1)}; e^(z + 2πi) = e^z: {np.isclose(cmath.exp(0.3 + 0.2j + 2j * pi), cmath.exp(0.3 + 0.2j))}")

print("\n3. Roots of unity")
for n in (3, 5, 6, 12):
    roots = [cmath.exp(2j * pi * k / n) for k in range(n)]
    print(f"   n = {n}: sum = {abs(sum(roots)):.1e}, product = {np.prod(roots):.6f}, primitive ones k with gcd(k,n)=1: {[k for k in range(n) if np.gcd(k, n) == 1]}")
print(f"   cube roots of unity: {[f'{r:.4f}' for r in (cmath.exp(2j * pi * k / 3) for k in range(3))]}")
# 5th roots and cos 72°
print(f"   cos 72° = (√5 − 1)/4: {cos(2 * pi / 5):.10f} vs {(5 ** 0.5 - 1) / 4:.10f}")
# roots of z^4 = -16
r = [2 * cmath.exp(1j * (pi + 2 * pi * k) / 4) for k in range(4)]
print(f"   z^4 = −16: {[f'{x:.4f}' for x in r]}  (±√2 ± √2 i)")
# z^n - 1 factors into cyclotomic polynomials; product (1 - ω^k) for k = 1..n-1 equals n
for n in (5, 7, 12):
    print(f"   ∏_(k=1)^(n−1) (1 − ω^k) for n = {n}: {np.prod([1 - cmath.exp(2j * pi * k / n) for k in range(1, n)]):.6f}")
# polygon diagonals: product of chord lengths from one vertex of a unit n-gon is n
print("   so the n − 1 chords from one corner of a unit regular n-gon multiply to n: check n = 7 ->", f"{np.prod([abs(1 - cmath.exp(2j * pi * k / 7)) for k in range(1, 7)]):.6f}")

print("\n4. The fundamental theorem of algebra, by winding numbers")


def winding(roots, r, N=4000):
    t = np.linspace(0, 2 * np.pi, N + 1)
    z = r * np.exp(1j * t)
    p = np.prod([z - a for a in roots], axis=0)
    ang = np.unwrap(np.angle(p))
    return round((ang[-1] - ang[0]) / (2 * np.pi))


polys = {"z³ + z + 1": [1, 0, 1, 1], "z⁴ − 2z + 1.5": [1, 0, 0, -2, 1.5], "z⁵ − 1": [1, 0, 0, 0, 0, -1]}
for name, c in polys.items():
    rts = np.roots(c)
    mods = sorted(abs(rts))
    print(f"   {name}: roots {np.round(rts, 4)}; moduli {np.round(mods, 4)}")
    for r in (0.3, 0.7, 1.0, 1.3, 2.0):
        inside = int(np.sum(abs(rts) < r))
        print(f"      r = {r}: winding number {winding(rts, r)}, roots inside {inside}")
# Cauchy's bound: all roots of z^n + a_{n-1} z^{n-1} + ... satisfy |z| < 1 + max|a_k|
for name, c in polys.items():
    print(f"   Cauchy bound for {name}: 1 + max|a_k| = {1 + max(abs(np.array(c[1:]))):.2f} ≥ max |root| = {max(abs(np.roots(c))):.4f}")
# the double-root example from the scene
rts = [1, 1, -0.8j]
print("   (z − 1)²(z + 0.8i): winding at r = 0.9, 1.1:", winding(rts, 0.9), winding(rts, 1.1))

print("\n5. Real polynomials: complex roots come in conjugate pairs")
c = [1, -2, 5]
print(f"   z² − 2z + 5: roots {np.roots(c)} (= 1 ± 2i)")
c = [1, 0, 0, 0, 1]
rt = np.roots(c)
print(f"   z⁴ + 1: roots {np.round(rt, 4)}; real factorisation (z² + √2 z + 1)(z² − √2 z + 1):",
      np.allclose(np.polymul([1, 2**0.5, 1], [1, -2**0.5, 1]), c))
# Cardano casus irreducibilis: x^3 - 15x - 4 = 0 has root 4 = cbrt(2 + 11i) + cbrt(2 - 11i)
a = (2 + 11j) ** (1 / 3)
print(f"   Bombelli: (2 + 11i)^(1/3) = {a:.6f} = 2 + i; then (2 + i) + (2 − i) = 4, and 4³ − 15·4 − 4 = {4**3 - 15 * 4 - 4}")

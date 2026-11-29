"""Taylor series and approximation: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/calculus/taylor-series/sims/taylor.py
"""

import math

import numpy as np

rng = np.random.default_rng(0)

# Hook: small angles.
for th in (0.1, 0.5):
    print(f"hook: sin({th}) = {math.sin(th):.7f}, relative error of sin x ~ x: {abs(th - math.sin(th)) / math.sin(th):.2%}, bound x^3/6 = {th**3 / 6:.2e}")

# (b) Error bounds.
T10 = sum(1 / math.factorial(k) for k in range(11))
print(f"\n(b) T10(1) = {T10:.10f}, error {math.e - T10:.2e}, bound 3/11! = {3 / math.factorial(11):.2e}")
print(f"    sin 0.1 ~ 0.1 - 0.1^3/6 = {0.1 - 0.1**3 / 6:.7f}, error {math.sin(0.1) - (0.1 - 0.1**3 / 6):.4e}, bound {0.1**5 / 120:.4e}")
s = math.sqrt(1.1)
for n, approx in ((1, 1.05), (2, 1.04875), (3, 1.0488125)):
    print(f"    sqrt(1.1): T{n} = {approx}, error {abs(s - approx):.2e}")

# (c) Slow and failed convergence.
print(f"\n(c) 1000 terms of the series for log 2: {sum((-1) ** (k + 1) / k for k in range(1, 1001)):.5f} vs {math.log(2):.5f}")
for x in (0.9, 1.1):
    sums = [sum((-1) ** k * x ** (2 * k) for k in range(n + 1)) for n in (10, 20, 40)]
    print(f"    1/(1 + x^2) at x = {x}: partial sums {[round(v, 4) for v in sums]} vs {1 / (1 + x * x):.4f}")

# (d) Newton's method.
x, errs = 1.0, []
for _ in range(5):
    errs.append(abs(x - math.sqrt(2)))
    x = x - (x * x - 2) / (2 * x)
print("\n(d) Newton on x^2 - 2: errors", [f"{e:.3g}" for e in errs], " ratios e_{k+1}/e_k^2:", [f"{errs[i + 1] / errs[i] ** 2:.3f}" for i in range(4)], f" 1/(2 sqrt 2) = {1 / (2 * math.sqrt(2)):.3f}")
F = lambda v: (1 - v[0]) ** 2 + 5 * (v[1] - v[0] ** 2) ** 2
G = lambda v: np.array([-2 * (1 - v[0]) - 20 * v[0] * (v[1] - v[0] ** 2), 10 * (v[1] - v[0] ** 2)])
H = lambda v: np.array([[2 - 20 * (v[1] - v[0] ** 2) + 40 * v[0] ** 2, -20 * v[0]], [-20 * v[0], 10.0]])
v = np.array([-1.2, 1.3])
fs, gs = [], []
for _ in range(8):
    fs.append(F(v))
    gs.append(np.linalg.norm(G(v)))
    v = v - np.linalg.solve(H(v), G(v))
print("    Newton on the banana from (-1.2, 1.3): f =", [f"{f:.3g}" for f in fs])
print("                                        |grad| =", [f"{g:.3g}" for g in gs])

# (e) The delta method.
X = rng.normal(2, 0.1, 1_000_000)
Y = np.log(X)
print(f"\n(e) delta method: sd(log X) = {Y.std():.4f} (predicted 0.05), mean {Y.mean():.5f} (predicted log 2 - 0.00125 = {math.log(2) - 0.00125:.5f})")

# Faded example.
T4 = 1 - 0.2**2 / 2 + 0.2**4 / 24
print(f"\nfaded: T2(0.2) = {1 - 0.02}, bound {0.2**4 / 24:.1e}; T4(0.2) = {T4:.8f}, cos 0.2 = {math.cos(0.2):.8f}, error {T4 - math.cos(0.2):.1e}, bound {0.2**6 / 720:.1e}")
print(f"tour check: cos 0.5 = {math.cos(0.5):.5f}, 1 - 0.5^2/2 = 0.875, error {math.cos(0.5) - 0.875:.4f}, bound {0.5**4 / 24:.4f}")

# Exercises.
print(f"\nTS.4: 3/15! = {3 / math.factorial(15):.2e}, 3/16! = {3 / math.factorial(16):.2e}")
xs = 0.5
print(f"TS.5: softplus(0.5) = {math.log1p(math.exp(xs)):.6f}, series {math.log(2) + xs / 2 + xs**2 / 8 - xs**4 / 192:.6f}")
x = 1.5
it = []
for _ in range(3):
    x = x - math.atan(x) * (1 + x * x)
    it.append(round(x, 2))
print("TS.10: Newton on arctan from 1.5:", it)
h = 1e-3
print(f"TS.9: Euler for y' = y with h = {h}: error {math.e - (1 + h) ** round(1 / h):.3e}, predicted e h/2 = {math.e * h / 2:.3e}")

# The flat function: its derivatives at 0 by difference quotients are 0, but the function is not.
flat = lambda t: math.exp(-1 / t**2) if t != 0 else 0.0
for t in (0.5, 0.2, 0.1):
    print(f"flat: f({t}) = {flat(t):.3e}, f({t})/{t}^10 = {flat(t) / t**10:.3e}  (-> 0: flatter than any power)")

# Euler (first order) against Heun (second order) on y' = y, y(1) = e.
print("\nsolver order on y' = y, t in [0, 1]:")
for h in (0.1, 0.05, 0.025):
    n = round(1 / h)
    ye = yh = 1.0
    for _ in range(n):
        ye = ye + h * ye
        k1 = yh
        k2 = yh + h * k1
        yh = yh + h / 2 * (k1 + k2)
    print(f"    h = {h:<6} Euler error {math.e - ye:.2e}   Heun error {math.e - yh:.2e}")

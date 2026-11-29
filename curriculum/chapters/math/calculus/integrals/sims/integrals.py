"""Integrals and the fundamental theorem: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/calculus/integrals/sims/integrals.py
"""

import math

import numpy as np

rng = np.random.default_rng(0)

# Hook: right sums for x^2 on [0, 1].
for n in (4, 10, 100, 1000):
    print(f"hook: right sum of x^2, n = {n}: {sum((i / n) ** 2 for i in range(1, n + 1)) / n:.6f} = (n + 1)(2n + 1)/(6n^2) = {(n + 1) * (2 * n + 1) / (6 * n * n):.6f}")


def rule(f, a, b, n, kind):
    h = (b - a) / n
    x = a + h * np.arange(n)
    if kind == "left":
        return h * f(x).sum()
    if kind == "right":
        return h * f(x + h).sum()
    if kind == "mid":
        return h * f(x + h / 2).sum()
    if kind == "trap":
        return h * (f(x).sum() + f(x + h).sum()) / 2
    if kind == "simpson":
        return h / 6 * (f(x) + 4 * f(x + h / 2) + f(x + h)).sum()


# (a) Error rates for e^x on [0, 1].
exact = math.e - 1
print(f"\n(a) integral of e^x on [0, 1] = e - 1 = {exact:.10f}")
for n in (10, 100, 1000):
    errs = {k: rule(np.exp, 0, 1, n, k) - exact for k in ("left", "right", "mid", "trap", "simpson")}
    print(f"    n = {n:<5}" + "  ".join(f"{k} {v:+.2e}" for k, v in errs.items()))
print(f"    predicted: left -(e - 1)h/2 at n = 10: {-(math.e - 1) * 0.1 / 2:.2e}; mid (e - 1)h^2/24 ... sign: mid -{(math.e - 1) * 0.01 / 24:.2e}, trap +{(math.e - 1) * 0.01 / 12:.2e}")
# Monte Carlo.
var = (math.e**2 - 1) / 2 - (math.e - 1) ** 2
print(f"    Monte Carlo: Var e^U = {var:.6f}, sd {math.sqrt(var):.5f}; standard error at n = 10^4: {math.sqrt(var / 1e4):.4f}")
for n in (100, 10**4, 10**6):
    u = rng.random(n)
    print(f"    MC n = {n:<8} estimate {np.exp(u).mean():.5f}, error {np.exp(u).mean() - exact:+.1e}")

# (b) FTC examples.
print(f"\n(b) d/dx int_0^x e^(-t^2) dt at x = 1: e^-1 = {math.exp(-1):.6f}; by difference quotient {(math.erf(1.0001) - math.erf(0.9999)) * math.sqrt(math.pi) / 2 / 0.0002:.6f}")
print(f"    d/dx int_0^(x^2) sin t dt = 2x sin x^2; at x = 1: {2 * math.sin(1):.6f}; check {((1 - math.cos(1.0001**2)) - (1 - math.cos(0.9999**2))) / 0.0002:.6f}")

# (c) Substitution and parts.
print(f"\n(c) int_0^1 x e^(x^2) = (e - 1)/2 = {(math.e - 1) / 2:.6f}; numeric {rule(lambda x: x * np.exp(x * x), 0, 1, 1000, 'simpson'):.6f}")
print(f"    int_0^1 x e^x = 1; numeric {rule(lambda x: x * np.exp(x), 0, 1, 1000, 'simpson'):.6f}")
print(f"    int_1^e log x = 1; numeric {rule(np.log, 1, math.e, 1000, 'simpson'):.6f}")
print(f"    int_0^(pi/2) sin^2 = pi/4 = {math.pi / 4:.6f}; numeric {rule(lambda x: np.sin(x) ** 2, 0, math.pi / 2, 1000, 'simpson'):.6f}")
print(f"    Gamma: int_0^inf x^5 e^-x = 5! = 120; numeric {rule(lambda x: x**5 * np.exp(-x), 0, 60, 200000, 'simpson'):.4f}")

# (d) Improper integrals.
for p in (0.5, 1, 2):
    for M in (10, 1000, 10**6):
        v = (M ** (1 - p) - 1) / (1 - p) if p != 1 else math.log(M)
        print(f"    (d) int_1^{M} x^-{p} = {v:.4f}", end="")
    print()
print(f"    int_0^1 x^-1/2 = 2; int e^-x^2 over R = sqrt(pi) = {math.sqrt(math.pi):.6f}; numeric {rule(lambda x: np.exp(-x * x), -8, 8, 4000, 'simpson'):.6f}")
# Dirichlet integral, conditionally convergent.
xs = np.linspace(1e-9, 200 * math.pi, 2_000_001)
ys = np.sin(xs) / xs
print(f"    int_0^(200 pi) sin x / x = {np.trapezoid(ys, xs):.5f}, pi/2 = {math.pi / 2:.5f}")

# (e) Averages and expectations.
print(f"\n(e) average of sin on [0, pi] = 2/pi = {2 / math.pi:.5f}")
print(f"    E[X^2] for X ~ Exp(1) = 2; numeric {rule(lambda x: x * x * np.exp(-x), 0, 60, 100000, 'simpson'):.5f}")
print(f"    E[max(Z, 0)] for Z ~ N(0,1) = 1/sqrt(2 pi) = {1 / math.sqrt(2 * math.pi):.5f}; simulated {np.maximum(rng.standard_normal(10**6), 0).mean():.5f}")

# Faded example: int_0^2 x sqrt(1 + x^2).
print(f"\nfaded: int_0^2 x sqrt(1 + x^2) = (5^(3/2) - 1)/3 = {(5**1.5 - 1) / 3:.6f}; numeric {rule(lambda x: x * np.sqrt(1 + x * x), 0, 2, 1000, 'simpson'):.6f}")

# Exercises.
print(f"\nIN.3: int_0^1 x^2 e^x = e - 2 = {math.e - 2:.6f}; numeric {rule(lambda x: x * x * np.exp(x), 0, 1, 1000, 'simpson'):.6f}")
print(f"IN.4: int_0^1 1/(1 + x^2) = pi/4 = {math.pi / 4:.6f}; midpoint n = 10: {rule(lambda x: 1 / (1 + x * x), 0, 1, 10, 'mid'):.6f}")
print(f"IN.5: int_2^inf 1/(x log^2 x) = 1/log 2 = {1 / math.log(2):.6f}")
print(f"IN.6: trapezoid bound for e^x on [0, 1], n = 10: e h^2/12 = {math.e * 0.01 / 12:.2e} (actual {rule(np.exp, 0, 1, 10, 'trap') - exact:.2e})")
print(f"IN.7: n for midpoint error < 1e-6 on e^x: e/(24 n^2) < 1e-6 -> n >= {math.ceil(math.sqrt(math.e / 24e-6))}")
print(f"IN.11: int_0^1 log x = -1; int_0^inf e^(-x) x^(-1/2) = sqrt(pi)")
# Riemann-Lebesgue flavour: int_0^1 x sin(n x) dx -> 0.
for n in (10, 100, 1000):
    print(f"IN.13: int_0^1 sin(n x) x dx, n = {n}: {rule(lambda x: x * np.sin(n * x), 0, 1, 20000, 'simpson'):.5f}")

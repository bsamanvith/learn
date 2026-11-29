"""Arithmetic and geometric sequences: every number in the text and exercises, recomputed.

Run: python3 curriculum/chapters/math/precalculus/sequences-and-sums/sims/sequences.py
"""

from fractions import Fraction as F
from math import factorial, isclose, log

import numpy as np


def check(name, got, want, tol=1e-9):
    ok = isclose(float(got), float(want), rel_tol=tol, abs_tol=tol)
    print(f"{'ok ' if ok else 'BAD'} {name}: {got} (expected {want})")
    assert ok


# Arithmetic sums
check("1 + ... + 100", sum(range(1, 101)), 5050)
a = [3 + 4 * k for k in range(20)]
check("a_20 of 3, 7, 11", a[-1], 79)
check("sum of 20 terms", sum(a), 820)
n = next(n for n in range(1, 100) if 2 * n * n + n > 1000)
check("terms to pass 1000", n, 23)
check("odd numbers to 99", sum(range(1, 100, 2)), 2500)

# Geometric sums
check("pennies", sum(2**k for k in range(30)), 2**30 - 1)
check("chessboard", sum(2**k for k in range(64)), 18446744073709551615)
check("sum 3*2^k, k<10", sum(3 * 2**k for k in range(10)), 3069)
check("1 + 1/3 + ... + 1/3^9", sum(F(1, 3**k) for k in range(10)), 1.499975, 1e-6)
check("sum 5(-2)^(k-1), k<=8", sum(5 * (-2) ** (k - 1) for k in range(1, 9)), -425)

# Infinite series: partial sums with many terms against the formulas
geo = lambda a, r, n=400: sum(a * r**k for k in range(n))
check("1 + 1/2 + ...", geo(1, 0.5), 2)
check("0.333...", geo(0.3, 0.1), 1 / 3)
check("0.3636...", geo(0.36, 0.01), 4 / 11)
check("1 - 1/2 + 1/4 ...", geo(1, -0.5), 2 / 3)
check("0.1222...", F(1, 10) + F(2, 90), F(11, 90))
check("2.714285...", 2 + F(714285, 999999), F(19, 7))
check("bouncing ball", 10 + 2 * geo(6, 0.6, 2000), 40)
check("Achilles", geo(10, 0.1), 100 / 9)

# Sums of powers
for n in (1, 5, 10, 37):
    check(f"sum k^2, n={n}", sum(k * k for k in range(1, n + 1)), n * (n + 1) * (2 * n + 1) // 6)
    check(f"sum k^3, n={n}", sum(k**3 for k in range(1, n + 1)), (n * (n + 1) // 2) ** 2)
    check(f"sum k(k+1), n={n}", sum(k * (k + 1) for k in range(1, n + 1)), n * (n + 1) * (n + 2) // 3)
    check(f"sum (2k-1)^2, n={n}", sum((2 * k - 1) ** 2 for k in range(1, n + 1)), n * (4 * n * n - 1) // 3)
    check(f"sum k*k!, n={n}", sum(k * factorial(k) for k in range(1, n + 1)), factorial(n + 1) - 1)

# Interpolating sum k^2 through n = 0..3 (SQ.14)
coef = np.linalg.solve(np.vander([0, 1, 2, 3], 4), [0, 1, 5, 14])
check("interp leading coef", coef[0], 1 / 3)
check("interp n^2 coef", coef[1], 1 / 2)
check("interp n coef", coef[2], 1 / 6)

# Arithmetic-geometric sums
for r in (F(1, 2), F(-2, 3), F(3)):
    for n in (1, 4, 9):
        lhs = sum(k * r**k for k in range(n))
        rhs = (r - n * r**n + (n - 1) * r ** (n + 1)) / (1 - r) ** 2
        check(f"sum k r^k, r={r}, n={n}", lhs, rhs)
check("sum k 2^-k", sum(k * 0.5**k for k in range(400)), 2)
check("tails before first head", sum(k * 0.5 ** (k + 1) for k in range(400)), 1)
p = 1 / 6
check("E[N] for p = 1/6", sum(k * (1 - p) ** (k - 1) * p for k in range(1, 3000)), 6)

# Telescoping fractions
check("sum 1/(k(k+1)), n=50", sum(F(1, k * (k + 1)) for k in range(1, 51)), 1 - F(1, 51))
n = 50
check("sum 1/(k(k+2)), n=50", sum(F(1, k * (k + 2)) for k in range(1, n + 1)), F(1, 2) * (1 + F(1, 2) - F(1, n + 1) - F(1, n + 2)))

# Koch snowflake area (SQ.7)
check("Koch area / A", 1 + sum(3 * 4 ** (n - 1) / 9**n for n in range(1, 200)), 8 / 5)

# Loans and savings
def payment(L, i, n):
    return L * i / (1 - (1 + i) ** -n)

P = payment(200000, 0.05 / 12, 300)
check("mortgage payment", round(P, 2), 1169.18)
check("mortgage total", round(300 * P), 350754)
check("discounted payments = loan", sum(P / (1 + 0.05 / 12) ** k for k in range(1, 301)), 200000, 1e-9)
P = payment(15000, 0.005, 60)
check("car payment", round(P, 2), 289.99)
check("car interest", round(60 * P - 15000, 2), 2399.52)
i = 0.04 / 12
check("savings", round(100 * ((1 + i) ** 360 - 1) / i), 69405)

# Discounted returns
g = 0.9
check("constant reward, g=0.9", sum(g**k for k in range(2000)), 10)
check("reward at step 20", round(g**20, 4), 0.1216)
check("10 steps of reward", round((1 - g**10) / (1 - g), 3), 6.513)
check("constant reward, g=0.99", sum(0.99**k for k in range(20000)), 100)
check("half-weight gamma", round(2 ** (-1 / 20), 4), 0.9659)
check("rewards 1,0,1,0", sum(g ** (2 * j) for j in range(2000)), 1 / (1 - g * g))

# Harmonic numbers
H = lambda n: sum(1 / k for k in range(1, n + 1))
check("H_100", round(H(100), 2), 5.19)
check("H_10^6", round(H(10**6), 2), 14.39)
for m in range(1, 15):
    assert H(2**m) >= 1 + m / 2
print("ok  H_(2^m) >= 1 + m/2 for m < 15")

# Markov reward process (SQ.15): series against the linear solve
Pm = np.array([[0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5]])
R = np.array([1.0, 0.0, -1.0])
V = np.linalg.solve(np.eye(3) - g * Pm, R)
S, M = np.zeros(3), np.eye(3)
for k in range(400):
    S += g**k * (M @ R)
    M = M @ Pm
print("V =", V.round(4))
check("series = solve", np.abs(S - V).max(), 0, 1e-12)
n = next(n for n in range(1000) if 10 * g**n < 1e-6)
check("terms for 1e-6 worst case", n, 153)
check("terms bound by logs", n, int(np.ceil(log(1e-7) / log(g))))
print("all checks passed")

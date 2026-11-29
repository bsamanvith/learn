"""Number systems: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/precalculus/number-systems/sims/number_systems.py
"""

from fractions import Fraction as F
import math

# Fractions and percentages.
print("1/3 + 1/4 =", F(1, 3) + F(1, 4), "; 2/3 * 9/4 =", F(2, 3) * F(9, 4), "; (3/4)/(5/6) =", F(3, 4) / F(5, 6))
print("up 20% then down 20%: factor", 1.2 * 0.8, "-> net change", round((1.2 * 0.8 - 1) * 100, 6), "%")
print("three years at +10%:", round(1.1**3, 6), "-> +", round((1.1**3 - 1) * 100, 3), "% (not 30%)")
print("price after 25% off is 60, original:", 60 / 0.75)

# Long division of 1/7 and the remainders it passes through.
def long_division(p, q, n):
    digits, rems, r = [], [], p % q
    for _ in range(n):
        rems.append(r)
        r *= 10
        digits.append(r // q)
        r %= q
    return digits, rems

d, rems = long_division(1, 7, 12)
print("1/7 digits", "".join(map(str, d)), "remainders", rems)
for q in (3, 7, 11, 13, 17, 41, 97):
    digits, rems = long_division(1, q, 3 * q)
    period = rems[1:].index(rems[0]) + 1
    print(f"period of 1/{q}: {period}")

# Repeating decimal to fraction.
x = F(142857, 999999)
print("0.(142857) =", x, "; 0.1(6) =", F(1, 10) + F(6, 90), "; 0.(9) =", F(9, 9))
print("2.3(45) =", F(23, 10) + F(45, 990))

# sqrt(2) is not p/q: search for p^2 = 2 q^2 fails, and the near misses p^2 - 2q^2 = +-1.
near = [(p, q, p * p - 2 * q * q) for q in range(1, 500) for p in [round(q * math.sqrt(2))] if abs(p * p - 2 * q * q) == 1]
print("Pell near misses p^2 - 2q^2 = +-1 with q < 500:", near)

# Bisection digits of sqrt(2) by completeness: sup{x : x^2 < 2}.
lo, hi = F(1), F(2)
for i in range(10):
    m = (lo + hi) / 2
    lo, hi = (m, hi) if m * m < 2 else (lo, m)
print("after 10 halvings sqrt(2) in", float(lo), float(hi), "width", float(hi - lo))
print("sqrt(2) =", f"{math.sqrt(2):.15f}", "; pi =", f"{math.pi:.15f}")

# Continued fractions and convergents.
def cf(x, n):
    a = []
    for _ in range(n):
        f = math.floor(x + 1e-12)
        a.append(f)
        r = x - f
        if r < 1e-9:
            break
        x = 1 / r
    return a

def convergents(a):
    p0, q0, p1, q1 = 1, 0, a[0], 1
    out = [(p1, q1)]
    for ai in a[1:]:
        p0, q0, p1, q1 = p1, q1, ai * p1 + p0, ai * q1 + q0
        out.append((p1, q1))
    return out

for name, v in [("sqrt2", math.sqrt(2)), ("pi", math.pi), ("e", math.e), ("phi", (1 + 5**0.5) / 2)]:
    a = cf(v, 8)
    cs = convergents(a)
    print(name, "cf", a, "convergents", [f"{p}/{q}" for p, q in cs])
    print("   errors", [f"{abs(v - p / q):.3e}" for p, q in cs])
    print("   q^2 * error", [f"{q * q * abs(v - p / q):.3f}" for p, q in cs])

# Best approximation with q <= 1000, and how many q beat 1/q^2.
for name, v in [("pi", math.pi), ("sqrt2", math.sqrt(2))]:
    best = min(((abs(v - round(v * q) / q), round(v * q), q) for q in range(1, 1001)))
    under = sum(1 for q in range(1, 1001) if abs(v - round(v * q) / q) < 1 / q**2)
    print(f"{name}: best p/q with q <= 1000 is {best[1]}/{best[2]}, error {best[0]:.3e}; {under} denominators beat 1/q^2")

print("22/7 - pi =", f"{22/7 - math.pi:.6f}", "; 355/113 - pi =", f"{355/113 - math.pi:.3e}")

# Dirichlet by pigeonhole for sqrt(2), N = 10.
N, v = 10, math.sqrt(2)
fr = sorted(((k * v) % 1, k) for k in range(N + 1))
gaps = [(fr[i + 1][0] - fr[i][0], fr[i][1], fr[i + 1][1]) for i in range(N)]
g = min(gaps)
q = abs(g[2] - g[1])
p = round(q * v)
print(f"pigeonhole with N = {N}: q = {q}, p = {p}, |q sqrt2 - p| = {abs(q * v - p):.4f} < 1/N = {1/N}")

# Floating point is a finite set of rationals.
print("0.1 + 0.2 =", repr(0.1 + 0.2), "; 0.1 is stored as", F(0.1), "=", f"{F(0.1).numerator}/2^{F(0.1).denominator.bit_length() - 1}")
print("triangle inequality |-3 + 5| =", abs(-3 + 5), "<= |-3| + |5| =", 8)

# 355/113 is the best fraction for pi with denominator below 16604.
better = [(q, round(math.pi * q)) for q in range(1, 16605) if abs(math.pi - round(math.pi * q) / q) < abs(math.pi - 355 / 113)]
print("first fraction closer to pi than 355/113:", f"{better[0][1]}/{better[0][0]}")
print("floats are not associative:", (0.1 + 0.2) + 0.3, "vs", 0.1 + (0.2 + 0.3))
print("compare 5/8 and 7/11:", 5 * 11, "vs", 7 * 8, "; +25% undone by", -25 / 125 * 100, "%")
print("0.2(18) =", F(216, 990))

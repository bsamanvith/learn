"""Exponentials and logarithms: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/precalculus/exponentials-and-logarithms/sims/exp_log.py
"""

import math

import numpy as np

# Paper folding: 0.1 mm doubled 42 times.
print("0.1 mm * 2^42 =", round(0.1e-3 * 2**42 / 1000), "km (Moon is about 384,400 km)")
# Compounding (1 + 1/n)^n.
for n in (1, 2, 4, 12, 52, 365, 8760, 10**6):
    v = (1 + 1 / n) ** n
    print(f"n = {n:>7}: (1 + 1/n)^n = {v:.6f}, gap to e {math.e - v:.2e}, e/(2n) = {math.e / (2 * n):.2e}")
print("e =", math.e, "; sum 1/k! to 10:", sum(1 / math.factorial(k) for k in range(11)))
# Monotonicity by AM-GM, numerically.
print("(1 + 1/n)^n increasing for n = 1..10^4:", all((1 + 1 / n) ** n < (1 + 1 / (n + 1)) ** (n + 1) for n in range(1, 10**4)))
print("e^0.05 =", math.exp(0.05), "vs (1 + 0.05/12)^12 =", (1 + 0.05 / 12) ** 12)

# Half-life and doubling.
print("carbon-14 left after 10,000 years:", round(0.5 ** (10000 / 5730), 4), "; decay constant", round(math.log(2) / 5730, 7))
print("age of a sample with 20% left:", round(5730 * math.log(1 / 0.2) / math.log(2)), "years")
for r in (2, 4, 7, 10):
    print(f"doubling at {r}%: exact {math.log(2) / math.log(1 + r / 100):.2f} years, rule of 72: {72 / r:.2f}")

# Laws of logs.
print("log10(2) =", math.log10(2), "; log10(8) =", math.log10(8), "= 3 log10 2 =", 3 * math.log10(2))
print("log2(10) =", math.log2(10), "= ln 10 / ln 2 =", math.log(10) / math.log(2))
print("2^10 = 1024, so log10 2 is about 0.3:", math.log10(1024) / 10)
print("digits of 2^100:", len(str(2**100)), "= floor(100 log10 2) + 1 =", math.floor(100 * math.log10(2)) + 1)
print("solve 3^x = 20: x =", math.log(20) / math.log(3))
print("solve 5 e^(0.2t) = 40: t =", math.log(8) / 0.2)

# Log scales.
print("doubling the power is", round(10 * math.log10(2), 3), "dB; a factor 1000 is", 10 * math.log10(1000), "dB")
print("pH of [H+] = 3.2e-4:", round(-math.log10(3.2e-4), 3))
print("Richter: magnitude 7 vs 5 is a factor", 10**2, "in amplitude and about", round(10 ** (1.5 * 2)), "in energy")

# The log plots: fit lines on transformed axes, same data as the scene.
x = np.arange(15) * 0.75
y = 3 * 1.6**x
m, c = np.polyfit(x, np.log10(y), 1)
print("exponential 3*1.6^x on semi-log axes: slope", round(m, 4), "-> factor", round(10**m, 4), "per unit; intercept", round(10**c, 4))
x = 10 ** (np.arange(15) * 2.5 / 14)
y = 0.5 * x**1.5
m, c = np.polyfit(np.log10(x), np.log10(y), 1)
print("power law 0.5 x^1.5 on log-log axes: slope", round(m, 4), "; doubling x multiplies y by", round(2**m, 4))

# Slide rule: 2 * 3.
print("log10 2 + log10 3 =", math.log10(2) + math.log10(3), "= log10 6 =", math.log10(6))

# Growth rates: n^k / a^n -> 0 and log n / n^eps -> 0.
for n in (10, 100, 1000):
    print(f"n = {n}: n^3/2^n = {n**3 / 2**n:.3e}, ln n / sqrt n = {math.log(n) / math.sqrt(n):.4f}")

# Log-likelihood and underflow.
p = np.full(400, 0.1)
print("product of 400 probabilities 0.1:", np.prod(p), "; sum of logs:", np.log(p).sum(), "= 400 ln 0.1 =", 400 * math.log(0.1))
# Log-sum-exp.
z = np.array([1000.0, 999.0, 998.0])
with np.errstate(over="ignore"):
    naive = np.log(np.exp(z).sum())
mx = z.max()
stable = mx + np.log(np.exp(z - mx).sum())
print("logsumexp(1000, 999, 998): naive", naive, "; stable", stable, "; bounds", mx, "to", mx + math.log(3))
soft = np.exp(z - stable)
print("softmax:", np.round(soft, 6))

# Hook: 1p doubled daily for 30 days.
print("day 30: £", 2**29 / 100, "; total over 30 days: £", (2**30 - 1) / 100)
# Faded example: 500 cells at noon, 4500 at 3 pm.
a = 9 ** (1 / 3)
print("growth factor per hour", round(a, 4), "; reaches 100,000 after", round(math.log(200) / math.log(a), 3), "hours")
# Where 1.01^x overtakes x^100.
lo, hi = 1e4, 1e6
for _ in range(100):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if mid * math.log(1.01) < 100 * math.log(mid) else (lo, mid)
print("1.01^x overtakes x^100 at x =", round(lo))
print("Benford: P(first digit 1) =", round(math.log10(2), 4), "; P(9) =", round(math.log10(10 / 9), 4))
print("log2 48 - log2 3 =", math.log2(48) - math.log2(3), "; 3^(1/4) =", round(3**0.25, 4))

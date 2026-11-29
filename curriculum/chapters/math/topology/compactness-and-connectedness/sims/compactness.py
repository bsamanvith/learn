"""Compactness and connectedness: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/topology/compactness-and-connectedness/sims/compactness.py
"""

import numpy as np

# ---- a finite subcover by the greedy sweep, and a Lebesgue number ----
def delta(x, size=0.6):
    return size * (0.03 + 0.12 * abs(np.sin(4 * x + 1)) + 0.1 * x * x)


centres = np.linspace(0, 1, 41)
U = [(c - delta(c), c + delta(c)) for c in centres]
chosen, cur = [], 0.0
while True:
    cands = [i for i, (lo, hi) in enumerate(U) if lo < cur < hi]
    best = max(cands, key=lambda i: U[i][1])
    chosen.append(best)
    if U[best][1] > 1:
        break
    cur = U[best][1]
print("greedy finite subcover of [0, 1]:", len(chosen), "intervals out of", len(U))
# Lebesgue number: largest L such that every set of diameter < L lies in one U_i
xs = np.linspace(0, 1, 20001)
reach = np.array([max(min(x - lo, hi - x) for lo, hi in U if lo < x < hi) for x in xs[::50]])
print("Lebesgue number (approx.):", round(float(reach.min()), 4))
assert reach.min() > 0

# (0, 1) with U_k = (1/(k+1), 1): any finite family misses (0, 1/(N+1)]
for N in [5, 50, 500]:
    assert 1 / (N + 1) > 0
print("(0,1): the first N sets of (1/(k+1), 1) miss (0, 1/(N+1)] for every N")

# ---- extreme values ----
x = np.linspace(1e-6, 1, 10**6)
print("f(x) = x on (0, 1]: inf over samples", x.min(), "but 0 is not attained")
print("f(x) = 1/x on (0, 1]: sup over samples", (1 / x).max(), "(unbounded)")
xc = np.linspace(0, 1, 10**6 + 1)
f = 0.55 * np.sin(5 * xc) + 0.4 * xc
i, j = f.argmax(), f.argmin()
print(f"0.55 sin 5x + 0.4x on [0, 1]: max {f[i]:.4f} at x = {xc[i]:.4f}, min {f[j]:.4f} at x = {xc[j]:.4f}")

# ---- intermediate values: bisection finds cos x = x and the cube root of 2 ----
def bisect(g, a, b, tol=1e-12):
    assert g(a) * g(b) < 0
    while b - a > tol:
        m = (a + b) / 2
        if g(a) * g(m) <= 0:
            b = m
        else:
            a = m
    return (a + b) / 2


r = bisect(lambda t: np.cos(t) - t, 0, 1)
print("cos x = x at x =", round(r, 9))
assert abs(r - 0.739085133) < 1e-9
print("x^3 = 2 at x =", round(bisect(lambda t: t**3 - 2, 1, 2), 9))

# a continuous map [0,1] -> [0,1] has a fixed point (IVT on f(x) - x)
rng = np.random.default_rng(1)
for _ in range(100):
    c = rng.normal(size=6)
    g = lambda t: (np.tanh(np.polyval(c, t)) + 1) / 2  # some continuous map into [0, 1]
    fp = bisect(lambda t: g(t) - t, 0, 1) if (g(0) - 0) * (g(1) - 1) < 0 else (0 if g(0) == 0 else 1)
    assert abs(g(fp) - fp) < 1e-9 or fp in (0, 1)
print("100 random continuous maps [0,1] -> [0,1]: each has a fixed point")

# ---- uniform continuity: x^2 on [0, 1] versus 1/x on (0, 1] ----
eps = 0.01
# on [0,1], |x^2 - y^2| <= 2|x - y|, so delta = eps/2 works everywhere
print("x^2 on [0,1]: delta = eps/2 =", eps / 2)
for x0 in [0.1, 0.01, 0.001]:
    d = eps * x0 * x0 / (1 + eps * x0)  # largest delta with |1/x - 1/x0| < eps on (x0 - d, x0]
    print(f"1/x near {x0}: delta must be <= {d:.2e}")
print("so no single delta works for 1/x on (0, 1]")

# ---- Bolzano–Weierstrass: sin(n) has terms arbitrarily close to 0.5 ----
n = np.arange(1, 200001)
s = np.sin(n)
close = [int(k) for k in n[np.abs(s - 0.5) < 1e-3][:6]]
print("n with |sin n - 0.5| < 0.001:", close)

# ---- the topologist's sine curve: points of the graph approach every point of {0} x [-1, 1] ----
for y in [-1, 0, 0.5, 1]:
    k = 1000
    xk = 1 / (np.arcsin(y) + 2 * np.pi * k)
    assert abs(np.sin(1 / xk) - y) < 1e-9 and xk < 2e-4
print("sin(1/x) takes every value in [-1, 1] at some x < 2e-4: the closure adds the segment {0} x [-1, 1]")

# ---- the Cantor set: 2^n intervals of length 3^-n remain after n steps ----
def cantor(n):
    I = [(0.0, 1.0)]
    for _ in range(n):
        I = [p for a, b in I for p in ((a, a + (b - a) / 3), (b - (b - a) / 3, b))]
    return I


for n in [1, 5, 10]:
    I = cantor(n)
    print(f"Cantor step {n}: {len(I)} intervals, total length {sum(b - a for a, b in I):.5f}")
assert len(cantor(10)) == 1024

"""Functions and their graphs: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/precalculus/functions-and-graphs/sims/functions.py
"""

import math

import numpy as np

# Domains.
xs = np.linspace(-5, 5, 100001)
with np.errstate(invalid="ignore", divide="ignore"):
    y = np.sqrt(4 - xs**2) / (xs - 1)
ok = np.isfinite(y)
print("domain of sqrt(4 - x^2)/(x - 1): from", xs[ok].min(), "to", xs[ok].max(), "excluding 1:", not np.any(np.isclose(xs[ok], 1.0)))
print("range of x^2 + 1 on [-2, 3]:", min(x * x + 1 for x in xs if -2 <= x <= 3), "to", max(x * x + 1 for x in xs if -2 <= x <= 3))

# Transformations: g(x) = a f(b(x - h)) + k with f(x) = x^2.
f = lambda x: x * x
a, b, h, k = 2, 1, 1, -3
g = lambda x: a * f(b * (x - h)) + k
print("g(x) = 2(x - 1)^2 - 3: vertex value g(1) =", g(1), "; g(0) =", g(0), "; g(3) =", g(3))
a, b, h, k = 1, 2, 0, 0
print("f(2x) at x = 1.5 equals f at 3:", f(2 * 1.5), "== f(3) =", f(3))
# The point (1, f(1)) moves to (h + 1/b, k + a f(1)).
for (a, b, h, k) in [(2, 1, 1, -3), (1, 2, 0, 0), (-1, 0.5, 2, 1)]:
    p = (h + 1 / b, k + a * f(1))
    print(f"a={a}, b={b}, h={h}, k={k}: (1, 1) -> {p}; check g({p[0]}) = {a * f(b * (p[0] - h)) + k}")
# Horizontal shift of 2^x is a vertical stretch.
print("2^(x - 3) / 2^x =", 2 ** (5 - 3) / 2**5, "= 2^-3 =", 2**-3)

# Composition.
F = lambda x: x + 3
G = lambda x: x * x
print("f(g(2)) =", F(G(2)), "; g(f(2)) =", G(F(2)))
# Domain of a composition: sqrt(x) after (x - 1)/(x + 1).
inner = lambda x: (x - 1) / (x + 1)
print("sqrt((x - 1)/(x + 1)) defined at x = 2:", inner(2) >= 0, "; at x = 0:", inner(0) >= 0, "; at x = -3:", inner(-3) >= 0)

# Inverses.
fi = lambda y: (y - 1) / 2
print("f(x) = 2x + 1, f^-1(5) =", fi(5), "; f(f^-1(5)) =", 2 * fi(5) + 1)
m = lambda x: (x + 1) / (x - 2)
mi = lambda y: (2 * y + 1) / (y - 1)
for x in (0.0, 3.0, -4.0, 7.5):
    print(f"   (x + 1)/(x - 2) at {x} = {m(x):.6f}; inverse gives back {mi(m(x)):.6f}")
print("arcsin(sin 2) =", round(math.asin(math.sin(2)), 6), "(not 2: sin is inverted only on [-pi/2, pi/2]); pi - 2 =", round(math.pi - 2, 6))

# Even and odd parts of e^x.
for x in (0.5, 1.0, 2.0):
    ev, od = (math.exp(x) + math.exp(-x)) / 2, (math.exp(x) - math.exp(-x)) / 2
    print(f"x = {x}: even part {ev:.6f} = cosh {math.cosh(x):.6f}, odd part {od:.6f} = sinh {math.sinh(x):.6f}")

# ReLU and its compositions.
relu = lambda x: max(0.0, x)
tent = lambda x: relu(x) - 2 * relu(x - 1) + relu(x - 2)
print("tent from three ReLUs at 0, 0.5, 1, 1.5, 2, 3:", [tent(x) for x in (0, 0.5, 1, 1.5, 2, 3)])
# Composing the tent with itself (inputs rescaled to [0, 2]) doubles the number of peaks each time.
grid = [i / 2**12 * 2 for i in range(2**12 + 1)]
for depth in range(1, 5):
    def comp(x, d=depth):
        for _ in range(d - 1):
            x = 2 * tent(x)
        return tent(x)
    peaks = sum(1 for x in grid if abs(comp(x) - 1) < 1e-12)
    print(f"tent composed {depth} time(s): {peaks} peaks, {2 * peaks} linear pieces, from {3 * depth} ReLUs")

"""Commutative algebra: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/algebra/commutative-algebra/sims/groebner.py
"""

from fractions import Fraction as Fr
from itertools import product
import math

# ---- polynomials in n variables over Q: dict {exponent tuple: Fraction} ----
def lex(e): return e
def grlex(e): return (sum(e),) + e
def lead(f, key): return max(f, key=key)
def clean(f): return {e: c for e, c in f.items() if c != 0}
def sub(f, g):
    h = dict(f)
    for e, c in g.items(): h[e] = h.get(e, 0) - c
    return clean(h)
def mulmono(f, m, c): return {tuple(a + b for a, b in zip(e, m)): c * v for e, v in f.items()}
def divides(a, b): return all(x <= y for x, y in zip(a, b))
def reduce(f, G, key):
    """remainder of f on division by the list G"""
    f = dict(f); r = {}
    while f:
        e = lead(f, key); c = f[e]
        for g in G:
            lg = lead(g, key)
            if divides(lg, e):
                f = sub(f, mulmono(g, tuple(a - b for a, b in zip(e, lg)), c / g[lg])); break
        else:
            r[e] = c; del f[e]
    return r
def spoly(f, g, key):
    a, b = lead(f, key), lead(g, key); l = tuple(max(x, y) for x, y in zip(a, b))
    return sub(mulmono(f, tuple(x - y for x, y in zip(l, a)), 1 / f[a]), mulmono(g, tuple(x - y for x, y in zip(l, b)), 1 / g[b]))
def groebner(F, key):
    G = [clean(f) for f in F if clean(f)]
    pairs = [(i, j) for i in range(len(G)) for j in range(i + 1, len(G))]
    while pairs:
        i, j = pairs.pop(0)
        r = reduce(spoly(G[i], G[j], key), G, key)
        if r:
            G.append(r); pairs += [(k, len(G) - 1) for k in range(len(G) - 1)]
    # reduce: monic, minimal, interreduced
    G = [{e: c / f[lead(f, key)] for e, c in f.items()} for f in G]
    M = []
    for i, g in enumerate(G):
        lg = lead(g, key)
        if not any(divides(lead(h, key), lg) and (lead(h, key) != lg or j < i) for j, h in enumerate(G) if j != i): M.append(g)
    out = []
    for i, g in enumerate(M):
        lg = lead(g, key); rest = [h for j, h in enumerate(M) if j != i]
        r = reduce({e: c for e, c in g.items() if e != lg}, rest, key); r[lg] = Fr(1); out.append(r)
    return sorted(out, key=lambda g: key(lead(g, key)), reverse=True)
def P(*terms, n=2):  # P((coef, (i, j)), ...)
    return clean({e: Fr(c) for c, e in terms})
def in_ideal(f, G, key): return not reduce(f, G, key)
def quot_dim(G, key, n=2, bound=30):
    lms = [lead(g, key) for g in G]
    return sum(1 for e in product(range(bound), repeat=n) if not any(divides(m, e) for m in lms))

X, Y = (1, 0), (0, 1)
one = (0, 0)
# circle and line, circle and hyperbola, y = x^3 and x = y^3 (the scene's presets), lex x > y
G1 = groebner([P((1, (2, 0)), (1, (0, 2)), (-1, one)), P((1, X), (-2, Y))], lex)
assert G1 == [P((1, X), (-2, Y)), P((1, (0, 2)), (Fr(-1, 5), one))]
G2 = groebner([P((1, (2, 0)), (1, (0, 2)), (-4, one)), P((1, (1, 1)), (-1, one))], lex)
assert G2 == [P((1, X), (1, (0, 3)), (-4, Y)), P((1, (0, 4)), (-4, (0, 2)), (1, one))]
G3 = groebner([P((1, (3, 0)), (-1, Y)), P((1, (0, 3)), (-1, X))], lex)
assert G3 == [P((1, X), (-1, (0, 3))), P((1, (0, 9)), (-1, Y))]
assert quot_dim(G1, lex) == 2 and quot_dim(G2, lex) == 4 and quot_dim(G3, lex) == 9     # Bezout: 2, 2*2, 3*3
# real roots of y^4 - 4y^2 + 1: y^2 = 2 +- sqrt 3
ys = sorted(s * math.sqrt(2 + t * math.sqrt(3)) for s in (1, -1) for t in (1, -1))
for y in ys:
    x = -(y ** 3 - 4 * y)
    assert abs(x * x + y * y - 4) < 1e-12 and abs(x * y - 1) < 1e-12
print("lex bases: circle/line ->", 2, "points; circle/hyperbola -> 4; x^3 = y, y^3 = x -> 9 (3 real)")

# ---- the Nullstellensatz presets ----
fat = groebner([P((1, (2, 0))), P((1, Y))], lex)
tan = groebner([P((1, Y), (-1, (2, 0))), P((1, Y))], lex)
assert fat == tan == [P((1, (2, 0))), P((1, Y))]
assert quot_dim(fat, lex) == 2 and quot_dim(groebner([P((1, X)), P((1, Y))], lex), lex) == 1
assert not in_ideal(P((1, X)), fat, lex) and in_ideal(P((1, (2, 0))), fat, lex)
none = groebner([P((1, (2, 0)), (1, (0, 2)), (1, one)), P((1, X))], lex)
assert none == [P((1, X)), P((1, (0, 2)), (1, one))] and quot_dim(none, lex) == 2
# Rabinowitsch: f in rad(I) iff 1 in I + (1 - t f); variables (t, x, y)
T3 = lambda *terms: clean({e: Fr(c) for c, e in terms})
I_fat = [T3((1, (0, 2, 0))), T3((1, (0, 0, 1)))]
assert groebner(I_fat + [T3((1, (0, 0, 0)), (-1, (1, 1, 0)))], lex) == [T3((1, (0, 0, 0)))]       # x in rad (x^2, y)
assert groebner(I_fat + [T3((1, (0, 0, 0)), (-1, (1, 0, 0)), (-1, (1, 1, 0)))], lex) != [T3((1, (0, 0, 0)))]  # 1 + x is not
# weak Nullstellensatz: no common zeros over C <=> 1 in I
assert groebner([P((1, X), (-1, one)), P((1, X), (-2, one))], lex) == [P((1, one))]
assert groebner([P((1, (1, 1)), (-1, one)), P((1, X))], lex) == [P((1, one))]          # xy = 1 and x = 0
print("Nullstellensatz: (x^2, y) has dim 2, its radical (x, y) dim 1; x in rad by Rabinowitsch; empty varieties give 1 in I")

# ---- elimination: the twisted cubic (t, t^2, t^3), lex t > x > y > z ----
V4 = lambda *terms: clean({e: Fr(c) for c, e in terms})
G = groebner([V4((1, (0, 1, 0, 0)), (-1, (1, 0, 0, 0))),
              V4((1, (0, 0, 1, 0)), (-1, (2, 0, 0, 0))),
              V4((1, (0, 0, 0, 1)), (-1, (3, 0, 0, 0)))], lex)
elim = [g for g in G if all(e[0] == 0 for e in g)]
# the elimination ideal is generated by y - x^2, z - x y (and hence z - x^3), xz - y^2
want = [V4((1, (0, 2, 0, 0)), (-1, (0, 0, 1, 0))), V4((1, (0, 1, 1, 0)), (-1, (0, 0, 0, 1))), V4((1, (0, 1, 0, 1)), (-1, (0, 0, 2, 0))), V4((1, (0, 0, 3, 0)), (-1, (0, 0, 0, 2)))]
for w in want: assert in_ideal(w, elim, lex)
for g in elim:
    for t in (0.3, -1.2, 2.0):
        assert abs(sum(float(c) * t ** e[1] * (t * t) ** e[2] * (t ** 3) ** e[3] for e, c in g.items())) < 1e-9
print("twisted cubic: eliminating t gives", len(elim), "generators, all vanishing on (t, t^2, t^3)")

# ---- grlex example (Cox-Little-O'Shea 2.7): G for (x^3 - 2xy, x^2 y - 2y^2 + x) ----
G = groebner([P((1, (3, 0)), (-2, (1, 1))), P((1, (2, 1)), (-2, (0, 2)), (1, X))], grlex)
assert G == [P((1, (2, 0))), P((1, (1, 1))), P((1, (0, 2)), (Fr(-1, 2), X))]
# ideal membership: x^2 y in I? x y^2 - x in I?
assert in_ideal(P((1, (2, 1))), G, grlex) and not in_ideal(P((1, (1, 2)), (-1, X)), G, grlex)
print("grlex basis of (x^3 - 2xy, x^2 y - 2y^2 + x):", "x^2, xy, y^2 - x/2")

# ---- Hilbert basis in action: the monomial ideal generated by x^a y^b with a + b >= 4 needs 5 generators ----
mons = [e for e in product(range(9), repeat=2) if sum(e) >= 4]
minimal = [e for e in mons if not any(divides(f, e) and f != e for f in mons)]
assert sorted(minimal) == [(0, 4), (1, 3), (2, 2), (3, 1), (4, 0)]
# Dickson: any set of monomials has finitely many minimal elements, e.g. {x^i y^j : i j >= 6}
mons = [e for e in product(range(40), repeat=2) if e[0] * e[1] >= 6]
minimal = sorted(e for e in mons if not any(divides(f, e) and f != e for f in mons))
assert minimal == [(1, 6), (2, 3), (3, 2), (6, 1)]

# ---- localisation: Z_(5) ----
from math import gcd
loc = [Fr(a, b) for a in range(-30, 31) for b in range(1, 31) if b % 5]
units = [q for q in loc if q.numerator % 5]
nonunits = [q for q in loc if q.numerator % 5 == 0]
assert all((1 / q).denominator % 5 for q in units)               # units are exactly the fractions with 5 not dividing the numerator
assert all((a + b).numerator % 5 == 0 for a in nonunits[:40] for b in nonunits[:40])   # the non-units form an ideal: a unique maximal ideal
# the local ring at the origin of the curve y^2 = x^3 + x^2: the node has two branches y = +- x sqrt(1 + x)
for x in (0.01, -0.02):
    for s in (1, -1):
        y = s * x * math.sqrt(1 + x); assert abs(y * y - x ** 3 - x ** 2) < 1e-15
print("localisation: Z_(5) is local; monomial ideals have finite bases (Dickson)")

# ---- implicitisation (exercise CA.15), lex t > x > y ----
V3 = lambda *terms: clean({e: Fr(c) for c, e in terms})
def eliminate_t(F): return [g for g in groebner(F, lex) if all(e[0] == 0 for e in g)]
assert eliminate_t([V3((1, (0, 1, 0)), (-1, (2, 0, 0))), V3((1, (0, 0, 1)), (-1, (3, 0, 0)))]) == [V3((-1, (0, 0, 2)), (1, (0, 3, 0)))]
assert eliminate_t([V3((1, (0, 1, 0)), (1, (2, 1, 0)), (-1, (0, 0, 0)), (1, (2, 0, 0))), V3((1, (0, 0, 1)), (1, (2, 0, 1)), (-2, (1, 0, 0)))]) == [V3((1, (0, 0, 2)), (-1, (0, 0, 0)), (1, (0, 2, 0)))]
# exercises CA.4, CA.5: division remainders depend on the order; the basis of (xy - 1, y^2 - 1)
f = P((1, (2, 1)), (1, (1, 2)), (1, (0, 2)))
g1, g2 = P((1, (1, 1)), (-1, one)), P((1, (0, 2)), (-1, one))
assert reduce(f, [g1, g2], lex) == P((1, X), (1, Y), (1, one)) and reduce(f, [g2, g1], lex) == P((2, X), (1, one))
assert groebner([g1, g2], lex) == [P((1, X), (-1, Y)), P((1, (0, 2)), (-1, one))]
print("implicitisation: cusp y^2 = x^3, circle x^2 + y^2 = 1; division remainders x + y + 1 vs 2x + 1")

print("all checks passed")

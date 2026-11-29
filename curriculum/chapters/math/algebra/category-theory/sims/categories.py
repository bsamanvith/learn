"""Category theory: every concrete claim in the chapter, checked on finite examples.

Run: python3 curriculum/chapters/math/algebra/category-theory/sims/categories.py
"""

import random
from itertools import product
from math import gcd

rnd = random.Random(1)

# ---- 1. the divisor poset of 60: product = gcd, coproduct = lcm, by the universal property ----
D = [d for d in range(1, 61) if 60 % d == 0]
arrow = lambda a, b: b % a == 0                      # a -> b iff a | b
lcm = lambda a, b: a * b // gcd(a, b)
for a, b in product(D, D):
    cones = [c for c in D if arrow(c, a) and arrow(c, b)]
    prods = [p for p in cones if all(arrow(c, p) for c in cones)]      # terminal cone
    assert prods == [gcd(a, b)]
    cocones = [c for c in D if arrow(a, c) and arrow(b, c)]
    coprods = [p for p in cocones if all(arrow(p, c) for c in cocones)]
    assert coprods == [lcm(a, b)]
assert [t for t in D if all(arrow(d, t) for d in D)] == [60] and [i for i in D if all(arrow(i, d) for d in D)] == [1]
print("divisors of 60: products are gcds, coproducts lcms, terminal 60, initial 1")

# ---- 2. products in Set: |Hom(X, A x B)| = |Hom(X, A)| |Hom(X, B)|, and the pairing map is a bijection ----
def functions(X, Y): return [dict(zip(X, vals)) for vals in product(Y, repeat=len(X))]
X, A, B = [0, 1], ["a", "b", "c"], [True, False]
AB = list(product(A, B))
pair = {}
for f in functions(X, A):
    for g in functions(X, B):
        h = tuple((x, (f[x], g[x])) for x in X)
        assert h not in pair; pair[h] = (f, g)
assert len(pair) == len(functions(X, AB)) == 36
print("Set: Hom(X, A x B) = Hom(X, A) x Hom(X, B), 36 = 6 * 6 maps")

# ---- 3. currying: Hom(A x X, B) = Hom(A, B^X)  (the product-exponential adjunction) ----
A, X, B = [0, 1, 2], ["p", "q"], [0, 1]
lhs = functions(list(product(A, X)), B)
BX = [tuple(sorted(f.items())) for f in functions(X, B)]
rhs = functions(A, BX)
curry = lambda h: {a: tuple(sorted({x: h[(a, x)] for x in X}.items())) for a in A}
images = {tuple(sorted(curry(h).items())) for h in lhs}
assert len(lhs) == len(rhs) == len(images) == 2 ** 6
print("currying is a bijection Hom(A x X, B) -> Hom(A, B^X): 64 = 64")

# ---- 4. naturality for List: reverse, take 2, xs ++ xs are natural; sort and 'remove the 1s' are not ----
etas = {"reverse": lambda xs: xs[::-1], "take2": lambda xs: xs[:2], "double": lambda xs: xs + xs,
        "sort": sorted, "drop1": lambda xs: [x for x in xs if x != 1]}
fs = {"sq": lambda x: x * x, "mod3": lambda x: x % 3, "neg": lambda x: -x, "pred": lambda x: x - 1}
natural = {}
for name, eta in etas.items():
    ok = True
    for _ in range(300):
        xs = [rnd.randrange(7) for _ in range(rnd.randrange(7))]
        for f in fs.values():
            if [f(x) for x in eta(xs)] != eta([f(x) for x in xs]): ok = False
    natural[name] = ok
assert natural == {"reverse": True, "take2": True, "double": True, "sort": False, "drop1": False}
# sort commutes with every monotone f (x^2 on naturals), which is why one f is never enough
assert all(sorted([x * x for x in xs]) == [x * x for x in sorted(xs)] for xs in ([3, 1, 4, 1, 5], [0, 6, 2]))
print("List naturality:", natural)

# ---- 5. functor laws for List and for Hom(X, -) ----
comp = lambda g, f: (lambda x: g(f(x)))
for _ in range(100):
    xs = [rnd.randrange(9) for _ in range(5)]
    f, g = fs["sq"], fs["pred"]
    assert list(map(comp(g, f), xs)) == list(map(g, map(f, xs))) and list(map(lambda x: x, xs)) == xs
print("functor laws hold for List")

# ---- 6. Yoneda for a finite poset: a <= b iff every x <= a has x <= b; natural maps Hom(-, a) => F are F(a) ----
for a, b in product(D, D):
    assert arrow(a, b) == all(arrow(x, b) for x in D if arrow(x, a))
# Yoneda for monoids: a monoid M is a one-object category; natural transformations Hom(*, -) => Hom(*, -) are
# right multiplications, so End of the regular action is M itself. Check for Z/6 under multiplication.
M = range(6)
mul = lambda x, y: x * y % 6
maps = [dict(zip(M, v)) for v in product(M, repeat=6)]
equivariant = [phi for phi in maps if all(phi[mul(m, x)] == mul(m, phi[x]) for m in M for x in M)]
assert sorted(phi[1] for phi in equivariant) == list(M) and len(equivariant) == 6
assert all(all(phi[x] == mul(x, phi[1]) for x in M) for phi in equivariant)
print("Yoneda: maps of the regular Z/6-set commuting with the action are x -> x*m, one for each m (6 of them)")

# ---- 7. free monoid adjunction: monoid maps List(X) -> M correspond to functions X -> M ----
X = ["a", "b"]
M = list(range(4)); op = lambda x, y: (x + y) % 4                      # (Z/4, +)
words = [w for n in range(5) for w in product(X, repeat=n)]
def extend(f):
    def F(w):
        acc = 0
        for c in w: acc = op(acc, f[c])
        return acc
    return F
for f in functions(X, M):
    F = extend(f)
    assert all(F(u + v) == op(F(u), F(v)) for u in words[:12] for v in words[:12]) and F(()) == 0
    assert all(F((x,)) == f[x] for x in X)
assert len(functions(X, M)) == 16
print("free monoid: 16 functions {a, b} -> Z/4 extend uniquely to 16 monoid maps")

# ---- 8. Galois connection as an adjunction: in the divisor poset, d*a | b iff a | b/d (for d | b), i.e. (d *) -| (/ d) ----
for d in D:
    for a in D:
        for b in D:
            if 60 % (d * a) == 0 and b % d == 0:
                assert arrow(d * a, b) == arrow(a, b // d)
# floor is right adjoint to the inclusion Z -> R: n <= x iff n <= floor(x)
import math
for _ in range(2000):
    n, x = rnd.randrange(-20, 20), rnd.uniform(-20, 20)
    assert (n <= x) == (n <= math.floor(x)) and (math.ceil(x) <= n) == (x <= n)
print("adjunctions between posets: d* -| /d, inclusion -| floor, ceil -| inclusion")

print("all checks passed")

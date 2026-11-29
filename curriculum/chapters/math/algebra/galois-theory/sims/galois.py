"""Galois theory: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/algebra/galois-theory/sims/galois.py
"""

from itertools import permutations, combinations, product
from fractions import Fraction
from math import isclose
import numpy as np

# ---- groups of permutations ----
def compose(p, q):            # (p∘q)(i) = p(q(i))
    return tuple(p[i] for i in q)
def closure(gens, n):
    e = tuple(range(n)); G = {e}; frontier = [e]
    while frontier:
        new = []
        for g in frontier:
            for h in gens:
                x = compose(h, g)
                if x not in G: G.add(x); new.append(x)
        frontier = new
    return frozenset(G)
def subgroups(G, n):
    """All subgroups of a small group, as closures of subsets of size ≤ 2 (enough for groups whose subgroups are 2-generated)."""
    S = set(); Gl = sorted(G)
    for a in Gl:
        S.add(closure([a], n))
        for b in Gl: S.add(closure([a, b], n))
    return S
def is_normal(H, G):
    return all(compose(compose(g, h), tuple(np.argsort(g))) in H for g in G for h in H)
def derived(G, n):
    inv = lambda g: tuple(int(i) for i in np.argsort(g))
    comms = {compose(compose(a, b), compose(inv(a), inv(b))) for a in G for b in G}
    return closure(list(comms), n)
def solvable(G, n):
    while len(G) > 1:
        D = derived(G, n)
        if D == G: return False
        G = D
    return True

# ---- the Galois group of a polynomial, numerically: permutations of the roots that preserve all rational relations we test ----
# We find it as the permutations σ of the roots for which every element of a Q-basis-generating set of polynomial expressions
# with rational value stays rational. Concretely: a permutation is in Gal iff it maps the splitting field consistently; for the
# small examples we build the group from explicit automorphisms and check it against the root data.

# x³ − 2: roots a, aω, aω²
a = 2 ** (1 / 3); w = np.exp(2j * np.pi / 3)
r3 = [a, a * w, a * w * w]
# automorphisms are determined by ∛2 ↦ a ω^j and ω ↦ ω^{±1}; check each gives a permutation of the roots
G3 = set()
for j in range(3):
    for e in (1, 2):
        img = [a * w ** j * (w ** e) ** k for k in range(3)]
        perm = tuple(int(np.argmin([abs(z - r) for r in r3])) for z in img)
        G3.add(perm)
assert len(G3) == 6 and G3 == set(permutations(range(3)))
print("x³ − 2: the 6 automorphisms (∛2 ↦ ∛2·ω^j, ω ↦ ω^±1) give all of S₃ on the roots")
disc = lambda p, q: -4 * p ** 3 - 27 * q ** 2
assert disc(0, -2) == -108
assert disc(-3, 1) == 81
c = 2 * np.cos(2 * np.pi / 9)
assert isclose(c ** 3 - 3 * c + 1, 0, abs_tol=1e-12)
# the roots of x³ − 3x + 1 are 2cos(2πk/9) for k = 1, 2, 4, and σ: x ↦ x² − 2 permutes them cyclically
rts = [2 * np.cos(2 * np.pi * k / 9) for k in (1, 2, 4)]
for x in rts: assert isclose(x ** 3 - 3 * x + 1, 0, abs_tol=1e-12)
assert isclose(rts[0] ** 2 - 2, rts[1]) and isclose(rts[1] ** 2 - 2, rts[2]) and isclose(rts[2] ** 2 - 2, rts[0])
print("disc(x³ − 2) = −108 (not a square: S₃); disc(x³ − 3x + 1) = 81 = 9² (A₃), and x ↦ x² − 2 cycles its roots 2cos(2πk/9)")

# x⁴ − 2: roots α, iα, −α, −iα (α = ⁴√2); r: α ↦ iα, i ↦ i; s: complex conjugation
al = 2 ** 0.25
roots4 = [al, 1j * al, -al, -1j * al]
def auto4(ra, ri):   # the automorphism with α ↦ ra·α... given as images: α ↦ i^ra α, i ↦ ri·i (ri = ±1)
    imgs = []
    for k in range(4):   # root i^k α ↦ (ri·i)^k · i^ra α
        imgs.append((ri * 1j) ** k * (1j) ** ra * al)
    return tuple(int(np.argmin([abs(z - r) for r in roots4])) for z in imgs)
D4 = {auto4(ra, ri) for ra in range(4) for ri in (1, -1)}
assert len(D4) == 8
r = auto4(1, 1); s = auto4(0, -1)
assert closure([r, s], 4) == frozenset(D4)
subs = subgroups(D4, 4)
by_order = {}
for H in subs: by_order.setdefault(len(H), []).append(H)
assert {k: len(v) for k, v in by_order.items()} == {1: 1, 2: 5, 4: 3, 8: 1}
print("x⁴ − 2: Galois group D₄ of order 8 with 1 + 5 + 3 + 1 = 10 subgroups (orders 1, 2, 4, 8)")
# fixed fields: check that each named element is fixed by exactly the subgroup the text pairs it with
def act(perm, expr):     # expr: a function of the four roots (in order), evaluated after permuting
    return expr([roots4[perm[k]] for k in range(4)])
# i = (iα)/α, √2 = α², and the elements in the text, written in terms of roots
I = lambda R: R[1] / R[0]
E = {"Q(i)": I, "Q(√2)": lambda R: R[0] ** 2, "Q(i√2)": lambda R: I(R) * R[0] ** 2,
     "Q(⁴√2)": lambda R: R[0], "Q(i⁴√2)": lambda R: R[1], "Q((1+i)⁴√2)": lambda R: R[0] + R[1], "Q((1−i)⁴√2)": lambda R: R[0] - R[1],
     "Q(i, √2)": lambda R: I(R) + R[0] ** 2 * 0.37}
fixers = {name: frozenset(g for g in D4 if abs(act(g, f) - f([*roots4])) < 1e-9) for name, f in E.items()}
named = {"Q(i)": closure([r], 4), "Q(√2)": closure([compose(r, r), s], 4), "Q(i√2)": closure([compose(r, r), compose(r, s)], 4),
         "Q(⁴√2)": closure([s], 4), "Q(i⁴√2)": closure([compose(compose(r, r), s)], 4),
         "Q((1+i)⁴√2)": closure([compose(r, s)], 4), "Q((1−i)⁴√2)": closure([compose(compose(r, compose(r, r)), s)], 4),
         "Q(i, √2)": closure([compose(r, r)], 4)}
for name in E: assert fixers[name] == named[name], name
print("x⁴ − 2: the fixed fields of ⟨r⟩, ⟨r², s⟩, ⟨r², rs⟩, ⟨s⟩, ⟨r²s⟩, ⟨rs⟩, ⟨r³s⟩, ⟨r²⟩ are as in the table")
normal = [H for H in subs if is_normal(H, D4)]
assert sorted(len(H) for H in normal) == [1, 2, 4, 4, 4, 8]
print("x⁴ − 2: the normal subgroups are 1, ⟨r²⟩ and the three of order 4, so the Galois subextensions are Q(i,√2), Q(i), Q(√2), Q(i√2)")

# (x² − 2)(x² − 3): V₄
V = {(0, 1, 2, 3), (1, 0, 2, 3), (0, 1, 3, 2), (1, 0, 3, 2)}
assert len(subgroups(V, 4)) == 5
print("(x² − 2)(x² − 3): Galois group V₄ = (ℤ/2)², 5 subgroups, matching Q, Q(√2), Q(√3), Q(√6), Q(√2, √3)")

# cyclotomic: Gal(Q(ζ_n)/Q) ≅ (ℤ/n)^×; for n = 5 cyclic of order 4 with unique quadratic subfield Q(√5)
z5 = np.exp(2j * np.pi / 5)
gauss = z5 + z5 ** 4 - z5 ** 2 - z5 ** 3
assert isclose(gauss.real, 5 ** 0.5) and abs(gauss.imag) < 1e-12
print("Q(ζ₅): Galois group (ℤ/5)^× ≅ C₄; the Gauss sum ζ + ζ⁴ − ζ² − ζ³ = √5 generates the quadratic subfield")
# 17-gon: (ℤ/17)^× is cyclic of order 16 = 2⁴, so a tower of quadratic steps
assert len({pow(3, k, 17) for k in range(16)}) == 16
print("(ℤ/17)^× is cyclic of order 16 (generator 3), so cos(2π/17) is reached by four square roots")

# ---- solvability ----
S4 = frozenset(permutations(range(4)))
assert solvable(S4, 4)
series = []; G = S4
while len(G) > 1:
    series.append(len(G)); G = derived(G, 4)
assert series == [24, 12, 4]
S5 = frozenset(permutations(range(5)))
A5 = derived(S5, 5)
assert len(A5) == 60 and derived(A5, 5) == A5 and not solvable(S5, 5)
print("S₄ ▷ A₄ ▷ V₄ ▷ 1 (derived series orders 24, 12, 4, 1): solvable; S₅' = A₅ and A₅' = A₅: not solvable")
# A₅ is simple: its conjugacy classes have sizes 1, 15, 20, 12, 12 and no union containing 1 has size dividing 60 except 1 and 60
inv = lambda g: tuple(int(i) for i in np.argsort(g))
classes = []; seen = set()
for x in sorted(A5):
    if x in seen: continue
    cl = {compose(compose(g, x), inv(g)) for g in A5}; seen |= cl; classes.append(len(cl))
assert sorted(classes) == [1, 12, 12, 15, 20]
sizes = {1 + sum(c) for k in range(5) for c in combinations(sorted(classes)[1:], k)}
assert sorted(d for d in sizes if 60 % d == 0) == [1, 60]
print("A₅ has classes of sizes 1, 15, 20, 12, 12; no proper union containing 1 has size dividing 60, so A₅ is simple")

# ---- the quintic x⁵ − 4x + 2 ----
co = [1, 0, 0, 0, -4, 2]
rt = np.roots(co)
real = sorted(x.real for x in rt if abs(x.imag) < 1e-9)
assert len(real) == 3
print(f"x⁵ − 4x + 2: Eisenstein at 2, so irreducible; real roots {', '.join(f'{x:.4f}' for x in real)} and one complex pair")
# a 5-cycle and a transposition generate S₅
assert closure([(1, 2, 3, 4, 0), (1, 0, 2, 3, 4)], 5) == S5
print("a 5-cycle and a transposition generate all of S₅ (120 elements)")
# reduction mod small primes: the factorisation pattern of x⁵ − 4x + 2 mod p gives cycle types in Gal (Dedekind)
def factor_degrees(coeffs, p):
    """Degrees of irreducible factors of a squarefree polynomial over F_p, by counting roots in F_{p^k} via gcd with x^{p^k} − x."""
    def trim(a):
        while a and a[-1] % p == 0: a.pop()
        return a
    def mod(a, b):
        a = a[:]; inv = pow(b[-1], p - 2, p)
        while len(a) >= len(b):
            c = a[-1] * inv % p; d = len(a) - len(b)
            for i, bi in enumerate(b): a[d + i] = (a[d + i] - c * bi) % p
            trim(a)
        return a
    def mul(a, b):
        r = [0] * (len(a) + len(b) - 1)
        for i, x in enumerate(a):
            for j, y in enumerate(b): r[i + j] = (r[i + j] + x * y) % p
        return trim(r)
    def gcd(a, b):
        while b: a, b = b, mod(a, b)
        return a
    f = trim([c % p for c in reversed(coeffs)]); degs = []; xp = [0, 1]; k = 0
    while len(f) > 1:
        k += 1
        # x^{p^k} mod f
        y = [1]; base = xp; e = p
        r_ = [1]; b_ = base
        while e:
            if e & 1: r_ = mod(mul(r_, b_), f) if len(f) > 1 else r_
            b_ = mod(mul(b_, b_), f); e >>= 1
        xp = r_
        g = gcd(f, trim([(xp[i] if i < len(xp) else 0) - (1 if i == 1 else 0) for i in range(max(len(xp), 2))]))
        dg = len(g) - 1
        if dg > 0:
            degs += [k] * (dg // k)
            # divide f by g
            q = []; a_ = f[:]
            inv = pow(g[-1], p - 2, p); out = [0] * (len(a_) - len(g) + 1)
            while len(a_) >= len(g):
                c = a_[-1] * inv % p; d = len(a_) - len(g); out[d] = c
                for i, gi in enumerate(g): a_[d + i] = (a_[d + i] - c * gi) % p
                trim(a_)
            f = trim(out)
    return sorted(degs)
pats = {p: factor_degrees(co, p) for p in (3, 5, 7, 11, 13, 17, 19, 23)}
for p, v in pats.items():
    assert sum(v) == 5 and v.count(1) == sum(1 for x in range(p) if (x ** 5 - 4 * x + 2) % p == 0)
assert pats[3] == [5] and pats[7] == [2, 3]
print("x⁵ − 4x + 2 mod p, degrees of the irreducible factors:", pats)
print("mod 3 it stays irreducible (Gal has a 5-cycle); mod 7 it splits 2 + 3 (an element of order 6, whose cube is a transposition): Gal = S₅")

print("all checks passed")

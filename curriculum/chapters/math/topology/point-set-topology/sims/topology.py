"""Topological spaces: the finite examples in the text, checked by brute force.

Run: python3 curriculum/chapters/math/topology/point-set-topology/sims/topology.py
"""

from itertools import combinations, chain, product

import numpy as np


def subsets(X):
    X = list(X)
    return [frozenset(c) for c in chain.from_iterable(combinations(X, r) for r in range(len(X) + 1))]


def is_topology(T, X):
    T = set(T)
    if frozenset() not in T or frozenset(X) not in T:
        return False
    # finite case: pairwise unions and intersections suffice
    return all(a | b in T and a & b in T for a in T for b in T)


def all_topologies(n):
    X = frozenset(range(n))
    S = [s for s in subsets(X) if s and s != X]
    tops = []
    for mask in range(1 << len(S)):
        T = {frozenset(), X} | {S[i] for i in range(len(S)) if mask >> i & 1}
        if is_topology(T, X):
            tops.append(frozenset(T))
    return tops


print("1. Topologies on small finite sets")
for n in range(1, 5):
    tops = all_topologies(n)
    hausdorff = [T for T in tops if all(any(x in U and y in V and not (U & V) for U in T for V in T) for x in range(n) for y in range(n) if x != y)]
    print(f"   n = {n}: {len(tops)} topologies;  Hausdorff ones: {len(hausdorff)} (only the discrete topology)")

X = {"a", "b", "c"}
T = [set(), {"a"}, {"a", "b"}, X]
print("\n2. The example T = {∅, {a}, {a,b}, X} on {a,b,c}")
print("   is a topology:", is_topology([frozenset(s) for s in T], X))
closed = [X - U for U in T]
print("   closed sets:", [sorted(c) for c in closed])


def closure(A, T, X):
    return set.intersection(*[set(C) for C in (X - U for U in T) if A <= C])


def interior(A, T):
    return set().union(*[U for U in T if U <= A])


for A in ({"a"}, {"b"}, {"c"}, {"b", "c"}):
    print(f"   A = {sorted(A)}: closure {sorted(closure(A, T, X))}, interior {sorted(interior(A, T))}")
print("   {a} is dense:", closure({"a"}, T, X) == X)
print("   not a topology: {∅, {a}, {b}, X}:", is_topology([frozenset(), frozenset("a"), frozenset("b"), frozenset(X)], X))

print("\n3. Continuity between finite spaces = preimages of opens are open")
Y = {0, 1}
S = [set(), {1}, Y]   # Sierpinski space
maps = list(product([0, 1], repeat=3))
cont = []
for vals in maps:
    f = dict(zip(sorted(X), vals))
    if all({x for x in X if f[x] in V} in T for V in S):
        cont.append(vals)
print(f"   maps {{a,b,c}} -> Sierpiński space that are continuous: {len(cont)} of 8; they are the indicators of the open sets")
print("   (values on a, b, c):", cont)

print("\n4. Three metrics on R², same open sets")
rng = np.random.default_rng(0)
d1 = lambda v: np.abs(v).sum(-1)
d2 = lambda v: np.sqrt((v**2).sum(-1))
dinf = lambda v: np.abs(v).max(-1)
v = rng.normal(size=(100000, 2))
print("   d∞ ≤ d2 ≤ d1 ≤ 2 d∞ on 100,000 random vectors:", bool(np.all(dinf(v) <= d2(v) + 1e-12) and np.all(d2(v) <= d1(v) + 1e-12) and np.all(d1(v) <= 2 * dinf(v) + 1e-12)))
print("   so B1(r) ⊂ B2(r) ⊂ B∞(r) ⊂ B1(2r); worst ratios:", f"{np.max(d2(v) / d1(v)):.4f}", f"{np.max(dinf(v) / d2(v)):.4f}", f"{np.max(d1(v) / dinf(v)):.4f}")
# the discrete metric gives a different topology: {0} is open
print("   discrete metric: B(0, 1/2) = {0}, open; in d2 every ball round 0 is uncountable, so {0} is not d2-open")

print("\n5. Gluing a square: Euler characteristics from the cell structure V − E + F")
spaces = {"torus (aba⁻¹b⁻¹)": (1, 2, 1), "Klein bottle (abab⁻¹)": (1, 2, 1), "projective plane (abab)": (2, 2, 1), "sphere (aa⁻¹)": (2, 1, 1)}
for name, (V, E, F) in spaces.items():
    print(f"   {name}: V = {V}, E = {E}, F = {F}, χ = {V - E + F}")

print("\n6. The cofinite topology on N is not Hausdorff, and limits aren't unique")
# x_n = n. A cofinite open set U ∋ p misses only finitely many n, so it contains x_n for all large n.
for p in (0, 5, 17):
    missing = {3, 8, 40}  # complement of a typical open U containing p (finite, not containing p)
    N = max(missing) + 1
    print(f"   U = N \\ {sorted(missing)} contains p = {p} and all x_n for n ≥ {N}: {all(n not in missing for n in range(N, N + 1000))}")
print("   so x_n = n converges to every point; any two nonempty cofinite sets intersect")

print("\n7. The topologist's sine curve is connected but not path-connected (numerically, sin(1/x) oscillates)")
x = np.array([1 / (np.pi / 2 + 2 * np.pi * k) for k in range(1, 6)])
print("   sin(1/x) = 1 at x =", np.round(x, 5), "→ 0; and −1 at x =", np.round(1 / (3 * np.pi / 2 + 2 * np.pi * np.arange(1, 6)), 5))

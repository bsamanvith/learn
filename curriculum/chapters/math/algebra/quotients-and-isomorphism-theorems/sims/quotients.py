"""Quotient groups and the isomorphism theorems: every number in the text, recomputed by brute force.

Run: python3 curriculum/chapters/math/algebra/quotients-and-isomorphism-theorems/sims/quotients.py
"""

from itertools import permutations, combinations
from math import gcd


def compose(p, q):
    """(p ∘ q)(i) = p(q(i)) for permutations stored as tuples."""
    return tuple(p[q[i]] for i in range(len(q)))


def inverse(p):
    inv = [0] * len(p)
    for i, j in enumerate(p):
        inv[j] = i
    return tuple(inv)


def closure(gens, n):
    e = tuple(range(n))
    seen, frontier = {e}, [e]
    while frontier:
        new = []
        for x in frontier:
            for g in gens:
                y = compose(g, x)
                if y not in seen:
                    seen.add(y)
                    new.append(y)
        frontier = new
    return frozenset(seen)


def sign(p):
    s, seen = 1, set()
    for i in range(len(p)):
        if i in seen:
            continue
        j, length = i, 0
        while j not in seen:
            seen.add(j)
            j = p[j]
            length += 1
        s *= (-1) ** (length - 1)
    return s


def is_normal(N, G):
    return all(frozenset(compose(compose(g, n), inverse(g)) for n in N) == N for g in G)


def subgroups(G, n):
    """All subgroups, as closures of one or two elements (enough for the small groups here)."""
    G = list(G)
    subs = {closure([g], n) for g in G}
    subs |= {closure([g, h], n) for g, h in combinations(G, 2)}
    return subs


# ---- D4 as permutations of the corners 0..3 of a square ----
r = (1, 2, 3, 0)
s = (0, 3, 2, 1)
D4 = closure([r, s], 4)
assert len(D4) == 8
subs = subgroups(D4, 4)
normals = sorted((len(H) for H in subs if is_normal(H, D4)))
print("D4: subgroups", len(subs), "normal", len(normals), "orders", normals)
assert len(subs) == 10 and len(normals) == 6

# D4 / <r^2> is the Klein four-group: every coset squares to the identity coset
r2 = compose(r, r)
N = closure([r2], 4)


def coset(g, N):
    return frozenset(compose(g, n) for n in N)


cosets = {coset(g, N) for g in D4}
assert len(cosets) == 4
for C in cosets:
    g = next(iter(C))
    assert coset(compose(g, g), N) == N
print("D4/<r^2>: 4 cosets, every one of order <= 2, so it is Z2 x Z2")

# <s> is not normal in D4: r<s> != <s>r
H = closure([s], 4)
left = frozenset(compose(r, h) for h in H)
right = frozenset(compose(h, r) for h in H)
assert left != right
print("<s> in D4: rH != Hr, not normal")

# ---- A4: its only proper nontrivial normal subgroup is V4, and it has no subgroup of order 6 ----
S4 = frozenset(permutations(range(4)))
A4 = frozenset(p for p in S4 if sign(p) == 1)
subsA4 = subgroups(A4, 4)
normA4 = sorted(len(H) for H in subsA4 if is_normal(H, A4))
print("A4 normal subgroup orders", normA4)
assert normA4 == [1, 4, 12]
assert all(len(H) != 6 for H in subsA4)

# ---- A5 is simple: conjugacy classes 1, 12, 12, 15, 20 and no union containing 1 has size dividing 60 ----
S5 = frozenset(permutations(range(5)))
A5 = frozenset(p for p in S5 if sign(p) == 1)
assert len(A5) == 60
seen, classes = set(), []
for x in A5:
    if x in seen:
        continue
    cl = {compose(compose(g, x), inverse(g)) for g in A5}
    seen |= cl
    classes.append(len(cl))
classes.sort()
print("A5 class sizes", classes)
assert classes == [1, 12, 12, 15, 20]
others = classes[1:]
sizes = {1 + sum(c) for k in range(len(others) + 1) for c in combinations(others, k)}
divisors = [d for d in sizes if 60 % d == 0]
print("unions of classes containing e with size dividing 60:", sorted(divisors))
assert sorted(divisors) == [1, 60]

# ---- homomorphisms Z_n -> Z_m: x -> a x is well defined iff m | n a; there are gcd(n, m) of them ----
for n in range(1, 25):
    for m in range(1, 25):
        homs = [a for a in range(m) if (n * a) % m == 0]
        assert len(homs) == gcd(n, m)
        for a in homs:
            image = {(a * x) % m for x in range(n)}
            kernel = [x for x in range(n) if (a * x) % m == 0]
            assert len(kernel) * len(image) == n  # first isomorphism theorem, counted
print("Z_n -> Z_m: gcd(n, m) homomorphisms; |ker| * |im| = n for each (n, m <= 24)")
print("Z_12 -> Z_8, x -> 2x: kernel", [x for x in range(12) if 2 * x % 8 == 0], "image", sorted({2 * x % 8 for x in range(12)}))

# ---- second isomorphism theorem in S4: H = S3 (fixing 3), N = V4; HN = S4 and H ∩ N = {e} ----
V4 = frozenset([(0, 1, 2, 3), (1, 0, 3, 2), (2, 3, 0, 1), (3, 2, 1, 0)])
S3 = frozenset(p for p in S4 if p[3] == 3)
HN = frozenset(compose(h, n) for h in S3 for n in V4)
assert is_normal(V4, S4) and len(HN) == 24 and len(S3 & V4) == 1
print("S4 = S3·V4 with S3 ∩ V4 = {e}, so S4/V4 ≅ S3 (order 6)")

# ---- the order of the Monster, and the 26 sporadic groups ----
monster = 2**46 * 3**20 * 5**9 * 7**6 * 11**2 * 13**3 * 17 * 19 * 23 * 29 * 31 * 41 * 47 * 59 * 71
print("|Monster| =", monster, f"≈ {monster:.2e}")
assert str(monster) == "808017424794512875886459904961710757005754368000000000"

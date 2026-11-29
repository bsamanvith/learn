"""Group actions, orbits and Sylow: every number in the text, recomputed by brute force.

Run: python3 curriculum/chapters/math/algebra/group-actions/sims/actions.py
"""

from itertools import permutations, product, combinations
from math import gcd


def compose(p, q):
    return tuple(p[q[i]] for i in range(len(q)))


def inverse(p):
    inv = [0] * len(p)
    for i, j in enumerate(p):
        inv[j] = i
    return tuple(inv)


def closure(gens):
    n = len(gens[0])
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
    return seen


def orbits_of_colourings(G, n, c):
    """Count orbits of c-colourings of n positions, directly and by Burnside."""
    seen, orbits = set(), 0
    for col in product(range(c), repeat=n):
        if col in seen:
            continue
        orbits += 1
        for g in G:
            img = [0] * n
            for i in range(n):
                img[g[i]] = col[i]
            seen.add(tuple(img))

    def cycles(p):
        s, t = set(), 0
        for i in range(len(p)):
            if i not in s:
                t += 1
                j = i
                while j not in s:
                    s.add(j)
                    j = p[j]
        return t

    burnside = sum(c ** cycles(g) for g in G)
    assert burnside % len(G) == 0 and burnside // len(G) == orbits
    return orbits


# ---- necklaces: cyclic and dihedral ----
def cyclic(n):
    return closure([tuple((i + 1) % n for i in range(n))])


def dihedral(n):
    return closure([tuple((i + 1) % n for i in range(n)), tuple((-i) % n for i in range(n))])


for n, c in [(4, 2), (6, 2), (6, 3), (8, 2)]:
    print(f"{c}-colour necklaces with {n} beads: rotations {orbits_of_colourings(cyclic(n), n, c)}, "
          f"rotations and flips {orbits_of_colourings(dihedral(n), n, c)}")
assert orbits_of_colourings(cyclic(6), 6, 2) == 14 and orbits_of_colourings(dihedral(6), 6, 2) == 13
assert orbits_of_colourings(dihedral(6), 6, 3) == 92

# ---- the 3 x 3 grid under D4 (the tour's pattern scene) ----
def cell_perm(f):
    out = []
    for i in range(3):
        for j in range(3):
            x, y = f(j - 1, 1 - i)
            out.append((1 - y) * 3 + (x + 1))
    return tuple(out)


rot = cell_perm(lambda x, y: (-y, x))
flip = cell_perm(lambda x, y: (-x, y))
D4grid = closure([rot, flip])
assert len(D4grid) == 8
print("2-colourings of a 3x3 grid up to the square's symmetries:", orbits_of_colourings(D4grid, 9, 2))
assert orbits_of_colourings(D4grid, 9, 2) == 102
# orbit-stabiliser for every one of the 512 patterns
for col in product(range(2), repeat=9):
    imgs = []
    for g in D4grid:
        img = [0] * 9
        for i in range(9):
            img[g[i]] = col[i]
        imgs.append(tuple(img))
    assert len(set(imgs)) * imgs.count(col) == 8
print("orbit size x stabiliser size = 8 for all 512 patterns")

# ---- rotations of the cube acting on its 6 faces ----
# faces: 0 +x, 1 -x, 2 +y, 3 -y, 4 +z, 5 -z
rx = (0, 1, 4, 5, 3, 2)  # quarter turn about x: +y -> +z -> -y -> -z -> +y
ry = (5, 4, 2, 3, 0, 1)  # quarter turn about y: +z -> +x -> -z -> -x -> +z
cube = closure([rx, ry])
assert len(cube) == 24
stab_top = [g for g in cube if g[4] == 4]
print("cube rotations:", len(cube), "= 6 faces x", len(stab_top), "fixing the top face")
print("cube face colourings with 2 colours:", orbits_of_colourings(cube, 6, 2), "with 3:", orbits_of_colourings(cube, 6, 3))
assert orbits_of_colourings(cube, 6, 2) == 10 and orbits_of_colourings(cube, 6, 3) == 57


# ---- class equation of D4 and S4 ----
def classes(G):
    G = list(G)
    seen, out = set(), []
    for x in G:
        if x in seen:
            continue
        cl = {compose(compose(g, x), inverse(g)) for g in G}
        seen |= cl
        out.append(len(cl))
    return sorted(out)


D4 = dihedral(4)
S4 = set(permutations(range(4)))
print("class sizes D4", classes(D4), "S4", classes(S4))
assert classes(D4) == [1, 1, 2, 2, 2] and classes(S4) == [1, 3, 6, 6, 8]


# ---- Sylow subgroups ----
def order(p):
    e, q, k = tuple(range(len(p))), p, 1
    while q != e:
        q, k = compose(p, q), k + 1
    return k


def sylow_count(G, pk):
    """Number of subgroups of order pk, found as closures of one or two elements."""
    G = list(G)
    subs = {frozenset(closure([g])) for g in G}
    subs |= {frozenset(closure([g, h])) for g, h in combinations(G, 2) if order(g) * order(h) <= 4 * pk}
    return sum(1 for H in subs if len(H) == pk)


print("S4: Sylow 2-subgroups (order 8):", sylow_count(S4, 8), " Sylow 3-subgroups:", sylow_count(S4, 3))
assert sylow_count(S4, 8) == 3 and sylow_count(S4, 3) == 4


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


A5 = [p for p in permutations(range(5)) if sign(p) == 1]
n5 = sum(1 for p in A5 if order(p) == 5) // 4
n3 = sum(1 for p in A5 if order(p) == 3) // 2
print("A5: Sylow 5-subgroups", n5, " Sylow 3-subgroups", n3)
assert (n5, n3) == (6, 10)

# ---- numbers allowed by Sylow III, for a few orders ----
def allowed(order_, p):
    k = 0
    while order_ % p ** (k + 1) == 0:
        k += 1
    m = order_ // p ** k
    return [d for d in range(1, m + 1) if m % d == 0 and d % p == 1]


for N in [15, 21, 35, 12, 60]:
    print(N, {p: allowed(N, p) for p in [2, 3, 5, 7] if N % p == 0})
assert allowed(15, 3) == [1] and allowed(15, 5) == [1]
assert allowed(60, 5) == [1, 6]

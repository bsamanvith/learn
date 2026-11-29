"""Computational geometry: orientation tests and their floating-point failures, convex hulls (monotone chain and
gift wrapping), expected hull sizes, a sweep-line intersection test, Delaunay triangulation counts, and a k-d tree.

Run: python3 geometry.py
"""
import math, random, itertools
from fractions import Fraction

def orient(a, b, c):
    """> 0: a, b, c turn left (counter-clockwise); < 0: right; 0: collinear."""
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

# ---------- 1. Floating-point orientation is not exact ----------
a, b = (12.0, 12.0), (24.0, 24.0); base = (0.5, 0.5); u = 2.0 ** -53
signs = {}
for i in range(64):
    for j in range(64):
        c = (base[0] + i * u, base[1] + j * u)
        fl = orient(a, b, c); ex = orient(*[tuple(map(Fraction, p)) for p in (a, b, c)])
        s_fl = (fl > 0) - (fl < 0); s_ex = (ex > 0) - (ex < 0)
        signs[(s_fl, s_ex)] = signs.get((s_fl, s_ex), 0) + 1
wrong = sum(v for (f, e), v in signs.items() if f != e)
print(f"orientation of (12,12), (24,24) and 4096 points within 64 ulps of (0.5, 0.5): {wrong} floating-point signs disagree with exact arithmetic")

# ---------- 2. Convex hulls ----------
def monotone_chain(P):
    P = sorted(set(P)); tests = 0
    if len(P) <= 2: return P, 0
    def half(seq):
        nonlocal tests; h = []
        for p in seq:
            while len(h) >= 2:
                tests += 1
                if orient(h[-2], h[-1], p) > 0: break
                h.pop()
            h.append(p)
        return h
    lower = half(P); upper = half(reversed(P))
    return lower[:-1] + upper[:-1], tests
def gift_wrap(P):
    P = list(set(P)); start = min(P); hull = [start]; tests = 0; cur = start
    while True:
        cand = P[0] if P[0] != cur else P[1]
        for q in P:
            if q == cur or q == cand: continue
            tests += 1
            o = orient(cur, cand, q)
            if o < 0 or (o == 0 and math.dist(cur, q) > math.dist(cur, cand)): cand = q
        if cand == start: break
        hull.append(cand); cur = cand
    return hull, tests
def brute_hull(P):
    """Points p that are vertices: not inside or on any triangle of other points (general position)."""
    return {p for p in P if not any(all(orient(x, y, p) >= 0 for x, y in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))) or
                                    all(orient(x, y, p) <= 0 for x, y in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])))
                                    for t in itertools.combinations([q for q in P if q != p], 3))}
r = random.Random(3)
for n in (30, 200, 2000):
    P = [(r.random(), r.random()) for _ in range(n)]
    h1, t1 = monotone_chain(P); h2, t2 = gift_wrap(P)
    assert set(h1) == set(h2)
    if n == 30: assert set(h1) == brute_hull(P)
    print(f"n={n}: hull of {len(h1)} points; monotone chain {t1} orientation tests (< 4n = {4 * n}), gift wrapping {t2} = h(n - 2) = {len(h1) * (n - 2)}")
for shape in ("square", "disk"):
    for n in (100, 1000, 10000):
        hs = []
        for _ in range(20):
            if shape == "square": P = [(r.random(), r.random()) for _ in range(n)]
            else:
                P = []
                while len(P) < n:
                    x, y = r.uniform(-1, 1), r.uniform(-1, 1)
                    if x * x + y * y <= 1: P.append((x, y))
            hs.append(len(monotone_chain(P)[0]))
        ref = (8 / 3) * math.log(n) if shape == "square" else 3.383 * n ** (1 / 3)
        print(f"  random points in a {shape}, n={n}: mean hull size {sum(hs) / len(hs):.1f} (theory ~ {ref:.1f})")
P = [(math.cos(2 * math.pi * k / 400), math.sin(2 * math.pi * k / 400)) for k in range(400)]
print(f"400 points on a circle: every point on the hull; gift wrapping {gift_wrap(P)[1]} tests, monotone chain {monotone_chain(P)[1]}")

# ---------- 3. Sweep line: does any pair of segments intersect? ----------
def seg_cross(p, q):
    (a, b), (c, d) = p, q
    o1, o2, o3, o4 = orient(a, b, c), orient(a, b, d), orient(c, d, a), orient(c, d, b)
    return (o1 > 0) != (o2 > 0) and (o3 > 0) != (o4 > 0)
def brute_pairs(S): return sum(seg_cross(S[i], S[j]) for i in range(len(S)) for j in range(i + 1, len(S)))
def shamos_hoey(S):
    """Sweep left to right keeping segments ordered by y at the sweep line; test only neighbours. Returns (found, tests)."""
    ev = []
    for i, (a, b) in enumerate(S):
        if a > b: a, b = b, a; S[i] = (a, b)
        ev.append((a[0], 0, i)); ev.append((b[0], 1, i))
    ev.sort(); active = []; tests = 0
    def y_at(i, x):
        (x1, y1), (x2, y2) = S[i]; return y1 + (y2 - y1) * (x - x1) / (x2 - x1)
    for x, kind, i in ev:
        if kind == 0:
            k = 0
            while k < len(active) and y_at(active[k], x) < y_at(i, x): k += 1
            active.insert(k, i)
            for nb in (k - 1, k + 1):
                if 0 <= nb < len(active):
                    tests += 1
                    if seg_cross(S[i], S[active[nb]]): return True, tests
        else:
            k = active.index(i); active.pop(k)
            if 0 < k < len(active) + 1 and k - 1 >= 0 and k < len(active):
                tests += 1
                if seg_cross(S[active[k - 1]], S[active[k]]): return True, tests
    return False, tests
r = random.Random(5); agree = 0; total = 0
for trial in range(300):
    n = r.randint(2, 12)
    # short random segments, so that many sets are intersection-free
    S = []
    for _ in range(n):
        x, y = r.random(), r.random(); dx, dy = r.uniform(0.02, 0.25), r.uniform(-0.1, 0.1); S.append(((x, y), (x + dx, y + dy)))
    found, _ = shamos_hoey(list(S)); agree += found == (brute_pairs(S) > 0); total += 1
print(f"sweep-line intersection test agreed with brute force on {agree} of {total} random segment sets")
S = [((i / 1000, 2 * i), (i / 1000 + 0.5, 2 * i + 1)) for i in range(1000)]
print(f"1000 disjoint parallel segments: sweep made {shamos_hoey(list(S))[1]} pair tests, brute force would make {1000 * 999 // 2}")

# ---------- 4. Delaunay triangulation by brute force: empty circumcircles ----------
def incircle(a, b, c, d):
    """> 0 if d is strictly inside the circle through a, b, c (counter-clockwise)."""
    m = [[p[0] - d[0], p[1] - d[1], (p[0] - d[0]) ** 2 + (p[1] - d[1]) ** 2] for p in (a, b, c)]
    return (m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))
r = random.Random(9)
for n in (10, 20, 30):
    P = [(r.random(), r.random()) for _ in range(n)]
    T = []
    for a, b, c in itertools.combinations(P, 3):
        if orient(a, b, c) < 0: b, c = c, b
        if orient(a, b, c) == 0: continue
        if all(incircle(a, b, c, d) <= 0 for d in P if d not in (a, b, c)): T.append((a, b, c))
    E = {frozenset(e) for t in T for e in ((t[0], t[1]), (t[1], t[2]), (t[0], t[2]))}
    h = len(monotone_chain(P)[0])
    # smallest angle comparison with an arbitrary triangulation: fan from the leftmost point is not computed here
    print(f"Delaunay of {n} random points (h = {h} on the hull): {len(T)} triangles (2n - h - 2 = {2 * n - h - 2}), {len(E)} edges (3n - h - 3 = {3 * n - h - 3})")

# ---------- 5. k-d tree ----------
def build(P, depth=0):
    if not P: return None
    ax = depth % 2; P = sorted(P, key=lambda p: p[ax]); m = len(P) // 2
    return (P[m], ax, build(P[:m], depth + 1), build(P[m + 1:], depth + 1))
def nearest(node, q, best=None, visits=None):
    if node is None: return best
    p, ax, L, R = node; visits[0] += 1
    if best is None or math.dist(p, q) < math.dist(best, q): best = p
    near, far = (L, R) if q[ax] < p[ax] else (R, L)
    best = nearest(near, q, best, visits)
    if abs(q[ax] - p[ax]) < math.dist(best, q): best = nearest(far, q, best, visits)
    return best
def range_count(node, lo, hi, visits):
    if node is None: return 0
    p, ax, L, R = node; visits[0] += 1
    c = int(lo[0] <= p[0] <= hi[0] and lo[1] <= p[1] <= hi[1])
    if lo[ax] <= p[ax]: c += range_count(L, lo, hi, visits)
    if p[ax] <= hi[ax]: c += range_count(R, lo, hi, visits)
    return c
r = random.Random(1)
for n in (1000, 10000, 100000):
    P = [(r.random(), r.random()) for _ in range(n)]; tree = build(P); vs = []; vr = []; ks = []
    for _ in range(100):
        q = (r.random(), r.random()); v = [0]; got = nearest(tree, q, None, v); vs.append(v[0])
        if n <= 10000: assert got == min(P, key=lambda p: math.dist(p, q))
        x, y = r.random() * 0.9, r.random() * 0.9; v = [0]; k = range_count(tree, (x, y), (x + 0.1, y + 0.1), v); vr.append(v[0]); ks.append(k)
    print(f"k-d tree, n={n}: nearest neighbour visits {sum(vs) / 100:.0f} nodes on average (log2 n = {math.log2(n):.0f}); 0.1 x 0.1 range query reports {sum(ks) / 100:.0f} points visiting {sum(vr) / 100:.0f} nodes (sqrt n + k = {math.sqrt(n) + sum(ks) / 100:.0f})")

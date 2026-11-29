"""Minimum spanning trees: Kruskal, Prim and Boruvka agree; clustering; the MST 2-approximation for metric TSP.

Run: python3 mst.py
"""
import heapq, itertools, math, random

class DSU:
    def __init__(self, n): self.p = list(range(n))
    def find(self, x):
        while self.p[x] != x: self.p[x] = self.p[self.p[x]]; x = self.p[x]
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b: return False
        self.p[a] = b; return True

def kruskal(n, E):
    d = DSU(n); T = []
    for w, a, b in sorted(E):
        if d.union(a, b): T.append((w, a, b))
    return T
def prim(n, E, s=0):
    adj = [[] for _ in range(n)]
    for w, a, b in E: adj[a].append((w, a, b)); adj[b].append((w, b, a))
    seen = {s}; pq = list(adj[s]); heapq.heapify(pq); T = []
    while pq and len(seen) < n:
        w, a, b = heapq.heappop(pq)
        if b in seen: continue
        seen.add(b); T.append((w, min(a, b), max(a, b)))
        for e in adj[b]:
            if e[2] not in seen: heapq.heappush(pq, e)
    return T
def boruvka(n, E):
    d = DSU(n); T = []; rounds = 0
    while len(T) < n - 1:
        rounds += 1; best = {}
        for e in E:
            w, a, b = e; ra, rb = d.find(a), d.find(b)
            if ra == rb: continue
            for r in (ra, rb):
                if r not in best or e < best[r]: best[r] = e
        for w, a, b in set(best.values()):
            if d.union(a, b): T.append((w, a, b))
    return T, rounds

# ---------- 1. The CLRS example (also used in the union-find chapter) ----------
names = "abcdefghi"; ix = {c: i for i, c in enumerate(names)}
raw = [(4, "a", "b"), (8, "a", "h"), (11, "b", "h"), (8, "b", "c"), (7, "h", "i"), (1, "h", "g"), (2, "i", "c"), (6, "i", "g"),
       (7, "c", "d"), (4, "c", "f"), (2, "g", "f"), (14, "d", "f"), (9, "d", "e"), (10, "e", "f")]
E = [(w, ix[a], ix[b]) for w, a, b in raw]
K = kruskal(9, E); P = prim(9, E)
fmt = lambda T: ", ".join(f"{names[a]}{names[b]}:{w}" for w, a, b in T)
print("Kruskal order:", fmt(K), "| weight", sum(w for w, *_ in K))
print("Prim order from a:", fmt(P), "| weight", sum(w for w, *_ in P))

# ---------- 2. Random graphs: three algorithms, one weight; distinct weights give one tree ----------
r = random.Random(1); agree = same_tree = 0; rounds = []
for t in range(200):
    n = r.randint(5, 60); pts = list(range(n))
    E = []
    for a in range(n):
        for b in range(a + 1, n):
            if r.random() < 0.3 or b == a + 1: E.append((r.random(), a, b))
    K = kruskal(n, E); P = prim(n, E); B, rd = boruvka(n, E); rounds.append((n, rd))
    wk, wp, wb = (sum(w for w, *_ in T) for T in (K, P, B))
    agree += abs(wk - wp) < 1e-9 and abs(wk - wb) < 1e-9
    same_tree += {(a, b) for _, a, b in K} == {(a, b) for _, a, b in P} == {(min(a, b), max(a, b)) for _, a, b in B}
print(f"200 random connected graphs with distinct weights: equal weights {agree}/200, identical trees {same_tree}/200; "
      f"Boruvka rounds at most {max(rd for _, rd in rounds)} (log2 60 = {math.log2(60):.1f})")

# ---------- 3. The cut property, checked: lightest edge across random cuts is in the MST ----------
ok = 0
for t in range(500):
    n = 12; E = [(r.random(), a, b) for a in range(n) for b in range(a + 1, n) if r.random() < 0.5 or b == a + 1]
    T = {(a, b) for _, a, b in kruskal(n, E)}
    S = {v for v in range(n) if r.random() < 0.5} or {0}
    if len(S) == n: S = {0}
    cross = [e for e in E if (e[1] in S) != (e[2] in S)]
    ok += (min(cross)[1], min(cross)[2]) in T
print(f"cut property: the lightest edge across a random cut was in the MST in {ok}/500 trials")

# ---------- 4. Single-linkage clustering: delete the k-1 heaviest MST edges ----------
r = random.Random(4); centres = [(0.2, 0.2), (0.8, 0.3), (0.5, 0.8)]; pts = []
for cx, cy in centres:
    for _ in range(30): pts.append((cx + r.gauss(0, 0.06), cy + r.gauss(0, 0.06)))
n = len(pts); E = [(math.dist(pts[a], pts[b]), a, b) for a in range(n) for b in range(a + 1, n)]
T = kruskal(n, E); keep = sorted(T)[:-2]; d = DSU(n)
for _, a, b in keep: d.union(a, b)
labels = [d.find(i) for i in range(n)]; groups = {}
for i, l in enumerate(labels): groups.setdefault(l, []).append(i // 30)
print("clustering 90 points from 3 blobs by cutting the 2 heaviest MST edges:", sorted(sorted(set(g)) for g in groups.values()),
      "sizes", sorted(len(g) for g in groups.values()), f"; cut edge lengths {sorted(T)[-1][0]:.3f}, {sorted(T)[-2][0]:.3f}; next {sorted(T)[-3][0]:.3f}")

# ---------- 5. Metric TSP: MST doubling is within a factor 2 ----------
ratios = []
for t in range(60):
    n = 9; pts = [(r.random(), r.random()) for _ in range(n)]
    E = [(math.dist(pts[a], pts[b]), a, b) for a in range(n) for b in range(a + 1, n)]
    T = kruskal(n, E); adj = [[] for _ in range(n)]
    for _, a, b in T: adj[a].append(b); adj[b].append(a)
    order, st, seen = [], [0], set()
    while st:
        u = st.pop()
        if u in seen: continue
        seen.add(u); order.append(u); st.extend(sorted(adj[u], reverse=True))
    tour = sum(math.dist(pts[order[i]], pts[order[(i + 1) % n]]) for i in range(n))
    best = min(sum(math.dist(pts[p[i]], pts[p[(i + 1) % n]]) for i in range(n)) for p in ([0] + list(q) for q in itertools.permutations(range(1, n))))
    mst = sum(w for w, *_ in T); assert mst <= best + 1e-12 and tour <= 2 * mst + 1e-12
    ratios.append(tour / best)
print(f"metric TSP on 60 random sets of 9 points: MST <= optimal tour always; preorder tour / optimum: mean {sum(ratios) / len(ratios):.3f}, worst {max(ratios):.3f}")

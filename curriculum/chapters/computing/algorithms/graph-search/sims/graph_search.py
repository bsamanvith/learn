"""Graph search: BFS, DFS, topological sort, Dijkstra, A* and alpha-beta, with the numbers used in the text.

Run: python3 graph_search.py
"""
import heapq, random, math
from collections import deque

# ---------- 1. BFS layers on the example graph of §4(a) ----------
G = {"s": "ab", "a": "sc", "b": "scd", "c": "abe", "d": "be", "e": "cdt", "t": "e"}
def bfs(G, s):
    dist, q = {s: 0}, deque([s])
    while q:
        u = q.popleft()
        for v in G[u]:
            if v not in dist: dist[v] = dist[u] + 1; q.append(v)
    return dist
print("BFS distances from s:", bfs(G, "s"))

# ---------- 2. Topological sort, Kahn and DFS ----------
D = {"sets": ["functions", "counting"], "functions": ["limits"], "counting": ["probability"], "limits": ["derivatives"],
     "derivatives": ["gradient descent"], "probability": ["gradient descent"], "gradient descent": []}
def kahn(D):
    indeg = {u: 0 for u in D}
    for u in D:
        for v in D[u]: indeg[v] += 1
    q, out = deque(u for u in D if indeg[u] == 0), []
    while q:
        u = q.popleft(); out.append(u)
        for v in D[u]:
            indeg[v] -= 1
            if indeg[v] == 0: q.append(v)
    return out if len(out) == len(D) else None
def dfs_topo(D):
    seen, fin = set(), []
    def go(u):
        seen.add(u)
        for v in D[u]:
            if v not in seen: go(v)
        fin.append(u)
    for u in D:
        if u not in seen: go(u)
    return fin[::-1]
print("Kahn order:", kahn(D)); print("DFS reverse-finish order:", dfs_topo(D))

# ---------- 3. Dijkstra on the weighted example of §4(b) ----------
W = {"s": {"a": 4, "b": 1}, "a": {"c": 1}, "b": {"a": 2, "c": 5}, "c": {"t": 3}, "t": {}}
def dijkstra(W, s):
    dist, pq, order, prev = {s: 0}, [(0, s)], [], {}
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]: continue
        order.append((u, d))
        for v, w in W[u].items():
            if d + w < dist.get(v, math.inf): dist[v] = d + w; prev[v] = u; heapq.heappush(pq, (d + w, v))
    return dist, order, prev
dist, order, prev = dijkstra(W, "s")
path = ["t"]
while path[-1] != "s": path.append(prev[path[-1]])
print("Dijkstra settle order:", order, "path:", "".join(path[::-1]))

# A negative edge breaks Dijkstra: s->a 2, s->b 3, b->a -2. True dist(a) = 1.
N = {"s": {"a": 2, "b": 3}, "a": {}, "b": {"a": -2}}
def dijkstra_settled(W, s):   # textbook version: never revisits a settled vertex
    dist, done, pq = {s: 0}, set(), [(0, s)]
    while pq:
        d, u = heapq.heappop(pq)
        if u in done: continue
        done.add(u)
        for v, w in W[u].items():
            if v not in done and d + w < dist.get(v, math.inf): dist[v] = d + w; heapq.heappush(pq, (d + w, v))
    return dist
print("negative edge: Dijkstra says dist(a) =", dijkstra_settled(N, "s")["a"], "but the true distance is 1")

# ---------- 4. BFS, Dijkstra and A* on random grids with mud ----------
def grid(Wd, H, seed, pwall=0.22, pmud=0.14):
    r = random.Random(seed); cells = [[0] * Wd for _ in range(H)]
    for y in range(H):
        for x in range(Wd):
            u = r.random(); cells[y][x] = 1 if u < pwall else 2 if u < pwall + pmud else 0
    s, t = (0, H // 2), (Wd - 1, H // 2); cells[s[1]][s[0]] = cells[t[1]][t[0]] = 0
    return cells, s, t
def search(cells, s, t, mode):
    H, Wd = len(cells), len(cells[0]); cost = lambda p: 5 if cells[p[1]][p[0]] == 2 else 1
    h = (lambda p: abs(p[0] - t[0]) + abs(p[1] - t[1])) if mode == "astar" else (lambda p: 0)
    dist, pq, done, exp = {s: 0}, [(h(s), 0, s)], set(), 0
    while pq:
        f, d, u = heapq.heappop(pq)
        if u in done: continue
        done.add(u); exp += 1
        if u == t: return d, exp
        x, y = u
        for v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= v[0] < Wd and 0 <= v[1] < H and cells[v[1]][v[0]] != 1:
                nd = d + (1 if mode == "bfs" else cost(v))
                if nd < dist.get(v, math.inf): dist[v] = nd; heapq.heappush(pq, (nd + h(v), nd, v))
    return None, exp
tot = {"dijkstra": 0, "astar": 0}; trials = 0; agree = 0
for seed in range(200):
    cells, s, t = grid(60, 40, seed)
    d1, e1 = search(cells, s, t, "dijkstra")
    if d1 is None: continue
    d2, e2 = search(cells, s, t, "astar"); trials += 1; agree += d1 == d2
    tot["dijkstra"] += e1; tot["astar"] += e2
print(f"60x40 grids with mud, {trials} solvable: A* found the same cost every time: {agree == trials}; "
      f"mean cells expanded Dijkstra {tot['dijkstra'] / trials:.0f}, A* {tot['astar'] / trials:.0f}")

# ---------- 5. An inadmissible heuristic loses optimality ----------
def astar_weighted(cells, s, t, wgt):
    H, Wd = len(cells), len(cells[0]); cost = lambda p: 5 if cells[p[1]][p[0]] == 2 else 1
    h = lambda p: wgt * (abs(p[0] - t[0]) + abs(p[1] - t[1]))
    dist, pq, done, exp = {s: 0}, [(h(s), 0, s)], set(), 0
    while pq:
        f, d, u = heapq.heappop(pq)
        if u in done: continue
        done.add(u); exp += 1
        if u == t: return d, exp
        x, y = u
        for v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= v[0] < Wd and 0 <= v[1] < H and cells[v[1]][v[0]] != 1:
                nd = d + cost(v)
                if nd < dist.get(v, math.inf): dist[v] = nd; heapq.heappush(pq, (nd + h(v), nd, v))
    return None, exp
worse = 0; ratio = []; exps = []
for seed in range(200):
    cells, s, t = grid(60, 40, seed)
    d1, _ = search(cells, s, t, "dijkstra")
    if d1 is None: continue
    d3, e3 = astar_weighted(cells, s, t, 3); worse += d3 > d1; ratio.append(d3 / d1); exps.append(e3)
print(f"weighted A* (h = 3 x Manhattan): longer than optimal on {worse} of {len(ratio)} grids, worst ratio {max(ratio):.2f}, mean cells expanded {sum(exps) / len(exps):.0f}")

# ---------- 6. Minimax and alpha-beta on random game trees ----------
def leaves(b, d, r): return [r.random() for _ in range(b ** d)]
def minimax(vals, b, d, lo, maximize, count):
    if d == 0: count[0] += 1; return vals[lo]
    step = b ** (d - 1); best = -math.inf if maximize else math.inf
    for i in range(b):
        v = minimax(vals, b, d - 1, lo + i * step, not maximize, count)
        best = max(best, v) if maximize else min(best, v)
    return best
def alphabeta(vals, b, d, lo, alpha, beta, maximize, count, order=None):
    if d == 0: count[0] += 1; return vals[lo]
    step = b ** (d - 1); kids = list(range(b))
    if order: kids.sort(key=lambda i: order(lo + i * step, d - 1), reverse=maximize)
    if maximize:
        v = -math.inf
        for i in kids:
            v = max(v, alphabeta(vals, b, d - 1, lo + i * step, alpha, beta, False, count, order)); alpha = max(alpha, v)
            if alpha >= beta: break
        return v
    v = math.inf
    for i in kids:
        v = min(v, alphabeta(vals, b, d - 1, lo + i * step, alpha, beta, True, count, order)); beta = min(beta, v)
        if alpha >= beta: break
    return v
r = random.Random(1); b, d = 4, 8; vals = leaves(b, d, r)
c1, c2, c3 = [0], [0], [0]
m = minimax(vals, b, d, 0, True, c1); a = alphabeta(vals, b, d, 0, -math.inf, math.inf, True, c2)
# perfect ordering: order children by their true minimax value (an oracle), giving the best case
memo = {}
def true_val(lo, dd):
    key = (lo, dd)
    if key not in memo: memo[key] = minimax(vals, b, dd, lo, (d - dd) % 2 == 0, [0])
    return memo[key]
a2 = alphabeta(vals, b, d, 0, -math.inf, math.inf, True, c3, order=true_val)
best_case = b ** math.ceil(d / 2) + b ** math.floor(d / 2) - 1
print(f"game tree b={b}, d={d}: minimax value {m:.4f}, alpha-beta value {a:.4f} (same: {m == a == a2}); leaves evaluated: "
      f"minimax {c1[0]}, alpha-beta random order {c2[0]}, perfect order {c3[0]} (Knuth-Moore minimum b^ceil(d/2) + b^floor(d/2) - 1 = {best_case})")
c4 = [0]; alphabeta(vals, b, d, 0, -math.inf, math.inf, True, c4, order=lambda lo, dd: -true_val(lo, dd))
rs = []
for seed in range(2, 12):
    rr = random.Random(seed); vv = leaves(b, d, rr); cc = [0]; alphabeta(vv, b, d, 0, -math.inf, math.inf, True, cc); rs.append(cc[0])
print(f"worst ordering: {c4[0]} leaves; random ordering over 10 more trees: mean {sum(rs) / len(rs):.0f}, range {min(rs)}-{max(rs)}; b^(3d/4) = {b ** (3 * d // 4)}")

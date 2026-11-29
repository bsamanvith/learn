"""Approximation algorithms: vertex cover (matching, greedy degree, pricing), greedy set cover,
metric TSP (MST doubling and Christofides) and a knapsack FPTAS, each against the exact optimum.

Run: python3 approximation.py
"""
import itertools, math, random

def exact_vc(n, E, w=None):
    w = w or [1] * n; best = (math.inf, None)
    for mask in range(1 << n):
        if all((mask >> u) & 1 or (mask >> v) & 1 for u, v in E):
            c = sum(w[i] for i in range(n) if (mask >> i) & 1)
            if c < best[0]: best = (c, mask)
    return best[0]
def matching_vc(E):
    C = set()
    for u, v in E:
        if u not in C and v not in C: C |= {u, v}
    return C
def degree_vc(n, E):
    E = set(map(tuple, E)); C = set()
    while E:
        deg = [0] * n
        for u, v in E: deg[u] += 1; deg[v] += 1
        x = max(range(n), key=lambda i: deg[i]); C.add(x); E = {e for e in E if x not in e}
    return C

# ---------- 1. Vertex cover on random graphs ----------
r = random.Random(4); worst_m = worst_d = 0; tot_m = tot_d = 0; T = 60
for _ in range(T):
    n = 14; E = [(u, v) for u in range(n) for v in range(u + 1, n) if r.random() < 0.25]
    opt = exact_vc(n, E); m = len(matching_vc(E)); d = len(degree_vc(n, E))
    worst_m = max(worst_m, m / opt); worst_d = max(worst_d, d / opt); tot_m += m / opt; tot_d += d / opt
print(f"vertex cover, {T} random graphs on 14 vertices: maximal matching averages {tot_m / T:.2f} x OPT (worst {worst_m:.2f}, bound 2); max-degree greedy averages {tot_d / T:.2f} (worst {worst_d:.2f})")
# A perfect matching makes the bound tight: K_{k,k} minus nothing
k = 6; E = [(i, k + j) for i in range(k) for j in range(k)]
print(f"  K_{k},{k}: matching cover {len(matching_vc(E))} against OPT {k}: ratio exactly 2")

# ---------- 2. Max-degree greedy is only a log-factor approximation ----------
def greedy_trap(k):
    L = list(range(k)); n = k; E = []
    for i in range(2, k + 1):
        for g in range(k // i):            # floor(k/i) right vertices, each joined to i distinct left vertices
            v = n; n += 1
            for x in range(g * i, g * i + i): E.append((x, v))
    return n, E
for k in (6, 12, 24, 48):
    n, E = greedy_trap(k)
    # break ties towards the right side (later index), as the adversary would
    Es = set(E); C = set()
    while Es:
        deg = [0] * n
        for u, v in Es: deg[u] += 1; deg[v] += 1
        x = max(range(n), key=lambda i: (deg[i], i)); C.add(x); Es = {e for e in Es if x not in e}
    print(f"  degree-greedy trap with k={k}: greedy {len(C)}, OPT <= {k} (the left side); ratio {len(C) / k:.2f}, H_k = {sum(1 / i for i in range(1, k + 1)):.2f}")

# ---------- 3. Weighted vertex cover by pricing (primal-dual) ----------
r = random.Random(11); worst = 0
for _ in range(40):
    n = 12; E = [(u, v) for u in range(n) for v in range(u + 1, n) if r.random() < 0.3]; w = [r.randint(1, 9) for _ in range(n)]
    paid = [0] * n; price = {}
    for u, v in E:
        if paid[u] < w[u] and paid[v] < w[v]:
            p = min(w[u] - paid[u], w[v] - paid[v]); price[(u, v)] = p; paid[u] += p; paid[v] += p
    C = [i for i in range(n) if paid[i] == w[i]]; cost = sum(w[i] for i in C); opt = exact_vc(n, E, w)
    assert all(u in C or v in C for u, v in E) and sum(price.values()) <= opt and cost <= 2 * sum(price.values())
    worst = max(worst, cost / opt)
print(f"weighted vertex cover by pricing, 40 random graphs: cost <= 2 x (sum of prices) <= 2 OPT every time; worst ratio {worst:.2f}")

# ---------- 4. Greedy set cover ----------
def greedy_sc(U, sets):
    U = set(U); chosen = []
    while U:
        i = max(range(len(sets)), key=lambda j: len(sets[j] & U)); chosen.append(i); U -= sets[i]
    return chosen
for k in (3, 5, 8):
    cols = 2 ** (k + 1) - 2; U = [(row, c) for row in (0, 1) for c in range(cols)]
    sets = [set((0, c) for c in range(cols)), set((1, c) for c in range(cols))]   # the optimal two rows
    start = 0
    for i in range(1, k + 1):
        sets.append(set((row, c) for row in (0, 1) for c in range(start, start + 2 ** i))); start += 2 ** i
    ch = greedy_sc(U, sets)
    print(f"set cover trap, k={k}: |U| = {len(U)}, greedy takes {len(ch)} sets, OPT 2 (ratio {len(ch) / 2:.1f}; the bound H(largest set) = {sum(1 / i for i in range(1, cols + 1)):.2f})")
r = random.Random(2); worst = 0
for _ in range(40):
    U = range(14); sets = [set(x for x in U if r.random() < 0.25) for _ in range(12)] + [{x} for x in U]
    ch = greedy_sc(U, sets)
    opt = next(s for s in range(1, 15) if any(set().union(*[sets[i] for i in c]) >= set(U) for c in itertools.combinations(range(len(sets)), s)))
    worst = max(worst, len(ch) / opt)
print(f"  40 random set systems on 14 elements: greedy worst ratio {worst:.2f} (bound H_14 = {sum(1 / i for i in range(1, 15)):.2f})")

# ---------- 5. Metric TSP ----------
def tour_len(P, t): return sum(math.dist(P[t[i]], P[t[(i + 1) % len(t)]]) for i in range(len(t)))
def mst(P):
    n = len(P); key = [math.inf] * n; par = [-1] * n; key[0] = 0; done = [False] * n; adj = [[] for _ in range(n)]
    for _ in range(n):
        u = min((i for i in range(n) if not done[i]), key=lambda i: key[i]); done[u] = True
        if par[u] >= 0: adj[u].append(par[u]); adj[par[u]].append(u)
        for v in range(n):
            if not done[v] and math.dist(P[u], P[v]) < key[v]: key[v] = math.dist(P[u], P[v]); par[v] = u
    return adj
def preorder(adj):
    out, st, seen = [], [0], set()
    while st:
        u = st.pop()
        if u in seen: continue
        seen.add(u); out.append(u); st += [v for v in reversed(adj[u]) if v not in seen]
    return out
def min_matching(P, odd):
    if not odd: return []
    a = odd[0]; best = (math.inf, None)
    for b in odd[1:]:
        rest = [x for x in odd if x not in (a, b)]; m = min_matching(P, rest)
        c = math.dist(P[a], P[b]) + sum(math.dist(P[x], P[y]) for x, y in m)
        if c < best[0]: best = (c, [(a, b)] + m)
    return best[1]
def christofides(P):
    adj = mst(P); odd = [v for v in range(len(P)) if len(adj[v]) % 2]
    multi = {v: list(adj[v]) for v in range(len(P))}
    for a, b in min_matching(P, odd): multi[a].append(b); multi[b].append(a)
    # Hierholzer
    st, circ = [0], []
    while st:
        u = st[-1]
        if multi[u]: v = multi[u].pop(); multi[v].remove(u); st.append(v)
        else: circ.append(st.pop())
    seen, t = set(), []
    for v in circ:
        if v not in seen: seen.add(v); t.append(v)
    return t
def nearest(P):
    t = [0]; left = set(range(1, len(P)))
    while left: v = min(left, key=lambda x: math.dist(P[t[-1]], P[x])); t.append(v); left.remove(v)
    return t
r = random.Random(8); stats = {"MST doubling": [], "Christofides": [], "nearest neighbour": []}
for _ in range(60):
    P = [(r.random(), r.random()) for _ in range(9)]
    opt = min(tour_len(P, (0,) + p) for p in itertools.permutations(range(1, 9)))
    stats["MST doubling"].append(tour_len(P, preorder(mst(P))) / opt)
    stats["Christofides"].append(tour_len(P, christofides(P)) / opt)
    stats["nearest neighbour"].append(tour_len(P, nearest(P)) / opt)
for k, v in stats.items(): print(f"metric TSP, 60 random 9-point instances, {k}: mean {sum(v) / len(v):.3f} x OPT, worst {max(v):.3f}")

# ---------- 6. Knapsack FPTAS ----------
def knap_exact(items, W):
    best = [0] * (W + 1)
    for wt, val in items:
        for c in range(W, wt - 1, -1): best[c] = max(best[c], best[c - wt] + val)
    return best[W]
def knap_fptas(items, W, eps):
    vmax = max(v for _, v in items); K = eps * vmax / len(items)
    scaled = [(wt, int(v // K)) for wt, v in items]; Vt = sum(v for _, v in scaled)
    minw = [0] + [math.inf] * Vt; keep = [[False] * (Vt + 1) for _ in items]
    for i, (wt, v) in enumerate(scaled):
        for s in range(Vt, v - 1, -1):
            if minw[s - v] + wt < minw[s]: minw[s] = minw[s - v] + wt; keep[i][s] = True
    s = max(x for x in range(Vt + 1) if minw[x] <= W)
    # trace back
    chosen = []; cap_s = s
    for i in range(len(items) - 1, -1, -1):
        if keep[i][cap_s]: chosen.append(i); cap_s -= scaled[i][1]
    return sum(items[i][1] for i in chosen), Vt
r = random.Random(5); worst = 1
for _ in range(30):
    items = [(r.randint(1, 60), r.randint(1, 1000)) for _ in range(30)]; W = 400
    ex = knap_exact(items, W); ap, Vt = knap_fptas(items, W, 0.2)
    worst = min(worst, ap / ex)
print(f"knapsack FPTAS with eps = 0.2 on 30 random instances (30 items): worst value {worst:.4f} x OPT (guarantee >= 0.8)")

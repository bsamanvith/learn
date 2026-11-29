"""Network flow: Ford-Fulkerson and Edmonds-Karp, max-flow min-cut, bipartite matching, and a min-cut segmentation.

Run: python3 network_flow.py
"""
import itertools, random
from collections import deque

def max_flow(n, edges, s, t, rule="bfs", log=None):
    """edges: list of (u, v, capacity). Returns (value, flow per edge, source side of a min cut, augmentations)."""
    f = [0] * len(edges); aug = 0
    def residual():
        R = [[] for _ in range(n)]
        for i, (u, v, c) in enumerate(edges):
            if f[i] < c: R[u].append((v, i, +1, c - f[i]))
            if f[i] > 0: R[v].append((u, i, -1, f[i]))
        return R
    while True:
        R = residual(); path = None
        if rule == "bfs":
            prev = [None] * n; prev[s] = (s, -1, 0, 0); q = deque([s])
            while q:
                u = q.popleft()
                for v, i, d, r in R[u]:
                    if prev[v] is None: prev[v] = (u, i, d, r); q.append(v)
            if prev[t] is not None:
                path = []; v = t
                while v != s: u, i, d, r = prev[v]; path.append((i, d, r)); v = u
        else:   # adversarial: the residual simple path with the smallest bottleneck
            best = None
            def dfs(u, seen, acc):
                nonlocal best
                if u == t:
                    b = min(r for _, _, r in acc)
                    if best is None or b < best[0]: best = (b, list(acc))
                    return
                for v, i, d, r in R[u]:
                    if v not in seen: seen.add(v); acc.append((i, d, r)); dfs(v, seen, acc); acc.pop(); seen.discard(v)
            dfs(s, {s}, [])
            path = best[1] if best else None
        if not path: break
        b = min(r for _, _, r in path)
        for i, d, _ in path: f[i] += d * b
        aug += 1
        if log is not None: log.append(b)
    R = residual(); side = {s}; q = deque([s])
    while q:
        u = q.popleft()
        for v, *_ in R[u]:
            if v not in side: side.add(v); q.append(v)
    value = sum(f[i] for i, (u, v, c) in enumerate(edges) if u == s) - sum(f[i] for i, (u, v, c) in enumerate(edges) if v == s)
    return value, f, side, aug

# ---------- 1. The CLRS network ----------
names = ["s", "v1", "v2", "v3", "v4", "t"]
E = [(0, 1, 16), (0, 2, 13), (2, 1, 4), (1, 3, 12), (3, 2, 9), (2, 4, 14), (4, 3, 7), (3, 5, 20), (4, 5, 4)]
log = []; val, f, side, aug = max_flow(6, E, 0, 5, "bfs", log)
print("CLRS network: max flow", val, "in", aug, "augmentations of", log)
print("  flows:", {f"{names[u]}->{names[v]}": f"{f[i]}/{c}" for i, (u, v, c) in enumerate(E)})
cut = [(names[u], names[v], c) for u, v, c in E if u in side and v not in side]
print("  min cut S =", sorted(names[x] for x in side), "edges", cut, "capacity", sum(c for *_, c in cut))
# brute force over all s-t cuts
bf = min(sum(c for u, v, c in E if (u in S) and (v not in S)) for k in range(5) for mid in itertools.combinations(range(1, 5), k) for S in [set(mid) | {0}])
print("  minimum over all 16 s-t cuts:", bf)
log = []; val2, _, _, aug2 = max_flow(6, E, 0, 5, "worst", log); print("  worst-path rule:", val2, "in", aug2, "augmentations", log)

# ---------- 2. Ford-Fulkerson's bad case ----------
for C in (100, 1000):
    T = [(0, 1, C), (0, 2, C), (1, 2, 1), (1, 3, C), (2, 3, C)]
    v1, _, _, a1 = max_flow(4, T, 0, 3, "bfs"); v2, _, _, a2 = max_flow(4, T, 0, 3, "worst")
    print(f"trap with capacities {C}: value {v1}; shortest paths {a1} augmentations, worst paths {a2}")

# ---------- 3. Edmonds-Karp augmentation counts on random networks against the O(VE) bound ----------
r = random.Random(5); worst_ratio = 0
for trial in range(40):
    n = r.randint(8, 30); edges = [(u, v, r.randint(1, 50)) for u in range(n) for v in range(n) if u != v and r.random() < 0.2]
    val, f, side, aug = max_flow(n, edges, 0, n - 1)
    capS = sum(c for u, v, c in edges if u in side and v not in side); assert capS == val
    worst_ratio = max(worst_ratio, aug / (n * len(edges)))
print(f"40 random networks: max flow = min cut every time; Edmonds-Karp used at most {worst_ratio:.4f} x VE augmentations")

# ---------- 4. Bipartite matching by flow, Konig's theorem ----------
L = ["Ana", "Ben", "Cai", "Dee", "Eli"]; Rr = ["maths", "physics", "chemistry", "biology", "history"]
likes = {"Ana": ["maths", "physics"], "Ben": ["maths"], "Cai": ["physics", "chemistry", "biology"], "Dee": ["maths", "physics"], "Eli": ["biology", "history"]}
n = 2 + len(L) + len(Rr); s, t = 0, n - 1; idL = {x: 1 + i for i, x in enumerate(L)}; idR = {x: 1 + len(L) + i for i, x in enumerate(Rr)}
edges = [(s, idL[x], 1) for x in L] + [(idL[a], idR[b], 1) for a in L for b in likes[a]] + [(idR[y], t, 1) for y in Rr]
val, f, side, aug = max_flow(n, edges, s, t)
match = [(L[u - 1], Rr[v - 1 - len(L)]) for i, (u, v, c) in enumerate(edges) if f[i] and 1 <= u <= len(L) and v > len(L) and v < t]
print("matching:", val, match)
cover = [x for x in L if idL[x] not in side] + [y for y in Rr if idR[y] in side]
print("  Konig: minimum vertex cover from the min cut:", cover, "size", len(cover))
# Hall: Ana, Ben, Dee all like only maths/physics
print("  Hall's condition fails for {Ana, Ben, Dee}: neighbourhood", sorted(set(sum((likes[x] for x in ("Ana", "Ben", "Dee")), []))))

# ---------- 5. Min-cut segmentation of a noisy 1-D signal ----------
r = random.Random(2); truth = [1 if 8 <= i < 20 else 0 for i in range(28)]
obs = [min(1, max(0, x + r.gauss(0, 0.35))) for x in truth]
lam = 0.6
def energy(lbl): return sum((1 - o) if l else o for o, l in zip(obs, lbl)) + lam * sum(lbl[i] != lbl[i + 1] for i in range(len(lbl) - 1))
N = len(obs); n = N + 2; s, t = N, N + 1; edges = []
for i, o in enumerate(obs):
    edges.append((s, i, o))          # cut if i is labelled 0 (background): pays o
    edges.append((i, t, 1 - o))      # cut if i is labelled 1 (foreground): pays 1 - o
for i in range(N - 1): edges += [(i, i + 1, lam), (i + 1, i, lam)]
val, f, side, aug = max_flow(n, edges, s, t)
lbl = [1 if i in side else 0 for i in range(N)]
thr = [1 if o > 0.5 else 0 for o in obs]
print("segmentation: min-cut labels", "".join(map(str, lbl)), f"energy {energy(lbl):.3f} = cut {val:.3f}")
print("              threshold     ", "".join(map(str, thr)), f"energy {energy(thr):.3f}; errors vs truth: min cut {sum(a != b for a, b in zip(lbl, truth))}, threshold {sum(a != b for a, b in zip(thr, truth))}")
# check optimality by DP over labels (chain): exact minimum energy
INF = float("inf"); D = [[INF, INF] for _ in range(N)]
for l in (0, 1): D[0][l] = (1 - obs[0]) if l else obs[0]
for i in range(1, N):
    for l in (0, 1): D[i][l] = ((1 - obs[i]) if l else obs[i]) + min(D[i - 1][p] + lam * (p != l) for p in (0, 1))
print(f"              exact minimum energy by DP: {min(D[-1]):.3f}")

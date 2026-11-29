import heapq

# A small network: link costs between routers.
links = {("A", "B"): 2, ("A", "C"): 5, ("B", "C"): 1, ("B", "D"): 4, ("C", "D"): 1, ("C", "E"): 6, ("D", "E"): 2, ("D", "F"): 7, ("E", "F"): 1}
G = {}
for (u, v), w in links.items(): G.setdefault(u, {})[v] = w; G.setdefault(v, {})[u] = w

# 1. Link state: every router knows the whole graph and runs Dijkstra.
def dijkstra(G, s):
    dist, prev, pq, done = {s: 0}, {}, [(0, s)], set()
    while pq:
        d, u = heapq.heappop(pq)
        if u in done: continue
        done.add(u)
        for v, w in G[u].items():
            if d + w < dist.get(v, float("inf")): dist[v] = d + w; prev[v] = u; heapq.heappush(pq, (d + w, v))
    def first_hop(t):
        while prev.get(t) != s: t = prev[t]
        return t
    return dist, {t: first_hop(t) for t in dist if t != s}
dist, table = dijkstra(G, "A")
print("A's distances:", dist)
print("A's forwarding table (destination -> next hop):", table)

# 2. Distance vector: routers only exchange distance estimates with neighbours (Bellman-Ford).
def distance_vector(G, rounds=50, poison=False, start=None):
    INF = 16                                                    # RIP's "infinity"
    D = start or {u: {v: (0 if u == v else INF) for v in G} for u in G}
    via = {u: {v: None for v in G} for u in G}
    for r in range(1, rounds + 1):
        new = {u: dict(D[u]) for u in G}
        for u in G:
            for v in G:
                if u == v: continue
                best, hop = INF, None
                for n, w in G[u].items():
                    adv = D[n][v]
                    if poison and via[n][v] == u: adv = INF         # poisoned reverse: don't route back through me
                    if w + adv < best: best, hop = w + adv, n
                new[u][v] = min(best, INF); via[u][v] = hop
        if new == D: return D, r - 1
        D = new
    return D, rounds
D, r = distance_vector(G)
print(f"distance vector converged after {r} rounds; A's distances {D['A']}")

# 3. Count to infinity: on the chain X - Y - Z, the link Y - Z fails.
chain = {"X": {"Y": 1}, "Y": {"X": 1, "Z": 1}, "Z": {"Y": 1}}
before, _ = distance_vector(chain)
broken = {"X": {"Y": 1}, "Y": {"X": 1}, "Z": {}}
for poison in (False, True):
    after, r = distance_vector(broken, poison=poison, start={u: dict(before[u]) for u in before})
    print(f"link Y-Z fails, poisoned reverse {poison}: X's distance to Z settles at {after['X']['Z']} (16 = unreachable) after {r} rounds")

# 4. Forwarding: longest-prefix match.
import ipaddress
fib = {"0.0.0.0/0": "upstream", "10.0.0.0/8": "core", "10.1.0.0/16": "campus", "10.1.2.0/24": "lab"}
def lookup(addr):
    a = ipaddress.ip_address(addr)
    best = max((ipaddress.ip_network(p) for p in fib if a in ipaddress.ip_network(p)), key=lambda n: n.prefixlen)
    return fib[str(best)], best
for addr in ["10.1.2.7", "10.1.9.9", "10.200.0.1", "8.8.8.8"]:
    hop, p = lookup(addr); print(f"{addr:>11} -> {hop:8} (matched {p})")

# 5. BGP picks paths by policy, not distance, and policies can conflict. BAD GADGET (Griffin et al.):
#    ASes 1, 2, 3 around destination 0; each prefers going through its clockwise neighbour to going direct.
prefs = {1: [(1, 2, 0), (1, 0)], 2: [(2, 3, 0), (2, 0)], 3: [(3, 1, 0), (3, 0)]}
def best(i, chosen):
    for p in prefs[i]:                                        # most preferred path that is still available
        if len(p) == 2 or chosen[p[1]] == p[1:]: return p
chosen, seen, trace = {i: (i, 0) for i in prefs}, [], []
for rnd in range(1, 10):
    for i in (1, 2, 3):                                       # each AS in turn picks its best available path
        chosen[i] = best(i, chosen)
    state = tuple(chosen[i] for i in (1, 2, 3)); trace.append(state)
    stable = all(best(i, chosen) == chosen[i] for i in prefs)
    if stable: print("stable after round", rnd); break
    if state in seen: print(f"BAD GADGET never settles: round {rnd} repeats round {seen.index(state) + 1}"); break
    seen.append(state)
for s in trace: print("  ", "  ".join("".join(map(str, p)) for p in s))

# A's distances: {'A': 0, 'B': 2, 'C': 3, 'D': 4, 'E': 6, 'F': 7}
# A's forwarding table (destination -> next hop): {'B': 'B', 'C': 'B', 'D': 'B', 'E': 'B', 'F': 'B'}
# distance vector converged after 5 rounds; A's distances {'A': 0, 'B': 2, 'C': 3, 'D': 4, 'E': 6, 'F': 7}
# link Y-Z fails, poisoned reverse False: X's distance to Z settles at 16 (16 = unreachable) after 15 rounds
# link Y-Z fails, poisoned reverse True: X's distance to Z settles at 16 (16 = unreachable) after 3 rounds
#    10.1.2.7 -> lab      (matched 10.1.2.0/24)
#    10.1.9.9 -> campus   (matched 10.1.0.0/16)
#  10.200.0.1 -> core     (matched 10.0.0.0/8)
#     8.8.8.8 -> upstream (matched 0.0.0.0/0)
# BAD GADGET never settles: round 5 repeats round 1
#    120  230  30
#    10  230  310
#    10  20  310
#    120  20  30
#    120  230  30

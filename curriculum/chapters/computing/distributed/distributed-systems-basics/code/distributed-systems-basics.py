import random, itertools, math

# 1. Lamport and vector clocks on a random run of 3 processes, checked against the true happens-before relation.
rng = random.Random(4)
P = 3
lam, vec, last = [0] * P, [[0] * P for _ in range(P)], [None] * P
events, edges, inflight = [], set(), []          # event: (process, kind, lamport, vector)
def record(p, kind, src=None):
    e = len(events); events.append((p, kind, lam[p], tuple(vec[p])))
    if last[p] is not None: edges.add((last[p], e))      # program order
    if src is not None: edges.add((src, e))              # a send happens before its receive
    last[p] = e; return e
for step in range(24):
    p = rng.randrange(P)
    if inflight and rng.random() < 0.4:                  # deliver a pending message
        dst, src, l, v = inflight.pop(rng.randrange(len(inflight)))
        lam[dst] = max(lam[dst], l) + 1
        vec[dst] = [max(a, b) for a, b in zip(vec[dst], v)]; vec[dst][dst] += 1
        record(dst, "recv", src)
    elif rng.random() < 0.5:                             # send to another process
        lam[p] += 1; vec[p][p] += 1
        e = record(p, "send")
        inflight.append((rng.choice([q for q in range(P) if q != p]), e, lam[p], tuple(vec[p])))
    else:                                                # local event
        lam[p] += 1; vec[p][p] += 1
        record(p, "local")
n = len(events)
reach = [[False] * n for _ in range(n)]                  # transitive closure of the edges = happens-before
for a, b in edges: reach[a][b] = True
for k in range(n):
    for a in range(n):
        if reach[a][k]:
            for b in range(n):
                if reach[k][b]: reach[a][b] = True
vless = lambda a, b: all(x <= y for x, y in zip(a, b)) and a != b
pairs = list(itertools.permutations(range(n), 2))
print(f"{n} events; ordered pairs in happens-before: {sum(reach[a][b] for a, b in pairs)}, "
      f"concurrent unordered pairs: {sum(not reach[a][b] and not reach[b][a] for a, b in itertools.combinations(range(n), 2))}")
print("a -> b implies L(a) < L(b):", all(events[a][2] < events[b][2] for a, b in pairs if reach[a][b]))
print("a -> b exactly when V(a) < V(b):", all(reach[a][b] == vless(events[a][3], events[b][3]) for a, b in pairs))
print("concurrent pairs to which Lamport clocks still give an order:",
      sum(not reach[a][b] and not reach[b][a] and events[a][2] != events[b][2] for a, b in itertools.combinations(range(n), 2)))

# 2. RPC over a lossy network: retries give at-least-once; a request id makes it at-most-once.
def run(dedup, loss=0.3, calls=10_000, seed=1):
    r = random.Random(seed); balance, seen = 0, set()
    for i in range(calls):
        done = False
        while not done:
            if r.random() < loss: continue                 # request lost: client times out, retries
            if not (dedup and i in seen): balance += 1      # server executes the deposit
            seen.add(i)
            done = r.random() >= loss                       # reply lost: client retries anyway
    return balance
print(f"10,000 deposits with 30% loss: naive retries apply {run(False):,}, with request ids {run(True):,}")

# 3. A timeout failure detector: messages take 10 ms plus an exponential delay of mean 5 ms.
for timeout in [20, 30, 50, 80]:
    p_false = math.exp(-(timeout - 10) / 5)
    print(f"timeout {timeout} ms: a live node is suspected on {p_false:.2e} of heartbeats; a crash is noticed within {timeout} ms")

# 4. CAP: two replicas, a partition, and one write. Pick consistency or availability.
def partitioned(mode):
    a, b = {"x": 1}, {"x": 1}
    if mode == "CP": return "write refused (no majority reachable); both replicas say x = 1"
    a["x"] = 2                                              # AP: accept the write on side A
    return f"write accepted on A; A says x = {a['x']}, B says x = {b['x']} until the partition heals"
for m in ["CP", "AP"]: print(m, "->", partitioned(m))

# 24 events; ordered pairs in happens-before: 198, concurrent unordered pairs: 78
# a -> b implies L(a) < L(b): True
# a -> b exactly when V(a) < V(b): True
# concurrent pairs to which Lamport clocks still give an order: 64
# 10,000 deposits with 30% loss: naive retries apply 14,274, with request ids 10,000
# timeout 20 ms: a live node is suspected on 1.35e-01 of heartbeats; a crash is noticed within 20 ms
# timeout 30 ms: a live node is suspected on 1.83e-02 of heartbeats; a crash is noticed within 30 ms
# timeout 50 ms: a live node is suspected on 3.35e-04 of heartbeats; a crash is noticed within 50 ms
# timeout 80 ms: a live node is suspected on 8.32e-07 of heartbeats; a crash is noticed within 80 ms
# CP -> write refused (no majority reachable); both replicas say x = 1
# AP -> write accepted on A; A says x = 2, B says x = 1 until the partition heals

import hashlib, bisect, json, math, random
from collections import deque

h = lambda s: int(hashlib.md5(s.encode()).hexdigest(), 16) % 2**32
keys = [f"user:{i}" for i in range(100_000)]

# 1. Partitioning a key-value store: modulo hashing versus consistent hashing when a 5th node joins.
mod = lambda k, n: h(k) % n
moved_mod = sum(mod(k, 4) != mod(k, 5) for k in keys) / len(keys)
def ring(nodes, vnodes=100):
    pts = sorted((h(f"{n}#{v}"), n) for n in nodes for v in range(vnodes))
    return [p for p, _ in pts], [n for _, n in pts]
def owner(r, k):
    pts, names = r; return names[bisect.bisect(pts, h(k)) % len(pts)]
r4, r5 = ring(["A", "B", "C", "D"]), ring(["A", "B", "C", "D", "E"])
moved_ring = sum(owner(r4, k) != owner(r5, k) for k in keys) / len(keys)
load = {n: 0 for n in "ABCDE"}
for k in keys: load[owner(r5, k)] += 1
print(f"adding a 5th node moves {moved_mod:.0%} of keys with hash mod n, {moved_ring:.0%} with a consistent-hash ring")
print("keys per node on the ring:", load)

# 2. A log-structured merge tree: writes go to a memtable, flushed as sorted immutable runs; reads check newest first.
class LSM:
    def __init__(self, cap=4): self.mem, self.runs, self.cap = {}, [], cap
    def put(self, k, v):
        self.mem[k] = v
        if len(self.mem) >= self.cap: self.runs.insert(0, sorted(self.mem.items())); self.mem = {}
    def get(self, k):
        if k in self.mem: return self.mem[k], 0
        for i, run in enumerate(self.runs, 1):           # one sorted run per "file"; binary search each
            j = bisect.bisect_left(run, (k,))
            if j < len(run) and run[j][0] == k: return run[j][1], i
        return None, len(self.runs)
    def compact(self):                                   # merge all runs, newest value wins
        merged = {}
        for run in reversed(self.runs): merged.update(run)
        self.runs = [sorted(merged.items())]
t = LSM()
for i in range(10): t.put(f"k{i % 6}", i)
print("LSM runs before compaction:", len(t.runs), "| get k1 ->", t.get("k1"), "(value, files read)")
t.compact(); print("after compaction:", len(t.runs), "run | get k1 ->", t.get("k1"))

# 3. A Bloom filter lets a read skip runs that can't hold the key: m bits, k hash functions.
n, m = 1000, 10_000
k_opt = round(m / n * math.log(2))
bits = bytearray(m)
idx = lambda key, i: int(hashlib.sha256(f"{i}:{key}".encode()).hexdigest(), 16) % m
for x in range(n):
    for i in range(k_opt): bits[idx(x, i)] = 1
fp = sum(all(bits[idx(f"absent{y}", i)] for i in range(k_opt)) for y in range(20_000)) / 20_000
print(f"Bloom filter, 10 bits per key, k = {k_opt}: false-positive rate {fp:.2%} (theory {(1 - math.exp(-k_opt * n / m)) ** k_opt:.2%})")

# 4. A document store keeps an order with its lines together; a relational schema splits and re-joins them.
order = {"_id": "o42", "customer": {"name": "Ada", "city": "London"},
         "lines": [{"sku": "pen", "qty": 3, "price": 1.5}, {"sku": "ink", "qty": 1, "price": 7.0}]}
doc = json.dumps(order)
print(f"one document, {len(doc)} bytes, read in one lookup; total {sum(l['qty'] * l['price'] for l in order['lines'])}")

# 5. A graph query: people within two hops, by breadth-first search over adjacency lists.
rng = random.Random(3)
people = range(10_000)
adj = {p: set() for p in people}
for _ in range(50_000):
    a, b = rng.sample(people, 2); adj[a].add(b); adj[b].add(a)
def within(start, hops):
    seen, q = {start: 0}, deque([start])
    while q:
        u = q.popleft()
        if seen[u] == hops: continue
        for v in adj[u]:
            if v not in seen: seen[v] = seen[u] + 1; q.append(v)
    return len(seen) - 1
print(f"average degree {sum(map(len, adj.values())) / len(adj):.1f}; within 1 hop of person 0: {within(0, 1)}, 2 hops: {within(0, 2)}, 3 hops: {within(0, 3)}")

# adding a 5th node moves 80% of keys with hash mod n, 15% with a consistent-hash ring
# keys per node on the ring: {'A': 20285, 'B': 21013, 'C': 20450, 'D': 23467, 'E': 14785}
# LSM runs before compaction: 2 | get k1 -> (7, 1) (value, files read)
# after compaction: 1 run | get k1 -> (7, 1)
# Bloom filter, 10 bits per key, k = 7: false-positive rate 0.87% (theory 0.82%)
# one document, 152 bytes, read in one lookup; total 11.5
# average degree 10.0; within 1 hop of person 0: 5, 2 hops: 46, 3 hops: 474

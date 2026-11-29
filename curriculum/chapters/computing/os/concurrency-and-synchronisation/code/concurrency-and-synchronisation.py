import itertools, threading

# 1. Two threads each run  r = count; r = r + 1; count = r.  Try every interleaving.
def run(order):
    count, r, pc = 0, [0, 0], [0, 0]
    for t in order:
        if pc[t] == 0: r[t] = count
        elif pc[t] == 1: r[t] += 1
        else: count = r[t]
        pc[t] += 1
    return count
orders = set(itertools.permutations([0, 0, 0, 1, 1, 1]))
results = [run(o) for o in orders]
print(f"{len(orders)} interleavings: count = 2 in {results.count(2)}, count = 1 in {results.count(1)}")

# 2. Model-check Peterson's lock: explore every reachable state of two threads.
#    pc 0: flag[me] = 1; 1: turn = other; 2: wait while flag[other] and turn == other; 3: critical; 4: flag[me] = 0
def successors(s):
    pcs, flag, turn = s
    for me in (0, 1):
        o, pc, f, P = 1 - me, pcs[me], list(flag), list(pcs); tn = turn
        if pc == 0: f[me] = 1
        elif pc == 1: tn = o
        elif pc == 2:
            if f[o] and turn == o: continue           # still waiting: no move
        elif pc == 4: f[me] = 0
        P[me] = (pc + 1) % 5
        yield (tuple(P), tuple(f), tn)
def explore(start):
    seen, todo = {start}, [start]
    while todo:
        for n in successors(todo.pop()):
            if n not in seen: seen.add(n); todo.append(n)
    return seen
states = explore(((0, 0), (0, 0), 0))
print(f"Peterson: {len(states)} reachable states, both in the critical section in "
      f"{sum(s[0] == (3, 3) for s in states)}, stuck states {sum(not list(successors(s)) for s in states)}")

# 3. Compare-and-swap: an increment that retries instead of locking.
class Atomic:
    def __init__(self, v): self.v, self._l = v, threading.Lock()
    def cas(self, expect, new):                       # the hardware does this in one instruction
        with self._l:
            if self.v == expect: self.v = new; return True
            return False
def cas_increment(a):
    while True:
        old = a.v
        if a.cas(old, old + 1): return
a = Atomic(0)
ts = [threading.Thread(target=lambda: [cas_increment(a) for _ in range(10_000)]) for _ in range(4)]
for t in ts: t.start()
for t in ts: t.join()
print("4 threads x 10,000 CAS increments ->", a.v)

# 4. A bounded buffer with a mutex and two condition variables.
class BoundedBuffer:
    def __init__(self, n):
        self.items, self.n, self.m = [], n, threading.Lock()
        self.not_full, self.not_empty = threading.Condition(self.m), threading.Condition(self.m)
    def put(self, x):
        with self.m:
            while len(self.items) == self.n: self.not_full.wait()     # always 'while', never 'if'
            self.items.append(x); self.not_empty.notify()
    def get(self):
        with self.m:
            while not self.items: self.not_empty.wait()
            x = self.items.pop(0); self.not_full.notify(); return x
buf, total = BoundedBuffer(4), [0]
def consumer():
    for _ in range(500): total[0] += buf.get()          # one consumer, so no race on total
prod = [threading.Thread(target=lambda k=k: [buf.put(k * 1000 + i) for i in range(250)]) for k in (1, 2)]
cons = threading.Thread(target=consumer)
for t in prod + [cons]: t.start()
for t in prod + [cons]: t.join()
print("bounded buffer: consumer received sum", total[0], "expected", sum(k * 1000 + i for k in (1, 2) for i in range(250)))

# 5. Deadlock detection: a cycle in the wait-for graph.
def has_cycle(g):
    color = {}
    def dfs(u):
        color[u] = 1
        for v in g.get(u, []):
            if color.get(v) == 1 or (v not in color and dfs(v)): return True
        color[u] = 2; return False
    return any(u not in color and dfs(u) for u in g)
naive = {f"P{i}": [f"P{(i + 1) % 5}"] for i in range(5)}        # each waits for the fork its neighbour holds
ordered = {f"P{i}": [f"P{(i + 1) % 5}"] for i in range(4)}       # P4 waits for f0 first, so it holds nothing
print("wait-for cycle, naive philosophers:", has_cycle(naive), "| lock ordering:", has_cycle(ordered))

# 20 interleavings: count = 2 in 2, count = 1 in 18
# Peterson: 26 reachable states, both in the critical section in 0, stuck states 0
# 4 threads x 10,000 CAS increments -> 40000
# bounded buffer: consumer received sum 812250 expected 812250
# wait-for cycle, naive philosophers: True | lock ordering: False

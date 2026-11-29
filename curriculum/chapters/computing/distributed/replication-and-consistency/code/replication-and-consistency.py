import random, itertools

# 1. Quorums: N replicas, writes to W of them, reads from R. How often does a read miss the latest write?
def stale_rate(N, R, W, trials=20_000, seed=2):
    r = random.Random(seed); stale = 0
    for _ in range(trials):
        wrote = set(r.sample(range(N), W)); read = set(r.sample(range(N), R))
        stale += not (wrote & read)                     # no overlap: every replica read has the old version
    return stale / trials
for N, R, W in [(3, 1, 1), (3, 1, 2), (3, 2, 2), (5, 2, 2), (5, 3, 3), (5, 1, 5)]:
    print(f"N={N} R={R} W={W}: R+W {'>' if R + W > N else '<='} N, stale reads {stale_rate(N, R, W):.1%}")

# 2. Linearisability, checked by brute force on tiny histories of a read/write register.
# An operation is (start, end, kind, value); a history is linearisable if some order of the operations
# respects real time (a finishes before b starts => a before b) and is legal for a register starting at 0.
def linearisable(ops):
    for order in itertools.permutations(ops):
        if any(order.index(a) > order.index(b) for a in ops for b in ops if a[1] < b[0]): continue
        val, ok = 0, True
        for _, _, kind, v in order:
            if kind == "w": val = v
            elif v != val: ok = False; break
        if ok: return True
    return False
h1 = [(0, 4, "w", 1), (1, 2, "r", 0), (3, 5, "r", 1)]        # read overlaps the write and sees the old value: fine
h2 = [(0, 2, "w", 1), (3, 4, "r", 1), (5, 6, "r", 0)]        # a later read goes back in time: not linearisable
h3 = [(0, 6, "w", 1), (1, 2, "r", 1), (3, 4, "r", 0)]        # reads overlap the write but see new then old: not
for name, h in [("h1", h1), ("h2", h2), ("h3", h3)]: print(name, "linearisable:", linearisable(h))

# 3. CRDTs: replicas update independently and merge in any order, any number of times.
class GCounter:
    def __init__(s, n, i): s.c, s.i = [0] * n, i
    def inc(s, k=1): s.c[s.i] += k
    def merge(s, o): s.c = [max(a, b) for a, b in zip(s.c, o.c)]
    def value(s): return sum(s.c)
class ORSet:                                    # observed-remove set: adds carry unique tags
    def __init__(s): s.adds, s.removes = set(), set()
    def add(s, x, tag): s.adds.add((x, tag))
    def remove(s, x): s.removes |= {(y, t) for y, t in s.adds if y == x}
    def merge(s, o): s.adds |= o.adds; s.removes |= o.removes
    def value(s): return sorted({x for x, t in s.adds - s.removes})
rng = random.Random(7)
reps = [GCounter(3, i) for i in range(3)]
for _ in range(300): rng.choice(reps).inc()
results = set()
for _ in range(50):                             # gossip merges in random orders, with repeats
    rs = [GCounter(3, i) for i in range(3)]
    for a, b in zip(rs, reps): a.c = list(b.c)
    for _ in range(12):
        a, b = rng.sample(rs, 2); a.merge(b)
    for a in rs:
        for b in rs: a.merge(b)
    results.add(tuple(a.value() for a in rs))
print("G-counter: 300 increments on 3 replicas, 50 random merge orders, final values:", results)
A, B = ORSet(), ORSet()
A.add("milk", "a1"); B.merge(A); B.remove("milk"); A.add("milk", "a2")   # concurrent re-add and remove
A.merge(B); B.merge(A)
print("OR-set after concurrent remove and re-add of milk:", A.value(), B.value(), "(add wins)")

# 4. Asynchronous replication: a client writes to the leader, then reads from a follower that lags.
lag = [rng.expovariate(1 / 40) for _ in range(10_000)]                     # replication lag, mean 40 ms
for delay in [10, 50, 200]:
    print(f"read {delay} ms after own write from a follower: misses the write {sum(l > delay for l in lag) / len(lag):.1%} of the time")

# N=3 R=1 W=1: R+W <= N, stale reads 66.9%
# N=3 R=1 W=2: R+W <= N, stale reads 33.9%
# N=3 R=2 W=2: R+W > N, stale reads 0.0%
# N=5 R=2 W=2: R+W <= N, stale reads 30.1%
# N=5 R=3 W=3: R+W > N, stale reads 0.0%
# N=5 R=1 W=5: R+W > N, stale reads 0.0%
# h1 linearisable: True
# h2 linearisable: False
# h3 linearisable: False
# G-counter: 300 increments on 3 replicas, 50 random merge orders, final values: {(300, 300, 300)}
# OR-set after concurrent remove and re-add of milk: ['milk'] ['milk'] (add wins)
# read 10 ms after own write from a follower: misses the write 77.5% of the time
# read 50 ms after own write from a follower: misses the write 28.2% of the time
# read 200 ms after own write from a follower: misses the write 0.8% of the time

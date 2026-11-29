from collections import OrderedDict

class Cache:
    """A set-associative cache with LRU replacement. Addresses are in words; a line holds `line` words."""
    def __init__(self, lines, line=4, ways=None):
        self.line, self.ways = line, ways or lines           # ways = lines means fully associative
        self.sets = [OrderedDict() for _ in range(lines // self.ways)]
        self.hits = self.misses = 0
    def access(self, addr):
        tag = addr // self.line
        s = self.sets[tag % len(self.sets)]
        if tag in s:
            s.move_to_end(tag); self.hits += 1
        else:
            self.misses += 1
            if len(s) >= self.ways: s.popitem(last=False)   # evict the least recently used line
            s[tag] = True

# 1. Traversal order: a 16 x 16 row-major matrix, 4 words per line
N = 16
for lines in (8, 15, 16):
    for order in ("row", "column"):
        c = Cache(lines)
        for a in range(N):
            for b in range(N):
                i, j = (a, b) if order == "row" else (b, a)
                c.access(i * N + j)
        print(f"{lines:2d}-line cache, {order:6s} order: {c.misses:3d} misses / {N * N} = {c.misses / N / N:.0%}")

# 2. Conflict misses: two arrays exactly one cache-size apart, direct-mapped vs 2-way
for ways in (1, 2):
    c = Cache(64, line=8, ways=ways)
    for i in range(512):                                     # x[i] at address i, y[i] at address 512 + i
        c.access(i); c.access(512 + i)
    print(f"64 lines, {ways}-way: x[i] + y[i] for 512 words -> {c.misses} misses")

# 3. Matrix multiply C = AB, n = 32, cache of M words, 8-word lines: naive ijk against b x b tiles
n, LINE = 32, 8
def matmul_misses(M, b):
    c = Cache(M // LINE, line=LINE)
    A, B, Cb = 0, n * n, 2 * n * n
    for ii in range(0, n, b):
        for jj in range(0, n, b):
            for kk in range(0, n, b):
                for i in range(ii, ii + b):
                    for j in range(jj, jj + b):
                        for k in range(kk, kk + b):
                            c.access(A + i * n + k); c.access(B + k * n + j); c.access(Cb + i * n + j)
    return c.misses
M = 512
res = {b: matmul_misses(M, b) for b in (1, 2, 4, 8, 16, 32)}
print(f"M = {M} words: " + "  ".join(f"b={b}: {m}" for b, m in res.items()))
print(f"compulsory misses (each line once): {3 * n * n // LINE}")

# 4. Average memory access time: AMAT = hit time + miss rate x miss penalty, level by level
l1, l2, l3, dram = 1, 4, 12, 80        # ns-ish, illustrative
m1, m2, m3 = 0.05, 0.3, 0.4
amat = l1 + m1 * (l2 + m2 * (l3 + m3 * dram))
print(f"AMAT = 1 + 0.05(4 + 0.3(12 + 0.4*80)) = {amat:.2f} ns")

# 5. Coherence: two cores each increment their own counter 1000 times, MESI-style invalidations
def coherence_traffic(same_line):
    state = {0: {}, 1: {}}                     # per core: line -> 'M', 'S' or missing (Invalid)
    msgs = 0
    line_of = lambda core: 0 if same_line else core
    for step in range(2000):
        core = step % 2                          # the cores interleave
        ln = line_of(core)
        if state[core].get(ln) != "M":          # need exclusive ownership to write
            msgs += 1                             # read-for-ownership on the bus
            other = state[1 - core]
            if ln in other: del other[ln]         # the other copy is invalidated
            state[core][ln] = "M"
    return msgs
print(f"counters on the same line: {coherence_traffic(True)} coherence transactions; on separate lines: {coherence_traffic(False)}")

#  8-line cache, row    order:  64 misses / 256 = 25%
#  8-line cache, column order: 256 misses / 256 = 100%
# 15-line cache, row    order:  64 misses / 256 = 25%
# 15-line cache, column order: 256 misses / 256 = 100%
# 16-line cache, row    order:  64 misses / 256 = 25%
# 16-line cache, column order:  64 misses / 256 = 25%
# 64 lines, 1-way: x[i] + y[i] for 512 words -> 1024 misses
# 64 lines, 2-way: x[i] + y[i] for 512 words -> 128 misses
# M = 512 words: b=1: 4352  b=2: 2304  b=4: 1280  b=8: 1152  b=16: 768  b=32: 4352
# compulsory misses (each line once): 384
# AMAT = 1 + 0.05(4 + 0.3(12 + 0.4*80)) = 1.86 ns
# counters on the same line: 2000 coherence transactions; on separate lines: 2

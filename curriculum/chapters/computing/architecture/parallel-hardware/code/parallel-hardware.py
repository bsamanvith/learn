import itertools
import numpy as np

# 1. Litmus tests. Each thread is a list of ("st", var) or ("ld", var, reg); every variable starts at 0, stores write 1.
SB = [[("st", "x"), ("ld", "y", "r1")], [("st", "y"), ("ld", "x", "r2")]]                # store buffering
MP = [[("st", "data"), ("st", "flag")], [("ld", "flag", "r1"), ("ld", "data", "r2")]]    # message passing

def run_sc(test):
    """All interleavings that keep each thread's order (sequential consistency)."""
    seen = set()
    def go(pc, mem, reg):
        if pc == [len(t) for t in test]:
            seen.add((reg["r1"], reg["r2"])); return
        for th in (0, 1):
            if pc[th] < len(test[th]):
                op, m, r = test[th][pc[th]], dict(mem), dict(reg)
                if op[0] == "st": m[op[1]] = 1
                else: r[op[2]] = m.get(op[1], 0)
                go([p + (i == th) for i, p in enumerate(pc)], m, r)
    go([0, 0], {}, {"r1": 0, "r2": 0})
    return seen

def run_tso(test):
    """x86-TSO: stores enter a per-thread FIFO buffer and drain to memory later; loads check their own buffer first."""
    seen = set()
    def go(pc, mem, buf, reg):
        if pc == [len(t) for t in test] and not any(buf):
            seen.add((reg["r1"], reg["r2"])); return
        for th in (0, 1):
            if pc[th] < len(test[th]):
                op, b, r = test[th][pc[th]], [list(x) for x in buf], dict(reg)
                if op[0] == "st": b[th].append(op[1])
                else: r[op[2]] = 1 if op[1] in b[th] else mem.get(op[1], 0)
                go([p + (i == th) for i, p in enumerate(pc)], mem, b, r)
            if buf[th]:                                        # drain the oldest buffered store
                b, m = [list(x) for x in buf], dict(mem)
                m[b[th].pop(0)] = 1
                go(pc, m, b, reg)
    go([0, 0], {}, [[], []], {"r1": 0, "r2": 0})
    return seen

def run_relaxed(test):
    """A simplified weak model: each thread may perform its two independent accesses in either order."""
    return set().union(*(run_sc([list(a), list(b)]) for a in itertools.permutations(test[0]) for b in itertools.permutations(test[1])))

for name, t in (("store buffering", SB), ("message passing", MP)):
    for model, f in (("SC", run_sc), ("TSO", run_tso), ("relaxed", run_relaxed)):
        print(f"{name:16s} {model:8s} allows {sorted(f(t))}")

# 2. An output-stationary systolic array: cell (i, j) adds A[i,k] B[k,j] at step t = i + j + k + 1
def systolic(A, B):
    n = len(A); C = np.zeros((n, n), dtype=int)
    for t in range(1, 3 * n - 1):
        for i in range(n):
            for j in range(n):
                k = t - 1 - i - j
                if 0 <= k < n: C[i, j] += A[i, k] * B[k, j]
    return C, 3 * n - 2
rng = np.random.default_rng(0)
for n in (3, 4, 16):
    A, B = rng.integers(0, 5, (n, n)), rng.integers(0, 5, (n, n))
    C, steps = systolic(A, B)
    print(f"n = {n:2d}: systolic C == A @ B: {bool((C == A @ B).all())}, {steps} steps for {n**3} multiply-adds on {n*n} cells")

# 3. Amdahl's law: speed-up on p cores when a fraction f of the work is serial
for f in (0.01, 0.05, 0.1):
    print(f"serial fraction {f:.2f}: " + "  ".join(f"p={p}: {1 / (f + (1 - f) / p):6.2f}" for p in (8, 64, 1024)) + f"  (limit {1 / f:.0f})")

# 4. SIMD: the same dot product, one element at a time and 8 lanes at a time
x, y = rng.standard_normal(1 << 20).astype(np.float32), rng.standard_normal(1 << 20).astype(np.float32)
lanes = (x.reshape(-1, 8) * y.reshape(-1, 8)).sum(axis=0)       # 8 partial sums, like an AVX register
print(f"dot product: 8-lane result {lanes.sum():.4f}, float64 reference {np.dot(x.astype(np.float64), y.astype(np.float64)):.4f}")

# 5. Warp divergence: 32 threads; a branch whose two sides each cost 10 cycles
for n_taken in (0, 1, 16, 32):
    t = (10 if n_taken else 0) + (10 if n_taken < 32 else 0)
    print(f"{n_taken:2d} of 32 threads take the branch: the warp spends {t} cycles, efficiency {320 / (32 * t):.0%}")

# store buffering  SC       allows [(0, 1), (1, 0), (1, 1)]
# store buffering  TSO      allows [(0, 0), (0, 1), (1, 0), (1, 1)]
# store buffering  relaxed  allows [(0, 0), (0, 1), (1, 0), (1, 1)]
# message passing  SC       allows [(0, 0), (0, 1), (1, 1)]
# message passing  TSO      allows [(0, 0), (0, 1), (1, 1)]
# message passing  relaxed  allows [(0, 0), (0, 1), (1, 0), (1, 1)]
# n =  3: systolic C == A @ B: True, 7 steps for 27 multiply-adds on 9 cells
# n =  4: systolic C == A @ B: True, 10 steps for 64 multiply-adds on 16 cells
# n = 16: systolic C == A @ B: True, 46 steps for 4096 multiply-adds on 256 cells
# serial fraction 0.01: p=8:   7.48  p=64:  39.26  p=1024:  91.18  (limit 100)
# serial fraction 0.05: p=8:   5.93  p=64:  15.42  p=1024:  19.64  (limit 20)
# serial fraction 0.10: p=8:   4.71  p=64:   8.77  p=1024:   9.91  (limit 10)
# dot product: 8-lane result -979.6093, float64 reference -979.6073
#  0 of 32 threads take the branch: the warp spends 10 cycles, efficiency 100%
#  1 of 32 threads take the branch: the warp spends 20 cycles, efficiency 50%
# 16 of 32 threads take the branch: the warp spends 20 cycles, efficiency 50%
# 32 of 32 threads take the branch: the warp spends 10 cycles, efficiency 100%

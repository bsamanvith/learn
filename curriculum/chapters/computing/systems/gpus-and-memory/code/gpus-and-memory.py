import numpy as np
from collections import OrderedDict

# 1. One GPU as numbers (NVIDIA H100 SXM, dense bf16)
PEAK, HBM, CAP = 989e12, 3.35e12, 80e9          # flop/s, bytes/s, bytes
print(f"peak {PEAK/1e12:.0f} TFLOP/s, HBM {HBM/1e12:.2f} TB/s -> {PEAK/HBM:.0f} flops per byte to stay busy")
print(f"reading all {CAP/1e9:.0f} GB of HBM once takes {CAP/HBM*1e3:.1f} ms")

# 2. Two operations on a 8192 x 8192 bf16 matrix (2 bytes per number)
n, b = 8192, 2
t = lambda flops, bytes_: (flops / PEAK, bytes_ / HBM)
for name, flops, bytes_ in [("GELU (elementwise)", 8 * n * n, 2 * b * n * n),
                            ("matmul n x n x n", 2 * n**3, 3 * b * n * n)]:
    tc, tm = t(flops, bytes_)
    print(f"{name:20s} compute {tc*1e6:8.1f} us   memory {tm*1e6:7.1f} us   -> {'memory' if tm > tc else 'compute'}-bound")

# 3. Fusion: a chain of k elementwise ops, each a separate kernel vs one fused kernel
N = 4096 * 4096
for k in [1, 4, 8]:
    unfused, fused = 2 * k * b * N, 2 * b * N
    print(f"{k} elementwise ops: unfused {unfused/HBM*1e6:6.1f} us, fused {fused/HBM*1e6:5.1f} us")

# 4. Tiling, measured: an exact LRU fast memory of M words, count words loaded from slow memory
def misses(order, M):
    cache, miss = OrderedDict(), 0
    for key in order:
        if key in cache: cache.move_to_end(key)
        else:
            miss += 1; cache[key] = 1
            if len(cache) > M: cache.popitem(last=False)
    return miss

def naive(n):
    for i in range(n):
        for j in range(n):
            for k in range(n):
                yield ('A', i, k); yield ('B', k, j); yield ('C', i, j)

def tiled(n, t):
    for i0 in range(0, n, t):
        for j0 in range(0, n, t):
            for k0 in range(0, n, t):
                for i in range(i0, i0 + t):
                    for j in range(j0, j0 + t):
                        for k in range(k0, k0 + t):
                            yield ('A', i, k); yield ('B', k, j); yield ('C', i, j)

def explicit(n, t):          # software-managed fast memory, as GPU shared memory is: load exactly what each tile needs
    words = 0
    for i0 in range(0, n, t):
        for j0 in range(0, n, t):
            words += t * t                      # load the C tile once
            for k0 in range(0, n, t):
                words += 2 * t * t              # load an A tile and a B tile
            words += t * t                      # write the C tile back once
    return words

n, M = 64, 1024
print(f"n = {n}, fast memory M = {M} words, n^3 = {n**3} multiply-adds")
print(f"  naive i-j-k loop, LRU cache: {misses(naive(n), M):6d} words moved")
for tt in [4, 8, 16]:
    print(f"  tiles of {tt:2d}: LRU cache {misses(tiled(n, tt), M):6d}, explicit {explicit(n, tt):6d}  (2n^3/t + 2n^2 = {2*n**3//tt + 2*n*n})")
print(f"  lower bound for any order, n^3/(2*sqrt(2M)) - M = {n**3/(2*np.sqrt(2*M)) - M:.0f}")

# 5. Why tiles must fit: shared memory per SM and the reuse it buys
smem = 228 * 1024
for tt in [32, 64, 128]:
    need = 2 * tt * 64 * b          # an A tile (t x 64) and a B tile (64 x t) in bf16
    print(f"output tile {tt:3d} x {tt:3d}: {need/1024:4.0f} KB of shared memory per k-step, each loaded number used {tt} times")

# peak 989 TFLOP/s, HBM 3.35 TB/s -> 295 flops per byte to stay busy
# reading all 80 GB of HBM once takes 23.9 ms
# GELU (elementwise)   compute      0.5 us   memory    80.1 us   -> memory-bound
# matmul n x n x n     compute   1111.7 us   memory   120.2 us   -> compute-bound
# 1 elementwise ops: unfused   20.0 us, fused  20.0 us
# 4 elementwise ops: unfused   80.1 us, fused  20.0 us
# 8 elementwise ops: unfused  160.3 us, fused  20.0 us
# n = 64, fast memory M = 1024 words, n^3 = 262144 multiply-adds
#   naive i-j-k loop, LRU cache: 270336 words moved
#   tiles of  4: LRU cache  73728, explicit 139264  (2n^3/t + 2n^2 = 139264)
#   tiles of  8: LRU cache  69632, explicit  73728  (2n^3/t + 2n^2 = 73728)
#   tiles of 16: LRU cache  46944, explicit  40960  (2n^3/t + 2n^2 = 40960)
#   lower bound for any order, n^3/(2*sqrt(2M)) - M = 1872
# output tile  32 x  32:    8 KB of shared memory per k-step, each loaded number used 32 times
# output tile  64 x  64:   16 KB of shared memory per k-step, each loaded number used 64 times
# output tile 128 x 128:   32 KB of shared memory per k-step, each loaded number used 128 times

import numpy as np
from collections import OrderedDict

# 1. The CUDA model: a grid of blocks of threads; each thread finds its element from its indices
n, T = 1000, 16
grid = ((n + T - 1) // T, (n + T - 1) // T)
print(f"{n}x{n} matrix, blocks of {T}x{T} threads: grid {grid}, {grid[0]*grid[1]} blocks, "
      f"{grid[0]*grid[1]*T*T} threads, {grid[0]*grid[1]*T*T - n*n} idle (masked off)")
bx, by, tx, ty = 3, 7, 5, 2
print(f"thread ({tx},{ty}) of block ({bx},{by}) handles row {by*T+ty}, column {bx*T+tx}")

# 2. Coalescing: 32 threads of a warp each load one 4-byte float; memory moves 32-byte sectors
def sectors(addresses): return len({a // 32 for a in addresses})
for stride in [1, 2, 8, 32]:
    s = sectors([4 * stride * t for t in range(32)])
    print(f"stride {stride:2d}: {s:2d} sectors, efficiency {128 / (32 * s):.0%}")
n = 4096
print(f"row-major {n}x{n}: warp along a row {sectors([4*t for t in range(32)])} sectors, "
      f"warp down a column {sectors([4*n*t for t in range(32)])} sectors")

# 3. Shared-memory bank conflicts: 32 banks of 4 bytes; same bank, different address = serialised
def conflict(words):
    banks = {}
    for w in words: banks.setdefault(w % 32, set()).add(w)
    return max(len(v) for v in banks.values())
for pad in [0, 1]:
    W = 32 + pad
    print(f"32x{W} tile, warp reads a column: {conflict([r * W + 0 for r in range(32)])}-way conflict, a row: {conflict(list(range(32)))}-way")

# 4. A tiled matmul, written the way a CUDA block computes it, checked against numpy
rng = np.random.default_rng(0)
n, T = 256, 32
A, B = rng.standard_normal((n, n)).astype(np.float32), rng.standard_normal((n, n)).astype(np.float32)
C = np.zeros((n, n), np.float32); loads = 0
for by in range(n // T):
    for bx in range(n // T):                       # one block = one T x T tile of C
        acc = np.zeros((T, T), np.float32)
        for k0 in range(0, n, T):
            As = A[by*T:(by+1)*T, k0:k0+T].copy()  # cooperative load into shared memory
            Bs = B[k0:k0+T, bx*T:(bx+1)*T].copy()
            loads += 2 * T * T
            acc += As @ Bs                          # each thread: a row of As times a column of Bs
        C[by*T:(by+1)*T, bx*T:(bx+1)*T] = acc
print(f"tiled result matches: {np.allclose(C, A @ B, atol=1e-3)}; global loads {loads} = 2n^3/T vs naive 2n^3 = {2*n**3} ({2*n**3 // loads}x fewer)")

# 5. Occupancy on an H100 SM: 2048 threads, 65536 registers, 228 KB shared memory, 32 blocks
def occupancy(threads, regs, smem_kb):
    blocks = min(2048 // threads, 65536 // (regs * threads), int(228 // smem_kb) if smem_kb else 32, 32)
    return blocks, blocks * threads / 2048
for th, rg, sm in [(256, 32, 0), (256, 64, 48), (128, 128, 96), (1024, 32, 0)]:
    b, o = occupancy(th, rg, sm)
    print(f"{th:4d} threads/block, {rg:3d} regs/thread, {sm:2d} KB smem: {b} blocks/SM, occupancy {o:.0%}")

# 6. Block launch order and L2 reuse: 64 blocks run at once and step through k together;
#    count tile loads from HBM with an LRU L2 cache that holds 128 tiles
def hbm_loads(order, nk, wave=64, cap=128):
    l2, miss = OrderedDict(), 0
    for w in range(0, len(order), wave):
        for k in range(nk):
            for (i, j) in order[w:w + wave]:
                for key in [('A', i, k), ('B', k, j)]:
                    if key in l2: l2.move_to_end(key)
                    else:
                        miss += 1; l2[key] = 1
                        if len(l2) > cap: l2.popitem(last=False)
    return miss
nt = 32                                             # a 32 x 32 grid of output tiles, 32 k-tiles each
row_major = [(i, j) for i in range(nt) for j in range(nt)]
G = 8
grouped = [(g + i, j) for g in range(0, nt, G) for j in range(nt) for i in range(G)]
rm, gr = hbm_loads(row_major, nt), hbm_loads(grouped, nt)
print(f"tile loads from HBM: row-major launch {rm}, grouped {G} rows at a time {gr} ({rm/gr:.1f}x fewer); no reuse at all would be {2*nt**3}")

# 1000x1000 matrix, blocks of 16x16 threads: grid (63, 63), 3969 blocks, 1016064 threads, 16064 idle (masked off)
# thread (5,2) of block (3,7) handles row 114, column 53
# stride  1:  4 sectors, efficiency 100%
# stride  2:  8 sectors, efficiency 50%
# stride  8: 32 sectors, efficiency 12%
# stride 32: 32 sectors, efficiency 12%
# row-major 4096x4096: warp along a row 4 sectors, warp down a column 32 sectors
# 32x32 tile, warp reads a column: 32-way conflict, a row: 1-way
# 32x33 tile, warp reads a column: 1-way conflict, a row: 1-way
# tiled result matches: True; global loads 1048576 = 2n^3/T vs naive 2n^3 = 33554432 (32x fewer)
#  256 threads/block,  32 regs/thread,  0 KB smem: 8 blocks/SM, occupancy 100%
#  256 threads/block,  64 regs/thread, 48 KB smem: 4 blocks/SM, occupancy 50%
#  128 threads/block, 128 regs/thread, 96 KB smem: 2 blocks/SM, occupancy 12%
# 1024 threads/block,  32 regs/thread,  0 KB smem: 2 blocks/SM, occupancy 100%
# tile loads from HBM: row-major launch 17408, grouped 8 rows at a time 8192 (2.1x fewer); no reuse at all would be 65536

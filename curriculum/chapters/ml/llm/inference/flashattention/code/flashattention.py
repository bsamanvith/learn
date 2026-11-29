"""FlashAttention: every number in the chapter, recomputed.

We check:
1. HBM traffic of standard attention against tiled attention, and what that means in time on an H100;
2. the online softmax: the (m, l, a) state of a set of keys, merged in any order and grouping, gives
   exact attention (it is a commutative monoid);
3. a tiled forward pass that saves only the log-sum-exp, and a tiled backward pass that recomputes the
   probabilities and uses D_i = dO_i . O_i, both against the direct formulas;
4. FlashDecoding: splitting one query's keys across chunks and merging partial results.
Run: python code/flashattention.py
"""
import numpy as np
rng = np.random.default_rng(0)
PEAK, BW = 989e12, 3.35e12

print("1. memory traffic for one layer (32 heads of 128, 16-bit)")
H, d, by = 32, 128, 2
for N in (2048, 8192, 32768):
    fl = 4 * N * N * d * H                                   # QK^T and PV, forward
    std = H * by * (4 * N * d + 4 * N * N)                   # read Q,K,V write O; write+read S, write+read P
    Br = 128
    tiled = H * by * (2 * N * d + 2 * N * d * (N // Br))     # Q and O once; K,V once per query block
    waves = int(np.ceil((N // Br) / 132))                    # query blocks of one head running together share K,V via L2
    shared = H * by * (2 * N * d + 2 * N * d * waves)
    print(f"  N={N:>5}: score matrix {H*N*N*by/1e9:6.2f} GB; FLOPs {fl/1e12:6.2f} T -> {fl/PEAK*1e3:6.2f} ms; "
          f"standard {std/1e9:6.1f} GB -> {std/BW*1e3:6.2f} ms; tiled, no reuse {tiled/1e9:5.1f} GB -> {tiled/BW*1e3:5.2f} ms; "
          f"tiled, K/V shared in L2 {shared/1e9:5.2f} GB -> {shared/BW*1e3:5.2f} ms")
print(f"  tiled intensity = 4N^2 d / (4 N^2 d / Br) = Br = 128 FLOP/B without L2 reuse; ridge {PEAK/BW:.0f}")

print("2. the online softmax as a monoid")
def state(s, V):
    m = s.max(); w = np.exp(s - m); return (m, w.sum(), w @ V)
def merge(x, y):
    m = max(x[0], y[0]); a, b = np.exp(x[0] - m), np.exp(y[0] - m)
    return (m, a * x[1] + b * y[1], a * x[2] + b * y[2])
n, dv = 1000, 16
s = rng.normal(0, 3, n); V = rng.normal(size=(n, dv))
exact = np.exp(s - s.max()) @ V / np.exp(s - s.max()).sum()
cuts = np.sort(rng.choice(np.arange(1, n), 9, replace=False)); parts = np.split(np.arange(n), cuts)
states = [state(s[p], V[p]) for p in parts]
seq = states[0]
for x in states[1:]: seq = merge(seq, x)
order = rng.permutation(len(states)); pool = [states[i] for i in order]
while len(pool) > 1:                                         # random tree of merges
    i = rng.integers(len(pool) - 1); pool[i:i + 2] = [merge(pool[i], pool[i + 1])]
for name, st in (("left to right", seq), ("random tree, shuffled", pool[0])):
    print(f"  {name}: max error {np.abs(st[2] / st[1] - exact).max():.1e}")
big = np.array([1000.0, 999.0, 0.0])
with np.errstate(over="ignore", invalid="ignore"):
    naive = np.exp(big) / np.exp(big).sum()
print(f"  naive softmax of (1000, 999, 0) in float64: {naive}; with the max subtracted: {np.exp(big-1000)/np.exp(big-1000).sum()}")

print("3. tiled forward and backward against the direct formulas")
N, dh, Br, Bc = 256, 32, 64, 32
Q, K, Vv = (rng.normal(size=(N, dh)) for _ in range(3)); dO = rng.normal(size=(N, dh)); sc = 1 / np.sqrt(dh)
mask = np.tril(np.ones((N, N), bool))
def direct():
    S = Q @ K.T * sc; S[~mask] = -np.inf; P = np.exp(S - S.max(1, keepdims=True)); P /= P.sum(1, keepdims=True)
    O = P @ Vv; dV = P.T @ dO; dP = dO @ Vv.T; dS = P * (dP - (dP * P).sum(1, keepdims=True))
    return O, dS @ K * sc, dS.T @ Q * sc, dV
def tiled():
    O = np.zeros((N, dh)); Lse = np.zeros(N)
    for i in range(0, N, Br):
        m = np.full(Br, -np.inf); l = np.zeros(Br); acc = np.zeros((Br, dh))
        for j in range(0, min(N, i + Br), Bc):                # causal: skip blocks above the diagonal
            S = Q[i:i+Br] @ K[j:j+Bc].T * sc
            S[~mask[i:i+Br, j:j+Bc]] = -np.inf
            mn = np.maximum(m, S.max(1)); P = np.exp(S - mn[:, None]); a = np.exp(m - mn)
            l = a * l + P.sum(1); acc = a[:, None] * acc + P @ Vv[j:j+Bc]; m = mn
        O[i:i+Br] = acc / l[:, None]; Lse[i:i+Br] = m + np.log(l)
    D = (dO * O).sum(1)                                       # D_i = dO_i . O_i
    dQ = np.zeros_like(Q); dK = np.zeros_like(K); dV = np.zeros_like(Vv)
    for j in range(0, N, Bc):
        for i in range(0, N, Br):
            if i + Br <= j: continue
            S = Q[i:i+Br] @ K[j:j+Bc].T * sc; S[~mask[i:i+Br, j:j+Bc]] = -np.inf
            P = np.exp(S - Lse[i:i+Br, None])                 # recomputed, never stored
            dV[j:j+Bc] += P.T @ dO[i:i+Br]
            dP = dO[i:i+Br] @ Vv[j:j+Bc].T; dS = P * (dP - D[i:i+Br, None])
            dQ[i:i+Br] += dS @ K[j:j+Bc] * sc; dK[j:j+Bc] += dS.T @ Q[i:i+Br] * sc
    return O, dQ, dK, dV
for name, a, b in zip(("O", "dQ", "dK", "dV"), direct(), tiled()):
    print(f"  {name}: max |tiled - direct| = {np.abs(a - b).max():.1e}")
print(f"  memory saved: the direct backward stores P ({N}x{N}); the tiled one stores only L ({N} numbers) and O")

print("4. FlashDecoding: one query, keys split into chunks")
t, dh = 65536, 128
q = rng.normal(size=dh); Kd = rng.normal(size=(t, dh)) ; Vd = rng.normal(size=(t, dh))
s = Kd @ q / np.sqrt(dh); ref = np.exp(s - s.max()) @ Vd / np.exp(s - s.max()).sum()
for chunks in (1, 4, 16, 64):
    parts = np.array_split(np.arange(t), chunks); acc = None
    for p in parts:
        st = state(s[p], Vd[p]); acc = st if acc is None else merge(acc, st)
    print(f"  {chunks:>2} chunks: max error {np.abs(acc[2]/acc[1] - ref).max():.1e}")
SMS = 132
for B in (1, 4, 16):
    blocks = B * 8                                          # one thread block per (sequence, KV head) with GQA
    print(f"  batch {B:>2}, 8 KV heads: {blocks} thread blocks for {SMS} SMs ({min(1, blocks/SMS):.0%} busy); "
          f"split into {int(np.ceil(SMS / blocks))} chunks to fill the GPU")

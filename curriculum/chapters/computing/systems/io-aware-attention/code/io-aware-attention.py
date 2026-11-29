import numpy as np
rng = np.random.default_rng(0)
PEAK, BW = 989e12, 3.35e12                               # H100: bf16 flop/s, HBM bytes/s

# 1. HBM traffic and roofline time of one attention head, naive versus fused (bf16, head dim 128, row tiles of 128).
#    Fused, K and V are re-read once per row tile; if they stay in the 50 MB L2 cache, HBM sees them only once.
d, Br = 128, 128
for n in [1024, 4096, 16384, 65536]:
    flops = 4 * n * n * d                                # QK^T and PV
    naive = 2 * (3 * n * d + 4 * n * n + n * d)          # read Q, K, V; write S, read S, write P, read P; write O
    fused = 2 * (n * d + 2 * n * d * (n // Br) + n * d)  # read Q once, K and V once per row tile, write O
    fused_l2 = 2 * 4 * n * d                             # every input read once, output written once
    t = lambda q: max(flops / PEAK, q / BW)
    print(f"n = {n:5d}: compute {flops/PEAK*1e6:7.1f} us; naive {naive/1e6:8.1f} MB, {t(naive)*1e6:7.1f} us; fused {fused/1e6:7.1f} MB, {t(fused)*1e6:7.1f} us; fused with L2 reuse {fused_l2/1e6:5.1f} MB, {t(fused_l2)*1e6:7.1f} us ({t(naive)/t(fused_l2):.1f}x)")

# 2. Any reduction with an associative summary can be streamed and split. Log-sum-exp: summary (m, l)
def summary(z): m = np.max(z); return m, np.sum(np.exp(z - m))
def merge(a, b):
    m = max(a[0], b[0]); return m, a[1] * np.exp(a[0] - m) + b[1] * np.exp(b[0] - m)
z = rng.standard_normal(4096) * 30 + 500                  # large logits: exp(z) overflows in float64
exact = np.max(z) + np.log(np.sum(np.exp(z - np.max(z))))
seq = summary(z[:256])
for k in range(256, 4096, 256): seq = merge(seq, summary(z[k:k + 256]))
blocks = [summary(z[k:k + 256]) for k in range(0, 4096, 256)]
while len(blocks) > 1: blocks = [merge(blocks[i], blocks[i + 1]) for i in range(0, len(blocks), 2)]
lse = lambda s: s[0] + np.log(s[1])
with np.errstate(over="ignore"): naive_lse = np.log(np.sum(np.exp(z)))
print(f"log-sum-exp of 4096 logits near 500: naive {naive_lse}, streamed {lse(seq):.6f}, tree of blocks {lse(blocks[0]):.6f}, exact {exact:.6f}")

# 3. Fused cross-entropy: never materialise the N x V logits. Two streaming passes over vocabulary chunks.
def ce_reference(H, W, y):
    Z = H @ W.T; m = Z.max(1, keepdims=True); P = np.exp(Z - m); P /= P.sum(1, keepdims=True)
    loss = np.mean(np.log(np.sum(np.exp(Z - m), 1)) + m[:, 0] - Z[np.arange(len(y)), y])
    G = P.copy(); G[np.arange(len(y)), y] -= 1; G /= len(y)
    return loss, G @ W, G.T @ H
def ce_chunked(H, W, y, C):
    N, V = len(H), len(W)
    s = [(-np.inf, 0.0)] * N; zy = np.zeros(N)
    for c in range(0, V, C):                              # pass 1: running (max, sum) per row, and the target logit
        Z = H @ W[c:c + C].T
        m = np.maximum([a for a, _ in s], Z.max(1))
        l = np.array([b for _, b in s]) * np.exp(np.array([a for a, _ in s]) - m) + np.exp(Z - m[:, None]).sum(1)
        s = list(zip(m, l))
        hit = (y >= c) & (y < c + C); zy[hit] = Z[hit, y[hit] - c]
    L = np.array([a + np.log(b) for a, b in s])
    loss = np.mean(L - zy)
    dH, dW = np.zeros_like(H), np.zeros_like(W)
    for c in range(0, V, C):                              # pass 2: recompute each chunk's logits, form its gradient, discard it
        G = np.exp(H @ W[c:c + C].T - L[:, None])
        hit = (y >= c) & (y < c + C); G[hit, y[hit] - c] -= 1; G /= N
        dH += G @ W[c:c + C]; dW[c:c + C] = G.T @ H
    return loss, dH, dW
N, V, dd = 64, 1000, 32
H, W, y = rng.standard_normal((N, dd)), rng.standard_normal((V, dd)) * 0.3, rng.integers(0, V, N)
r, f = ce_reference(H, W, y), ce_chunked(H, W, y, 128)
print(f"fused cross-entropy, chunks of 128: loss {f[0]:.6f} vs {r[0]:.6f}; max gradient differences {np.abs(f[1]-r[1]).max():.1e}, {np.abs(f[2]-r[2]).max():.1e}")
Nt, Vv, D = 8192, 128256, 4096
print(f"a batch of {Nt} tokens, vocabulary {Vv}: fp32 logits take {Nt*Vv*4/1e9:.1f} GB; with 8192-wide chunks the live logits take {Nt*8192*4/1e9:.2f} GB")
t_mm, t_logits = 2 * Nt * D * Vv / PEAK, 2 * Nt * Vv * 4 / BW
print(f"  logits matmul {t_mm*1e3:.1f} ms of compute; writing and re-reading the logits {t_logits*1e3:.1f} ms, a fraction 4 x ridge / d = {4*PEAK/BW/D:.2f} of it")

# 4. Recompute or store? Recompute if flops/PEAK < bytes saved/BW (store = write + later read)
for name, f_, q in [("GELU output from its input", 8, 4), ("attention score from q and k (d = 128)", 2 * 128, 4),
                     ("MLP matmul output (d = 4096)", 2 * 4096, 4), ("RMSNorm output from its input", 5, 4)]:
    tr, ts = f_ / PEAK, q / BW
    print(f"  {name:40s} recompute {tr*1e12:5.2f} ps vs store {ts*1e12:5.2f} ps per element -> {'recompute' if tr < ts else 'store'}")

# 5. Fusing an optimiser step: Adam, fp32 states, bytes moved per parameter
unfused = 8 + 8 + 12 + 8 + 12 + 8 + 8 + 16             # mul_, g*(1-b1), add_, mul_, addcmul_, sqrt, add_(eps), addcdiv_
fused = 4 * 4 + 3 * 4                                    # read w, m, v, g; write w, m, v
print(f"Adam step: {unfused} bytes per parameter as 8 separate kernels, {fused} fused ({unfused/fused:.1f}x); for 7B parameters on one H100: {unfused*7e9/BW*1e3:.0f} ms vs {fused*7e9/BW*1e3:.0f} ms")

# n =  1024: compute     0.5 us; naive      9.4 MB,     2.8 us; fused     4.7 MB,     1.4 us; fused with L2 reuse   1.0 MB,     0.5 us (5.2x)
# n =  4096: compute     8.7 us; naive    138.4 MB,    41.3 us; fused    69.2 MB,    20.7 us; fused with L2 reuse   4.2 MB,     8.7 us (4.8x)
# n = 16384: compute   139.0 us; naive   2164.3 MB,   646.0 us; fused  1082.1 MB,   323.0 us; fused with L2 reuse  16.8 MB,   139.0 us (4.6x)
# n = 65536: compute  2223.5 us; naive  34426.8 MB, 10276.7 us; fused 17213.4 MB,  5138.3 us; fused with L2 reuse  67.1 MB,  2223.5 us (4.6x)
# log-sum-exp of 4096 logits near 500: naive 597.7194129850125, streamed 597.719413, tree of blocks 597.719413, exact 597.719413
# fused cross-entropy, chunks of 128: loss 8.630403 vs 8.630403; max gradient differences 2.3e-17, 1.0e-17
# a batch of 8192 tokens, vocabulary 128256: fp32 logits take 4.2 GB; with 8192-wide chunks the live logits take 0.27 GB
#   logits matmul 8.7 ms of compute; writing and re-reading the logits 2.5 ms, a fraction 4 x ridge / d = 0.29 of it
#   GELU output from its input               recompute  0.01 ps vs store  1.19 ps per element -> recompute
#   attention score from q and k (d = 128)   recompute  0.26 ps vs store  1.19 ps per element -> recompute
#   MLP matmul output (d = 4096)             recompute  8.28 ps vs store  1.19 ps per element -> store
#   RMSNorm output from its input            recompute  0.01 ps vs store  1.19 ps per element -> recompute
# Adam step: 80 bytes per parameter as 8 separate kernels, 28 fused (2.9x); for 7B parameters on one H100: 167 ms vs 59 ms

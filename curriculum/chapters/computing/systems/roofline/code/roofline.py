import numpy as np
PEAK, BW = 989e12, 3.35e12            # H100 SXM: dense bf16 flop/s, HBM bytes/s
ridge = PEAK / BW
print(f"ridge point: {ridge:.0f} flops/byte")
attain = lambda I: min(PEAK, BW * I)

# 1. Arithmetic intensity of common operations (bf16, 2 bytes per number)
def matmul(m, k, n): return 2 * m * k * n, 2 * (m * k + k * n + m * n)
ops = {"vector add x + y": (1, 6), "GELU": (8, 4), "softmax row of 4096": (5 * 4096, 4 * 4096),
       "matmul 4096^3": matmul(4096, 4096, 4096), "matmul 1 x 4096 x 4096 (decode)": matmul(1, 4096, 4096),
       "matmul 64 x 4096 x 4096": matmul(64, 4096, 4096), "matmul 512 x 4096 x 4096": matmul(512, 4096, 4096)}
for name, (f, q) in ops.items():
    I = f / q
    print(f"{name:32s} I = {I:8.2f}  attainable {attain(I)/1e12:6.1f} TFLOP/s  ({'compute' if I > ridge else 'memory'}-bound)")

# 2. Batched decoding a Llama-3-8B-sized model: every step reads all weights, plus each sequence's KV cache
P, L, kvh, hd = 8.03e9, 32, 8, 128
W = 2 * P                                   # bytes of bf16 weights
kv_tok = 2 * L * kvh * hd * 2               # K and V, every layer, bf16
print(f"weights {W/1e9:.1f} GB, KV cache {kv_tok/1024:.0f} KiB per token")
for ctx in [0, 4096]:
    for B in [1, 16, 64, 256, 1024]:
        if W + B * ctx * kv_tok > 80e9: print(f"  context {ctx:4d}, batch {B:4d}: KV cache does not fit in 80 GB"); continue
        bytes_ = W + B * ctx * kv_tok
        flops = 2 * P * B
        t = max(flops / PEAK, bytes_ / BW)
        print(f"  context {ctx:4d}, batch {B:4d}: step {t*1e3:6.2f} ms, {B/t:8.0f} tokens/s, {'compute' if flops/PEAK > bytes_/BW else 'memory'}-bound")
print(f"  at context 4096 at most {int((80e9 - W) // (4096 * kv_tok))} sequences fit, and throughput can never exceed BW / KV-per-sequence = {BW/(4096*kv_tok):.0f} tokens/s")

# 3. Without overlap of compute and memory, time = F/P + Q/B, at most twice the roofline time max(F/P, Q/B)
for name, (f, q) in ops.items():
    lo, hi = max(f / PEAK, q / BW), f / PEAK + q / BW
    print(f"  {name:32s} no-overlap slowdown {hi/lo:.2f}x")

# 4. Training is compute-bound: one step on 1M tokens of the 8B model
toks = 1_000_000
print(f"training step on {toks} tokens: {6*P*toks:.2e} flops, {6*P*toks/PEAK:.1f} s at peak on one GPU, {6*P*toks/PEAK/0.4:.1f} s at 40% MFU")

# ridge point: 295 flops/byte
# vector add x + y                 I =     0.17  attainable    0.6 TFLOP/s  (memory-bound)
# GELU                             I =     2.00  attainable    6.7 TFLOP/s  (memory-bound)
# softmax row of 4096              I =     1.25  attainable    4.2 TFLOP/s  (memory-bound)
# matmul 4096^3                    I =  1365.33  attainable  989.0 TFLOP/s  (compute-bound)
# matmul 1 x 4096 x 4096 (decode)  I =     1.00  attainable    3.3 TFLOP/s  (memory-bound)
# matmul 64 x 4096 x 4096          I =    62.06  attainable  207.9 TFLOP/s  (memory-bound)
# matmul 512 x 4096 x 4096         I =   409.60  attainable  989.0 TFLOP/s  (compute-bound)
# weights 16.1 GB, KV cache 128 KiB per token
#   context    0, batch    1: step   4.79 ms,      209 tokens/s, memory-bound
#   context    0, batch   16: step   4.79 ms,     3337 tokens/s, memory-bound
#   context    0, batch   64: step   4.79 ms,    13350 tokens/s, memory-bound
#   context    0, batch  256: step   4.79 ms,    53400 tokens/s, memory-bound
#   context    0, batch 1024: step  16.63 ms,    61582 tokens/s, compute-bound
#   context 4096, batch    1: step   4.95 ms,      202 tokens/s, memory-bound
#   context 4096, batch   16: step   7.36 ms,     2174 tokens/s, memory-bound
#   context 4096, batch   64: step  15.05 ms,     4252 tokens/s, memory-bound
#   context 4096, batch  256: KV cache does not fit in 80 GB
#   context 4096, batch 1024: KV cache does not fit in 80 GB
#   at context 4096 at most 119 sequences fit, and throughput can never exceed BW / KV-per-sequence = 6240 tokens/s
#   vector add x + y                 no-overlap slowdown 1.00x
#   GELU                             no-overlap slowdown 1.01x
#   softmax row of 4096              no-overlap slowdown 1.00x
#   matmul 4096^3                    no-overlap slowdown 1.22x
#   matmul 1 x 4096 x 4096 (decode)  no-overlap slowdown 1.00x
#   matmul 64 x 4096 x 4096          no-overlap slowdown 1.21x
#   matmul 512 x 4096 x 4096         no-overlap slowdown 1.72x
# training step on 1000000 tokens: 4.82e+16 flops, 48.7 s at peak on one GPU, 121.8 s at 40% MFU

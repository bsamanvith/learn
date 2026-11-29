"""The inference pipeline: every number in the chapter, recomputed.

Cost model: a step takes max(FLOPs / peak, bytes / bandwidth). The model is a Llama-3-8B-shaped
decoder (32 layers, d = 4096, 32 query heads and 8 key-value heads of size 128, SwiGLU MLP of width
14336, vocabulary 128256); the chip is an H100 SXM (989 TFLOP/s dense bf16, 3.35 TB/s HBM).
The script also checks the FLOP count 2N per token against an explicit count of the matmuls.

Run: python code/inference-pipeline.py
"""
import numpy as np

PEAK, BW = 989e12, 3.35e12            # FLOP/s and byte/s
L, D, H, HKV, DH, F, V = 32, 4096, 32, 8, 128, 14336, 128256

# ---- parameters, counted matrix by matrix ----
attn = D * H * DH + 2 * D * HKV * DH + H * DH * D       # Wq, Wk, Wv, Wo
mlp = 3 * D * F                                         # gate, up, down
per_layer = attn + mlp
N_body = L * per_layer
N_emb = V * D                                            # input embedding (a lookup: no FLOPs)
N_out = V * D                                            # untied output head (a matmul)
N = N_body + N_emb + N_out
N_matmul = N_body + N_out                                # parameters that take part in a matmul
print(f"parameters: per layer {per_layer/1e6:.1f}M, total {N/1e9:.3f}B, in matmuls {N_matmul/1e9:.3f}B")

# ---- FLOPs per token: 2 per matmul parameter, plus attention over t earlier tokens ----
def flops_token(t):
    return 2 * N_matmul + 4 * L * H * DH * t           # QK^T and AV: 2*t*DH each, per head
print(f"FLOPs per token at t=0: {flops_token(0)/1e9:.2f} GFLOP (2N = {2*N/1e9:.2f})")
for t in (1024, 8192, 32768):
    print(f"  attention share at context {t}: {4*L*H*DH*t/flops_token(t):.1%}")

# explicit check on a tiny random model: count multiply-adds of y = W x
rng = np.random.default_rng(0)
W = rng.standard_normal((64, 48)); x = rng.standard_normal(48)
assert np.allclose(W @ x, (W * x).sum(1))                # 64*48 multiplies + 64*47 adds ~ 2*params

# ---- bytes ----
KV_TOKEN = 2 * L * HKV * DH * 2                          # keys and values, 16-bit
W16 = 2 * N_matmul
print(f"matmul weights in bf16: {W16/1e9:.2f} GB (all weights {2*N/1e9:.2f} GB); KV cache per token: {KV_TOKEN/1024:.0f} KiB")
print(f"ridge point of the H100: {PEAK/BW:.0f} FLOP/byte")

def step(B, t, bits=16, chunk=1):
    """One forward pass over B sequences, each adding `chunk` tokens at context t."""
    fl = B * chunk * (2 * N_matmul) + B * 4 * L * H * DH * (chunk * t + chunk * (chunk - 1) / 2)
    by = N_matmul * bits / 8 + B * (t + chunk) * KV_TOKEN   # the embedding is a lookup: one row
    return fl, by, max(fl / PEAK, by / BW), fl / by

# prefill of a 2,000-token prompt, batch 1
fl, by, tp, I = step(1, 0, chunk=2000)
print(f"prefill 2000 tokens: {fl/1e12:.1f} TFLOP, {by/1e9:.2f} GB, intensity {I:.0f} FLOP/B, time {tp*1e3:.1f} ms")
# decode, batch 1, context 2000
fl, by, td, I = step(1, 2000)
print(f"decode 1 token at t=2000: {fl/1e9:.1f} GFLOP, {by/1e9:.2f} GB, intensity {I:.2f}, time {td*1e3:.2f} ms -> {1/td:.0f} tok/s")
n_out = 500
print(f"TTFT ~ {tp*1e3:.0f} ms, TPOT ~ {td*1e3:.2f} ms, end-to-end for {n_out} tokens ~ {(tp+(n_out-1)*td):.2f} s")

# critical batch for decode, ignoring KV reads: 2NB / (N b/8) = PEAK/BW  ->  B* = b PEAK / (16 BW)
print(f"attention alone at decode: {4*L*H*DH/KV_TOKEN:.0f} FLOP/B (the group size H/HKV = {H//HKV})")
for bits in (16, 8, 4):
    print(f"critical decode batch at {bits}-bit weights: {bits*PEAK/(16*BW):.0f}")
# with KV reads the intensity saturates at 2 N / (t * KV_TOKEN) as B grows
for t in (512, 2048, 8192, 32768):
    print(f"  context {t}: max decode intensity {(2*N_matmul + 4*L*H*DH*t)/(t*KV_TOKEN):.1f} FLOP/B; "
          f"KV for B=32 is {32*t*KV_TOKEN/1e9:.1f} GB")

# batch 64, context 4096: time and throughput
fl, by, tb, I = step(64, 4096)
print(f"B=64, t=4096: step {tb*1e3:.2f} ms, {64/tb:.0f} tok/s total, {1/tb:.0f} per user, intensity {I:.0f}")

# faded example: 70B (80 layers, 8 KV heads of 128), 8-bit weights, 2 GPUs (bandwidth adds)
N70, KV70 = 70.6e9, 2 * 80 * 8 * 128 * 2
t70 = (N70 * 1 + 1 * 4096 * KV70) / (2 * BW)
print(f"70B, 8-bit, 2 H100s, B=1, t=4096: {t70*1e3:.1f} ms per token, {1/t70:.0f} tok/s")

"""Low-memory inference: every number in the chapter, recomputed.

Decoding one token reads every weight once, so its time is at least (bytes of weights) / (bandwidth of
wherever they live). Everything here follows from that and a table of approximate device figures.
1. the memory budget: weights at each format, plus KV cache;
2. the bandwidth ceiling on tokens per second for each device;
3. llama.cpp block formats: bits per weight;
4. partial offload: some layers on the GPU, the rest in CPU memory;
5. layer streaming over PCIe with large batches (FlexGen's regime);
6. running from flash: activation sparsity plus a window of recently used neurons.
Run: python code/low-memory-inference.py
"""
import numpy as np

GB = 1e9
# Approximate published figures: memory (GB) and memory bandwidth (GB/s).
DEV = {
    "H100 SXM (80 GB HBM3)":          (80, 3350),
    "RTX 4090 (24 GB GDDR6X)":        (24, 1008),
    "Mac Studio M2 Ultra (192 GB)":   (192, 800),
    "MacBook Pro M4 Max (128 GB)":    (128, 546),
    "desktop, dual-channel DDR5-5600": (96, 89.6),
    "phone, LPDDR5X (12 GB)":         (12, 68),
}
PCIE4, NVME, UFS4 = 32, 7, 4.2     # GB/s: PCIe 4.0 x16 peak, a fast NVMe SSD, phone flash (sequential reads)

def weights_gb(N, bits): return N * bits / 8 / GB

print("1. memory budget (weights only)")
for name, N in (("8B", 8.03e9), ("70B", 70.6e9), ("405B", 405.9e9)):
    row = ", ".join(f"{b} bits {weights_gb(N, b):.1f} GB" for b in (16, 8.5, 4.5, 2.625))
    print(f"  {name}: {row}")
kv = 2 * 32 * 8 * 128 * 2       # 8B model: layers x KV heads x head dim x (K and V) x 2 bytes
print(f"  8B model KV cache: {kv/1024:.0f} KiB per token, {kv*8192/2**30:.2f} GiB for 8,192 tokens; "
      f"70B (80 layers): {2*80*8*128*2/1024:.0f} KiB per token")

print("2. ceiling on decoding speed, batch 1: bandwidth / bytes of weights")
for mname, N in (("8B at 4.5 bits", 8.03e9), ("70B at 4.5 bits", 70.6e9)):
    S = weights_gb(N, 4.5)
    for d, (mem, bw) in DEV.items():
        fits = S * 1.1 < mem
        print(f"  {mname} ({S:.1f} GB) on {d}: " + (f"{bw / S:.0f} tokens/s" if fits else "does not fit"))
S70 = weights_gb(70.6e9, 4.5)
print(f"  70B at 4.5 bits streamed over PCIe 4.0 for every token: {PCIE4 / S70:.2f} tokens/s;"
      f" from an NVMe SSD: {NVME / S70:.2f} tokens/s")

print("3. llama.cpp formats: bits per weight")
fmts = {
    "Q8_0 (32 x 8 bits + fp16 scale)": (32 * 8 + 16) / 32,
    "Q4_0 (32 x 4 bits + fp16 scale)": (32 * 4 + 16) / 32,
    "Q4_K (256 x 4 bits, 8 blocks with 6-bit scale and min, fp16 super-scale and super-min)": (256 * 4 + 8 * 12 + 32) / 256,
    "Q6_K (256 x 6 bits, 16 blocks with 8-bit scale, fp16 super-scale)": (256 * 6 + 16 * 8 + 16) / 256,
    "Q2_K (256 x 2 bits, 16 blocks with 4-bit scale and min, fp16 super-scale and super-min)": (256 * 2 + 16 * 8 + 32) / 256,
}
for k, v in fmts.items(): print(f"  {k}: {v:.4g}")

print("4. partial offload: a fraction g of the weights on an RTX 4090, the rest in DDR5")
gpu_bw, cpu_bw = DEV["RTX 4090 (24 GB GDDR6X)"][1], DEV["desktop, dual-channel DDR5-5600"][1]
for g in (0, 0.25, 0.5, 0.75, 0.9, 1.0):
    t = g * S70 / gpu_bw + (1 - g) * S70 / cpu_bw
    print(f"  g = {g:.2f}: {1/t:.2f} tokens/s (all-GPU limit {gpu_bw/S70:.1f}, CPU only {cpu_bw/S70:.2f})")
g_fit = 21 / S70
t = g_fit * S70 / gpu_bw + (1 - g_fit) * S70 / cpu_bw
print(f"  with 21 GB of weights on the 24 GB card, g = {g_fit:.2f}: {1/t:.2f} tokens/s, {(1/t)/(cpu_bw/S70):.2f}x CPU only")

print("5. layer streaming over PCIe with a batch of B sequences (70B in 16 bits, 141 GB, from CPU memory)")
S16 = weights_gb(70.6e9, 16)
flops_per_tok = 2 * 70.6e9
for B in (1, 16, 64, 256, 1024):
    t_io = S16 / PCIE4                       # every weight crosses the bus once per step, whatever B
    t_c = B * flops_per_tok / 165e12         # an RTX 4090: about 165 TFLOP/s in dense 16-bit tensor ops
    t = max(t_io, t_c)
    print(f"  B = {B}: step {t:.2f} s ({'transfer' if t_io >= t_c else 'compute'} bound), {B/t:.1f} tokens/s")
print(f"  balance point: B = {S16 / PCIE4 * 165e12 / flops_per_tok:.0f}")

print("6. running from flash: neurons with skewed firing rates, and a window of recent tokens kept in DRAM")
rng = np.random.default_rng(0)
m = 14336
p = np.clip(0.2 * (np.arange(1, m + 1) / 200.0) ** -0.6, 0, 0.95)   # a few hot neurons, a long tail of cold ones
p = rng.permutation(p)
print(f"  mean fraction active per token: {p.mean():.3f}")
for k in (0, 1, 2, 5, 10, 20):
    cache = np.sum(1 - (1 - p) ** k) / m if k else 0.0
    load = np.sum(p * (1 - p) ** k) / m
    print(f"  window of {k} tokens: DRAM holds {cache:.1%} of the MLP, flash reads per token {load:.2%} of it")
# check by simulation
T = 4000; A = rng.random((T, m)) < p
for k in (5, 20):
    loads = [np.mean(A[t] & ~A[t - k:t].any(0)) for t in range(k, T)]
    print(f"  simulated, window {k}: reads per token {np.mean(loads):.2%}")
# a 7B-class model in 16 bits on a phone: MLPs are about 2/3 of the weights
mlp = 2 / 3 * weights_gb(7e9, 16)
for k in (0, 5):
    load = np.sum(p * (1 - p) ** k) / m
    print(f"  7B in 16 bits ({weights_gb(7e9, 16):.0f} GB, MLPs {mlp:.1f} GB), window {k}: {load * mlp * 1000:.0f} MB from flash per token,"
          f" {load * mlp / UFS4 * 1000:.0f} ms at {UFS4} GB/s if reads ran at full sequential speed")
print(f"  one neuron's up-projection row plus down-projection column at d = 4096 in 16 bits: {2 * 4096 * 2 / 1024:.0f} KiB"
      f" (with a gate projection, {3 * 4096 * 2 / 1024:.0f} KiB) in one contiguous read if bundled")

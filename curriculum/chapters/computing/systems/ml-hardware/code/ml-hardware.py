import numpy as np

# 1. Accelerator generations: dense bf16/fp16 tensor flop/s, HBM bandwidth, HBM capacity
chips = [("V100 (2017)", 125e12, 0.90e12, 32), ("A100 (2020)", 312e12, 2.04e12, 80),
         ("H100 (2022)", 989e12, 3.35e12, 80), ("B200 (2024)", 2250e12, 8.0e12, 180),
         ("TPU v4 (2021)", 275e12, 1.2e12, 32), ("TPU v5p (2023)", 459e12, 2.765e12, 95)]
for name, f, bw, cap in chips:
    print(f"{name:15s} {f/1e12:6.0f} TFLOP/s {bw/1e12:5.2f} TB/s {cap:4d} GB   ridge {f/bw:4.0f} flops/byte")
v, b = chips[0], chips[3]
print(f"V100 -> B200: flops x{b[1]/v[1]:.0f}, bandwidth x{b[2]/v[2]:.1f}, capacity x{b[3]/v[3]:.1f}")

# 2. Interconnects: time to ring-all-reduce 16 GB of bf16 gradients (an 8B model) across 8 GPUs
N, p = 16e9, 8
for name, bw in [("NVLink 3 (A100), 300 GB/s each way", 300e9), ("NVLink 4 (H100), 450 GB/s each way", 450e9),
                 ("PCIe 5 x16, 64 GB/s each way", 64e9), ("InfiniBand NDR, 50 GB/s", 50e9)]:
    print(f"{name:38s} all-reduce {2*(p-1)/p*N/bw*1e3:6.0f} ms")

# 3. A systolic array (as in a TPU): n x n multiply-accumulate cells, A flows right, B flows down
def systolic(A, B):
    n = A.shape[0]
    C = np.zeros((n, n)); a_reg = np.zeros((n, n)); b_reg = np.zeros((n, n)); steps = 0
    for t in range(3 * n - 2):
        a_reg = np.roll(a_reg, 1, axis=1); b_reg = np.roll(b_reg, 1, axis=0)
        for i in range(n):                     # row i of A enters at the left, delayed by i steps
            k = t - i; a_reg[i, 0] = A[i, k] if 0 <= k < n else 0
        for j in range(n):                     # column j of B enters at the top, delayed by j steps
            k = t - j; b_reg[0, j] = B[k, j] if 0 <= k < n else 0
        C += a_reg * b_reg                      # every cell multiplies what passes through it
        steps += 1
    return C, steps
rng = np.random.default_rng(0)
for n in [4, 16]:
    A, B = rng.standard_normal((n, n)), rng.standard_normal((n, n))
    C, steps = systolic(A, B)
    print(f"systolic {n}x{n}: correct {np.allclose(C, A @ B)}, {steps} steps = 3n - 2, "
          f"{n**3} MACs on {n*n} cells: utilisation {n**3/(n*n*steps):.0%}")

# 4. Compute economics: training flops ~ 6 x parameters x tokens
def train(name, N, D, gpus, peak, mfu=0.4, usd_per_gpu_hour=2.0):
    F = 6 * N * D; secs = F / (gpus * peak * mfu)
    print(f"{name}: {F:.1e} flops, {secs/86400:5.1f} days on {gpus} GPUs at {mfu:.0%} MFU, "
          f"{gpus*secs/3600:.2e} GPU-hours, USD {gpus*secs/3600*usd_per_gpu_hour/1e6:.1f}M at USD {usd_per_gpu_hour} per GPU-hour")
train("GPT-3 175B, 300B tokens (A100)", 175e9, 300e9, 1024, 312e12)
train("Llama 3 405B, 15.6T tokens (H100)", 405e9, 15.6e12, 16384, 989e12)

# V100 (2017)        125 TFLOP/s  0.90 TB/s   32 GB   ridge  139 flops/byte
# A100 (2020)        312 TFLOP/s  2.04 TB/s   80 GB   ridge  153 flops/byte
# H100 (2022)        989 TFLOP/s  3.35 TB/s   80 GB   ridge  295 flops/byte
# B200 (2024)       2250 TFLOP/s  8.00 TB/s  180 GB   ridge  281 flops/byte
# TPU v4 (2021)      275 TFLOP/s  1.20 TB/s   32 GB   ridge  229 flops/byte
# TPU v5p (2023)     459 TFLOP/s  2.77 TB/s   95 GB   ridge  166 flops/byte
# V100 -> B200: flops x18, bandwidth x8.9, capacity x5.6
# NVLink 3 (A100), 300 GB/s each way     all-reduce     93 ms
# NVLink 4 (H100), 450 GB/s each way     all-reduce     62 ms
# PCIe 5 x16, 64 GB/s each way           all-reduce    438 ms
# InfiniBand NDR, 50 GB/s                all-reduce    560 ms
# systolic 4x4: correct True, 10 steps = 3n - 2, 64 MACs on 16 cells: utilisation 40%
# systolic 16x16: correct True, 46 steps = 3n - 2, 4096 MACs on 256 cells: utilisation 35%
# GPT-3 175B, 300B tokens (A100): 3.2e+23 flops,  28.5 days on 1024 GPUs at 40% MFU, 7.01e+05 GPU-hours, USD 1.4M at USD 2.0 per GPU-hour
# Llama 3 405B, 15.6T tokens (H100): 3.8e+25 flops,  67.7 days on 16384 GPUs at 40% MFU, 2.66e+07 GPU-hours, USD 53.2M at USD 2.0 per GPU-hour

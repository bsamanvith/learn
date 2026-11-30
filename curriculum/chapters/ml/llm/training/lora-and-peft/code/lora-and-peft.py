"""LoRA and parameter-efficient fine-tuning: every number in the chapter, recomputed.

1. Eckart-Young: how much of a full fine-tuning update a rank-r update can capture.
2. LoRA against full fine-tuning on a linear task: what each learns, and how much each forgets.
3. Memory accounting for full fine-tuning, LoRA and QLoRA.
Run: python code/lora-and-peft.py
"""
import numpy as np

rng = np.random.default_rng(0)

def orth(n, k):
    q, _ = np.linalg.qr(rng.normal(size=(n, k))); return q

print("1. Eckart-Young: energy of the best rank-r approximation")
d = 256
for p in (0.5, 1.0, 2.0):
    s = np.arange(1, d + 1) ** -p
    e = np.cumsum(s ** 2) / np.sum(s ** 2)
    print(f"  singular values ~ i^-{p}: rank 4 keeps {e[3]:.1%}, rank 16 {e[15]:.1%}, rank 64 {e[63]:.1%} of the squared Frobenius norm")
s = np.arange(1, 65) ** -1.0
D = orth(64, 64) @ np.diag(s) @ orth(64, 64).T
U, sv, Vt = np.linalg.svd(D); r = 8
Dr = U[:, :r] @ np.diag(sv[:r]) @ Vt[:r]
print(f"  check: ||D - D_8||_F^2 = {np.sum((D - Dr) ** 2):.5f} = sum of the remaining sigma^2 = {np.sum(sv[r:] ** 2):.5f}")

print("2. LoRA against full fine-tuning (linear model, d = 64, Adam, 3,000 steps)")
d = 64
W0 = rng.normal(size=(d, d)) / np.sqrt(d)
Q = orth(d, d)
s = 2.0 * np.arange(1, d + 1) ** -0.7                 # spectrum of the target update
Delta = Q @ np.diag(s) @ orth(d, d).T
scales_new = np.r_[np.ones(32), 0.1 * np.ones(32)]    # new-task inputs live mostly in 32 directions
def batch(B, scales): return rng.normal(size=(B, d)) * scales
def adam(params, grads, state, lr, t, b1=0.9, b2=0.999, eps=1e-8):
    for k in params:
        m, v = state.setdefault(k, [np.zeros_like(params[k]), np.zeros_like(params[k])])
        m[:] = b1 * m + (1 - b1) * grads[k]; v[:] = b2 * v + (1 - b2) * grads[k] ** 2
        params[k] -= lr * (m / (1 - b1 ** t)) / (np.sqrt(v / (1 - b2 ** t)) + eps)
def run(rank, lr, steps=3000, scale="r", alpha=16):
    st = {}
    if rank is None: P = {"D": np.zeros((d, d))}
    else: P = {"A": rng.normal(size=(rank, d)) / np.sqrt(d), "B": np.zeros((d, rank))}
    c = 1.0 if rank is None else (alpha / rank if scale == "r" else alpha / np.sqrt(rank))
    for t in range(1, steps + 1):
        X = batch(64, scales_new); Y = X @ (W0 + Delta).T
        dW = P["D"] if rank is None else c * P["B"] @ P["A"]
        E = X @ (W0 + dW).T - Y; G = E.T @ X / len(X)          # gradient wrt the full update
        if rank is None: adam(P, {"D": G}, st, lr, t)
        else: adam(P, {"B": c * G @ P["A"].T, "A": c * P["B"].T @ G}, st, lr, t)
    dW = P["D"] if rank is None else c * P["B"] @ P["A"]
    Xn = batch(4000, scales_new); new_loss = np.mean(np.sum((Xn @ (dW - Delta).T) ** 2, 1))
    Xo = batch(4000, np.ones(d)); change_old = np.mean(np.sum((Xo @ dW.T) ** 2, 1)) / np.mean(np.sum((Xo @ W0.T) ** 2, 1))
    return new_loss, change_old, dW
base_new = np.mean(np.sum((batch(4000, scales_new) @ Delta.T) ** 2, 1))
print(f"  new-task loss before fine-tuning: {base_new:.3f}")
svS = np.linalg.svd(Delta * scales_new, compute_uv=False)   # Delta S^(1/2), S = input covariance
for r in (1, 4, 16):
    print(f"  best possible rank-{r} update on the new task (Eckart-Young on Delta S^1/2): loss {np.sum(svS[r:] ** 2):.3f}")
for rank, lr in ((None, 3e-3), (64, 3e-3), (16, 3e-3), (4, 3e-3), (1, 3e-3)):
    best = min((run(rank, l) for l in (lr / 3, lr, 3 * lr)), key=lambda z: z[0])
    name = "full" if rank is None else f"LoRA r = {rank:2d}"
    sv = np.linalg.svd(best[2], compute_uv=False)
    eff = int(np.sum(sv > 0.01 * sv[0]))
    print(f"  {name:12s}: new-task loss {best[0]:.3f}; change on the old input distribution {best[1]:.3f} (relative); update rank (sv > 1% of top) {eff}")

print("3. memory for fine-tuning (weights + gradients + optimiser state, excluding activations)")
def gb(x): return x / 2 ** 30
for name, N, layers, dmodel, dff, nkv in (("8B", 8.0e9, 32, 4096, 14336, 1024), ("65B", 65.2e9, 80, 8192, 22016, 8192)):
    full = 16 * N    # bf16 weights and grads (2+2), fp32 master weights, m, v (4+4+4)
    # LoRA r = 16 on all attention and MLP projections
    per_layer = 16 * ((dmodel + dmodel) + (dmodel + nkv) * 2 + (dmodel + dmodel) + 3 * (dmodel + dff))
    lora_params = layers * per_layer
    lora = 2 * N + 16 * lora_params
    qbits = 4 + 8 / 64 + 32 / (64 * 256)   # NF4 + double-quantised block scales
    qlora = N * qbits / 8 + 16 * lora_params
    print(f"  {name}: full fine-tuning {gb(full):6.0f} GiB; LoRA r = 16 ({lora_params / 1e6:.0f}M trainable) {gb(lora):5.1f} GiB; QLoRA {gb(qlora):5.1f} GiB ({qbits:.3f} bits per base weight)")
print(f"  block scales: one fp32 per 64 weights = {32 / 64:.3f} bits/weight; double-quantised (8-bit scales, fp32 per 256 scales) = {8 / 64 + 32 / (64 * 256):.3f}")

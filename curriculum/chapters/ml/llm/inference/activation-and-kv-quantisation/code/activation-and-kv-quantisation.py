"""Quantising activations and the KV cache: every number in the chapter, recomputed.

A synthetic layer Y = X W (tokens in rows, as in the papers) whose input X has a few outlier
features: hidden dimensions that are 30-60x larger than the rest in almost every token.
1. why per-tensor and per-token INT8 activations fail, and why per-channel scales don't fit a matmul;
2. LLM.int8(): outlier columns in 16-bit, the rest in INT8;
3. SmoothQuant: migrate scale from activations to weights, W8A8, as a function of alpha;
4. W4A4: per-token / per-channel INT4 with and without a random Hadamard rotation;
5. the KV cache: keys have outlier channels, values don't; KIVI-style 2-bit quantisation and memory.
Run: python code/activation-and-kv-quantisation.py
"""
import numpy as np
rng = np.random.default_rng(0)
n, d, m = 2048, 1024, 1024
X = rng.normal(0, 1, (n, d))
out = rng.choice(d, 6, replace=False)
X[:, out] = rng.normal(0, 1, (n, 6)) * 4 + np.sign(rng.normal(0, 1, 6)) * rng.uniform(30, 60, 6)   # large, mostly one sign
W = rng.normal(0, 1 / np.sqrt(d), (d, m))
Y = X @ W
rel = lambda Yq: float(np.sum((Y - Yq) ** 2) / np.sum(Y ** 2))

def q(x, bits, axis=None):
    """Symmetric absmax quantisation; axis=None per tensor, else one scale per slice along `axis` (kept dims)."""
    qm = 2 ** (bits - 1) - 1
    s = (np.abs(x).max() if axis is None else np.abs(x).max(axis=axis, keepdims=True)) / qm
    return np.clip(np.round(x / s), -qm, qm) * s

print("1. outlier features")
rms = np.sqrt(np.mean(X ** 2, 0))
print(f"  {len(out)} of {d} channels ({len(out)/d:.1%}); their rms is {rms[out].mean()/np.median(rms):.0f}x the median channel's; "
      f"they hold {np.sum(X[:, out]**2)/np.sum(X**2):.0%} of the activation energy")
Wq8 = q(W, 8, axis=0)                                  # per output channel (column of W)
for name, Xq in (("per tensor", q(X, 8)), ("per token", q(X, 8, axis=1))):
    nonout = np.setdiff1d(np.arange(d), out)
    print(f"  INT8 activations {name:>10}: relative error of the ordinary channels {np.sum((X-Xq)[:, nonout]**2)/np.sum(X[:, nonout]**2):.3f}, "
          f"W8A8 output error {rel(Xq @ Wq8):.4f}")
print(f"  W8 alone (16-bit activations): output error {rel(X @ Wq8):.5f}")

print("2. LLM.int8(): decompose by a magnitude threshold of 6")
cols = np.where(np.abs(X).max(0) > 6)[0]
rest = np.setdiff1d(np.arange(d), cols)
Yd = X[:, cols] @ W[cols] + q(X[:, rest], 8, axis=1) @ q(W[rest], 8, axis=0)
print(f"  {len(cols)} columns in 16-bit; output error {rel(Yd):.5f}")

print("3. SmoothQuant, W8A8 per-token activations, per-channel weights")
ax, aw = np.abs(X).max(0), np.abs(W).max(1)
print(f"  no smoothing: output error {rel(q(X, 8, axis=1) @ q(W, 8, axis=0)):.5f}")
for a in (0.0, 0.25, 0.5, 0.75, 1.0):
    s = ax ** a / aw ** (1 - a)
    print(f"  alpha {a:.2f}: output error {rel(q(X / s, 8, axis=1) @ q(W * s[:, None], 8, axis=0)):.5f}")

print("4. W4A4: INT4 per-token activations, per-channel weights")
def hadamard(k):
    Hm = np.array([[1.0]])
    while Hm.shape[0] < k: Hm = np.block([[Hm, Hm], [Hm, -Hm]])
    return Hm / np.sqrt(k)
R = hadamard(d) * rng.choice([-1, 1], d)
Xr, Wr = X @ R, R.T @ W                               # X W = (X R)(R^T W)
print(f"  activation max/rms per token, median over tokens: {np.median(np.abs(X).max(1)/np.sqrt(np.mean(X**2,1))):.1f} before, "
      f"{np.median(np.abs(Xr).max(1)/np.sqrt(np.mean(Xr**2,1))):.1f} after rotation")
s = ax ** 0.5 / aw ** 0.5
print(f"  W4A4 output error: plain {rel(q(X, 4, axis=1) @ q(W, 4, axis=0)):.4f}, "
      f"SmoothQuant {rel(q(X / s, 4, axis=1) @ q(W * s[:, None], 4, axis=0)):.4f}, "
      f"rotated {rel(q(Xr, 4, axis=1) @ q(Wr, 4, axis=0)):.4f}")
print(f"  W8A8 output error, rotated: {rel(q(Xr, 8, axis=1) @ q(Wr, 8, axis=0)):.5f}")

print("5. the KV cache (one head, 128 dims, 1024 tokens)")
T, dh = 1024, 128
K = rng.normal(0, 1, (T, dh)); Kch = rng.choice(dh, 4, replace=False)
K[:, Kch] = K[:, Kch] * 3 + rng.uniform(8, 15, 4)       # a few key channels are large in every token
V = rng.normal(0, 1, (T, dh))
qv = 0.6 * K[rng.choice(T, 16, replace=False)] + rng.normal(0, 1, (16, dh))   # 16 queries, each attending mostly to a few keys
def attn(Kx, Vx):
    s = qv @ Kx.T / np.sqrt(dh); p = np.exp(s - s.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
    return p @ Vx
O = attn(K, V)
relo = lambda Oq: float(np.sum((O - Oq) ** 2) / np.sum(O ** 2))
def q_asym(x, bits, axis, group=None):
    """Asymmetric (min/max) quantisation with groups along `axis` of the given size."""
    x2 = np.moveaxis(x, axis, 0); sh = x2.shape; g = group or sh[0]
    xg = x2.reshape(sh[0] // g, g, -1)
    lo, hi = xg.min(1, keepdims=True), xg.max(1, keepdims=True); s = (hi - lo) / (2 ** bits - 1)
    return np.moveaxis((np.round((xg - lo) / s) * s + lo).reshape(sh), 0, axis)
for bits in (4, 2):
    k_tok = q_asym(K, bits, axis=1, group=32)        # one scale per token per 32 channels
    k_ch = q_asym(K, bits, axis=0, group=32)          # one scale per channel per 32 tokens
    v_tok = q_asym(V, bits, axis=1, group=32)        # one scale per token per 32 channels
    print(f"  {bits}-bit: keys per token -> attention output error {relo(attn(k_tok, V)):.4f}; keys per channel {relo(attn(k_ch, V)):.4f}; "
          f"values per token {relo(attn(K, v_tok)):.4f}; KIVI (keys per channel, values per token) {relo(attn(k_ch, v_tok)):.4f}")
kappa = 131072                                         # bytes per token for the 8B model at 16-bit
free = 58.9e9
for name, bits in (("16-bit", 16), ("INT8 + scales", 8 + 32 / 128), ("INT4, group 32", 4 + 32 / 32), ("INT2, group 32", 2 + 32 / 32)):
    kb = kappa * bits / 16
    print(f"  {name:>15}: {bits:.2f} bits per value, {kb/1024:.1f} KiB per token, {free/kb:,.0f} tokens in 58.9 GB")

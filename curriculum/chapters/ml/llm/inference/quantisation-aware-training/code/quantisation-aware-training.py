"""Quantisation-aware training: every number in the chapter, recomputed.

1. a small MLP trained in full precision, then quantised after training (PTQ, round to nearest)
   or fine-tuned through fake quantisation with the straight-through estimator (QAT), at 4, 3, 2 bits and ternary;
2. LSQ: gradient descent on the step size alone finds the MSE-optimal clip of number-formats;
3. FP8 GEMMs: the error of accumulating long dot products in limited precision, and of promoting
   partial sums to FP32 every 128 terms (DeepSeek-V3's fix);
4. BitNet b1.58's absmean ternary quantiser: sparsity, error, and bits.
Run: python code/quantisation-aware-training.py
"""
import numpy as np
rng = np.random.default_rng(0)

# ---------- 1. PTQ against QAT on a teacher-student regression ----------
d, h, n = 16, 64, 4096
T1, T2 = rng.normal(0, 1, (d, 32)) / 4, rng.normal(0, 1, (32, 1)) / np.sqrt(32)
Xtr, Xte = rng.normal(0, 1, (n, d)), rng.normal(0, 1, (n, d))
teacher = lambda X: np.tanh(X @ T1) @ T2
Ytr, Yte = teacher(Xtr), teacher(Xte)

def quant(W, bits):
    """Per-output-column absmax for b >= 3 bits; 'ternary' uses BitNet's absmean rule."""
    if bits == "ternary":
        g = np.abs(W).mean(0, keepdims=True) + 1e-8
        return np.clip(np.round(W / g), -1, 1) * g
    qm = 2 ** (bits - 1) - 1
    s = np.abs(W).max(0, keepdims=True) / qm
    return np.clip(np.round(W / s), -qm, qm) * s

def forward(P, X, bits=None):
    W1, W2 = (P[0], P[1]) if bits is None else (quant(P[0], bits), quant(P[1], bits))
    H = np.tanh(X @ W1); return H, H @ W2

def train(P, steps, lr, bits=None, seed=1):
    r = np.random.default_rng(seed); P = [p.copy() for p in P]; m = [np.zeros_like(p) for p in P]; v = [np.zeros_like(p) for p in P]
    for t in range(1, steps + 1):
        idx = r.integers(0, n, 256); X, Y = Xtr[idx], Ytr[idx]
        W1q, W2q = (P[0], P[1]) if bits is None else (quant(P[0], bits), quant(P[1], bits))
        H = np.tanh(X @ W1q); E = H @ W2q - Y
        g2 = H.T @ E / len(X); gH = E @ W2q.T * (1 - H ** 2); g1 = X.T @ gH / len(X)
        # straight-through estimator: the gradient with respect to the quantised weight is used for the latent weight
        for i, g in enumerate((g1, g2)):
            m[i] = 0.9 * m[i] + 0.1 * g; v[i] = 0.999 * v[i] + 0.001 * g * g
            P[i] -= lr * (m[i] / (1 - 0.9 ** t)) / (np.sqrt(v[i] / (1 - 0.999 ** t)) + 1e-8)
    return P
mse = lambda P, bits=None: float(np.mean((forward(P, Xte, bits)[1] - Yte) ** 2) / np.mean(Yte ** 2))
P0 = [rng.normal(0, 1 / np.sqrt(d), (d, h)), rng.normal(0, 1 / np.sqrt(h), (h, 1))]
Pf = train(P0, 6000, 3e-3)
print("1. teacher-student MLP (16-64-1), relative test error")
print(f"  full precision: {mse(Pf):.4f}")
for bits in (4, 3, 2, "ternary"):
    Pq = train(Pf, 2000, 1e-3, bits=bits)
    print(f"  {str(bits):>7}: PTQ (round to nearest) {mse(Pf, bits):.4f}, QAT fine-tune (2,000 steps, STE) {mse(Pq, bits):.4f}")

# ---------- 2. LSQ on Gaussian weights ----------
print("2. LSQ: learn the step size s for 4-bit weights by gradient descent on the MSE")
w = rng.normal(0, 1, 200_000); qn, qp = -7, 7
s = np.abs(w).max() / 7                                # start from absmax
for it in range(400):
    v = w / s; r = np.clip(np.round(v), qn, qp)
    # dQ/ds = round(v) - v inside the range, and qn or qp outside (Esser et al.)
    dq = np.where(v <= qn, qn, np.where(v >= qp, qp, r - v))
    g = np.mean(2 * (r * s - w) * dq)
    s -= 0.5 * g                                       # plain gradient descent on s (LSQ also rescales this gradient)
print(f"  start: absmax step {np.abs(w).max()/7:.4f} (clip {np.abs(w).max():.2f} sd); learned step {s:.4f}, i.e. clip {7*s:.2f} sd (number formats: best clip 2.45 sd)")
print(f"  MSE: absmax {np.mean((np.clip(np.round(w/(np.abs(w).max()/7)),-7,7)*np.abs(w).max()/7-w)**2):.4f}, learned {np.mean((np.clip(np.round(w/s),-7,7)*s-w)**2):.4f}")

# ---------- 3. FP8 GEMM accumulation ----------
print("3. accumulating a dot product of K FP8 products")
def round_sig(x, bits, mode=np.round):                  # keep `bits` significant binary digits
    e = np.floor(np.log2(np.abs(x) + 1e-300)); q = 2.0 ** (e - bits + 1)
    return mode(x / q) * q
def acc(prod, bits, promote=None, mode=np.round):
    total, part = 0.0, 0.0
    for i, p in enumerate(prod):
        part = round_sig(part + p, bits, mode)
        if promote and (i + 1) % promote == 0: total += part; part = 0.0
    return total + part
for K in (512, 4096):
    errs = {k: [] for k in ("14-bit accumulator", "14-bit, promote every 128", "14-bit truncating", "truncating, promote every 128")}
    for trial in range(20):
        a, b = rng.normal(0, 1, K), np.abs(rng.normal(0, 1, K)) + 0.5      # same-sign-heavy products, as in large GEMMs
        prod = a * b + 0.6; exact = prod.sum()
        errs["14-bit accumulator"].append(abs(acc(prod, 14) - exact) / abs(exact))
        errs["14-bit, promote every 128"].append(abs(acc(prod, 14, 128) - exact) / abs(exact))
        errs["14-bit truncating"].append(abs(acc(prod, 14, None, np.trunc) - exact) / abs(exact))
        errs["truncating, promote every 128"].append(abs(acc(prod, 14, 128, np.trunc) - exact) / abs(exact))
    print(f"  K={K}: " + ", ".join(f"{k} mean relative error {np.mean(v):.2e}" for k, v in errs.items()))

# ---------- 4. BitNet b1.58 ----------
print("4. ternary weights (absmean)")
W = rng.normal(0, 1, (4096, 4096)); g = np.abs(W).mean()
Wt = np.clip(np.round(W / g), -1, 1)
print(f"  fraction of zeros {np.mean(Wt == 0):.3f}; relative MSE {np.mean((Wt*g - W)**2)/np.mean(W**2):.3f}; "
      f"log2(3) = {np.log2(3):.3f} bits per weight; 5 ternary digits fit in a byte (3^5 = 243 <= 256): 1.6 bits")

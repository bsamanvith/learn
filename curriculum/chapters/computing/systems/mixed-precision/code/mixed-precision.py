import numpy as np
rng = np.random.default_rng(0)

def bf16(x):
    """Round float32 values to bfloat16 (round to nearest, ties to even) and return them as float32."""
    b = np.asarray(x, np.float32).view(np.uint32).astype(np.uint64)
    b = (b + 0x7FFF + ((b >> 16) & 1)) & 0xFFFF0000
    return b.astype(np.uint32).view(np.float32)

def sr_bf16(x, rng):
    """Stochastic rounding to bfloat16: round up with probability equal to the distance from the lower neighbour."""
    b = np.asarray(x, np.float32).view(np.uint32).astype(np.uint64)
    b = (b + rng.integers(0, 1 << 16, size=b.shape, dtype=np.uint64)) & 0xFFFF0000
    return b.astype(np.uint32).view(np.float32)

# 1. The three formats: exponent and fraction bits, range and precision
for name, e, f in [("fp32", 8, 23), ("fp16", 5, 10), ("bf16", 8, 7)]:
    bias = 2 ** (e - 1) - 1
    mx = (2 - 2.0 ** -f) * 2.0 ** bias
    mn = 2.0 ** (1 - bias)
    sub = 2.0 ** (1 - bias - f)
    print(f"{name}: {e} exponent + {f} fraction bits, max {mx:.3g}, smallest normal {mn:.3g}, smallest subnormal {sub:.3g}, unit roundoff 2^-{f+1} = {2.0**-(f+1):.2g}")

# 2. Gradients underflow in fp16: |g| log-normal around 1e-6, as in late training
g = (10 ** rng.normal(-6, 1.5, 1_000_000)).astype(np.float32)
for s in [1, 2 ** 8, 2 ** 16, 2 ** 24]:
    with np.errstate(over='ignore'): h = (g * s).astype(np.float16)
    print(f"loss scale 2^{int(np.log2(s)):2d}: {np.mean(h == 0) * 100:5.1f}% of gradients become 0, {np.mean(np.isinf(h)) * 100:5.2f}% overflow to inf in fp16")
print(f"in bf16 with no scaling: {np.mean(bf16(g) == 0) * 100:.1f}% become 0")

# 3. Swamping: 1,000 updates of size 1e-4 to a weight of 1.0
w32, w16, wsr, wmaster = np.float32(1), bf16(1.0), bf16(1.0), np.float32(1)
for _ in range(1000):
    w32 = np.float32(w32 + np.float32(1e-4))
    w16 = bf16(w16 + np.float32(1e-4))
    wsr = sr_bf16(wsr + np.float32(1e-4), rng)
    wmaster = np.float32(wmaster + bf16(1e-4))     # fp32 master copy; the model reads bf16(wmaster)
print(f"after 1000 updates of 1e-4 to w = 1: fp32 {float(w32):.4f}, bf16 {float(w16):.4f}, bf16 stochastic rounding {float(wsr):.4f}, fp32 master {float(wmaster):.4f} (model sees {float(bf16(wmaster)):.4f})")
print(f"spacing of bf16 numbers near 1: {2.0**-7:.4f}, so any update below {2.0**-8:.4f} rounds away")

# 4. Accumulating a dot product of length 4096 in bf16 and in fp32
n, trials = 4096, 200
a, b = bf16(rng.standard_normal((trials, n))), bf16(rng.standard_normal((trials, n)))
p = a * b                                    # products of bf16 numbers are exact in fp32
exact = np.sum(p.astype(np.float64), axis=1)
s16, s32 = np.zeros(trials, np.float32), np.zeros(trials, np.float32)
for i in range(n):
    s16 = bf16(s16 + p[:, i])                # running sum rounded to bf16 after every add
    s32 = s32 + p[:, i]                      # running sum kept in fp32
scale = np.sum(np.abs(p.astype(np.float64)), axis=1)
print(f"dot products of length {n}: error / sum|a_i b_i| averages {np.mean(np.abs(s16 - exact) / scale):.1e} accumulating in bf16 and {np.mean(np.abs(s32 - exact) / scale):.1e} in fp32")
print(f"worst-case bounds (n-1)u: {(n-1)*2.0**-8:.1f} for bf16, {(n-1)*2.0**-24:.1e} for fp32")

# 5. Training least squares with weights stored in bf16 versus an fp32 master copy
d, m = 64, 4096
X = rng.standard_normal((m, d)).astype(np.float32)
w_true = rng.standard_normal(d).astype(np.float32)
y = X @ w_true + 0.01 * rng.standard_normal(m).astype(np.float32)
def train(mode, lr=1e-3, steps=3000):
    w = np.zeros(d, np.float32)
    for _ in range(steps):
        wm = bf16(w) if mode != "fp32" else w
        Xb = bf16(X) if mode != "fp32" else X
        grad = Xb.T @ (Xb @ wm - y) / m
        if mode == "fp32": w = w - lr * grad
        elif mode == "bf16 weights": w = bf16(w - bf16(lr * grad))
        elif mode == "bf16 + stochastic rounding": w = sr_bf16(w - bf16(lr * grad), rng)
        else: w = w - lr * bf16(grad)                 # fp32 master, bf16 compute
    wm = bf16(w) if mode != "fp32" else w
    return np.mean((X @ wm - y) ** 2), np.linalg.norm(wm - w_true) / np.linalg.norm(w_true)
for mode in ["fp32", "bf16 weights", "bf16 + stochastic rounding", "fp32 master + bf16 compute"]:
    loss, rel = train(mode)
    print(f"  {mode:28s} final loss {loss:.5f}, relative weight error {rel:.4f}")

# 6. Dynamic loss scaling: double every 2000 good steps, halve and skip on overflow
scale, good, skips, hist = 2.0 ** 16, 0, 0, []
for step in range(20000):
    gmax = 10 ** (rng.normal(-2, 0.5)) * (10 if rng.random() < 0.001 else 1)   # largest gradient this step, with rare spikes
    if gmax * scale > 65504: scale /= 2; skips += 1; good = 0
    else:
        good += 1
        if good == 2000: scale *= 2; good = 0
    hist.append(scale)
print(f"dynamic loss scaling over 20000 steps: {skips} skipped steps ({100*skips/20000:.2f}%), scale settles between 2^{int(np.log2(min(hist[5000:])))} and 2^{int(np.log2(max(hist[5000:])))}")

# 7. Bytes per parameter when training with Adam
rows = {"fp32 everything": 4 + 4 + 4 + 4, "mixed: bf16 weights and grads, fp32 master, Adam m and v": 2 + 2 + 4 + 4 + 4}
for k, v in rows.items(): print(f"  {k}: {v} bytes per parameter, {v * 7e9 / 1e9:.0f} GB for a 7B model")

# fp32: 8 exponent + 23 fraction bits, max 3.4e+38, smallest normal 1.18e-38, smallest subnormal 1.4e-45, unit roundoff 2^-24 = 6e-08
# fp16: 5 exponent + 10 fraction bits, max 6.55e+04, smallest normal 6.1e-05, smallest subnormal 5.96e-08, unit roundoff 2^-11 = 0.00049
# bf16: 8 exponent + 7 fraction bits, max 3.39e+38, smallest normal 1.18e-38, smallest subnormal 9.18e-41, unit roundoff 2^-8 = 0.0039
# loss scale 2^ 0:  15.4% of gradients become 0,  0.00% overflow to inf in fp16
# loss scale 2^ 8:   0.4% of gradients become 0,  0.00% overflow to inf in fp16
# loss scale 2^16:   0.0% of gradients become 0,  0.00% overflow to inf in fp16
# loss scale 2^24:   0.0% of gradients become 0,  0.84% overflow to inf in fp16
# in bf16 with no scaling: 0.0% become 0
# after 1000 updates of 1e-4 to w = 1: fp32 1.1000, bf16 1.0000, bf16 stochastic rounding 1.1172, fp32 master 1.1001 (model sees 1.1016)
# spacing of bf16 numbers near 1: 0.0078, so any update below 0.0039 rounds away
# dot products of length 4096: error / sum|a_i b_i| averages 1.3e-03 accumulating in bf16 and 9.2e-09 in fp32
# worst-case bounds (n-1)u: 16.0 for bf16, 2.4e-04 for fp32
#   fp32                         final loss 0.21175, relative weight error 0.0552
#   bf16 weights                 final loss 40.19472, relative weight error 0.7304
#   bf16 + stochastic rounding   final loss 0.26178, relative weight error 0.0606
#   fp32 master + bf16 compute   final loss 0.21111, relative weight error 0.0551
# dynamic loss scaling over 20000 steps: 6 skipped steps (0.03%), scale settles between 2^16 and 2^18
#   fp32 everything: 16 bytes per parameter, 112 GB for a 7B model
#   mixed: bf16 weights and grads, fp32 master, Adam m and v: 16 bytes per parameter, 112 GB for a 7B model

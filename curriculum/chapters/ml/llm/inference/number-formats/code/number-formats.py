"""Number formats for quantisation: every number in the chapter, recomputed.

We check:
1. a uniform quantiser's rounding error: variance s^2/12, and about 6 dB of SNR per bit;
2. granularity: per-tensor, per-channel and per-group scales on weights with outlier channels;
3. the clipping trade-off: the MSE-optimal clip for Gaussian and Laplace data at 4 and 8 bits;
4. FP8 (E4M3, E5M2): their grids, ranges and relative error, against INT8 on light and heavy tails;
5. NF4 and MXFP4: building the levels, and the error of 4-bit formats on Gaussian weights.
Run: python code/number-formats.py
"""
from statistics import NormalDist
import numpy as np
rng = np.random.default_rng(0)
mse = lambda a, b: float(np.mean((a - b) ** 2))
sqnr = lambda x, xq: 10 * np.log10(np.mean(x**2) / np.mean((x - xq) ** 2))

def int_quant(x, bits, scale):
    qmax = 2 ** (bits - 1) - 1
    return np.clip(np.round(x / scale), -qmax, qmax) * scale     # symmetric, absmax-style grid

print("1. uniform rounding error")
x = rng.uniform(-1, 1, 1_000_000)
for b in (4, 8):
    s = 1 / (2 ** (b - 1) - 1); xq = int_quant(x, b, s)
    print(f"  {b}-bit, step s={s:.4f}: error variance {np.var(x - xq):.3e} vs s^2/12 = {s*s/12:.3e}; max |error| {np.abs(x-xq).max():.4f} = s/2; SQNR {sqnr(x, xq):.1f} dB")

print("2. granularity (4-bit weights, 4096x4096, 1% of input channels 20x larger)")
W = rng.normal(0, 0.02, (4096, 4096)); out = rng.choice(4096, 41, replace=False); W[:, out] *= 20
def q_groups(W, bits, g):      # g = group size along the input dimension; g=None: per output channel; 0: per tensor
    qmax = 2 ** (bits - 1) - 1
    if g == 0: return int_quant(W, bits, np.abs(W).max() / qmax)
    if g is None: return int_quant(W, bits, np.abs(W).max(1, keepdims=True) / qmax)
    Wg = W.reshape(W.shape[0], -1, g); s = np.abs(Wg).max(2, keepdims=True) / qmax
    return int_quant(Wg, bits, s).reshape(W.shape)
for name, g, extra in (("per tensor", 0, 0), ("per output channel", None, 16 / 4096), ("group 128", 128, 16 / 128), ("group 32", 32, 16 / 32)):
    Wq = q_groups(W, 4, g)
    print(f"  {name:>18}: relative MSE {mse(W, Wq)/np.mean(W**2):.4f}, bits per weight {4 + extra:.3f}")

print("3. clipping: MSE-optimal clip c (in standard deviations) for a symmetric quantiser")
N = 2_000_000
data = {"Gaussian": rng.normal(0, 1, N), "Laplace": rng.laplace(0, 1 / np.sqrt(2), N)}
for name, d in data.items():
    for b in (4, 8):
        cs = np.linspace(1, 12, 221); qmax = 2 ** (b - 1) - 1
        errs = [mse(d, int_quant(d, b, c / qmax)) for c in cs]
        i = int(np.argmin(errs)); full = mse(d, int_quant(d, b, np.abs(d).max() / qmax))
        print(f"  {name:>8}, {b}-bit: best clip {cs[i]:.2f} sd, MSE {errs[i]:.2e}; clipping at the max ({np.abs(d).max():.1f} sd) gives {full:.2e} ({full/errs[i]:.1f}x worse)")

print("4. FP8")
def fp_grid(e_bits, m_bits, bias, max_finite=None, ieee=True):
    vals = set()
    for e in range(2 ** e_bits):
        for m in range(2 ** m_bits):
            if e == 0: v = (m / 2 ** m_bits) * 2.0 ** (1 - bias)                 # subnormal
            else: v = (1 + m / 2 ** m_bits) * 2.0 ** (e - bias)
            vals.add(v)
    v = np.array(sorted(vals))
    if max_finite: v = v[v <= max_finite]
    return np.concatenate([-v[::-1], v[1:]])
E4M3 = fp_grid(4, 3, 7, max_finite=448)        # OCP E4M3: no infinities, top mantissa pattern is NaN
E5M2 = fp_grid(5, 2, 15, max_finite=57344)     # E5M2: IEEE-like, top exponent reserved for inf/NaN
for name, g in (("E4M3", E4M3), ("E5M2", E5M2)):
    pos = g[g > 0]
    print(f"  {name}: {len(g)} finite values, max {pos.max():g}, min normal {2.0**(1-(7 if name=='E4M3' else 15)):g}, min subnormal {pos.min():g}, dynamic range {np.log2(pos.max()/pos.min()):.0f} binades")
def round_to(x, grid):
    i = np.clip(np.searchsorted(grid, x), 1, len(grid) - 1)
    lo, hi = grid[i - 1], grid[i]
    return np.where(np.abs(x - lo) <= np.abs(hi - x), lo, hi)
u = rng.uniform(1, 2, 100000) * 2.0 ** rng.integers(-4, 5, 100000)
for name, g in (("E4M3", E4M3), ("E5M2", E5M2)):
    r = np.abs(round_to(u, g) - u) / u
    print(f"  {name}: max relative rounding error {r.max():.4f} (2^-(m+1) = {2.0**-(4 if name=='E4M3' else 3):.4f}), mean {r.mean():.4f}")
for name, d in (("Gaussian", rng.normal(0, 1, N)), ("Student-t, 3 dof", rng.standard_t(3, N))):
    s8 = np.abs(d).max() / 127; x8 = int_quant(d, 8, s8)
    sf = np.abs(d).max() / 448; xf = round_to(d / sf, E4M3) * sf
    print(f"  {name:>16}, per-tensor absmax scale: INT8 SQNR {sqnr(d, x8):.1f} dB, E4M3 SQNR {sqnr(d, xf):.1f} dB")

print("5. 4-bit formats on Gaussian weights")
nd = NormalDist(); off = 0.9677083
v_pos = [nd.inv_cdf(p) for p in np.linspace(off, 0.5, 9)[:-1]]
v_neg = [-nd.inv_cdf(p) for p in np.linspace(off, 0.5, 8)[:-1]]
NF4 = np.array(sorted(v_pos + [0.0] + v_neg)); NF4 /= NF4.max()
print("  NF4 levels:", " ".join(f"{v:+.4f}" for v in NF4))
FP4 = np.array(sorted({s * v for s in (1, -1) for v in (0, 0.5, 1, 1.5, 2, 3, 4, 6)}))
print("  FP4 (E2M1) levels:", " ".join(f"{v:g}" for v in FP4))
w = rng.normal(0, 1, 2 ** 22)
def blockwise(w, B, levels, scale_fn):
    wb = w.reshape(-1, B); s = scale_fn(np.abs(wb).max(1, keepdims=True))
    return (round_to((wb / s).ravel(), levels).reshape(wb.shape) * s).ravel()
int4 = np.arange(-7, 8, dtype=float)
res = {
    "INT4, absmax per 64 (fp16 scale)": (blockwise(w, 64, int4, lambda m: m / 7), 4 + 16 / 64),
    "NF4, absmax per 64 (fp16 scale)": (blockwise(w, 64, NF4, lambda m: m), 4 + 16 / 64),
    "INT4, absmax per 32 (fp16 scale)": (blockwise(w, 32, int4, lambda m: m / 7), 4 + 16 / 32),
    # OCP MX: shared scale 2^(floor(log2 amax) - 2), since E2M1's largest exponent is 2; values above 6 clamp to 6
    "MXFP4, per 32, power-of-two scale": (blockwise(w, 32, FP4, lambda m: 2.0 ** (np.floor(np.log2(m)) - 2)), 4 + 8 / 32),
    # NVFP4: blocks of 16 with an FP8 (E4M3) scale amax/6 (plus a per-tensor FP32 scale, not needed here)
    "NVFP4, per 16, E4M3 scale": (blockwise(w, 16, FP4, lambda m: round_to(m / 6 * 64, E4M3) / 64), 4 + 8 / 16),
}
for name, (wq, bpw) in res.items():
    print(f"  {name:>36}: relative MSE {mse(w, wq)/np.mean(w**2):.4f}, SQNR {sqnr(w, wq):.1f} dB, bits per weight {bpw:.3f}")

print("6. the best possible 16 levels for a Gaussian (Lloyd-Max), against INT4, NF4 and FP4 with their best clip")
xs = np.linspace(-10, 10, 200001); hx = xs[1] - xs[0]; fx = np.exp(-xs**2 / 2) / np.sqrt(2 * np.pi)
def grid_mse(levels, c):        # levels in [-1, 1], stretched to [-c, c]; data N(0, 1), integrated on a fine grid
    u = np.clip(xs / c, -1, 1); q = round_to(u, np.sort(levels)) * c
    return float(np.sum(fx * (xs - q) ** 2) * hx)
for name, lv in (("INT4", int4 / 7), ("NF4", NF4), ("FP4", FP4 / 6)):
    cs = np.arange(1, 8.001, 0.05); e = [grid_mse(lv, c) for c in cs]; i = int(np.argmin(e))
    print(f"  {name}: best clip {cs[i]:.2f} sd, MSE {e[i]:.4f}")
lv = np.linspace(-2.7, 2.7, 16)
for _ in range(300):            # Lloyd's algorithm: boundaries at midpoints, levels at conditional means
    idx = np.searchsorted((lv[1:] + lv[:-1]) / 2, xs)
    lv = np.array([np.sum(xs[idx == k] * fx[idx == k]) / np.sum(fx[idx == k]) for k in range(16)])
q = lv[np.searchsorted((lv[1:] + lv[:-1]) / 2, xs)]
print(f"  Lloyd-Max levels (positive half): {' '.join(f'{v:.4f}' for v in lv[8:])}; MSE {np.sum(fx * (xs - q) ** 2) * hx:.4f}")

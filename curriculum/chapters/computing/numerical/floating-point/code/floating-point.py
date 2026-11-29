import numpy as np, struct, math

# 1. The bits of a float64: sign, 11-bit exponent, 52-bit fraction
def bits(x):
    b = format(struct.unpack(">Q", struct.pack(">d", x))[0], "064b")
    return b[0], b[1:12], b[12:]
for x in [1.0, 0.1, -2.5]:
    s, e, f = bits(x)
    print(f"{x:>5}: sign {s}  exponent {e} (= {int(e, 2) - 1023:+d})  fraction {f[:12]}...")
for name, t in [("float16", np.float16), ("float32", np.float32), ("float64", np.float64)]:
    fi = np.finfo(t)
    print(f"{name}: machine epsilon {float(fi.eps):.3e}, largest {float(fi.max):.3e}, smallest normal {float(fi.tiny):.3e}")
# bfloat16 = float32 with the fraction cut from 23 to 7 bits
def bf16(x):
    u = np.array([x], np.float32).view(np.uint32) & np.uint32(0xFFFF0000)
    return float(u.view(np.float32)[0])
print("bfloat16 keeps float32's range: bf16(3e38) =", f"{bf16(3e38):.3e}", " but only ~3 digits: bf16(1.01) =", bf16(1.01))

# 2. Rounding: 0.1 + 0.2, the spacing of floats, and non-associativity
print("0.1 + 0.2 == 0.3:", 0.1 + 0.2 == 0.3, " 0.1 + 0.2 =", repr(0.1 + 0.2))
print("spacing of float64 near 1, 1e8, 1e16:", [float(np.spacing(v)) for v in [1.0, 1e8, 1e16]])
print("(1e16 + 1) - 1e16 =", (1e16 + 1) - 1e16, "  (0.1 + 0.2) + 0.3 =", (0.1 + 0.2) + 0.3, " but 0.1 + (0.2 + 0.3) =", 0.1 + (0.2 + 0.3))
x = np.random.default_rng(0).standard_normal(200000).astype(np.float32)
exact = math.fsum(x.astype(np.float64))
naive = np.float32(0)
for v in x[:200000]: naive += v                     # sequential float32 sum of the first 200,000
print(f"sum of 200,000 float32 normals: sequential error {abs(float(naive) - math.fsum(x[:200000].astype(np.float64))):.0e}, "
      f"pairwise (np.sum) error {abs(float(np.sum(x[:200000])) - math.fsum(x[:200000].astype(np.float64))):.0e}")

# 3. Catastrophic cancellation: the one-pass variance formula
data = 1e9 + np.random.default_rng(1).standard_normal(10000)
one_pass = np.mean(data**2) - np.mean(data)**2
two_pass = np.mean((data - data.mean())**2)
def welford(xs):
    m = s = 0.0
    for k, v in enumerate(xs, 1):
        d = v - m; m += d / k; s += d * (v - m)
    return s / len(xs)
print(f"variance of 1e9 + N(0,1): one-pass E[x²] - E[x]² = {one_pass:.1f}, two-pass = {two_pass:.4f}, Welford = {welford(data):.4f}")
for h in [1e-4, 1e-8, 1e-12]:
    print(f"(1 - cos h)/h² at h = {h:.0e}: naive {(1 - math.cos(h)) / h**2:.6f}, via 2 sin²(h/2) {2 * math.sin(h / 2)**2 / h**2:.6f}")

# 4. Stable formulas: log-sum-exp, log1p, expm1
z = np.array([1000.0, 1001.0, 1002.0])
with np.errstate(over="ignore"):
    naive_lse = np.log(np.sum(np.exp(z)))
m = z.max(); lse = m + np.log(np.sum(np.exp(z - m)))
print(f"log-sum-exp of [1000, 1001, 1002]: naive {naive_lse}, shifted {lse:.6f}")
print(f"log(1 + 1e-12): naive {math.log(1 + 1e-12):.6e}, log1p {math.log1p(1e-12):.6e}")
print(f"exp(1e-15) - 1: naive {math.exp(1e-15) - 1:.6e}, expm1 {math.expm1(1e-15):.6e}")
logits = np.float32([60, 0, -60]); y = 2                       # float32 logits, true class has logit -60
p = np.exp(logits - logits.max()); p /= p.sum()
with np.errstate(divide="ignore"):
    print(f"float32 cross-entropy of the last class: -log(softmax) = {-np.log(p[y])} (p underflowed to {p[y]}), "
          f"fused lse(z) - z_y = {logits.max() + np.log(np.exp(logits - logits.max()).sum()) - logits[y]:.1f}")

# 5. Backward stability and conditioning: forward error <= condition number x backward error
print("Solving Hilbert systems Hx = b with x = ones (LU with pivoting):")
print(" n   cond(H)     backward error   forward error   cond x eps")
for n in [4, 8, 12]:
    H = np.array([[1 / (i + j + 1) for j in range(n)] for i in range(n)]); xt = np.ones(n); b = H @ xt
    xh = np.linalg.solve(H, b)
    back = np.linalg.norm(b - H @ xh) / (np.linalg.norm(H, 2) * np.linalg.norm(xh))
    fwd = np.linalg.norm(xh - xt) / np.linalg.norm(xt); k = np.linalg.cond(H)
    print(f"{n:2d}  {k:.2e}   {'< 1e-15' if back < 1e-15 else f'{back:.1e}'}         {fwd:.1e}         {k * np.finfo(float).eps:.1e}")

#   1.0: sign 0  exponent 01111111111 (= +0)  fraction 000000000000...
#   0.1: sign 0  exponent 01111111011 (= -4)  fraction 100110011001...
#  -2.5: sign 1  exponent 10000000000 (= +1)  fraction 010000000000...
# float16: machine epsilon 9.766e-04, largest 6.550e+04, smallest normal 6.104e-05
# float32: machine epsilon 1.192e-07, largest 3.403e+38, smallest normal 1.175e-38
# float64: machine epsilon 2.220e-16, largest 1.798e+308, smallest normal 2.225e-308
# bfloat16 keeps float32's range: bf16(3e38) = 2.991e+38  but only ~3 digits: bf16(1.01) = 1.0078125
# 0.1 + 0.2 == 0.3: False  0.1 + 0.2 = 0.30000000000000004
# spacing of float64 near 1, 1e8, 1e16: [2.220446049250313e-16, 1.4901161193847656e-08, 2.0]
# (1e16 + 1) - 1e16 = 0.0   (0.1 + 0.2) + 0.3 = 0.6000000000000001  but 0.1 + (0.2 + 0.3) = 0.6
# sum of 200,000 float32 normals: sequential error 7e-04, pairwise (np.sum) error 4e-05
# variance of 1e9 + N(0,1): one-pass E[x²] - E[x]² = -128.0, two-pass = 0.9970, Welford = 0.9970
# (1 - cos h)/h² at h = 1e-04: naive 0.500000, via 2 sin²(h/2) 0.500000
# (1 - cos h)/h² at h = 1e-08: naive 0.000000, via 2 sin²(h/2) 0.500000
# (1 - cos h)/h² at h = 1e-12: naive 0.000000, via 2 sin²(h/2) 0.500000
# log-sum-exp of [1000, 1001, 1002]: naive inf, shifted 1002.407606
# log(1 + 1e-12): naive 1.000089e-12, log1p 1.000000e-12
# exp(1e-15) - 1: naive 1.110223e-15, expm1 1.000000e-15
# float32 cross-entropy of the last class: -log(softmax) = inf (p underflowed to 0.0), fused lse(z) - z_y = 120.0
# Solving Hilbert systems Hx = b with x = ones (LU with pivoting):
#  n   cond(H)     backward error   forward error   cond x eps
#  4  1.55e+04   < 1e-15         3.4e-14         3.4e-12
#  8  1.53e+10   < 1e-15         6.7e-08         3.4e-06
# 12  1.62e+16   < 1e-15         1.3e-01         3.6e+00

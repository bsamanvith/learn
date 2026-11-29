"""Channel capacity: numbers quoted in the chapter.

1. Capacities of the BSC, BEC and Z-channel, and Blahut-Arimoto as a check.
2. Repetition and Hamming codes on a BSC(0.11), whose capacity is 1/2.
3. Random codes on the BSC(0.11) with maximum-likelihood decoding: block error against rate. Simulated for
   n = 8, 16, 24, and computed exactly (averaged over the random code) for n up to 1024.
4. Typical noise: how many bits a BSC flips in a block of n.
5. The Gaussian channel: Shannon-Hartley numbers and water-filling.
"""
import numpy as np
from math import log2, comb, sqrt
from scipy import stats

rng = np.random.default_rng(5)
H = lambda p: 0.0 if p in (0, 1) else -p * log2(p) - (1 - p) * log2(1 - p)

def mutual_info(px, W):
    py = px @ W
    with np.errstate(divide="ignore", invalid="ignore"):
        t = np.where(W > 0, W * np.log2(W / py), 0.0)
    return float(px @ t.sum(axis=1))

def blahut_arimoto(W, iters=2000):
    px = np.full(W.shape[0], 1 / W.shape[0])
    for _ in range(iters):
        py = px @ W
        with np.errstate(divide="ignore", invalid="ignore"):
            d = np.exp(np.where(W > 0, W * np.log(W / py), 0.0).sum(axis=1))
        px = px * d / (px @ d)
    return mutual_info(px, W), px

# 1. Capacities.
p = 0.11
print(f"[bsc] C(0.11) = 1 - H(0.11) = {1 - H(p):.4f} bits")
bsc = np.array([[1 - p, p], [p, 1 - p]])
print(f"[bsc] Blahut-Arimoto: {blahut_arimoto(bsc)[0]:.4f}")
for e in (0.1, 0.5):
    W = np.array([[1 - e, e, 0], [0, e, 1 - e]])
    print(f"[bec] eps = {e}: C = {blahut_arimoto(W)[0]:.4f} (1 - eps = {1-e})")
for q in (0.5, 0.1):
    Z = np.array([[1, 0], [q, 1 - q]])  # 0 is received perfectly; 1 flips to 0 w.p. q
    C, px = blahut_arimoto(Z)
    closed = log2(1 + (1 - q) * q ** (q / (1 - q)))
    print(f"[z] q = {q}: C = {C:.4f} (closed form {closed:.4f}), optimal P(X=1) = {px[1]:.4f}; with uniform input I = {mutual_info(np.array([.5,.5]), Z):.4f}")

# 2. Simple codes on BSC(0.11).
rep3 = 3 * p**2 * (1 - p) + p**3
print(f"[rep] repetition x3 (rate 1/3): bit error {rep3:.4f}")
rep5 = sum(comb(5, k) * p**k * (1 - p)**(5 - k) for k in range(3, 6))
print(f"[rep] repetition x5 (rate 1/5): bit error {rep5:.5f}")
ham = 1 - (1 - p)**7 - 7 * p * (1 - p)**6
print(f"[hamming] (7,4) rate 4/7 = 0.571: block error {ham:.4f}; uncoded 4 bits block error {1-(1-p)**4:.4f}")
print(f"[uncoded] rate 1: bit error {p}")

# 3. Random codes with ML (minimum-distance) decoding.
POP = np.array([bin(i).count("1") for i in range(1 << 16)], dtype=np.int8)
def popcount(x):
    return POP[x & 0xFFFF] + POP[(x >> 16) & 0xFFFF]
def random_code_error(n, R, trials):
    M = max(2, int(round(2 ** (n * R))))
    err = 0.0
    mask = (1 << n) - 1
    for _ in range(trials):
        code = rng.integers(0, 1 << n, size=M, dtype=np.int64)
        noise = 0
        for i in range(n):
            if rng.random() < p:
                noise |= 1 << i
        y = code[0] ^ noise
        d = popcount((code ^ y) & mask)
        d0 = d[0]; dmin = d.min(); ties = np.count_nonzero(d == dmin)
        if d0 > dmin:
            err += 1
        else:
            err += 1 - 1 / ties
    return err / trials
rates = [round(0.1 + 0.05 * i, 2) for i in range(17)]
curves = {}
for n, trials in ((8, 3000), (16, 1500), (24, 300)):
    curves[n] = [random_code_error(n, R, trials) for R in rates]
    print(f"[random] n = {n}: " + ", ".join(f"R={R}:{e:.3f}" for R, e in zip(rates, curves[n])))
print("[random] JS arrays:")
for n in curves:
    print(f"  {n}: [{', '.join(f'{e:.3f}' for e in curves[n])}]")

# Exact average over random codes: the true word is at distance D0 ~ Bin(n, p), each of the M - 1 impostors at an
# independent Bin(n, 1/2) distance. With A = P(Bin(n,1/2) > d), B = P(Bin(n,1/2) = d) and random tie-breaking,
# P(correct | D0 = d) = sum_j C(M-1, j) B^j A^(M-1-j) / (j + 1) = ((A + B)^M - A^M) / (M B).
from math import lgamma, exp, log, expm1, log1p
def exact_random_code_error(n, R):
    M = 2.0 ** (n * R)
    lp = [lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1) for k in range(n + 1)]
    half = [exp(l - n * log(2)) for l in lp]
    up = [0.0] * (n + 2)          # up[k] = P(Bin(n, 1/2) >= k), summed from the top
    for k in range(n, -1, -1):
        up[k] = up[k + 1] + half[k]
    lo = [0.0] * (n + 2)          # lo[k] = P(Bin(n, 1/2) < k), summed from the bottom
    for k in range(1, n + 2):
        lo[k] = lo[k - 1] + half[k - 1]
    def log_ge(k):                # log P(Bin >= k), accurate at both ends
        if k > n:
            return -float("inf")
        return log1p(-lo[k]) if lo[k] < 0.5 else log(up[k])
    ok = 0.0
    for d in range(n + 1):
        pd = exp(lp[d] + d * log(p) + (n - d) * log(1 - p))
        if pd < 1e-300:
            continue
        lab, la = log_ge(d), log_ge(d + 1)        # log(A + B), log A
        B = half[d]
        x = M * (la - lab) if la > -float("inf") else -float("inf")
        head = M * lab
        if head < -700:
            continue
        if B * M < 1e-300:
            c = exp((M - 1) * lab)
        else:
            c = exp(head) * (-expm1(x)) / (M * B)
        ok += pd * c
    return 1 - ok
print("[exact] random-code block error, BSC(0.11), C = 0.5:")
for n in (16, 64, 256, 1024):
    print(f"  n = {n:4d}: " + ", ".join(f"R={R}:{max(0.0, exact_random_code_error(n, R)):.4f}" for R in (0.2, 0.3, 0.4, 0.45, 0.5, 0.55, 0.6, 0.7)))
print(f"[exact] check against simulation, n = 16, R = 0.3: exact {exact_random_code_error(16, 0.3):.3f}, simulated {curves[16][4]:.3f}; n = 8, R = 0.5: exact {exact_random_code_error(8, 0.5):.3f}, simulated {curves[8][8]:.3f}")

# 4. Typical noise.
for n in (24, 100, 1000):
    lo, hi = int(np.floor(n * (p - 0.05))), int(np.ceil(n * (p + 0.05)))
    print(f"[typical] n = {n}: E flips = {n*p:.1f}, P(flips within n(0.11 +- 0.05)) = {stats.binom.cdf(hi, n, p) - stats.binom.cdf(lo - 1, n, p):.4f}; 2^(nH(p)) = 2^{n*H(p):.1f}")

# 5. Gaussian channel.
snr_db = 30; snr = 10 ** (snr_db / 10)
print(f"[awgn] 3 kHz at {snr_db} dB: C = {3000 * log2(1 + snr):.0f} bit/s; 1/2 log2(1 + SNR) = {0.5*log2(1+snr):.3f} bits per sample")
for s in (1, 3, 15, 1000):
    print(f"[awgn] SNR {s}: C = {0.5*log2(1+s):.3f} bits/use")
def waterfill(N, P):
    lo, hi = min(N), max(N) + P
    for _ in range(200):
        nu = (lo + hi) / 2
        if sum(max(nu - x, 0) for x in N) > P: hi = nu
        else: lo = nu
    pw = [max(nu - x, 0) for x in N]
    return nu, pw, sum(0.5 * log2(1 + a / x) for a, x in zip(pw, N))
nu, pw, C = waterfill([1, 2, 4], 5)
eq = sum(0.5 * log2(1 + 5 / 3 / x) for x in [1, 2, 4])
print(f"[water] noises (1,2,4), P = 5: level {nu:.3f}, powers {[round(x,3) for x in pw]}, C = {C:.4f} bits; equal power {eq:.4f}")
# low-SNR limit: Eb/N0 >= ln 2 = -1.59 dB
print(f"[shannon-limit] ln 2 = {np.log(2):.4f} = {10*np.log10(np.log(2)):.2f} dB")

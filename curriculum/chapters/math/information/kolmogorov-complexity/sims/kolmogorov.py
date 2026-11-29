"""Kolmogorov complexity and MDL: numbers quoted in the chapter.

1. Counting: the fraction of n-bit strings compressible by c bits.
2. Real compressors (zlib, bz2, lzma) as upper bounds on K: random bytes, a repeated pattern, the digits of pi,
   a biased coin; and an adaptive (Krichevsky-Trofimov) code against n H(theta).
3. A Solomonoff-style mixture over periodic patterns: total log-loss is at most -log2 of the true pattern's weight.
4. MDL for polynomial degree: two-part code lengths, compared with BIC and with the true degree.
5. The two-part code for a Bernoulli string: n H(k/n) + log2(n + 1) bits.
"""
import sys, zlib, bz2, lzma
import numpy as np
from math import comb, log2, lgamma, log

rng = np.random.default_rng(31)
sys.set_int_max_str_digits(0)
h2 = lambda p: 0.0 if p in (0, 1) else -p * log2(p) - (1 - p) * log2(1 - p)

# 1. Counting. Programs shorter than n - c: 2^(n-c) - 1 < 2^(n-c), so the fraction of n-bit strings with K < n - c is below 2^-c.
for c in (1, 8, 20):
    print(f"[count] fraction of strings compressible by {c} bits < 2^-{c} = {2.0 ** -c:.3g}")
print(f"[count] n=1000: strings with K < 990 make up less than {2.0 ** -10:.4%} of all 2^1000")

# 2. Compressors.
def sizes(b):
    return len(zlib.compress(b, 9)), len(bz2.compress(b, 9)), len(lzma.compress(b, preset=9 | lzma.PRESET_EXTREME))
def pi_digits(n):  # Machin's formula with integer arithmetic
    scale = 10 ** (n + 10)
    def arctan_inv(x):
        total, term, k, x2 = 0, scale // x, 1, x * x
        while term:
            total += term // k if (k // 2) % 2 == 0 else -(term // k)
            term //= x2; k += 2
        return total
    return str(4 * (4 * arctan_inv(5) - arctan_inv(239)))[:n]
N = 100_000
rand = rng.integers(0, 256, N, dtype=np.uint8).tobytes()
pattern = (b"ab" * (N // 2))
ND = 20_000
digits = pi_digits(ND).encode()
bits = (rng.random(8 * N) < 0.1).astype(np.uint8); coin = np.packbits(bits).tobytes()
for name, b, ideal in (("random bytes", rand, N), ("'ab' repeated", pattern, None), ("pi digits (ASCII)", digits, ND * log2(10) / 8),
                       ("Bernoulli(0.1) bits", coin, 8 * N * h2(0.1) / 8)):
    z, bz, lz = sizes(b)
    print(f"[compress] {name}: {len(b)} bytes -> zlib {z}, bz2 {bz}, lzma {lz}" + (f"; entropy bound {ideal:.0f}" if ideal else ""))
print(f"[compress] pi digits start {digits[:12].decode()}; a program printing them is a few hundred bytes")

# KT adaptive code length for a Bernoulli string: -log2 of the KT probability, against n H(theta) and n H(k/n).
def kt_bits(x):
    n1 = int(x.sum()); n = len(x); n0 = n - n1
    # KT probability = Gamma(n0+1/2) Gamma(n1+1/2) / (pi Gamma(n+1))
    return -(lgamma(n0 + 0.5) + lgamma(n1 + 0.5) - log(np.pi) - lgamma(n + 1)) / log(2)
for th in (0.05, 0.1, 0.3, 0.5):
    x = (rng.random(4096) < th).astype(int); k = x.sum()
    print(f"[kt] theta={th}, n=4096: KT {kt_bits(x):.1f} bits; n H(theta) = {4096 * h2(th):.1f}; n H(k/n) + 0.5 log2 n = {4096 * h2(k / 4096) + 0.5 * log2(4096):.1f}")

# 5. Two-part code for a Bernoulli string with k ones: send k (log2(n+1) bits), then the index among C(n, k).
n, k = 1000, 100
print(f"[twopart] n={n}, k={k}: log2 C(n,k) = {log2(comb(n, k)):.1f}, n H(k/n) = {n * h2(k / n):.1f}, + log2(n+1) = {log2(comb(n, k)) + log2(n + 1):.1f} bits vs {n} raw")

# 3. Mixture over periodic patterns of period L <= 6, prior 2^-(2L+1), plus a KT coin with weight 1/2.
def mixture_loss(seq, Lmax=6):
    hyps = [(L, tuple((m >> i) & 1 for i in range(L))) for L in range(1, Lmax + 1) for m in range(2 ** L)]
    w = {h: 2.0 ** -(2 * h[0] + 1) for h in hyps}
    wc, n0, n1 = 0.5, 0, 0  # coin weight (posterior mass, unnormalised) and KT counts
    loss, curve = 0.0, []
    for t, b in enumerate(seq):
        p1_coin = (n1 + 0.5) / (n0 + n1 + 1)
        mass1 = sum(v for (L, pat), v in w.items() if pat[t % L] == 1) + wc * p1_coin
        tot = sum(w.values()) + wc
        p = mass1 / tot if b == 1 else 1 - mass1 / tot
        loss -= log2(p); curve.append(loss)
        w = {h: v for h, v in w.items() if h[1][t % h[0]] == b}
        wc *= p1_coin if b == 1 else 1 - p1_coin
        n1 += b; n0 += 1 - b
    return curve, len(w)
pat = (0, 0, 1, 0, 1)
seq = [pat[t % 5] for t in range(120)]
curve, alive = mixture_loss(seq)
print(f"[mixture] pattern 00101 repeated, 120 bits: mixture spends {curve[9]:.2f} bits by t=10, {curve[-1]:.2f} in total; bound 2L+1 = 11; {alive} patterns survive")
kt_seq = []; n0 = n1 = 0; l = 0.0
for b in seq:
    p1 = (n1 + 0.5) / (n0 + n1 + 1); l -= log2(p1 if b else 1 - p1); n1 += b; n0 += 1 - b
print(f"[mixture] a KT coin on the same 120 bits spends {l:.1f} bits (about 120 H(0.4) = {120 * h2(0.4):.1f})")

# 4. MDL for polynomial degree. x uniform on [-1, 1], y = x^3 - 0.5 x + N(0, 0.15^2), n = 40.
def mdl_run(seed, n=40, sigma=0.15, dmax=10):
    g = np.random.default_rng(seed)
    x = g.uniform(-1, 1, n); y = x ** 3 - 0.5 * x + g.normal(0, sigma, n)
    out = []
    for d in range(dmax + 1):
        V = np.polynomial.legendre.legvander(x, d)
        coef, *_ = np.linalg.lstsq(V, y, rcond=None)
        rss = float(((V @ coef - y) ** 2).sum())
        data_bits = n / 2 * log2(rss / n)   # Gaussian code length up to a constant
        model_bits = (d + 1) / 2 * log2(n)  # (k/2) log2 n per parameter
        out.append((d, rss, data_bits, model_bits, data_bits + model_bits))
    return out
res = mdl_run(5)
best = min(res, key=lambda r: r[4])
for d, rss, db, mb, tot in res[:7]:
    print(f"[mdl] degree {d}: RSS {rss:.4f}, data {db:.1f} bits, model {mb:.1f} bits, total {tot:.1f}")
print(f"[mdl] seed 5: MDL picks degree {best[0]}; least RSS is degree 10 with RSS {res[-1][1]:.4f}")
picks = [min(mdl_run(s), key=lambda r: r[4])[0] for s in range(200)]
print(f"[mdl] over 200 data sets, MDL picks degree 3 in {np.mean(np.array(picks) == 3):.0%}, degree < 3 in {np.mean(np.array(picks) < 3):.0%}, degree > 3 in {np.mean(np.array(picks) > 3):.0%}")

# Exercise numbers.
print(f"[ex] KC.4 n=1000, k=10: log2 C = {log2(comb(1000, 10)):.1f}, + log2 1001 = {log2(comb(1000, 10)) + log2(1001):.1f}; n H(0.01) = {1000 * h2(0.01):.1f}")
for s in ("0000000000", "0101010101", "0010010000"):
    x = np.array([int(c) for c in s]); print(f"[ex] KC.5 KT code length of {s}: {kt_bits(x):.2f} bits")
lg2e = 1 / log(2)
aic = [(d, db + (d + 1) * lg2e) for d, rss, db, mb, tot in res]
print("[ex] KC.7 AIC totals (bits): " + ", ".join(f"{d}: {t:.1f}" for d, t in aic) + f"; AIC picks {min(aic, key=lambda r: r[1])[0]}")
picks_aic = [min(((d, db + (d + 1) * lg2e) for d, rss, db, mb, tot in mdl_run(s)), key=lambda r: r[1])[0] for s in range(200)]
print(f"[ex] KC.7 over 200 data sets AIC picks degree 3 in {np.mean(np.array(picks_aic) == 3):.0%}, more than 3 in {np.mean(np.array(picks_aic) > 3):.0%}")
n = 100
biased = [k for k in range(n + 1) if n * h2(k / n) + 0.5 * log2(n) < n]
print(f"[ex] KC.13 n=100: two-part Bernoulli code beats n bits for k <= {max(k for k in biased if k < 50)} or k >= {min(k for k in biased if k > 50)}")

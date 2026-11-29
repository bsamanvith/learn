"""Error-correcting codes: numbers quoted in the chapter.

1. Hamming (7,4): encoding, syndrome decoding, block error on a BSC; perfect-code check.
2. Bounds: Hamming (sphere-packing), Singleton, Gilbert-Varshamov for small parameters.
3. Reed-Solomon over GF(2^8): (255, 223) corrects 16 symbol errors; burst tolerance in bits.
4. Golay (23, 12) is perfect: 2^12 * sum_{i<=3} C(23, i) = 2^23.
5. LDPC on the erasure channel: (3,6)-regular ensemble, density evolution threshold and peeling-decoder simulation.
6. Polar codes on the erasure channel: polarisation of the synthetic channels.
"""
import numpy as np
from math import comb, log2

rng = np.random.default_rng(13)

# 1. Hamming (7,4). Columns of H are 1..7 in binary, so the syndrome of a single error is its position.
H = np.array([[(j >> b) & 1 for j in range(1, 8)] for b in range(3)])
# systematic generator: data bits at positions 3,5,6,7 (1-indexed), parity at 1,2,4
def encode(d):
    c = np.zeros(7, int); c[[2, 4, 5, 6]] = d
    for b in range(3):
        c[(1 << b) - 1] = (H[b] @ c) % 2
    return c
codewords = [encode(np.array([(m >> i) & 1 for i in range(4)])) for m in range(16)]
dmin = min(int(np.sum(a ^ b)) for i, a in enumerate(codewords) for b in codewords[i + 1:])
print(f"[hamming] 16 codewords, minimum distance {dmin}; all satisfy H c = 0: {all(((H @ c) % 2 == 0).all() for c in codewords)}")
c = encode(np.array([1, 0, 1, 1])); r = c.copy(); r[4] ^= 1
s = (H @ r) % 2; pos = s[0] + 2 * s[1] + 4 * s[2]
print(f"[hamming] codeword {''.join(map(str, c))}, flip bit 5 -> {''.join(map(str, r))}, syndrome {s[::-1]} = position {pos}")
for p in (0.01, 0.11):
    blk = 1 - (1 - p) ** 7 - 7 * p * (1 - p) ** 6
    print(f"[hamming] BSC({p}): block error {blk:.5f}; 4 uncoded bits {1 - (1 - p)**4:.5f}; rep-3 on 4 bits {1 - (1 - (3*p*p*(1-p) + p**3))**4:.5f}")
print(f"[hamming] perfect: 16 * (1 + 7) = {16 * 8} = 2^7")

# 2. Bounds.
def hamming_bound(n, d):
    t = (d - 1) // 2
    return 2 ** n / sum(comb(n, i) for i in range(t + 1))
def gv(n, d):
    return 2 ** n / sum(comb(n, i) for i in range(d))
for n, d in ((7, 3), (15, 3), (23, 7), (31, 5)):
    print(f"[bounds] n = {n}, d = {d}: Hamming bound M <= {hamming_bound(n, d):.1f} (k <= {log2(hamming_bound(n,d)):.2f}); Singleton k <= {n - d + 1}; GV: exists M >= {gv(n, d):.1f} (k >= {log2(gv(n,d)):.2f})")
print(f"[golay] 2^12 * sum_(i<=3) C(23,i) = {2**12 * sum(comb(23, i) for i in range(4))} = 2^23 = {2**23}")
# asymptotic: rate vs relative distance
def H2(x): return 0 if x in (0, 1) else -x * log2(x) - (1 - x) * log2(1 - x)
for delta in (0.1, 0.2):
    print(f"[bounds] delta = {delta}: GV rate >= {1 - H2(delta):.3f}; Hamming rate <= {1 - H2(delta/2):.3f}; Singleton <= {1 - delta:.3f}")

# 3. Reed-Solomon (255, 223) over GF(256).
n, k = 255, 223
t = (n - k) // 2
print(f"[rs] RS({n},{k}): d = {n - k + 1}, corrects t = {t} byte errors or {n - k} erasures; rate {k/n:.3f}")
print(f"[rs] a burst of {8 * (t - 1) + 1} consecutive bits touches at most {t} bytes, so it is always corrected")
# QR code levels
for lvl, frac in (("L", 0.07), ("M", 0.15), ("Q", 0.25), ("H", 0.30)):
    print(f"[qr] level {lvl}: about {int(frac*100)}% of codewords recoverable")
# A tiny RS over GF(7) to illustrate: evaluate degree <= k-1 polynomials at 6 points
q = 7; pts = list(range(1, 7)); kk = 2
msgs = [(a, b) for a in range(q) for b in range(q)]
cw = [[(a + b * x) % q for x in pts] for a, b in msgs]
dm = min(sum(u != v for u, v in zip(c1, c2)) for i, c1 in enumerate(cw) for c2 in cw[i + 1:])
print(f"[rs-small] RS over GF(7), n = 6, k = 2: {len(cw)} codewords, minimum distance {dm} (= n - k + 1 = {6 - 2 + 1})")

# 5. LDPC (3,6) on the BEC: density evolution x <- eps * (1 - (1 - x)^5)^2.
def de_converges(eps, iters=5000):
    x = eps
    for _ in range(iters):
        x = eps * (1 - (1 - x) ** 5) ** 2
    return x < 1e-9
lo, hi = 0.3, 0.5
for _ in range(50):
    mid = (lo + hi) / 2
    if de_converges(mid): lo = mid
    else: hi = mid
print(f"[ldpc] (3,6) BEC threshold by density evolution: eps* = {lo:.4f} (capacity limit 0.5, rate 1/2)")
def ldpc_peel(nbits, eps, trials):
    m = nbits // 2
    ok = 0
    for _ in range(trials):
        # random (3,6) configuration-model graph
        sockets = np.repeat(np.arange(nbits), 3); rng.shuffle(sockets)
        checks = sockets.reshape(m, 6)
        erased = rng.random(nbits) < eps
        # peeling: repeatedly find a check with exactly one erased neighbour
        bit_checks = [[] for _ in range(nbits)]
        for ci, row in enumerate(checks):
            for v in row: bit_checks[v].append(ci)
        cnt = np.array([erased[row].sum() for row in checks])
        stack = [ci for ci in range(m) if cnt[ci] == 1]
        while stack:
            ci = stack.pop()
            if cnt[ci] != 1: continue
            v = next((u for u in checks[ci] if erased[u]), None)
            if v is None: continue
            erased[v] = False
            for cj in bit_checks[v]:
                cnt[cj] -= np.count_nonzero(checks[cj] == v)
                if cnt[cj] == 1: stack.append(cj)
        ok += not erased.any()
    return ok / trials
eps_grid = [round(0.30 + 0.01 * i, 2) for i in range(21)]
for nb, tr in ((500, 60), (4000, 30)):
    rates = [ldpc_peel(nb, e, tr) for e in eps_grid]
    print(f"[ldpc] n = {nb}: P(decode) at eps " + ", ".join(f"{e}:{r:.2f}" for e, r in zip(eps_grid, rates)))
    print(f"  JS {nb}: [{', '.join(f'{r:.3f}' for r in rates)}]")

# 6. Polar codes on BEC(eps): Z -> (2Z - Z^2, Z^2).
for eps in (0.5,):
    z = np.array([eps])
    for level in range(1, 21):
        z = np.concatenate([2 * z - z * z, z * z])
        if level in (1, 2, 5, 10, 20):
            good = np.mean(z < 1e-3); bad = np.mean(z > 1 - 1e-3)
            print(f"[polar] eps = {eps}, n = 2^{level}: good {good:.3f}, bad {bad:.3f}, middle {1-good-bad:.3f}; mean erasure {z.mean():.4f}")

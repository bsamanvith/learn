"""Every number in the rate-distortion chapter and its exercises.

Run: python3 sims/rate_distortion.py
"""
import math
import numpy as np
from scipy import integrate, optimize
from scipy.stats import norm

H = lambda p: -sum(x * math.log2(x) for x in np.ravel(p) if x > 0)
h2 = lambda e: H([e, 1 - e])


def blahut_arimoto(p, d, s, iters=3000):
    """Point on the R(D) curve at slope s < 0 (in nats): returns (D, R in bits)."""
    m = d.shape[1]; q = np.full(m, 1 / m)
    A = np.exp(s * d)
    for _ in range(iters):
        Q = q * A; Q /= Q.sum(1, keepdims=True)
        q = p @ Q
    D = (p[:, None] * Q * d).sum()
    R = (p[:, None] * Q * np.log2(np.where(Q > 0, Q / q, 1))).sum()
    return D, R


print("1. Binary source, Hamming distortion: R(D) = H(p) - H(D)")
for p in [0.5, 0.2]:
    for D in [0.0, 0.05, 0.1, 0.2]:
        if D <= min(p, 1 - p):
            print(f"  p = {p}, D = {D}: R = {h2(p) - h2(D):.4f} bits")
print(f"  R = 1/2 bit for p = 1/2 at D = {optimize.brentq(lambda D: 1 - h2(D) - 0.5, 1e-6, 0.4999):.4f}")
dH = np.array([[0, 1], [1, 0]], float)
for s in [-1.0, -2.0, -4.0]:
    D, R = blahut_arimoto(np.array([0.5, 0.5]), dH, s)
    print(f"  Blahut-Arimoto at slope {s}: D = {D:.4f}, R = {R:.4f}, formula 1 - H(D) = {1 - h2(D):.4f}")
print(f"  naive scheme: send 1 of every 2 bits, guess the rest: rate 0.5, D = 0.25; R(0.25) = {1 - h2(0.25):.4f}, D(0.5) = 0.110")

print("\n2. Gaussian source, squared error: R(D) = 1/2 log2(sigma^2 / D), D(R) = sigma^2 2^(-2R)")
for R in [1, 2, 3, 4]:
    print(f"  R = {R} bits: D = {2**(-2*R):.5f} sigma^2 ({10*math.log10(2**(2*R)):.2f} dB SNR)")


def lloyd_max(bits, iters=500):
    k = 2 ** bits; c = norm.ppf((np.arange(k) + 0.5) / k)
    for _ in range(iters):
        t = np.concatenate([[-np.inf], (c[1:] + c[:-1]) / 2, [np.inf]])
        c = np.array([(norm.pdf(t[i]) - norm.pdf(t[i + 1])) / (norm.cdf(t[i + 1]) - norm.cdf(t[i])) for i in range(k)])
    t = np.concatenate([[-np.inf], (c[1:] + c[:-1]) / 2, [np.inf]])
    D = sum(integrate.quad(lambda x, ci=ci: (x - ci) ** 2 * norm.pdf(x), t[i], t[i + 1])[0] for i, ci in enumerate(c))
    probs = np.diff(norm.cdf(t))
    return D, H(probs), c


print("  Lloyd-Max (optimal fixed-rate scalar) quantisers for N(0, 1):")
for b in [1, 2, 3, 4]:
    D, Hq, c = lloyd_max(b)
    print(f"    {b} bit(s): D = {D:.5f} vs R(D) bound {2**(-2*b):.5f}; gap {10*math.log10(D/2**(-2*b)):.2f} dB; output entropy {Hq:.3f} bits"
          + (f"; levels {np.round(c, 4)}" if b <= 2 else ""))
print(f"  1-bit: 1 - 2/pi = {1 - 2/math.pi:.5f}")
print(f"  high-rate entropy-coded uniform quantiser gap: 1/2 log2(pi e / 6) = {0.5*math.log2(math.pi*math.e/6):.4f} bits = {10*math.log10(math.pi*math.e/6):.3f} dB")


def uniform_ec(step):
    """Entropy-coded uniform quantiser (midpoint reconstruction) of N(0, 1): returns (D, H)."""
    ks = np.arange(-int(8 / step) - 2, int(8 / step) + 3)
    lo, hi = (ks - 0.5) * step, (ks + 0.5) * step
    pr = norm.cdf(hi) - norm.cdf(lo)
    D = sum(integrate.quad(lambda x, c=k * step: (x - c) ** 2 * norm.pdf(x), a, b)[0] for k, a, b in zip(ks, lo, hi) if norm.cdf(b) - norm.cdf(a) > 1e-14)
    return D, H(pr)


for st in [1.0, 0.5, 0.25]:
    D, Hq = uniform_ec(st)
    print(f"  uniform step {st} + entropy coding: rate {Hq:.3f} bits, D = {D:.5f}; R(D) = {0.5*math.log2(1/D):.3f}; gap {Hq - 0.5*math.log2(1/D):.3f} bits")

print("\n3. Reverse water-filling: independent Gaussians with variances (4, 2, 1, 0.25), total distortion 2")
var = np.array([4, 2, 1, 0.25])


def waterfill(var, Dtot):
    lam = optimize.brentq(lambda l: np.minimum(l, var).sum() - Dtot, 1e-12, var.max())
    Di = np.minimum(lam, var); Ri = 0.5 * np.log2(var / Di)
    return lam, Di, Ri


lam, Di, Ri = waterfill(var, 2.0)
print(f"  water level {lam:.4f}; D_i = {np.round(Di, 4)}; R_i = {np.round(Ri, 4)}; total rate {Ri.sum():.4f} bits")
print(f"  equal split D_i = 0.5 each (would need 0.5 <= 0.25 for the last: clipped): rate {0.5*np.log2(var[:3]/0.5).sum():.4f} + 0 with D = {1.5+0.25}")
lam2, Di2, Ri2 = waterfill(var, 0.4)
print(f"  total distortion 0.4: water level {lam2:.4f}, rates {np.round(Ri2, 4)}, total {Ri2.sum():.4f}")

print("\n4. Number formats: 4 bits per Gaussian weight")
D4, _, _ = lloyd_max(4)
print(f"  R(D) at 4 bits: SQNR {10*math.log10(2**8):.2f} dB; Lloyd-Max 4-bit: {10*math.log10(1/D4):.2f} dB")
# uniform 16-level fixed-rate quantiser over [-a, a], optimised step
best = min(((sum(integrate.quad(lambda x, c=c: (x - c) ** 2 * norm.pdf(x), lo, hi)[0]
                for c, lo, hi in [(st * (i - 7.5), (-np.inf if i == 0 else st * (i - 8)), (np.inf if i == 15 else st * (i - 7))) for i in range(16)]), st)
            for st in np.linspace(0.25, 0.4, 31)))
print(f"  best uniform 16-level quantiser: step {best[1]:.4f}, D = {best[0]:.5f}, SQNR {10*math.log10(1/best[0]):.2f} dB")

print("\n5. The VAE view: rate = E KL(q(z|x) || p(z)) >= I(X; Z)")
# Linear-Gaussian toy: X ~ N(0,1), encoder z = a x + sqrt(v) e, prior N(0,1), decoder xhat = E[x|z].
for a, v in [(1.0, 0.25), (0.9, 0.19), (0.5, 0.75)]:
    rate = 0.5 * (a * a + v - 1 - math.log(v)) / math.log(2)  # E_x KL(N(ax, v) || N(0,1)) in bits
    mi = 0.5 * math.log2((a * a + v) / v)
    D = 1 - a * a / (a * a + v)  # MMSE of x given z
    print(f"  a = {a}, v = {v}: rate (KL to prior) {rate:.4f} bits >= I(X;Z) {mi:.4f}; MMSE distortion {D:.4f}; R(D) = {0.5*math.log2(1/D):.4f}")

print("\n6. Exercises")
# RD.2 binary p = 0.2 at D = 0.1
print(f"  RD.2 p = 0.2, D = 0.1: R = {h2(0.2) - h2(0.1):.4f}; D_max = 0.2")
# RD.4 Gaussian: R(D) for sigma^2 = 4, D = 1
print(f"  RD.4 sigma^2 = 4, D = 1: R = {0.5*math.log2(4):.1f} bit; each extra bit: {10*math.log10(4):.2f} dB")
# RD.6 Laplace source bound (Shannon lower bound): h(X) - 1/2 log 2 pi e D
b = 1 / math.sqrt(2); hX = (1 + math.log(2 * b)) / math.log(2)
print(f"  RD.6 Laplace with variance 1: h = {hX:.4f} bits; Shannon lower bound at D = 0.1: {hX - 0.5*math.log2(2*math.pi*math.e*0.1):.4f} vs Gaussian {0.5*math.log2(1/0.1):.4f}")
# RD.8 test channel for binary source p = 0.2, D = 0.1: r = (p - D)/(1 - 2D)
r = (0.2 - 0.1) / (1 - 0.2)
print(f"  RD.8 backward channel: P(xhat = 1) = {r:.4f}; check: r(1-D) + (1-r)D = {r*0.9 + (1-r)*0.1:.4f}")
# RD.13 Blahut-Arimoto on a 4-letter source with Hamming distortion
p4 = np.array([0.4, 0.3, 0.2, 0.1]); d4 = 1 - np.eye(4)
for s in [-1.5, -3.0]:
    D, R = blahut_arimoto(p4, d4, s)
    print(f"  RD.13 4-letter source, slope {s}: D = {D:.4f}, R = {R:.4f}")
# For Hamming distortion on k letters, R(D) = H(p) - H(D) - D log2(k-1) for D <= D_max when... check
print(f"         compare H(p) - H(D) - D log2 3 at those D (valid for small D): {[round(H(p4) - h2(D) - D*math.log2(3), 4) for D in [blahut_arimoto(p4, d4, s)[0] for s in [-1.5, -3.0]]]}")

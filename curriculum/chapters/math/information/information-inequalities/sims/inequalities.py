"""Information inequalities: numbers quoted in the chapter.

1. Data processing on a cascade of binary symmetric channels, and the strong DPI factor (1 - 2p)^2.
2. Fano's inequality: the smallest error compatible with a given H(X|Y), exact and the weak form.
3. Pinsker and Bretagnolle-Huber for Bernoulli pairs; exact best test error for n coin flips (Le Cam).
4. Fano's method for the Gaussian mean in d dimensions: Varshamov-Gilbert packing and the constant.
5. A check that the sample mean attains sigma^2 d / n.
"""
import numpy as np
from math import comb, log, log2, sqrt, exp
from scipy.optimize import brentq
from scipy.stats import binom

rng = np.random.default_rng(29)
h2 = lambda p: 0.0 if p in (0, 1) else -p * log2(p) - (1 - p) * log2(1 - p)

# 1. Cascades of BSC(p). X ~ Bern(1/2); k uses of BSC(p) compose to BSC(p_k), 1 - 2p_k = (1 - 2p)^k.
for p in (0.1, 0.2):
    rows = []
    for k in range(1, 6):
        pk = (1 - (1 - 2 * p) ** k) / 2
        rows.append(f"k={k}: p_k={pk:.4f}, I={1 - h2(pk):.4f}")
    print(f"[dpi] BSC({p}) chain: " + "; ".join(rows))
    # strong DPI: I(X;Y_{k+1}) <= (1-2p)^2 I(X;Y_k) (contraction coefficient of the BSC)
    ratios = [(1 - h2((1 - (1 - 2 * p) ** (k + 1)) / 2)) / (1 - h2((1 - (1 - 2 * p) ** k) / 2)) for k in range(1, 6)]
    print(f"[dpi]   successive ratios {np.round(ratios, 4)}, eta = (1-2p)^2 = {(1 - 2 * p) ** 2:.4f}")
# far down the chain I ~ (1-2p)^(2k) / (2 ln 2)
p, k = 0.1, 20; pk = (1 - (1 - 2 * p) ** k) / 2
print(f"[dpi] BSC(0.1), k=20: I = {1 - h2(pk):.3e}, approximation (1-2p)^(2k)/(2 ln 2) = {(1 - 2 * p) ** (2 * k) / (2 * log(2)):.3e}")

# 2. Fano. X uniform on M values: H(X|Y) <= h(Pe) + Pe log2(M - 1).
def fano_min_pe(Hcond, M):
    f = lambda q: h2(q) + q * log2(M - 1) - Hcond
    if Hcond <= 0: return 0.0
    if Hcond >= log2(M): return (M - 1) / M
    return brentq(f, 1e-15, (M - 1) / M)
for M, Hc in ((26, 2.0), (26, 3.0), (2, 0.5), (16, 2.0), (1024, 5.0)):
    weak = max(0.0, 1 - (log2(M) - Hc + 1) / log2(M))
    print(f"[fano] M={M}, H(X|Y)={Hc} bits: Pe >= {fano_min_pe(Hc, M):.4f} (exact Fano), weak form 1-(I+1)/log M = {weak:.4f}")
# Fano is tight: Y = X with prob 1-Pe, else uniform over the other M-1 values.
M, Pe = 26, 0.3
Hc = h2(Pe) + Pe * log2(M - 1)
print(f"[fano] tight channel M=26, Pe=0.3: H(X|Y) = {Hc:.4f}, Fano returns {fano_min_pe(Hc, M):.4f}")
# Twenty questions: identifying one of 10^6 items with I bits of answers
for I in (10, 15, 19):
    M = 10 ** 6; print(f"[fano] one of 10^6 with {I} bits of answers: Pe >= {fano_min_pe(log2(M) - I, M):.4f}")

# 3. Pinsker. Bernoulli pairs.
def kl(a, b): return sum(x * log(x / y) for x, y in ((a, b), (1 - a, 1 - b)) if x > 0)
for a, b in ((0.5, 0.6), (0.5, 0.9), (0.1, 0.01), (0.5, 0.99)):
    tv = abs(a - b); K = kl(a, b)
    print(f"[pinsker] Bern({a}) vs Bern({b}): TV={tv:.4f}, KL={K:.4f} nats, sqrt(KL/2)={sqrt(K / 2):.4f}, BH sqrt(1-e^-KL)={sqrt(1 - exp(-K)):.4f}")
# Exact best average test error between Bern(1/2)^n and Bern(1/2+d)^n: (1 - TV)/2.
def tv_binom(n, a, b):
    k = np.arange(n + 1); return 0.5 * np.abs(binom.pmf(k, n, a) - binom.pmf(k, n, b)).sum()
d = 0.1; K = kl(0.5, 0.5 + d)
for n in (10, 25, 50, 100, 200, 400):
    tv = tv_binom(n, 0.5, 0.5 + d)
    print(f"[lecam] n={n}: best test error {(1 - tv) / 2:.4f}, Pinsker bound {max(0, (1 - sqrt(n * K / 2)) / 2):.4f}, BH bound {0.25 * exp(-n * K):.4f}")
print(f"[lecam] KL(Bern(.5)||Bern(.6)) = {K:.5f} nats; Pinsker bound vanishes at n = {2 / K:.1f}")
# Two-point lower bound on estimating a coin's bias: theta in {1/2, 1/2 + d} with d = 1/(2 sqrt(n)).
for n in (100, 10000):
    d = 1 / (2 * sqrt(n)); K = n * kl(0.5, 0.5 + d)
    lb = (d / 2) ** 2 * (1 - sqrt(K / 2)) / 2
    print(f"[lecam] n={n}: d={d:.4f}, n*KL={K:.4f}, minimax MSE >= {lb:.3e} = {lb * n:.4f}/n; sample mean MSE = {0.25 / n:.3e}")

# 4. Fano's method for the Gaussian mean. Varshamov-Gilbert: a packing of {-1,1}^d with
#    pairwise Hamming distance >= d/8 and at least exp(d/8) points exists (check counting bound numerically).
for dd in (16, 32, 64, 128):
    r = dd // 8
    ball = sum(comb(dd, i) for i in range(r))  # distance < d/8
    gv = 2 ** dd / ball
    print(f"[vg] d={dd}: greedy packing size >= 2^d / |ball| = {gv:.3e}, exp(d/8) = {exp(dd / 8):.3e}")
# Constants: delta^2 = sigma^2/(64 n), I <= 2 n delta^2 d / sigma^2 = d/32, Pe >= 1 - (d/32 + ln 2)/(d/8).
for dd in (23, 32, 100, 1000):
    pe = 1 - (dd / 32 + log(2)) / (dd / 8)
    print(f"[fano-method] d={dd}: Pe >= {pe:.4f}; risk >= (delta^2 d / 8) Pe = sigma^2 d/n * {pe / 512:.5f}")
print(f"[fano-method] at Pe >= 1/2: minimax risk >= sigma^2 d / (1024 n); sample mean achieves sigma^2 d / n")

# 5. Sample mean risk check.
dd, n, s = 50, 20, 2.0
X = rng.normal(0.3, s, size=(20000, n, dd)).mean(axis=1)
print(f"[mean] d={dd}, n={n}, sigma={s}: E||xbar - theta||^2 = {((X - 0.3) ** 2).sum(axis=1).mean():.3f}, sigma^2 d/n = {s * s * dd / n:.3f}")

# Mutual information bound via mixture: I(V;X) <= max KL check for a 2-point case (exact vs bound).
# V uniform on {+delta, -delta}, X ~ N(V, 1): I = h(X) - h(X|V).
dl = 0.5; xs = np.linspace(-10, 10, 200001); dx = xs[1] - xs[0]
phi = lambda x, m: np.exp(-(x - m) ** 2 / 2) / sqrt(2 * np.pi)
mix = 0.5 * (phi(xs, dl) + phi(xs, -dl))
I = -(mix * np.log(mix)).sum() * dx - 0.5 * log(2 * np.pi * np.e)
print(f"[mi] V=+-0.5, X~N(V,1): I = {I:.4f} nats <= avg KL to mixture; max pairwise KL = {(2 * dl) ** 2 / 2:.4f}")

# 6. Exercise numbers.
print(f"[ex] IQ.2 M=4, H(X|Y)=1 bit: Pe >= {fano_min_pe(1.0, 4):.4f}")
from scipy.stats import norm
for mu in (0.5, 1, 2):
    print(f"[ex] IQ.3 N(0,1) vs N({mu},1): TV={2 * norm.cdf(mu / 2) - 1:.4f}, Pinsker {mu / 2:.4f}, BH {sqrt(1 - exp(-mu * mu / 2)):.4f}")
p = 0.1
k = next(k for k in range(1, 100) if 1 - h2((1 - (1 - 2 * p) ** k) / 2) < 0.01)
print(f"[ex] IQ.6 BSC(0.1) chain: I < 0.01 bit first at k={k}")
C = 1 - h2(0.11)
print(f"[ex] IQ.7 C(BSC(0.11))={C:.4f}; R=0.6: Pe >= " + ", ".join(f"n={n}: {1 - C / 0.6 - 1 / (n * 0.6):.4f}" for n in (100, 1000, 10 ** 6)))
print(f"[ex] IQ.9 Bretagnolle-Huber beats Pinsker for KL > {brentq(lambda K: 1 - exp(-K) - K / 2, 0.5, 3):.4f} nats")
# IQ.15: 16 equally spaced points through Gaussian noise. Fano bound vs MAP error.
M = 16
for s in (0.25, 0.5, 1.0, 2.0):
    y = np.linspace(-8, 23, 310001); dy = y[1] - y[0]
    lik = np.array([norm.pdf(y, m, s) for m in range(M)]) / M
    post = lik / np.maximum(lik.sum(0), 1e-300)
    Hc = -(lik * np.log2(np.clip(post, 1e-300, None))).sum() * dy
    pe_map = 2 * (M - 1) / M * norm.sf(0.5 / s)
    print(f"[ex] IQ.15 sigma={s}: H(X|Y)={Hc:.4f} bits, Fano Pe >= {fano_min_pe(Hc, M):.4f}, MAP error {pe_map:.4f}")

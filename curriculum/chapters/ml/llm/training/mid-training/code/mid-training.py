"""Mid-training: every number in the chapter, recomputed.

1. Annealing: how much of the final weights come from the data seen during the decay phase.
2. Rotary positions: the relative-position property, wavelengths against context length, and the
   per-frequency scaling of position interpolation, NTK-aware scaling and YaRN.
3. Continued pretraining: forgetting of an old domain against the fraction of replayed old data.
Run: python code/mid-training.py
"""
import numpy as np

rng = np.random.default_rng(0)

print("1. annealing: weight of the decay-phase data in the final iterate")
# SGD on a quadratic in one direction of curvature h whose target is the current data's optimum:
# w <- w - eta_t h (w - target_t). Then w_T = sum_t alpha_t target_t + (weight on w_0), with
# alpha_t = eta_t h prod_{s > t} (1 - eta_s h).
def anneal_share(h, eta, T0, D):
    """Total weight alpha_t on the last D steps (the linear decay), and the closed-form estimate."""
    etas = eta * (1 - np.arange(D) / D)
    keep = 1.0; s_anneal = 0.0
    for e in etas[::-1]:   # walk backwards: each step's weight times what survives after it
        s_anneal += e * h * keep; keep *= 1 - e * h
    return s_anneal, 1 - np.exp(-eta * h * D / 2)
for h in (1.0, 0.1, 0.01, 0.001):
    s, approx = anneal_share(h, eta=0.01, T0=20000, D=2000)
    print(f"  curvature {h:6.3f}: decay-phase data carries {s:.3f} of the final weights (1 - exp(-eta h D / 2) = {approx:.3f})")
# Check by simulation: switch target at the start of the decay.
h = np.array([1.0, 0.1, 0.01, 0.001]); w = np.zeros(4)
etas = np.r_[np.full(20000, 0.01), 0.01 * (1 - np.arange(2000) / 2000)]
for t, e in enumerate(etas):
    target = 0.0 if t < 20000 else 1.0
    w -= e * h * (w - target)
print(f"  simulation, target moved from 0 to 1 at the start of the decay: final w = {np.round(w, 3)}")

print("2. rotary positions")
d, base = 128, 10000.0
theta = base ** (-np.arange(0, d, 2) / d)          # 64 frequencies
def rot(v, m, th):
    out = v.copy()
    c, s = np.cos(m * th), np.sin(m * th)
    out[0::2] = v[0::2] * c - v[1::2] * s
    out[1::2] = v[0::2] * s + v[1::2] * c
    return out
q, k = rng.normal(size=d), rng.normal(size=d)
a = rot(q, 1000, theta) @ rot(k, 1037, theta); b = rot(q, 5, theta) @ rot(k, 42, theta)
print(f"  score at positions (1000, 1037) = {a:.6f}; at (5, 42) = {b:.6f}: depends only on the offset")
lam = 2 * np.pi / theta
for bb in (10000.0, 500000.0):
    lb = 2 * np.pi / bb ** (-np.arange(0, d, 2) / d)
    for L in (4096, 8192):
        print(f"  base {bb:>8.0f}, d = {d}: wavelengths {lb.min():.1f} to {lb.max():,.0f}; pairs that never complete a turn within {L} tokens: {np.sum(lb > L)} of {d // 2}")
s, L = 8, 4096
i = np.arange(d // 2)
pi_scale = np.full(d // 2, s)
ntk_base = base * s ** (d / (d - 2)); ntk_scale = theta / ntk_base ** (-np.arange(0, d, 2) / d)
alpha, beta = 1, 32
r = L / lam                                  # rotations completed within the training context
gamma = np.clip((r - alpha) / (beta - alpha), 0, 1)
yarn_scale = 1 / ((1 - gamma) / s + gamma)   # theta' = (1 - gamma) theta / s + gamma theta
print(f"  scale factor theta / theta' for s = {s}, L = {L}:")
for idx in (0, 16, 32, 40, 48, 56, 63):
    print(f"    pair {idx:2d} (wavelength {lam[idx]:>9,.0f}, {r[idx]:8.2f} turns in L): PI {pi_scale[idx]:.2f}  NTK {ntk_scale[idx]:.2f}  YaRN {yarn_scale[idx]:.2f}")
print(f"  NTK-aware base for s = {s}: {ntk_base:,.0f}; first pair unchanged ({ntk_scale[0]:.3f}), last pair divided by {ntk_scale[-1]:.3f}")
print(f"  YaRN keeps {np.sum(gamma == 1)} pairs unchanged, interpolates {np.sum(gamma == 0)} fully and ramps {np.sum((gamma > 0) & (gamma < 1))}")
for ss in (2, 4, 8, 16, 32):
    print(f"  YaRN attention factor for s = {ss:2d}: sqrt(1/t) = 0.1 ln s + 1 = {0.1 * np.log(ss) + 1:.3f}")

print("3. continued pretraining: forgetting against replay")
# Diagonal quadratics: old domain A with curvatures a_i and optimum wA, new domain B with b_i and wB.
n = 200
a_c = rng.lognormal(0, 1.5, n); b_c = rng.lognormal(0, 1.5, n)
mask = rng.random(n) < 0.7; b_c[mask] *= 0.01   # the new domain is nearly flat along most directions
wA = rng.normal(size=n); wB = wA + rng.normal(size=n)
LA = lambda w: 0.5 * np.sum(a_c * (w - wA) ** 2)
for rho in (0.0, 0.01, 0.05, 0.25):
    wstar = (rho * a_c * wA + (1 - rho) * b_c * wB) / (rho * a_c + (1 - rho) * b_c)
    # SGD with replay: each step samples a domain with probability rho for A
    w = wA.copy(); eta = 0.1 / max(a_c.max(), b_c.max())
    for t in range(40000):
        if rng.random() < rho: g = a_c * (w - wA)
        else: g = b_c * (w - wB)
        w -= eta * g
    print(f"  replay {rho:4.0%}: old-domain loss at the mixed optimum {LA(wstar):7.2f}, after SGD {LA(w):7.2f}; new-domain loss {0.5 * np.sum(b_c * (wstar - wB) ** 2):6.2f}")
print(f"  (old-domain loss of the new domain's own optimum: {LA(wB):.2f})")

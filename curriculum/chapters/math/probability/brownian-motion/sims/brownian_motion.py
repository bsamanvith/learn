"""Brownian motion: numbers quoted in the chapter.

1. Donsker: scaled simple random walk at t = 1 has variance 1 and is near N(0, 1).
2. Quadratic variation sum (dW)^2 over [0, 1] -> 1, total variation -> infinity.
3. Reflection principle: P(max_{[0,1]} W >= a) = 2 P(W_1 >= a).
4. Covariance min(s, t), and the Brownian bridge.
5. Arcsine law for the fraction of time positive.
"""
import numpy as np
from math import erf, sqrt, pi, asin

rng = np.random.default_rng(0)
Phi = lambda x: 0.5 * (1 + erf(x / sqrt(2)))

# 1. Donsker
n, reps = 10_000, 20_000
S = (2 * rng.binomial(n, 0.5, size=reps) - n) / np.sqrt(n)
print(f"[donsker] n={n}: mean {S.mean():+.4f}, var {S.var():.4f}, P(S<=1) {np.mean(S <= 1):.4f} vs Phi(1) {Phi(1):.4f}")

# 2. Quadratic and total variation of one path at finer and finer meshes
N = 2 ** 20
dW = rng.normal(0, np.sqrt(1 / N), N)
W = np.concatenate([[0], np.cumsum(dW)])
for k in [4, 8, 12, 16, 20]:
    step = 2 ** (20 - k)
    inc = np.diff(W[::step])
    print(f"[variation] mesh 2^-{k:2d}: sum dW^2 = {np.sum(inc**2):.4f}, sum |dW| = {np.sum(np.abs(inc)):8.2f}  (E = sqrt(2n/pi) = {sqrt(2 * 2**k / pi):8.2f})")

# 3. Reflection principle
M, reps = 2000, 20000
paths = np.cumsum(rng.normal(0, np.sqrt(1 / M), (reps, M)), axis=1)
mx = paths.max(axis=1)
for a in [0.5, 1.0, 2.0]:
    print(f"[reflection] a={a}: P(max>=a) sim {np.mean(mx >= a):.4f}, 2P(W1>=a) = {2 * (1 - Phi(a)):.4f}")
print("[reflection] (discrete paths miss excursions between grid points, so the simulated max is slightly low)")
print(f"[reflection] E max = sqrt(2/pi) = {sqrt(2 / pi):.4f}, sim {mx.mean():.4f}")

# 4. Covariance min(s, t)
s_i, t_i = 600, 1400  # s = 0.3, t = 0.7
print(f"[cov] Cov(W_0.3, W_0.7) sim {np.cov(paths[:, s_i - 1], paths[:, t_i - 1])[0, 1]:.4f}, min = 0.3")
bridge = paths - np.outer(paths[:, -1], np.arange(1, M + 1) / M)
print(f"[bridge] Var B_0.5 sim {bridge[:, M // 2 - 1].var():.4f}, t(1-t) = 0.25")

# 5. Arcsine law
frac = np.mean(paths > 0, axis=1)
for x in [0.1, 0.5, 0.9]:
    print(f"[arcsine] P(frac<= {x}) sim {np.mean(frac <= x):.4f}, (2/pi) asin(sqrt x) = {2 / pi * asin(sqrt(x)):.4f}")
print(f"[arcsine] P(frac < 0.1 or > 0.9) = {np.mean((frac < 0.1) | (frac > 0.9)):.3f}, theory {2 * 2 / pi * asin(sqrt(0.1)):.3f}")

# Ito vs ordinary: sum W dW -> (W_1^2 - 1)/2
inc = np.diff(W)
print(f"[ito] left-point sum W dW = {np.sum(W[:-1] * inc):.4f}, (W1^2 - 1)/2 = {(W[-1]**2 - 1) / 2:.4f}, W1^2/2 = {W[-1]**2 / 2:.4f}")
# Hitting time of level a: density, P(T_a <= 1) = 2(1 - Phi(a)), E T_a = inf
# Exit time of (-a, b): E tau = ab, P(hit b first) = a/(a+b)
a, b = 1.0, 2.0
dt = 1e-3; reps = 4000
pos = np.zeros(reps); t = np.zeros(reps); alive = np.ones(reps, bool); hitb = np.zeros(reps, bool)
while alive.any():
    pos[alive] += rng.normal(0, sqrt(dt), alive.sum()); t[alive] += dt
    up = alive & (pos >= b); dn = alive & (pos <= -a)
    hitb |= up; alive &= ~(up | dn)
print(f"[exit] (-1, 2): P(hit 2 first) sim {hitb.mean():.3f} vs a/(a+b) = {a/(a+b):.3f}; E tau sim {t.mean():.3f} vs ab = {a*b:.3f}")

"""Sequential testing: the peeking problem, Wald's SPRT, test martingales and e-values, confidence sequences, group-sequential boundaries.

Run: python3 curriculum/chapters/math/statistics/sequential-testing/sims/sequential.py
"""

import numpy as np
from scipy import stats

r = np.random.default_rng(0)

# 1. Peeking: z-test of mu = 0 after every observation up to n_max, N(0, 1) data.
print("1. Peeking: probability that |z_t| > 1.96 at some t <= n_max, under H0 (20,000 paths)")
N = 20000
for nmax, every in [(1, 1), (10, 1), (100, 1), (1000, 1), (10000, 1), (1000, 100), (1000, 200)]:
    rr = np.random.default_rng(nmax + every); S = np.zeros(N); hit = np.zeros(N, bool)
    for t in range(1, nmax + 1):
        S += rr.standard_normal(N)
        if t % every == 0: hit |= np.abs(S) / np.sqrt(t) > 1.959964
    print(f"  n_max = {nmax}, look every {every}: {hit.mean():.3f}")

# 2. Wald's SPRT: H0 mu = 0 vs H1 mu = 0.5, sigma = 1, alpha = beta = 0.05.
print("\n2. SPRT for mu = 0 vs 0.5 (sigma = 1), alpha = beta = 0.05")
a, b = 0.05, 0.05; A, B = np.log((1 - b) / a), np.log(b / (1 - a)); mu1 = 0.5
print(f"  boundaries log A = {A:.3f}, log B = {B:.3f}")
def sprt(mu, reps=20000, rr=None):
    rr = rr or np.random.default_rng(1); dec = np.zeros(reps, int); T = np.zeros(reps, int)
    for i in range(reps):
        l = 0.0; t = 0
        while True:
            x = rr.normal(mu, 1); t += 1; l += mu1 * x - mu1 ** 2 / 2
            if l >= A: dec[i] = 1; break
            if l <= B: dec[i] = 0; break
        T[i] = t
    return dec.mean(), T.mean(), np.percentile(T, [50, 90, 99])
for mu in [0, 0.25, 0.5, 1.0]:
    p1, ET, q = sprt(mu); print(f"  true mu = {mu}: P(reject H0) = {p1:.3f}, mean n = {ET:.1f}, median {q[0]:.0f}, 90% {q[1]:.0f}, 99% {q[2]:.0f}")
nfix = ((stats.norm.ppf(1 - a) + stats.norm.ppf(1 - b)) / mu1) ** 2
print(f"  fixed-n one-sided test with the same alpha and power: n = {nfix:.1f} -> {int(np.ceil(nfix))}")
# Wald's approximations to the average sample number
E0 = ((1 - a) * B + a * A) / (-mu1 ** 2 / 2); E1 = ((1 - b) * A + b * B) / (mu1 ** 2 / 2)
print(f"  Wald's approximations: E_0 N = {E0:.1f}, E_1 N = {E1:.1f}")

# 3. Mixture test martingale (normal mixture over mu, tau = 1), anytime-valid at alpha = 0.05.
print("\n3. Mixture martingale M_t = (1 + t tau^2)^(-1/2) exp(tau^2 S_t^2 / (2(1 + t tau^2))), reject when M_t >= 20")
tau2 = 1.0; alpha = 0.05
def zbound(t, tau2=1.0, alpha=0.05): return np.sqrt((1 + t * tau2) / (t * tau2) * (np.log(1 + t * tau2) + 2 * np.log(1 / alpha)))
for t in [1, 10, 100, 1000, 10000, 100000]:
    print(f"  t = {t}: reject when |z_t| >= {zbound(t):.3f}")
for mu, nmax in [(0, 10000), (0.1, 10000), (0.3, 2000), (0.5, 1000)]:
    rr = np.random.default_rng(int(mu * 100) + 7); S = np.zeros(N // 4); hit = np.zeros(N // 4, bool); tstop = np.full(N // 4, np.inf)
    for t in range(1, nmax + 1):
        S += rr.normal(mu, 1, N // 4); now = (~hit) & (np.abs(S) / np.sqrt(t) >= zbound(t)); tstop[now] = t; hit |= now
    fin = tstop[np.isfinite(tstop)]
    print(f"  mu = {mu}, monitored to {nmax}: P(reject) = {hit.mean():.4f}; median stopping time {np.median(fin) if len(fin) else float('nan'):.0f}")
# Ville: P(sup M >= 1/alpha) <= alpha. Check a product of e-values.
from scipy import integrate
Em = integrate.quad(lambda z: np.exp(-0.5 * np.log(101) + (tau2 * 100 / (2 * 101) - 0.5) * z * z) / np.sqrt(2 * np.pi), -np.inf, np.inf)[0]
print(f"  E[M_100] under H0 by numerical integration: {Em:.4f} (a nonnegative martingale starting at 1)")

# 4. Confidence sequences vs repeated confidence intervals: uniform coverage over t <= 10,000.
print("\n4. Uniform coverage over t = 1..10,000 (mu = 0.3, 4,000 paths)")
M = 4000; rr = np.random.default_rng(11); S = np.zeros(M); okCI = np.ones(M, bool); okCS = np.ones(M, bool); mu = 0.3
for t in range(1, 10001):
    S += rr.normal(mu, 1, M); m = S / t
    okCI &= np.abs(m - mu) <= 1.959964 / np.sqrt(t)
    okCS &= np.abs(m - mu) <= zbound(t) / np.sqrt(t)
print(f"  fixed 95% interval recomputed every t: covers at every t in {okCI.mean():.3f} of paths")
print(f"  normal-mixture 95% confidence sequence: covers at every t in {okCS.mean():.3f} of paths")
print(f"  width ratio CS / CI at t = 100: {zbound(100) / 1.96:.2f}; at t = 10,000: {zbound(10000) / 1.96:.2f}")

# 5. Group-sequential boundaries with K = 5 equally spaced looks, two-sided alpha = 0.05.
print("\n5. Group sequential, K = 5 looks, two-sided 0.05")
rr = np.random.default_rng(12); Z = np.cumsum(rr.standard_normal((400000, 5)), 1) / np.sqrt(np.arange(1, 6))
def size(bounds): return np.mean((np.abs(Z) >= bounds).any(1))
from scipy.optimize import brentq
cP = brentq(lambda c: size(np.full(5, c)) - 0.05, 1.9, 3.5)
cO = brentq(lambda c: size(c * np.sqrt(5 / np.arange(1, 6))) - 0.05, 1.5, 3.5)
print(f"  Pocock constant {cP:.3f}; O'Brien-Fleming c = {cO:.3f}, boundaries {np.round(cO * np.sqrt(5 / np.arange(1, 6)), 3)}")
print(f"  naive 1.96 at each of 5 looks: size {size(np.full(5, 1.96)):.3f}")

# 6. A/B test: conversion rates 10% vs 10.5%, how a fixed-horizon test would need n per arm.
p0, p1 = 0.10, 0.105; d = p1 - p0; v = p0 * (1 - p0) + p1 * (1 - p1)
nfix = (1.96 + 0.8416) ** 2 * v / d ** 2
print(f"\n6. A/B test 10% vs 10.5%: fixed-horizon n per arm for 80% power = {nfix:,.0f}")

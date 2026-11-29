"""Markov chain Monte Carlo: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/mcmc/sims/mcmc.py
"""

import math
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)

def ess(x):
    """Effective sample size from the autocorrelations, summed until they first turn negative (Geyer's initial positive sequence, simplified)."""
    x = np.asarray(x, float) - np.mean(x); n = len(x)
    f = np.fft.rfft(x, 2 * n); ac = np.fft.irfft(f * np.conj(f))[:n] / (x @ x)
    s = 0.0
    for k in range(1, n // 2, 2):
        pair = ac[k] + ac[k + 1]
        if pair < 0: break
        s += pair
    return n / (1 + 2 * s)  # integrated autocorrelation time tau = 1 + 2 * sum_{k>=1} rho_k

print("1. A three-state target pi = (0.2, 0.3, 0.5), proposal: uniform over the other two states")
pi = np.array([0.2, 0.3, 0.5])
P = np.zeros((3, 3))
for i in range(3):
    for j in range(3):
        if i != j:
            P[i, j] = 0.5 * min(1, pi[j] / pi[i])
    P[i, i] = 1 - P[i].sum()
print("   transition matrix:\n", np.round(P, 4))
print(f"   pi P = {np.round(pi @ P, 6)}  (= pi)")
print(f"   detailed balance pi_i P_ij - pi_j P_ji, max |.| = {np.max(np.abs(pi[:, None] * P - (pi[:, None] * P).T)):.1e}")
ev = np.sort(np.abs(np.linalg.eigvals(P)))[::-1]
print(f"   eigenvalue moduli {np.round(ev, 4)}; spectral gap {1 - ev[1]:.4f}")
x, counts = 0, np.zeros(3)
for t in range(200_000):
    j = rng.choice([k for k in range(3) if k != x])
    if rng.random() < min(1, pi[j] / pi[x]): x = j
    counts[x] += 1
print(f"   simulated occupation {np.round(counts / counts.sum(), 4)}")

print("\n2. Posterior of a coin's bias: 3 heads in 12 tosses, uniform prior -> Beta(4, 10)")
logpost = lambda th: 3 * np.log(th) + 9 * np.log(1 - th) if 0 < th < 1 else -np.inf
th, ch, acc = 0.5, [], 0
for t in range(100_000):
    prop = th + 0.15 * rng.standard_normal()
    if math.log(rng.random()) < logpost(prop) - logpost(th): th, acc = prop, acc + 1
    ch.append(th)
ch = np.array(ch[1000:])
print(f"   MH mean {ch.mean():.4f} (exact 4/14 = {4/14:.4f}), sd {ch.std():.4f} (exact {stats.beta(4,10).std():.4f}), acceptance {acc/100_000:.3f}, ESS {ess(ch):.0f} of {len(ch)}")
print(f"   P(theta > 0.5): MH {np.mean(ch > 0.5):.4f}, exact {stats.beta(4,10).sf(0.5):.4f}")

print("\n3. Gibbs on a bivariate Gaussian with correlation rho")
for rho in [0.5, 0.9, 0.99]:
    n = 50_000; xs = np.empty(n); x = y = 0.0
    for t in range(n):
        x = rho * y + math.sqrt(1 - rho**2) * rng.standard_normal()
        y = rho * x + math.sqrt(1 - rho**2) * rng.standard_normal()
        xs[t] = x
    lag1 = np.corrcoef(xs[:-1], xs[1:])[0, 1]
    theory = (1 - rho**2) / (1 + rho**2)
    print(f"   rho = {rho}: lag-1 autocorrelation of x {lag1:.4f} (theory rho^2 = {rho**2:.4f}); ESS/n {ess(xs)/n:.4f} (theory {theory:.4f})")

print("\n4. Random-walk Metropolis on N(0, I_d): acceptance and efficiency against step size, d = 20")
d = 20
for ell in [0.5, 1.5, 2.38, 4.0]:
    s = ell / math.sqrt(d); x = np.zeros(d); acc = 0; n = 40_000; tr = np.empty(n)
    for t in range(n):
        y = x + s * rng.standard_normal(d)
        if math.log(rng.random()) < 0.5 * (x @ x - y @ y): x, acc = y, acc + 1
        tr[t] = x[0]
    print(f"   step {ell:.2f}/sqrt(d): acceptance {acc/n:.3f}, ESS of x_1 per 1000 steps {1000*ess(tr[2000:])/(n-2000):.1f}")

print("\n5. HMC versus random walk on N(0, I_100), equal gradient-or-density budgets")
d = 100
def hmc(n, eps=0.15, L=10):
    x = rng.standard_normal(d); out = np.empty(n); acc = 0
    for t in range(n):
        p = rng.standard_normal(d); x0, p0 = x.copy(), p.copy()
        p = p - 0.5 * eps * x
        for l in range(L):
            x = x + eps * p
            if l < L - 1: p = p - eps * x
        p = p - 0.5 * eps * x
        dH = 0.5 * (x @ x + p @ p) - 0.5 * (x0 @ x0 + p0 @ p0)
        if math.log(rng.random()) < -dH: acc += 1
        else: x = x0
        out[t] = x[0]
    return out, acc / n
tr, a = hmc(4000)
print(f"   HMC (eps 0.15, 10 leapfrog steps): acceptance {a:.3f}, ESS of x_1 per 1000 iterations {1000*ess(tr)/len(tr):.0f} (each = 10 gradients)")
x = rng.standard_normal(d); s = 2.38 / math.sqrt(d); n = 40_000; tr = np.empty(n); acc = 0
for t in range(n):
    y = x + s * rng.standard_normal(d)
    if math.log(rng.random()) < 0.5 * (x @ x - y @ y): x, acc = y, acc + 1
    tr[t] = x[0]
print(f"   RW Metropolis (2.38/sqrt d): acceptance {acc/n:.3f}, ESS of x_1 per 10,000 steps {10000*ess(tr)/n:.1f}")

print("\n6. Two modes: N(-4, 1) and N(4, 1) mixed equally. Random walk with step 1 vs parallel tempering")
logp = lambda x, beta=1.0: beta * np.logaddexp(-0.5 * (x + 4) ** 2, -0.5 * (x - 4) ** 2)
x, n, switches, side = -4.0, 100_000, 0, -1
for t in range(n):
    y = x + rng.standard_normal()
    if math.log(rng.random()) < logp(y) - logp(x): x = y
    if np.sign(x) != side and abs(x) > 2: switches += 1; side = np.sign(x)
print(f"   random walk, {n:,} steps: crossed between modes {switches} times")
betas = [1.0, 0.5, 0.25, 0.1, 0.04]
xs = [-4.0] * len(betas); cold = np.empty(n); swaps = 0
for t in range(n):
    for k, b in enumerate(betas):
        y = xs[k] + rng.standard_normal() / math.sqrt(b)
        if math.log(rng.random()) < logp(y, b) - logp(xs[k], b): xs[k] = y
    k = rng.integers(len(betas) - 1)
    a = (betas[k] - betas[k + 1]) * (logp(xs[k + 1]) - logp(xs[k]))
    if math.log(rng.random()) < a: xs[k], xs[k + 1] = xs[k + 1], xs[k]; swaps += 1
    cold[t] = xs[0]
print(f"   parallel tempering (5 temperatures): fraction of cold samples in the right-hand mode {np.mean(cold > 0):.3f} (target 0.5), "
      f"mode switches {np.sum(np.diff(np.sign(cold[np.abs(cold) > 2])) != 0)}")

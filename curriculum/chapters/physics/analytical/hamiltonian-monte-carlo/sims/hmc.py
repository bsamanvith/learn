"""Hamiltonian Monte Carlo: every number in the text, recomputed.

Run: python3 curriculum/chapters/physics/analytical/hamiltonian-monte-carlo/sims/hmc.py
"""

import numpy as np

rng = np.random.default_rng(1)


def leapfrog(x, p, eps, L, grad_U):
    p = p - eps / 2 * grad_U(x)
    for i in range(L):
        x = x + eps * p
        if i < L - 1:
            p = p - eps * grad_U(x)
    p = p - eps / 2 * grad_U(x)
    return x, p


def hmc(U, grad_U, x0, eps, L, n, jitter=False):
    x = np.array(x0, float); out = []; acc = 0
    for _ in range(n):
        p = rng.normal(size=x.shape)
        Lk = rng.integers(max(1, L // 2), L + L // 2 + 1) if jitter else L
        xn, pn = leapfrog(x, p, eps, Lk, grad_U)
        dH = U(xn) + 0.5 * pn @ pn - U(x) - 0.5 * p @ p
        if np.log(rng.random()) < -dH:
            x = xn; acc += 1
        out.append(x.copy())
    return np.array(out), acc / n


def rwm(U, x0, s, n):
    x = np.array(x0, float); out = []; acc = 0
    for _ in range(n):
        y = x + s * rng.normal(size=x.shape)
        if np.log(rng.random()) < U(x) - U(y):
            x = y; acc += 1
        out.append(x.copy())
    return np.array(out), acc / n


def mala(U, grad_U, x0, eps, n):
    x = np.array(x0, float); out = []; acc = 0
    lq = lambda a, b: -np.sum((a - b + eps**2 / 2 * grad_U(b)) ** 2) / (2 * eps**2)  # log q(a | b)
    for _ in range(n):
        y = x - eps**2 / 2 * grad_U(x) + eps * rng.normal(size=x.shape)
        if np.log(rng.random()) < U(x) - U(y) + lq(x, y) - lq(y, x):
            x = y; acc += 1
        out.append(x.copy())
    return np.array(out), acc / n


def ess(chain):
    """Effective sample size of a 1-D chain, by Geyer's initial positive sequence."""
    c = chain - chain.mean(); n = len(c)
    f = np.fft.rfft(c, 2 * n); ac = np.fft.irfft(f * np.conj(f))[:n]; ac /= ac[0]
    s = 0.0
    for k in range(1, n - 1, 2):
        pair = ac[k] + ac[k + 1]
        if pair < 0: break
        s += pair
    return n / (1 + 2 * s) if 1 + 2 * s > 0 else n


# 1. A correlated 2-D Gaussian, rho = 0.95: random-walk Metropolis against HMC.
rho = 0.95
S = np.array([[1, rho], [rho, 1]]); P = np.linalg.inv(S)
U = lambda x: 0.5 * x @ P @ x
gU = lambda x: P @ x
lam = np.linalg.eigvalsh(S)
print(f"1. 2-D Gaussian, rho = {rho}: standard deviations along the axes {np.sqrt(lam[0]):.3f} and {np.sqrt(lam[1]):.3f}")
print(f"   leapfrog is stable for eps < 2 sigma_min = {2 * np.sqrt(lam[0]):.3f}")
N = 20000
for s in (0.1, 0.3, 0.6, 1.0):
    ch, a = rwm(U, [0, 0], s, N)
    print(f"   RWM step {s}: acceptance {a:.3f}, ESS of x1 per 1000 steps {1000 * ess(ch[:, 0]) / N:.1f}")
for eps, L in ((0.1, 10), (0.2, 10), (0.25, 20), (0.3, 20)):
    ch, a = hmc(U, gU, [0, 0], eps, L, N // 4, jitter=True)
    e = ess(ch[:, 0])
    print(f"   HMC eps {eps}, L {L} (jittered): acceptance {a:.3f}, ESS per 1000 iterations {1000 * e / (N // 4):.0f}, per 1000 gradients {1000 * e / (N // 4 * L):.1f}")
ch, a = hmc(U, gU, [0, 0], 0.62, 5, 2000)
print(f"   HMC eps 0.62 (> 2 sigma_min): acceptance {a:.3f}")

# 2. Correctness: the HMC chain has the target's mean and covariance.
ch, a = hmc(U, gU, [3, -3], 0.2, 15, 40000, jitter=True)
ch = ch[1000:]
print(f"\n2. HMC on the same target, 39,000 draws: mean {ch.mean(0).round(3)}, covariance {np.cov(ch.T).round(3).tolist()}")

# 3. Why fixed L can fail: periodicity on a 1-D standard Gaussian.
U1 = lambda x: 0.5 * x @ x; g1 = lambda x: x
print("\n3. 1-D standard Gaussian, eps = 0.1: lag-1 autocorrelation against path length L eps")
for L in (5, 16, 31, 47, 63):
    ch, a = hmc(U1, g1, [0.0], 0.1, L, 20000)
    c = ch[:, 0] - ch[:, 0].mean()
    print(f"   L eps = {L * 0.1:.1f}: acceptance {a:.3f}, lag-1 autocorrelation {np.dot(c[1:], c[:-1]) / np.dot(c, c):+.3f}")

# 4. Dimension: acceptance of HMC at fixed eps, and of RWM and MALA at fixed step.
print("\n4. Standard Gaussian in d dimensions, acceptance at fixed settings")
for d in (10, 100, 1000):
    Ud = lambda x: 0.5 * x @ x; gd = lambda x: x
    _, ah = hmc(Ud, gd, rng.normal(size=d), 0.2, 10, 1500)
    _, ar = rwm(Ud, rng.normal(size=d), 0.2, 3000)
    _, am = mala(Ud, gd, rng.normal(size=d), 0.2, 3000)
    print(f"   d = {d:4d}: RWM {ar:.3f}, MALA {am:.3f}, HMC {ah:.3f}")
print("   (optimal-scaling theory: RWM step ~ d^-1/2 with acceptance 0.234, MALA ~ d^-1/6 with 0.574, HMC ~ d^-1/4 with 0.651)")

# 5. MALA is one-step HMC.
x = rng.normal(size=5); p = rng.normal(size=5); eps = 0.3
x1, _ = leapfrog(x, p, eps, 1, g1)
print(f"\n5. one leapfrog step from (x, p) lands at x - eps^2/2 grad U(x) + eps p: max difference {np.max(abs(x1 - (x - eps**2 / 2 * x + eps * p))):.1e}")

# 6. Neal's funnel: v ~ N(0, 3^2), x_i | v ~ N(0, e^v), 9 x's. Divergences in the neck.
def Uf(z):
    v, x = z[0], z[1:]
    return v * v / 18 + 0.5 * np.exp(-v) * x @ x + 0.5 * len(x) * v
def gf(z):
    v, x = z[0], z[1:]
    return np.concatenate([[v / 9 - 0.5 * np.exp(-v) * x @ x + 0.5 * len(x)], np.exp(-v) * x])
z = np.zeros(10); vs = []; div = 0; acc = 0; n = 6000
for _ in range(n):
    p = rng.normal(size=10)
    zn, pn = leapfrog(z, p, 0.2, 20, gf)
    dH = Uf(zn) + 0.5 * pn @ pn - Uf(z) - 0.5 * p @ p
    if not np.isfinite(dH) or dH > 1000: div += 1; vs.append(z[0]); continue
    if np.log(rng.random()) < -dH: z = zn; acc += 1
    vs.append(z[0])
vs = np.array(vs)
print(f"\n6. Neal's funnel (10-d), eps 0.2, L 20: acceptance {acc / n:.3f}, divergent trajectories {div}, "
      f"min v reached {vs.min():.2f} (the true 1% quantile of v is {3 * -2.326:.2f}), fraction of draws with v < -3: {np.mean(vs < -3):.4f} (true {0.1587:.4f})")

# 7. Leapfrog on a standard Gaussian conserves H~ = |x|^2/2 + |p|^2/(2(1 - eps^2/4)), so
#    Delta H = (kappa/2)(|p|^2 - |p'|^2) with kappa = eps^2/(4 - eps^2). Check it, then predict acceptance.
from math import erf, sqrt
Phi = lambda t: 0.5 * (1 + erf(t / sqrt(2)))
print("\n7. Gaussian targets: Delta H from the leapfrog invariant, E[exp(-Delta H)] and predicted acceptance")
for d in (10, 100, 1000):
    eps, L, m = 0.2, 10, 20000
    k = eps**2 / (4 - eps**2)
    X = rng.normal(size=(m, d)); Pm = rng.normal(size=(m, d))
    x, p = X.copy(), Pm.copy()
    p = p - eps / 2 * x
    for i in range(L):
        x = x + eps * p
        p = p - (eps if i < L - 1 else eps / 2) * x
    dH = 0.5 * ((x * x).sum(1) + (p * p).sum(1) - (X * X).sum(1) - (Pm * Pm).sum(1))
    formula = k / 2 * ((Pm * Pm).sum(1) - (p * p).sum(1))
    s = dH.std()
    print(f"   d = {d:4d}: max |Delta H - formula| {np.max(abs(dH - formula)):.1e}, E[exp(-Delta H)] {np.exp(-dH).mean():.3f}, "
          f"mean {dH.mean():.4f}, sd {s:.3f}, mean acceptance {np.minimum(1, np.exp(-dH)).mean():.3f}, 2 Phi(-sd/2) {2 * Phi(-s / 2):.3f}")

"""Langevin dynamics: every number in the text, recomputed.

Run: python3 curriculum/chapters/physics/stochastic/langevin/sims/langevin.py
"""

from math import exp, log, pi, sqrt
import numpy as np

rng = np.random.default_rng(4)

# 1. Fluctuation-dissipation: m dv = -gamma v dt + sigma dW has <v^2> = sigma^2 / (2 gamma m).
m, g, kT = 2.0, 0.5, 0.8
for sigma2, label in [(2 * g * kT, "sigma^2 = 2 gamma kT"), (g * kT, "half that"), (4 * g * kT, "twice that")]:
    a = exp(-g / m * 0.01); v = np.zeros(20000)
    s = sqrt(sigma2 / (2 * g * m) * (1 - a * a))  # exact OU update for this sigma
    for _ in range(3000): v = a * v + s * rng.normal(size=v.size)
    print(f"{label:>22}: <m v^2> = {m*np.mean(v**2):.4f}  (kT = {kT}); predicted sigma^2/(2 gamma) = {sigma2/(2*g):.4f}")

# 2. Overdamped Langevin in a double well U = (x^2 - 1)^2: stationary histogram vs e^{-U/kT}/Z, and Kramers' rate.
U = lambda x: (x * x - 1) ** 2; dU = lambda x: 4 * x * (x * x - 1)
kT, eta = 0.25, 0.002
x = -np.ones(2000); side = -np.ones(2000); hops = 0; T = 0.0; hist = np.zeros(40)
for step in range(150000):
    x += -dU(x) * eta + sqrt(2 * kT * eta) * rng.normal(size=x.size)
    newr = (x > 0.6) & (side < 0); newl = (x < -0.6) & (side > 0)
    if step * eta > 20:  # count after burn-in, and accumulate the histogram over time
        hops += newr.sum() + newl.sum()
        if step % 50 == 0: hist += np.histogram(x, bins=40, range=(-2, 2))[0]
    side[newr] = 1; side[newl] = -1
    T = step * eta
rate = hops / x.size / (T - 20)
kr = sqrt(8 * 4) / (2 * pi) * exp(-1 / kT)
xs = np.linspace(-2.5, 2.5, 20001); Z = np.trapezoid(np.exp(-U(xs) / kT), xs)
e = np.linspace(-2, 2, 41); h = hist / (hist.sum() * 0.1); c = 0.5 * (e[1:] + e[:-1])
binavg = np.array([np.trapezoid(np.exp(-U(np.linspace(a, b, 101)) / kT), np.linspace(a, b, 101)) / 0.1 for a, b in zip(e[:-1], e[1:])]) / Z
print(f"\ndouble well, kT = {kT}: time-averaged histogram vs e^(-U/kT)/Z: max abs difference {np.abs(h - binavg).max():.3f} (peak density {binavg.max():.3f})")
print(f"  hops per particle per unit time: simulated {rate:.4f}, Kramers sqrt(U''(min)|U''(max)|)/(2 pi) e^(-dU/kT) = {kr:.4f}")
for kT2 in [0.5, 0.25, 0.1]:
    print(f"  Kramers at kT = {kT2}: rate {sqrt(32)/(2*pi)*exp(-1/kT2):.3e}, mean waiting time {1/(sqrt(32)/(2*pi)*exp(-1/kT2)):.3g}")

# 3. The H-theorem for overdamped OU (U = x^2/2, kT = gamma = 1): p_t = N(mu_t, s_t^2) with mu_t = mu0 e^{-t},
#    s_t^2 = 1 + (s0^2 - 1) e^{-2t}. Check d/dt KL(p_t || N(0,1)) = - relative Fisher information.
mu0, s0 = 3.0, 0.3
KL = lambda mu, s2: 0.5 * (s2 + mu * mu - 1 - log(s2))
def state(t): return mu0 * exp(-t), 1 + (s0**2 - 1) * exp(-2 * t)
for t in [0.1, 1.0, 3.0]:
    hh = 1e-5; dkl = (KL(*state(t + hh)) - KL(*state(t - hh))) / (2 * hh)
    mu, s2 = state(t)
    # relative Fisher information E_p[(d/dx log(p/pi))^2], with d/dx log(p/pi) = -(x - mu)/s2 + x
    fisher = (sqrt(s2) - 1 / sqrt(s2)) ** 2 + mu * mu
    print(f"t = {t}: KL = {KL(mu, s2):.5f}, dKL/dt = {dkl:.5f}, -Fisher = {-fisher:.5f}")

# 4. ULA bias on N(0, 1): stationary variance 1 / (1 - eta/2), exactly; MALA removes it.
for eta in [0.01, 0.1, 0.5, 1.0]:
    x = rng.normal(size=200000)
    for _ in range(400): x = x - eta * x + sqrt(2 * eta) * rng.normal(size=x.size)
    print(f"ULA on N(0,1), eta = {eta}: sample variance {x.var():.4f}, theory 1/(1 - eta/2) = {1/(1-eta/2):.4f}")
eta = 0.5; x = rng.normal(size=200000); acc = 0
lp = lambda z: -z * z / 2
for _ in range(400):
    y = x - eta * x + sqrt(2 * eta) * rng.normal(size=x.size)
    lq = lambda a, b: -((b - a + eta * a) ** 2) / (4 * eta)  # log q(b | a)
    la = lp(y) - lp(x) + lq(y, x) - lq(x, y)
    ok = np.log(rng.random(x.size)) < la; x = np.where(ok, y, x); acc += ok.mean()
print(f"MALA on N(0,1), eta = 0.5: sample variance {x.var():.4f} (exact 1), acceptance {acc/400:.3f}")

# 5. SGLD for the mean of a Gaussian: data x_i ~ N(1, 1), prior theta ~ N(0, 10).
N = 1000; data = rng.normal(1, 1, N)
print()
post_var = 1 / (N + 1 / 10); post_mean = post_var * data.sum()
B = 10
for eps in [2e-4, 2e-5]:
    th = np.zeros(2000)
    for it in range(4000):
        idx = rng.integers(N, size=(th.size, B))
        grad = -th / 10 + N / B * (data[idx] - th[:, None]).sum(1)
        th = th + eps / 2 * grad + sqrt(eps) * rng.normal(size=th.size)
    print(f"SGLD (Welling-Teh, step eps = {eps}, minibatch {B}): mean {th.mean():.4f} vs posterior {post_mean:.4f}; "
          f"sd {th.std():.4f} vs posterior {sqrt(post_var):.4f}")

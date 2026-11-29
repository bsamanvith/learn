"""Random walks and diffusion: every number in the text, recomputed.

Run: python3 curriculum/chapters/physics/stochastic/random-walks/sims/random_walks.py
"""

from math import comb, erf, exp, lgamma, log, pi, sqrt
import numpy as np

rng = np.random.default_rng(2)

# 1. The simple random walk after n = 100 steps: exact law vs the normal approximation.
n = 100
pk = {k: comb(n, (n + k) // 2) / 2**n for k in range(-n, n + 1, 2)}
inside = sum(v for k, v in pk.items() if abs(k) <= 10)
Phi = lambda z: 0.5 * (1 + erf(z / sqrt(2)))
print(f"n=100: P(|S| <= 10) exact {inside:.4f}; normal with continuity correction {Phi(11/10) - Phi(-11/10):.4f}")
print(f"       P(S = 0) exact {pk[0]:.5f}; local CLT 2/sqrt(2 pi n) = {2/sqrt(2*pi*n):.5f}")
S = rng.choice([-1, 1], size=(20000, n)).sum(1)
print(f"       simulated: mean {S.mean():.3f}, sd {S.std():.3f} (sqrt n = {sqrt(n):.1f})")

# 2. The diffusion limit: evolve the master equation p(x, t+1) = (p(x-1, t) + p(x+1, t))/2 and compare with
#    the heat kernel with D = a^2 / (2 tau) = 1/2 (on the even/odd sublattice the density is 2 p / 2).
L = 400; p = np.zeros(2 * L + 1); p[L] = 1.0
for t in range(1, 201):
    p = 0.5 * (np.roll(p, 1) + np.roll(p, -1))
x = np.arange(-L, L + 1); D = 0.5; t = 200
heat = np.exp(-x**2 / (4 * D * t)) / sqrt(4 * pi * D * t)
mask = (x % 2 == 0)
print(f"\nmaster equation after 200 steps vs heat kernel x2 (parity): max abs error {np.abs(p[mask] - 2*heat[mask]).max():.2e}, peak {p[L]:.5f} vs {2*heat[L]:.5f}")

# 3. Recurrence: u_{2n} = P(S_{2n} = 0) in d = 1, 2, 3, partial sums, and Polya's return probability.
def u1(m): return exp(lgamma(2*m + 1) - 2*lgamma(m + 1) - 2*m*log(2))
def u3(m):  # (1/6^{2m}) sum_{i+j+k=m} (2m)! / (i! j! k!)^2
    s = 0.0; c = lgamma(2*m + 1) - 2*m*log(6)
    for i in range(m + 1):
        for j in range(m - i + 1):
            k = m - i - j; s += exp(c - 2*(lgamma(i+1) + lgamma(j+1) + lgamma(k+1)))
    return s
M = 300
U1 = 1 + sum(u1(m) for m in range(1, M + 1))
U2 = 1 + sum(u1(m)**2 for m in range(1, M + 1))
U3p = 1 + sum(u3(m) for m in range(1, M + 1))
tail3 = sum(2 * (3 / (4 * pi * m)) ** 1.5 for m in range(M + 1, 10**6))  # local CLT: u_{2m} ~ 2 (d/(2 pi (2m)))^{d/2}
U3 = U3p + tail3
print(f"\nexpected returns up to step {2*M}: 1-D {U1-1:.2f} (grows like sqrt n), 2-D {U2-1:.2f} (grows like log n)")
print(f"3-D: sum u = {U3:.5f} (partial {U3p:.5f} + tail {tail3:.5f}); return probability 1 - 1/U = {1 - 1/U3:.4f}")
print(f"u3(300) = {u3(300):.4e} vs local CLT 2(3/(2 pi 600))^1.5 = {2*(3/(4*pi*300))**1.5:.4e}")

# 4. First passage: T = first time a fair walk from 0 hits +1. P(T > 2m-1) = u_{2m} (no visit by 2m-1).
for m in [5, 50, 500]:
    print(f"P(T > {2*m - 1}) = u_{{{2*m}}} = {u1(m):.4f};  sqrt(2/(pi (2m))) = {sqrt(2/(pi*2*m)):.4f}")
# simulate from k = 10 down to 0
k0, nsim, cap = 10, 4000, 10**5
T = []
for _ in range(nsim):
    steps = rng.choice([-1, 1], size=cap).cumsum() + k0
    hit = np.argmax(steps <= 0)
    T.append(hit + 1 if steps[hit] <= 0 else cap)
T = np.array(T)
for t in [1000, 10000]:
    print(f"from k=10: P(T > {t}) simulated {np.mean(T > t):.4f}, k sqrt(2/(pi t)) = {k0*sqrt(2/(pi*t)):.4f}")
print(f"median first-passage time from 10: {np.median(T):.0f} steps (mean is infinite; sample mean {T.mean():.0f} with cap {cap})")

# 5. Gambler's ruin.
def ruin(k, N, p):
    q = 1 - p
    if p == 0.5: return k / N, k * (N - k)
    r = q / p; w = (1 - r**k) / (1 - r**N)
    return w, k / (q - p) - N / (q - p) * w
for p_ in [0.5, 0.49, 0.47]:
    w, d = ruin(10, 30, p_)
    print(f"start 10, target 30, p = {p_}: P(reach 30) = {w:.4f}, expected duration {d:.1f}")
w, d = ruin(100, 200, 0.49); print(f"start 100, target 200, p = 0.49: P(win) = {w:.4f}  (a 1-in-{1/w:.0f} chance)")

# 6. Arcsine law: fraction of time the walk is positive, n = 1000.
W = rng.choice([-1, 1], size=(5000, 1000)).cumsum(1)
prev = np.hstack([np.zeros((5000, 1)), W[:, :-1]])
frac = ((W > 0) | (prev > 0)).mean(1)  # a step counts as 'ahead' if the path is above 0 on it
print(f"\narcsine law: P(fraction of time ahead < 0.1) simulated {np.mean(frac < 0.1):.3f}, "
      f"(2/pi) arcsin(sqrt(0.1)) = {2/pi*np.arcsin(sqrt(0.1)):.3f}; P(between 0.45 and 0.55) {np.mean((frac>0.45)&(frac<0.55)):.3f}")

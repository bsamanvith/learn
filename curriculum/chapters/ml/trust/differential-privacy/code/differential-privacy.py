"""Differential privacy from scratch with NumPy.

1. Randomised response is (ln 3)-DP, and the population rate can still be estimated.
2. The Laplace mechanism: the worst-case log-ratio of output densities on neighbouring datasets is epsilon.
3. The Gaussian mechanism: exact delta(epsilon) versus the classic sigma = Delta sqrt(2 ln(1.25/delta)) / epsilon.
4. Composition: basic, advanced, and exact for Gaussian mechanisms.
5. DP gradient descent (clip, add noise) for logistic regression, with Gaussian-DP accounting.
Run: python3 differential-privacy.py
"""
import numpy as np
from math import erf, sqrt, exp, log
rng = np.random.default_rng(0)
Phi = lambda x: 0.5 * (1 + erf(x / sqrt(2)))

# 1. Randomised response: answer truthfully if a coin is heads, otherwise answer a second coin
truth = rng.random(100000) < 0.3
coin1 = rng.random(truth.size) < 0.5; coin2 = rng.random(truth.size) < 0.5
ans = np.where(coin1, truth, coin2)
print("1. randomised response: P(yes | true yes) = 3/4, P(yes | true no) = 1/4, so epsilon = ln 3 =", f"{log(3):.4f}")
print(f"   observed yes-rate {ans.mean():.4f}; unbiased estimate of the true rate 2*yes - 1/2 = {2 * ans.mean() - 0.5:.4f} (truth 0.3000)")

# 2. Laplace mechanism for a count (sensitivity 1)
eps = 0.5; b = 1 / eps
xs = np.linspace(40, 60, 2001)
lap = lambda x, mu: np.exp(-np.abs(x - mu) / b) / (2 * b)
ratio = np.log(lap(xs, 50) / lap(xs, 51))
print(f"\n2. Laplace(1/eps), eps = {eps}: max |log p_D(z)/p_D'(z)| over z = {np.abs(ratio).max():.4f}")
out_D = 50 + rng.laplace(0, b, 200000); out_D2 = 51 + rng.laplace(0, b, 200000)
S = lambda o: np.mean(o > 52)
print(f"   event 'output > 52': P under D {S(out_D):.4f}, under D' {S(out_D2):.4f}, ratio {S(out_D2) / S(out_D):.4f} <= e^eps = {exp(eps):.4f}")
print(f"   mean absolute error of the released count: {np.mean(np.abs(out_D - 50)):.3f} (= 1/eps)")

# 3. Gaussian mechanism: exact privacy profile (Balle & Wang 2018)
def delta_gauss(eps, sigma, Delta=1.0):
    a = Delta / (2 * sigma); c = eps * sigma / Delta
    return Phi(a - c) - exp(eps) * Phi(-a - c)
print("\n3. Gaussian mechanism, sensitivity 1, target delta = 1e-5")
for e in [0.5, 1.0, 2.0, 8.0]:
    sig_classic = sqrt(2 * log(1.25 / 1e-5)) / e
    lo, hi = 0.05, 50.0
    for _ in range(100):
        mid = (lo + hi) / 2
        if delta_gauss(e, mid) > 1e-5: lo = mid
        else: hi = mid
    print(f"   eps = {e:3.1f}: classic sigma {sig_classic:6.3f} (valid only for eps < 1)   exact smallest sigma {hi:6.3f}")

# 4. Composition of k mechanisms
print("\n4a. composing k pure eps0-DP mechanisms (eps0 = 0.1): basic k*eps0 versus advanced composition (delta' = 1e-5)")
e0 = 0.1
for k in [10, 100, 1000, 10000]:
    adv = sqrt(2 * k * log(1e5)) * e0 + k * e0 * (exp(e0) - 1)
    print(f"   k = {k:5d}: basic {k * e0:8.2f}   advanced {adv:8.2f}")
def eps_for(sigma, delta):
    lo, hi = 0.0, 200.0
    for _ in range(100):
        mid = (lo + hi) / 2
        if delta_gauss(mid, sigma) > delta: lo = mid
        else: hi = mid
    return hi
print("4b. composing k Gaussian mechanisms with sigma = 10, sensitivity 1, delta = 1e-5: exact, since they compose to sigma/sqrt(k)")
for k in [1, 10, 100, 1000]:
    print(f"   k = {k:4d}: exact epsilon {eps_for(10 / sqrt(k), 1e-5):7.3f}   (basic composition of k copies at delta/k each: {k * eps_for(10, 1e-5 / k):8.3f})")

# 5. DP gradient descent for logistic regression
n, d = 1000, 20
w_true = rng.normal(size=d); X = rng.normal(size=(n, d)); X /= np.maximum(1, np.linalg.norm(X, axis=1, keepdims=True) / 3)
y = (rng.random(n) < 1 / (1 + np.exp(-X @ w_true))).astype(float)
Xte = rng.normal(size=(20000, d)); Xte /= np.maximum(1, np.linalg.norm(Xte, axis=1, keepdims=True) / 3)
yte = (rng.random(20000) < 1 / (1 + np.exp(-Xte @ w_true))).astype(float)
def dp_gd(noise_mult, T=100, C=1.0, lr=1.0, seed=1):
    r = np.random.default_rng(seed); w = np.zeros(d)
    for _ in range(T):
        g = (1 / (1 + np.exp(-X @ w)) - y)[:, None] * X                     # per-example gradients
        g = g / np.maximum(1, np.linalg.norm(g, axis=1, keepdims=True) / C)  # clip each to norm C
        G = g.sum(0) + noise_mult * C * r.normal(size=d)                      # add Gaussian noise to the sum
        w -= lr * G / n
    return w
def gdp_eps(noise_mult, T, delta=1e-5):
    # T full-batch steps, each a Gaussian mechanism with sensitivity C (add/remove one person) and std noise_mult*C:
    # together mu-GDP with mu = sqrt(T) / noise_mult; convert to (eps, delta)
    return eps_for(noise_mult / sqrt(T), delta)
acc = lambda w: np.mean(((Xte @ w) > 0) == (yte > 0.5))
print("\n5. DP gradient descent, n = 1000, d = 20, 100 full-batch steps, clip C = 1, delta = 1e-5")
print(f"   non-private (no clipping, no noise): test accuracy {acc(dp_gd(0.0, C=1e9)):.4f}")
for z in [2, 5, 10, 20, 50, 100, 200]:
    print(f"   noise multiplier {z:3d}: epsilon {gdp_eps(z, 100):7.3f}   test accuracy {np.mean([acc(dp_gd(z, seed=s)) for s in range(5)]):.4f}")
print(f"   Bayes-optimal accuracy (true weights): {acc(w_true):.4f}")

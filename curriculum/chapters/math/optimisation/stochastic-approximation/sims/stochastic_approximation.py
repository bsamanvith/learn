"""Stochastic approximation: every number in the text, checked.

Run: python3 curriculum/chapters/math/optimisation/stochastic-approximation/sims/stochastic_approximation.py
"""

import numpy as np

rng = np.random.default_rng(0)

# 1. Robbins-Monro for a quantile: find theta with P(X <= theta) = 0.9 for X ~ Exp(1). Answer ln 10.
q, R, T = 0.9, 200, 20000
th = np.zeros(R)
for t in range(1, T + 1):
    X = rng.exponential(size=R)
    th -= (20.0 / (t + 100)) * ((X <= th).astype(float) - q)
print(f"1. 0.9-quantile of Exp(1) by Robbins-Monro (alpha_t = 20/(t + 100), T = {T}): mean {th.mean():.4f}, sd {th.std():.4f}; truth ln 10 = {np.log(10):.4f}")
# Asymptotic sd: alpha = c/t with c * f(theta*) > 1/2 gives variance c^2 q(1-q) / ((2 c f - 1) T), f = density at theta* = 0.1.
c, fd = 20.0, 0.1
print(f"   theory sd sqrt(c^2 q(1-q) / ((2 c f - 1) T)) = {np.sqrt(c * c * q * (1 - q) / ((2 * c * fd - 1) * T)):.4f}")

# 2. Step-size regimes on the mean of N(mu, 1): f(theta) = E[(theta - X)^2] / 2, gradient sample theta - X.
mu, R, T = 3.0, 2000, 10000
rules = {
    "constant 0.1": lambda t: 0.1,
    "1/t": lambda t: 1.0 / t,
    "t^-0.6": lambda t: t ** -0.6,
    "0.1/t (c too small)": lambda t: 0.1 / t,
    "1/t^2 (sum finite)": lambda t: 1.0 / t ** 2,
}
for name, a in rules.items():
    th = np.zeros(R); avg = np.zeros(R)
    for t in range(1, T + 1):
        X = mu + rng.normal(size=R)
        th -= a(t) * (th - X)
        avg += (th - avg) / t
    print(f"2. {name:22s}: MSE at T = {T}: last iterate {np.mean((th - mu) ** 2):.2e}, average {np.mean((avg - mu) ** 2):.2e}")
print(f"   reference: the sample mean has MSE 1/T = {1 / T:.2e}; constant step 0.1 has stationary MSE alpha/(2 - alpha) = {0.1 / 1.9:.2e}")

# 3. Slow decay when c * lambda < 1/2: alpha_t = c/t on f = lambda theta^2 / 2 with unit gradient noise.
R = 4000
for c in (0.1, 0.25, 1.0, 2.0):
    th = np.ones(R); out = {}
    for t in range(1, 100001):
        th -= (c / t) * (th + rng.normal(size=R))
        if t in (1000, 100000):
            out[t] = np.mean(th ** 2)
    slope = np.log(out[100000] / out[1000]) / np.log(100)
    print(f"3. alpha_t = {c}/t, lambda = 1: MSE {out[1000]:.2e} at t = 1e3, {out[100000]:.2e} at t = 1e5, log-log slope {slope:.2f}")

# 4. Polyak-Ruppert averaging on least squares: y = x . w* + noise, x ~ N(0, diag(1, 0.1)).
d, R, T = 2, 200, 50000
Hd = np.array([1.0, 0.1]); sig = 1.0; wst = np.array([1.0, -1.0])
opt = sig ** 2 * np.sum(1 / Hd)                  # Cramer-Rao: T * E|w_bar - w*|^2 -> sigma^2 tr(H^-1)
for name, a, avg in (("t^-0.6, last iterate", None, False), ("t^-0.6, averaged", None, True),
                     ("constant 0.2, last iterate", 0.2, False), ("constant 0.2, averaged", 0.2, True)):
    w = np.zeros((R, d)); wb = np.zeros((R, d))
    for t in range(1, T + 1):
        x = rng.normal(size=(R, d)) * np.sqrt(Hd); y = x @ wst + sig * rng.normal(size=R)
        step = a if a is not None else t ** -0.6
        w -= step * ((np.sum(x * w, 1) - y)[:, None] * x)
        wb += (w - wb) / t
    est = wb if avg else w
    print(f"4. {name:26s}: T * E|w - w*|^2 = {T * np.mean(np.sum((est - wst) ** 2, 1)):8.1f}  (optimal sigma^2 tr(H^-1) = {opt:.1f})")

# 5. TD(0) on the 5-state random walk (Sutton and Barto, Example 6.2): true values 1/6, ..., 5/6.
true = np.arange(1, 6) / 6
def td(alpha_fn, episodes, R=100):
    errs = []
    for r in range(R):
        V = np.full(5, 0.5); n = 0
        for ep in range(episodes):
            s = 2
            while True:
                n += 1
                s2 = s + (1 if rng.random() < 0.5 else -1)
                if s2 == 5:
                    V[s] += alpha_fn(n) * (1 - V[s]); break
                if s2 == -1:
                    V[s] += alpha_fn(n) * (0 - V[s]); break
                V[s] += alpha_fn(n) * (V[s2] - V[s]); s = s2
        errs.append(np.sqrt(np.mean((V - true) ** 2)))
    return np.mean(errs)
for name, fn in (("constant 0.1", lambda n: 0.1), ("constant 0.02", lambda n: 0.02), ("10/(n + 100)", lambda n: 10 / (n + 100))):
    print(f"5. TD(0) random walk, {name:14s}: RMS error after 100 episodes {td(fn, 100):.3f}, after 1000 {td(fn, 1000):.3f}")

# 6. The ODE method: SA with small steps tracks the mean ODE. Noisy gradient of f = (x^2 - 1)^2 / 4 from x0 = 0.1.
g = lambda x: x * (x * x - 1)
h = 0.01; x = 0.1; xs = []
for k in range(1000):
    x -= h * (g(x) + rng.normal()); xs.append(x)
# ODE: dx/dt = -g(x), x(0) = 0.1, solved finely.
y = 0.1; ys = []
for k in range(1000):
    for _ in range(10):
        y -= (h / 10) * g(y)
    ys.append(y)
dev = np.abs(np.array(xs) - np.array(ys))
print(f"6. SA with alpha = {h} vs ODE solution: at tau = 2, 5, 10: SA {xs[199]:.3f} {xs[499]:.3f} {xs[999]:.3f}; ODE {ys[199]:.3f} {ys[499]:.3f} {ys[999]:.3f}")


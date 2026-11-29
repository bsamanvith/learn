"""Stochastic differential equations and Itô calculus: every claim in the text, checked by simulation.

Run: python3 curriculum/chapters/math/ode/sdes-and-ito/sims/sdes_ito.py
"""

import numpy as np

rng = np.random.default_rng(0)
np.set_printoptions(precision=4, suppress=True)

# 1. Quadratic variation: sum (dW)^2 -> T, while sum |dW| blows up.
T = 1.0
for n in (100, 10_000, 1_000_000):
    dW = rng.standard_normal(n) * np.sqrt(T / n)
    print(f"1. n = {n:>9,}: sum dW^2 = {np.sum(dW ** 2):.4f}   sum |dW| = {np.sum(np.abs(dW)):.1f}")

# 2. Left-point (Itô) and midpoint (Stratonovich) sums for int_0^T W dW over 20,000 paths.
P, n = 20_000, 1_000
dW = rng.standard_normal((P, n)) * np.sqrt(T / n)
W = np.concatenate([np.zeros((P, 1)), np.cumsum(dW, 1)], 1)
ito = np.sum(W[:, :-1] * dW, 1)
strat = np.sum(0.5 * (W[:, :-1] + W[:, 1:]) * dW, 1)
WT = W[:, -1]
print("2. Ito sum vs (W_T^2 - T)/2: mean abs diff =", f"{np.mean(np.abs(ito - (WT ** 2 - T) / 2)):.4f}", "(exactly (T - sum dW^2)/2),",
      "  mean of Ito sum =", f"{ito.mean():.4f}", "(martingale: 0)")
print("   Stratonovich sum vs W_T^2/2: max abs diff =", f"{np.max(np.abs(strat - WT ** 2 / 2)):.1e}", "  mean =", f"{strat.mean():.4f}", "(T/2 = 0.5)")
print("   Ito isometry: E[(int W dW)^2] =", f"{np.mean(ito ** 2):.4f}", " vs int_0^T E[W_t^2] dt = T^2/2 =", T ** 2 / 2)

# 3. Ornstein-Uhlenbeck dX = -theta X dt + sigma dW by Euler-Maruyama: the tour lab's defaults.
theta, sigma, x0, dt, tq = 1.0, 1.0, 2.0, 0.01, 1.5
P = 200_000
X = np.full(P, x0)
for _ in range(round(tq / dt)):
    X = X - theta * X * dt + sigma * np.sqrt(dt) * rng.standard_normal(P)
m_ex, v_ex = x0 * np.exp(-theta * tq), sigma ** 2 * (1 - np.exp(-2 * theta * tq)) / (2 * theta)
print(f"3. OU at t = {tq}: mean {X.mean():.4f} (exact {m_ex:.4f}), variance {X.var():.4f} (exact {v_ex:.4f}); stationary variance sigma^2/2theta = {sigma**2/(2*theta)}")

# 4. Geometric Brownian motion: exact solution, mean and median.
mu, s, S0, T = 0.1, 0.4, 1.0, 1.0
Wt = rng.standard_normal(200_000) * np.sqrt(T)
ST = S0 * np.exp((mu - s ** 2 / 2) * T + s * Wt)
print(f"4. GBM: E[S_T] = {ST.mean():.4f} (S0 e^(mu T) = {np.exp(mu * T):.4f}), median = {np.median(ST):.4f} (S0 e^((mu - s^2/2) T) = {np.exp((mu - s**2/2) * T):.4f})")

# 5. Strong order 1/2 and weak order 1 of Euler-Maruyama on GBM, against the exact solution on the same path.
P, nmax = 20_000, 2 ** 10
dWf = rng.standard_normal((P, nmax)) * np.sqrt(T / nmax)
exact = S0 * np.exp((mu - s ** 2 / 2) * T + s * dWf.sum(1))
print("5. Euler-Maruyama on GBM (mu = 0.1, sigma = 0.4):")
for k in (4, 6, 8, 10):
    n = 2 ** k; h = T / n; dWc = dWf.reshape(P, n, nmax // n).sum(2); Y = np.full(P, S0)
    for j in range(n): Y = Y + mu * Y * h + s * Y * dWc[:, j]
    weak = abs(S0 * (1 + mu * h) ** n - np.exp(mu * T))           # E of the EM scheme is exactly (1 + mu h)^n
    print(f"   h = 1/{n:<5}: strong error E|Y - S_T| = {np.mean(np.abs(Y - exact)):.5f}   weak error |E Y - E S_T| = {weak:.2e}")

# 6. The variance-preserving SDE dX = -beta/2 X dt + sqrt(beta) dW keeps unit variance and forgets x0.
beta, x0, t = 2.0, 3.0, 1.5
P = 200_000
a = np.exp(-beta * t / 2)
X = np.full(P, x0)
for _ in range(1500):
    X = X - beta / 2 * X * 0.001 + np.sqrt(beta * 0.001) * rng.standard_normal(P)
print(f"6. VP-SDE from x0 = 3 at t = 1.5: mean {X.mean():.4f} (x0 e^(-beta t/2) = {x0 * a:.4f}), var {X.var():.4f} (1 - e^(-beta t) = {1 - a**2:.4f})")

# 7. Probability-flow ODE for OU from N(2, 0.25): x' = -theta x - sigma^2/2 * score, score = -(x - m_t)/v_t.
m0, v0 = 2.0, 0.25
m = lambda t: m0 * np.exp(-theta * t)
v = lambda t: v0 * np.exp(-2 * theta * t) + sigma ** 2 * (1 - np.exp(-2 * theta * t)) / (2 * theta)
Z = m0 + np.sqrt(v0) * rng.standard_normal(P); t = 0.0; h = 0.001
for _ in range(1500):
    Z = Z + h * (-theta * Z + sigma ** 2 / 2 * (Z - m(t)) / v(t)); t += h
print(f"7. probability-flow ODE at t = 1.5: mean {Z.mean():.4f}, var {Z.var():.4f}; the SDE's marginal is N({m(1.5):.4f}, {v(1.5):.4f})")

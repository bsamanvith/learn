"""Numbers for the probability-for-ML tour and exercises PM.7-15 (code/probability-for-ml.py covers the text).

Run: python3 sims/probability_for_ml.py
"""
import math
import numpy as np

rng = np.random.default_rng(3)

print("1. Minibatch gradients for least squares: N = 100,000 examples, one weight")
N = 100_000
x = rng.normal(size=N); y = 2 * x + rng.normal(0, 1, N); w = 0.5
g = (w * x - y) * x               # per-example gradient of (1/2)(wx - y)^2
G, s2 = g.mean(), g.var()
print(f"  full gradient {G:.4f}; per-example gradient sd {math.sqrt(s2):.4f}")
for B in [1, 16, 64, 1024]:
    est = np.array([g[rng.choice(N, B, replace=False)].mean() for _ in range(4000)])
    pred = s2 / B * (N - B) / (N - 1)
    print(f"  B = {B:>5}: mean {est.mean():.4f}, sd {est.std():.4f}, predicted sd {math.sqrt(pred):.4f}")

print("\n2. Gaussian conditioning, unit variances, correlation rho")
for rho in [0.5, 0.8, 0.95]:
    print(f"  rho = {rho}: x2 | x1 = 1.5 ~ N({rho * 1.5:.3f}, {1 - rho ** 2:.4f}); variance explained rho^2 = {rho ** 2:.4f}")
S = np.array([[4.0, 2.0], [2.0, 3.0]])
m = S[1, 0] / S[0, 0] * 2.0; v = S[1, 1] - S[1, 0] ** 2 / S[0, 0]
print(f"  PM.10 Sigma = [[4, 2], [2, 3]], x1 = 2: mean {m:.3f}, var {v:.3f}; precision Lambda = {np.linalg.inv(S).round(4).tolist()}, 1/Lambda_22 = {1 / np.linalg.inv(S)[1, 1]:.3f}")
X = rng.multivariate_normal([0, 0], S, 2_000_000); sel = np.abs(X[:, 0] - 2) < 0.02
print(f"  simulated near x1 = 2: mean {X[sel, 1].mean():.3f}, var {X[sel, 1].var():.3f}")

print("\n3. Exercises")
elog = (3 * math.log(3) - 3 - (1 * math.log(1) - 1)) / 2
print(f"  PM.8 X ~ U(1, 3): E[log X] = {elog:.4f} < log E[X] = {math.log(2):.4f}")
print(f"  PM.9 mixture variance: E[Var] 1 + Var[E] 16*0.3*0.7 = {1 + 16 * 0.21:.2f}; simulated", end=" ")
z = rng.random(1_000_000) < 0.3; yy = rng.normal(np.where(z, 4, 0), 1); print(f"{yy.var():.3f}")
N, B = 1_000_000, 64
print(f"  PM.7 finite-population factor (N - B)/(N - 1) for N = 1e6, B = 64: {(N - B) / (N - 1):.6f}")
for n in [1, 5, 30]:
    print(f"  PM.14 skewness of the mean of {n} Exp(1): 2/sqrt(n) = {2 / math.sqrt(n):.3f}")
# PM.12: X ~ N(0,1), S random sign, Y = S X: both N(0, 1), uncorrelated, not independent
X1 = rng.normal(size=1_000_000); Sg = rng.choice([-1, 1], 1_000_000); Y1 = Sg * X1
print(f"  PM.12 corr(X, SX) {np.corrcoef(X1, Y1)[0, 1]:.4f}; corr(X^2, (SX)^2) {np.corrcoef(X1 ** 2, Y1 ** 2)[0, 1]:.4f}; P(X + SX = 0) {np.mean(X1 + Y1 == 0):.3f}")
# PM.11 lognormal: Y = e^X, X ~ N(0,1): mean e^{1/2}
print(f"  PM.11 E[e^X] = e^0.5 = {math.exp(0.5):.4f}; simulated {np.exp(X1).mean():.4f}; median 1")

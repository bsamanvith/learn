"""Likelihood and maximum likelihood: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/likelihood/sims/likelihood.py
"""

import math
import numpy as np
from scipy import stats, optimize

rng = np.random.default_rng(0)

print("1. Hook: German tanks, serial numbers 19, 40, 42, 60")
s = np.array([19, 40, 42, 60]); k, m = len(s), s.max()
print(f"  MLE N = {m}; unbiased m(1 + 1/k) - 1 = {m * (1 + 1 / k) - 1:.0f}")
# Simulate both estimators for N = 250, k = 4.
N, R = 250, 200_000
draws = np.array([rng.choice(N, k, replace=False) + 1 for _ in range(R)])
mx = draws.max(1)
for name, est in [("MLE max", mx), ("unbiased", mx * (1 + 1 / k) - 1)]:
    print(f"  N = {N}, k = {k}: {name} mean {est.mean():.1f}, sd {est.std():.1f}, RMSE {np.sqrt(np.mean((est - N) ** 2)):.1f}")
print(f"  P(max = N) = k/N = {k / N:.3f}; likelihood of N >= m is 1/C(N,k), decreasing in N")

print("\n2. Coin: 7 heads in 10, and 70 in 100")
for h, n in [(7, 10), (70, 100), (6, 8)]:
    p = h / n; se = math.sqrt(p * (1 - p) / n)
    print(f"  {h}/{n}: p_hat {p:.3f}, se {se:.4f}, Wald 95% ({p - 1.96 * se:.3f}, {p + 1.96 * se:.3f})")
# Likelihood-ratio interval for 7/10
h, n = 7, 10
ll = lambda p: h * math.log(p) + (n - h) * math.log(1 - p)
lmax = ll(0.7); cut = stats.chi2.ppf(0.95, 1) / 2
lo = optimize.brentq(lambda p: ll(p) - lmax + cut, 1e-6, 0.7); hi = optimize.brentq(lambda p: ll(p) - lmax + cut, 0.7, 1 - 1e-9)
print(f"  7/10 likelihood-ratio 95% interval ({lo:.3f}, {hi:.3f}); log 0.7^1000 = {1000 * math.log(0.7):.1f}")

print("\n3. Poisson counts: 3, 5, 2, 4, 6, 1, 4, 3, 5, 7")
x = np.array([3, 5, 2, 4, 6, 1, 4, 3, 5, 7]); lam = x.mean()
print(f"  lambda_hat {lam:.2f}, Fisher info per obs 1/lambda, se sqrt(lambda/n) = {math.sqrt(lam / len(x)):.4f}")
print(f"  95% Wald ({lam - 1.96 * math.sqrt(lam / len(x)):.3f}, {lam + 1.96 * math.sqrt(lam / len(x)):.3f})")

print("\n4. Exponential MLE 1/xbar: bias and asymptotic normality, lambda = 2")
for n in [5, 20, 100, 1000]:
    xs = rng.exponential(1 / 2, (100_000, n)); lh = 1 / xs.mean(1)
    print(f"  n={n}: mean {lh.mean():.4f} (exact n lambda/(n-1) = {n * 2 / (n - 1) if n > 1 else float('inf'):.4f}), sd*sqrt(n) {lh.std() * math.sqrt(n):.4f} (CR: lambda = 2)")

print("\n5. Score identities for a Bernoulli(0.3) observation")
p = 0.3
score = lambda xx: xx / p - (1 - xx) / (1 - p)
print(f"  E score = {p * score(1) + (1 - p) * score(0):.4f}; Var score = {p * score(1) ** 2 + (1 - p) * score(0) ** 2:.4f}; 1/(p(1-p)) = {1 / (p * (1 - p)):.4f}")

print("\n6. MLE = minimum cross-entropy: empirical distribution of a die")
counts = np.array([12, 9, 11, 8, 10, 30]); emp = counts / counts.sum()
H = -(emp * np.log(emp)).sum()
print(f"  MLE probs {emp.round(3)}; minimum NLL per roll = H(empirical) = {H:.4f} nats; uniform model NLL {math.log(6):.4f}")

print("\n7. Separable logistic regression: NLL keeps falling as |w| grows")
xx = np.array([-2, -1, -0.5, 0.5, 1, 2.0]); yy = (xx > 0).astype(float)
for w in [1, 2, 5, 10, 50]:
    nll = np.sum(np.logaddexp(0, -w * xx * (2 * yy - 1)))  # stable log(1 + e^-margin)
    print(f"  w = {w}: NLL {nll:.3e}")

print("\n8. Gaussian mixture degeneracy: put a component of width s on one data point")
d = np.array([-1.2, 0.3, 0.8, 1.9, 2.5])
for sgm in [1, 0.1, 0.01, 0.001]:
    dens = 0.5 * stats.norm.pdf(d, d.mean(), d.std()) + 0.5 * stats.norm.pdf(d, d[0], sgm)
    print(f"  sigma2 = {sgm}: log-likelihood {np.log(dens).sum():.2f}")

print("\n9. Gaussian MLE of variance is biased: E sigma_hat^2 = (n-1)/n sigma^2")
xs = rng.normal(0, 1, (200_000, 5))
print(f"  n=5: mean of sigma_hat^2 = {xs.var(1).mean():.4f} (theory 0.8)")

print("\n10. Exercises")
print(f"  L.2 Geometric: 10 waits 3,1,4,2,6,1,1,3,2,7 -> p_hat = 1/mean = {1 / np.mean([3, 1, 4, 2, 6, 1, 1, 3, 2, 7]):.4f}")
# L.5 Fisher info of N(mu, sigma^2) in sigma: 2/sigma^2
# L.7 Laplace location MLE = median
w = np.array([1.1, 2.0, 2.3, 2.9, 9.5])
print(f"  L.7 Laplace: median {np.median(w)}, mean {w.mean():.2f}")
# L.12 misspecified: fit exponential to Gamma(2,1) data -> lambda* = 1/E X = 0.5
g = rng.gamma(2, 1, 1_000_000); print(f"  L.12 exponential fit to Gamma(2,1): lambda_hat {1 / g.mean():.4f}")
# L.13 sandwich variance for misspecified exponential: Var(1/xbar) approx lambda*^4 Var X / n
n = 50; sims = 1 / rng.gamma(2, 1, (100_000, n)).mean(1)
print(f"  L.13 n=50: simulated sd of lambda_hat {sims.std():.4f}; model-based sqrt(lambda^2/n) = {0.5 / math.sqrt(n):.4f}; sandwich sqrt(lambda^4 Var X / n) = {math.sqrt(0.5 ** 4 * 2 / n):.4f}")
# L.15 bits per token
print(f"  L.15 cross-entropy 2.1 nats/token = {2.1 / math.log(2):.3f} bits, perplexity {math.exp(2.1):.2f}")

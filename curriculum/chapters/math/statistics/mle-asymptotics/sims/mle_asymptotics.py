"""Asymptotics of maximum likelihood and the delta method. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/mle-asymptotics/sims/mle_asymptotics.py
"""

import numpy as np
from scipy import stats

rng = np.random.default_rng(7)
z = stats.norm.ppf(0.975)


def bernoulli_coverage(n, p):
    """Exact coverage of the Wald interval for p, and of the delta-method interval on the log-odds scale."""
    k = np.arange(n + 1); w = stats.binom.pmf(k, n, p); ph = k / n
    wald = np.abs(ph - p) <= z * np.sqrt(ph * (1 - ph) / n)
    inner = (k > 0) & (k < n)
    logit = np.zeros(n + 1, bool)
    pk = ph[inner]
    logit[inner] = np.abs(np.log(pk / (1 - pk)) - np.log(p / (1 - p))) <= z / np.sqrt(n * pk * (1 - pk))
    score = np.abs(ph - p) <= z * np.sqrt(p * (1 - p) / n)          # Wilson
    return w @ wald, w @ logit, w @ score


print("1. Hook: n = 30, p = 0.1")
cw, cl, cs = bernoulli_coverage(30, 0.1)
print(f"   Wald coverage {cw:.3f}, log-odds delta coverage {cl:.3f}, Wilson (score) {cs:.3f}")
print(f"   P(no successes) = {0.9**30:.3f}")
for n in (30, 100, 1000):
    print(f"   n = {n}: Wald {bernoulli_coverage(n, 0.1)[0]:.3f}, log-odds {bernoulli_coverage(n, 0.1)[1]:.3f}")

print("\n2. Consistency: average log-likelihood -> -KL + const (Bernoulli, p0 = 0.3)")
p0 = 0.3
for q in (0.2, 0.3, 0.4):
    kl = p0 * np.log(p0 / q) + (1 - p0) * np.log((1 - p0) / (1 - q))
    print(f"   KL(0.3 || {q}) = {kl:.4f}")

print("\n3. Worked (a): exponential lifetimes, n = 25, mean 4.0")
n, xb = 25, 4.0; lam = 1 / xb; se = lam / np.sqrt(n)
print(f"   lambda_hat = {lam:.3f}, SE = {se:.3f}, Wald ({lam - z*se:.3f}, {lam + z*se:.3f})")
lo, hi = lam * np.exp(-z / np.sqrt(n)), lam * np.exp(z / np.sqrt(n))
print(f"   log-scale ({lo:.3f}, {hi:.3f})")
S = n * xb
print(f"   exact chi2 ({stats.chi2.ppf(.025, 2*n)/(2*S):.3f}, {stats.chi2.ppf(.975, 2*n)/(2*S):.3f})")
print(f"   E lambda_hat / lambda = n/(n-1) = {n/(n-1):.4f}")

print("\n4. Worked (b): odds from 60 successes in 200")
n, k = 200, 60; p = k / n; sep = np.sqrt(p * (1 - p) / n)
print(f"   p = {p}, SE(p) = {sep:.4f}, odds = {p/(1-p):.4f}, g' = {1/(1-p)**2:.3f}, SE(odds) = {sep/(1-p)**2:.4f}")
sel = 1 / np.sqrt(n * p * (1 - p)); lg = np.log(p / (1 - p))
print(f"   log-odds = {lg:.4f}, SE = {sel:.4f}; odds CI via log scale ({np.exp(lg - z*sel):.3f}, {np.exp(lg + z*sel):.3f})")
o = p / (1 - p); so = sep / (1 - p) ** 2
print(f"   odds CI direct ({o - z*so:.3f}, {o + z*so:.3f})")

print("\n5. Worked (c): 90th percentile of a normal, n = 50, sigma = 10")
c = stats.norm.ppf(0.9); n, s = 50, 10.0
print(f"   z_0.9 = {c:.4f}; variance factor 1 + c^2/2 = {1 + c**2/2:.4f}; SE = {s*np.sqrt((1 + c**2/2)/n):.3f}")
reps = 200000
X = rng.normal(0, s, (reps // 10, n))
q = X.mean(1) + c * X.std(1)
print(f"   simulated SD of q_hat ({reps//10} reps) = {q.std():.3f}")

print("\n6. Worked (d) and scene 2: Poisson model, overdispersed counts")
for d in (1, 2, 2.5, 3, 5):
    print(f"   variance/mean = {d}: model-based coverage {2*stats.norm.cdf(z/np.sqrt(d)) - 1:.3f}")
n, m, v = 100, 4.0, 10.0
print(f"   n = 100, mean 4, var 10: model SE {np.sqrt(m/n):.3f}, sandwich SE {np.sqrt(v/n):.3f}")
# simulate negative binomial counts with mean 4, variance 10: r = m^2/(v - m)
r = m * m / (v - m)
lamb = rng.gamma(r, m / r, (20000, n)); x = rng.poisson(lamb)
xbar = x.mean(1); sd = x.std(1, ddof=0)
cov_model = np.mean(np.abs(xbar - m) <= z * np.sqrt(xbar / n))
cov_sand = np.mean(np.abs(xbar - m) <= z * sd / np.sqrt(n))
print(f"   simulated: SD(xbar) {xbar.std():.3f}, model coverage {cov_model:.3f}, sandwich coverage {cov_sand:.3f}")

print("\n7. Faded example: geometric, n = 40, mean 5")
n, xb = 40, 5.0; p = 1 / xb; sep = np.sqrt(p * p * (1 - p) / n)
print(f"   p_hat = {p}, I(p) = {1/(p*p*(1-p)):.2f}, SE = {sep:.4f}, SE(1/p) via delta = {sep/p**2:.4f}")
print(f"   direct SE of xbar = {np.sqrt((1-p)/p**2/n):.4f}")

print("\n8. Neyman-Scott: pairs with their own means, sigma^2 = 1")
for npairs in (10, 100, 10000):
    mu = rng.normal(0, 5, npairs); x = mu[:, None] + rng.normal(0, 1, (npairs, 2))
    s2 = np.mean((x - x.mean(1, keepdims=True)) ** 2)
    print(f"   {npairs} pairs: MLE sigma^2 = {s2:.3f}  (-> 1/2)")

print("\n9. Hodges' estimator risk at theta = 1/n^(1/4)")
for n in (100, 10000):
    t = n ** -0.25; xb = rng.normal(t, 1 / np.sqrt(n), 200000)
    h = np.where(np.abs(xb) >= n ** -0.25, xb, 0.0)
    print(f"   n = {n}: n * MSE(Hodges) = {n*np.mean((h - t)**2):.2f}  vs n * MSE(mean) = 1")

print("\n10. Simulation: sqrt(n)(lambda_hat - lambda) for exponential, lambda = 1")
for n in (5, 20, 100):
    S = rng.gamma(n, 1, 200000); lh = n / S; zz = np.sqrt(n) * (lh - 1)
    print(f"   n = {n}: mean {zz.mean():.3f}, var {zz.var():.3f} (-> 1), skew {stats.skew(zz):.2f}; log scale skew {stats.skew(np.log(lh)):.2f}")

"""Populations, samples and sampling distributions: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/sampling-distributions/sims/sampling_distributions.py
"""

import numpy as np
from scipy import stats

rng = np.random.default_rng(1)

print("1. Hook: mean of 25 exponential(1) waiting times. P(mean > 1.4)?")
n = 25
exact = stats.gamma(a=n, scale=1 / n).sf(1.4)
clt = stats.norm(1, 1 / np.sqrt(n)).sf(1.4)
sim = (rng.exponential(1, (400000, n)).mean(1) > 1.4).mean()
print(f"   exact Gamma(25, rate 25): {exact:.4f}  CLT: {clt:.4f}  simulated: {sim:.4f}")
print(f"   P(mean < 0.6): exact {stats.gamma(a=n, scale=1/n).cdf(0.6):.4f}  CLT {stats.norm(1, 0.2).cdf(0.6):.4f}")

print("\n2. Polls: SE of a proportion, and the finite population correction")
p, n = 0.52, 1000
se = np.sqrt(p * (1 - p) / n); print(f"   SE = {se:.4f}, 95% half-width {1.96*se:.4f}")
N = 5000; fpc = np.sqrt((N - n) / (N - 1)); print(f"   town of 5000: FPC {fpc:.4f}, SE {se*fpc:.4f}")
# Check the FPC by simulation: population of 5000 with 52% yes.
pop = np.zeros(N); pop[: int(0.52 * N)] = 1
means = np.array([rng.choice(pop, n, replace=False).mean() for _ in range(20000)])
print(f"   simulated SD without replacement {means.std():.4f}")

print("\n3. Chi-square interval for a variance: n = 10, s^2 = 4")
n, s2 = 10, 4.0
lo, hi = stats.chi2.ppf([0.025, 0.975], n - 1)
print(f"   chi2_9 quantiles {lo:.3f}, {hi:.3f};  CI for sigma^2: ({(n-1)*s2/hi:.3f}, {(n-1)*s2/lo:.3f})  for sigma: ({np.sqrt((n-1)*s2/hi):.3f}, {np.sqrt((n-1)*s2/lo):.3f})")

print("\n4. Delta method: SE of the log-odds at p = 0.2, n = 400")
p, n = 0.2, 400
print(f"   SE(p) {np.sqrt(p*(1-p)/n):.4f}; SE(logit) = 1/sqrt(n p (1-p)) = {1/np.sqrt(n*p*(1-p)):.4f}")
ph = rng.binomial(n, p, 200000) / n; lg = np.log(ph / (1 - ph))
print(f"   simulated SD of logit(p-hat) {lg.std():.4f}")

print("\n5. Moments and quantiles of chi2, t, F")
for k in [1, 4, 9]:
    print(f"   chi2_{k}: mean {stats.chi2.mean(k)}, var {stats.chi2.var(k)}")
for v in [1, 2, 5, 30, 1000]:
    print(f"   t_{v}: 97.5% point {stats.t.ppf(0.975, v):.3f}  P(|T|>1.96) {2*stats.t.sf(1.96, v):.4f}  var {stats.t.var(v) if v > 2 else 'inf'}")
print(f"   t_5^2 vs F_1,5 97.5%^2 = {stats.t.ppf(0.975,5)**2:.4f}, F_1,5 95% = {stats.f.ppf(0.95,1,5):.4f}")
print(f"   F_3,20 95% point {stats.f.ppf(0.95, 3, 20):.3f}")

print("\n6. Independence of mean and S^2 for Gaussian, not for exponential (correlation over 200k samples, n = 5)")
for name, X in [("normal", rng.standard_normal((200000, 5))), ("exponential", rng.exponential(1, (200000, 5)))]:
    print(f"   {name}: corr(mean, S^2) = {np.corrcoef(X.mean(1), X.var(1, ddof=1))[0, 1]:.3f}")

print("\n7. (n-1)S^2/sigma^2 ~ chi2_{n-1}: coverage of the 95% variance interval, n = 20")
def cover(draw, sig2, n=20, R=100000):
    X = draw((R, n)); s2 = X.var(1, ddof=1); lo, hi = stats.chi2.ppf([0.025, 0.975], n - 1)
    return np.mean(((n - 1) * s2 / hi <= sig2) & (sig2 <= (n - 1) * s2 / lo))
print(f"   normal: {cover(rng.standard_normal, 1):.3f}")
print(f"   uniform (excess kurtosis -1.2): {cover(lambda s: rng.uniform(-1, 1, s), 1/3):.3f}")
print(f"   exponential (excess kurtosis 6): {cover(lambda s: rng.exponential(1, s), 1):.3f}")
print(f"   t_5 (excess kurtosis 6): {cover(lambda s: rng.standard_t(5, s), 5/3):.3f}")
print("   t-interval for the mean, exponential data, n = 20:", end=" ")
X = rng.exponential(1, (100000, 20)); m = X.mean(1); s = X.std(1, ddof=1); q = stats.t.ppf(0.975, 19)
print(f"{np.mean(np.abs(m - 1) <= q * s / np.sqrt(20)):.3f}")

print("\n8. Var(S^2) = sigma^4 (2/(n-1) + kappa/n)")
for name, draw, s2, kap in [("normal", rng.standard_normal, 1, 0), ("exponential", lambda s: rng.exponential(1, s), 1, 6)]:
    X = draw((400000, 10)); v = X.var(1, ddof=1).var()
    print(f"   {name}, n=10: simulated {v:.4f}, formula {s2**2*(2/9 + kap/10):.4f}")

print("\n9. SE of the median of N(0,1), n = 100: sqrt(pi/2)/sqrt(n) =", round(np.sqrt(np.pi / 2) / 10, 4),
      " simulated", round(np.median(rng.standard_normal((100000, 100)), 1).std(), 4))

print("\n10. Exercises")
print(f"   SD.3 n for SE(p) <= 0.01 at p = 0.5: {0.25/0.0001:.0f}")
print(f"   SD.5 P(chi2_10 > 18.31) = {stats.chi2.sf(18.31, 10):.4f}; P(t_10 > 2.228) = {stats.t.sf(2.228, 10):.4f}")
print(f"   SD.8 Var of mean of sample of 4 w/o replacement from {{1,2,3,4,5}}: sigma^2 = {np.var([1,2,3,4,5])}, var = {np.var([1,2,3,4,5])/4*(5-4)/(5-1)}")
import itertools
mm = [np.mean(c) for c in itertools.combinations([1, 2, 3, 4, 5], 4)]; print("      enumerated:", np.var(mm))
print(f"   faded: t_7 97.5% {stats.t.ppf(0.975, 7):.3f}, SE {1.6/np.sqrt(8):.3f}, half-widths {stats.t.ppf(0.975,7)*1.6/np.sqrt(8):.3f} / {1.96*1.6/np.sqrt(8):.3f}, P(|t_7|>1.96) {2*stats.t.sf(1.96,7):.4f}")
print(f"   SD.6 exponential var(S^2) n=20: 2/19 + 6/20 = {2/19 + 6/20:.4f}; normal {2/19:.4f}")
print(f"   SD.9 F_4,10 95% {stats.f.ppf(0.95, 4, 10):.3f}")

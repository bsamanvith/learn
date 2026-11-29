"""Every number in the bootstrap chapter and its exercises.

Run: python3 sims/bootstrap.py
"""
import math
import numpy as np
from scipy import stats

rng = np.random.default_rng(7)

print("1. How many distinct points does a bootstrap sample contain?")
for n in [5, 20, 100, 10000]:
    print(f"  n = {n}: expected fraction distinct 1 - (1 - 1/n)^n = {1 - (1 - 1/n)**n:.4f}")
print(f"  limit 1 - 1/e = {1 - math.exp(-1):.4f}")

print("\n2. Efron's law-school data: correlation of LSAT and GPA (15 schools)")
lsat = np.array([576, 635, 558, 578, 666, 580, 555, 661, 651, 605, 653, 575, 545, 572, 594])
gpa = np.array([3.39, 3.30, 2.81, 3.03, 3.44, 3.07, 3.00, 3.43, 3.36, 3.13, 3.12, 2.74, 2.76, 2.88, 2.96])
r = np.corrcoef(lsat, gpa)[0, 1]
B = 20000
idx = rng.integers(0, 15, (B, 15))
rs = np.array([np.corrcoef(lsat[i], gpa[i])[0, 1] for i in idx])
rs = rs[np.isfinite(rs)]
se = rs.std(ddof=1)
lo, hi = np.percentile(rs, [2.5, 97.5])
print(f"  r = {r:.4f}; bootstrap SE (B = {B}) = {se:.4f}; normal-theory SE (1 - r^2)/sqrt(n - 3) = {(1 - r*r)/math.sqrt(12):.4f}")
print(f"  percentile 95% interval [{lo:.3f}, {hi:.3f}]; normal interval r +- 1.96 SE = [{r - 1.96*se:.3f}, {r + 1.96*se:.3f}]")
z = np.arctanh(r); print(f"  Fisher-z interval: [{np.tanh(z - 1.96/math.sqrt(12)):.3f}, {np.tanh(z + 1.96/math.sqrt(12)):.3f}]")
print(f"  bootstrap bias estimate mean(r*) - r = {rs.mean() - r:+.4f}")
for b in [25, 200, 2000]:
    ses = [rs[rng.integers(0, len(rs), b)].std(ddof=1) for _ in range(400)]
    print(f"    SE from B = {b}: sd across repeats {np.std(ses):.4f}")

print("\n3. Bootstrap SE of a median: n = 25 from an exponential(1)")
x = rng.exponential(1, 25)
med = np.median(x)
bm = np.median(x[rng.integers(0, 25, (10000, 25))], axis=1)
true_sd = np.std([np.median(rng.exponential(1, 25)) for _ in range(20000)])
print(f"  sample median {med:.4f}; bootstrap SE {bm.std(ddof=1):.4f}; true sd of the median (simulation) {true_sd:.4f}")
print(f"  asymptotic 1/(2 f(m) sqrt n) with f(m) = 1/2: {1/(2*0.5*5):.4f}")

print("\n4. Coverage of nominal 95% intervals for the mean, exponential(1) data")


def coverage(n, reps=2000, B=1000):
    cov = {"normal t": 0, "percentile": 0, "basic": 0, "bootstrap-t": 0}
    for _ in range(reps):
        x = rng.exponential(1, n); m = x.mean(); s = x.std(ddof=1)
        t = stats.t.ppf(0.975, n - 1)
        cov["normal t"] += (m - t * s / math.sqrt(n) <= 1 <= m + t * s / math.sqrt(n))
        xb = x[rng.integers(0, n, (B, n))]; mb = xb.mean(1); sb = xb.std(1, ddof=1)
        lo, hi = np.percentile(mb, [2.5, 97.5])
        cov["percentile"] += (lo <= 1 <= hi)
        cov["basic"] += (2 * m - hi <= 1 <= 2 * m - lo)
        tb = (mb - m) / (sb / math.sqrt(n))
        tl, th = np.percentile(tb, [2.5, 97.5])
        cov["bootstrap-t"] += (m - th * s / math.sqrt(n) <= 1 <= m - tl * s / math.sqrt(n))
    return {k: v / reps for k, v in cov.items()}


for n in [10, 40]:
    c = coverage(n)
    print(f"  n = {n}: " + ", ".join(f"{k} {v:.3f}" for k, v in c.items()))

print("\n5. Failure: the maximum of a uniform sample")
n = 50
x = rng.uniform(0, 1, n); mx = x.max()
bmax = x[rng.integers(0, n, (20000, n))].max(1)
print(f"  P(bootstrap max = sample max) = {np.mean(bmax == mx):.4f}; theory 1 - (1 - 1/n)^n = {1 - (1 - 1/n)**n:.4f}")
print(f"  true distribution of n(1 - max) is about Exp(1): P(n(1-max) = 0) = 0, but bootstrap n(max - max*) has an atom of {np.mean(bmax == mx):.3f} at 0")

print("\n6. Failure: the mean of a heavy-tailed sample (Pareto alpha = 1.5, infinite variance)")
a = 1.5; n = 100
cov = 0; reps = 2000; tm = a / (a - 1)
for _ in range(reps):
    x = (1 - rng.random(n)) ** (-1 / a)
    mb = x[rng.integers(0, n, (500, n))].mean(1)
    lo, hi = np.percentile(mb, [2.5, 97.5])
    cov += (lo <= tm <= hi)
print(f"  true mean {tm}; percentile-interval coverage at n = {n}: {cov / reps:.3f} (nominal 0.95)")

print("\n7. Parametric vs nonparametric bootstrap, and the jackknife, for the law-school correlation")
mu = np.array([lsat.mean(), gpa.mean()]); Sig = np.cov(lsat, gpa)
pb = []
for _ in range(10000):
    s = rng.multivariate_normal(mu, Sig, 15); pb.append(np.corrcoef(s[:, 0], s[:, 1])[0, 1])
print(f"  parametric (bivariate normal) bootstrap SE {np.std(pb, ddof=1):.4f}")
jk = np.array([np.corrcoef(np.delete(lsat, i), np.delete(gpa, i))[0, 1] for i in range(15)])
print(f"  jackknife SE {math.sqrt(14/15*((jk - jk.mean())**2).sum()):.4f}")

print("\n8. Bagging: out-of-bag fraction")
print(f"  each point is out of bag with probability (1 - 1/n)^n -> 1/e = {math.exp(-1):.4f}")

print("\n9. Exercises")
# BS.2 exact number of distinct bootstrap samples for n = 3 and n = 10
print(f"  BS.2 distinct bootstrap samples (multisets) n=3: {math.comb(5,3)}, n=10: {math.comb(19,10):,}")
# BS.3 P(a given point not chosen), n=10
print(f"  BS.3 n = 10: P(point absent) = {(0.9)**10:.4f}; expected distinct = {10*(1-0.9**10):.3f}")
# BS.4 bootstrap variance of the mean = (n-1)/n s^2 / n
x = np.array([2.1, 3.4, 1.9, 5.6, 4.2, 3.3, 2.8, 6.1])
n = len(x); exact = x.var(ddof=0) / n
mb = x[rng.integers(0, n, (200000, n))].mean(1)
print(f"  BS.4 data {x.tolist()}: exact bootstrap var of mean = sigma_hat^2/n = {exact:.5f}; simulated {mb.var():.5f}; usual s^2/n = {x.var(ddof=1)/n:.5f}")
# BS.9 block bootstrap for AR(1) mean
phi = 0.7; n = 200
xs = np.zeros(n)
for t in range(1, n): xs[t] = phi * xs[t - 1] + rng.normal()
iid_se = xs[rng.integers(0, n, (4000, n))].mean(1).std()
bl = 20; nb = n // bl
starts = rng.integers(0, n - bl + 1, (4000, nb))
blk = np.array([np.concatenate([xs[s:s + bl] for s in row]).mean() for row in starts])
true_se = math.sqrt(1 / (1 - phi**2) * (1 + phi) / (1 - phi) / n)
print(f"  BS.9 AR(1) phi = 0.7, n = 200: iid bootstrap SE {iid_se:.4f}, moving-block (length 20) SE {blk.std():.4f}, asymptotic true SE {true_se:.4f}")
# BS.3 exact bootstrap distribution for data {1, 2, 6}
import itertools
from fractions import Fraction as Fr
d = [1, 2, 6]
res = list(itertools.product(d, repeat=3))
meds = [sorted(r)[1] for r in res]
means = [Fr(sum(r), 3) for r in res]
mu_ = sum(means) / 27
print(f"  BS.3 data (1, 2, 6): exact bootstrap var of mean = {sum((m - mu_)**2 for m in means)/27} ; median distribution "
      + ", ".join(f"P({v}) = {Fr(meds.count(v), 27)}" for v in d))
# BS.4 bias-corrected plug-in variance
print("  BS.4 E*[sigma_hat^2*] = (n-1)/n sigma_hat^2, bias-corrected (n+1)/n sigma_hat^2 vs unbiased n/(n-1) sigma_hat^2")
# BS.15 BCa coverage for the mean of exponential data
from scipy.stats import norm


def bca_cover(n, reps=2000, B=1000):
    c = 0
    for _ in range(reps):
        x = rng.exponential(1, n); m = x.mean()
        mb = x[rng.integers(0, n, (B, n))].mean(1)
        z0 = norm.ppf(np.clip(np.mean(mb < m), 1e-6, 1 - 1e-6))
        jk = (x.sum() - x) / (n - 1); dj = jk.mean() - jk
        acc = (dj ** 3).sum() / (6 * ((dj ** 2).sum()) ** 1.5)
        lv = [norm.cdf(z0 + (z0 + z) / (1 - acc * (z0 + z))) for z in (norm.ppf(0.025), norm.ppf(0.975))]
        lo, hi = np.percentile(mb, [100 * lv[0], 100 * lv[1]])
        c += lo <= 1 <= hi
    return c / reps


for n in [10, 40]:
    print(f"  BS.15 BCa coverage for the exponential mean, n = {n}: {bca_cover(n):.3f}")

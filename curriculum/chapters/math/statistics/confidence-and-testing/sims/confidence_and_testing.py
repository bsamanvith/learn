"""Confidence intervals and hypothesis tests: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/confidence-and-testing/sims/confidence_and_testing.py
"""

import math
import numpy as np
from scipy import stats

rng = np.random.default_rng(0)
z975 = stats.norm.ppf(0.975)

print("1. Hook: model A 410/500, model B 398/500; A-only right 30, B-only right 18")
n, a, b, n10, n01 = 500, 410, 398, 30, 18
pa, pb = a / n, b / n
se_unpaired = math.sqrt(pa * (1 - pa) / n + pb * (1 - pb) / n)
z_unp = (pa - pb) / se_unpaired
print(f"  difference {pa - pb:.3f}, unpaired SE {se_unpaired:.4f}, z {z_unp:.3f}, two-sided p {2 * stats.norm.sf(z_unp):.3f}")
print(f"  unpaired 95% CI ({pa - pb - z975 * se_unpaired:.3f}, {pa - pb + z975 * se_unpaired:.3f})")
# Paired: per-question difference d_i in {-1, 0, 1}.
d = np.array([1] * n10 + [-1] * n01 + [0] * (n - n10 - n01))
se_paired = d.std(ddof=1) / math.sqrt(n)
print(f"  paired SE {se_paired:.4f}, z {d.mean() / se_paired:.3f}, p {2 * stats.norm.sf(d.mean() / se_paired):.3f}")
print(f"  paired 95% CI ({d.mean() - z975 * se_paired:.3f}, {d.mean() + z975 * se_paired:.3f})")
mcn = (n10 - n01) ** 2 / (n10 + n01)
print(f"  McNemar chi2 {mcn:.3f}, p {stats.chi2.sf(mcn, 1):.4f}; exact binomial p {stats.binomtest(n10, n10 + n01, 0.5).pvalue:.4f}")
print(f"  only {n10 + n01} discordant questions carry information; the per-question SDs: unpaired {math.sqrt(pa*(1-pa)+pb*(1-pb)):.3f}, paired {d.std(ddof=1):.3f}")

print("\n2. Coverage: 95% Wald vs Wilson for a proportion, exact coverage by summing the binomial")
def wald(k, n, z=z975):
    p = k / n; h = z * math.sqrt(p * (1 - p) / n); return p - h, p + h
def wilson(k, n, z=z975):
    p = k / n; c = (p + z * z / (2 * n)) / (1 + z * z / n)
    h = z / (1 + z * z / n) * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return c - h, c + h
def coverage(f, n, p):
    return sum(stats.binom.pmf(k, n, p) for k in range(n + 1) if f(k, n)[0] <= p <= f(k, n)[1])
for n_, p_ in [(20, 0.5), (20, 0.1), (20, 0.05), (100, 0.05), (100, 0.01), (1000, 0.01)]:
    print(f"  n={n_:5d} p={p_:.2f}: Wald {coverage(wald, n_, p_):.3f}, Wilson {coverage(wilson, n_, p_):.3f}")
print(f"  0 errors in 20: Wald {wald(0, 20)}, Wilson ({wilson(0, 20)[0]:.4f}, {wilson(0, 20)[1]:.4f}),"
      f" exact one-sided 95% upper 1 - 0.05^(1/20) = {1 - 0.05 ** (1 / 20):.4f}, rule of three 3/20 = 0.15")

print("\n3. Small-sample t interval: 8 measurements")
x = np.array([9.8, 10.4, 10.1, 9.6, 10.9, 10.3, 9.9, 10.6])
m, s = x.mean(), x.std(ddof=1); t975 = stats.t.ppf(0.975, 7)
print(f"  mean {m:.4f}, s {s:.4f}, SE {s / math.sqrt(8):.4f}, t_7 quantile {t975:.4f} (z {z975:.4f})")
print(f"  t CI ({m - t975 * s / math.sqrt(8):.3f}, {m + t975 * s / math.sqrt(8):.3f}); z CI ({m - z975 * s / math.sqrt(8):.3f}, {m + z975 * s / math.sqrt(8):.3f})")
tt = (m - 10) / (s / math.sqrt(8))
print(f"  test mu = 10: t = {tt:.3f}, two-sided p = {2 * stats.t.sf(abs(tt), 7):.3f}")
# Simulated coverage of the z-with-s interval at n = 8 from normal data.
R = 200_000; xs = rng.normal(0, 1, (R, 8)); mm = xs.mean(1); ss = xs.std(1, ddof=1)
print(f"  coverage of mean +- 1.96 s/sqrt(8) on normal data: {np.mean(np.abs(mm) <= z975 * ss / math.sqrt(8)):.4f}; with t_7: {np.mean(np.abs(mm) <= t975 * ss / math.sqrt(8)):.4f}")
for k in [2, 5, 10, 30, 100]:
    print(f"  t_{k} 97.5% quantile {stats.t.ppf(0.975, k):.3f}")

print("\n4. Sample size: detect 80% vs 82% (unpaired), alpha 0.05 two-sided, power 0.8")
zb = stats.norm.ppf(0.8)
var = 0.8 * 0.2 + 0.82 * 0.18
n_need = (z975 + zb) ** 2 * var / 0.02 ** 2
print(f"  z_0.975 + z_0.8 = {z975:.4f} + {zb:.4f}; n per model = {n_need:.0f}")
print(f"  power at n = 500: {stats.norm.cdf(0.02 / math.sqrt(var / 500) - z975):.3f}")
# Paired with discordance rate 0.1 (as in the hook) and true difference 0.02:
var_p = 0.10 - 0.02 ** 2
print(f"  paired, 10% discordant: n = {(z975 + zb) ** 2 * var_p / 0.02 ** 2:.0f}")

print("\n5. Faded example: one-sided z-test, sigma 1, delta 0.3, alpha 0.05")
z95 = stats.norm.ppf(0.95)
for n_ in [25, 50, 69, 100]:
    print(f"  n={n_}: power {stats.norm.cdf(0.3 * math.sqrt(n_) - z95):.3f}")
print(f"  n for power 0.8: {((z95 + zb) / 0.3) ** 2:.2f}; for 0.9: {((z95 + stats.norm.ppf(0.9)) / 0.3) ** 2:.2f}")

print("\n6. p-values are uniform under the null")
xs = rng.normal(0, 1, (100_000, 20)); tv = xs.mean(1) / (xs.std(1, ddof=1) / math.sqrt(20))
pv = 2 * stats.t.sf(np.abs(tv), 19)
print(f"  fraction p <= 0.05: {np.mean(pv <= 0.05):.4f}, <= 0.01: {np.mean(pv <= 0.01):.4f}, deciles {np.histogram(pv, 10, (0, 1))[0] / len(pv)}")

print("\n7. Peeking: test after every 10 observations up to 1000 under the null, stop at first p < 0.05")
R = 20_000; steps = np.arange(10, 1001, 10)
xs = rng.normal(0, 1, (R, 1000)); cs = np.cumsum(xs, 1)[:, steps - 1]
zs = cs / np.sqrt(steps)
ever = np.any(np.abs(zs) > z975, axis=1)
print(f"  false positive rate with 100 looks: {ever.mean():.3f}")
for looks in [1, 2, 5, 10]:
    idx = np.linspace(len(steps) // looks - 1, len(steps) - 1, looks).astype(int)
    print(f"  {looks} equally spaced looks: {np.any(np.abs(zs[:, idx]) > z975, axis=1).mean():.3f}")

print("\n8. Multiple testing: m = 1000 tests, 100 real effects of size 3 (z-scale)")
m_, m1 = 1000, 100
R = 2000; fdp_raw, fdp_bh, fwer_bonf, pow_bonf, pow_bh, pow_raw, disc_raw = [], [], [], [], [], [], []
for _ in range(R):
    mu = np.r_[np.full(m1, 3.0), np.zeros(m_ - m1)]
    zz = rng.normal(mu, 1); p = stats.norm.sf(zz)  # one-sided
    real = mu > 0
    r_raw = p <= 0.05
    r_bon = p <= 0.05 / m_
    o = np.argsort(p); ok = p[o] <= 0.05 * np.arange(1, m_ + 1) / m_
    kmax = np.max(np.nonzero(ok)[0]) + 1 if ok.any() else 0
    r_bh = np.zeros(m_, bool); r_bh[o[:kmax]] = True
    f = lambda r: (r & ~real).sum() / max(1, r.sum())
    fdp_raw.append(f(r_raw)); fdp_bh.append(f(r_bh)); fwer_bonf.append((r_bon & ~real).any())
    pow_raw.append((r_raw & real).mean() * m_ / m1); pow_bon = (r_bon & real).sum() / m1; pow_bonf.append(pow_bon); pow_bh.append((r_bh & real).sum() / m1)
    disc_raw.append((r_raw & ~real).sum())
print(f"  unadjusted: {np.mean(disc_raw):.1f} false discoveries on average, FDR {np.mean(fdp_raw):.3f}, power {np.mean(pow_raw):.3f}")
print(f"  Bonferroni: FWER {np.mean(fwer_bonf):.3f}, power {np.mean(pow_bonf):.3f}")
print(f"  BH at q = 0.05: FDR {np.mean(fdp_bh):.3f} (bound m0 q / m = {0.05 * 0.9:.3f}), power {np.mean(pow_bh):.3f}")
print(f"  P(at least one false positive among 20 independent null tests at 0.05) = {1 - 0.95 ** 20:.3f}")

print("\n9. Neyman-Pearson example: N(0,1) vs N(1,1), n = 9, alpha 0.05")
crit = z95 / 3
print(f"  reject when xbar > {crit:.4f}; power {stats.norm.sf((crit - 1) * 3):.4f}")

print("\n10. Wilks: LRT for a Bernoulli p = 0.5 with 60 heads in 100")
k, n_ = 60, 100; ph = k / n_
lr = 2 * (k * math.log(ph / 0.5) + (n_ - k) * math.log((1 - ph) / 0.5))
print(f"  2 log Lambda = {lr:.3f}, p = {stats.chi2.sf(lr, 1):.4f}; score z^2 = {((ph - 0.5) / math.sqrt(0.25 / n_)) ** 2:.3f}, p = {stats.chi2.sf(4.0, 1):.4f}; exact binomial p = {stats.binomtest(k, n_, 0.5).pvalue:.4f}")

print("\n11. Exercises")
# CT.2: 95% CI for mean with xbar 50, sigma 10, n 100.
print(f"  CT.2 halfwidth {z975 * 10 / 10:.3f}")
# CT.3: halving the width needs 4x n.
# CT.5: 1 - 0.95^k for k = 5, 14
for k in [5, 14, 60]:
    print(f"  P(any false positive) with {k} tests: {1 - 0.95 ** k:.3f}")
# CT.7: a classifier accuracy 0.90 on 1000: Wald CI and Wilson
print(f"  CT.7 Wald {wald(900, 1000)}, Wilson {wilson(900, 1000)}")
# CT.8 power for two-sided z with delta/sigma = 0.5, n = 32
print(f"  CT.8 power {stats.norm.cdf(0.5 * math.sqrt(32) - z975) + stats.norm.cdf(-0.5 * math.sqrt(32) - z975):.4f}")
# CT.12 BH example p-values
pp = np.array([0.001, 0.008, 0.012, 0.041, 0.042, 0.06, 0.2, 0.35, 0.6, 0.9])
thr = 0.05 * np.arange(1, 11) / 10
print(f"  CT.12 sorted p {pp}, BH thresholds {thr}, BH rejects {np.max(np.nonzero(pp <= thr)[0]) + 1}, Bonferroni rejects {(pp <= 0.005).sum()}")
# CT.14: base-rate. 10% of hypotheses true, power 0.8, alpha 0.05 -> P(H0 | significant)
print(f"  CT.14 P(null | p<0.05) = {0.9 * 0.05 / (0.9 * 0.05 + 0.1 * 0.8):.3f}; with power 0.2: {0.9 * 0.05 / (0.9 * 0.05 + 0.1 * 0.2):.3f}")
# CT.15: benchmark of 1000 items, accuracy ~0.7, how small a difference can be detected (paired, 15% discordant)?
print(f"  CT.15 SE of a 1000-item accuracy at 0.7: {math.sqrt(0.21 / 1000):.4f}, 95% half-width {z975 * math.sqrt(0.21 / 1000):.4f}")
print(f"  CT.15 paired SE with 15% discordant: {math.sqrt(0.15 / 1000):.4f}; minimal detectable difference (80% power) {(z975 + zb) * math.sqrt(0.15 / 1000):.4f}")

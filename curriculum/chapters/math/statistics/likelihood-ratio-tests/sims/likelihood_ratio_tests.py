"""Likelihood ratio tests and Wilks' theorem. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/likelihood-ratio-tests/sims/likelihood_ratio_tests.py
"""

import numpy as np
from scipy import stats

xlogy = lambda a, b: np.where(a > 0, a * np.log(np.where(b > 0, b, 1)), 0.0)


def binom_tests(x, n, p0):
    ph = x / n
    wald = np.where((ph > 0) & (ph < 1), (ph - p0)**2 / (ph * (1 - ph) / n), np.inf)
    score = (ph - p0)**2 / (p0 * (1 - p0) / n)
    lr = 2 * (xlogy(x, ph / p0) + xlogy(n - x, (1 - ph) / (1 - p0)))
    return wald, score, lr


print("== Hook: exact size of nominal-5% tests of p = 0.1 with n = 30 Bernoulli trials")
n, p0 = 30, 0.1; x = np.arange(n + 1); pmf = stats.binom.pmf(x, n, p0); c = stats.chi2.isf(0.05, 1)
for name, s in zip(["Wald", "score", "LR"], binom_tests(x, n, p0)):
    print(f"{name:6s} size {pmf[s > c].sum():.4f}   rejects x in {x[s > c].tolist()}")
for n in [30, 100, 1000]:
    x = np.arange(n + 1); pmf = stats.binom.pmf(x, n, p0)
    print(n, [round(pmf[s > c].sum(), 4) for s in binom_tests(x, n, p0)])

print("\n== Worked (a): Neyman-Pearson for N(0,1) vs N(1,1), n = 10")
n = 10; k = stats.norm.isf(0.05) / np.sqrt(n); print("reject xbar >", round(k, 4), "power", round(stats.norm.sf(k - 1, scale=1 / np.sqrt(n)), 4))
print("two-sided test at 5%: power", round(stats.norm.sf(1.96 / np.sqrt(n) - 1, scale=1 / np.sqrt(n)) + stats.norm.cdf(-1.96 / np.sqrt(n) - 1, scale=1 / np.sqrt(n)), 4))

print("\n== Worked (b): GLRT for a normal mean with unknown variance is the t-test")
r = np.random.default_rng(0); xs = r.normal(0.6, 1.0, 12); nn = len(xs)
t = xs.mean() / (xs.std(ddof=1) / np.sqrt(nn)); s0 = np.mean(xs**2); s1 = np.var(xs)
lam = (s1 / s0)**(nn / 2); print("t", round(t, 4), "Lambda", round(lam, 5), "(1+t^2/(n-1))^(-n/2)", round((1 + t * t / (nn - 1))**(-nn / 2), 5))
print("-2 log Lambda", round(-2 * np.log(lam), 4), "chi2 p", round(stats.chi2.sf(-2 * np.log(lam), 1), 4), "t p", round(2 * stats.t.sf(abs(t), nn - 1), 4))

print("\n== Worked (c): Poisson rates, two groups: 30 events in 10 units vs 18 in 10")
a, b = 30, 18; lam0 = (a + b) / 20
G = 2 * (a * np.log(a / 10 / lam0) + b * np.log(b / 10 / lam0)); print("-2logLambda", round(G, 4), "p", round(stats.chi2.sf(G, 1), 4))
W = (a / 10 - b / 10)**2 / (a / 100 + b / 100); Sc = (a / 10 - b / 10)**2 / (lam0 / 10 * 2); print("Wald", round(W, 4), "score", round(Sc, 4))

print("\n== Wilks by simulation: normal variance test sigma^2 = 1, n = 10, 200000 reps")
r = np.random.default_rng(1); X = r.standard_normal((200000, 10)); s2 = X.var(1)
lr = 10 * (s2 - 1 - np.log(s2)); print("size of chi2_1 test", round((lr > c).mean(), 4))
X = r.standard_normal((200000, 50)); s2 = X.var(1); lr = 50 * (s2 - 1 - np.log(s2)); print("n = 50:", round((lr > c).mean(), 4))

print("\n== Boundary: testing a variance component tau^2 = 0 -> 0.5 chi2_0 + 0.5 chi2_1; 5% critical value")
print("critical value", round(stats.chi2.isf(0.10, 1), 4), "vs naive", round(c, 4))

print("\n== Exercise LR.1: NP for exponential rates; LR.4 G vs X2 for a die")
o = np.array([14, 27, 22, 16, 18, 23]); e = 20; G = 2 * np.sum(o * np.log(o / e)); X2 = np.sum((o - e)**2 / e)
print("G", round(G, 3), "p", round(stats.chi2.sf(G, 5), 3), "X2", X2, "p", round(stats.chi2.sf(X2, 5), 3))
print("\n== LR.6 power of the one-sided z test, mu1 = 0.5, n = 25:", round(stats.norm.sf(1.645 - 0.5 * 5), 4))
print("\n== LR.14 coverage of Wald / score (Wilson) / LR intervals, n = 30, p = 0.1, exact")
n = 30; grid = np.linspace(0.0005, 0.9995, 4000); x = np.arange(n + 1); pmf = stats.binom.pmf(x, n, 0.1)
cov = []
for k, idx in enumerate(range(3)):
    covered = np.zeros(n + 1, bool)
    for xi in x:
        s = binom_tests(np.full_like(grid, xi), n, grid)[idx]
        acc = grid[s <= c]
        covered[xi] = acc.size > 0 and acc.min() <= 0.1 <= acc.max()
    cov.append(round(pmf[covered].sum(), 4))
print("coverage Wald, score, LR:", cov)

print("\n== LR.1 Exp rates, n = 5, H0 rate 1 vs H1 rate 2: reject when sum < c")
c1 = stats.gamma.ppf(0.05, 5); print("c", round(c1, 3), "power", round(stats.gamma.cdf(c1, 5, scale=0.5), 4))
print("\n== LR.5 Poisson, n = 10, H0 lambda <= 1: smallest c with P(sum >= c) <= 0.05")
for k in [15, 16]: print(k, round(stats.poisson.sf(k - 1, 10), 4))
print("power at lambda = 2:", round(stats.poisson.sf(15, 20), 4))
print("\n== LR.6 sample size for power 0.9:", round(((stats.norm.isf(0.05) + stats.norm.isf(0.1)) / 0.5)**2, 2))
print("\n== LR.7 Wald for p = 0.1 with x = 2, n = 30, on the p and logit scales")
ph = 2 / 30; lg = lambda p: np.log(p / (1 - p))
print("p scale", round((ph - 0.1)**2 / (ph * (1 - ph) / 30), 4), "logit scale", round((lg(ph) - lg(0.1))**2 * 30 * ph * (1 - ph), 4))
print("\n== LR.14 at p = 0.5: all three intervals accept the same outcomes")
pmf5 = stats.binom.pmf(x, n, 0.5); cov5 = []
for idx in range(3):
    covered = np.zeros(n + 1, bool)
    for xi in x:
        acc = grid[binom_tests(np.full_like(grid, xi), n, grid)[idx] <= c]
        covered[xi] = acc.size > 0 and acc.min() <= 0.5 <= acc.max()
    cov5.append(round(pmf5[covered].sum(), 4))
print("coverage at p = 0.5:", cov5)

"""Conjugate priors and posterior summaries. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/conjugate-priors/sims/conjugate_priors.py
"""

import numpy as np
from scipy import stats, optimize

rng = np.random.default_rng(5)


def hpd_beta(a, b, mass=0.95):
    """Shortest interval with the given posterior mass for a unimodal Beta."""
    D = stats.beta(a, b)
    f = lambda lo: D.ppf(D.cdf(lo) + mass) - lo
    lo = optimize.minimize_scalar(f, bounds=(0, D.ppf(1 - mass) - 1e-12), method="bounded").x
    return lo, D.ppf(D.cdf(lo) + mass)


print("1. Hook: seller A 3/3 positive, seller B 95/100, uniform prior")
A, B = stats.beta(4, 1), stats.beta(96, 6)
print(f"   posterior means {A.mean():.3f}, {B.mean():.3f}")
print(f"   95% intervals A ({A.ppf(.025):.3f}, {A.ppf(.975):.3f}), B ({B.ppf(.025):.3f}, {B.ppf(.975):.3f})")
print(f"   P(p > 0.9): A {A.sf(.9):.3f}, B {B.sf(.9):.3f}")
xa, xb = A.rvs(2_000_000, random_state=rng), B.rvs(2_000_000, random_state=rng)
print(f"   P(pA > pB) = {np.mean(xa > xb):.3f}")
# exact by integration
pab = stats.beta(96, 6).expect(lambda q: stats.beta(4, 1).sf(q))
print(f"   exact P(pA > pB) = {pab:.4f}")

print("\n2. Worked (a): prior Beta(6, 14), data 9 of 20")
a, b = 6 + 9, 14 + 11; D = stats.beta(a, b)
print(f"   posterior Beta({a}, {b}): mean {D.mean():.4f} = 0.5*0.3 + 0.5*0.45 = {0.5*.3+.5*.45:.4f}, mode {(a-1)/(a+b-2):.4f}")
print(f"   equal-tailed ({D.ppf(.025):.3f}, {D.ppf(.975):.3f}); HPD ({hpd_beta(a, b)[0]:.3f}, {hpd_beta(a, b)[1]:.3f})")
print(f"   P(p > 0.3 | data) = {D.sf(.3):.3f}")

print("\n3. Worked (b): normal-normal, prior N(50, 10^2), sigma 8, n 4, mean 62")
m0, t0, s, n, xb = 50, 10, 8, 4, 62
prec = 1 / t0**2 + n / s**2; v = 1 / prec; m = v * (m0 / t0**2 + n * xb / s**2)
print(f"   posterior precision {prec:.4f}, var {v:.3f}, sd {np.sqrt(v):.3f}, mean {m:.3f}; weight on data {n/s**2/prec:.3f}")
print(f"   95% credible ({m - 1.96*np.sqrt(v):.2f}, {m + 1.96*np.sqrt(v):.2f}); predictive sd {np.sqrt(v + s*s):.3f}")
print(f"   P(new measurement > 70) = {stats.norm(m, np.sqrt(v + s*s)).sf(70):.3f}  vs plug-in N(62, 8): {stats.norm(62, 8).sf(70):.3f}")

print("\n4. Worked (c): gamma-Poisson, prior Gamma(4, rate 2), 6 months total 21")
al, be = 4 + 21, 2 + 6; G = stats.gamma(al, scale=1 / be)
print(f"   posterior Gamma({al}, {be}): mean {G.mean():.4f}, 95% ({G.ppf(.025):.3f}, {G.ppf(.975):.3f})")
print(f"   MLE {21/6:.3f}; weight on data {6/8:.2f}: 0.75*3.5 + 0.25*2 = {0.75*3.5+0.25*2:.3f}")
NB = stats.nbinom(al, be / (be + 1))
print(f"   predictive NB: mean {NB.mean():.4f}, var {NB.var():.4f}; P(next >= 6) = {NB.sf(5):.4f}; plug-in Poisson(3.125) {stats.poisson(3.125).sf(5):.4f}")

print("\n5. Worked (d): beta-binomial predictive, posterior Beta(15, 25), next 10 patients")
BB = stats.betabinom(10, 15, 25)
print(f"   mean {BB.mean():.3f}, sd {BB.std():.3f}; P(>= 6) = {BB.sf(5):.4f}; plug-in Bin(10, .375): sd {stats.binom(10,.375).std():.3f}, P(>=6) {stats.binom(10,.375).sf(5):.4f}")

print("\n6. Faded: prior Beta(5, 95), data 12 of 150")
D = stats.beta(17, 233)
print(f"   mean {D.mean():.4f}, 95% ({D.ppf(.025):.4f}, {D.ppf(.975):.4f}); P(p > 0.05) = {D.sf(.05):.3f}; MLE {12/150:.3f}")

print("\n7. Coverage of the Jeffreys interval Beta(k+1/2, n-k+1/2), n = 30, p = 0.1")
n, p = 30, 0.1
k = np.arange(n + 1); w = stats.binom.pmf(k, n, p)
lo, hi = stats.beta.ppf(.025, k + .5, n - k + .5), stats.beta.ppf(.975, k + .5, n - k + .5)
lo[0] = 0; hi[-1] = 1
print(f"   coverage {w @ ((lo <= p) & (p <= hi)):.3f}")
lo, hi = stats.beta.ppf(.025, k + 1, n - k + 1), stats.beta.ppf(.975, k + 1, n - k + 1)
print(f"   uniform-prior equal-tailed coverage {w @ ((lo <= p) & (p <= hi)):.3f}")

print("\n8. Prior sensitivity: 3/3 under Beta(1,1), Beta(.5,.5), Beta(10,2)")
for a0, b0 in [(1, 1), (.5, .5), (10, 2)]:
    print(f"   Beta({a0},{b0}): posterior mean {(a0+3)/(a0+b0+3):.3f}")

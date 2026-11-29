"""Generating and characteristic functions: numbers quoted in the chapter.

1. Dice by PGF: the exact law of the sum of 10 dice, against the normal approximation.
2. Twelve uniforms: the old N(0, 1) generator, by characteristic functions.
3. The CLT through characteristic functions: Exp(1) sums, sup |phi_n - e^{-t^2/2}| on |t| <= 3.
4. Cauchy: the sample mean never concentrates.
5. Inversion: recover Poisson(3) probabilities from phi by numerical integration.
6. Cumulants: skewness and excess kurtosis of standardised sums.
7. Moments do not determine the lognormal.
"""
import numpy as np
from math import comb, exp, log, sqrt, pi, factorial
from scipy import stats, integrate

rng = np.random.default_rng(11)

# 1. Ten dice: coefficients of ((s + ... + s^6)/6)^10.
g = np.zeros(7); g[1:] = 1 / 6
p = np.array([1.0])
for _ in range(10):
    p = np.convolve(p, g)
print(f"[dice] P(sum of 10 dice = 35) = {p[35]:.5f}  (= {round(p[35] * 6**10)} / 6^10)")
mu, var = 35, 10 * 35 / 12
nrm = stats.norm.cdf(35.5, mu, sqrt(var)) - stats.norm.cdf(34.5, mu, sqrt(var))
print(f"[dice] normal with continuity correction: {nrm:.5f}; var = {var:.4f}")
print(f"[dice] P(sum >= 50) exact = {p[50:].sum():.3e}, normal = {stats.norm.sf(49.5, mu, sqrt(var)):.3e}")
print(f"[dice] mean via G'(1): {sum(k * p[k] for k in range(len(p))):.4f}")

# 2. Sum of 12 U(0,1) minus 6: Irwin-Hall density vs normal.
def irwin_hall_pdf(x, n):
    return sum((-1) ** k * comb(n, k) * max(x - k, 0) ** (n - 1) for k in range(n + 1)) / factorial(n - 1)
xs = np.linspace(-6, 6, 2401)
d = max(abs(irwin_hall_pdf(x + 6, 12) - stats.norm.pdf(x)) for x in xs)
print(f"[twelve] max density error of U1+...+U12-6 vs N(0,1): {d:.5f}; excess kurtosis = {-1.2/12:.3f}")
print(f"[twelve] P(|Z|>4): normal {2*stats.norm.sf(4):.2e}; twelve-uniforms exact {2*integrate.quad(lambda x: irwin_hall_pdf(x+6,12), 4, 6)[0]:.2e}")

# 3. CLT for Exp(1) via characteristic functions.
t = np.linspace(-3, 3, 1201)
for n in (1, 4, 16, 64, 256):
    phin = np.exp(-1j * t * sqrt(n)) * (1 - 1j * t / sqrt(n)) ** (-n)
    err = np.max(np.abs(phin - np.exp(-t**2 / 2)))
    print(f"[clt] n = {n:3d}: sup_|t|<=3 |phi_n - e^(-t^2/2)| = {err:.4f}; times sqrt(n) = {err*sqrt(n):.3f}")
# Kolmogorov distance between standardised Gamma(n) and N(0,1)
for n in (1, 4, 16, 64):
    z = np.linspace(-6, 6, 20001)
    kd = np.max(np.abs(stats.gamma.cdf(n + sqrt(n) * z, n) - stats.norm.cdf(z)))
    print(f"[clt] n = {n:3d}: Kolmogorov distance to N(0,1) = {kd:.4f}")

# 4. Cauchy sample means.
for n in (1, 10, 1000):
    m = stats.cauchy.rvs(size=(20000, n), random_state=rng).mean(axis=1)
    print(f"[cauchy] n = {n:4d}: P(|mean| > 10) = {np.mean(np.abs(m) > 10):.4f}  (exact {2*stats.cauchy.sf(10):.4f})")

# 5. Inversion for Poisson(3): P(X = k) = (1/2pi) int_{-pi}^{pi} phi(t) e^{-itk} dt.
lam = 3
for k in (0, 2, 5):
    f = lambda t: (np.exp(lam * (np.exp(1j * t) - 1)) * np.exp(-1j * t * k)).real
    v = integrate.quad(f, -pi, pi)[0] / (2 * pi)
    print(f"[inversion] Poisson(3): k = {k}: inverted {v:.6f}, pmf {stats.poisson.pmf(k, lam):.6f}")

# 6. Cumulants of standardised sums of Exp(1): skew 2/sqrt(n), excess kurtosis 6/n.
for n in (1, 10, 100):
    print(f"[cumulants] Exp sum n = {n}: skewness {2/sqrt(n):.3f}, excess kurtosis {6/n:.3f}")
# Edgeworth check at n = 10: P(S_10 <= 10) for Gamma(10)
n = 10
ex = stats.gamma.cdf(n, n); z = 0
edg = stats.norm.cdf(z) - stats.norm.pdf(z) * (2 / sqrt(n)) / 6 * (z**2 - 1)
print(f"[edgeworth] P(S_10 <= 10) exact {ex:.4f}; CLT 0.5000; one-term Edgeworth {edg:.4f}")

# 7. Lognormal moments: f(x)(1 + sin(2 pi log x)) has the same moments.
for k in range(1, 4):
    m1 = exp(k * k / 2)
    m2 = integrate.quad(lambda y: np.exp(k * y) * stats.norm.pdf(y) * (1 + np.sin(2 * pi * y)), -12, 12, limit=400)[0]
    print(f"[lognormal] moment {k}: lognormal {m1:.6f}, perturbed {m2:.6f}")
# Moments of Exp(1) from MGF 1/(1-t)
print("[mgf] Exp(1) moments n!:", [factorial(k) for k in range(1, 6)])

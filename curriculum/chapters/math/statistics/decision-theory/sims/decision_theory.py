"""Statistical decision theory: risk functions, Bayes and minimax rules, admissibility and James-Stein.

Run: python3 curriculum/chapters/math/statistics/decision-theory/sims/decision_theory.py
"""

import numpy as np
from scipy import stats, integrate

# 1. Binomial proportion, n = 16, squared error: three estimators of the form (X + a)/(n + 2a)
n = 16; p = np.linspace(0, 1, 2001)
def risk(a, p=p, n=n):
    # E[((X + a)/(n + 2a) - p)^2] = [n p (1 - p) + a^2 (1 - 2p)^2] / (n + 2a)^2
    return (n * p * (1 - p) + a ** 2 * (1 - 2 * p) ** 2) / (n + 2 * a) ** 2
print("1. Binomial n = 16, squared error loss, estimators (X + a)/(n + 2a)")
for name, a in (("MLE X/n", 0.0), ("Laplace (X+1)/(n+2)", 1.0), ("minimax, a = sqrt(n)/2", np.sqrt(n) / 2)):
    R = risk(a); bayes = integrate.quad(lambda t: risk(a, np.array([t]))[0], 0, 1)[0]
    print(f"  {name:24s}: max risk {R.max():.5f} at p = {p[R.argmax()]:.2f}, Bayes risk (uniform prior) {bayes:.5f}, risk at p = 0.05: {risk(a, np.array([0.05]))[0]:.5f}")
print(f"  minimax constant risk 1/(4(sqrt n + 1)^2) = {1 / (4 * (np.sqrt(n) + 1) ** 2):.5f}")
pm = p[(risk(0) < risk(2))]; print(f"  MLE beats the minimax rule for p < {pm[pm < 0.5].max():.3f} or p > {pm[pm > 0.5].min():.3f}")
# 1b. which a minimises max risk and Bayes risk
As = np.linspace(0, 5, 501); mx = [risk(a).max() for a in As]; br = [(n / 6 + a * a / 3) / (n + 2 * a) ** 2 for a in As]
print(f"  argmin max risk: a = {As[np.argmin(mx)]:.2f}; argmin uniform-prior Bayes risk: a = {As[np.argmin(br)]:.2f}")
for nn in (4, 16, 100, 10000):
    print(f"  n = {nn:5d}: minimax risk / MLE max risk = {(1 / (4 * (np.sqrt(nn) + 1) ** 2)) / (0.25 / nn):.3f}")

# 2. Normal mean: Bayes rules under N(0, tau^2) prior, risk functions, Bayes risks -> 1 (X is minimax)
print("\n2. X ~ N(theta, 1), prior N(0, tau^2): Bayes rule c X with c = tau^2/(1 + tau^2)")
for tau in (0.5, 1, 3, 10):
    c = tau ** 2 / (1 + tau ** 2)
    print(f"  tau = {tau:4}: c = {c:.3f}, risk c^2 + (1-c)^2 theta^2: at 0 {c * c:.3f}, at 3 {c * c + (1 - c) ** 2 * 9:.3f}; Bayes risk {c:.3f}")

# 3. James-Stein, d = 10, risk by simulation vs ||theta||
print("\n3. James-Stein, X ~ N_d(theta, I): risk against ||theta||, 100000 draws")
r = np.random.default_rng(1)
for d in (3, 10):
    for nt in (0, 1, 2, 4, 8):
        th = np.zeros(d); th[0] = nt; X = th + r.normal(size=(100000, d)); s = (X ** 2).sum(1)
        js = (1 - (d - 2) / s)[:, None] * X; jp = np.maximum(0, 1 - (d - 2) / s)[:, None] * X
        L = lambda e: ((e - th) ** 2).sum(1).mean()
        exact = d - (d - 2) ** 2 * np.mean(1 / s)
        print(f"  d = {d:2d}, ||theta|| = {nt}: risk X {L(X):.3f}, JS {L(js):.3f} (Stein formula {exact:.3f}), positive-part {L(jp):.3f}")
print("  at theta = 0: JS risk = 2 for every d >= 3 (E[1/chi2_d] = 1/(d-2))")

# 4. An empirical-Bayes-flavoured example: 20 coordinates theta_i ~ N(0, 1), one draw
r = np.random.default_rng(7); d = 20; th = r.normal(size=d); X = th + r.normal(size=d); s = (X ** 2).sum()
js = (1 - (d - 2) / s) * X
print(f"\n4. d = 20, theta_i ~ N(0,1), one draw: ||X - theta||^2 = {((X - th) ** 2).sum():.2f}, ||JS - theta||^2 = {((js - th) ** 2).sum():.2f}, shrink factor {1 - (d - 2) / s:.3f}")
print(f"   expected: X risk 20, JS risk about 20 - 18^2 E[1/s] with s ~ 2 chi2_20: {20 - 18 ** 2 / (2 * 18):.2f}")

# 5. Testing as a decision: 0-1 loss, H0: theta = 0 vs H1: theta = 1, X ~ N(theta, 1), prior P(H0) = pi0
print("\n5. Testing with 0-1 loss: Bayes rule rejects when posterior P(H1|x) > 1/2, i.e. x > 1/2 + log(pi0/(1-pi0))")
for pi0 in (0.5, 0.8, 0.95):
    c = 0.5 + np.log(pi0 / (1 - pi0)); a = 1 - stats.norm.cdf(c); b = stats.norm.cdf(c - 1)
    print(f"  pi0 = {pi0}: reject when x > {c:.3f}; type I {a:.3f}, type II {b:.3f}; Bayes risk {pi0 * a + (1 - pi0) * b:.3f}")
# minimax test: equal error rates
c = 0.5; print(f"  minimax test: x > {c}, both error rates {1 - stats.norm.cdf(c):.3f}")

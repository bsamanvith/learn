"""Sufficiency and the Rao–Blackwell theorem. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/sufficiency/sims/sufficiency.py
"""

import numpy as np
from math import comb, exp
from scipy import stats

rng = np.random.default_rng(3)


def poisson_zero(lam, n):
    """Exact mean and variance of three estimators of P(X = 0) = e^{-lam} from n Poisson counts."""
    mgf = lambda a: np.exp(n * lam * (a - 1))          # E a^T, T ~ Poisson(n lam)
    target = exp(-lam)
    naive = (target, target * (1 - target))
    a = 1 - 1 / n
    rb = (mgf(a), mgf(a * a) - mgf(a) ** 2)
    b = exp(-1 / n)
    mle = (mgf(b), mgf(b * b) - mgf(b) ** 2)
    return target, naive, rb, mle


print("1. Hook: P(no calls) for Poisson, lambda = 2, n = 10")
t, nv, rb, ml = poisson_zero(2, 10)
print(f"   target e^-2 = {t:.4f}")
for nm, (m, v) in [("naive 1{X1=0}", nv), ("Rao-Blackwell (1-1/n)^T", rb), ("MLE e^{-xbar}", ml)]:
    print(f"   {nm}: mean {m:.4f}, var {v:.5f}, MSE {v + (m - t)**2:.5f}")
print(f"   variance ratio naive / RB = {nv[1]/rb[1]:.1f}")
# check by simulation
X = rng.poisson(2, (200000, 10)); T = X.sum(1)
print(f"   simulated var: naive {np.var(X[:,0]==0):.4f}, RB {np.var(0.9**T):.5f}, MLE {np.var(np.exp(-T/10)):.5f}")

print("\n2. Conditional distribution given the total (Bernoulli, n = 5)")
for p in (0.2, 0.7):
    print(f"   p = {p}: P(10100) = {p**2*(1-p)**3:.4f}, P(T=2) = {comb(5,2)*p**2*(1-p)**3:.4f}, ratio = {1/comb(5,2):.3f}")
print("   given the first flip = 1, P(rest = 0000) at p = 0.2:", round(0.8**4, 4), "at p = 0.7:", round(0.3**4, 4))

print("\n3. Uniform(0, theta): 2 xbar vs (n+1)/n max, n = 10, theta = 1")
n = 10
print(f"   Var(2 xbar) = 1/(3n) = {1/(3*n):.5f}; Var((n+1)/n max) = 1/(n(n+2)) = {1/(n*(n+2)):.5f}; ratio {(n*(n+2))/(3*n):.1f}")
U = rng.uniform(0, 1, (200000, n))
print(f"   simulated: {np.var(2*U.mean(1)):.5f}, {np.var((n+1)/n*U.max(1)):.5f}")

print("\n4. Worked: Bernoulli variance p(1-p), n = 20, T = 6")
n, T = 20, 6
print(f"   plug-in T/n(1-T/n) = {T/n*(1-T/n):.4f}; UMVUE T(n-T)/(n(n-1)) = {T*(n-T)/(n*(n-1)):.4f}")
p = 0.3; Ts = stats.binom(n, p)
k = np.arange(n + 1); w = Ts.pmf(k)
print(f"   E plug-in = {w @ (k/n*(1-k/n)):.4f}, E UMVUE = {w @ (k*(n-k)/(n*(n-1))):.4f}, target {p*(1-p):.4f}")

print("\n5. Normal: (xbar, s^2) sufficient; N(theta, theta^2) not complete")
n, th = 10, 2.0
Y = rng.normal(th, th, (400000, n)); xb = Y.mean(1); s2 = Y.var(1, ddof=1)
g = n * xb**2 / (n + 1) - s2
print(f"   E[n xbar^2/(n+1) - s^2] = {g.mean():.4f} (0), sd {g.std():.3f}")

print("\n6. Exponential: estimate P(X > 1) = e^{-lam}, lam = 0.5, n = 8")
lam, n, c = 0.5, 8, 1.0
X = rng.exponential(1 / lam, (400000, n)); T = X.sum(1)
umvue = np.where(T > c, (1 - c / T) ** (n - 1), 0.0)
mle = np.exp(-c * n / T)
tgt = np.exp(-lam * c)
for nm, e in [("naive 1{X1>1}", (X[:, 0] > c).astype(float)), ("UMVUE (1-1/T)^(n-1)", umvue), ("MLE e^{-n/T}", mle)]:
    print(f"   {nm}: mean {e.mean():.4f} (target {tgt:.4f}), MSE {np.mean((e - tgt)**2):.5f}")

print("\n7. The absurd UMVUE: e^{-2 lam} from one Poisson X, estimator (-1)^X")
for lam in (0.5, 2.0):
    x = rng.poisson(lam, 1000000); e = (-1.0) ** x
    print(f"   lam = {lam}: mean {e.mean():.4f} vs e^-2lam {exp(-2*lam):.4f}; MSE {np.mean((e - exp(-2*lam))**2):.3f}; "
          f"MSE of e^-2X {np.mean((np.exp(-2*x) - exp(-2*lam))**2):.3f}")

print("\n8. Faded: geometric-like? Poisson P(X = 1) = lam e^-lam, n = 10, T = 25")
n, T = 10, 25
print(f"   UMVUE = (T/n)(1-1/n)^(T-1) = {T/n*(1-1/n)**(T-1):.4f}; plug-in = {T/n*exp(-T/n):.4f}")

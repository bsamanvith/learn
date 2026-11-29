"""Every number in the exponential-families chapter and its exercises.

Run: python3 sims/exponential_families.py
"""
import math
import numpy as np
from scipy.optimize import brentq
from scipy.special import gammaln, digamma

rng = np.random.default_rng(4)


def num_d(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h), (f(x + h) - 2 * f(x) + f(x - h)) / h ** 2


print("1. The log-partition gives the moments (numerical derivatives vs formulas)")
fams = {
    "Bernoulli": (lambda e: math.log1p(math.exp(e)), 0.8, lambda e: (1 / (1 + math.exp(-e)), (1 / (1 + math.exp(-e))) * (1 - 1 / (1 + math.exp(-e))))),
    "Poisson": (lambda e: math.exp(e), math.log(3), lambda e: (math.exp(e), math.exp(e))),
    "Gaussian(var 1)": (lambda e: e * e / 2, 1.5, lambda e: (e, 1.0)),
    "Exponential": (lambda e: -math.log(-e), -2.0, lambda e: (-1 / e, 1 / e ** 2)),
}
for name, (A, eta, mom) in fams.items():
    d1, d2 = num_d(A, eta)
    m, v = mom(eta)
    print(f"  {name:16s} eta = {eta:+.3f}: A' = {d1:.4f} (mean {m:.4f}), A'' = {d2:.4f} (variance {v:.4f})")

print("\n2. Full Gaussian, mu = 1, sigma^2 = 4")
mu, s2 = 1.0, 4.0
e1, e2 = mu / s2, -1 / (2 * s2)
A2 = lambda a, b: -a * a / (4 * b) - 0.5 * math.log(-2 * b)
h = 1e-6
dA1 = (A2(e1 + h, e2) - A2(e1 - h, e2)) / (2 * h)
dA2 = (A2(e1, e2 + h) - A2(e1, e2 - h)) / (2 * h)
print(f"  eta = ({e1}, {e2}), A = {A2(e1, e2):.4f}; dA/deta1 = {dA1:.4f} = E[x], dA/deta2 = {dA2:.4f} = E[x^2] = {mu**2 + s2}")

print("\n3. Maximum likelihood matches moments: Poisson")
x = rng.poisson(3.2, 50)
print(f"  50 Poisson(3.2) counts: mean {x.mean():.3f}; MLE lambda = mean, eta_hat = log(mean) = {math.log(x.mean()):.4f}")

print("\n4. Jaynes' dice: max-entropy die with mean 4.5")
f = lambda e: (np.arange(1, 7) * np.exp(e * np.arange(1, 7))).sum() / np.exp(e * np.arange(1, 7)).sum() - 4.5
eta = brentq(f, -5, 5)
p = np.exp(eta * np.arange(1, 7)); p /= p.sum()
H = -(p * np.log2(p)).sum()
print(f"  eta = {eta:.4f}; p = {np.round(p, 4)}; entropy {H:.4f} bits (fair die {math.log2(6):.4f})")
q = np.array([0, 0, 0, 0.5, 0.5, 0]); print(f"  another die with mean 4.5, (0,0,0,.5,.5,0): mean {(q*np.arange(1,7)).sum()}, entropy 1 bit")

print("\n5. Max entropy on (0, inf) with mean 2: exponential vs gamma(2, scale 1)")
print(f"  exponential(mean 2): h = 1 + ln 2 = {1 + math.log(2):.4f} nats")
k_, th = 2.0, 1.0
hg = k_ + math.log(th) + gammaln(k_) + (1 - k_) * digamma(k_)
print(f"  gamma(shape 2, scale 1), mean 2: h = {hg:.4f} nats")
print(f"  Gaussian with mean 0, var 1: h = {0.5*math.log(2*math.pi*math.e):.4f}; Laplace with var 1 (b = 1/sqrt2): {1 + math.log(2/math.sqrt(2)):.4f}")

print("\n6. Conjugacy")
a, b = 2, 2; heads, n = 7, 10
print(f"  Beta({a},{b}) + {heads}/{n} heads -> Beta({a+heads},{b+n-heads}); mean {(a+heads)/(a+b+n):.4f}, MAP {(a+heads-1)/(a+b+n-2):.4f}, MLE {heads/n}")
cnt = np.array([3, 5, 4, 2, 6]); al, be = 2, 1
print(f"  Gamma({al}, rate {be}) + counts {cnt.tolist()} -> Gamma({al+cnt.sum()}, rate {be+len(cnt)}); mean {(al+cnt.sum())/(be+len(cnt)):.4f}, MLE {cnt.mean()}")

print("\n7. KL between Poissons is the Bregman divergence of A(eta) = e^eta")
l1, l2 = 2.0, 3.0
kl = l1 * math.log(l1 / l2) - l1 + l2
e1, e2 = math.log(l1), math.log(l2)
breg = math.exp(e2) - math.exp(e1) - math.exp(e1) * (e2 - e1)
mc = np.mean([(np.log(l1) - np.log(l2)) * k - (l1 - l2) for k in rng.poisson(l1, 200000)])
print(f"  KL(Poi(2) || Poi(3)) = {kl:.5f}; Bregman A(eta2)-A(eta1)-A'(eta1)(eta2-eta1) = {breg:.5f}; Monte Carlo {mc:.5f}")

print("\n8. GLMs: Poisson regression by Newton (IRLS); moment matching at the optimum")
n = 200
X = np.column_stack([np.ones(n), rng.normal(size=n)])
w_true = np.array([0.5, 0.8])
y = rng.poisson(np.exp(X @ w_true))
w = np.zeros(2)
for it in range(8):
    mu = np.exp(X @ w)
    g = X.T @ (y - mu); Hs = X.T @ (mu[:, None] * X)
    step = np.linalg.solve(Hs, g); w = w + step
    print(f"  iter {it+1}: w = {np.round(w, 5)}, |step| = {np.linalg.norm(step):.2e}")
    if np.linalg.norm(step) < 1e-10: break
mu = np.exp(X @ w)
print(f"  at the MLE: sum y = {y.sum()}, sum mu = {mu.sum():.4f}; sum x*y = {(X[:,1]*y).sum():.4f}, sum x*mu = {(X[:,1]*mu).sum():.4f}")
se = np.sqrt(np.diag(np.linalg.inv(X.T @ (mu[:, None] * X))))
print(f"  standard errors from the inverse Hessian (Fisher information): {np.round(se, 4)}")

print("\n9. Logistic regression: the same Newton iteration")
Xl = np.column_stack([np.ones(n), rng.normal(size=n)])
yl = (rng.random(n) < 1 / (1 + np.exp(-(Xl @ np.array([-0.3, 1.5]))))).astype(float)
w = np.zeros(2)
for it in range(10):
    p_ = 1 / (1 + np.exp(-(Xl @ w)))
    step = np.linalg.solve(Xl.T @ ((p_ * (1 - p_))[:, None] * Xl), Xl.T @ (yl - p_)); w += step
    if np.linalg.norm(step) < 1e-10: break
print(f"  converged in {it+1} Newton steps: w = {np.round(w, 4)}; sum y = {yl.sum():.0f}, sum p = {p_.sum():.4f}")

print("\n10. Exercises")
# EF.2 exponential
print(f"  EF.2 exponential rate 2: eta = -2, A = -log 2 ... A' = {-1/-2}, A'' = {1/4}")
# EF.5 softmax Hessian singular
eta = np.array([1.0, 0.0, -1.0]); pi = np.exp(eta) / np.exp(eta).sum()
Hm = np.diag(pi) - np.outer(pi, pi)
print(f"  EF.5 softmax at eta = (1,0,-1): pi = {np.round(pi,4)}; Hessian eigenvalues {np.round(np.linalg.eigvalsh(Hm), 4)}")
# EF.8 Gamma-Poisson predictive: negative binomial
a_, r_ = al + cnt.sum(), be + len(cnt)
p0 = (r_ / (r_ + 1)) ** a_
print(f"  EF.8 posterior predictive P(next count = 0) = (6/7)^22 = {p0:.4f}; plug-in Poisson(mean {cnt.mean()}) gives {math.exp(-cnt.mean()):.4f}")
# EF.13 natural gradient for Bernoulli: Fisher in eta is p(1-p)
pB = 0.3; xbar = 0.6
g_eta = xbar - pB; F = pB * (1 - pB)
print(f"  EF.13 Bernoulli at p = {pB}, data mean {xbar}: grad wrt eta = {g_eta:.3f}, natural gradient = {g_eta/F:.4f}, grad wrt mean param of the normalised loglik = {(xbar-pB)/(pB*(1-pB)):.4f}")

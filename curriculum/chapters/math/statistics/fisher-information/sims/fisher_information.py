"""Fisher information and the Cramér–Rao bound: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/fisher-information/sims/fisher_information.py
"""

import numpy as np
from scipy import special, stats, integrate

rng = np.random.default_rng(3)

print("1. Hook: prevalence 1% vs 50%, n = 10,000")
n = 10000
for p in [0.01, 0.5]:
    se = np.sqrt(p * (1 - p) / n)
    print(f"   p={p}: I(p) = {1/(p*(1-p)):.1f}, SE {se:.4f}, relative SE {se/p:.3f}")
# Log-odds information: I(eta) = p(1-p)
for p in [0.01, 0.5]:
    print(f"   p={p}: information about the log-odds per observation p(1-p) = {p*(1-p):.4f}, SE(logit) {1/np.sqrt(n*p*(1-p)):.3f}")

print("\n2. Score has mean 0 and variance I: Bernoulli p = 0.3, n = 20")
p, n = 0.3, 20
X = rng.binomial(1, p, (200000, n)); h = X.sum(1)
score = h / p - (n - h) / (1 - p); hess = -h / p**2 - (n - h) / (1 - p) ** 2
print(f"   mean score {score.mean():.3f}, var {score.var():.2f}, -E[hess] {-hess.mean():.2f}, n I(p) = {n/(p*(1-p)):.2f}")

print("\n3. Normal (mu, sigma^2): CRLB for sigma^2 is 2 sigma^4 / n; S^2 has 2 sigma^4/(n-1)")
for n in [5, 20, 100]:
    print(f"   n={n}: CRLB {2/n:.4f}, Var S^2 {2/(n-1):.4f}, efficiency {(n-1)/n:.3f}")

print("\n4. Poisson, estimate e^{-lambda} = P(X = 0) at lambda = 2, n = 50")
lam, n = 2.0, 50
crlb = lam * np.exp(-2 * lam) / n
X = rng.poisson(lam, (200000, n))
frac0 = (X == 0).mean(1); mle = np.exp(-X.mean(1))
print(f"   target {np.exp(-lam):.5f}; CRLB {crlb:.3e}")
print(f"   fraction of zeros: mean {frac0.mean():.5f} var {frac0.var():.3e} (theory {np.exp(-lam)*(1-np.exp(-lam))/n:.3e}) efficiency {crlb/frac0.var():.3f}")
print(f"   exp(-xbar): mean {mle.mean():.5f} var {mle.var():.3e} MSE {((mle-np.exp(-lam))**2).mean():.3e}")
umvue = (1 - 1 / n) ** X.sum(1)
print(f"   UMVUE (1-1/n)^sum: mean {umvue.mean():.5f} var {umvue.var():.3e} efficiency {crlb/umvue.var():.3f}")

print("\n5. Gamma(alpha, rate beta) information matrix at alpha = 3, beta = 2")
a, b = 3.0, 2.0
I = np.array([[special.polygamma(1, a), -1 / b], [-1 / b, a / b**2]])
Iinv = np.linalg.inv(I)
print(f"   I = {I.round(4).tolist()}")
print(f"   1/I_aa = {1/I[0,0]:.3f}  (I^-1)_aa = {Iinv[0,0]:.3f}  ratio {Iinv[0,0]*I[0,0]:.2f}")
print(f"   closed form alpha/(alpha psi'(alpha) - 1) = {a/(a*special.polygamma(1,a)-1):.3f}")
# Check by simulation: MLE of alpha with beta unknown vs known, n = 500.
n = 500; R = 3000; ests_unk, ests_kn = [], []
from scipy.optimize import brentq
for _ in range(R):
    x = rng.gamma(a, 1 / b, n); m, lm = x.mean(), np.log(x).mean()
    ests_unk.append(brentq(lambda al: np.log(al) - special.digamma(al) - (np.log(m) - lm), 0.05, 100))
    ests_kn.append(brentq(lambda al: special.digamma(al) - (lm + np.log(b)), 0.05, 100))
print(f"   n={n}: n*Var(alpha-hat) beta unknown {n*np.var(ests_unk):.2f}, beta known {n*np.var(ests_kn):.2f}")

print("\n6. Cauchy location: I = 1/2; median asymptotic variance pi^2/4")
f = lambda x: (2 * x / (1 + x * x)) ** 2 / (np.pi * (1 + x * x))
print(f"   I = {integrate.quad(f, -np.inf, np.inf)[0]:.4f}; median var x n = {np.pi**2/4:.4f}; efficiency {2/(np.pi**2/4):.3f}")

print("\n7. KL(Bern(p) || Bern(q)) vs (1/2) I(p) (q-p)^2 at p = 0.3")
kl = lambda p, q: p * np.log(p / q) + (1 - p) * np.log((1 - p) / (1 - q))
for q in [0.31, 0.35, 0.5]:
    print(f"   q={q}: KL {kl(0.3, q):.5f}  quadratic {0.5*(q-0.3)**2/(0.3*0.7):.5f}")

print("\n8. Reparametrisation: exponential with rate lambda vs mean mu = 1/lambda")
print("   I(lambda) = 1/lambda^2, I(mu) = 1/mu^2; at lambda=2: I(lambda)=0.25, I(mu)=I(lambda)*(dlambda/dmu)^2 =", 0.25 * (2**2) ** 2)

print("\n9. Exercises")
print("   FI.2 exponential: CRLB for mu = 1/lambda is mu^2/n; xbar variance mu^2/n: efficient")
print("   FI.5 Normal with known mean, sd sigma: I(sigma) = 2/sigma^2")
print("   FI.9 Laplace location I = 1/b^2; median var b^2/n: efficient asymptotically")
p = 0.3
print(f"   FI.11 binomial n=10, p=0.3: CRLB for p(1-p) = (1-2p)^2 p(1-p)/n = {(1-2*p)**2*p*(1-p)/10:.5f}")

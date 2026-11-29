"""Large deviations: numbers quoted in the chapter.

1. Coin tails: exact P(S_n >= na) against Chernoff e^{-n I(a)}, Bahadur-Rao and the CLT.
2. Rate functions for Bernoulli, Gaussian, exponential, Poisson.
3. Exponential tilting: importance sampling P(S_100 >= 60) with a p = 0.6 coin.
4. Gibbs conditioning / Sanov: a fair die conditioned on a high average looks like the tilted die.
5. Method of types: the size of a type class against e^{n H}.
6. Hypothesis testing: Stein's exponent and the Chernoff information.
"""
import numpy as np
from math import comb, exp, log, sqrt, pi, lgamma
from scipy import stats, optimize

rng = np.random.default_rng(7)

def kl_bern(a, p):
    return a * log(a / p) + (1 - a) * log((1 - a) / (1 - p))

def binom_tail(n, k, p=0.5):
    return stats.binom.sf(k - 1, n, p)

# 1. Fair coin, a = 0.6.
p, a = 0.5, 0.6
I = kl_bern(a, p); lam = log(a * (1 - p) / ((1 - a) * p)); sa = sqrt(a * (1 - a))
print(f"[cramer] I(0.6) = KL(0.6 || 0.5) = {I:.6f}; tilt lambda* = {lam:.4f}")
for n in (10, 100, 1000):
    k = int(np.ceil(n * a - 1e-9))
    ex = binom_tail(n, k)
    ch = exp(-n * I)
    br = exp(-n * I) / ((1 - exp(-lam)) * sa * sqrt(2 * pi * n))  # lattice Bahadur-Rao
    z = (k - n * p) / sqrt(n * p * (1 - p)); clt = stats.norm.sf(z); cltc = stats.norm.sf((k - 0.5 - n * p) / sqrt(n * p * (1 - p)))
    print(f"[cramer] n={n}: exact {ex:.4e}, Chernoff {ch:.4e}, Bahadur-Rao (lattice) {br:.4e}, CLT {clt:.4e}, CLT+cc {cltc:.4e}, -(1/n) log exact = {-log(ex)/n:.4f}")
# a = 0.8 at n = 100: CLT off by orders of magnitude
n = 100; k = 80
ex = binom_tail(n, k); I8 = kl_bern(0.8, 0.5)
print(f"[cramer] n=100, a=0.8: exact {ex:.3e}, Chernoff {exp(-n*I8):.3e}, CLT {stats.norm.sf((k - 50)/5):.3e}, I(0.8) = {I8:.4f}, Gaussian approx (a-p)^2/(2pq) = {(0.3)**2/0.5:.4f}")

# 2. Rate functions.
print(f"[rates] Exp(1): I(2) = 2 - 1 - log 2 = {2 - 1 - log(2):.4f}; I(0.5) = {0.5 - 1 - log(0.5):.4f}")
print(f"[rates] Poisson(1): I(2) = 2 log 2 - 1 = {2*log(2) - 1:.4f}")
# exact check for exponential: P(mean of 50 Exp(1) >= 2) = Gamma tail
n = 50
ex = stats.gamma.sf(2 * n, n)
print(f"[rates] Exp(1), n=50: P(mean >= 2) exact {ex:.3e}, -(1/n) log = {-log(ex)/n:.4f} vs I(2) = {2 - 1 - log(2):.4f}")

# 3. Importance sampling for P(S_100 >= 60), fair coin, tilt to p = 0.6.
n, k, R = 100, 60, 20000
true = binom_tail(n, k)
X = rng.random((R, n)) < 0.5
naive = (X.sum(1) >= k).astype(float)
Y = rng.random((R, n)) < 0.6
s = Y.sum(1)
w = (0.5 / 0.6) ** s * (0.5 / 0.4) ** (n - s)
isw = w * (s >= k)
print(f"[tilt] P(S_100 >= 60) = {true:.5f}; naive {naive.mean():.5f} (rel. sd per sample {naive.std()/naive.mean():.2f}); "
      f"tilted {isw.mean():.5f} (rel. sd per sample {isw.std()/isw.mean():.2f}); variance ratio {naive.var()/isw.var():.1f}")

# 4. Fair die conditioned on mean >= 4 over n = 60 rolls: face frequencies vs the tilted die.
faces = np.arange(1, 7)
def tilted(lmb):
    w = np.exp(lmb * faces); return w / w.sum()
lmb = optimize.brentq(lambda l: tilted(l) @ faces - 4.0, 0, 5)
q = tilted(lmb); D = float(np.sum(q * np.log(q * 6)))
print(f"[sanov] tilt for mean 4: lambda = {lmb:.4f}, q = {np.round(q, 4)}, KL(q || uniform) = {D:.4f}")
n = 60; acc = []
for _ in range(200):
    R = rng.integers(1, 7, size=(200000, n)); m = R.mean(1)
    sel = R[m >= 4.0]
    acc.append(np.stack([(sel == f).mean() for f in faces]) if len(sel) else None)
    if sum(x is not None for x in acc) >= 30: break
acc = [x for x in acc if x is not None]
freq = np.mean(acc, axis=0)
print(f"[sanov] n=60 rolls conditioned on mean >= 4: face frequencies {np.round(freq, 4)}")
# probability of mean >= 4 at n = 60 by exact convolution, vs e^{-n D}
dist = np.array([1.0])
for _ in range(n): dist = np.convolve(dist, np.ones(6) / 6)
# dist[j] = P(sum of n rolls = n + j)
tail = dist[4 * n - n:].sum()
print(f"[sanov] P(mean of 60 rolls >= 4) exact {tail:.3e}; e^(-nD) = {exp(-n*D):.3e}; -(1/n) log = {-log(tail)/n:.4f} vs D = {D:.4f}")

# 5. Method of types: size of a type class.
n = 100; ks = (50, 30, 20)
lc = lgamma(n + 1) - sum(lgamma(k + 1) for k in ks)
H = -sum(k / n * log(k / n) for k in ks)
print(f"[types] n=100, type (0.5,0.3,0.2): log|T| = {lc:.2f}, nH = {n*H:.2f}, lower bound nH - 3 log(n+1) = {n*H - 3*log(n+1):.2f}")

# 6. Testing Bern(0.5) vs Bern(0.6): Stein exponent and Chernoff information.
D01 = kl_bern(0.5, 0.6); D10 = kl_bern(0.6, 0.5)
def mixed(t):  # -log sum p0^(1-t) p1^t
    return -log(0.5 ** (1 - t) * 0.6 ** t + 0.5 ** (1 - t) * 0.4 ** t)
res = optimize.minimize_scalar(lambda t: -mixed(t), bounds=(0, 1), method="bounded")
print(f"[testing] D(P0||P1) = {D01:.5f}, D(P1||P0) = {D10:.5f}, Chernoff information = {mixed(res.x):.5f} at t = {res.x:.3f}")

# 7. LD.15: exact relative variance per sample of the tilted estimator of P(S_100 >= 60), against the tilt q.
from scipy.special import comb as C
n, k = 100, 60
p = binom_tail(n, k)
for q in (0.5, 0.55, 0.6, 0.65, 0.7, 0.8):
    m2 = sum(C(n, j) * (0.25 / q) ** j * (0.25 / (1 - q)) ** (n - j) for j in range(k, n + 1))
    print(f"[LD.15] tilt q={q}: relative variance per sample (E w^2 1 - p^2)/p^2 = {(m2 - p * p) / p ** 2:.2f}")

# 8. LD.4 and LD.8.
print(f"[LD.4] P(Bin(1000, .5) >= 600): Chernoff {exp(-1000 * kl_bern(0.6, 0.5)):.3e}, exact {binom_tail(1000, 600):.3e}")
print(f"[LD.8] P(no sixes in n rolls) = (5/6)^n = e^(-n log 1.2): rate {log(1.2):.4f}")

# 9. LD.14: Gärtner-Ellis rate for the fraction of time a sticky two-state chain spends in state 1.
def lam_chain(l, p):
    T = (1 - p) * (1 + exp(l)); D = (1 - 2 * p) * exp(l)
    return log((T + sqrt(T * T - 4 * D)) / 2)
for p in (0.5, 0.1):
    r = optimize.minimize_scalar(lambda l: -(0.7 * l - lam_chain(l, p)), bounds=(-10, 10), method="bounded")
    print(f"[LD.14] switch prob p={p}: I(0.7) = {-r.fun:.4f}")

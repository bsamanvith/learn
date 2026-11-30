"""Probabilistic programming in miniature: a model written as a program, three inference engines,
and the eight-schools funnel (centred vs non-centred) under HMC.

Run: python3 ppl.py   (numpy and scipy only)
"""
import numpy as np
from scipy import stats

rng = np.random.default_rng(8)

# ---------- a tiny PPL: the model is a function that calls sample() and observe() ----------
class Trace:
    def __init__(self, values=None, rng=None):
        self.values, self.rng, self.logp, self.loglik = dict(values or {}), rng, 0.0, 0.0
    def sample(self, name, dist):
        if name not in self.values:
            self.values[name] = dist.rvs(random_state=self.rng)
        self.logp += dist.logpdf(self.values[name]) if hasattr(dist, "logpdf") else dist.logpmf(self.values[name])
        return self.values[name]
    def observe(self, dist, value):
        lp = np.sum(dist.logpdf(value) if hasattr(dist, "logpdf") else dist.logpmf(value))
        self.logp += lp; self.loglik += lp

def coin(t, data):
    p = t.sample("p", stats.beta(2, 2))
    t.observe(stats.bernoulli(p), data)
    return p

data = np.array([1] * 7 + [0] * 3)
exact = stats.beta(2 + 7, 2 + 3)
print("1. The same coin model, three engines (posterior of p after 7 heads in 10; exact Beta(9, 5))")
print(f"   exact: mean {exact.mean():.4f}, sd {exact.std():.4f}")

# (a) likelihood weighting: run the program forward, weight by the likelihood
W, P = [], []
for _ in range(20000):
    t = Trace(rng=rng); p = coin(t, data); W.append(t.loglik); P.append(p)
W = np.exp(np.array(W) - max(W)); W /= W.sum(); P = np.array(P)
m = (W * P).sum(); print(f"   likelihood weighting (20,000 runs): mean {m:.4f}, sd {np.sqrt((W*(P-m)**2).sum()):.4f}, ESS {1/(W**2).sum():.0f}")

# (b) random-walk Metropolis on the trace, re-running the program to score each proposal
def logp_of(v):
    if not 0 < v < 1: return -np.inf
    t = Trace({"p": v}); coin(t, data); return t.logp
x, lx, ch, acc = 0.5, logp_of(0.5), [], 0
for i in range(20000):
    y = x + 0.15 * rng.normal(); ly = logp_of(y)
    if np.log(rng.random()) < ly - lx: x, lx, acc = y, ly, acc + 1
    ch.append(x)
ch = np.array(ch[2000:]); print(f"   random-walk Metropolis: mean {ch.mean():.4f}, sd {ch.std():.4f}, acceptance {acc/20000:.2f}")

# (c) variational: fit a Beta(a, b) by maximising a Monte Carlo ELBO over a grid
best = None
u = rng.random(4000)
for a in np.arange(5, 13, 0.25):
    for b in np.arange(2, 9, 0.25):
        q = stats.beta(a, b); z = q.ppf(u)
        elbo = np.mean(stats.beta(2, 2).logpdf(z) + 7 * np.log(z) + 3 * np.log1p(-z) - q.logpdf(z))  # same log density as the program, vectorised
        if best is None or elbo > best[0]: best = (elbo, a, b)
q = stats.beta(best[1], best[2]); print(f"   variational Beta({best[1]}, {best[2]}): mean {q.mean():.4f}, sd {q.std():.4f}")

# ---------- eight schools ----------
y = np.array([28, 8, -3, 7, -1, 1, 18, 12.0]); sig = np.array([15, 10, 16, 11, 9, 11, 10, 18.0])

def lhc(tau):  # half-Cauchy(0, 5) log density (up to a constant) and d/d log tau
    return -np.log1p(tau ** 2 / 25), -2 * tau ** 2 / 25 / (1 + tau ** 2 / 25)

def centred(q):
    mu, eta, th = q[0], q[1], q[2:]; tau = np.exp(eta)
    h, dh = lhc(tau)
    lp = -mu ** 2 / 50 + h + eta - np.sum((th - mu) ** 2) / (2 * tau ** 2) - 8 * eta - np.sum((y - th) ** 2 / (2 * sig ** 2))
    g = np.empty(10)
    g[0] = -mu / 25 + np.sum(th - mu) / tau ** 2
    g[1] = dh + 1 + np.sum((th - mu) ** 2) / tau ** 2 - 8
    g[2:] = -(th - mu) / tau ** 2 + (y - th) / sig ** 2
    return lp, g

def noncentred(q):
    mu, eta, z = q[0], q[1], q[2:]; tau = np.exp(eta); r = y - mu - tau * z
    h, dh = lhc(tau)
    lp = -mu ** 2 / 50 + h + eta - np.sum(z ** 2) / 2 - np.sum(r ** 2 / (2 * sig ** 2))
    g = np.empty(10)
    g[0] = -mu / 25 + np.sum(r / sig ** 2)
    g[1] = dh + 1 + np.sum(r * tau * z / sig ** 2)
    g[2:] = -z + r * tau / sig ** 2
    return lp, g

def check_grad(f):
    q = rng.normal(size=10); _, g = f(q); e = 1e-6
    num = np.array([(f(q + e * np.eye(10)[i])[0] - f(q - e * np.eye(10)[i])[0]) / (2 * e) for i in range(10)])
    return np.max(abs(num - g))

@np.errstate(over="ignore", invalid="ignore")
def hmc(f, n, eps, rng, q0):
    q, (lp, g) = q0.copy(), f(q0)
    out, div, acc = [], 0, 0
    for it in range(n):
        p = rng.normal(size=q.size); H0 = -lp + p @ p / 2
        qn, pn, gn = q.copy(), p + eps / 2 * g, g
        L = rng.integers(10, 31); bad = False
        for l in range(L):
            qn = qn + eps * pn
            lpn, gn = f(qn)
            if not np.isfinite(lpn): bad = True; break
            pn = pn + (eps if l < L - 1 else eps / 2) * gn
        H1 = -lpn + pn @ pn / 2 if not bad else np.inf
        if bad or H1 - H0 > 1000: div += 1
        elif np.log(rng.random()) < H0 - H1:
            q, lp, g = qn, lpn, gn; acc += 1
        out.append(q.copy())
    return np.array(out), div, acc / n

def ess(x):
    x = x - x.mean(); n = len(x); ac = np.correlate(x, x, "full")[n - 1:] / (x @ x)
    s = 0
    for k in range(1, n):
        if ac[k] < 0.05: break
        s += ac[k]
    return n / (1 + 2 * s)

print("\n2. Eight schools under HMC (4,000 iterations, step 0.25, 10-30 leapfrog steps)")
print(f"   gradient check (max abs error): centred {check_grad(centred):.1e}, non-centred {check_grad(noncentred):.1e}")
for name, f in [("centred", centred), ("non-centred", noncentred)]:
    draws, div, acc = hmc(f, 4000, 0.25, np.random.default_rng(1), np.r_[0, 1, np.zeros(8)])
    d = draws[500:]; tau = np.exp(d[:, 1])
    print(f"   {name:11}: acceptance {acc:.2f}, divergent {div}, tau mean {tau.mean():.2f}, "
          f"P(tau < 1) {np.mean(tau < 1):.3f}, ESS of log tau {ess(d[:, 1]):.0f}, mu mean {d[:,0].mean():.2f}")

print("\n3. Prior predictive check: logistic regression with 5 standardised predictors")
X = rng.normal(size=(2000, 5))
for s in [10, 2.5, 1]:
    b = rng.normal(0, s, size=(2000, 5)); a = rng.normal(0, s, 2000)
    pr = 1 / (1 + np.exp(-(a + np.sum(X * b, 1))))
    print(f"   prior sd {s:4}: share of prior predictive probabilities below 0.01 or above 0.99: {np.mean((pr < 0.01) | (pr > 0.99)):.2f}")

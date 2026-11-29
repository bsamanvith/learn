"""Hierarchical models: the eight schools. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/hierarchical-models/sims/hierarchical_models.py
"""

import numpy as np
from scipy import stats

y = np.array([28., 8, -3, 7, -1, 1, 18, 12]); s = np.array([15., 10, 16, 11, 9, 11, 10, 18]); J = 8
names = list("ABCDEFGH")

print("== No pooling and complete pooling")
w = 1 / s**2; mu_pool = np.sum(w * y) / np.sum(w); se_pool = np.sqrt(1 / np.sum(w))
print("complete pooling mean", round(mu_pool, 2), "se", round(se_pool, 2))
X2 = np.sum((y - mu_pool)**2 / s**2); print("homogeneity chi2", round(X2, 2), "on 7 df, p", round(stats.chi2.sf(X2, 7), 3))
print("no pooling: A", y[0], "+-", s[0], "95% interval", (y[0] - 1.96 * s[0], y[0] + 1.96 * s[0]))

print("\n== Marginal posterior of tau with a uniform prior on tau (mu integrated out with a flat prior)")
tau = np.linspace(0.0005, 40, 8000)
def cond(t):
    V = s**2 + t**2; Vmu = 1 / np.sum(1 / V); muh = Vmu * np.sum(y / V)
    return V, Vmu, muh
logp = np.empty_like(tau)
for i, t in enumerate(tau):
    V, Vmu, muh = cond(t); logp[i] = 0.5 * np.log(Vmu) - 0.5 * np.sum(np.log(V)) - 0.5 * np.sum((y - muh)**2 / V)
p = np.exp(logp - logp.max()); p /= np.trapezoid(p, tau)
cdf = np.cumsum(p) * (tau[1] - tau[0])
q = lambda a: tau[np.searchsorted(cdf, a)]
print("posterior of tau: mode", round(tau[np.argmax(p)], 2), "median", round(q(0.5), 2), "mean", round(np.trapezoid(tau * p, tau), 2), "95% upper", round(q(0.95), 2),
      "P(tau < 5)", round(np.interp(5, tau, cdf), 3))
print("density ratio p(tau=0)/p(tau=10)", round(np.interp(0.0005, tau, p) / np.interp(10, tau, p), 3))
# Posterior means of theta_j, averaging E[theta_j | tau, y] over p(tau | y).
Eth = np.zeros(J); Eth2 = np.zeros(J); dt = tau[1] - tau[0]
Emu = 0
for i, t in enumerate(tau):
    V, Vmu, muh = cond(t)
    B = s**2 / (s**2 + t**2)  # shrinkage towards mu
    m_t = (1 - B) * y + B * muh  # E[theta | tau, y]
    v_t = (1 - B) * s**2 + B**2 * Vmu  # Var[theta | tau, y]
    Eth += p[i] * m_t * dt; Eth2 += p[i] * (v_t + m_t**2) * dt; Emu += p[i] * muh * dt
sd = np.sqrt(Eth2 - Eth**2)
for nm, a, b, c in zip(names, y, Eth, sd): print(f"  school {nm}: observed {a:5.0f}  posterior mean {b:5.1f}  sd {c:4.1f}")
print("posterior mean of mu", round(Emu, 2))
# E[theta_j | tau, y] at selected tau for the shrinkage plot.
for t in [0.0005, 5, 10, 20, 40]:
    V, Vmu, muh = cond(t); B = s**2 / (s**2 + t**2); print(f"  tau {t:5.1f}: mu-hat {muh:5.2f}, E[theta_A] {(1 - B[0]) * y[0] + B[0] * muh:5.2f}, E[theta_C] {(1 - B[2]) * y[2] + B[2] * muh:5.2f}")

print("\n== Gibbs sampling, centred vs non-centred, 20000 iterations each")
def ess(x):
    x = x - x.mean(); n = len(x); f = np.fft.rfft(x, 2 * n); ac = np.fft.irfft(f * np.conj(f))[:n]; ac /= ac[0]
    s_ = 0.0
    for k in range(1, n // 2):
        pair = ac[2 * k - 1] + ac[2 * k]
        if pair < 0: break
        s_ += pair
    return n / (1 + 2 * s_)
def gibbs_centred(n, seed):
    r = np.random.default_rng(seed); mu, t = 8.0, 5.0; out = np.empty((n, 3))
    for it in range(n):
        prec = 1 / s**2 + 1 / t**2; th = (y / s**2 + mu / t**2) / prec + r.standard_normal(J) / np.sqrt(prec)
        mu = th.mean() + t / np.sqrt(J) * r.standard_normal()
        ss = np.sum((th - mu)**2); t = np.sqrt(ss / 2 / r.gamma((J - 1) / 2))
        out[it] = mu, t, th[0]
    return out
def gibbs_noncentred(n, seed):
    r = np.random.default_rng(seed); mu, t = 8.0, 5.0; eta = np.zeros(J); out = np.empty((n, 3))
    for it in range(n):
        prec = 1 + t**2 / s**2; eta = (t * (y - mu) / s**2) / prec + r.standard_normal(J) / np.sqrt(prec)
        pm = np.sum(1 / s**2); mu = np.sum((y - t * eta) / s**2) / pm + r.standard_normal() / np.sqrt(pm)
        pt = np.sum(eta**2 / s**2); t = np.sum(eta * (y - mu) / s**2) / pt + r.standard_normal() / np.sqrt(pt)
        out[it] = mu, abs(t), mu + t * eta[0]
    return out
for name, fn in [("centred", gibbs_centred), ("non-centred", gibbs_noncentred)]:
    o = fn(20000, 3)[1000:]
    print(f"{name:12s} tau: mean {o[:, 1].mean():5.2f} median {np.median(o[:, 1]):5.2f} 95% {np.quantile(o[:, 1], 0.95):5.2f} P(tau<1) {np.mean(o[:, 1] < 1):.3f} ESS {ess(o[:, 1]):7.0f};"
          f" theta_A mean {o[:, 2].mean():5.2f} ESS {ess(o[:, 2]):7.0f}; mu ESS {ess(o[:, 0]):7.0f}")
print("grid answer: P(tau < 1) =", round(np.interp(1, tau, cdf), 3))

print("\n== Hyperpriors: an improper p(tau) ~ 1/tau gives an improper posterior; likelihood at tau -> 0 is",
      round(np.exp(logp[0] - logp.max()), 3), "of its maximum (finite and positive)")

print("\n== Exercises")
# HM.1 shrinkage factor for school A at tau = 10, mu = 7.7
B = 15**2 / (15**2 + 10**2); print("HM.1 B_A at tau = 10:", round(B, 3), "estimate", round((1 - B) * 28 + B * 7.7, 2))
# HM.2 complete pooling with equal sigma
print("HM.3 normal-normal: prior N(0, 10^2), sigma 15, y 28:", round(28 * 100 / 325, 2))
# HM.4 de Finetti exchangeable but not independent: P(X2=1 | X1=1) for p ~ Beta(1,1)
print("HM.4 P(X2 = 1 | X1 = 1) under p ~ U(0,1):", 2 / 3)

print("\n== Sensitivity: half-Cauchy(0, 25) prior on tau instead of uniform")
pc = p * (1 / (1 + (tau / 25)**2)); pc /= np.trapezoid(pc, tau); cdfc = np.cumsum(pc) * dt
EthC = np.zeros(J)
for i, t in enumerate(tau):
    V, Vmu, muh = cond(t); B = s**2 / (s**2 + t**2); EthC += pc[i] * ((1 - B) * y + B * muh) * dt
print("tau median", round(tau[np.searchsorted(cdfc, 0.5)], 2), "95%", round(tau[np.searchsorted(cdfc, 0.95)], 2), "posterior means", np.round(EthC, 1))

print("\n== Exact sampling (grid tau, then mu, then theta): P(school A has the largest effect)")
r = np.random.default_rng(5); M = 100000
ts = np.interp(r.random(M), cdf / cdf[-1], tau); best = np.zeros(J)
V = s[None, :]**2 + ts[:, None]**2; Vmu = 1 / np.sum(1 / V, 1); muh = Vmu * np.sum(y / V, 1)
mus = muh + np.sqrt(Vmu) * r.standard_normal(M); B = s**2 / V
ths = (1 - B) * y + B * mus[:, None] + np.sqrt((1 - B) * s**2) * r.standard_normal((M, J))
print("P(largest):", dict(zip(names, np.round(np.bincount(np.argmax(ths, 1), minlength=J) / M, 3))))
print("check posterior means by sampling", np.round(ths.mean(0), 1))

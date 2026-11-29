"""Variational inference. Every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/variational-inference/sims/variational_inference.py
"""

import numpy as np
from scipy import stats, special, integrate, optimize

print("== Hook: mean-field Gaussian fit to a correlated Gaussian, rho = 0.9, unit variances")
rho = 0.9; Sig = np.array([[1, rho], [rho, 1]]); Lam = np.linalg.inv(Sig)
print("reverse-KL (VI) variances 1/Lam_ii:", 1 / np.diag(Lam), "sd", np.sqrt(1 / np.diag(Lam)))
print("forward-KL (moment matching) variances:", np.diag(Sig))
print("95% interval width ratio VI/true:", np.sqrt(1 - rho**2))
# Coverage of VI 95% interval for z1 under the true posterior
print("true prob mass inside VI 95% interval:", 2 * stats.norm.cdf(1.96 * np.sqrt(1 - rho**2)) - 1)

print("\n== ELBO identity: z ~ N(0,1), x | z ~ N(z,1), x = 2")
x = 2.0; logpx = stats.norm.logpdf(x, 0, np.sqrt(2)); print("log p(x)", logpx, "posterior N(1, 0.5)")
def elbo(m, s):
    return -0.5 * np.log(2 * np.pi) - 0.5 * ((x - m)**2 + s**2) - (0.5 * (m**2 + s**2) - 0.5 - np.log(s))
def kl_q_post(m, s):
    return np.log(np.sqrt(0.5) / s) + (s**2 + (m - 1)**2) / (2 * 0.5) - 0.5
for m, s in [(0, 1), (1, np.sqrt(0.5)), (1.5, 0.5)]:
    print(f"q = N({m}, {s**2:.3f}): ELBO {elbo(m, s):.4f}  KL {kl_q_post(m, s):.4f}  sum {elbo(m, s) + kl_q_post(m, s):.4f}")

print("\n== CAVI for a normal with unknown mean and precision (Bishop 10.1.3)")
r = np.random.default_rng(0); data = r.normal(1.0, 2.0, 20); N = len(data); xb = data.mean(); s2 = data.var()
mu0, lam0, a0, b0 = 0.0, 1.0, 1.0, 1.0
Et = 1.0; hist = []
for it in range(8):
    muN = (lam0 * mu0 + N * xb) / (lam0 + N); lamN = (lam0 + N) * Et
    aN = a0 + (N + 1) / 2
    Emu, Emu2 = muN, muN**2 + 1 / lamN
    bN = b0 + 0.5 * (np.sum(data**2) - 2 * Emu * np.sum(data) + N * Emu2 + lam0 * (Emu2 - 2 * mu0 * Emu + mu0**2))
    Et = aN / bN
    hist.append((muN, 1 / np.sqrt(lamN), Et))
print("data mean", xb.round(4), "sd", np.sqrt(s2).round(4))
for i, h in enumerate(hist[:4] + hist[-1:]): print("iter", i if i < 4 else len(hist) - 1, "mu", round(h[0], 4), "sd(mu)", round(h[1], 4), "E tau", round(h[2], 4))
# exact Normal-Gamma posterior
lamE = lam0 + N; muE = (lam0 * mu0 + N * xb) / lamE; aE = a0 + N / 2
bE = b0 + 0.5 * (N * s2 + lam0 * N * (xb - mu0)**2 / lamE)
sd_mu_exact = np.sqrt(bE / (aE * lamE) * (2 * aE) / (2 * aE - 2))   # Student t marginal variance
print("exact: mu", round(muE, 4), "sd(mu)", round(sd_mu_exact, 4), "E tau", round(aE / bE, 4))
print("VI sd(mu) / exact:", round(hist[-1][1] / sd_mu_exact, 4))

print("\n== Gradient estimators: target log p(z) = log N(z; 3, 1) (unnormalised ok), q = N(m, 1) at m = 0")
r = np.random.default_rng(1); S = 200000; eps = r.standard_normal(S); z = 0 + eps
logp = lambda z: -0.5 * (z - 3)**2; logq = lambda z: -0.5 * z**2
score = (logp(z) - logq(z)) * (z - 0)
reparam = (-(z - 3)) - (-z)  # d/dz [log p - log q] times dz/dm = 1
print("true gradient d ELBO/dm = 3")
print(f"score function: mean {score.mean():.3f} sd {score.std():.3f}")
print(f"reparameterisation: mean {reparam.mean():.3f} sd {reparam.std():.3f}")
print("samples for SE 0.1: score", int((score.std() / 0.1)**2), " reparam", int((reparam.std() / 0.1)**2) if reparam.std() > 0 else 1)
# A more typical case: s = 1 but target variance 0.5
logp2 = lambda z: -(z - 3)**2
rp2 = (-2 * (z - 3)) - (-z); sc2 = (logp2(z) - logq(z)) * z
print(f"target N(3, 0.5): score sd {sc2.std():.3f}, reparam sd {rp2.std():.3f}, means {sc2.mean():.3f} {rp2.mean():.3f}")

print("\n== Bimodal target: 0.5 N(-d,1) + 0.5 N(d,1), d = 2.5; best Gaussian by reverse and forward KL")
d = 2.5
zg = np.linspace(-12, 12, 4001); dz = zg[1] - zg[0]
p = 0.5 * stats.norm.pdf(zg, -d, 1) + 0.5 * stats.norm.pdf(zg, d, 1)
def rkl(th):
    m, ls = th; q = stats.norm.pdf(zg, m, np.exp(ls)); ok = q > 1e-300
    return np.sum(q[ok] * (np.log(q[ok]) - np.log(p[ok] + 1e-300))) * dz
best = min((optimize.minimize(rkl, [m0, 0.0]) for m0 in [-3, 0.0, 3]), key=lambda o: o.fun)
print("reverse KL optimum: m", best.x[0].round(3), "sd", np.exp(best.x[1]).round(3), "KL", best.fun.round(3))
cen = optimize.minimize(rkl, [0.0, 1.0]); print("stationary point at the centre: m", cen.x[0].round(3), "sd", np.exp(cen.x[1]).round(3), "KL", cen.fun.round(3))
print("forward KL (moment match): m 0, sd", np.sqrt(1 + d**2).round(3))
qf = stats.norm.pdf(zg, 0, np.sqrt(1 + d**2)); print("forward KL value", (np.sum(p * (np.log(p) - np.log(qf))) * dz).round(3))

print("\n== Exercise VI.2: KL(q||p) for N(0,1) vs N(1,1/2) done above; VI.6 mean-field for rho=0.5")
for rho in [0.5, 0.99]: print(rho, "VI var", 1 - rho**2)
print("\n== VI.14: CAVI on 2D Gaussian converges geometrically at rate rho^2")
mu = np.array([1.0, -1.0]); rho = 0.9; Lam = np.linalg.inv(np.array([[1, rho], [rho, 1]])); m = np.array([-2.0, 2.0])
errs = []
for it in range(10):
    m[0] = mu[0] - Lam[0, 1] / Lam[0, 0] * (m[1] - mu[1]); m[1] = mu[1] - Lam[1, 0] / Lam[1, 1] * (m[0] - mu[0])
    errs.append(np.abs(m - mu).max())
print("errors", np.round(errs[:5], 4), "ratio", round(errs[3] / errs[2], 4), "rho^2 =", rho**2)

print("\n== Bimodal target, by separation: reverse-KL fits started at the centre and at a mode")
for d in [1.0, 1.5, 2.0, 2.5, 3.0, 4.0]:
    p = 0.5 * stats.norm.pdf(zg, -d, 1) + 0.5 * stats.norm.pdf(zg, d, 1)
    def rkl(th, p=p):
        m, ls = th; q = stats.norm.pdf(zg, m, np.exp(ls)); ok = q > 1e-300
        return np.sum(q[ok] * (np.log(q[ok]) - np.log(p[ok] + 1e-300))) * dz
    c = optimize.minimize(rkl, [0.0, np.log(d + 1)], method="Nelder-Mead"); mo = optimize.minimize(rkl, [d, 0.0], method="Nelder-Mead")
    print(f"d={d}: centre fit m {c.x[0]:.2f} sd {np.exp(c.x[1]):.2f} KL {c.fun:.3f} | mode fit m {mo.x[0]:.2f} sd {np.exp(mo.x[1]):.2f} KL {mo.fun:.3f}")

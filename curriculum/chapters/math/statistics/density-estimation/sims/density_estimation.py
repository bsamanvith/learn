"""Density estimation: histograms, kernel density estimates, bias-variance, rates, bandwidth selection, dimension.

Run: python3 curriculum/chapters/math/statistics/density-estimation/sims/density_estimation.py
"""

import numpy as np
from scipy import stats, optimize, signal

# Target: a bimodal mixture, 0.6 N(0, 1) + 0.4 N(3, 0.5^2).
W, M, S = np.array([0.6, 0.4]), np.array([0.0, 3.0]), np.array([1.0, 0.5])
grid = np.linspace(-4, 6, 2001); dx = grid[1] - grid[0]
f = lambda x: sum(w * stats.norm.pdf(x, m, s) for w, m, s in zip(W, M, S))
F = f(grid)


def sample(r, n):
    c = r.uniform(size=n) < W[1]; return np.where(c, r.normal(M[1], S[1], n), r.normal(M[0], S[0], n))


def kde(x, h, at=grid):
    return stats.norm.pdf((at[:, None] - x[None, :]) / h).sum(1) / (len(x) * h)


def hist(x, b, origin=0.0, at=grid):
    k = np.floor((at - origin) / b).astype(int); idx = np.floor((x - origin) / b).astype(int)
    lo = min(k.min(), idx.min()); cnt = np.bincount(idx - lo, minlength=k.max() - lo + 1)
    return cnt[k - lo] / (len(x) * b)


def kde_fast(x, h):
    """Binned KDE on the grid: linear binning is overkill here, simple binning at spacing dx."""
    cnt = np.bincount(np.clip(np.round((x - grid[0]) / dx).astype(int), 0, len(grid) - 1), minlength=len(grid))
    m = int(np.ceil(5 * h / dx)); ker = stats.norm.pdf(np.arange(-m, m + 1) * dx / h) / h
    return signal.fftconvolve(cnt, ker, mode="same") / len(x)


ise = lambda est: np.sum((est - F) ** 2) * dx

# Roughness of f'' for the mixture (numerically): R(f'') = int f''^2.
f2 = np.gradient(np.gradient(F, dx), dx); Rf2 = np.sum(f2 ** 2) * dx
f1 = np.gradient(F, dx); Rf1 = np.sum(f1 ** 2) * dx
RK = 1 / (2 * np.sqrt(np.pi))   # Gaussian kernel, sigma_K^2 = 1
sd_mix = np.sqrt(np.sum(W * (S ** 2 + M ** 2)) - np.sum(W * M) ** 2)
print("== Target 0.6 N(0,1) + 0.4 N(3, 0.25): sd", round(sd_mix, 3), "R(f')", round(Rf1, 4), "R(f'')", round(Rf2, 4))

for n in [100, 1000]:
    hopt = (RK / (Rf2 * n)) ** 0.2; amise = 1.25 * (RK ** 0.8) * (Rf2 ** 0.2) * n ** -0.8
    bopt = (6 / (Rf1 * n)) ** (1 / 3); amise_h = 0.75 * (6 * Rf1) ** (1 / 3) * n ** (-2 / 3) * (6 / 6) ** 0  # (3/4)(6)^{1/3} R(f')^{1/3} n^{-2/3}
    amise_h = (3 / 4) * 6 ** (1 / 3) * Rf1 ** (1 / 3) * n ** (-2 / 3)
    silver = 0.9 * min(sd_mix, stats.iqr(sample(np.random.default_rng(0), 200000)) / 1.34) * n ** -0.2
    print(f"n {n}: AMISE-optimal h {hopt:.3f} (AMISE {amise:.5f}); Silverman's rule h {silver:.3f}; normal-reference 1.06 sd n^-1/5 {1.06 * sd_mix * n ** -0.2:.3f};"
          f" AMISE-optimal histogram bin {bopt:.3f} (AMISE {amise_h:.5f})")

print("\n== MISE by simulation (200 samples each): KDE at its best h and histogram at its best bin width")
r = np.random.default_rng(1)
hs = np.exp(np.linspace(np.log(0.03), np.log(1.5), 40)); bs = np.exp(np.linspace(np.log(0.05), np.log(2.0), 40))
res = {}
for n in [100, 400, 1600, 6400]:
    mk, mh = np.zeros(len(hs)), np.zeros(len(bs))
    for _ in range(200):
        x = sample(r, n)
        mk += [ise(kde_fast(x, h)) for h in hs]
        mh += [ise(hist(x, b, r.uniform() * b)) for b in bs]
    mk /= 200; mh /= 200; res[n] = (mk.min(), mh.min())
    print(f"  n {n:5d}: KDE MISE {mk.min():.5f} at h {hs[mk.argmin()]:.3f};  histogram MISE {mh.min():.5f} at bin {bs[mh.argmin()]:.3f}")
ns = np.array(list(res)); km = np.array([v[0] for v in res.values()]); hm = np.array([v[1] for v in res.values()])
print("  fitted rates: KDE n^", round(np.polyfit(np.log(ns), np.log(km), 1)[0], 3), " histogram n^", round(np.polyfit(np.log(ns), np.log(hm), 1)[0], 3), " (theory -0.8 and -0.667)")

print("\n== One sample, n = 200: bandwidth choices and their ISE")
r = np.random.default_rng(4); x = sample(r, 200)
sd = x.std(ddof=1); iq = stats.iqr(x)
h_nr = 1.06 * sd * 200 ** -0.2; h_s = 0.9 * min(sd, iq / 1.34) * 200 ** -0.2


def lscv(h):
    d = x[:, None] - x[None, :]
    term1 = stats.norm.pdf(d, scale=np.sqrt(2) * h).sum() / 200 ** 2
    k = stats.norm.pdf(d / h) / h; np.fill_diagonal(k, 0)
    return term1 - 2 * k.sum() / (200 * 199)


hgrid = np.exp(np.linspace(np.log(0.05), np.log(1.5), 200)); cv = [lscv(h) for h in hgrid]; h_cv = hgrid[int(np.argmin(cv))]
isel = [ise(kde(x, h)) for h in hgrid]; h_or = hgrid[int(np.argmin(isel))]
for nm, h in [("normal reference 1.06 s n^-1/5", h_nr), ("Silverman 0.9 min(s, IQR/1.34) n^-1/5", h_s), ("least-squares CV", h_cv), ("oracle (minimises ISE)", h_or)]:
    est = kde(x, h); peaks = np.sum((est[1:-1] > est[:-2]) & (est[1:-1] > est[2:]) & (est[1:-1] > 0.02))
    print(f"  {nm:40s} h {h:.3f}  ISE {ise(est):.5f}  modes {peaks}")
def modes(e): return int(np.sum((e[1:-1] > e[:-2]) & (e[1:-1] >= e[2:]) & (e[1:-1] > 0.01)))
for b in [2.0, 0.5, 0.1]:
    centres = np.arange(-4 + b / 2, 6, b); print(f"  histogram, bin width {b}: {modes(hist(x, b, 0.0, centres))} local maxima")
for h in [1.2, 0.357, 0.05]:
    print(f"  KDE, h = {h}: {modes(kde(x, h))} modes, ISE {ise(kde(x, h)):.4f}")

print("\n== Curse of dimension: smallest n with relative MSE < 0.1 at the mode, standard normal in d dims, Gaussian kernel, best h")
for d in range(1, 11):
    def rel(n, h):
        Ef = (2 * np.pi * (1 + h * h)) ** (-d / 2); f0 = (2 * np.pi) ** (-d / 2)
        EK2 = (4 * np.pi * h * h) ** (-d / 2) * (2 * np.pi * (1 + h * h / 2)) ** (-d / 2)
        return ((Ef - f0) ** 2 + (EK2 - Ef ** 2) / n) / f0 ** 2
    def best(n): return optimize.minimize_scalar(lambda lh: rel(n, np.exp(lh)), bounds=(-5, 2), method="bounded").fun
    lo, hi = 1, 1e9
    while hi / lo > 1.01:
        mid = np.sqrt(lo * hi); (hi, lo) = (mid, lo) if best(mid) < 0.1 else (hi, mid)
    print(f"  d {d:2d}: n ~ {hi:,.0f}")

print("\n== Exercises")
print("DE.2 Gaussian kernel R(K) =", round(RK, 4))
print("DE.4 normal reference h for n=1000, sd 1:", round(1.06 * 1000 ** -0.2, 3))

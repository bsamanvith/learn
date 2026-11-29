"""M-estimators and robust statistics: location, efficiency under contamination, influence, and robust regression.

Run: python3 curriculum/chapters/math/statistics/m-estimation-and-robustness/sims/m_estimation.py
"""

import numpy as np
from scipy import stats, integrate

# Newcomb's 1882 measurements of the time for light to travel 7442 m, in deviations from 24,800 ns (Stigler 1977).
NEWCOMB = np.array([28, 26, 33, 24, 34, -44, 27, 16, 40, -2, 29, 22, 24, 21, 25, 30, 23, 29, 31, 19, 24, 20, 36, 32, 36, 28, 25, 21, 28,
                    29, 37, 25, 28, 26, 30, 32, 36, 26, 30, 22, 36, 23, 27, 27, 28, 27, 31, 27, 26, 33, 26, 32, 32, 24, 39, 28, 24, 25, 32,
                    25, 29, 27, 28, 29, 16, 23], float)


def mad(x): return 1.4826 * np.median(np.abs(x - np.median(x)))


def huber_loc(x, k=1.345, s=None):
    s = mad(x) if s is None else s; m = np.median(x)
    for _ in range(200):
        r = (x - m) / s; w = np.where(np.abs(r) <= k, 1.0, k / np.maximum(np.abs(r), 1e-12)); m_new = np.sum(w * x) / np.sum(w)
        if abs(m_new - m) < 1e-10: break
        m = m_new
    return m


def biweight_loc(x, c=4.685, s=None):
    s = mad(x) if s is None else s; m = np.median(x)
    for _ in range(200):
        r = (x - m) / s; w = np.where(np.abs(r) < c, (1 - (r / c) ** 2) ** 2, 0.0); m_new = np.sum(w * x) / np.sum(w)
        if abs(m_new - m) < 1e-10: break
        m = m_new
    return m


def trim(x, a=0.1): return stats.trim_mean(x, a)


x = NEWCOMB
print("== Newcomb, n =", len(x))
print("mean", round(x.mean(), 2), "sd", round(x.std(ddof=1), 2), "median", np.median(x), "MAD", round(mad(x), 2))
print("10% trimmed", round(trim(x), 2), "20% trimmed", round(trim(x, 0.2), 2), "Huber", round(huber_loc(x), 2), "biweight", round(biweight_loc(x), 2))
xs = x[x > 0]
print("without the two outliers: mean", round(xs.mean(), 2), "sd", round(xs.std(ddof=1), 2), "median", np.median(xs), "Huber", round(huber_loc(xs), 2))
print("SE of mean: all", round(x.std(ddof=1) / np.sqrt(66), 2), "; without outliers", round(xs.std(ddof=1) / np.sqrt(64), 2))

# Sensitivity curve: move one observation (the -44) across a range.
print("\n== Sensitivity: replace -44 by v")
for v in [-1000, -44, 0, 27, 60, 1000]:
    y = x.copy(); y[5] = v
    print(f"  v {v:6d}: mean {y.mean():7.2f} median {np.median(y):5.1f} Huber {huber_loc(y):6.2f} biweight {biweight_loc(y):6.2f} 10%-trim {trim(y):6.2f}")


# Asymptotic variances at a distribution F for psi functions: V = E psi^2 / (E psi')^2.
def asyvar_psi(psi, dpsi, pdf):
    a = integrate.quad(lambda z: psi(z) ** 2 * pdf(z), -np.inf, np.inf, limit=200)[0]
    b = integrate.quad(lambda z: dpsi(z) * pdf(z), -np.inf, np.inf, limit=200)[0]
    return a / b ** 2


k = 1.345
psiH = lambda z: np.clip(z, -k, k); dpsiH = lambda z: float(abs(z) <= k)
c = 4.685
psiB = lambda z: z * (1 - (z / c) ** 2) ** 2 if abs(z) < c else 0.0
dpsiB = lambda z: (1 - (z / c) ** 2) * (1 - 5 * (z / c) ** 2) if abs(z) < c else 0.0
print("\n== Asymptotic relative efficiency vs the mean at N(0,1) (fixed scale 1)")
phi = stats.norm.pdf
print("median", round((1 / (4 * phi(0) ** 2)) ** -1, 3), "Huber 1.345", round(1 / asyvar_psi(psiH, dpsiH, phi), 3), "biweight 4.685", round(1 / asyvar_psi(psiB, dpsiB, phi), 3))

print("\n== Contaminated normal (1 - e) N(0,1) + e N(0, 9): asymptotic variances (scale fixed at 1)")
for e in [0, 0.01, 0.05, 0.1, 0.2]:
    pdf = lambda z, e=e: (1 - e) * phi(z) + e * phi(z / 3) / 3
    vmean = 1 - e + 9 * e
    vmed = 1 / (4 * pdf(0) ** 2)
    print(f"  e {e:4.2f}: mean {vmean:.3f}  median {vmed:.3f}  Huber {asyvar_psi(psiH, dpsiH, pdf):.3f}  biweight {asyvar_psi(psiB, dpsiB, pdf):.3f}")

# Tukey's 1960 comparison: mean absolute deviation vs sd as estimates of scale.
print("\n== Tukey (1960): efficiency of mean absolute deviation relative to sd, scale family (1-e)N(0,1)+eN(0,9)")
for e in [0, 0.001, 0.002, 0.01, 0.05]:
    s2 = (1 - e) + 9 * e; m4 = 3 * ((1 - e) + 81 * e); d1 = np.sqrt(2 / np.pi) * ((1 - e) + 3 * e)
    # asymptotic var of s: (m4 - s2^2)/(4 s2); of d: s2 - d1^2. Compare squared coefficients of variation.
    cv_s = (m4 - s2 ** 2) / (4 * s2) / s2; cv_d = (s2 - d1 ** 2) / d1 ** 2
    print(f"  e {e:5.3f}: ARE(d vs s) = {cv_s / cv_d:.3f}")

# Robust regression.
print("\n== Regression: 30 points on y = 1 + 2x + N(0, 0.5^2), x ~ U(0, 5), with contamination")
r = np.random.default_rng(11)


def irls(X, y, wfun, beta, iters=100):
    for _ in range(iters):
        res = y - X @ beta; s = mad(res); w = wfun(res / s)
        W = np.sqrt(w); b_new = np.linalg.lstsq(X * W[:, None], y * W, rcond=None)[0]
        if np.max(np.abs(b_new - beta)) < 1e-9: break
        beta = b_new
    return beta


def lts(X, y, h, r, nsub=2000):
    best, bb = np.inf, None
    for _ in range(nsub):
        idx = r.choice(len(y), 2, replace=False)
        try: b = np.linalg.solve(X[idx], y[idx])
        except np.linalg.LinAlgError: continue
        for _ in range(3):  # concentration steps
            keep = np.argsort((y - X @ b) ** 2)[:h]; b = np.linalg.lstsq(X[keep], y[keep], rcond=None)[0]
        obj = np.sort((y - X @ b) ** 2)[:h].sum()
        if obj < best: best, bb = obj, b
    return bb


wH = lambda u: np.where(np.abs(u) <= 1.345, 1, 1.345 / np.maximum(np.abs(u), 1e-12))
wB = lambda u: np.where(np.abs(u) < 4.685, (1 - (u / 4.685) ** 2) ** 2, 0)
x0 = r.uniform(0, 5, 30); y0 = 1 + 2 * x0 + 0.5 * r.standard_normal(30)
for kind in ["none", "vertical", "leverage"]:
    xx, yy = x0.copy(), y0.copy()
    if kind == "vertical": yy[:6] = yy[:6] + 12           # 20% gross errors in y
    if kind == "leverage": xx[:6] = r.uniform(9, 10, 6); yy[:6] = r.uniform(0, 1, 6)  # 20% bad leverage points
    X = np.column_stack([np.ones(30), xx])
    ols = np.linalg.lstsq(X, yy, rcond=None)[0]; hub = irls(X, yy, wH, ols)
    l = lts(X, yy, 16, np.random.default_rng(5)); mm = irls(X, yy, wB, l)
    print(f"  {kind:9s}: slope OLS {ols[1]:6.3f}  Huber {hub[1]:6.3f}  LTS {l[1]:6.3f}  LTS->biweight (MM-type) {mm[1]:6.3f}   (true 2)")

print("\n== Exercises")
print("RB.1 breakdown: mean 1/n; median ~ 1/2; 10% trimmed 0.1")
print("RB.4 median efficiency 2/pi =", round(2 / np.pi, 3))
print("RB.5 Huber k=1.345 efficiency", round(1 / asyvar_psi(psiH, dpsiH, phi), 3))

"""Conformal prediction: split conformal, the coverage guarantee, scores, covariate shift and online conformal.

Run: python3 curriculum/chapters/math/statistics/conformal-prediction/sims/conformal_prediction.py
"""

import numpy as np
from scipy import stats

ALPHA = 0.1


def data(r, n, noise="normal", het=1.5, xs=None):
    x = r.uniform(size=n) if xs is None else xs
    e = {"normal": r.normal(size=n), "cauchy": r.standard_cauchy(size=n)}[noise]
    return x, 1 + 2 * x + 3 * np.sin(4 * x) * 0 + (0.25 + het * x) * e


def qhat(scores, alpha=ALPHA):
    n = len(scores); k = int(np.ceil((n + 1) * (1 - alpha)))
    return np.inf if k > n else np.sort(scores)[k - 1]


def fit_poly(x, y, d):
    return np.polynomial.Polynomial.fit(x, y, d)


# 1. Hook: three models, all wrapped by split conformal (train 500, calibrate 500), 500 repetitions
print("1. Split conformal, alpha = 0.1, n_train = n_cal = 500: coverage and mean width over 500 repetitions")
for noise in ("normal", "cauchy"):
    for name, make in (("linear fit", lambda x, y: fit_poly(x, y, 1)), ("constant (mean)", lambda x, y: (lambda m: (lambda t: np.full_like(t, m)))(y.mean())),
                       ("degree-15 polynomial", lambda x, y: fit_poly(x, y, 15))):
        r = np.random.default_rng(1); cov, wid = [], []
        for _ in range(500):
            xt, yt = data(r, 500, noise); xc, yc = data(r, 500, noise); xn, yn = data(r, 2000, noise)
            f = make(xt, yt); q = qhat(np.abs(yc - f(xc)))
            cov.append(np.mean(np.abs(yn - f(xn)) <= q)); wid.append(2 * q)
        print(f"  {noise:6s} {name:22s}: coverage {np.mean(cov):.3f} (sd over calibration sets {np.std(cov):.3f}), median width {np.median(wid):.2f}")

# 2. Distribution of coverage given the calibration set: Beta(k, n + 1 - k)
print("\n2. Coverage conditional on the calibration set, n_cal = 100 and 1000")
for n in (20, 100, 1000):
    k = int(np.ceil((n + 1) * (1 - ALPHA))); B = stats.beta(k, n + 1 - k)
    r = np.random.default_rng(2); sims = []
    for _ in range(4000):
        s = np.abs(r.normal(size=n)); q = qhat(s); sims.append(2 * stats.norm.cdf(q) - 1)
    print(f"  n = {n:4d}: k = {k}, theory mean {B.mean():.4f} sd {B.std():.4f}, 5th pct {B.ppf(0.05):.3f}; simulated mean {np.mean(sims):.4f} sd {np.std(sims):.4f}; upper bound 1 - a + 1/(n+1) = {1 - ALPHA + 1 / (n + 1):.4f}")

# 3. Conditional coverage by region: absolute residual vs normalised residual vs CQR
print("\n3. Coverage by region (x < 1/3, x > 2/3) on heteroscedastic data, n_train = n_cal = 500, 500 repetitions")
def qr_line(x, y, tau, iters=60):
    # quantile regression of y on (1, x) by iteratively reweighted least squares (approximate; adequate here)
    X = np.column_stack([np.ones_like(x), x]); b = np.linalg.lstsq(X, y, rcond=None)[0]
    for _ in range(iters):
        r = y - X @ b; w = np.where(r >= 0, tau, 1 - tau) / np.maximum(np.abs(r), 1e-4)
        b = np.linalg.solve(X.T @ (w[:, None] * X), X.T @ (w * y))
    return lambda t: b[0] + b[1] * t
res = {k: [] for k in ("absolute residual", "normalised residual", "CQR")}
r = np.random.default_rng(3)
for _ in range(500):
    xt, yt = data(r, 500); xc, yc = data(r, 500); xn, yn = data(r, 3000)
    f = fit_poly(xt, yt, 1)
    sfit = fit_poly(xt, np.abs(yt - f(xt)), 1)  # spread model: E|residual| linear in x
    sd = lambda t: np.maximum(sfit(t), 0.05)
    lo, hi = qr_line(xt, yt, 0.05), qr_line(xt, yt, 0.95)
    out = {}
    q = qhat(np.abs(yc - f(xc))); out["absolute residual"] = (f(xn) - q, f(xn) + q)
    q = qhat(np.abs(yc - f(xc)) / sd(xc)); out["normalised residual"] = (f(xn) - q * sd(xn), f(xn) + q * sd(xn))
    q = qhat(np.maximum(lo(xc) - yc, yc - hi(xc))); out["CQR"] = (lo(xn) - q, hi(xn) + q)
    for k, (l, h) in out.items():
        inn = (yn >= l) & (yn <= h); res[k].append([inn.mean(), inn[xn < 1 / 3].mean(), inn[xn > 2 / 3].mean(), np.mean(h - l), np.mean((h - l)[xn < 1 / 3]), np.mean((h - l)[xn > 2 / 3])])
for k, v in res.items():
    v = np.mean(v, 0); print(f"  {k:20s}: overall {v[0]:.3f}, x<1/3 {v[1]:.3f}, x>2/3 {v[2]:.3f}; width {v[3]:.2f} (left {v[4]:.2f}, right {v[5]:.2f})")

# 4. Classification: LAC (1 - p of true class) vs APS, 4 classes, known-ish probabilities
print("\n4. Classification sets, 4 Gaussian classes in 1-D, alpha = 0.1, n_cal = 1000, 300 repetitions")
mus = np.array([0, 1.5, 3, 4.5]); SD = 1.0
def post(x):
    l = stats.norm.pdf(x[:, None], mus[None, :], SD); return l / l.sum(1, keepdims=True)
def gen(r, n):
    y = r.integers(0, 4, n); return r.normal(mus[y], SD), y
r = np.random.default_rng(4); out = {"LAC": [], "APS": []}
for _ in range(300):
    xc, yc = gen(r, 1000); xn, yn = gen(r, 3000); pc, pn = post(xc), post(xn)
    q = qhat(1 - pc[np.arange(1000), yc]); S = pn >= 1 - q
    out["LAC"].append([S[np.arange(3000), yn].mean(), S.sum(1).mean(), (S.sum(1) == 0).mean()])
    def aps_score(p, y, u):
        o = np.argsort(-p, 1); ps = np.take_along_axis(p, o, 1); cs = np.cumsum(ps, 1)
        rank = np.argmax(o == y[:, None], 1); return cs[np.arange(len(y)), rank] - u * ps[np.arange(len(y)), rank]
    q = qhat(aps_score(pc, yc, r.uniform(size=1000)))
    # set: classes whose randomised cumulative mass <= q
    u = r.uniform(size=3000); S = np.zeros_like(pn, bool)
    for c in range(4): S[:, c] = aps_score(pn, np.full(3000, c), u) <= q
    out["APS"].append([S[np.arange(3000), yn].mean(), S.sum(1).mean(), (S.sum(1) == 0).mean()])
for k, v in out.items():
    v = np.mean(v, 0); print(f"  {k}: coverage {v[0]:.3f}, mean set size {v[1]:.2f}, empty sets {v[2]:.3f}")
xn = np.array([-1.0, 0.75, 2.25]); print("  posterior at x = -1, 0.75, 2.25:", np.round(post(xn), 3))

# 5. Covariate shift: test x ~ Beta(4, 1) (mostly large x), train/cal x ~ U(0,1); weights w(x) = 4x^3
print("\n5. Covariate shift: calibration x ~ U(0, 1), test x ~ Beta(4, 1); 500 repetitions, n_cal = 500")
r = np.random.default_rng(5); cu, cw, wu, ww = [], [], [], []
for _ in range(500):
    xt, yt = data(r, 500); xc, yc = data(r, 500); xs = r.beta(4, 1, size=2000); _, yn = data(r, 2000, xs=xs)
    f = fit_poly(xt, yt, 1); sc = np.abs(yc - f(xc)); q = qhat(sc)
    cu.append(np.mean(np.abs(yn - f(xs)) <= q)); wu.append(2 * q)
    # weighted conformal: for each test point, weighted quantile of scores with weights w(x_i), plus w(x_test) at +inf
    w = 4 * xc ** 3; o = np.argsort(sc); scs, wcs = sc[o], np.cumsum(w[o])
    wt = 4 * xs ** 3; tot = w.sum() + wt
    idx = np.searchsorted(wcs, (1 - ALPHA) * tot[:, None].ravel())  # first index where cum weight >= (1-a)*total
    qw = np.where(idx < len(scs), scs[np.minimum(idx, len(scs) - 1)], np.inf)
    cw.append(np.mean(np.abs(yn - f(xs)) <= qw)); ww.append(np.median(2 * qw))
print(f"  unweighted split conformal: coverage {np.mean(cu):.3f}, width {np.median(wu):.2f}")
print(f"  weighted conformal (w = 4x^3): coverage {np.mean(cw):.3f}, median width {np.median(ww):.2f}")

# 6. Online: noise scale doubles at t = 1000; static threshold vs adaptive conformal inference (Gibbs-Candes)
print("\n6. Online: residual scale 1 for t < 1000, 2.5 after; static vs adaptive (gamma = 0.01), window coverage")
r = np.random.default_rng(6); T = 3000; s = np.where(np.arange(T) < 1000, 1.0, 2.5) * np.abs(r.normal(size=T))
cal = np.abs(r.normal(size=500)); qs = qhat(cal)
a_t = ALPHA; hist = []; cover_s, cover_a = [], []; past = list(cal)
for t in range(T):
    q = np.quantile(past[-500:], min(1, max(0, 1 - a_t))) if 0 < a_t < 1 else (np.inf if a_t <= 0 else 0)
    err = s[t] > q; cover_a.append(not err); a_t = a_t + 0.01 * (ALPHA - err); past.append(s[t])
    cover_s.append(s[t] <= qs)
cs, ca = np.array(cover_s), np.array(cover_a)
for lo, hi in ((0, 1000), (1000, 1200), (1200, 3000)):
    print(f"  t in [{lo}, {hi}): static {cs[lo:hi].mean():.3f}, adaptive {ca[lo:hi].mean():.3f}")
print(f"  overall: static {cs.mean():.3f}, adaptive {ca.mean():.3f}")

# 7. Worked example: 9 calibration scores
sc = np.array([0.3, 1.1, 0.7, 2.4, 0.2, 1.6, 0.9, 0.5, 1.3]); print("\n7. scores", sorted(sc), "alpha 0.2: k =", int(np.ceil(10 * 0.8)), "q =", qhat(sc, 0.2), "; alpha 0.1: k =", int(np.ceil(10 * 0.9)), "q =", qhat(sc, 0.1))

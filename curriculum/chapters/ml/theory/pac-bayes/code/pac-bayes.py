"""PAC-Bayes bounds from scratch with NumPy.

1. The kl bound: invert kl(q || p) <= c numerically, and compare it with the square-root (McAllester) form.
2. Occam and Gibbs on a finite class: threshold classifiers with a uniform prior; the bound for the
   best single hypothesis versus Gibbs posteriors Q ∝ P exp(-lambda n r_hat).
3. A Gaussian posterior over linear classifiers, whose Gibbs error has a closed form, optimised to minimise
   the bound (as Dziugaite and Roy did for networks). Compared with test error and a VC bound.
4. A data-dependent prior: learn the prior's mean on half the data, bound on the other half.
Run: python3 pac-bayes.py
"""
import numpy as np
from math import erf, sqrt, log, pi
rng = np.random.default_rng(0)
Phi = np.vectorize(lambda z: 0.5 * (1 + erf(z / sqrt(2))))
def phi(z): return np.exp(-z * z / 2) / sqrt(2 * pi)
def ncdf(z): return 0.5 * (1 + np.vectorize(erf)(z / sqrt(2)))

def kl_bern(q, p):
    q = min(max(q, 1e-12), 1 - 1e-12); p = min(max(p, 1e-12), 1 - 1e-12)
    return q * log(q / p) + (1 - q) * log((1 - q) / (1 - p))
def kl_inv(q, c):
    """Largest p >= q with kl(q || p) <= c, by bisection."""
    lo, hi = q, 1.0
    for _ in range(100):
        mid = (lo + hi) / 2
        if kl_bern(q, mid) > c: hi = mid
        else: lo = mid
    return lo

delta = 0.05
print("1. kl inversion versus the square-root bound, n = 1000, complexity term KL + ln(2 sqrt(n)/delta) = 20")
n = 1000; c = 20 / n
for q in [0.0, 0.01, 0.05, 0.2]:
    print(f"   empirical {q:4.2f}: kl bound {kl_inv(q, c):.4f}   square-root bound {q + sqrt(c / 2):.4f}")

# 2. finite class of thresholds ------------------------------------------------------------------
n = 200; x = rng.random(n); y = np.where(x > 0.37, 1, -1) * np.where(rng.random(n) < 0.1, -1, 1)
ts = np.linspace(0, 1, 101); emp = np.array([np.mean(np.where(x > t, 1, -1) != y) for t in ts]); K = len(ts)
xt = rng.random(100000); yt = np.where(xt > 0.37, 1, -1) * np.where(rng.random(100000) < 0.1, -1, 1)
true = np.array([np.mean(np.where(xt > t, 1, -1) != yt) for t in ts])
b = emp.argmin(); occam = kl_inv(emp[b], (log(K) + log(2 * sqrt(n) / delta)) / n)
print(f"2. thresholds on [0, 1], {K} hypotheses, uniform prior, n = {n}, label noise 10%")
print(f"   best single threshold t = {ts[b]:.2f}: empirical {emp[b]:.3f}, true {true[b]:.3f}, Occam (point-mass) kl bound {occam:.3f}")
for beta in [20, 100, 400, 2000]:
    w = np.exp(-beta * (emp - emp.min())); Q = w / w.sum()
    KL = np.sum(Q * np.log(np.maximum(Q * K, 1e-300)))
    eq = Q @ emp; bound = kl_inv(eq, (KL + log(2 * sqrt(n) / delta)) / n)
    print(f"   Gibbs posterior Q ∝ P exp(-{beta} r_hat): KL(Q||P) = {KL:.3f}, Gibbs empirical {eq:.3f}, true {Q @ true:.3f}, bound {bound:.3f}")

# 3. Gaussian posterior over linear classifiers -----------------------------------------------------
d, n, nt = 20, 1000, 50000
ws = rng.normal(size=d); ws /= np.linalg.norm(ws)
def data(m):
    X = rng.normal(size=(m, d)); yy = np.sign(X @ ws); flip = rng.random(m) < 0.1
    return X, np.where(flip, -yy, yy)
X, Y = data(n); Xt, Yt = data(nt)
w = np.zeros(d)
for _ in range(3000):
    m = Y * (X @ w); w += 0.5 * (X * (Y / (1 + np.exp(m)))[:, None]).mean(0) - 0.5 * 1e-3 * w
print(f"3. linear classifiers, d = {d}, n = {n}, label noise 10% (Bayes error 0.10)")
print(f"   logistic regression: train error {np.mean(np.sign(X @ w) != Y):.3f}, test error {np.mean(np.sign(Xt @ w) != Yt):.3f}")
def gibbs_err(mu, s, X, Y):
    """Exact expected 0-1 error of a classifier w ~ N(mu, s^2 I): P(y w.x < 0) = Phi(-y mu.x / (s |x|))."""
    return np.mean(ncdf(-Y * (X @ mu) / (s * np.linalg.norm(X, axis=1))))
def kl_gauss(mu, s, mu0, s0): return 0.5 * (d * s * s / s0 ** 2 + np.sum((mu - mu0) ** 2) / s0 ** 2 - d + d * log(s0 ** 2 / (s * s)))
def objective(p, X, Y, mu0, s0, m):
    mu, s = p[:d], np.exp(p[d]); e = np.mean(0.5 * (1 + np.tanh(0.8 * (-Y * (X @ mu) / (s * np.linalg.norm(X, axis=1))))))  # smooth surrogate of Phi
    return e + sqrt((kl_gauss(mu, s, mu0, s0) + log(2 * sqrt(m) / delta)) / (2 * m))
def optimise(X, Y, mu0, s0, init):
    p = init.copy(); m = len(Y)
    for it in range(1500):
        g = np.zeros_like(p); f0 = objective(p, X, Y, mu0, s0, m)
        for i in range(len(p)): e = np.zeros_like(p); e[i] = 1e-5; g[i] = (objective(p + e, X, Y, mu0, s0, m) - f0) / 1e-5
        p -= 0.5 * g
    return p[:d], float(np.exp(p[d]))
s0 = 1.0
def report(name, mu, s, mu0, s0, Xb, Yb):
    m = len(Yb); e = gibbs_err(mu, s, Xb, Yb); KL = kl_gauss(mu, s, mu0, s0)
    bnd = kl_inv(e, (KL + log(2 * sqrt(m) / delta)) / m)
    print(f"   {name}: sigma {s:.3f}, |mu - prior mean| {np.linalg.norm(mu - mu0):.2f}, KL {KL:6.2f}, Gibbs train error {e:.3f}, Gibbs test error {gibbs_err(mu, s, Xt, Yt):.3f}, bound {bnd:.3f}")
print(f"   prior N(0, {s0}^2 I), fixed before seeing data; posterior N(mu, sigma^2 I), the bound holds for every posterior at once")
for scale, s in [(1.0, 0.1), (1.0, 1.0)]:
    mu = w / np.linalg.norm(w) * scale; report(f"posterior at w/|w|, sigma {s}", mu, s, np.zeros(d), s0, X, Y)
mu, s = optimise(X, Y, np.zeros(d), s0, np.concatenate([w / np.linalg.norm(w), [log(0.5)]]))
report("posterior optimised to minimise the bound", mu, s, np.zeros(d), s0, X, Y)
vc = d + 1; print(f"   VC bound for halfspaces (VC dimension {vc}): train error + sqrt(8 (VC ln(2en/VC) + ln(4/delta)) / n) = {np.mean(np.sign(X @ w) != Y) + sqrt(8 * (vc * log(2 * np.e * n / vc) + log(4 / delta)) / n):.3f}")

# 4. data-dependent prior ---------------------------------------------------------------------------
h = n // 2; Xa, Ya, Xb, Yb = X[:h], Y[:h], X[h:], Y[h:]
wp = np.zeros(d)
for _ in range(3000):
    m = Ya * (Xa @ wp); wp += 0.5 * (Xa * (Ya / (1 + np.exp(m)))[:, None]).mean(0) - 0.5 * 1e-3 * wp
grid = [(sc, sp) for sc in (1.0, 3.0) for sp in (0.1, 0.3, 1.0)]
print(f"4. prior mean = c * w_500/|w_500| learned on the first 500 points; bound on the other 500,")
print(f"   with a union bound over {len(grid)} prior settings (delta/{len(grid)} each)")
best = None
for sc, sp in grid:
    mu0 = wp / np.linalg.norm(wp) * sc; mu, s = optimise(Xb, Yb, mu0, sp, np.concatenate([mu0, [log(sp)]]))
    e = gibbs_err(mu, s, Xb, Yb); KL = kl_gauss(mu, s, mu0, sp); bnd = kl_inv(e, (KL + log(2 * sqrt(h) * len(grid) / delta)) / h)
    print(f"   c = {sc}, prior sigma {sp}: KL {KL:6.2f}, Gibbs train error {e:.3f}, Gibbs test error {gibbs_err(mu, s, Xt, Yt):.3f}, bound {bnd:.3f}")
    best = bnd if best is None else min(best, bnd)
print(f"   best bound over the grid (valid, thanks to the union bound): {best:.3f}")

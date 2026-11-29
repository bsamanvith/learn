"""Every number in the 'Choosing a loss' text and exercises.

Run: python3 sims/choosing_a_loss.py
"""
import math
import numpy as np
from scipy import stats, optimize, integrate, special

rng = np.random.default_rng(6)


def huber_loc(y, delta, scale=1.0, it=200):
    """Huber M-estimate of location with fixed scale, by iteratively reweighted means."""
    c = np.median(y)
    for _ in range(it):
        r = (y - c) / scale
        w = np.where(np.abs(r) <= delta, 1.0, delta / np.maximum(np.abs(r), 1e-12))
        c = np.sum(w * y) / np.sum(w)
    return c


print("1. One number for six points")
y = np.array([2, 3, 5, 6, 9.0]); yo = np.append(y, 50)
for name, d in [("2,3,5,6,9", y), ("with 50 added", yo)]:
    print(f"  {name}: mean {d.mean():.2f}, median {np.median(d):.2f}, midrange {(d.min() + d.max()) / 2:.2f}, Huber(delta=2) {huber_loc(d, 2.0):.3f}")

print("\n2. The race: n = 25, 20000 datasets; sd of each estimator of the centre")
n, R = 25, 20000
noises = {
    "Gaussian": lambda s: rng.normal(size=s),
    "Laplace (sd 1)": lambda s: rng.laplace(scale=1 / math.sqrt(2), size=s),
    "t3": lambda s: rng.standard_t(3, size=s),
    "10% N(0,10^2)": lambda s: np.where(rng.random(s) < 0.1, rng.normal(0, 10, s), rng.normal(0, 1, s)),
}
for name, f in noises.items():
    X = f((R, n))
    m = X.mean(1); md = np.median(X, 1)
    hb = np.array([huber_loc(x, 1.345, scale=1.0, it=30) for x in X[:4000]])
    print(f"  {name:15s} mean {m.std():.3f}  median {md.std():.3f}  Huber {hb.std():.3f}   var(mean)/var(median) {m.var() / md.var():.2f}")

print("\n3. Asymptotic efficiencies under Gaussian noise")
print(f"  median vs mean: 2/pi = {2 / math.pi:.4f} (variance ratio pi/2 = {math.pi / 2:.4f})")
def huber_are(d):
    num = (2 * stats.norm.cdf(d) - 1) ** 2  # (E psi')^2
    den = integrate.quad(lambda x: min(abs(x), d) ** 2 * stats.norm.pdf(x), -np.inf, np.inf)[0]
    return num / den
for d in [0.5, 1.0, 1.345, 2.0]:
    print(f"  Huber delta = {d}: efficiency {huber_are(d):.4f}")

print("\n4. Ridge in one dimension: s = sum x^2 = 10, sigma = 2, w = 1")
s, sig, w = 10.0, 2.0, 1.0
mse = lambda lam: (lam * w / (s + lam)) ** 2 + sig ** 2 * s / (s + lam) ** 2
lam_star = sig ** 2 / w ** 2
print(f"  MSE(0) = {mse(0):.4f}; lambda* = {lam_star:.1f}; MSE(lambda*) = {mse(lam_star):.4f} = sigma^2/(s + lambda*) = {sig ** 2 / (s + lam_star):.4f}")
res = optimize.minimize_scalar(mse, bounds=(0, 100), method="bounded"); print(f"  numeric minimiser {res.x:.4f}")
# simulate
x = np.sqrt(np.full(10, 1.0))  # ten x's equal to 1, so s = 10
est0, estl = [], []
for _ in range(20000):
    yy = w * x + rng.normal(0, sig, 10)
    est0.append(x @ yy / (x @ x)); estl.append(x @ yy / (x @ x + lam_star))
print(f"  simulated MSE: OLS {np.mean((np.array(est0) - w) ** 2):.4f}, ridge {np.mean((np.array(estl) - w) ** 2):.4f}")

print("\n5. Pinball loss: delivery times ~ 20 + Exponential(mean 10) minutes")
t = 20 + rng.exponential(10, 100000)
for tau in [0.5, 0.9]:
    q = optimize.minimize_scalar(lambda c: np.mean(np.maximum(tau * (t - c), (tau - 1) * (t - c))), bounds=(0, 200), method="bounded").x
    print(f"  tau = {tau}: pinball minimiser {q:.2f}, exact quantile 20 + 10 ln(1/(1 - tau)) = {20 + 10 * math.log(1 / (1 - tau)):.2f}")
print(f"  mean {t.mean():.2f} (squared loss)")

print("\n6. Scoring a forecast q when the event has probability p = 0.7")
p = 0.7
qs = np.linspace(0.001, 0.999, 999)
for name, S in [("log", lambda q: -(p * np.log(q) + (1 - p) * np.log(1 - q))),
                ("Brier", lambda q: p * (1 - q) ** 2 + (1 - p) * q ** 2),
                ("absolute", lambda q: p * (1 - q) + (1 - p) * q)]:
    v = S(qs); print(f"  {name:8s} expected score minimised at q = {qs[np.argmin(v)]:.3f}")

print("\n7. Surrogate losses for labels y in {-1, +1}: minimiser of eta*phi(f) + (1-eta)*phi(-f) at eta = 0.7")
eta = 0.7
surr = {"logistic": lambda m: np.log1p(np.exp(-m)), "hinge": lambda m: np.maximum(0, 1 - m),
        "exponential": lambda m: np.exp(-m), "squared": lambda m: (1 - m) ** 2}
fs = np.linspace(-3, 3, 60001)
for name, phi in surr.items():
    v = eta * phi(fs) + (1 - eta) * phi(-fs); print(f"  {name:11s} f* = {fs[np.argmin(v)]:.4f}")
print(f"  closed forms: log-odds {math.log(eta / (1 - eta)):.4f}, half log-odds {0.5 * math.log(eta / (1 - eta)):.4f}, 2 eta - 1 = {2 * eta - 1:.4f}")

print("\n8. Bregman divergences are minimised at the mean: data Poisson(3) sample")
z = rng.poisson(3, 5000).astype(float)
dev = lambda c: np.mean(np.where(z > 0, z * np.log(np.maximum(z, 1e-300) / c), 0) - z + c)  # Poisson deviance / 2
print(f"  argmin Poisson deviance {optimize.minimize_scalar(dev, bounds=(0.1, 10), method='bounded').x:.4f}; sample mean {z.mean():.4f}")

print("\n9. Exercises")
print(f"  CL.3 adjusted R^2 for R^2 = 0.40, n = 50, p = 5: {1 - 0.6 * 49 / 44:.4f}")
f0 = special.gamma(2) / (math.sqrt(3 * math.pi) * special.gamma(1.5))
print(f"  CL.13 t3: f(0) = {f0:.4f}; n*var(median) -> {1 / (4 * f0 ** 2):.4f}; n*var(mean) = 3; ratio {3 / (1 / (4 * f0 ** 2)):.3f}")
print(f"  CL.13 Laplace(b): n*var(mean) = 2b^2, n*var(median) = 1/(4 f(0)^2) = b^2: ratio 2")
# CL.14: R^2 equals squared correlation with an intercept
X = rng.normal(size=(40, 3)); yy = X @ [1, -2, 0.5] + rng.normal(0, 2, 40)
A = np.c_[np.ones(40), X]; yh = A @ np.linalg.lstsq(A, yy, rcond=None)[0]
r2 = 1 - np.sum((yy - yh) ** 2) / np.sum((yy - yy.mean()) ** 2)
print(f"  CL.14 R^2 {r2:.4f}; corr(y, yhat)^2 {np.corrcoef(yy, yh)[0, 1] ** 2:.4f}")
# without an intercept the identity fails
yh2 = X @ np.linalg.lstsq(X, yy + 5, rcond=None)[0]
r2b = 1 - np.sum((yy + 5 - yh2) ** 2) / np.sum((yy + 5 - (yy + 5).mean()) ** 2)
print(f"  CL.14 no intercept, y shifted by 5: R^2 {r2b:.4f}; corr^2 {np.corrcoef(yy + 5, yh2)[0, 1] ** 2:.4f}")
# breakdown
d = np.array([2, 3, 5, 6, 9.0])
for k in [1, 2]:
    dd = d.copy(); dd[-k:] = 1e6
    print(f"  CL.7 {k} point(s) moved to 1e6: mean {dd.mean():.3g}, median {np.median(dd):.3g}")

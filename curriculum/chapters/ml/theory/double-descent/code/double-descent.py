import numpy as np
rng = np.random.default_rng(0)

# 1. Double descent with random ReLU features: n = 100 noisy samples of a smooth function of d = 5 inputs
d, n, nt, sigma = 5, 100, 2000, 0.3
beta = rng.normal(size=d) / np.sqrt(d)
target = lambda X: np.sin(X @ beta * 2) + 0.5 * (X @ beta) ** 2
X = rng.normal(size=(n, d)); Xt = rng.normal(size=(nt, d))
y = target(X) + sigma * rng.normal(size=n); yt = target(Xt)
Wall = rng.normal(size=(d, 4000)) / np.sqrt(d)
feats = lambda A, p: np.maximum(A @ Wall[:, :p], 0) / np.sqrt(p)
def fit(p, lam=0.0):
    F, Ft = feats(X, p), feats(Xt, p)
    a = np.linalg.pinv(F) @ y if lam == 0 else np.linalg.solve(F.T @ F + lam * np.eye(p), F.T @ y)
    return np.mean((F @ a - y) ** 2), np.mean((Ft @ a - yt) ** 2), np.linalg.norm(a)
print("features p   train MSE   test MSE (min-norm)   |a|      test MSE (ridge λ = 1e-2)")
for p in [10, 40, 80, 95, 100, 105, 120, 200, 500, 4000]:
    tr, te, nm = fit(p); _, ter, _ = fit(p, 1e-2)
    print(f"{p:10d}   {tr:.4f}      {te:10.4f}          {nm:8.2f}   {ter:.4f}")

# 2. Gradient descent from zero finds the minimum-norm interpolant (on a well-conditioned 100 × 400 design)
A = rng.normal(size=(100, 400)); b = rng.normal(size=100)
a = np.zeros(400); lr = 1 / np.linalg.norm(A, 2) ** 2
for _ in range(2000): a -= lr * A.T @ (A @ a - b)
a_pinv = np.linalg.pinv(A) @ b
print(f"GD from 0 vs pinv: |a_GD - a_pinv| < 1e-10: {np.linalg.norm(a - a_pinv) < 1e-10}, interpolates: {np.linalg.norm(A @ a - b) < 1e-10}")
a2 = a_pinv + (np.eye(400) - np.linalg.pinv(A) @ A) @ rng.normal(size=400)    # add a null-space component
print(f"another interpolant: interpolates {np.linalg.norm(A @ a2 - b) < 1e-10}, norm {np.linalg.norm(a2):.2f} vs minimum {np.linalg.norm(a_pinv):.2f}")

# 3. Benign overfitting: min-norm interpolation of pure-noise-corrupted linear data, two covariance spectra
def interp_risk(eigs, n=200, sig=0.5, reps=20):
    out = []
    for _ in range(reps):
        p = len(eigs); th = np.zeros(p); th[0] = 1.0                    # the signal lives in the top direction
        Z = rng.normal(size=(n, p)) * np.sqrt(eigs); yy = Z @ th + sig * rng.normal(size=n)
        t = np.linalg.pinv(Z) @ yy
        out.append(np.sum(eigs * (t - th) ** 2))                         # excess risk E[(x·(t - θ))²]
    return np.mean(out)
p = 4000
iso = np.ones(p) * 1.0; iso[0] = 1.0
spiked = np.r_[np.ones(5), np.full(p - 5, 0.002)]                      # 5 big directions, many tiny ones
print(f"min-norm interpolation, n = 200, noise variance 0.25, p = {p}:")
print(f"  isotropic covariance:       excess risk {interp_risk(iso):.3f}")
print(f"  spiked (5 large + tiny tail): excess risk {interp_risk(spiked):.3f}")

# 4. The exact ridgeless risk with isotropic Gaussian features (n = 100, |θ| = 1, σ² = 0.25)
n, s2 = 100, 0.25
print("p      simulated excess risk   formula")
for p in [50, 90, 110, 200, 1000]:
    sims = []
    for _ in range(200):
        th = rng.normal(size=p); th /= np.linalg.norm(th)
        Z = rng.normal(size=(n, p)); t = np.linalg.pinv(Z) @ (Z @ th + np.sqrt(s2) * rng.normal(size=n))
        sims.append(np.sum((t - th) ** 2))
    f = s2 * p / (n - p - 1) if p < n else (1 - n / p) + s2 * n / (p - n - 1)
    print(f"{p:5d}  {np.mean(sims):.4f}                  {f:.4f}")

# 5. Implicit bias: gradient descent on the logistic loss of separable data turns towards the max-margin direction
Xs = np.r_[rng.normal([2, 0.5], 0.5, (30, 2)), rng.normal([-2, -0.5], 0.5, (30, 2))]; ys = np.r_[np.ones(30), -np.ones(30)]
th = np.linspace(0, np.pi * 2, 360001); Wd = np.c_[np.cos(th), np.sin(th)]   # in 2-D, search every direction
marg = ((ys[:, None] * Xs) @ Wd.T).min(0); wsvm = Wd[marg.argmax()]
print(f"max-margin direction {np.degrees(th[marg.argmax()]):.2f} degrees, margin {marg.max():.4f}")
w = np.zeros(2)
print("GD steps   |w|      angle to max-margin direction (degrees)")
for t in range(1, 1000001):
    m = ys * (Xs @ w); w += 1.0 * ((ys / (1 + np.exp(np.minimum(m, 50))))[:, None] * Xs).mean(0)
    if t in (10, 100, 1000, 10000, 100000, 1000000):
        print(f"{t:8d}   {np.linalg.norm(w):6.2f}   {np.degrees(np.arccos(min(1, w @ wsvm / np.linalg.norm(w)))):.3f}")

# features p   train MSE   test MSE (min-norm)   |a|      test MSE (ridge λ = 1e-2)
#         10   0.1081          0.0548              2.83   0.0546
#         40   0.0502          0.1301             33.77   0.0576
#         80   0.0172          0.5541            144.34   0.0558
#         95   0.0023          2.0959            328.62   0.0579
#        100   0.0000        243.0652           4161.29   0.0566
#        105   0.0000          2.2006            326.41   0.0551
#        120   0.0000          1.1533            213.09   0.0550
#        200   0.0000          0.4043            101.89   0.0550
#        500   0.0000          0.2231             79.58   0.0484
#       4000   0.0000          0.1593             66.51   0.0481
# GD from 0 vs pinv: |a_GD - a_pinv| < 1e-10: True, interpolates: True
# another interpolant: interpolates True, norm 17.00 vs minimum 0.58
# min-norm interpolation, n = 200, noise variance 0.25, p = 4000:
#   isotropic covariance:       excess risk 0.963
#   spiked (5 large + tiny tail): excess risk 0.023
# p      simulated excess risk   formula
#    50  0.2569                  0.2551
#    90  2.6233                  2.5000
#   110  2.7208                  2.8687
#   200  0.7570                  0.7525
#  1000  0.9275                  0.9278
# max-margin direction 31.86 degrees, margin 0.7333
# GD steps   |w|      angle to max-margin direction (degrees)
#       10     1.95   16.967
#      100     3.34   15.935
#     1000     5.15   13.920
#    10000     7.44   11.379
#   100000    10.13   9.131
#  1000000    13.06   7.445

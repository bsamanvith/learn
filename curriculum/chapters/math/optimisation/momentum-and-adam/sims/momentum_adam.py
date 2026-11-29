"""Momentum, acceleration and Adam: every number in the text, checked.

Run: python3 curriculum/chapters/math/optimisation/momentum-and-adam/sims/momentum_adam.py
"""

import numpy as np

rng = np.random.default_rng(0)

# 1. A quadratic with mu = 0.01, L = 1 (kappa = 100): tuned GD versus tuned heavy ball versus Nesterov.
mu, L = 0.01, 1.0
kappa = L / mu
H = np.diag([mu, L])
x0 = np.array([1.0, 1.0])
def steps_to(update, tol=1e-6, kmax=20000):
    x, xp = x0.copy(), x0.copy()
    for k in range(1, kmax):
        x, xp = update(x, xp), x
        if np.linalg.norm(x) < tol * np.linalg.norm(x0):
            return k
    return None
eta = 2 / (L + mu)
gd = lambda x, xp: x - eta * H @ x
a_hb = 4 / (np.sqrt(L) + np.sqrt(mu)) ** 2
b_hb = ((np.sqrt(kappa) - 1) / (np.sqrt(kappa) + 1)) ** 2
hb = lambda x, xp: x - a_hb * H @ x + b_hb * (x - xp)
b_nes = (np.sqrt(kappa) - 1) / (np.sqrt(kappa) + 1)
def nes(x, xp):
    y = x + b_nes * (x - xp)
    return y - (1 / L) * H @ y
print(f"1. kappa = {kappa:.0f}: GD rate (k-1)/(k+1) = {(kappa - 1) / (kappa + 1):.4f}, heavy-ball rate (sqrt k - 1)/(sqrt k + 1) = {(np.sqrt(kappa) - 1) / (np.sqrt(kappa) + 1):.4f}, Nesterov 1 - 1/sqrt k = {1 - 1 / np.sqrt(kappa):.4f}")
print(f"   steps to shrink ||x|| by 1e6: GD {steps_to(gd)}, heavy ball {steps_to(hb)}, Nesterov {steps_to(nes)}")
print(f"   heavy-ball parameters: alpha = {a_hb:.4f}, beta = {b_hb:.4f}")

# 1b. Spectral radius of the heavy-ball iteration matrix for each eigenvalue, at the tuned parameters.
for lam in (mu, 0.1, L):
    M = np.array([[1 + b_hb - a_hb * lam, -b_hb], [1, 0]])
    print(f"   eigenvalue {lam}: |roots of the 2x2 iteration| = {np.round(np.abs(np.linalg.eigvals(M)), 4)}")

# 2. Convex, not strongly convex: the worst-case chain quadratic f = (L/4)(x^T A x / 2 - x_1), n = 201.
n = 201
A = 2 * np.eye(n) - np.eye(n, k=1) - np.eye(n, k=-1)
b = np.zeros(n); b[0] = 1
Lc = 4.0  # ||A|| <= 4
f = lambda x: 0.5 * x @ A @ x - b @ x
xs = np.linalg.solve(A, b); fs = f(xs)
R2 = np.sum(xs ** 2)
x = np.zeros(n); y = x.copy(); xprev = x.copy()
xg = np.zeros(n)
print("2. chain quadratic (n = 201), start 0, step 1/L for both")
for k in range(1, 101):
    xg = xg - (1 / Lc) * (A @ xg - b)
    xn = y - (1 / Lc) * (A @ y - b)
    y = xn + (k - 1) / (k + 2) * (xn - x)
    x = xn
    if k in (10, 25, 50, 100):
        print(f"   k = {k:>3}: GD gap {f(xg) - fs:.4f},  Nesterov gap {f(x) - fs:.4f} (fraction of its bound 2LR^2/(k+1)^2: {(f(x) - fs) * (k + 1) ** 2 / (2 * Lc * R2):.3f})")
target = f(x) - fs
xg = np.zeros(n); kk = 0
while f(xg) - fs > target:
    xg = xg - (1 / Lc) * (A @ xg - b); kk += 1
print(f"   GD needs {kk} steps to reach Nesterov's gap after 100 steps")

# 3. Heavy ball on Lessard, Recht and Packard's function: strongly convex (mu = 1), L = 25, but heavy ball cycles.
def g_lrp(x):
    if x < 1: return 25 * x
    if x < 2: return x + 24
    return 25 * x - 24
mu3, L3 = 1.0, 25.0
a3 = 4 / (np.sqrt(L3) + np.sqrt(mu3)) ** 2
b3 = ((np.sqrt(L3) - np.sqrt(mu3)) / (np.sqrt(L3) + np.sqrt(mu3))) ** 2
x, xp = 3.3, 3.3
traj = []
for k in range(300):
    x, xp = x - a3 * g_lrp(x) + b3 * (x - xp), x
    traj.append(x)
print(f"3. heavy ball on the Lessard-Recht-Packard function (alpha = {a3:.4f}, beta = {b3:.4f}), start 3.3: last six iterates {np.round(traj[-6:], 3)}")
x, xp = 3.3, 3.3
bn3 = (np.sqrt(L3 / mu3) - 1) / (np.sqrt(L3 / mu3) + 1)
for k in range(300):
    yv = x + bn3 * (x - xp)
    x, xp = yv - g_lrp(yv) / L3, x
print(f"   Nesterov on the same function after 300 steps: x = {x:.2e}")

# 4. Bias correction: Adam's first steps on a constant gradient g = 0.5.
b1, b2, lr, eps = 0.9, 0.999, 1e-3, 1e-8
m = v = 0.0
for t in range(1, 4):
    g = 0.5
    m = b1 * m + (1 - b1) * g; v = b2 * v + (1 - b2) * g * g
    mh, vh = m / (1 - b1 ** t), v / (1 - b2 ** t)
    print(f"4. t = {t}: m = {m:.4f}, v = {v:.6f}, uncorrected step {lr * m / (np.sqrt(v) + eps):.2e}, corrected step {lr * mh / (np.sqrt(vh) + eps):.2e}")

# 5. A badly scaled quadratic, f = (x^2 + 1000 y^2)/2, exact gradients, from (1, 1): steps until the flat coordinate |x| < 0.01.
D = np.array([1.0, 1000.0])
BETA5 = ((np.sqrt(1000) - 1) / (np.sqrt(1000) + 1)) ** 2  # tuned heavy ball for mu = 1, L = 1000
def run(method, lr, steps=20000):
    w = np.array([1.0, 1.0]); m = np.zeros(2); vv = np.zeros(2); d = np.zeros(2); hit = None; ys = []
    for t in range(1, steps + 1):
        gr = D * w
        if method == "gd":
            w = w - lr * gr
        elif method == "momentum":
            d = BETA5 * d + gr; w = w - lr * d
        elif method == "adam":
            m = 0.9 * m + 0.1 * gr; vv = 0.999 * vv + 0.001 * gr ** 2
            w = w - lr * (m / (1 - 0.9 ** t)) / (np.sqrt(vv / (1 - 0.999 ** t)) + 1e-8)
        if hit is None and abs(w[0]) < 0.01: hit = t
        if hit is not None: ys.append(abs(w[1]))
        if hit is not None and len(ys) > 200: break
    return hit, max(ys[-100:]) if ys else None
print("5. f = (x^2 + 1000 y^2)/2 from (1, 1), exact gradients: steps until |x| < 0.01, and max |y| over the next 100 steps")
for name, lr in (("gd", 1.9e-3), ("momentum", 4 / (np.sqrt(1000) + 1) ** 2), ("adam", 1e-2)):
    hit, yamp = run(name, lr)
    print(f"   {name:<8} lr = {lr:.1e}{f', beta = {BETA5:.4f}' if name == 'momentum' else ''}: {hit} steps, |y| up to {yamp:.1e}")

# 6. Reddi, Kale and Kumar's counterexample: f_t(x) = C x if t % 3 == 1 else -x on [-1, 1], C = 3; the best fixed x is -1.
C = 3.0
def online(method, T=30000, beta2=1 / (1 + C ** 2)):
    x, vv, vmax = 0.0, 0.0, 0.0
    for t in range(1, T + 1):
        gr = C if t % 3 == 1 else -1.0
        vv = beta2 * vv + (1 - beta2) * gr ** 2
        vmax = max(vmax, vv)
        denom = np.sqrt(vmax if method == "amsgrad" else vv)
        x = np.clip(x - 0.1 / np.sqrt(t) * gr / denom, -1, 1)
    return x
print(f"6. online counterexample (C = 3, beta1 = 0, beta2 = 0.1): Adam ends at x = {online('adam'):.3f}, AMSGrad at x = {online('amsgrad'):.3f} (optimum -1)")

# 7. L2 penalty inside Adam versus decoupled weight decay (AdamW), on weights the loss doesn't care about:
#    the loss gradient is pure noise with sd 10 (coordinate 1) or 0.01 (coordinate 2); lambda = 0.1, lr = 1e-3, 20,000 steps, 200 runs.
sd, lam, lr, R = np.array([10.0, 0.01]), 0.1, 1e-3, 200
def decay(kind, steps=20000):
    r = np.random.default_rng(2)
    w = np.ones((R, 2)); m = np.zeros((R, 2)); vv = np.zeros((R, 2))
    for t in range(1, steps + 1):
        gr = sd * r.standard_normal((R, 2))
        if kind == "adam+l2": gr = gr + lam * w
        m = 0.9 * m + 0.1 * gr; vv = 0.999 * vv + 0.001 * gr ** 2
        w = w - lr * (m / (1 - 0.9 ** t)) / (np.sqrt(vv / (1 - 0.999 ** t)) + 1e-8)
        if kind == "adamw": w = w - lr * lam * w
    return np.abs(w).mean(0)
print(f"7. mean |w| after 20,000 steps from w = 1 (noise sd 10, 0.01); pure decay would give e^(-lr lambda t) = {np.exp(-lr * lam * 20000):.3f}")
print(f"   Adam + L2: {np.round(decay('adam+l2'), 3)};  AdamW: {np.round(decay('adamw'), 3)}")

# 8. Muon's orthogonalisation: five quintic Newton-Schulz steps push every singular value of a matrix toward 1.
G = rng.standard_normal((64, 32)) @ np.diag(np.logspace(0, -3, 32)) @ np.linalg.qr(rng.standard_normal((32, 32)))[0]
X = G / np.linalg.norm(G)
a, bq, c = 3.4445, -4.7750, 2.0315
for _ in range(5):
    Am = X.T @ X
    X = a * X + bq * X @ Am + c * X @ Am @ Am
sv0, sv = np.linalg.svd(G, compute_uv=False), np.linalg.svd(X, compute_uv=False)
print(f"8. singular values of G: max {sv0.max():.3f}, min {sv0.min():.4f} (condition number {sv0.max() / sv0.min():.0f})")
print(f"   after 5 Newton-Schulz steps: max {sv.max():.3f}, min {sv.min():.3f}; fraction within [0.7, 1.2]: {np.mean((sv > 0.7) & (sv < 1.2)):.2f}")

"""Uncertainty quantification and calibration from scratch with NumPy.

1. Aleatoric and epistemic: Bayesian linear regression on features splits predictive variance into noise + parameter parts.
2. A bootstrap ensemble of random-feature regressors: spread is small in the data, large outside.
3. Calibration: ECE and NLL of an overconfident classifier, before and after temperature scaling.
4. Split conformal prediction: marginal coverage, its upper bound, and conditional coverage by noise level.
Run: python3 uncertainty-quantification.py
"""
import numpy as np
rng = np.random.default_rng(0)
f = lambda x: np.sin(3 * x) + 0.3 * x
noise = lambda x: 0.1 + 0.3 * (x > 0)                  # heteroscedastic: noisier on the right

# 1. Bayesian linear regression on Gaussian bumps
centres = np.linspace(-3, 3, 25)
phi = lambda x: np.exp(-0.5 * ((np.atleast_1d(x)[:, None] - centres) / 0.35) ** 2)
x = np.r_[rng.uniform(-2, -0.5, 40), rng.uniform(0.5, 2, 40)]; y = f(x) + noise(x) * rng.normal(size=x.size)
alpha_prior, sigma2 = 1.0, 0.2 ** 2                     # prior w ~ N(0, I/alpha); assumed homoscedastic noise variance
A = alpha_prior * np.eye(25) + phi(x).T @ phi(x) / sigma2; Sig = np.linalg.inv(A); m = Sig @ phi(x).T @ y / sigma2
print("1. Bayesian linear regression: predictive variance = sigma^2 (aleatoric) + phi^T Sigma phi (epistemic)")
for x0 in [-1.25, 0.0, 1.25, 2.8]:
    p = phi(x0)[0]; epi = p @ Sig @ p
    print(f"   x = {x0:5.2f}: mean {p @ m:6.3f}  aleatoric {sigma2:.4f}  epistemic {epi:.4f}  {'(no data here)' if abs(x0) < 0.5 or abs(x0) > 2 else ''}")

# 2. Bootstrap ensemble of random-Fourier-feature ridge regressors
def member(seed):
    r = np.random.default_rng(seed); W = r.normal(0, 2.0, 200); b = r.uniform(0, 2 * np.pi, 200)
    F = lambda t: np.sqrt(2 / 200) * np.cos(np.outer(t, W) + b)
    i = r.integers(0, x.size, x.size); Fx = F(x[i])
    wm = np.linalg.solve(Fx.T @ Fx + 1e-2 * np.eye(200), Fx.T @ y[i])
    return lambda t: F(t) @ wm
M = [member(s) for s in range(10)]
grid = np.array([-1.25, 0.0, 1.25, 2.8])
mus = np.array([mm(grid) for mm in M])
print("\n2. bootstrap ensemble of 10 random-feature regressors: the spread of the members is the epistemic part")
for j, x0 in enumerate(grid):
    print(f"   x = {x0:5.2f}: ensemble mean {mus[:, j].mean():6.3f}  true {f(x0):6.3f}  spread (variance of members) {mus[:, j].var():.4f}")

# 3. Calibration and temperature scaling, K = 10 classes
K = 10
def make(n):
    L = 1.5 * rng.normal(size=(n, K)); P = np.exp(L - L.max(1, keepdims=True)); P /= P.sum(1, keepdims=True)
    y = np.array([rng.choice(K, p=p) for p in P]); return 3.0 * L + 0.5 * rng.normal(size=(n, K)), y   # model logits are 3x too sharp
def softmax(Z, T=1.0):
    Z = Z / T; Z = Z - Z.max(1, keepdims=True); E = np.exp(Z); return E / E.sum(1, keepdims=True)
def ece(P, y, bins=15):
    conf = P.max(1); acc = P.argmax(1) == y; e = 0.0
    for lo in np.linspace(0, 1, bins + 1)[:-1]:
        m_ = (conf > lo) & (conf <= lo + 1 / bins)
        if m_.any(): e += m_.mean() * abs(acc[m_].mean() - conf[m_].mean())
    return e
nll = lambda P, y: -np.mean(np.log(P[np.arange(len(y)), y] + 1e-12))
Zv, yv = make(5000); Zt, yt = make(20000)
Ts = np.linspace(0.5, 6, 551); T_best = Ts[np.argmin([nll(softmax(Zv, T), yv) for T in Ts])]
print("\n3. calibration (15-bin ECE) of an overconfident 10-class model")
for name, T in [("raw (T = 1)", 1.0), (f"temperature scaled (T = {T_best:.2f})", T_best)]:
    P = softmax(Zt, T)
    print(f"   {name:32s} accuracy {np.mean(P.argmax(1) == yt):.4f}  mean confidence {P.max(1).mean():.4f}  ECE {ece(P, yt):.4f}  NLL {nll(P, yt):.4f}")

# 4. Split conformal prediction for regression, alpha = 0.1
def conformal_trial(n_cal=200, score="abs"):
    xc = rng.uniform(-2, 2, n_cal); yc = f(xc) + noise(xc) * rng.normal(size=n_cal)
    xt = rng.uniform(-2, 2, 2000); yt_ = f(xt) + noise(xt) * rng.normal(size=2000)
    mu = lambda t: f(t)                                   # pretend the fitted mean is perfect, to isolate the interval
    sd = (lambda t: noise(t)) if score == "scaled" else (lambda t: np.ones_like(t))
    s = np.abs(yc - mu(xc)) / sd(xc)
    k = int(np.ceil((n_cal + 1) * 0.9)); qhat = np.sort(s)[k - 1]
    cover = np.abs(yt_ - mu(xt)) <= qhat * sd(xt)
    return cover.mean(), cover[xt < 0].mean(), cover[xt > 0].mean(), 2 * qhat * sd(xt).mean()
print("\n4. split conformal, alpha = 0.1, n_cal = 200, 4000 repetitions")
print(f"   exact expected coverage ceil(0.9 (n+1))/(n+1) = {181 / 201:.4f}")
print(f"   guarantee: 0.9 <= coverage <= 0.9 + 1/(n+1) = {0.9 + 1 / 201:.4f} (upper bound needs continuous scores)")
for sc in ["abs", "scaled"]:
    r = np.array([conformal_trial(score=sc) for _ in range(4000)])
    print(f"   score {'|y - mu|' if sc == 'abs' else '|y - mu| / sigma(x)':20s}: mean coverage {r[:, 0].mean():.4f} ± {r[:, 0].std() / np.sqrt(len(r)):.4f}  quiet half (x<0) {r[:, 1].mean():.3f}  noisy half (x>0) {r[:, 2].mean():.3f}  mean width {r[:, 3].mean():.3f}")

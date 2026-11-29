"""Distribution shift from scratch with NumPy.

1. Covariate shift: a misspecified model fitted on p(x) and tested on q(x); importance weighting fixes it, at a variance cost.
2. Label shift: black-box shift estimation (BBSE) recovers the new class priors from a confusion matrix.
3. OOD detection: maximum softmax probability versus Mahalanobis distance, scored by AUROC.
4. Spurious correlations: ERM's average and worst-group accuracy, and group reweighting.
Run: python3 distribution-shift.py
"""
import numpy as np
rng = np.random.default_rng(0)

# 1. Covariate shift.  y = sin(2x) + x/2 + noise; train x ~ N(0, 1), test x ~ N(1.5, 0.5^2); model y ~ a + b x
f = lambda x: np.sin(2 * x) + x / 2
def npdf(x, m, s): return np.exp(-0.5 * ((x - m) / s) ** 2) / (s * np.sqrt(2 * np.pi))
def wls(x, y, w):
    X = np.c_[np.ones_like(x), x]; W = w[:, None]
    return np.linalg.solve(X.T @ (W * X), X.T @ (w * y))
n = 500; reps = 300; res = {"unweighted": [], "importance weighted": [], "clipped weights (max 3)": []}; ess = []
for _ in range(reps):
    x = rng.normal(0, 1, n); y = f(x) + 0.3 * rng.normal(size=n)
    xt = rng.normal(1.5, 0.5, 5000); yt = f(xt) + 0.3 * rng.normal(size=5000)
    w = npdf(x, 1.5, 0.5) / npdf(x, 0, 1)
    ess.append(w.sum() ** 2 / (w ** 2).sum())
    for name, ww in [("unweighted", np.ones(n)), ("importance weighted", w), ("clipped weights (max 3)", np.minimum(w, 3))]:
        a, b = wls(x, y, ww); res[name].append(np.mean((yt - a - b * xt) ** 2))
X = np.linspace(-6, 8, 200001); q = npdf(X, 1.5, 0.5); A = np.c_[np.ones_like(X), X]
best = np.linalg.solve(A.T @ (q[:, None] * A), A.T @ (q * f(X)))
best_mse = np.sum(q * (f(X) - best[0] - best[1] * X) ** 2) * (X[1] - X[0]) + 0.09
print("1. covariate shift, n = 500, 300 repetitions; test MSE (mean ± sd)")
for k_, v in res.items(): print(f"   {k_:26s} {np.mean(v):.3f} ± {np.std(v):.3f}")
print(f"   best line for the test distribution: {best_mse:.3f}")
print(f"   effective sample size (sum w)^2 / sum w^2: mean {np.mean(ess):.1f} of {n}")
# exact: E_p[w^2] = integral q^2/p
print(f"   E_p[w^2] = {np.sum(q ** 2 / npdf(X, 0, 1)) * (X[1] - X[0]):.3f}  ->  n / E_p[w^2] = {n / (np.sum(q ** 2 / npdf(X, 0, 1)) * (X[1] - X[0])):.1f}")

# 2. Label shift: three Gaussian classes in 2-D; source priors uniform, target priors (0.7, 0.2, 0.1)
mus = np.array([[0, 0], [2, 0], [1, 1.7]]); K = 3
def sample(n, pri):
    y = rng.choice(K, n, p=pri); return mus[y] + rng.normal(size=(n, 2)), y
def posterior(X, pri):
    ll = -0.5 * ((X[:, None, :] - mus[None]) ** 2).sum(-1) + np.log(pri)
    ll -= ll.max(1, keepdims=True); p = np.exp(ll); return p / p.sum(1, keepdims=True)
src = np.ones(K) / K; tgt = np.array([0.7, 0.2, 0.1])
Xs, ys = sample(20000, src); Xt, yt = sample(20000, tgt)
pred_s = posterior(Xs, src).argmax(1)
Cm = np.zeros((K, K))                                    # C[i, j] = P_source(prediction i, label j)
for i, j in zip(pred_s, ys): Cm[i, j] += 1
Cm /= len(ys)
mu_t = np.bincount(posterior(Xt, src).argmax(1), minlength=K) / len(yt)   # target prediction frequencies
wts = np.linalg.solve(Cm, mu_t)                          # w_j = q(y=j)/p(y=j)
q_hat = wts * src
print("\n2. label shift (BBSE): true target priors", tgt, " estimated", np.round(q_hat, 3))
for name, pri in [("source priors", src), ("BBSE-corrected", q_hat), ("oracle priors", tgt)]:
    print(f"   accuracy on target using {name:15s}: {np.mean(posterior(Xt, pri).argmax(1) == yt):.4f}")

# 3. OOD detection.  In-distribution: two Gaussian classes; OOD: far along the discriminant, and off to the side
Xin, yin = sample(5000, np.array([0.5, 0.5, 0.0]))
def softmax2(X):   # Bayes posterior for classes 0 and 1 only
    ll = -0.5 * ((X[:, None, :] - mus[None, :2]) ** 2).sum(-1); ll -= ll.max(1, keepdims=True); p = np.exp(ll); return p / p.sum(1, keepdims=True)
def maha(X): return np.min(((X[:, None, :] - mus[None, :2]) ** 2).sum(-1), 1)     # shared identity covariance
def auroc(s_in, s_out):    # P(score_out > score_in), scores where larger means "more OOD"
    s = np.r_[s_in, s_out]; r = s.argsort().argsort() + 1
    return (r[len(s_in):].sum() - len(s_out) * (len(s_out) + 1) / 2) / (len(s_in) * len(s_out))
oods = {"far along the class axis, x = (8, 0)": np.array([8, 0]) + rng.normal(size=(2000, 2)),
        "off to the side, x = (1, 6)": np.array([1, 6]) + rng.normal(size=(2000, 2))}
print("\n3. OOD detection, AUROC (1 = perfect, 0.5 = chance)")
for name, Xo in oods.items():
    msp = auroc(-softmax2(Xin).max(1), -softmax2(Xo).max(1)); mh = auroc(maha(Xin), maha(Xo))
    print(f"   {name:38s} max-softmax {msp:.3f}   Mahalanobis {mh:.3f}   (mean max-softmax on OOD: {softmax2(Xo).max(1).mean():.3f}, in-dist: {softmax2(Xin).max(1).mean():.3f})")

# 4. Spurious correlations: core feature c ~ N(y, 1) (y = ±1), spurious s ~ N(a y, 0.1) with a = ±1 agreeing with y 95% of the time in training
def groups(n, agree):
    y = rng.choice([-1, 1], n); a = np.where(rng.random(n) < agree, y, -y)
    return np.c_[y + rng.normal(size=n), a + 0.1 * rng.normal(size=n)], y, (y == a)
def logreg(X, y, w_s=None, steps=3000, lr=0.5):
    w = np.zeros(X.shape[1] + 1); Xb = np.c_[X, np.ones(len(X))]; w_s = np.ones(len(y)) if w_s is None else w_s
    for _ in range(steps):
        m = y * (Xb @ w); g = -(Xb * (w_s * y / (1 + np.exp(m)))[:, None]).sum(0) / w_s.sum(); w -= lr * g
    return w
Xtr, ytr, gtr = groups(5000, 0.95); Xte, yte, gte = groups(20000, 0.5)
def report(w, name):
    pr = np.sign(np.c_[Xte, np.ones(len(Xte))] @ w)
    accs = [np.mean(pr[m] == yte[m]) for m in [gte, ~gte]]
    print(f"   {name:34s} test acc {np.mean(pr == yte):.3f}  majority groups {accs[0]:.3f}  minority groups {accs[1]:.3f}  weights core {w[0]:.2f}, spurious {w[1]:.2f}")
print("\n4. spurious feature agrees with the label 95% in training, 50% at test")
report(logreg(Xtr, ytr), "ERM")
gw = np.where(gtr, 0.5 / gtr.mean(), 0.5 / (~gtr).mean())
report(logreg(Xtr, ytr, gw), "group-balanced reweighting")
wc = logreg(Xtr[:, :1], ytr); report(np.r_[wc[0], 0.0, wc[1]], "core feature only (oracle)")

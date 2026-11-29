import numpy as np
rng = np.random.default_rng(0)

def knn_predict(Xtr, ytr, Xte, k):
    """Majority vote of the k nearest training points (Euclidean)."""
    d2 = (Xte ** 2).sum(1)[:, None] - 2 * Xte @ Xtr.T + (Xtr ** 2).sum(1)[None, :]
    idx = np.argpartition(d2, k - 1, axis=1)[:, :k]
    return (ytr[idx].mean(1) > 0.5).astype(int)

# 1. k trades variance for bias: test error on a noisy 2-D problem with a curved boundary
def moons(n, noise=0.3):
    t = rng.uniform(0, np.pi, n); y = rng.integers(0, 2, n)
    X = np.where(y[:, None] == 0, np.c_[np.cos(t), np.sin(t)], np.c_[1 - np.cos(t), 0.5 - np.sin(t)])
    return X + noise * rng.normal(size=(n, 2)), y
X, y = moons(300); Xt, yt = moons(5000)
print("k:          " + "  ".join(f"{k:5d}" for k in (1, 3, 9, 27, 81, 243)))
print("train error " + "  ".join(f"{np.mean(knn_predict(X, y, X, k) != y):5.3f}" for k in (1, 3, 9, 27, 81, 243)))
print("test error  " + "  ".join(f"{np.mean(knn_predict(X, y, Xt, k) != yt):5.3f}" for k in (1, 3, 9, 27, 81, 243)))

# 2. Cover-Hart: x ~ U(0, 1), P(y = 1 | x) = eta(x). Bayes error R*, the 1-NN limit E[2 eta (1 - eta)]
eta = lambda x: 0.5 + 0.4 * np.sin(6 * x)
xs = np.linspace(0, 1, 200001); e = eta(xs)
R_star, R_nn = np.mean(np.minimum(e, 1 - e)), np.mean(2 * e * (1 - e))
print(f"Bayes error {R_star:.4f}   1-NN limit {R_nn:.4f}   bound 2R*(1 - R*) = {2 * R_star * (1 - R_star):.4f}")
for n in (10, 100, 1000, 10000):
    errs = []
    for _ in range(20):
        x = rng.uniform(0, 1, n); yy = (rng.uniform(size=n) < eta(x)).astype(int)
        xt = rng.uniform(0, 1, 4000); ytt = (rng.uniform(size=4000) < eta(xt)).astype(int)
        o = np.argsort(x); s = x[o]; j = np.searchsorted(s, xt).clip(1, n - 1)       # 1-NN in 1-D by binary search
        nn = np.where(xt - s[j - 1] < s[j] - xt, o[j - 1], o[j])
        errs.append(np.mean(yy[nn] != ytt))
    print(f"  n = {n:5d}: 1-NN test error {np.mean(errs):.4f}")

# 3. The curse of dimensionality: in d dimensions the nearest and farthest points become equally far
for d in (2, 10, 100, 1000):
    P = rng.uniform(size=(1000, d)); q = rng.uniform(size=d); dist = np.sqrt(((P - q) ** 2).sum(1))
    print(f"d = {d:4d}: nearest/farthest distance {dist.min() / dist.max():.3f}   edge of a cube holding 1% of the data {0.01 ** (1 / d):.3f}")

# 4. Nadaraya-Watson kernel smoothing: the bandwidth h is the bias-variance knob
f = lambda x: np.sin(2 * np.pi * x)
x = rng.uniform(0, 1, 200); yv = f(x) + 0.3 * rng.normal(size=200); xg = np.linspace(0.05, 0.95, 400)
for h in (0.005, 0.02, 0.05, 0.2):
    W = np.exp(-(xg[:, None] - x[None, :]) ** 2 / (2 * h * h))
    print(f"h = {h:5.3f}: RMS error of the smoother {np.sqrt(np.mean((W @ yv / W.sum(1) - f(xg)) ** 2)):.3f}")

# k:              1      3      9     27     81    243
# train error 0.000  0.053  0.073  0.063  0.123  0.240
# test error  0.139  0.099  0.094  0.095  0.133  0.280
# Bayes error 0.2360   1-NN limit 0.3328   bound 2R*(1 - R*) = 0.3606
#   n =    10: 1-NN test error 0.3464
#   n =   100: 1-NN test error 0.3371
#   n =  1000: 1-NN test error 0.3288
#   n = 10000: 1-NN test error 0.3349
# d =    2: nearest/farthest distance 0.015   edge of a cube holding 1% of the data 0.100
# d =   10: nearest/farthest distance 0.229   edge of a cube holding 1% of the data 0.631
# d =  100: nearest/farthest distance 0.688   edge of a cube holding 1% of the data 0.955
# d = 1000: nearest/farthest distance 0.887   edge of a cube holding 1% of the data 0.995
# h = 0.005: RMS error of the smoother 0.177
# h = 0.020: RMS error of the smoother 0.080
# h = 0.050: RMS error of the smoother 0.047
# h = 0.200: RMS error of the smoother 0.291

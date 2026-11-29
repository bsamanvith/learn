import numpy as np

rng = np.random.default_rng(0)

# 1. How much of a signal can be predicted from a random subset of it? A 1-D "image row": a Gaussian process
#    with correlation exp(-d^2 / (2 l^2)) between pixels d apart. The best predictor of the masked pixels from the
#    visible ones is the conditional mean; its mean squared error (per masked pixel, signal variance 1) is the
#    average conditional variance.
def masked_mse(l, ratio, n=64, trials=20):
    d = np.subtract.outer(np.arange(n), np.arange(n))
    Sig = np.exp(-d ** 2 / (2 * l ** 2)) + 1e-6 * np.eye(n)
    errs = []
    for _ in range(trials):
        m = rng.random(n) < ratio; v = ~m
        if m.sum() == 0 or v.sum() == 0: continue
        cond = Sig[np.ix_(m, m)] - Sig[np.ix_(m, v)] @ np.linalg.solve(Sig[np.ix_(v, v)], Sig[np.ix_(v, m)])
        errs.append(np.trace(cond) / m.sum())
    return np.mean(errs)
for l in (0.3, 1.0, 3.0):
    print(f"correlation length {l}: masked-pixel MSE at ratio 15%, 50%, 75%, 90%: " + "  ".join(f"{masked_mse(l, r):.3f}" for r in (0.15, 0.5, 0.75, 0.9)))

# 2. DINO on a toy problem: 2-D points from 4 clusters; two "views" of a point are two noisy copies.
#    Student and teacher are the same linear map to K = 8 prototype logits; the teacher's weights are an
#    exponential moving average of the student's. Loss: cross-entropy H(teacher, student).
K, centers = 8, np.array([[2, 0], [-2, 0], [0, 2], [0, -2.]])
def views(n):
    x = centers[rng.integers(0, 4, n)] + 0.3 * rng.standard_normal((n, 2))
    return x + 0.2 * rng.standard_normal((n, 2)), x + 0.2 * rng.standard_normal((n, 2)), x
def softmax(z):
    z = z - z.max(1, keepdims=True); e = np.exp(z); return e / e.sum(1, keepdims=True)
def entropy(p):
    return -(p * np.log(p + 1e-12)).sum(-1)
def dino(center, tau_t, steps=3000, tau_s=0.1, lr=0.05, m=0.99):
    r = np.random.default_rng(1)
    Ws = r.standard_normal((3, K)) * 0.1; Wt = Ws.copy(); c = np.zeros(K)
    feat = lambda x: np.c_[x, np.ones(len(x))]                    # a linear "network" with a bias
    for _ in range(steps):
        a, b, _ = views(128)
        zt = feat(a) @ Wt
        pt = softmax((zt - c) / tau_t)                            # teacher: centred, sharpened, no gradient
        ps = softmax(feat(b) @ Ws / tau_s)
        Ws -= lr * feat(b).T @ (ps - pt) / (tau_s * len(a))       # gradient of H(pt, ps) for the student
        Wt = m * Wt + (1 - m) * Ws                                # teacher = moving average of the student
        if center: c = 0.9 * c + 0.1 * zt.mean(0)
    _, _, x = views(2000)
    p = softmax(feat(x) @ Ws / tau_s)
    return entropy(p).mean(), entropy(p.mean(0)), len(set(p.argmax(1)))
print(f"log K = {np.log(K):.3f}, log 4 = {np.log(4):.3f}")
for name, center, tau_t in [("no centring, sharp teacher (0.04)", False, 0.04),
                            ("centring, soft teacher (0.1)      ", True, 0.1),
                            ("centring and sharpening (0.04)    ", True, 0.04)]:
    h_each, h_mean, used = dino(center, tau_t)
    print(f"{name}: mean entropy per point {h_each:.3f}   entropy of the mean {h_mean:.3f}   prototypes used {used}")

# correlation length 0.3: masked-pixel MSE at ratio 15%, 50%, 75%, 90%: 1.000  1.000  1.000  1.000
# correlation length 1.0: masked-pixel MSE at ratio 15%, 50%, 75%, 90%: 0.308  0.587  0.806  0.922
# correlation length 3.0: masked-pixel MSE at ratio 15%, 50%, 75%, 90%: 0.001  0.012  0.238  0.621
# log K = 2.079, log 4 = 1.386
# no centring, sharp teacher (0.04): mean entropy per point 0.001   entropy of the mean 1.038   prototypes used 3
# centring, soft teacher (0.1)      : mean entropy per point 1.973   entropy of the mean 2.076   prototypes used 5
# centring and sharpening (0.04)    : mean entropy per point 0.001   entropy of the mean 1.386   prototypes used 4

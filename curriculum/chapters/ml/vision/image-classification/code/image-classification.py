import numpy as np

rng = np.random.default_rng(0)
K, S = 3, 12                                              # 3 classes, 12x12 images

# each class is a fixed random 5x5 stroke pattern; an image shows it at a random place, maybe mirrored
pats = [(rng.random((5, 5)) < 0.45).astype(float) for _ in range(K)]
def make(n):
    X = 0.3 * rng.standard_normal((n, S, S)); y = rng.integers(0, K, n)
    for i in range(n):
        p = pats[y[i]][:, ::-1] if rng.random() < 0.5 else pats[y[i]]
        r, c = rng.integers(0, S - 4, 2); X[i, r:r + 5, c:c + 5] += p
    return X, y
Xtr, ytr = make(300)                                      # 100 images per class: a small dataset
Xte, yte = make(3000)

def augment(X):
    """Random translation (up to 3 pixels, with wrap-around) and random horizontal flip."""
    out = np.empty_like(X)
    for i, x in enumerate(X):
        x = np.roll(x, tuple(rng.integers(-3, 4, 2)), axis=(0, 1))
        out[i] = x[:, ::-1] if rng.random() < 0.5 else x
    return out

def softmax(Z):
    Z = Z - Z.max(1, keepdims=True); E = np.exp(Z); return E / E.sum(1, keepdims=True)

def train(mode, steps=1500, lr=3e-3, H=64):
    r = np.random.default_rng(1)
    W1 = r.standard_normal((S * S, H)) * np.sqrt(2 / (S * S)); b1 = np.zeros(H)
    W2 = r.standard_normal((H, K)) * np.sqrt(2 / H); b2 = np.zeros(K)
    P = [W1, b1, W2, b2]; m = [0 * p for p in P]; v = [0 * p for p in P]
    for t in range(1, steps + 1):
        X, T = Xtr, np.eye(K)[ytr]
        if mode in ("augment", "recipe"): X = augment(X)
        if mode == "smooth": T = 0.9 * T + 0.1 / K           # label smoothing, eps = 0.1
        if mode in ("mixup", "recipe"):                       # mixup, lambda ~ Beta(0.4, 0.4)
            lam = r.beta(0.4, 0.4, (len(X), 1)); j = r.permutation(len(X))
            X = lam[:, :, None] * X + (1 - lam[:, :, None]) * X[j]; T = lam * T + (1 - lam) * T[j]
        A = X.reshape(len(X), -1); Hh = np.maximum(A @ W1 + b1, 0); Pr = softmax(Hh @ W2 + b2)
        d = (Pr - T) / len(X); dH = (d @ W2.T) * (Hh > 0)
        G = [A.T @ dH, dH.sum(0), Hh.T @ d, d.sum(0)]
        for k, (p, g) in enumerate(zip(P, G)):
            g = g + (5e-4 * p if p.ndim == 2 else 0)          # weight decay on the matrices
            m[k] = 0.9 * m[k] + 0.1 * g; v[k] = 0.999 * v[k] + 0.001 * g * g
            p -= lr * (m[k] / (1 - 0.9 ** t)) / (np.sqrt(v[k] / (1 - 0.999 ** t)) + 1e-8)
    return lambda X: softmax(np.maximum(X.reshape(len(X), -1) @ W1 + b1, 0) @ W2 + b2)

def ece(Pr, y, bins=10):
    """Expected calibration error: |accuracy - confidence| averaged over confidence bins."""
    c, ok = Pr.max(1), Pr.argmax(1) == y; e = 0
    for lo in np.linspace(0, 1, bins, endpoint=False):
        s = (c > lo) & (c <= lo + 1 / bins)
        if s.any(): e += s.mean() * abs(ok[s].mean() - c[s].mean())
    return e

for mode in ["plain", "augment", "smooth", "mixup", "recipe"]:
    f = train(mode); Ptr, Pte = f(Xtr), f(Xte)
    print(f"{mode:8s} train acc {np.mean(Ptr.argmax(1) == ytr):.3f}   test acc {np.mean(Pte.argmax(1) == yte):.3f}   "
          f"mean confidence {Pte.max(1).mean():.3f}   ECE {ece(Pte, yte):.3f}")

# label smoothing caps the logit gap: the optimum of the smoothed loss is softmax(z) = q
eps = 0.1
print(f"optimal logit gap with eps = {eps}, K = {K}: log((1 - eps + eps/K)/(eps/K)) = {np.log((1 - eps + eps / K) / (eps / K)):.3f}")

# plain    train acc 1.000   test acc 0.449   mean confidence 0.820   ECE 0.370
# augment  train acc 0.933   test acc 0.816   mean confidence 0.869   ECE 0.053
# smooth   train acc 1.000   test acc 0.473   mean confidence 0.648   ECE 0.175
# mixup    train acc 1.000   test acc 0.436   mean confidence 0.740   ECE 0.304
# recipe   train acc 0.930   test acc 0.818   mean confidence 0.779   ECE 0.041
# optimal logit gap with eps = 0.1, K = 3: log((1 - eps + eps/K)/(eps/K)) = 3.332

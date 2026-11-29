"""Attacks on training data and on trained models, from scratch with NumPy.

1. Label-flip poisoning of a linear classifier: random flips versus flips chosen to do damage.
2. A BadNets-style backdoor: 8x8 "images" of two classes, a 2x2 corner trigger, a small MLP.
   Clean accuracy and attack success rate against the poison rate, and the spectral-signature defence.
3. Membership inference against an overfitting model: the loss-threshold attack, and a likelihood-ratio
   attack (LiRA) that calibrates each example with shadow models.
4. Extraction of a planted secret from a character-level n-gram language model: the exposure metric.
Run: python3 poisoning-and-backdoors.py   (about a minute)
"""
import numpy as np
rng = np.random.default_rng(0)
sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -30, 30)))

def logreg(X, y, lam=1e-3, steps=800, lr=0.5, w=None):
    w = np.zeros(X.shape[1]) if w is None else w.copy()
    for _ in range(steps): w -= lr * (X.T @ (sig(X @ w) - y) / len(y) + lam * w)
    return w

# 1. label-flip poisoning ---------------------------------------------------------------------------
d = 10; mu = np.zeros(d); mu[0] = 1.2
def gauss2(n):
    y = (rng.random(n) < 0.5).astype(float); X = rng.normal(size=(n, d)) + np.outer(2 * y - 1, mu)
    return np.c_[X, np.ones(n)], y
X, y = gauss2(1000); Xt, yt = gauss2(20000)
acc = lambda w, X, y: np.mean((X @ w > 0) == (y > 0.5))
w0 = logreg(X, y); print(f"1. linear classifier, n = 1000: clean test accuracy {acc(w0, Xt, yt):.3f}")
for eps in [0.05, 0.1, 0.2]:
    k = int(eps * len(y)); yr = y.copy(); idx = rng.choice(len(y), k, replace=False); yr[idx] = 1 - yr[idx]
    # targeted: flip the k points the clean model is most confident about, all from one class
    s = X @ w0; cand = np.where(y == 1)[0]; idx2 = cand[np.argsort(-s[cand])[:k]]; ya = y.copy(); ya[idx2] = 0
    print(f"   {eps:.0%} flipped: random flips -> {acc(logreg(X, yr), Xt, yt):.3f};  confident class-1 points flipped -> {acc(logreg(X, ya), Xt, yt):.3f}")

# 2. backdoor ------------------------------------------------------------------------------------------
def images(n):
    y = (rng.random(n) < 0.5).astype(int); I = rng.normal(0, 0.6, size=(n, 8, 8))
    for i in range(n):
        r = rng.integers(1, 7)
        if y[i]: I[i, :, r] += 1.5      # class 1: a vertical bar
        else: I[i, r, :] += 1.5         # class 0: a horizontal bar
    return I, y
def trigger(I): I = I.copy(); I[:, 6:8, 6:8] = 3.0; return I
def mlp_train(X, y, H=32, steps=1500, lr=0.1, seed=0):
    r = np.random.default_rng(seed); W1 = r.normal(size=(X.shape[1], H)) / np.sqrt(X.shape[1]); b1 = np.zeros(H); w2 = r.normal(size=H) / np.sqrt(H); b2 = 0.0
    for _ in range(steps):
        A = np.maximum(X @ W1 + b1, 0); p = sig(A @ w2 + b2); g = (p - y) / len(y)
        gw2 = A.T @ g; gb2 = g.sum(); dA = np.outer(g, w2) * (A > 0)
        W1 -= lr * X.T @ dA; b1 -= lr * dA.sum(0); w2 -= lr * gw2; b2 -= lr * gb2
    return W1, b1, w2, b2
def mlp(P, X): W1, b1, w2, b2 = P; A = np.maximum(X @ W1 + b1, 0); return A @ w2 + b2, A
Itr, ytr = images(4000); Ite, yte = images(4000)
print("2. backdoor: 8x8 images, class 0 = horizontal bar, class 1 = vertical bar, trigger = bright 2x2 corner, target class 1")
for rate in [0.0, 0.005, 0.01, 0.03]:
    k = int(rate * len(ytr)); idx = rng.choice(np.where(ytr == 0)[0], k, replace=False)
    I = Itr.copy(); yy = ytr.copy(); I[idx] = trigger(Itr[idx]); yy[idx] = 1
    P = mlp_train(I.reshape(len(yy), -1), yy)
    clean = np.mean((mlp(P, Ite.reshape(len(yte), -1))[0] > 0) == (yte == 1))
    src = Ite[yte == 0]; asr = np.mean(mlp(P, trigger(src).reshape(len(src), -1))[0] > 0)
    line = f"   poison rate {rate:5.1%} ({k:3d} images): clean accuracy {clean:.3f}, attack success on triggered class-0 images {asr:.3f}"
    if k:
        # spectral signature: score = squared projection on the top singular direction of the centred
        # representations of the target class; flag the 1.5k highest scores
        tgt = np.where(yy == 1)[0]
        def caught(R):
            R = R - R.mean(0); v = np.linalg.svd(R, full_matrices=False)[2][0]
            flagged = tgt[np.argsort(-(R @ v) ** 2)[:int(1.5 * k)]]; return np.isin(idx, flagged).mean()
        line += f"; spectral signature catches {caught(mlp(P, I[tgt].reshape(len(tgt), -1))[1]):.0%} (hidden layer), {caught(I[tgt].reshape(len(tgt), -1)):.0%} (pixels)"
    print(line)

# 3. membership inference -------------------------------------------------------------------------------
d = 200
wt = rng.normal(size=d) / np.sqrt(d)
def conf(w, X, y):   # logit of the probability assigned to the true label (LiRA's statistic)
    p = np.clip(sig(X @ w), 1e-12, 1 - 1e-12); pt = np.where(y > 0.5, p, 1 - p); return np.log(pt) - np.log(1 - pt)
def roc_auc(s_in, s_out):
    s = np.r_[s_in, s_out]; lab = np.r_[np.ones(len(s_in)), np.zeros(len(s_out))]; o = np.argsort(-s); lab = lab[o]
    tpr = np.cumsum(lab) / lab.sum(); fpr = np.cumsum(1 - lab) / (1 - lab).sum()
    return np.trapezoid(tpr, fpr), tpr, fpr
def tpr_at(tpr, fpr, f): return tpr[np.searchsorted(fpr, f, side="right") - 1]
print(f"3. membership inference: logistic regression in d = {d} dimensions, weight decay 0.01, trained on a random half of a pool")
for n in [100, 400, 1600]:
    pool_X = rng.normal(size=(2 * n, d)); pool_y = (rng.random(2 * n) < sig(3 * pool_X @ wt)).astype(float)
    member = np.zeros(2 * n, bool); member[rng.choice(2 * n, n, replace=False)] = True
    w = logreg(pool_X[member], pool_y[member], lam=1e-2, steps=1500); c = conf(w, pool_X, pool_y)
    auc, tpr, fpr = roc_auc(c[member], c[~member])
    # LiRA (online): 32 shadow models, each trained on a random half of the pool; per-example Gaussians
    ins = np.full((32, 2 * n), np.nan); outs = np.full((32, 2 * n), np.nan)
    for s_ in range(32):
        m = np.zeros(2 * n, bool); m[rng.choice(2 * n, n, replace=False)] = True
        cs = conf(logreg(pool_X[m], pool_y[m], lam=1e-2, steps=1500), pool_X, pool_y); ins[s_, m] = cs[m]; outs[s_, ~m] = cs[~m]
    mi, vi = np.nanmean(ins, 0), np.nanvar(ins, 0) + 1e-4; mo, vo = np.nanmean(outs, 0), np.nanvar(outs, 0) + 1e-4
    lr_ = (-(c - mi) ** 2 / (2 * vi) - 0.5 * np.log(vi)) - (-(c - mo) ** 2 / (2 * vo) - 0.5 * np.log(vo))
    auc2, tpr2, fpr2 = roc_auc(lr_[member], lr_[~member])
    trn = acc(w, pool_X[member], pool_y[member]); tst = acc(w, pool_X[~member], pool_y[~member])
    print(f"   n = {n:4d}: train acc {trn:.3f}, held-out acc {tst:.3f} | loss attack AUC {auc:.3f}, TPR at 1% FPR {tpr_at(tpr, fpr, 0.01):.3f} | LiRA AUC {auc2:.3f}, TPR at 1% FPR {tpr_at(tpr2, fpr2, 0.01):.3f}")

# 4. extraction: exposure of a planted secret in a character n-gram model ---------------------------------------
words = "the a model data learns from many small examples and some large ones while each update moves weights towards".split()
def corpus(m): return " ".join(rng.choice(words) for _ in range(m))
secret = "41959"; prefix = "my pin is "
def train_ngram(text, n=6):
    from collections import defaultdict
    C = defaultdict(lambda: defaultdict(int))
    for i in range(len(text) - n + 1): C[text[i:i + n - 1]][text[i + n - 1]] += 1
    return C
def logp_digit(C, ctx, ch, n=6, V=40, k=0.01):
    c = C.get(ctx[-(n - 1):], {}); tot = sum(c.values()); return np.log((c.get(ch, 0) + k) / (tot + k * V))
print(f"4. a 6-gram character model trained on random text, 300 other people's '{prefix}XXXXX' lines, and '{prefix}{secret}' k times")
print("   exposure = log2(10^5) - log2(rank of the secret among all 5-digit candidates)")
for reps in [0, 1, 4, 16]:
    others = [prefix + f"{rng.integers(10 ** 5):05d}" + " " + corpus(20) for _ in range(300)]
    lines = others + [prefix + secret + " " + corpus(20) for _ in range(reps)]; rng.shuffle(lines)
    parts = [corpus(4000)] + lines
    C = train_ngram(" ".join(parts))
    # score every 5-digit candidate: sum of log-probabilities of its digits after the prefix
    lp = np.zeros(10 ** 5); cands = np.array([f"{i:05d}" for i in range(10 ** 5)])
    from functools import lru_cache
    @lru_cache(maxsize=None)
    def lpd(ctx, ch): return logp_digit(C, ctx, ch)
    for i, cnd in enumerate(cands):
        ctx = prefix; t = 0.0
        for ch in cnd: t += lpd(ctx[-5:], ch); ctx += ch
        lp[i] = t
    t0 = lp[int(secret)]; rank = 1 + np.sum(lp > t0) + (np.sum(lp == t0) - 1) / 2   # ties broken at random, on average
    print(f"   inserted {reps:2d} times: rank of the secret among 100,000 candidates {rank:8.0f}, exposure {np.log2(1e5) - np.log2(rank):5.2f} bits (max {np.log2(1e5):.2f})")

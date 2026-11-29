"""Loss landscapes of a small network, from scratch with NumPy.

A one-hidden-layer tanh network (2 -> 64 -> 1, logistic loss) on two interleaved spirals.
1. The straight line from initialisation to the trained weights: the loss falls almost monotonically.
2. Mode connectivity: two independently trained networks are separated by a barrier on the straight line,
   but a trained quadratic Bezier curve joins them at low loss; so does the straight line after permuting
   one network's hidden units to match the other's.
3. Sharpness: the top Hessian eigenvalue by power iteration on Hessian-vector products, and how a
   function-preserving rescaling of a ReLU network changes it.
4. Edge of stability: full-batch gradient descent drives the sharpness up to about 2/eta and holds it there.
Run: python3 loss-landscapes.py   (about a minute)
"""
import numpy as np

def spirals(n, rng, noise=0.15):
    t = np.sqrt(rng.random(n)) * 3 * np.pi; y = (rng.random(n) < 0.5).astype(float)
    r = t / (3 * np.pi) * 2; a = t + np.pi * y
    X = np.stack([r * np.cos(a), r * np.sin(a)], 1) + noise * rng.normal(size=(n, 2)) * 0.3
    return X, y
rng = np.random.default_rng(0)
X, Y = spirals(400, rng); Xt, Yt = spirals(2000, rng)
H = 64
shapes = [(H, 2), (H,), (1, H), (1,)]
sizes = [int(np.prod(s)) for s in shapes]; P = sum(sizes)
def unpack(th):
    out, i = [], 0
    for s, n in zip(shapes, sizes): out.append(th[i:i + n].reshape(s)); i += n
    return out
def init(rng): return np.concatenate([rng.normal(size=(H, 2)).ravel() * 1.0, np.zeros(H), rng.normal(size=H) / np.sqrt(H), [0.0]])
def forward(th, X, act="tanh"):
    W1, b1, W2, b2 = unpack(th); Z = X @ W1.T + b1
    A = np.tanh(Z) if act == "tanh" else np.maximum(Z, 0)
    return (A @ W2.T).ravel() + b2[0], Z, A
def loss(th, X=X, Y=Y, act="tanh"):
    f = forward(th, X, act)[0]; m = (2 * Y - 1) * f
    return np.mean(np.logaddexp(0, -m))
def acc(th, X=Xt, Y=Yt, act="tanh"): return np.mean((forward(th, X, act)[0] > 0) == (Y > 0.5))
def grad(th, X=X, Y=Y, act="tanh"):
    W1, b1, W2, b2 = unpack(th); f, Z, A = forward(th, X, act); s = 2 * Y - 1
    df = -s / (1 + np.exp(s * f)) / len(Y)
    gW2 = df @ A; gb2 = df.sum()
    dA = np.outer(df, W2.ravel()); dZ = dA * ((1 - A ** 2) if act == "tanh" else (Z > 0))
    return np.concatenate([(dZ.T @ X).ravel(), dZ.sum(0), gW2, [gb2]])
def train(seed, steps=6000, lr=0.5, act="tanh"):
    r = np.random.default_rng(seed); th = init(r); th0 = th.copy(); m = np.zeros(P)
    for _ in range(steps): m = 0.9 * m + grad(th, act=act); th -= lr * 0.1 * m
    return th0, th
def hvp(th, v, eps=1e-4, act="tanh"): return (grad(th + eps * v, act=act) - grad(th - eps * v, act=act)) / (2 * eps)
def sharpness(th, iters=100, act="tanh", seed=0):
    v = np.random.default_rng(seed).normal(size=P); v /= np.linalg.norm(v); lam = 0
    for _ in range(iters): w = hvp(th, v, act=act); lam = v @ w; v = w / np.linalg.norm(w)
    return lam

th0, thA = train(1); _, thB = train(2)
print(f"two networks, 64 tanh hidden units, {P} parameters, 400 training points")
print(f"   network A: train loss {loss(thA):.4f}, test accuracy {acc(thA):.3f}")
print(f"   network B: train loss {loss(thB):.4f}, test accuracy {acc(thB):.3f}")

# 1. init -> solution
ts = np.linspace(0, 1, 11)
ls = [loss((1 - t) * th0 + t * thA) for t in ts]
print("1. loss along the straight line from initialisation (t=0) to network A (t=1):")
print("   " + " ".join(f"{l:.3f}" for l in ls))

# 2. mode connectivity
lin = [loss((1 - t) * thA + t * thB) for t in np.linspace(0, 1, 21)]
print(f"2. straight line A -> B: max loss {max(lin):.3f} (endpoints {lin[0]:.3f}, {lin[-1]:.3f}); midpoint test accuracy {acc(0.5 * thA + 0.5 * thB):.3f}")
thC = 0.5 * (thA + thB); r = np.random.default_rng(3)
for it in range(6000):
    t = r.random(); g = grad((1 - t) ** 2 * thA + 2 * t * (1 - t) * thC + t ** 2 * thB)
    thC -= 0.05 * 2 * t * (1 - t) * g
bez = [loss((1 - t) ** 2 * thA + 2 * t * (1 - t) * thC + t ** 2 * thB) for t in np.linspace(0, 1, 21)]
print(f"   trained quadratic Bezier curve A -> B: max loss {max(bez):.3f}; test accuracy at its middle {acc(0.25 * thA + 0.5 * thC + 0.25 * thB):.3f}")
def hungarian(C):
    """Minimum-cost assignment for a square cost matrix (shortest augmenting path, O(n^3))."""
    n = C.shape[0]; u = np.zeros(n + 1); v = np.zeros(n + 1); p = np.zeros(n + 1, int); way = np.zeros(n + 1, int)
    for i in range(1, n + 1):
        p[0] = i; j0 = 0; minv = np.full(n + 1, np.inf); used = np.zeros(n + 1, bool)
        while True:
            used[j0] = True; i0 = p[j0]; delta = np.inf; j1 = 0
            for j in range(1, n + 1):
                if not used[j]:
                    cur = C[i0 - 1, j - 1] - u[i0] - v[j]
                    if cur < minv[j]: minv[j] = cur; way[j] = j0
                    if minv[j] < delta: delta = minv[j]; j1 = j
            for j in range(n + 1):
                if used[j]: u[p[j]] += delta; v[j] -= delta
                else: minv[j] -= delta
            j0 = j1
            if p[j0] == 0: break
        while True:
            j1 = way[j0]; p[j0] = p[j1]; j0 = j1
            if j0 == 0: break
    perm = np.zeros(n, int)
    for j in range(1, n + 1): perm[p[j] - 1] = j - 1
    return perm
W1a, b1a, W2a, b2a = unpack(thA); W1b, b1b, W2b, b2b = unpack(thB)
# tanh is odd, so a hidden unit can also be flipped in sign: match units up to sign.
FA = np.concatenate([W1a, b1a[:, None], W2a.T], 1); FB = np.concatenate([W1b, b1b[:, None], W2b.T], 1)
C = np.minimum(((FA[:, None] - FB[None]) ** 2).sum(2), ((FA[:, None] + FB[None]) ** 2).sum(2))
perm = hungarian(C); sign = np.where(((FA - FB[perm]) ** 2).sum(1) <= ((FA + FB[perm]) ** 2).sum(1), 1.0, -1.0)
thBp = np.concatenate([(W1b[perm] * sign[:, None]).ravel(), b1b[perm] * sign, (W2b[:, perm] * sign).ravel(), b2b])
print(f"   B after permuting (and sign-flipping) its hidden units to match A: train loss {loss(thBp):.4f} (unchanged), test accuracy {acc(thBp):.3f}")
linp = [loss((1 - t) * thA + t * thBp) for t in np.linspace(0, 1, 21)]
print(f"   straight line A -> permuted B: max loss {max(linp):.3f}; midpoint test accuracy {acc(0.5 * thA + 0.5 * thBp):.3f}")

# 3. sharpness and rescaling
print(f"3. sharpness (top Hessian eigenvalue) of network A: {sharpness(thA):.3f}")
_, thR = train(4, act="relu")
W1, b1, W2, b2 = unpack(thR)
for c in [1.0, 2.0, 5.0]:
    thc = np.concatenate([(c * W1).ravel(), c * b1, (W2 / c).ravel(), b2])
    print(f"   ReLU net with layer 1 scaled by {c}, layer 2 by 1/{c}: same function (max output change {np.abs(forward(thc, Xt, 'relu')[0] - forward(thR, Xt, 'relu')[0]).max():.1e}), loss {loss(thc, act='relu'):.4f}, sharpness {sharpness(thc, act='relu'):.2f}")

# 4. edge of stability: full-batch gradient descent (no momentum) on the squared loss, targets +-1
def mloss(th): return 0.5 * np.mean((forward(th, X)[0] - (2 * Y - 1)) ** 2)
def mgrad(th):
    W1, b1, W2, b2 = unpack(th); f, Z, A = forward(th, X); df = (f - (2 * Y - 1)) / len(Y)
    dZ = np.outer(df, W2.ravel()) * (1 - A ** 2)
    return np.concatenate([(dZ.T @ X).ravel(), dZ.sum(0), df @ A, [df.sum()]])
def msharp(th, iters=60):
    v = np.random.default_rng(0).normal(size=P); v /= np.linalg.norm(v)
    for _ in range(iters): w = (mgrad(th + 1e-4 * v) - mgrad(th - 1e-4 * v)) / 2e-4; lam = v @ w; v = w / np.linalg.norm(w)
    return lam
print(f"4. full-batch GD on the squared loss; sharpness at initialisation {msharp(init(np.random.default_rng(5))):.2f}")
for lr in [0.05, 0.1, 0.2]:
    th = init(np.random.default_rng(5)); rows = []
    with np.errstate(all="ignore"):
        for t in range(1, 8001):
            th -= lr * mgrad(th)
            if not np.isfinite(th).all() or np.abs(th).max() > 1e6: rows.append(f"diverged by step {t}"); break
            if t in (100, 1000, 2000, 3000, 4000, 6000, 8000): rows.append(f"t={t}: loss {mloss(th):.3f}, sharpness {msharp(th):.1f}")
    print(f"   eta = {lr} (2/eta = {2 / lr:.0f})"); [print("     " + r) for r in rows]

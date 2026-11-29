import numpy as np

class Adam:
    def __init__(self, params, lr):
        self.p, self.lr, self.t = params, lr, 0
        self.m = [np.zeros_like(x) for x in params]; self.v = [np.zeros_like(x) for x in params]
    def step(self, grads):
        self.t += 1
        for p, g, m, v in zip(self.p, grads, self.m, self.v):
            m *= 0.9; m += 0.1 * g; v *= 0.999; v += 0.001 * g * g
            p -= self.lr * (m / (1 - 0.9 ** self.t)) / (np.sqrt(v / (1 - 0.999 ** self.t)) + 1e-8)

def sparse_batch(rng, B, n, S):
    # each feature is 0 with probability S, otherwise uniform on [0, 1]
    return rng.random((B, n)) * (rng.random((B, n)) > S)

# ---- 1. The toy model of superposition (Elhage et al., 2022) ----
# n features squeezed into m dimensions: h = W x, then x' = ReLU(W^T h + b).
# Loss: sum_i I_i (x_i - x'_i)^2, with importance I_i = 0.7^i.
def train_toy(n, m, S, seed, steps=4000, B=1024):
    rng = np.random.default_rng(seed)
    W = rng.normal(0, 0.3, (m, n)); b = np.zeros(n); I = 0.7 ** np.arange(n)
    opt = Adam([W, b], 0.01)
    for _ in range(steps):
        x = sparse_batch(rng, B, n, S)
        h = x @ W.T; pre = h @ W + b; out = np.maximum(pre, 0)
        dout = 2 * I * (out - x) / B; dpre = dout * (pre > 0)
        dh = dpre @ W.T
        opt.step([h.T @ dpre + dh.T @ x, dpre.sum(0)])
    x = sparse_batch(rng, 20000, n, S)
    loss = (I * (np.maximum(x @ W.T @ W + b, 0) - x) ** 2).sum(1).mean()
    return W, b, loss

def best_toy(n, m, S):
    return min((train_toy(n, m, S, seed) for seed in range(3)), key=lambda r: r[2])

print("5 features in 2 dimensions; lengths |W_i| of each feature's direction (1 = represented):")
for S in [0.0, 0.7, 0.9, 0.97]:
    W, b, loss = best_toy(5, 2, S)
    norms = np.linalg.norm(W, axis=0)
    ang = np.degrees(np.arctan2(W[1], W[0]))
    shown = [f"{a:.0f}" for a, nn in sorted(zip(ang, norms)) if nn > 0.5]
    print(f"  sparsity {S:.2f}: |W_i| = {' '.join(f'{x:.2f}' for x in norms)}; angles of represented features: {', '.join(shown)}; loss {loss:.4f}")

print("20 features in 5 dimensions: features stored per dimension, sum |W_i|^2 / m")
for S in [0.0, 0.5, 0.8, 0.9, 0.95, 0.99]:
    W, b, loss = best_toy(20, 5, S)
    print(f"  sparsity {S:.2f}: {(W ** 2).sum() / 5:.2f}")

# ---- 2. Almost-orthogonal directions are plentiful ----
rng = np.random.default_rng(0)
print("\nlargest |cosine| among 2,000 random unit vectors:")
for d in [16, 64, 256, 1024]:
    V = rng.normal(size=(2000, d)); V /= np.linalg.norm(V, axis=1, keepdims=True)
    G = np.abs(V @ V.T); np.fill_diagonal(G, 0)
    print(f"  d = {d:4d}: {G.max():.3f} (typical |cos| {np.median(G[np.triu_indices(2000, 1)]):.3f}; 1/sqrt(d) = {1 / np.sqrt(d):.3f})")

# ---- 3. A sparse autoencoder recovers features stored in superposition ----
# Activations in d = 16 dimensions are sparse sums of 48 ground-truth unit directions.
d, F = 16, 48
truth = rng.normal(size=(F, d)); truth /= np.linalg.norm(truth, axis=1, keepdims=True)
def acts(B):
    on = rng.random((B, F)) < 0.04
    return (on * rng.uniform(0.5, 1.5, (B, F))) @ truth

def train_sae(m, l1=None, k=None, steps=6000, B=512, seed=0):
    r = np.random.default_rng(seed)
    Wd = r.normal(size=(d, m)); Wd /= np.linalg.norm(Wd, axis=0)
    We = Wd.T.copy(); be = np.zeros(m); bd = np.zeros(d)
    opt = Adam([We, be, bd, Wd], 0.003)
    for _ in range(steps):
        h = acts(B); pre = (h - bd) @ We.T + be; z = np.maximum(pre, 0)
        if k is not None:                       # TopK: keep the k largest latents
            kth = -np.partition(-z, k - 1, axis=1)[:, k - 1:k]
            z = z * (z >= kth)
        rec = z @ Wd.T + bd; dr = 2 * (rec - h) / B
        dz = dr @ Wd + (l1 / B if l1 else 0)
        dpre = dz * (z > 0)
        opt.step([dpre.T @ (h - bd), dpre.sum(0), dr.sum(0) - (dpre @ We).sum(0), dr.T @ z])
        Wd /= np.linalg.norm(Wd, axis=0)        # unit decoder columns, so the L1 can't be dodged
    h = acts(5000); z = np.maximum((h - bd) @ We.T + be, 0)
    if k is not None:
        kth = -np.partition(-z, k - 1, axis=1)[:, k - 1:k]; z = z * (z >= kth)
    rec = z @ Wd.T + bd
    fvu = ((rec - h) ** 2).sum() / ((h - h.mean(0)) ** 2).sum()
    cos = truth @ Wd                            # F x m cosines
    best = np.abs(cos).max(1)
    dead = (z.max(0) == 0).mean()
    return fvu, (z > 0).sum(1).mean(), best, dead

print(f"\nSAE with 96 latents on 16-dim activations built from {F} features (about {0.04 * F:.1f} active per input)")
print("                 unexplained var   active latents   features found (cos > 0.9)   mean best cos   dead")
for name, kw in [("L1 0.01", dict(l1=0.01)), ("L1 0.1", dict(l1=0.1)), ("L1 0.3", dict(l1=0.3)), ("L1 1.0", dict(l1=1.0)),
                 ("TopK k=2", dict(k=2)), ("TopK k=4", dict(k=4)), ("TopK k=8", dict(k=8))]:
    fvu, l0, best, dead = train_sae(96, **kw)
    print(f"  {name:12s}       {fvu:.3f}            {l0:5.1f}               {(best > 0.9).sum():2d} / {F}               {best.mean():.3f}       {dead:.2f}")
# For comparison: the best 16 orthogonal directions (PCA) can't line up with 48 features.
h = acts(20000); U = np.linalg.svd(h - h.mean(0), full_matrices=False)[2]
print(f"PCA directions: features with cos > 0.9 to some principal axis: {(np.abs(truth @ U.T).max(1) > 0.9).sum()} / {F}")

"""The generalisation puzzle in miniature, with NumPy.

1. Random labels: a wide two-layer network fits true, partly noisy and completely random labels to 100% training
   accuracy. Only the true labels generalise, and random labels take longer to fit.
2. Benign overfitting: the minimum-norm interpolant of noisy linear data has near-optimal risk when the covariance has
   a few strong directions plus a long, flat tail, and a large risk when it doesn't.
3. Occam bound: the value of sqrt((k ln 2 + ln(1/delta)) / 2n) for a classifier described in k bits.
4. Simplicity bias: random networks on 7 Boolean inputs produce simple functions far more often than complex ones.
Run: python3 why-deep-learning-generalises.py   (about a minute; --dump prints the training curves)
"""
import numpy as np, sys, zlib
rng = np.random.default_rng(0)

# 1. Random labels
d, n, nt, width = 30, 400, 2000, 256
def teacher(X): return np.sign(np.tanh(X[:, 0] + X[:, 1]) + 0.5 * np.tanh(X[:, 2] - X[:, 3]))
X = rng.normal(size=(n, d)); Xt = rng.normal(size=(nt, d)); y0 = teacher(X); yt = teacher(Xt)
def train(y, steps=3000, lr=0.01, seed=1):
    r = np.random.default_rng(seed); W = r.normal(size=(d, width)) / np.sqrt(d); a = r.normal(size=width) / np.sqrt(width)
    mW, vW, ma, va = 0 * W, 0 * W, 0 * a, 0 * a; hist, fit_at = [], None
    for t in range(1, steps + 1):
        H = np.maximum(X @ W, 0); f = H @ a; m = y * f
        g = -y / (1 + np.exp(np.clip(m, -30, 30))) / n            # gradient of the mean logistic loss
        ga = H.T @ g; gW = X.T @ (np.outer(g, a) * (H > 0))
        for p, gp, mm, vv in ((W, gW, mW, vW), (a, ga, ma, va)):     # Adam
            mm *= 0.9; mm += 0.1 * gp; vv *= 0.999; vv += 0.001 * gp * gp
            p -= lr * (mm / (1 - 0.9 ** t)) / (np.sqrt(vv / (1 - 0.999 ** t)) + 1e-8)
        tr = np.mean(np.sign(f) == y)
        if fit_at is None and tr == 1.0: fit_at = t
        if t in (1, 2, 5) or t % 10 == 0 and (t <= 100 or t % 50 == 0):
            hist.append((t, tr, np.mean(np.sign(np.maximum(Xt @ W, 0) @ a) == yt)))
    return hist, fit_at
print(f"1. two-layer ReLU network, width {width}, {n} training points in {d} dimensions, labels from a small teacher")
curves = {}
for name, frac in [("true", 0.0), ("20% noise", 0.2), ("40% noise", 0.4), ("random", 1.0)]:
    y = y0.copy(); flip = rng.random(n) < frac
    y[flip] = rng.choice([-1, 1], flip.sum()) if frac == 1.0 else -y[flip]
    hist, fit_at = train(y); curves[name] = hist
    print(f"   {name:10s}: train accuracy {hist[-1][1]:.3f} (100% first at step {fit_at}), test accuracy {hist[-1][2]:.3f}")
if "--dump" in sys.argv:
    print({k: [(t, round(a, 3), round(b, 3)) for t, a, b in v] for k, v in curves.items()})

# 2. Benign overfitting in linear regression: Sigma = diag(1 x k spikes, eps x (p - k) tail), w* on the spikes
def excess_risk(p, k=5, tail_mass=5.0, nn=100, sigma=0.5, reps=10):
    out = []
    for _ in range(reps):
        eps = tail_mass / (p - k); lam = np.r_[np.ones(k), np.full(p - k, eps)]
        w = np.r_[np.ones(k), np.zeros(p - k)] / np.sqrt(k)
        Z = rng.normal(size=(nn, p)) * np.sqrt(lam); y = Z @ w + sigma * rng.normal(size=nn)
        wh = Z.T @ np.linalg.solve(Z @ Z.T, y) if p > nn else np.linalg.lstsq(Z, y, rcond=None)[0]
        out.append(((wh - w) ** 2 * lam).sum())
    return np.mean(out)
print("\n2. minimum-norm least squares, n = 100, noise variance 0.25, 5 strong directions; excess risk (null predictor: 1.0)")
for tm in [5.0, 50.0]:
    print(f"   tail mass {tm:4.0f}: " + ", ".join(f"p={p}: {excess_risk(p, tail_mass=tm):.3f}" for p in [50, 90, 110, 200, 1000, 5000, 20000]))
print(f"   isotropic (all p directions equal, w* spread out): " + ", ".join(f"p={p}: {excess_risk(p, k=p - 1, tail_mass=1.0 / 1):.3f}" for p in [50, 90, 110, 200, 1000]))

# 3. Occam bound
nb, delta = 50000, 0.01
print(f"\n3. Occam bound gap sqrt((k ln 2 + ln(1/delta)) / 2n) with n = {nb}, delta = {delta}")
print("   " + ", ".join(f"k = {k:>7,} bits: {np.sqrt((k * np.log(2) + np.log(1 / delta)) / (2 * nb)):.3f}" for k in [1000, 10000, 50000, 100000]))

# 4. Simplicity bias of random networks on 7 Boolean inputs
inp = np.array([[(i >> b) & 1 for b in range(7)] for i in range(128)], float) * 2 - 1
flips = [np.array([i ^ (1 << b) for i in range(128)]) for b in range(7)]
def relevant(tab): return sum(np.any(tab != tab[f]) for f in flips)    # inputs the function actually depends on
def zsize(tab): return len(zlib.compress(bytes(tab + 48), 9))
seen, rel, size = {}, [], []
for _ in range(10):
    W1 = rng.normal(size=(2000, 7, 40)); b1 = rng.normal(size=(2000, 1, 40)); W2 = rng.normal(size=(2000, 40)); b2 = rng.normal(size=(2000, 1))
    out = ((np.einsum("nsh,nh->ns", np.maximum(np.einsum("si,nih->nsh", inp, W1) + b1, 0), W2) + 3 * b2) > 0).astype(np.uint8)
    for tab in out:
        seen[tab.tobytes()] = seen.get(tab.tobytes(), 0) + 1; rel.append(relevant(tab)); size.append(zsize(tab))
rand = rng.integers(0, 2, size=(5000, 128)).astype(np.uint8)
rel_r = [relevant(t) for t in rand]; size_r = [zsize(t) for t in rand]
tot = len(rel); top = sorted(seen.values(), reverse=True)
print(f"\n4. {tot} random two-layer ReLU networks (width 40) on 7 Boolean inputs give {len(seen)} distinct functions; the 3 most common take {sum(top[:3]) / tot:.1%} of samples")
tops = sorted(seen.items(), key=lambda kv: -kv[1])[:3]
print("   the top three: " + "; ".join(f"{np.frombuffer(k, np.uint8).sum()} ones of 128, depends on {relevant(np.frombuffer(k, np.uint8))} inputs" for k, _ in tops))
print(f"   a uniformly random function would repeat with probability 2^-128; constant functions: {np.mean(np.array(rel) == 0):.1%} of networks")
print(f"   compressed truth table: networks median {np.median(size):.0f} bytes, uniformly random functions median {np.median(size_r):.0f} bytes")

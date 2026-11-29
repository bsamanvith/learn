"""The pretraining recipe: every number in the chapter, recomputed.

1. Decoupled weight decay: Adam + L2 against AdamW on coordinates with very different gradient scales.
2. Muon's Newton-Schulz iteration: singular values pushed towards 1, and the polar factor as the
   steepest-descent direction under the spectral norm.
3. The critical batch: on noisy linear regression, steps to a target loss against batch size, compared
   with S = S_min (1 + B_noise / B).
4. Schedules: cosine against warmup-stable-decay (WSD) on a noisy quadratic, including stopping early.
5. muP: the best learning rate of a 3-layer MLP across widths, standard against muP parametrisation (Adam).
6. Precision: bf16 spacing at large logits, the reason for z-loss.
Run: python code/pretraining-recipe.py
"""
import numpy as np
np.seterr(over="ignore", invalid="ignore")  # diverging learning rates in the sweeps are detected and discarded
rng = np.random.default_rng(0)

print("1. Adam + L2 against AdamW, two coordinates with gradient scales 1 and 100, decay 0.1")
def run(decoupled, steps=4000, lr=1e-2, wd=0.1):
    w = np.array([1.0, 1.0]); m = np.zeros(2); v = np.zeros(2); s = np.array([1.0, 100.0]); b1, b2 = 0.9, 0.999
    for t in range(1, steps + 1):
        g = s * (w - 0.5) + s * rng.normal(size=2) * 0.1   # optimum of the data loss at 0.5 for both
        if not decoupled: g = g + wd * w
        m = b1 * m + (1 - b1) * g; v = b2 * v + (1 - b2) * g * g
        u = (m / (1 - b1 ** t)) / (np.sqrt(v / (1 - b2 ** t)) + 1e-8)
        w = w - lr * u - (lr * wd * w if decoupled else 0)
    return w
print(f"  Adam + L2: final weights {np.round(run(False), 3)} (the L2 pull is swamped where gradients are large)")
print(f"  AdamW:     final weights {np.round(run(True), 3)}")

print("2. Muon: Newton-Schulz orthogonalisation of a gradient matrix")
G = rng.normal(size=(64, 32)) @ np.diag(np.logspace(0, -2, 32)) @ rng.normal(size=(32, 32))
def newton_schulz(G, steps=5, a=3.4445, b=-4.7750, c=2.0315):
    X = G / (np.linalg.norm(G) + 1e-7)
    T = X.shape[0] > X.shape[1]
    if T: X = X.T
    for _ in range(steps):
        A = X @ X.T
        X = a * X + (b * A + c * A @ A) @ X
    return X.T if T else X
sv = np.linalg.svd(G, compute_uv=False)
print(f"  singular values of G: largest {sv[0]:.2f}, smallest {sv[-1]:.4f} (ratio {sv[0]/sv[-1]:.0f})")
O = newton_schulz(G); so = np.linalg.svd(O, compute_uv=False)
print(f"  after 5 Newton-Schulz steps: singular values between {so.min():.2f} and {so.max():.2f}")
U, _, Vt = np.linalg.svd(G, full_matrices=False); polar = U @ Vt
print(f"  inner product with G: polar factor {np.sum(G*polar):.2f} = nuclear norm {sv.sum():.2f};"
      f" Newton-Schulz {np.sum(G*O):.2f}; normalised gradient G/||G||_op {np.sum(G*G)/sv[0]:.2f}")

print("3. the critical batch on noisy linear regression (d = 50)")
d = 50
wstar = rng.normal(size=d); Hdiag = np.linspace(0.02, 1.0, d)
def steps_to(B, target, lr):
    w = np.zeros(d)
    for t in range(1, 60001):
        X = rng.normal(size=(B, d)) * np.sqrt(Hdiag)
        y = X @ wstar + rng.normal(size=B) * 1.0
        g = X.T @ (X @ w - y) / B
        w -= lr * g
        if not np.isfinite(w).all(): return np.inf
        if 0.5 * np.sum(Hdiag * (w - wstar) ** 2) < target: return t
    return np.inf
target = 0.1
res = {}
for B in (1, 4, 16, 64, 256, 1024):
    best = min(np.median([steps_to(B, target, lr) for _ in range(3)]) for lr in (0.003, 0.006, 0.0125, 0.025, 0.05, 0.1, 0.2, 0.4, 0.8, 1.2, 1.6))
    res[B] = best
Bs = np.array(list(res)); Ss = np.array([res[b] for b in Bs])
A = np.vstack([np.ones_like(Bs, float), 1 / Bs]).T
smin, c = np.linalg.lstsq(A, Ss, rcond=None)[0]
for B in Bs:
    print(f"  B = {B:4d}: {res[B]:6.0f} steps, {B*res[B]:8.0f} examples; fit S_min(1 + B_noise/B) = {smin + c/B:6.0f}")
print(f"  fitted S_min = {smin:.0f} steps, B_noise = {c/smin:.0f}")

print("4. schedules on a noisy quadratic: loss after T = 3,000 steps, 100 warmup steps, peak learning rate 0.5")
def quad(schedule, T=3000, stop=None, runs=500):
    """Mean final loss over many independent runs, simulated together."""
    h = np.linspace(0.05, 1, 20); w = np.ones((runs, 20)) * 3
    for t in range(stop or T):
        lr = schedule(t, T)
        w -= lr * (h * w + 0.5 * rng.normal(size=w.shape) * np.sqrt(h))
    return np.mean(0.5 * np.sum(h * w * w, axis=1))
warm = 100
cos = lambda t, T: 0.5 * min(1, (t + 1) / warm) * 0.5 * (1 + np.cos(np.pi * min(1, t / T)))
cos10 = lambda t, T: 0.5 * min(1, (t + 1) / warm) * (0.1 + 0.9 * 0.5 * (1 + np.cos(np.pi * min(1, t / T))))
def wsd(frac, sqrt=False):
    def f(t, T):
        base = 0.5 * min(1, (t + 1) / warm)
        if t < (1 - frac) * T: return base
        x = (t - (1 - frac) * T) / (frac * T)
        return base * ((1 - np.sqrt(x)) if sqrt else (1 - x))
    return f
const = lambda t, T: 0.5 * min(1, (t + 1) / warm)
for name, sc in (("constant", const), ("cosine to 10% of peak", cos10), ("cosine to zero", cos), ("WSD, 10% linear decay", wsd(0.1)),
                 ("WSD, 20% linear decay", wsd(0.2)), ("WSD, 20% 1-sqrt decay", wsd(0.2, True))):
    print(f"  {name:24s}: final loss {quad(sc):.4f}")
print(f"  stopping at 1,500 of 3,000 steps: cosine (still at a high learning rate) {quad(cos, stop=1500):.4f};"
      f" WSD with a 300-step decay {quad(wsd(0.2), T=1500):.4f}")

h = np.linspace(0.05, 1, 20)
print(f"  predicted floor at a constant rate 0.5: sum of eta s^2 / (2 (2 - eta h)) = {np.sum(0.5 * 0.25 * h / (2 * (2 - 0.5 * h))):.4f}")

print("5. muP: best Adam learning rate for a 3-layer tanh MLP, by width")
din, n_train = 16, 4096
Xtr = rng.normal(size=(n_train, din)); Wt = rng.normal(size=(din, 64)) / 4; ytr = np.tanh(Xtr @ Wt) @ rng.normal(size=64) / 8
def train(width, lr, mup, steps=200, B=128):
    r = np.random.default_rng(1)
    W1 = r.normal(size=(din, width)) / np.sqrt(din)
    W2 = r.normal(size=(width, width)) / np.sqrt(width)
    W3 = r.normal(size=(width, 1)) / (width if mup else np.sqrt(width))
    lrs = [lr, lr / width * 64 if mup else lr, lr / width * 64 if mup else lr]   # muP for Adam: hidden and output lr ~ 1/width
    params = [W1, W2, W3]; M = [np.zeros_like(p) for p in params]; V = [np.zeros_like(p) for p in params]
    for t in range(1, steps + 1):
        i = r.integers(n_train, size=B); x, y = Xtr[i], ytr[i]
        h1 = np.tanh(x @ W1); h2 = np.tanh(h1 @ W2); out = (h2 @ W3)[:, 0]
        e = (out - y)[:, None] / B
        g3 = h2.T @ e; d2 = (e @ W3.T) * (1 - h2 ** 2); g2 = h1.T @ d2; d1 = (d2 @ W2.T) * (1 - h1 ** 2); g1 = x.T @ d1
        for j, g in enumerate((g1, g2, g3)):
            M[j] = 0.9 * M[j] + 0.1 * g; V[j] = 0.999 * V[j] + 0.001 * g * g
            params[j] -= lrs[j] * (M[j] / (1 - 0.9 ** t)) / (np.sqrt(V[j] / (1 - 0.999 ** t)) + 1e-8)
        if not np.isfinite(params[2]).all(): return np.inf
    out = np.tanh(np.tanh(Xtr @ W1) @ W2) @ W3
    return float(np.mean((out[:, 0] - ytr) ** 2))
lrgrid = 2.0 ** np.arange(-14, -3)
for mup in (False, True):
    line = []
    for width in (64, 256, 1024):
        losses = [train(width, lr, mup) for lr in lrgrid]
        k = int(np.nanargmin(losses))
        line.append(f"width {width}: best lr 2^{int(np.log2(lrgrid[k]))} (loss {losses[k]:.4f})")
    print(f"  {'muP' if mup else 'standard'}: " + "; ".join(line))

print("6. bf16 spacing")
for x in (1, 30, 300, 3000):
    e = int(np.floor(np.log2(x)))
    print(f"  logits near {x:5d}: bf16 can only represent steps of {2.0 ** (e - 7):g}")

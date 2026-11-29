"""Infinite width with NumPy: lazy versus rich training, mean-field limits, and muP hyperparameter transfer.

1. Two-layer network f(x) = n^(-a) sum_i c_i tanh(w_i . x), trained by gradient descent with step eta * n^(2a - 1).
   NTK scaling (a = 1/2): the loss curve is width-independent but each neuron moves less and less (lazy).
   Mean-field scaling (a = 1): the loss curve is width-independent and neurons move O(1) (rich, feature learning).
2. A three-layer tanh network trained with SGD at widths 64, 256 and 1024, sweeping the learning rate:
   in the standard parameterisation the best learning rate shrinks with width; in muP it stays put.
Run: python3 infinite-width-and-mup.py   (about a minute)
"""
import numpy as np

rng0 = np.random.default_rng(0)
d, n_data = 16, 512
X = rng0.normal(size=(n_data, d)); y = np.tanh(X @ (rng0.normal(size=(d, 64)) / np.sqrt(d))) @ rng0.normal(size=64) / 8

# 1. Lazy versus rich in a two-layer network
def two_layer(width, a, steps=300, eta=0.5, seed=1):
    r = np.random.default_rng(seed)
    W = r.normal(size=(d, width)) / np.sqrt(d); c = r.normal(size=width); W0 = W.copy()
    lr = eta * width ** (2 * a - 1)                         # makes the function move by O(1) per step at any width
    f0 = None
    for t in range(steps):
        H = np.tanh(X @ W); f = width ** (-a) * H @ c
        if f0 is None: f0 = f.copy()
        e = (f - y) / n_data
        gc = width ** (-a) * H.T @ e; gW = width ** (-a) * X.T @ ((e[:, None] * c[None, :]) * (1 - H ** 2))
        c -= lr * gc; W -= lr * gW
    f = width ** (-a) * np.tanh(X @ W) @ c
    return 0.5 * np.mean((f - y) ** 2), np.linalg.norm(W - W0) / np.linalg.norm(W0), np.std(f0)

print("1. two-layer network, 300 steps; relative movement of the first-layer weights ||W - W0|| / ||W0||")
for a, name in [(0.5, "NTK scaling, a = 1/2"), (1.0, "mean-field scaling, a = 1")]:
    for width in [64, 256, 1024, 4096]:
        loss, move, s0 = two_layer(width, a)
        print(f"   {name}, width {width:5d}: final loss {loss:.5f}, weight movement {move:.4f}, std of f at init {s0:.3f}")

# 2. Hyperparameter transfer in a three-layer network
def three_layer(width, lr, mode, steps=200, seed=1):
    r = np.random.default_rng(seed); N = width
    W1 = r.normal(size=(d, N)) / np.sqrt(d); W2 = r.normal(size=(N, N)) / np.sqrt(N)
    if mode == "SP":                                         # standard: every layer N(0, 1/fan_in), one learning rate
        W3 = r.normal(size=(N, 1)) / np.sqrt(N); lrs = (lr, lr, lr)
    else:                                                    # muP for SGD, relative to base width 64
        W3 = r.normal(size=(N, 1)) / N; lrs = (lr * N / 64, lr, lr * 64 / N)
    for t in range(steps):
        a1 = np.tanh(X @ W1); a2 = np.tanh(a1 @ W2); f = (a2 @ W3)[:, 0]
        if not np.isfinite(f).all() or np.abs(f).max() > 1e6: return np.inf
        e = (f - y) / n_data
        g3 = a2.T @ e[:, None]; d2 = (e[:, None] @ W3.T) * (1 - a2 ** 2); g2 = a1.T @ d2; g1 = X.T @ ((d2 @ W2.T) * (1 - a1 ** 2))
        W1 -= lrs[0] * g1; W2 -= lrs[1] * g2; W3 -= lrs[2] * g3
    f = (np.tanh(np.tanh(X @ W1) @ W2) @ W3)[:, 0]
    return 0.5 * np.mean((f - y) ** 2)

lrs = [2.0 ** k for k in range(-4, 4)]
print("\n2. three-layer tanh network, 200 SGD steps; final training loss for learning rates 2^-4 ... 2^3 (inf = diverged)")
for mode in ["SP", "muP"]:
    for width in [64, 256, 1024]:
        losses = [three_layer(width, lr, mode) for lr in lrs]
        best = lrs[int(np.argmin(losses))]
        print(f"   {mode:3s} width {width:4d}: best learning rate {best:g}, best loss {min(losses):.5f} | " + " ".join("inf" if not np.isfinite(l) else f"{l:.4f}" for l in losses))

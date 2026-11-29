"""Weight quantisation: every number in the chapter, recomputed.

A synthetic linear layer y = W x with LLM-like inputs: correlated features and a few outlier
channels. We compare, on the layer-output error ||W X - Q(W) X||^2 / ||W X||^2:
1. round-to-nearest (RTN) against the layerwise objective, and the OBS update for one weight;
2. GPTQ (quantise columns in order, push each column's error onto the rest with H^-1);
3. AWQ (scale salient input channels up before quantising, down in the activations);
4. incoherence: a random Hadamard rotation spreads outliers, after which RTN works far better.
Run: python code/weight-quantisation.py
"""
import numpy as np
rng = np.random.default_rng(0)
d_in, d_out, n = 512, 256, 4096

# inputs: correlated (random low-rank mixing plus noise), 1% of channels 20x larger in scale
A = rng.normal(0, 1, (d_in, 32)) / np.sqrt(32)
X = A @ rng.normal(0, 1, (32, n)) + 0.5 * rng.normal(0, 1, (d_in, n))
out_ch = rng.choice(d_in, 5, replace=False); X[out_ch] *= 20
W = rng.normal(0, 1 / np.sqrt(d_in), (d_out, d_in))
H = X @ X.T / n                                   # the layer's Hessian (up to a factor 2)
Y = W @ X
rel = lambda Wq: float(np.sum(((W - Wq) @ X) ** 2) / np.sum(Y ** 2))

def rtn(W, bits, g=128):
    qm = 2 ** (bits - 1) - 1; Wg = W.reshape(W.shape[0], -1, g)
    s = np.abs(Wg).max(2, keepdims=True) / qm
    return (np.clip(np.round(Wg / s), -qm, qm) * s).reshape(W.shape)
def scales(W, bits, g=128):
    qm = 2 ** (bits - 1) - 1
    return np.repeat(np.abs(W.reshape(W.shape[0], -1, g)).max(2) / qm, g, axis=1)

print("1. round to nearest, groups of 128")
for b in (4, 3):
    Wq = rtn(W, b)
    print(f"  {b}-bit RTN: relative weight error {np.sum((W-Wq)**2)/np.sum(W**2):.4f}, relative output error {rel(Wq):.4f}")
err = (W - rtn(W, 4)) ** 2
print(f"  share of the output error from the 5 outlier input channels ({5/d_in:.1%} of the weights): "
      f"{np.sum(err[:, out_ch] * np.diag(H)[out_ch]) / np.sum(err * np.diag(H)):.1%} (diagonal approximation)")

# OBS: quantise one weight w_q of one row, update the rest to compensate.
Hinv = np.linalg.inv(H)
w = W[0].copy(); q = int(np.argmax(np.diag(H)))       # the weight on the loudest input
s0 = scales(W, 4)[0, q]; target = np.round(w[q] / s0) * s0
e_plain = (w[q] - target) ** 2 * H[q, q]
delta = -(w[q] - target) / Hinv[q, q] * Hinv[:, q]
w2 = w + delta
e_obs = (w2 - w) @ H @ (w2 - w)
print(f"  OBS on one weight: error {e_plain:.3e} if only that weight moves, {e_obs:.3e} after updating the other weights"
      f" (formula (w_q - Q)^2 / [H^-1]_qq = {(w[q]-target)**2/Hinv[q,q]:.3e})")

print("2. GPTQ")
def gptq(W, bits, g=128, damp=0.01, order=None):
    W = W.copy(); d = W.shape[1]
    Hd = H + damp * np.mean(np.diag(H)) * np.eye(d)
    perm = np.arange(d) if order is None else order
    W, Hd = W[:, perm], Hd[np.ix_(perm, perm)]
    U = np.linalg.cholesky(np.linalg.inv(Hd)).T       # upper Cholesky factor of H^-1
    Q = np.zeros_like(W); qm = 2 ** (bits - 1) - 1
    for j in range(d):
        if j % g == 0:                                # fix the group's scale from the current (updated) weights
            s = np.abs(W[:, j:j + g]).max(1) / qm
        q = np.clip(np.round(W[:, j] / s), -qm, qm) * s
        Q[:, j] = q
        e = (W[:, j] - q) / U[j, j]
        W[:, j + 1:] -= np.outer(e, U[j, j + 1:])     # spread the error over the columns not yet quantised
    inv = np.argsort(perm)
    return Q[:, inv]
for b in (4, 3):
    print(f"  {b}-bit: RTN {rel(rtn(W, b)):.4f}, GPTQ {rel(gptq(W, b)):.4f}, "
          f"GPTQ with act-order {rel(gptq(W, b, order=np.argsort(-np.diag(H)))):.4f}")

print("3. AWQ: per-input-channel scales s_j = mean|x_j|^alpha")
mag = np.mean(np.abs(X), 1)
for b in (4, 3):
    best = None
    for a in np.linspace(0, 1, 21):
        s = mag ** a; s /= np.sqrt(s.max() * s.min())
        Wq = rtn(W * s, b) / s                        # quantise W diag(s), then divide back (folded into the previous layer)
        r = rel(Wq)
        if best is None or r < best[1]: best = (a, r)
    print(f"  {b}-bit: RTN {rel(rtn(W, b)):.4f}, AWQ best alpha {best[0]:.2f}: {best[1]:.4f}")

print("4. incoherence: a random Hadamard rotation")
def hadamard(k):
    Hm = np.array([[1.0]])
    while Hm.shape[0] < k: Hm = np.block([[Hm, Hm], [Hm, -Hm]])
    return Hm / np.sqrt(k)
R = hadamard(d_in) * rng.choice([-1, 1], d_in)       # orthogonal: R R^T = I
Xr = R.T @ X; Wr = W @ R                              # W X = (W R)(R^T X)
print(f"  max/rms of activations: {np.abs(X).max()/np.sqrt(np.mean(X**2)):.1f} before, {np.abs(Xr).max()/np.sqrt(np.mean(Xr**2)):.1f} after")
print(f"  largest/median per-channel rms of activations: {np.sqrt(np.mean(X**2,1)).max()/np.median(np.sqrt(np.mean(X**2,1))):.1f} before, "
      f"{np.sqrt(np.mean(Xr**2,1)).max()/np.median(np.sqrt(np.mean(Xr**2,1))):.1f} after")
# weights with outliers too: 1% of input columns 10x larger (different channels from the activation outliers)
Wo = W.copy(); w_out = rng.choice(np.setdiff1d(np.arange(d_in), out_ch), 5, replace=False); Wo[:, w_out] *= 10
Yo = Wo @ X; relo = lambda Wq: float(np.sum(((Wo - Wq) @ X) ** 2) / np.sum(Yo ** 2))
Wor = Wo @ R
print(f"  weights with outlier columns: max/rms {np.abs(Wo).max()/np.sqrt(np.mean(Wo**2)):.1f} before, {np.abs(Wor).max()/np.sqrt(np.mean(Wor**2)):.1f} after rotation")
for b in (4, 3):
    print(f"  {b}-bit, output error: RTN {relo(rtn(Wo, b)):.4f}, rotate then RTN {relo(rtn(Wor, b) @ R.T):.4f}")
print("  (with Gaussian weights and no weight outliers, rotation changes RTN little: "
      f"4-bit {rel(rtn(W, 4)):.4f} -> {rel(rtn(Wr, 4) @ R.T):.4f})")

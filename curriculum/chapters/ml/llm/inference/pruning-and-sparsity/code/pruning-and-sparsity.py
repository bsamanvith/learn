"""Pruning and sparsity: every number in the chapter, recomputed.

1. One linear layer with LLM-like inputs (correlated, a few loud channels), pruned to 50%:
   magnitude, Wanda (|w_ij| * ||x_j||), and SparseGPT (OBS-style updates of the surviving weights),
   unstructured and 2:4. Error = ||W X - W' X||^2 / ||W X||^2.
2. The OBS saliency of single weights against their magnitude.
3. Storage of 2:4 sparse matrices.
4. Lottery tickets in a small teacher-student MLP: prune 80% by magnitude, retrain from the
   original initialisation (rewinding) or from a fresh random one.
5. Contextual activation sparsity: a ReLU MLP whose neurons are mostly off, and a low-rank
   predictor that guesses which ones to compute.
Run: python code/pruning-and-sparsity.py
"""
import numpy as np
rng = np.random.default_rng(0)
d_in, d_out, n = 512, 256, 4096
A = rng.normal(0, 1, (d_in, 32)) / np.sqrt(32)
X = A @ rng.normal(0, 1, (32, n)) + 0.5 * rng.normal(0, 1, (d_in, n))
loud = rng.choice(d_in, 5, replace=False); X[loud] *= 20
W = rng.normal(0, 1 / np.sqrt(d_in), (d_out, d_in))
H = X @ X.T / n
Y = W @ X
rel = lambda Wp: float(np.sum(((W - Wp) @ X) ** 2) / np.sum(Y ** 2))
xnorm = np.sqrt(np.diag(H))

def mask_from_score(S, p=0.5, nm=None, per_row=True):
    """Keep the highest scores: a fraction 1-p per row, or the top n of every m consecutive (n:m)."""
    M = np.zeros_like(S, dtype=bool)
    if nm:
        nk, m = nm; G = S.reshape(S.shape[0], -1, m)
        idx = np.argsort(-G, axis=2)[:, :, :nk]
        Mg = np.zeros_like(G, dtype=bool); np.put_along_axis(Mg, idx, True, axis=2)
        return Mg.reshape(S.shape)
    k = int(round(S.shape[1] * (1 - p)))
    idx = np.argsort(-S, axis=1)[:, :k]; np.put_along_axis(M, idx, True, axis=1)
    return M

def sparsegpt(W, p=0.5, nm=None, block=128, damp=0.01):
    """Prune columns left to right; within each block choose the mask by the OBS saliency
    w^2 / [H^-1]_jj^2 (the Cholesky diagonal), then push each pruned weight's error onto later columns."""
    W = W.copy(); d = W.shape[1]
    Hd = H + damp * np.mean(np.diag(H)) * np.eye(d)
    U = np.linalg.cholesky(np.linalg.inv(Hd)).T
    for b0 in range(0, d, block):
        b1 = b0 + block
        S = W[:, b0:b1] ** 2 / np.diag(U)[b0:b1] ** 2
        M = mask_from_score(S, p, nm)
        for j in range(b0, b1):
            q = np.where(M[:, j - b0], W[:, j], 0.0)
            e = (W[:, j] - q) / U[j, j]
            W[:, j] = q
            W[:, j + 1:] -= np.outer(e, U[j, j + 1:])
    return W

print("1. prune one layer (512 inputs, 5 loud channels) to 50%")
res = {}
for name, nm in (("unstructured 50%", None), ("2:4", (2, 4))):
    mag = W * mask_from_score(np.abs(W), 0.5, nm)
    wan = W * mask_from_score(np.abs(W) * xnorm, 0.5, nm)
    sg = sparsegpt(W, 0.5, nm)
    res[name] = (rel(mag), rel(wan), rel(sg))
    print(f"  {name}: magnitude {rel(mag):.4f}, Wanda {rel(wan):.4f}, SparseGPT {rel(sg):.4f}"
          f"  (zeros: {np.mean(sg == 0):.3f})")
mag = W * mask_from_score(np.abs(W), 0.5)
print(f"  magnitude pruning removes {np.mean(mag[:, loud] == 0):.1%} of the weights on the loud channels;"
      f" Wanda removes {np.mean((W * mask_from_score(np.abs(W) * xnorm, 0.5))[:, loud] == 0):.1%}")
for p in (0.6, 0.7, 0.8):
    print(f"  {p:.0%} unstructured: magnitude {rel(W * mask_from_score(np.abs(W), p)):.3f},"
          f" Wanda {rel(W * mask_from_score(np.abs(W) * xnorm, p)):.3f}, SparseGPT {rel(sparsegpt(W, p)):.3f}")

print("2. OBS saliency for single weights of row 0")
Hinv = np.linalg.inv(H + 0.01 * np.mean(np.diag(H)) * np.eye(d_in))
w = W[0]
sal_obs = w ** 2 / np.diag(Hinv)            # error if w_q is removed and the rest compensate
sal_diag = w ** 2 * np.diag(H)              # error if only w_q is removed (= Wanda's score squared)
q = int(np.argmin(sal_obs))
print(f"  mean ratio of the error with compensation to without: {np.mean(sal_obs / sal_diag):.3f}")
lo = np.argsort(np.abs(w))[: d_in // 2]; ob = np.argsort(sal_obs)[: d_in // 2]
print(f"  of the 256 smallest-magnitude weights, {len(set(lo) & set(ob))} are also among the 256 lowest OBS saliencies")

print("3. 2:4 storage")
for bits in (16, 8):
    per = (bits * 2 + 2 * 2) / 4          # two values plus a 2-bit index for each, per 4 weights
    print(f"  {bits}-bit values: {per:.1f} bits per weight, {bits / per:.2f}x smaller than dense")

print("4. lottery tickets: 20-200-1 student imitates a 20-30-1 teacher")
def mlp_train(W1, b1, W2, M1, M2, steps, Xtr, ytr, lr=0.02, seed=1):
    r = np.random.default_rng(seed); W1, W2, b1 = W1 * M1, W2 * M2, b1.copy()
    for t in range(steps):
        i = r.integers(0, len(Xtr), 64); x, y = Xtr[i], ytr[i]
        h = np.maximum(x @ W1 + b1, 0); out = h @ W2
        g = 2 * (out - y) / len(i)
        gW2 = h.T @ g; gh = g @ W2.T * (h > 0)
        W2 -= lr * gW2 * M2; W1 -= lr * (x.T @ gh) * M1; b1 -= lr * gh.sum(0)
    return W1, b1, W2
T1 = rng.normal(0, 1, (20, 30)) / np.sqrt(20); T2 = rng.normal(0, 1, (30, 1)) / np.sqrt(30)
teach = lambda x: np.maximum(x @ T1, 0) @ T2
Xtr = rng.normal(0, 1, (4000, 20)); ytr = teach(Xtr); Xte = rng.normal(0, 1, (4000, 20)); yte = teach(Xte)
def err(W1, b1, W2): return float(np.mean((np.maximum(Xte @ W1 + b1, 0) @ W2 - yte) ** 2) / np.var(yte))
init = (rng.normal(0, 1, (20, 200)) * np.sqrt(2 / 20), np.zeros(200), rng.normal(0, 1, (200, 1)) * np.sqrt(1 / 200))
ones = (np.ones((20, 200)), np.ones((200, 1)))
dense = mlp_train(*init, *ones, 12000, Xtr, ytr)
print(f"  dense: test error {err(*dense):.4f}")
M1, M2 = ones
for rnd in range(4):                                   # iterative magnitude pruning: keep 60% each round
    W1t, _, W2t = mlp_train(*init, M1, M2, 12000, Xtr, ytr)
    keep = 0.6
    th1 = np.quantile(np.abs(W1t[M1 > 0]), 1 - keep); th2 = np.quantile(np.abs(W2t[M2 > 0]), 1 - keep)
    M1 = M1 * (np.abs(W1t) >= th1); M2 = M2 * (np.abs(W2t) >= th2)
frac = (M1.sum() + M2.sum()) / (M1.size + M2.size)
wins = mlp_train(*init, M1, M2, 12000, Xtr, ytr)
re_e, rm_e = [], []
for sd in (5, 6, 7):
    r2 = np.random.default_rng(sd)
    rand_init = (r2.normal(0, 1, (20, 200)) * np.sqrt(2 / 20), np.zeros(200), r2.normal(0, 1, (200, 1)) * np.sqrt(1 / 200))
    re_e.append(err(*mlp_train(*rand_init, M1, M2, 12000, Xtr, ytr)))
    Mr1 = (r2.random((20, 200)) < frac).astype(float); Mr2 = (r2.random((200, 1)) < frac).astype(float)
    rm_e.append(err(*mlp_train(*init, Mr1, Mr2, 12000, Xtr, ytr)))
print(f"  after 4 rounds keeping 60% each, {frac:.1%} of weights remain: ticket (original init) {err(*wins):.3f};"
      f" same mask, fresh inits {np.mean(re_e):.3f} (range {min(re_e):.3f}-{max(re_e):.3f});"
      f" random masks of the same size {np.mean(rm_e):.3f} (range {min(rm_e):.3f}-{max(rm_e):.3f})")

print("5. contextual activation sparsity in a ReLU MLP (d = 512, 2048 neurons)")
d, m = 512, 2048
U1 = rng.normal(0, 1, (d, 64)) @ rng.normal(0, 1, (64, m)) / np.sqrt(64 * d) + 0.3 * rng.normal(0, 1, (d, m)) / np.sqrt(d)
bias = -1.0 * np.sqrt(np.sum(U1 ** 2, 0))     # fires on about 16% of inputs
W_out = rng.normal(0, 1, (m, d)) / np.sqrt(m)
Z = rng.normal(0, 1, (2000, d))
Hh = np.maximum(Z @ U1 + bias, 0); Yo = Hh @ W_out
print(f"  neurons active per token: {np.mean(Hh > 0):.1%}")
for r_ in (32, 64, 128):
    Uu, s_, Vt = np.linalg.svd(U1, full_matrices=False)
    P = (Z @ Uu[:, :r_] * s_[:r_]) @ Vt[:r_] + bias      # cheap low-rank guess at the pre-activations
    for frac_c in (0.25,):
        k = int(frac_c * m); top = np.argsort(-P, axis=1)[:, :k]
        Mk = np.zeros_like(Hh, dtype=bool); np.put_along_axis(Mk, top, True, axis=1)
        recall = np.sum((Hh > 0) & Mk) / np.sum(Hh > 0)
        e = np.sum(((Hh * Mk) @ W_out - Yo) ** 2) / np.sum(Yo ** 2)
        cost = r_ * (d + m) / (d * m) + frac_c * 2       # predictor + computed neurons, vs the two dense matrices (2 d m)
        print(f"  rank-{r_} predictor, compute the top {frac_c:.0%} of neurons: recall of active neurons {recall:.1%},"
              f" output error {e:.4f}, cost {cost / 2:.0%} of the dense MLP")

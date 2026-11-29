"""Mixture-of-experts layers: every number in the chapter, recomputed.

1. parameter and FLOP accounting for Mixtral 8x7B and DeepSeek-V3;
2. a 1-D toy: a mixture of linear experts with a softmax router, trained by gradient descent,
   against a single linear model and against a dense model with the same total parameters;
3. load balance: top-2 routing of random tokens with skewed experts, token dropping at a
   capacity factor, the Switch auxiliary loss, and DeepSeek-V3's bias-based balancing;
4. fine-grained experts: how many expert combinations a token can choose from.
Run: python code/mixture-of-experts.py
"""
import numpy as np
from math import comb
rng = np.random.default_rng(0)

print("1. parameters")
d, ff, L, E, k = 4096, 14336, 32, 8, 2
expert = 3 * d * ff                                  # SwiGLU: gate, up and down projections
attn = d * (d + 2 * 1024 + d)                        # Q, K, V (8 KV heads of 128) and O
other = 2 * 32000 * d                                # embeddings and output head
tot = L * (E * expert + attn + E * d) + other
act = L * (k * expert + attn + E * d) + other
print(f"  Mixtral 8x7B: one expert {expert/1e6:.0f}M per layer; total {tot/1e9:.1f}B, active per token {act/1e9:.1f}B")
print(f"  'Eight 7B models' would be {8*7.2:.0f}B: the experts share attention and embeddings")
print(f"  DeepSeek-V3: 671B total, 37B active: {37/671:.1%} of the weights per token; 256 routed experts, top 8, plus 1 shared")

print("2. a mixture of linear experts on a 1-D regression")
f = lambda x: np.where(x < -0.5, -2 * x - 1.5, np.where(x < 0.3, np.sin(4 * x) * 0.3, 1.2 * x - 0.2))
X = rng.uniform(-1, 1, 2000); Y = f(X) + 0.02 * rng.normal(size=X.size)
Xt = np.linspace(-1, 1, 1000); Yt = f(Xt)
feat = lambda x: np.stack([x, np.ones_like(x)], 1)   # each expert and the router see (x, 1)

def train_moe(E, k=1, steps=6000, lr=0.05, aux=0.01, seed=0):
    r = np.random.default_rng(seed)
    We = r.normal(0, 0.5, (E, 2)); Wr = r.normal(0, 1.0, (2, E))
    for t in range(steps):
        i = r.integers(0, X.size, 128); x, y = X[i], Y[i]; F = feat(x)
        logits = F @ Wr * 4; p = np.exp(logits - logits.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
        top = np.argsort(-p, 1)[:, :k]
        mask = np.zeros_like(p); np.put_along_axis(mask, top, 1, 1)
        g = p * mask / (p * mask).sum(1, keepdims=True) if k > 1 else p * mask      # Switch: top-1 keeps its probability
        ex = F @ We.T                                                        # every expert's output (B x E)
        out = (g * ex).sum(1); err = out - y
        dg = err[:, None] * ex                                               # d loss / d g
        if k > 1:  # renormalised top-k: g_i = p_i / s, s = sum of selected p
            s = (p * mask).sum(1, keepdims=True); dp = mask * (dg - (dg * g).sum(1, keepdims=True)) / s
        else: dp = mask * dg
        # Switch auxiliary loss: E * sum_i f_i P_i, gradient through P_i only
        fr = mask.mean(0); dp += aux * E * fr[None, :]
        dl = p * (dp - (dp * p).sum(1, keepdims=True)) * 4                  # through the softmax
        We -= lr * (g * err[:, None]).T @ F / len(x)
        Wr -= lr * F.T @ dl / len(x)
    Ft = feat(Xt); lg = Ft @ Wr * 4; pt = np.exp(lg - lg.max(1, keepdims=True)); pt /= pt.sum(1, keepdims=True)
    top = np.argsort(-pt, 1)[:, :k]; m = np.zeros_like(pt); np.put_along_axis(m, top, 1, 1)
    gt = pt * m / (pt * m).sum(1, keepdims=True) if k > 1 else pt * m
    pred = (gt * (Ft @ We.T)).sum(1)
    return np.mean((pred - Yt) ** 2) / np.var(Yt), np.bincount(top[:, 0], minlength=E) / len(Xt)
lin = np.linalg.lstsq(feat(X), Y, rcond=None)[0]
print(f"  one linear model (2 parameters active): relative error {np.mean((feat(Xt) @ lin - Yt) ** 2) / np.var(Yt):.3f}")
for aux in (0.0, 0.01):
    for E_ in (4, 8):
        res = [train_moe(E_, aux=aux, seed=s) for s in range(5)]
        e = np.array([r[0] for r in res]); used = [int((r[1] > 0.02).sum()) for r in res]
        print(f"  {E_} linear experts, top-1, auxiliary loss weight {aux}: median relative error {np.median(e):.3f};"
              f" collapsed to one expert in {sum(u == 1 for u in used)} of 5 runs; experts in use {used}")
# a dense model with as many parameters as 4 experts plus router: a 1-hidden-layer ReLU net with 4 units (13 params)
def train_dense(h, steps=20000, lr=0.05, seed=0):
    r = np.random.default_rng(seed); W1 = r.normal(0, 1, (2, h)); W2 = r.normal(0, 0.5, h); b2 = 0.0
    for t in range(steps):
        i = r.integers(0, X.size, 128); F = feat(X[i]); z = F @ W1; a = np.maximum(z, 0); out = a @ W2 + b2; err = out - Y[i]
        W2 -= lr * a.T @ err / 128; b2 -= lr * err.mean(); W1 -= lr * F.T @ ((err[:, None] * W2) * (z > 0)) / 128
    return np.mean((np.maximum(feat(Xt) @ W1, 0) @ W2 + b2 - Yt) ** 2) / np.var(Yt)
print(f"  dense ReLU net with 4 hidden units (13 parameters, all active): relative error {np.median([train_dense(4, seed=s) for s in range(3)]):.4f}")

print("3. load balance with top-2 of 8 experts, tokens in batches of 4096")
E, k, T = 8, 2, 4096
skew = np.array([1.0, 0.6, 0.3, 0.0, 0.0, -0.2, -0.4, -0.6])
def route(bias):
    lg = rng.normal(0, 1, (T, E)) + skew + bias
    top = np.argsort(-lg, 1)[:, :k]
    return np.bincount(top.ravel(), minlength=E) / (T * k), lg
load, _ = route(np.zeros(E))
print(f"  skewed router, no balancing: share of assignments per expert {np.round(load, 3)}; max/mean {load.max() * E:.2f}")
for C in (1.0, 1.25, 1.5, 2.0):
    cap = C * T * k / E
    over = np.maximum(load * T * k - cap, 0).sum() / (T * k)
    print(f"  capacity factor {C}: {over:.1%} of assignments dropped")
# DeepSeek-V3: bias b_i added to scores for selection only; b_i -= gamma * sign(load_i - mean)
b = np.zeros(E); hist = []
for step in range(300):
    load, _ = route(b); b -= 0.01 * np.sign(load - 1 / E); hist.append(load.max() * E)
print(f"  bias balancing (gamma 0.01): max/mean load after 50 steps {np.mean(hist[45:55]):.3f}, after 300 {np.mean(hist[-10:]):.3f};"
      f" learned bias {np.round(b, 2)} vs -skew {np.round(-(skew - skew.mean()), 2)}")
# Switch auxiliary loss value E * sum f_i P_i at the skewed start and when balanced
def aux_value(bias):
    lg = rng.normal(0, 1, (T, E)) + skew + bias; p = np.exp(lg); p /= p.sum(1, keepdims=True)
    top = np.argmax(lg, 1); fr = np.bincount(top, minlength=E) / T
    return E * np.sum(fr * p.mean(0))
print(f"  Switch auxiliary loss E*sum(f_i P_i): skewed {aux_value(np.zeros(E)):.3f}, after bias balancing {aux_value(b):.3f} (minimum 1 when uniform)")

print("4. fine-grained experts")
for E_, k_ in ((8, 2), (16, 2), (64, 8), (256, 8)):
    print(f"  {E_} experts, top {k_}: {comb(E_, k_):,} combinations")

import numpy as np
from collections import Counter
import math

rng = np.random.default_rng(0)

# 1. IBM Model 1, trained by EM on a tiny German-English corpus. t[f][e] = P(foreign word f | English word e).
corpus = [("das haus", "the house"), ("das buch", "the book"), ("ein buch", "a book"), ("ein haus", "a house"),
          ("das kleine haus", "the small house"), ("ein kleines buch", "a small book")]
pairs = [(f.split(), ["NULL"] + e.split()) for f, e in corpus]
F = sorted({w for f, _ in pairs for w in f}); E = sorted({w for _, e in pairs for w in e})
t = {f: {e: 1 / len(F) for e in E} for f in F}                       # uniform start
for it in range(1, 31):
    count = {f: Counter() for f in F}; total = Counter(); ll = 0.0
    for f, e in pairs:
        for fw in f:
            z = sum(t[fw][ew] for ew in e); ll += math.log(z / len(e))
            for ew in e:                                              # posterior P(f_j aligned to e_i)
                count[fw][ew] += t[fw][ew] / z; total[ew] += t[fw][ew] / z
    t = {f: {e: count[f][e] / total[e] if total[e] else 0 for e in E} for f in F}
    if it in (1, 2, 5, 30):
        print(f"EM iteration {it:2d}: pre-update log-likelihood {ll:8.3f}   t(haus|house) {t['haus']['house']:.3f}   t(das|the) {t['das']['the']:.3f}")
f, e = pairs[4]
print("best alignment of 'das kleine haus':", ", ".join(f"{fw}->{max(e, key=lambda ew: t[fw][ew])}" for fw in f))

# 2. BLEU from scratch: geometric mean of clipped n-gram precisions (n = 1..4) times a brevity penalty.
def bleu(hyp, ref, N=4):
    hyp, ref = hyp.split(), ref.split(); logp = 0
    for n in range(1, N + 1):
        h = Counter(tuple(hyp[i:i + n]) for i in range(len(hyp) - n + 1)); r = Counter(tuple(ref[i:i + n]) for i in range(len(ref) - n + 1))
        match = sum(min(c, r[g]) for g, c in h.items())
        if not match:
            return 0.0
        logp += math.log(match / sum(h.values())) / N
    bp = min(1.0, math.exp(1 - len(ref) / len(hyp)))
    return bp * math.exp(logp)
ref = "the cat is sitting on the mat in the sun"
for hyp in ["the cat is sitting on the mat in the sun", "the cat sits on the mat in the sun", "in the sun the cat is sitting on the mat",
            "the the the the the the the the the", "the cat is sitting"]:
    print(f"BLEU {bleu(hyp, ref):.3f}   {hyp}")

# 3. The bottleneck. Toy translation: every source word maps to a target word, and each adjacent (adjective, noun)
#    pair is swapped, as English -> French. Model A squeezes the sentence into one d-dimensional vector; model B
#    lets each output position attend over the encoder states. Same d, trained the same way.
V, d = 24, 16
perm = rng.permutation(V)
def batch(n, L):
    X = rng.integers(0, V, (n, L)); Y = perm[X]
    Y = Y.reshape(n, L // 2, 2)[:, :, ::-1].reshape(n, L)            # swap each adjacent pair
    return X, Y
def softmax(Z):
    Z = Z - Z.max(-1, keepdims=True); P = np.exp(Z); return P / P.sum(-1, keepdims=True)
def adam_step(ps, gs, st, t, lr=0.01):
    for i, (p, g) in enumerate(zip(ps, gs)):
        m, v = st.get(i, (0, 0)); m = 0.9 * m + 0.1 * g; v = 0.999 * v + 0.001 * g * g; st[i] = (m, v)
        p -= lr * m / (1 - 0.9 ** t) / (np.sqrt(v / (1 - 0.999 ** t)) + 1e-8)
def train(L, attention, steps=1500, n=64):
    r = np.random.default_rng(1)
    Emb = r.standard_normal((V, d)) * 0.3; P = r.standard_normal((L, d)) * 0.3; Q = r.standard_normal((L, d)) * 0.3
    M = r.standard_normal((L, d, d)) / np.sqrt(d * L); Wo = r.standard_normal((L, d, V)) * 0.3; W = r.standard_normal((d, V)) * 0.3
    params = [Emb, P, Q, W] if attention else [Emb, M, Wo]; st = {}
    def forward(X):
        H = Emb[X] + P[None]                                          # (n, L, d) encoder states
        if attention:
            A = softmax(np.einsum("nid,kd->nki", H, Q))               # (n, L_out, L_in) attention weights
            Cx = np.einsum("nki,nid->nkd", A, H); return H, A, Cx, Cx @ W
        z = np.einsum("nid,ide->ne", Emb[X], M)                       # one vector for the whole sentence
        return None, None, z, np.einsum("nd,kdv->nkv", z, Wo)
    for t in range(1, steps + 1):
        X, Y = batch(n, L); H, A, Cx, logits = forward(X)
        G = softmax(logits); G[np.arange(n)[:, None], np.arange(L)[None], Y] -= 1; G /= n * L
        if attention:
            gW = np.einsum("nkd,nkv->dv", Cx, G); gC = G @ W.T
            gA = np.einsum("nkd,nid->nki", gC, H); gH = np.einsum("nki,nkd->nid", A, gC)
            gS = A * (gA - (gA * A).sum(-1, keepdims=True))           # softmax backward
            gQ = np.einsum("nki,nid->kd", gS, H); gH += np.einsum("nki,kd->nid", gS, Q)
            gE = np.zeros_like(Emb); np.add.at(gE, X, gH)
            adam_step(params, [gE, gH.sum(0), gQ, gW], st, t)
        else:
            gWo = np.einsum("nd,nkv->kdv", Cx, G); gz = np.einsum("nkv,kdv->nd", G, Wo)
            gM = np.einsum("nid,ne->ide", Emb[X], gz); gEx = np.einsum("ne,ide->nid", gz, M)
            gE = np.zeros_like(Emb); np.add.at(gE, X, gEx)
            adam_step(params, [gE, gM, gWo], st, t)
    X, Y = batch(2000, L); _, A, _, logits = forward(X)
    return np.mean(logits.argmax(-1) == Y), A
for L in (4, 8, 16):
    accA, _ = train(L, False); accB, A = train(L, True)
    print(f"length {L:2d}: word accuracy, one {d}-dim vector {accA:.3f}   with attention {accB:.3f}")
print("attention of output positions 0-3 (rows) over input positions 0-3, length 16:")
print(np.round(A[:, :4, :4].mean(0), 2))

# EM iteration  1: pre-update log-likelihood  -25.085   t(haus|house) 0.440   t(das|the) 0.440
# EM iteration  2: pre-update log-likelihood  -19.267   t(haus|house) 0.583   t(das|the) 0.583
# EM iteration  5: pre-update log-likelihood  -16.688   t(haus|house) 0.864   t(das|the) 0.864
# EM iteration 30: pre-update log-likelihood  -15.816   t(haus|house) 1.000   t(das|the) 1.000
# best alignment of 'das kleine haus': das->the, kleine->small, haus->house
# BLEU 1.000   the cat is sitting on the mat in the sun
# BLEU 0.591   the cat sits on the mat in the sun
# BLEU 0.786   in the sun the cat is sitting on the mat
# BLEU 0.000   the the the the the the the the the
# BLEU 0.223   the cat is sitting
# length  4: word accuracy, one 16-dim vector 1.000   with attention 1.000
# length  8: word accuracy, one 16-dim vector 0.958   with attention 1.000
# length 16: word accuracy, one 16-dim vector 0.205   with attention 1.000
# attention of output positions 0-3 (rows) over input positions 0-3, length 16:
# [[0.   0.98 0.   0.  ]
#  [0.98 0.   0.   0.  ]
#  [0.   0.   0.   0.98]
#  [0.   0.   0.98 0.  ]]

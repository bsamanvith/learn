import numpy as np

rng = np.random.default_rng(0)

# A two-layer, attention-only transformer whose weights are written by hand, so that we know
# the circuit and can check that the analysis tools find it. The residual stream has four
# subspaces of one-hot coordinates: the current token (V), the position (T), the previous
# token (V, written by head 1) and an output subspace read by the unembedding (V), plus one
# coordinate that is always 1. Every sequence starts with a beginning-of-sequence token BOS.
V, T, beta = 50, 64, 12.0
TOK, POS, PREV, OUT, ONE = 0, V, V + T, 2 * V + T, 3 * V + T
d = 3 * V + T + 1
BOS = V
E = np.zeros((V + 1, d)); E[:V, TOK:TOK + V] = np.eye(V)     # token embedding (rows); BOS has none
E[:, ONE] = 1
P = np.zeros((T, d)); P[:, POS:POS + T] = np.eye(T)          # positional embedding
U = np.zeros((d, V)); U[OUT:OUT + V] = np.eye(V) * beta      # unembedding

def block(rows, cols, M):
    W = np.zeros((d, d)); W[rows:rows + M.shape[0], cols:cols + M.shape[1]] = M; return W

# Head 1, a previous-token head. Query reads position i, key reads position j, and the bilinear
# form W_QK = W_Q^T W_K scores j = i - 1. W_OV copies the token at j into the PREV subspace.
shift = np.eye(T, k=1)                                       # shift[i, i + 1] = 1
WQK1 = block(POS, POS, beta * shift.T)                       # score(i, j) = beta [j = i - 1]
WOV1 = block(PREV, TOK, np.eye(V))                           # writes onehot(token_j) into PREV
# Head 2, an induction head. Query reads the current token, key reads the PREV subspace: it
# attends to positions whose previous token equals the current one. W_OV copies that position's
# token into OUT.
WQK2 = block(TOK, PREV, beta * np.eye(V))
WQK2[ONE, POS] = beta / 2      # every query also scores the BOS position at beta / 2: a default,
                               # an "attention sink" for when nothing matches (BOS writes nothing)
WOV2 = block(OUT, TOK, np.eye(V))

def attend(x, WQK, WOV):
    scores = x @ WQK @ x.T                                   # scores[i, j] = x_i^T W_QK x_j
    scores = np.where(np.tril(np.ones_like(scores)) > 0, scores, -np.inf)
    A = np.exp(scores - scores.max(1, keepdims=True)); A /= A.sum(1, keepdims=True)
    return A, A @ x @ WOV.T                                  # head output at each position

def run(seq, patch=None, ablate1=False):
    """Forward pass. patch = {(head, position): output vector} overwrites a head's output."""
    x0 = E[seq] + P[:len(seq)]
    A1, h1 = attend(x0, WQK1, WOV1)
    if ablate1: h1 = np.zeros_like(h1)
    if patch:
        for (hd, pos), vec in patch.items():
            if hd == 1: h1[pos] = vec
    x1 = x0 + h1
    A2, h2 = attend(x1, WQK2, WOV2)
    if patch:
        for (hd, pos), vec in patch.items():
            if hd == 2: h2[pos] = vec
    x2 = x1 + h2
    logits = x2 @ U
    return dict(A1=A1, A2=A2, h1=h1, h2=h2, logits=logits)

def loss_by_position(seq, **kw):
    lg = run(seq, **kw)["logits"][:-1]
    lg = lg - lg.max(1, keepdims=True)
    lp = lg - np.log(np.exp(lg).sum(1, keepdims=True))
    return -lp[np.arange(len(seq) - 1), seq[1:]]

# ---- 1. In-context copying on repeated random sequences ----
# 30 distinct random tokens, then the same 30 again: [BOS, s, s], positions 0..60.
L = 30
seqs = [np.concatenate([[BOS], s, s]) for s in (rng.choice(V, L, replace=False) for _ in range(200))]
losses = np.array([loss_by_position(s) for s in seqs])    # entry i: predicting the token at i + 1
abl = np.array([loss_by_position(s, ablate1=True) for s in seqs])
print(f"loss per token, first half (no repeat yet): {losses[:, 1:L].mean():.3f}   (ln V = {np.log(V):.3f})")
print(f"loss per token, second half (a repeat):     {losses[:, L + 1:].mean():.3f}")
print(f"second half with head 1 zero-ablated:       {abl[:, L + 1:].mean():.3f}")
s = seqs[0]; out = run(s)
ind = np.mean([out["A2"][t, t - L + 1] for t in range(L + 1, 2 * L)])
prv = np.mean([out["A1"][t, t - 1] for t in range(2, 2 * L + 1)])
print(f"head 1 attention to the previous position: {prv:.3f}")
print(f"head 2 attention to the token after the earlier copy (induction score): {ind:.3f}")

# ---- 2. Reading the circuits off the weights ----
# Expanded in token space: what query token attends to which key token (via head 1's output),
# and what a head writes to the logits when it attends to a token.
Et = E[:V]
QK_K = Et @ WQK2 @ (Et @ WOV1.T).T    # K-composition: query token -> previous token of the key
OV2 = Et @ WOV2.T @ U                 # token attended to -> logits
off = ~np.eye(V, dtype=bool)
print(f"\nK-composed QK circuit (V x V): diagonal {np.diag(QK_K).mean():.1f}, largest off-diagonal {QK_K[off].max():.1f}")
lam = np.linalg.eigvals(OV2)
print(f"OV circuit of head 2: copying score sum(eig) / sum|eig| = {lam.real.sum() / np.abs(lam).sum():.3f}")
QK_direct = Et @ WQK2 @ Et.T            # without composition, head 2 sees nothing to match
print(f"head 2's QK circuit on raw token embeddings: largest entry {np.abs(QK_direct - QK_direct.mean()).max():.1f} apart from a constant (no composition, no induction)")

# ---- 3. Activation patching localises the circuit ----
# Clean: a repeated sequence. Corrupted: the earlier copy of the token at target position t is
# changed, so nothing matches. Patch one head's output at one position from clean into corrupted,
# and measure how much of the clean logit for the right answer comes back.
s = seqs[1].copy(); t = 46; r = t - L                         # r: the earlier copy of token s[t]
answer = s[r + 1]
corrupt = s.copy(); corrupt[r] = (s[r] + 1) % V
clean = run(s); bad = run(corrupt)
def ld(o):  # logit of the right answer minus the mean logit, at position t
    return o["logits"][t, answer] - o["logits"][t].mean()
base_c, base_b = ld(clean), ld(bad)
print(f"\nlogit difference at position {t}: clean {base_c:.2f}, corrupted {base_b:.2f}")
effects = {}
for hd in (1, 2):
    for pos in range(2 * L + 1):
        o = run(corrupt, patch={(hd, pos): clean[f"h{hd}"][pos]})
        effects[hd, pos] = (ld(o) - base_b) / (base_c - base_b)
big = sorted(((v, k) for k, v in effects.items()), reverse=True)[:2]
print("largest restorations: " + ", ".join(f"head {k[0]} at position {k[1]}: {v:.2f}" for v, k in big))
rest = [abs(v) for k, v in effects.items() if k not in [b[1] for b in big]]
print(f"the other {len(rest)} (head, position) pairs: largest |effect| {max(rest):.3f}")
print(f"(head 1 at {r + 1} writes 'previous token = {s[r]}'; head 2 at {t} copies the answer {answer})")

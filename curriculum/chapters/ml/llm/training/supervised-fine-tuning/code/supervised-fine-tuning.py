"""Supervised fine-tuning: every number in the chapter, recomputed.

1. Loss masking: on a toy chat distribution, a model fitted with the loss on every token learns to
   imitate users; one fitted only on assistant tokens learns p(response | prompt) and nothing else.
2. Loss normalisation: how per-token, per-sequence and per-micro-batch averaging weight examples,
   including the gradient-accumulation pitfall.
3. Packing: padding waste against greedy packing for a realistic spread of example lengths.
Run: python code/supervised-fine-tuning.py
"""
import numpy as np

rng = np.random.default_rng(0)

print("1. loss masking on a toy chat distribution")
# A 'conversation' is (u, a): a user turn u from 4 kinds, then an assistant turn a.
# Pretraining taught the model a base distribution; SFT data pairs each u with a fixed good answer.
U, A = 4, 4
p_user_data = np.array([0.4, 0.3, 0.2, 0.1])            # how often each kind of user turn appears in the SFT data
good = np.array([2, 0, 3, 1])                           # the good answer to each user turn
base_user = np.full(U, 0.25)
# Maximum likelihood with a separate softmax for "next user turn" and "answer given user turn":
# masked: only answers are fitted, user-turn distribution stays at the base model's
# unmasked: both are fitted
masked_user, unmasked_user = base_user, p_user_data
answer = np.zeros((U, A)); answer[np.arange(U), good] = 1
print(f"  answer distribution learned by both: argmax per user turn {answer.argmax(1)} (the good answers)")
print(f"  user-turn distribution: base {base_user}, after masked SFT {masked_user}, after unmasked SFT {unmasked_user}")
print("  unmasked SFT also spends capacity and gradient on predicting what users say")

print("2. how averaging weights examples")
lengths = np.array([20, 50, 400, 30])     # assistant tokens per example, in a batch of 4 split into 2 micro-batches
w_token = lengths / lengths.sum()
w_seq = np.full(4, 0.25)
mb = [[0, 1], [2, 3]]
w_mb = np.zeros(4)
for idx in mb:
    tot = lengths[idx].sum()
    for i in idx: w_mb[i] = 0.5 * lengths[i] / tot
print(f"  lengths {lengths}")
print(f"  per-token mean over the whole batch: weights {np.round(w_token, 3)}")
print(f"  per-sequence mean:                   weights {np.round(w_seq, 3)}")
print(f"  per-token mean inside each micro-batch, then averaged (gradient-accumulation pitfall): {np.round(w_mb, 3)}")
print(f"  a 20-token example counts {w_mb[0] / w_token[0]:.1f}x what it should under per-token averaging")

print("3. padding against packing (context 4,096)")
n = 20000
L = np.clip(np.round(rng.lognormal(np.log(350), 0.9, n)), 8, 4096).astype(int)
print(f"  example lengths: median {int(np.median(L))}, mean {L.mean():.0f}, 99th percentile {int(np.percentile(L, 99))}")
for bs in (8, 32):
    b = L[: (n // bs) * bs].reshape(-1, bs)
    util = b.sum() / (b.max(1).sum() * bs)
    print(f"  pad to the longest in each batch of {bs:2d} (random order): {util:.1%} of tokens are real")
    s = np.sort(L)[: (n // bs) * bs].reshape(-1, bs)
    print(f"  ... with batches grouped by length:                {s.sum() / (s.max(1).sum() * bs):.1%}")
print(f"  pad every example to 4,096:                        {L.mean() / 4096:.1%}")
# first-fit decreasing packing into rows of 4,096
rows = []
for l in sorted(L, reverse=True):
    for r in range(len(rows)):
        if rows[r] + l <= 4096: rows[r] += l; break
    else: rows.append(l)
print(f"  first-fit-decreasing packing: {len(rows)} rows of 4,096, {L.sum() / (len(rows) * 4096):.2%} of tokens are real")

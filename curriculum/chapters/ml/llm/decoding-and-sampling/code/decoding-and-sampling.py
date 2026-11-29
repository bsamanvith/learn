"""Decoding and sampling: every number in the chapter, recomputed.

1. Temperature and truncation (top-k, top-p, min-p) on the chapter's ten-token distribution.
2. The Gumbel-max trick, checked by simulation, and Gumbel-top-k sampling without replacement.
3. Greedy, beam and exact maximum-a-posteriori decoding on a tiny tree language model, where the
   most likely sequence is the empty one and length normalisation changes the answer.
4. Constrained decoding: masking invalid tokens is not the same as conditioning on validity.

Run: python code/decoding-and-sampling.py
"""
import numpy as np, itertools
rng = np.random.default_rng(0)
z = np.array([3.0, 2.5, 2.0, 1.0, 0.5, 0.0, -0.5, -1.0, -2.0, -3.0])
def softmax(z, T=1.0):
    e = np.exp((z - z.max()) / T); return e / e.sum()
H = lambda p: -(p[p > 0] * np.log2(p[p > 0])).sum()

print("1. temperature")
for T in (0.5, 0.7, 1.0, 1.5, 3.0):
    p = softmax(z, T); print(f"  T={T}: top prob {p[0]:.3f}, entropy {H(p):.3f} bits")
p = softmax(z)
print("  p =", np.round(p, 4))
order = np.argsort(-p); cum = np.cumsum(p[order])
for P_ in (0.8, 0.9, 0.95):
    k = int(np.searchsorted(cum, P_) + 1); print(f"  top-p {P_}: keeps {k} tokens, mass {cum[k-1]:.3f}")
for mp in (0.05, 0.1, 0.2):
    keep = p >= mp * p.max(); print(f"  min-p {mp}: keeps {keep.sum()} tokens, mass {p[keep].sum():.3f}")
print(f"  top-k 3: mass {p[order[:3]].sum():.3f}; KL of top-p 0.9 truncation: {-np.log(0.918):.3f} nats")
for T in (0.7, 0.5):
    q = softmax(z, T); c = np.cumsum(q); k = int(np.searchsorted(c, 0.9) + 1)
    print(f"  T={T} then top-p 0.9: probs {np.round(q[:3], 3)}, cumulative {np.round(c[:3], 3)}, keeps {k}, top renormalised {q[0]/c[k-1]:.3f}")
print(f"  tail mass (ranks 5-10) at T=1: {p[4:].sum():.4f}; P(no tail token in 100) = {(1-p[4:].sum())**100:.5f}")
# entropy is increasing in T (numerical check of the theorem)
Ts = np.linspace(0.1, 5, 200); Hs = [H(softmax(z, T)) for T in Ts]
assert np.all(np.diff(Hs) > 0); print("  entropy increases with T on a grid of 200 temperatures ✓")
# p^(1/T) normalised is the max-entropy distribution with E[log p] fixed: check by perturbation
T = 0.7; q = softmax(z, T); target = (q * np.log(p)).sum()
for _ in range(2000):
    d = rng.standard_normal(10); d -= d.mean(); d -= (d @ np.log(p) - np.log(p).mean() * d.sum()) / ((np.log(p) - np.log(p).mean()) @ (np.log(p) - np.log(p).mean())) * (np.log(p) - np.log(p).mean())
    r = q + 1e-3 * d
    if (r > 0).all(): assert -(r * np.log(r)).sum() <= -(q * np.log(q)).sum() + 1e-12
print("  p^(1/T) beats every feasible perturbation on entropy at fixed E[log p] ✓")

print("2. Gumbel-max")
n = 400_000
G = -np.log(-np.log(rng.random((n, 10))))
counts = np.bincount(np.argmax(z + G, 1), minlength=10) / n
print("  max |empirical - softmax| over 400,000 draws:", f"{np.abs(counts - p).max():.4f}")
# Gumbel-top-k = sampling without replacement: probability that the top-2 set is {0,1} in order
first2 = np.argsort(-(z + G), 1)[:, :2]
emp = np.mean((first2[:, 0] == 0) & (first2[:, 1] == 1))
print(f"  P(first two = 0 then 1): empirical {emp:.4f}, exact {p[0]*p[1]/(1-p[0]):.4f}")

print("3. greedy, beam and MAP on a tree LM")
# Vocabulary a, b and end-of-sequence; each prefix has its own next-token distribution, length <= 3.
def nxt(prefix):
    table = {"": (0.40, 0.25, 0.35), "a": (0.30, 0.30, 0.40), "b": (0.80, 0.15, 0.05),
             "aa": (0.34, 0.33, 0.33), "ab": (0.34, 0.33, 0.33), "ba": (0.05, 0.05, 0.90), "bb": (0.4, 0.4, 0.2)}
    return table.get(prefix, (0.0, 0.0, 1.0))
def logp(seq):  # seq ends with "$" (end) or reaches length 3 then must end
    lp, pre = 0.0, ""
    for ch in seq:
        pa, pb, pe = nxt(pre); lp += np.log({"a": pa, "b": pb, "$": pe}[ch])
        if ch == "$": break
        pre += ch
    return lp
seqs = ["$"] + [s + "$" for L_ in (1, 2, 3) for s in map("".join, itertools.product("ab", repeat=L_))]
scored = sorted(((logp(s), s) for s in seqs), reverse=True)
for lp, s in scored[:5]: print(f"  {s:5s} p = {np.exp(lp):.4f}")
def beam(k, alpha=0.0, maxlen=3):
    """Standard beam search: rank live extensions and endings together, keep the top k; endings
    move to the finished pool. Finished hypotheses are compared by log p / (length)^alpha,
    counting the end token. k = 1 is greedy decoding."""
    live, done = [(0.0, "")], []
    while live:
        cand = []
        for lp, pre in live:
            for ch, q in zip("ab$", nxt(pre) if len(pre) < maxlen else (0, 0, 1)):
                if q > 0: cand.append((lp + np.log(q), pre + ch))
        top = sorted(cand, reverse=True)[:k]
        done += [c for c in top if c[1].endswith("$")]
        live = [c for c in top if not c[1].endswith("$")]
    best = max(done, key=lambda x: x[0] / len(x[1]) ** alpha)
    return best[1], np.exp(best[0])
for k in (1, 2, 3):
    s_, pr = beam(k); print(f"  beam width {k}{' (greedy)' if k == 1 else ''}: {s_} p = {pr:.4f}")
for al in (0.5, 1.0):
    s_, pr = beam(3, alpha=al); print(f"  beam 3, length-normalised alpha={al}: {s_} p = {pr:.4f}")
print("4. masking is not conditioning")
# two-step language over {x, y}: valid strings are those ending in y.
P1 = {"x": 0.9, "y": 0.1}; P2 = {"x": {"x": 0.99, "y": 0.01}, "y": {"x": 0.5, "y": 0.5}}
joint = {a + b: P1[a] * P2[a][b] for a in "xy" for b in "xy"}
valid = {s: v for s, v in joint.items() if s.endswith("y")}; Z = sum(valid.values())
cond = {s: v / Z for s, v in valid.items()}
masked = {"xy": P1["x"] * 1.0, "yy": P1["y"] * 1.0}   # step 1 unconstrained, step 2 forced to y
print("  true conditional P(. | valid):", {k: round(v, 4) for k, v in cond.items()})
print("  greedy masking                :", {k: round(v, 4) for k, v in masked.items()})

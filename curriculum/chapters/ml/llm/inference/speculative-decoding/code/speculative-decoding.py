"""Speculative decoding: every number in the chapter, recomputed.

We check:
1. the acceptance rule min(1, p/q) with residual resampling gives exactly p (one token);
2. speculative decoding of whole sequences from a toy Markov "language model" with a worse draft
   reproduces the target's distribution over sequences;
3. the acceptance rate alpha = 1 - TV(p, q) and the expected tokens per pass (1 - a^(g+1)) / (1 - a);
4. the best draft length and the speedup for a given draft cost;
5. the batch size beyond which verifying extra tokens stops being free (8B model, H100 cost model);
6. tree drafts: expected accepted length of chains against trees.
Run: python code/speculative-decoding.py
"""
import itertools
import numpy as np
rng = np.random.default_rng(0)

def spec_token(p, q, r):
    x = r.choice(len(q), p=q)
    if r.random() < min(1.0, p[x] / q[x]): return x, True
    res = np.maximum(p - q, 0); return r.choice(len(p), p=res / res.sum()), False

print("1. one token")
V = 20; p = rng.dirichlet(np.ones(V) * 0.5); q = rng.dirichlet(np.ones(V) * 0.5)
n = 400000; xs = np.array([spec_token(p, q, rng)[0] for _ in range(n)])
emp = np.bincount(xs, minlength=V) / n
print(f"  TV(p, q) = {0.5*np.abs(p-q).sum():.3f}; acceptance rate theory {np.minimum(p,q).sum():.3f}")
print(f"  max |empirical - p| = {np.abs(emp - p).max():.4f} (sampling s.d. ~ {np.sqrt(p.max()/n):.4f}); TV(empirical, p) = {0.5*np.abs(emp-p).sum():.4f}")

print("2. whole sequences from a Markov model")
V, L, g = 4, 4, 3
P = rng.dirichlet(np.ones(V), V); Q = 0.5 * P + 0.5 * rng.dirichlet(np.ones(V), V)   # draft: a blurred target
def speculative(r):
    out, prev, passes = [], 0, 0
    while len(out) < L:
        passes += 1; drafts, qs = [], []
        x = prev
        for _ in range(g):                                   # draft g tokens
            qd = Q[x]; y = r.choice(V, p=qd); drafts.append(y); qs.append(qd); x = y
        x = prev; accepted_all = True
        for y, qd in zip(drafts, qs):                        # verify left to right
            pd = P[x]
            if r.random() < min(1, pd[y] / qd[y]): out.append(y); x = y
            else:
                res = np.maximum(pd - qd, 0); y2 = r.choice(V, p=res / res.sum()); out.append(y2); x = y2; accepted_all = False; break
            if len(out) == L: break
        if accepted_all and len(out) < L: y = r.choice(V, p=P[x]); out.append(y); x = y   # bonus token
        prev = x
    return tuple(out[:L]), passes
cnt, passes = {}, 0; m = 200000
for _ in range(m):
    s, k = speculative(rng); cnt[s] = cnt.get(s, 0) + 1; passes += k
exact = {}
for s in itertools.product(range(V), repeat=L):
    pr, prev = 1.0, 0
    for y in s: pr *= P[prev, y]; prev = y
    exact[s] = pr
tv = 0.5 * sum(abs(cnt.get(s, 0) / m - exact[s]) for s in exact)
base = {}
for _ in range(m):
    prev, seq = 0, []
    for _ in range(L): prev = rng.choice(V, p=P[prev]); seq.append(prev)
    base[tuple(seq)] = base.get(tuple(seq), 0) + 1
tv0 = 0.5 * sum(abs(base.get(s, 0) / m - exact[s]) for s in exact)
print(f"  {V**L} sequences of length {L}: TV(speculative, target) = {tv:.4f}; TV(direct sampling, target) = {tv0:.4f} (same sample size); {L*m/passes:.2f} tokens per target pass")
tvs = [0.5 * np.abs(P[i] - Q[i]).sum() for i in range(V)]
print(f"  per-state acceptance rates {[round(float(1-t), 3) for t in tvs]}")

print("3. expected tokens per pass, E = (1 - a^(g+1)) / (1 - a)")
for a in (0.6, 0.8, 0.9):
    print("  alpha", a, ":", ", ".join(f"g={g}: {(1-a**(g+1))/(1-a):.2f}" for g in (1, 2, 4, 8)), f", limit {1/(1-a):.1f}")
a, g = 0.8, 4; sim = []
for _ in range(200000):
    k = 0
    while k < g and rng.random() < a: k += 1
    sim.append(k + 1)
print(f"  simulated alpha=0.8, g=4: {np.mean(sim):.3f} (theory {(1-a**5)/(1-a):.3f})")

print("4. best draft length and speedup, draft cost c per token (relative to the target)")
for c in (0.05, 0.2):
    for a in (0.6, 0.8, 0.9):
        sp = {g: (1 - a**(g+1)) / ((1 - a) * (g * c + 1)) for g in range(1, 21)}
        gb = max(sp, key=sp.get)
        print(f"  c={c}, alpha={a}: best g={gb}, speedup {sp[gb]:.2f}x")

print("5. when verification stops being free (8B model, H100)")
PEAK, BW, NM, KV = 989e12, 3.35e12, 7.505e9, 131072; W = 2 * NM
def step(B, toks, t):   # B sequences, `toks` tokens each, context t
    return max(2 * NM * B * toks / PEAK, (W + B * t * KV) / BW)
a, g, c = 0.8, 4, 0.05
E = (1 - a**(g+1)) / (1 - a)
for t in (2048, 256):
    for B in (1, 16, 64, 128, 256, 512):
        base = B / step(B, 1, t)
        spec = B * E / (step(B, g + 1, t) + g * c * step(B, 1, t))
        print(f"  context {t}, batch {B:>3}: plain {base:7.0f} tok/s, speculative {spec:7.0f} tok/s, ratio {spec/base:.2f}")

print("6. chains and trees (greedy verification, per-level hit rates a_k for top-k drafts)")
a_k = {1: 0.7, 2: 0.85, 4: 0.93}
for k, ak in a_k.items():
    for d in (3, 5):
        E = 1 + sum(ak**i for i in range(1, d + 1)); nodes = sum(k**i for i in range(1, d + 1))
        print(f"  top-{k} at every level, depth {d}: expected tokens per pass {E:.2f}, tree nodes {nodes}")

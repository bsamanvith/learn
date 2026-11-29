"""Pretraining data: every number in the chapter, recomputed.

1. MinHash: the fraction of matching minimums estimates Jaccard similarity; its standard error.
2. Banding (LSH): the probability that two documents become candidates, 1 - (1 - J^r)^b, for
   FineWeb's 14 bands of 8 hashes; checked on synthetic near-duplicates.
3. Quality filtering: keeping the top fraction by a noisy classifier score trades tokens for quality.
4. Mixtures: fit a regression from mixture weights to loss on small "proxy runs", then pick the best mixture.
5. Repetition: the data-constrained scaling law's effective data for repeated epochs.
Run: python code/pretraining-data.py
"""
import zlib
import numpy as np
rng = np.random.default_rng(0)
P = (1 << 61) - 1

def shingles(words, n=5):
    return {zlib.crc32(" ".join(words[i:i + n]).encode()) for i in range(len(words) - n + 1)}
A_, B_ = [[int(v) for v in row] for row in rng.integers(1, P, size=(2, 256))]
def minhash(S, k):
    return [min((a * v + b) % P for v in S) for a, b in zip(A_[:k], B_[:k])]

print("1. MinHash estimates Jaccard similarity")
vocab = [f"w{i}" for i in range(5000)]
base = list(rng.choice(vocab, 400))
def edit(words, frac):
    w = list(words)
    for i in rng.choice(len(w), int(frac * len(w)), replace=False): w[i] = rng.choice(vocab)
    return w
for frac in (0.01, 0.05, 0.2):
    a, b = shingles(base), shingles(edit(base, frac))
    J = len(a & b) / len(a | b)
    ma, mb = minhash(a, 128), minhash(b, 128)
    est = np.mean([x == y for x, y in zip(ma, mb)])
    print(f"  {frac:.0%} of words changed: true Jaccard {J:.3f}, MinHash estimate with 128 hashes {est:.3f}"
          f" (standard error {np.sqrt(J*(1-J)/128):.3f})")

print("2. banding: 14 bands of 8 hashes (112 in all), as in FineWeb")
b, r = 14, 8
for J in (0.3, 0.5, 0.6, 0.7, 0.75, 0.8, 0.9):
    print(f"  Jaccard {J:.2f}: candidate probability {1 - (1 - J**r)**b:.3f}")
print(f"  the S-curve is steepest near (1/b)^(1/r) = {(1/b)**(1/r):.3f}")
hits = []
for frac in (0.02, 0.1, 0.3):
    c = 0; Js = []
    for t in range(40):
        a, bb = shingles(base), shingles(edit(base, frac))
        Js.append(len(a & bb) / len(a | bb))
        ma, mb = minhash(a, 112), minhash(bb, 112)
        c += any(ma[i*r:(i+1)*r] == mb[i*r:(i+1)*r] for i in range(b))
    print(f"  {frac:.0%} of words changed (mean Jaccard {np.mean(Js):.2f}): flagged in {c}/40 trials,"
          f" formula {np.mean([1-(1-J**r)**b for J in Js]):.2f}")

print("3. quality filtering with a noisy classifier")
n = 200000
q = rng.normal(size=n)                      # latent quality
score = q + rng.normal(scale=1.0, size=n)   # classifier score: correlation 0.71 with quality
for keep in (1.0, 0.5, 0.2, 0.1, 0.05):
    sel = score >= np.quantile(score, 1 - keep)
    print(f"  keep top {keep:4.0%}: mean quality {q[sel].mean():+.2f} sd, spread of quality kept {q[sel].std():.2f}")

print("4. choosing a mixture from proxy runs (web, code, maths, books)")
true_w = np.array([0.55, 0.2, 0.15, 0.1])
def proxy_loss(w, noise=0.03):               # a made-up smooth loss surface, observed with run-to-run noise
    w = np.asarray(w)
    return 2.0 + 0.6 * np.sum((w - true_w) ** 2 / (true_w + 0.05)) + noise * rng.normal()
W = rng.dirichlet(np.ones(4), size=64)
y = np.array([proxy_loss(w) for w in W])
X = np.hstack([W, W ** 2])
coef, *_ = np.linalg.lstsq(X, y, rcond=None)
cand = rng.dirichlet(np.ones(4), size=200000)
pred = np.hstack([cand, cand ** 2]) @ coef
best = cand[np.argmin(pred)]
print(f"  64 proxy runs, quadratic regression: chosen mixture {np.round(best, 2)} (the surface's optimum {true_w})")
print(f"  true loss: chosen {proxy_loss(best, 0):.3f}; uniform mixture {proxy_loss([.25]*4, 0):.3f};"
      f" the run that looked best of the 64 {proxy_loss(W[np.argmin(y)], 0):.3f}; optimum 2.000")

print("5. repeated data (Muennighoff et al. 2023): effective unique data U(1 + R*(1 - exp(-R/R*))), R* = 15.4")
Rs = 15.4
for epochs in (1, 2, 4, 8, 16, 40):
    R = epochs - 1
    eff = 1 + Rs * (1 - np.exp(-R / Rs))
    print(f"  {epochs:2d} epochs: worth {eff:5.2f} epochs of fresh data ({eff/epochs:.0%} per epoch)")

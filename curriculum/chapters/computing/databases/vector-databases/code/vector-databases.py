import heapq, math, time
import numpy as np

rng = np.random.default_rng(0)
# Clustered data, like real embeddings: 20,000 vectors in 64 dimensions around 50 centres, unit length.
d, n, nq, k = 64, 20_000, 200, 10
centres = rng.normal(size=(50, d))
X = centres[rng.integers(50, size=n)] + 0.6 * rng.normal(size=(n, d))
X /= np.linalg.norm(X, axis=1, keepdims=True)
Q = centres[rng.integers(50, size=nq)] + 0.6 * rng.normal(size=(nq, d))
Q /= np.linalg.norm(Q, axis=1, keepdims=True)

# 1. Exact search. For unit vectors, cosine similarity orders neighbours exactly as Euclidean distance does.
truth = np.argsort(-Q @ X.T, axis=1)[:, :k]
eu = np.argsort(((Q[:, None, :] - X[None, :20, :]) ** 2).sum(-1), axis=1)
co = np.argsort(-(Q @ X[:20].T), axis=1)
print("cosine and Euclidean rankings agree on unit vectors:", bool((eu == co).all()))
recall = lambda found: np.mean([len(set(f) & set(t)) / k for f, t in zip(found, truth)])

# 2. IVF: k-means into lists, search only the nprobe nearest lists.
def kmeans(X, c, iters=10):
    C = X[rng.choice(len(X), c, replace=False)]
    for _ in range(iters):
        a = np.argmax(X @ C.T, axis=1)
        C = np.stack([X[a == j].mean(0) if (a == j).any() else C[j] for j in range(c)])
        C /= np.linalg.norm(C, axis=1, keepdims=True)
    return C, np.argmax(X @ C.T, axis=1)
C, assign = kmeans(X, 100)
lists = [np.flatnonzero(assign == j) for j in range(100)]
for nprobe in [1, 4, 16]:
    found, scanned = [], 0
    for q in Q:
        cand = np.concatenate([lists[j] for j in np.argsort(-(C @ q))[:nprobe]])
        scanned += len(cand); found.append(cand[np.argsort(-(X[cand] @ q))[:k]])
    print(f"IVF, 100 lists, nprobe {nprobe:>2}: recall@10 {recall(found):.3f}, scanning {scanned / nq / n:.1%} of vectors")

# 3. Product quantisation: 8 sub-vectors of 8 dims, 256 centroids each, so a vector is stored in 8 bytes.
m, ks, sub = 8, 256, d // 8
books, codes = [], np.zeros((n, m), dtype=np.uint8)
for j in range(m):
    S = X[:, j * sub:(j + 1) * sub]
    T = S[rng.choice(n, 5000, replace=False)]                               # train on a sample
    B = T[rng.choice(len(T), ks, replace=False)]
    for _ in range(6):
        a = np.argmin(((T[:, None, :] - B[None]) ** 2).sum(-1), axis=1)
        B = np.stack([T[a == c].mean(0) if (a == c).any() else B[c] for c in range(ks)])
    books.append(B); codes[:, j] = np.argmin(((S[:, None, :] - B[None]) ** 2).sum(-1), axis=1)
found = []
for q in Q:                      # asymmetric distance: a table of q's dot products with every centroid
    tab = np.stack([books[j] @ q[j * sub:(j + 1) * sub] for j in range(m)])   # m x 256
    approx = tab[np.arange(m), codes].sum(1)
    cand = np.argsort(-approx)[:100]                                         # re-rank the top 100 exactly
    found.append(cand[np.argsort(-(X[cand] @ q))[:k]])
print(f"PQ: {d * 4} bytes per vector compressed to {m}; recall@10 with exact re-ranking of 100: {recall(found):.3f}")

# 4. A navigable small-world graph (HNSW's bottom layer): greedy beam search from an entry point.
#    Each vector links to its 12 nearest within its cluster plus 4 random long-range links, in both directions.
nbrs = [set() for _ in range(n)]
for i in range(n):
    pool = lists[assign[i]]; pool = pool[pool != i]
    for v in list(pool[np.argsort(-(X[pool] @ X[i]))[:12]]) + list(rng.choice(n, 4, replace=False)):
        if v != i: nbrs[i].add(int(v)); nbrs[int(v)].add(i)
def beam(q, ef):
    start = 0; seen = {start}
    cand = [(-float(X[start] @ q), start)]; best = [(float(X[start] @ q), start)]
    while cand:
        negs, u = heapq.heappop(cand)
        if -negs < best[0][0] and len(best) >= ef: break
        for v in nbrs[u]:
            if v in seen: continue
            seen.add(v); s = float(X[v] @ q)
            if len(best) < ef or s > best[0][0]:
                heapq.heappush(cand, (-s, v)); heapq.heappush(best, (s, v))
                if len(best) > ef: heapq.heappop(best)
    return [v for _, v in sorted(best, reverse=True)[:k]], len(seen)
for ef in [10, 40, 160]:
    res = [beam(q, ef) for q in Q]
    print(f"graph search, ef {ef:>3}: recall@10 {recall([r[0] for r in res]):.3f}, visiting {np.mean([r[1] for r in res]) / n:.1%} of vectors")

# cosine and Euclidean rankings agree on unit vectors: True
# IVF, 100 lists, nprobe  1: recall@10 0.789, scanning 1.4% of vectors
# IVF, 100 lists, nprobe  4: recall@10 0.996, scanning 4.4% of vectors
# IVF, 100 lists, nprobe 16: recall@10 1.000, scanning 16.9% of vectors
# PQ: 256 bytes per vector compressed to 8; recall@10 with exact re-ranking of 100: 0.629
# graph search, ef  10: recall@10 0.629, visiting 2.1% of vectors
# graph search, ef  40: recall@10 0.851, visiting 4.1% of vectors
# graph search, ef 160: recall@10 0.995, visiting 9.0% of vectors

"""Paged attention and prefix caching: every number in the chapter, recomputed.

Model: the 8B model of the inference-pipeline chapter (KV cache 128 KiB per token in 16 bits) on an
80 GB H100 with 16.06 GB of weights and 5 GB of workspace. We check:
1. memory use of contiguous max-length reservation against paging, and the batch each allows;
2. that attention through a block table equals attention over a contiguous cache;
3. the saving from sharing a prompt between parallel samples (copy-on-write);
4. prefix-cache hit rates with chained block hashes, and the hash-collision bound;
5. the per-token cost of swapping against recomputing a preempted sequence.
Run: python code/paged-attention.py
"""
import hashlib
import numpy as np
rng = np.random.default_rng(0)
KV, NM, PEAK = 131072, 7.505e9, 989e12
FREE = 80e9 - 16.06e9 - 5e9
CAP = int(FREE // KV)                                   # tokens of cache that fit
print(f"0. cache capacity: {FREE/1e9:.1f} GB = {CAP:,} tokens")

print("1. fragmentation")
MAXLEN, n = 2048, 200000
P = rng.integers(1, 1025, n); O = np.minimum(rng.geometric(1 / 200, n), MAXLEN - P)
u = rng.random(n)                                       # a random moment in each request's life
stored = P + np.floor(u * O).astype(int)
print(f"  mean prompt {P.mean():.0f}, mean output {O.mean():.0f}, mean final length {(P+O).mean():.0f}")
print(f"  contiguous reservation of {MAXLEN}: tokens in use {stored.mean()/MAXLEN:.1%} of reserved memory; batch {CAP // MAXLEN}")
for b in (1, 16, 32, 128):
    blocks = np.ceil(stored / b)
    waste = (blocks * b - stored).mean()
    print(f"  paged, block {b:>3}: mean waste {waste:5.1f} tokens/seq (theory (b-1)/2 = {(b-1)/2:5.1f}), "
          f"in use {stored.mean()/(blocks*b).mean():.1%}, batch ~{CAP / (blocks * b).mean():.0f}")

print("2. attention through a block table")
d, b, T = 64, 16, 1000
K = rng.normal(size=(T, d)); V = rng.normal(size=(T, d)); q = rng.normal(size=d)
nb = -(-T // b); phys = rng.permutation(4 * nb)[:nb]   # scattered physical blocks
pool_k = np.zeros((4 * nb, b, d)); pool_v = np.zeros((4 * nb, b, d))
for j, pb in enumerate(phys):
    seg = slice(j * b, min(T, (j + 1) * b)); m = seg.stop - seg.start
    pool_k[pb, :m] = K[seg]; pool_v[pb, :m] = V[seg]
def attend(Ks, Vs):
    s = Ks @ q / np.sqrt(d); w = np.exp(s - s.max()); return (w / w.sum()) @ Vs
Kp = pool_k[phys].reshape(-1, d)[:T]; Vp = pool_v[phys].reshape(-1, d)[:T]
print(f"  max |paged - contiguous| = {np.abs(attend(Kp, Vp) - attend(K, V)).max():.1e}")
perm = rng.permutation(T)
print(f"  max |any order - contiguous| = {np.abs(attend(K[perm], V[perm]) - attend(K, V)).max():.1e}  (attention is a sum over a set)")

print("3. parallel sampling with copy-on-write")
Pp, Oo, ns, b = 1000, 200, 4, 16
sep = ns * (Pp + Oo); shared = Pp + ns * Oo
blk_sep = ns * -(-(Pp + Oo) // b)
full_prompt_blocks = Pp // b; tail = Pp - full_prompt_blocks * b
blk_shared = full_prompt_blocks + ns * -(-(tail + Oo) // b)   # each sample copies the partial last block
print(f"  {ns} samples of a {Pp}-token prompt, {Oo} tokens each: separate {sep} tokens, shared {shared} ({1 - shared/sep:.1%} saved)")
print(f"  in blocks of {b}: separate {blk_sep}, shared {blk_shared} ({1 - blk_shared/blk_sep:.1%} saved); partial prompt block of {tail} tokens copied {ns - 1} times")

print("4. prefix caching")
def block_hashes(tokens, b=16):
    h, out = b"", []
    for j in range(len(tokens) // b):
        h = hashlib.sha256(h + np.asarray(tokens[j*b:(j+1)*b], dtype=np.int32).tobytes()).digest(); out.append(h)
    return out
system = list(rng.integers(0, 128000, 1500))
cache, hit, total = set(), 0, 0
for r in range(1000):
    req = system + list(rng.integers(0, 128000, 200))
    hs = block_hashes(req); k = 0
    while k < len(hs) and hs[k] in cache: k += 1
    if r > 0: hit += k * 16; total += len(req)
    cache.update(hs)
print(f"  1500-token shared system prompt + 200 new tokens: prefill tokens served from cache {hit/total:.1%} (full blocks only: {1488/1700:.1%})")
same_tail = system[:-1] + [system[-1] + 1]
print(f"  changing the prompt's last token keeps {sum(a == c for a, c in zip(block_hashes(system), block_hashes(same_tail)))} of {len(block_hashes(system))} block hashes")
x = list(rng.integers(0, 128000, 64)); y = list(x); y[0] += 1
print(f"  changing the first token keeps {sum(a == c for a, c in zip(block_hashes(x), block_hashes(y)))} of 4: chaining makes a hash depend on the whole prefix")
for nblk in (1e6, 1e9):
    print(f"  64-bit hashes, {nblk:.0e} blocks: collision probability ~ {1 - np.exp(-nblk**2 / 2**65):.1e}")
turns, per = 10, 300
no_cache = sum(per * k for k in range(1, turns + 1)); with_cache = per * turns
print(f"  {turns}-turn chat, {per} tokens per turn: prefill {no_cache} tokens without a cache, {with_cache} with ({no_cache/with_cache:.1f}x less)")

print("5. swap or recompute")
recompute = 2 * NM / PEAK
for name, bw in (("PCIe 4 x16, 25 GB/s", 25e9), ("PCIe 5 x16, 50 GB/s", 50e9)):
    print(f"  per token: swap out+in over {name} {2*KV/bw*1e6:.1f} us vs recompute {recompute*1e6:.1f} us of GPU time")

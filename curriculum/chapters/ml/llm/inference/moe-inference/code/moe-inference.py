"""Serving mixture-of-experts models: every number in the chapter, recomputed.

A decoding step reads the shared weights once, plus every expert that at least one token in the
batch selects; its arithmetic is only that of the active parameters. On an H100 (3.35 TB/s, about
1,979 TFLOP/s in FP8 dense) with FP8 weights:
1. Mixtral 8x7B against dense models of the same active and the same total size, by batch size;
2. a DeepSeek-V3-shaped model (256 experts, top 8, 1 shared) spread over many GPUs;
3. load imbalance: the busiest expert in a batch, with uniform and with skewed routing, and
   replicating hot experts;
4. the all-to-all: bytes per token per layer, and time over NVLink and over InfiniBand;
5. expert offloading: an LRU cache of experts per layer under routing with locality.
Run: python code/moe-inference.py
"""
import numpy as np
rng = np.random.default_rng(0)
BW, PEAK = 3.35e12, 1979e12

def distinct(E, k, B):            # expected experts touched by B tokens choosing k of E uniformly
    return E * (1 - (1 - k / E) ** B)

print("1. Mixtral 8x7B decoding on one H100, FP8 weights (1 byte each), 2,048 tokens of context each")
L, E, k = 32, 8, 2
expert = 3 * 4096 * 14336                        # 176M per expert per layer
shared = 1.6e9                                   # attention, embeddings, routers
kv_tok = 2 * 32 * 8 * 128 * 2                    # 128 KiB per token of context (16-bit cache)
ctx = 2048
def step_moe(B):
    bytes_w = shared + L * distinct(E, k, B) * expert
    flops = 2 * (shared + L * k * expert) * B
    return max((bytes_w + B * ctx * kv_tok) / BW, flops / PEAK)
def step_dense(N, B):
    return max((N + B * ctx * kv_tok) / BW, 2 * N * B / PEAK)
act, tot = shared + L * k * expert, shared + L * E * expert
print(f"  active {act/1e9:.1f}B, total {tot/1e9:.1f}B")
for B in (1, 4, 16, 64, 256):
    tm, ta, tt = step_moe(B), step_dense(act, B), step_dense(tot, B)
    print(f"  B = {B:3d}: experts read per layer {distinct(E, k, B):.2f}; step {tm*1e3:.2f} ms ({B/tm:,.0f} tokens/s);"
          f" dense {act/1e9:.0f}B {ta*1e3:.2f} ms, dense {tot/1e9:.0f}B {tt*1e3:.2f} ms")

print(f"  memory: {tot/1e9:.1f} GB of weights leave room in 80 GB for the caches of {(80e9 - tot)/(ctx*kv_tok):.0f} sequences;"
      f" the dense 13B leaves room for {(80e9 - act)/(ctx*kv_tok):.0f}")
print(f"  every expert becomes compute-bound only at {PEAK/BW/2:.0f} tokens per expert: a batch of {PEAK/BW/2*E/k:,.0f} for Mixtral,"
      f" {PEAK/BW/2*256/8:,.0f} for 256 experts top 8")
print("2. a DeepSeek-V3-shaped model: 58 MoE layers, 256 routed experts of 44M (top 8) + 1 shared, FP8")
E2, k2, L2, ex2 = 256, 8, 58, 3 * 7168 * 2048
sh2 = 37e9 - L2 * k2 * ex2                        # everything active that is not a routed expert
for B in (1, 8, 32, 128, 512, 2048):
    d = distinct(E2, k2, B); bw = sh2 + L2 * d * ex2
    print(f"  B = {B:4d}: experts touched per layer {d:6.1f} of 256; weight bytes per step {bw/1e9:6.1f} GB,"
          f" per token {bw/B/1e9:7.3f} GB")
print(f"  total routed-expert bytes {L2*E2*ex2/1e9:.0f} GB: at least {L2*E2*ex2/80e9:.1f} H100s' memory just for them")

print("3. load imbalance: tokens per expert in one batch, top-8 of 256")
def max_over_mean(B, E, k, w, trials=200, reps=None):
    reps = reps if reps is not None else np.ones(E)
    out = []
    for _ in range(trials):
        cnt = np.zeros(E)
        g = rng.gumbel(size=(B, E)) + np.log(w)          # top-k of log w + Gumbel = sampling without replacement
        top = np.argpartition(-g, k, axis=1)[:, :k]
        np.add.at(cnt, top.ravel(), 1)
        load = cnt / reps                               # replicated experts split their tokens
        out.append(load.max() / (B * k / E))
    return np.mean(out)
uni = np.ones(256); zipf = 1 / np.arange(1, 257) ** 0.8; zipf = rng.permutation(zipf)
for B in (64, 512, 4096, 32768):
    print(f"  B = {B:5d} ({B*8/256:6.0f} tokens per expert on average): busiest / mean,"
          f" uniform {max_over_mean(B, 256, 8, uni):.2f}, skewed {max_over_mean(B, 256, 8, zipf):.2f}")
for n in (2, 16, 128, 1024):                     # Proposition 4 with delta = 1/2: a bound on the median of the maximum
    lg = np.log(256 / 0.5); t = lg / 3 + np.sqrt(lg * lg / 9 + 2 * n * lg)
    print(f"  Bernstein + union bound, {n} tokens per expert on average: busiest / mean <= {(n + t) / n:.2f} with probability 1/2")
p = zipf / zipf.sum(); hot = np.argsort(-p)[:32]; reps = np.ones(256); reps[hot] = 2
print(f"  skewed, B = 4096, with the 32 hottest experts replicated twice (288 copies): busiest / mean"
      f" {max_over_mean(4096, 256, 8, zipf, reps=reps) * 256 / 288:.2f} (relative to the mean over copies)")

print("4. all-to-all per MoE layer")
for name, d_, kk, bd, bc in (("Mixtral (d 4096, top 2, BF16 both ways)", 4096, 2, 2, 2),
                             ("DeepSeek-V3 (d 7168, top 8, FP8 dispatch, BF16 combine)", 7168, 8, 1, 2)):
    per = kk * d_ * (bd + bc)
    print(f"  {name}: {per/1024:.0f} KiB per token per layer")
per = 8 * 7168 * 3
for link, bwl in (("NVLink, about 450 GB/s per GPU each way", 450e9), ("InfiniBand, about 50 GB/s per GPU", 50e9)):
    print(f"  4,096 tokens per GPU over {link}: {4096*per/bwl*1e3:.2f} ms per layer, {58*4096*per/bwl*1e3:.0f} ms per forward pass")
fl = 2 * 37e9 * 4096 / PEAK
print(f"  compute for those 4,096 tokens: {fl*1e3:.0f} ms per forward pass at peak FP8")

print("5. expert offloading: an LRU cache of C of 8 experts per layer (Mixtral), top-2 routing with locality")
def lru_hit(C, stay, T=20000, E=8, k=2):
    pop = np.array([3, 2, 1.5, 1.2, 1, 0.8, 0.6, 0.5]); pop /= pop.sum()
    cache, hits, prev = [], 0, rng.choice(E, k, replace=False, p=pop)
    for t in range(T):
        cur = prev if rng.random() < stay else rng.choice(E, k, replace=False, p=pop)
        for e in cur:
            if e in cache: hits += 1; cache.remove(e)
            cache.append(e)
            if len(cache) > C: cache.pop(0)
        prev = cur
    return hits / (T * k)
print("  without locality and with uniform routing, no cache beats C/8: 25%, 50%, 75% for C = 2, 4, 6")
for stay in (0.0, 0.3, 0.6):
    print(f"  probability a token reuses the previous token's experts {stay}: hit rate " +
          ", ".join(f"C={C} {lru_hit(C, stay):.0%}" for C in (2, 4, 6)))
fetch = expert * 1 / 25e9                       # one FP8 expert over PCIe 4.0 at ~25 GB/s achieved
print(f"  one expert (176 MB in FP8) over PCIe at 25 GB/s: {fetch*1e3:.1f} ms; a miss on each of 32 layers costs {32*fetch*1e3:.0f} ms")
e4 = expert * 4.25 / 8                          # a 4.25-bit expert
print(f"  at 4.25 bits an expert is {e4/1e6:.1f} MB: {e4/25e9*1e3:.2f} ms over PCIe, {e4/89.6e9*1e3:.2f} ms to read from DDR5 on the CPU;"
      f" with a 70% hit rate, {32*2*0.3:.1f} fetches per token take {32*2*0.3*e4/25e9*1e3:.0f} ms")

"""The KV cache: exactness, sizes, grouped-query and latent attention, all checked.

1. A tiny random causal transformer in NumPy: decoding with a KV cache gives exactly the same
   logits as recomputing the whole prefix at every step, and the FLOP counts of the two.
2. Cache bytes per token for real model shapes, and the batch that fits on 80 GB GPUs.
3. Multi-head latent attention: absorbing the key up-projection into the query gives the same
   scores as materialising the keys, and the decode intensity of MHA, GQA and MLA.
4. Grouped-query conversion by mean-pooling heads (Ainslie et al.), on random weights.

Run: python code/kv-cache.py
"""
import numpy as np
rng = np.random.default_rng(0)

# ---------- 1. exactness of the cache ----------
d, H, dh, Lyr, V = 32, 4, 8, 3, 50
Wq, Wk, Wv, Wo = (rng.standard_normal((Lyr, d, d)) / np.sqrt(d) for _ in range(4))
W1 = rng.standard_normal((Lyr, d, 4 * d)) / np.sqrt(d); W2 = rng.standard_normal((Lyr, 4 * d, d)) / np.sqrt(4 * d)
E = rng.standard_normal((V, d)); U = rng.standard_normal((d, V)) / np.sqrt(d)
norm = lambda x: x / np.sqrt((x ** 2).mean(-1, keepdims=True) + 1e-6)
heads = lambda x: x.reshape(*x.shape[:-1], H, dh)

def full_forward(tokens):
    x = E[tokens]                                        # (T, d)
    T = len(tokens); mask = np.triu(np.full((T, T), -np.inf), 1)
    for l in range(Lyr):
        h = norm(x); q, k, v = heads(h @ Wq[l]), heads(h @ Wk[l]), heads(h @ Wv[l])
        s = np.einsum('ihd,jhd->hij', q, k) / np.sqrt(dh) + mask
        a = np.exp(s - s.max(-1, keepdims=True)); a /= a.sum(-1, keepdims=True)
        x = x + np.einsum('hij,jhd->ihd', a, v).reshape(T, d) @ Wo[l]
        x = x + np.maximum(norm(x) @ W1[l], 0) @ W2[l]
    return norm(x) @ U

def cached_step(tok, cache):
    x = E[tok]
    for l in range(Lyr):
        h = norm(x); q, k, v = heads(h @ Wq[l]), heads(h @ Wk[l]), heads(h @ Wv[l])
        cache[l][0].append(k); cache[l][1].append(v)
        K, Vv = np.stack(cache[l][0]), np.stack(cache[l][1])     # (t, H, dh)
        s = np.einsum('hd,jhd->hj', q, K) / np.sqrt(dh)
        a = np.exp(s - s.max(-1, keepdims=True)); a /= a.sum(-1, keepdims=True)
        x = x + np.einsum('hj,jhd->hd', a, Vv).reshape(d) @ Wo[l]
        x = x + np.maximum(norm(x) @ W1[l], 0) @ W2[l]
    return norm(x) @ U

toks = list(rng.integers(0, V, 6)); cache = [([], []) for _ in range(Lyr)]
for t in toks[:-1]: cached_step(t, cache)                 # prefill token by token
for step in range(10):
    ref = full_forward(toks)[-1]; got = cached_step(toks[-1], cache)
    assert np.allclose(ref, got, atol=1e-10), step
    toks.append(int(np.argmax(got)))
print("cache exactness: 10 greedy steps, max |logit difference| < 1e-10  ✓")

# FLOPs for n generated tokens after a prompt of P: recompute vs cache (linear part only)
N, P, n = 7.505e9, 1000, 1000
recompute = sum(2 * N * (P + i) for i in range(n)); cached = 2 * N * n
print(f"linear FLOPs, {n} tokens after a {P}-token prompt: recompute {recompute:.2e}, cached {cached:.2e}, ratio {recompute/cached:.0f}")

# ---------- 2. cache bytes per token ----------
MODELS = {  # layers, kv heads, head dim (MLA: latent + rope dims)
    "Llama 2 7B (MHA)": (32, 32, 128), "Llama 3 8B (GQA-8)": (32, 8, 128),
    "Llama 3 70B (GQA-8)": (80, 8, 128), "Llama 3 405B (GQA-8)": (126, 8, 128),
}
for name, (l, kv, hd) in MODELS.items():
    b = 2 * l * kv * hd * 2
    print(f"{name:22s} {b/1024:7.0f} KiB/token   32 users x 32k tokens: {32*32768*b/1e9:6.1f} GB")
mla = 61 * (512 + 64) * 2
print(f"{'DeepSeek-V3 (MLA)':22s} {mla/1024:7.1f} KiB/token   32 users x 32k tokens: {32*32768*mla/1e9:6.1f} GB")
mha_equiv = 2 * 61 * 128 * 128 * 2
print(f"  DeepSeek-V3 shape with plain MHA would need {mha_equiv/1024:.0f} KiB/token, {mha_equiv/mla:.0f}x more")

def max_batch(weights_gb, kib, ctx, gpus=1, mem=80, reserve=5):
    return int((gpus * mem - weights_gb - reserve) * 1e9 // (kib * 1024 * ctx))
print("max batch at 8k context on one 80 GB GPU, 8B in bf16:",
      "MHA", max_batch(16.06, 512, 8192), "GQA-8", max_batch(16.06, 128, 8192), "MQA", max_batch(16.06, 16, 8192))

# ---------- 3. latent attention: absorption is exact ----------
dm, nh, dhh, dc = 64, 4, 16, 12
Wdkv = rng.standard_normal((dm, dc)); Wuk = rng.standard_normal((nh, dc, dhh)); Wq_ = rng.standard_normal((nh, dm, dhh))
hs = rng.standard_normal((9, dm)); hq = rng.standard_normal(dm)
c = hs @ Wdkv                                              # cached latents (9, dc)
k_mat = np.einsum('tc,hcd->htd', c, Wuk)                   # materialised keys
q = np.einsum('m,hmd->hd', hq, Wq_)
s_mat = np.einsum('hd,htd->ht', q, k_mat)
q_abs = np.einsum('hd,hcd->hc', q, Wuk)                    # absorbed query, in latent space
s_abs = q_abs @ c.T
assert np.allclose(s_mat, s_abs); print("MLA absorption: scores identical  ✓")

# decode attention intensity, 16-bit cache (FLOPs per byte of cache read)
def intensity_gqa(nq, nkv, hd): return (4 * nq * hd) / (2 * nkv * hd * 2)
mla_int = (2 * 128 * (512 + 64) + 2 * 128 * 512) / ((512 + 64) * 2)
print(f"decode attention intensity: MHA {intensity_gqa(32,32,128):.0f}, GQA-8 {intensity_gqa(32,8,128):.0f}, "
      f"MQA {intensity_gqa(32,1,128):.0f}, MLA (128 heads, d_c=512, d_R=64) {mla_int:.0f} FLOP/B")

# ---------- 4. MHA -> GQA by mean pooling ----------
Wk_full = rng.standard_normal((32, 128, 128))
g = 4; Wk_gqa = Wk_full.reshape(8, g, 128, 128).mean(1)
print("mean-pooled GQA key heads:", Wk_gqa.shape, "parameters cut", Wk_full.size // Wk_gqa.size, "x")

# ---------- 5. sliding window and sinks ----------
W, S, T = 4096, 4, 32768
print(f"sliding window {W} + {S} sinks: cache at {T} tokens is {(W+S)/T:.1%} of the full cache")

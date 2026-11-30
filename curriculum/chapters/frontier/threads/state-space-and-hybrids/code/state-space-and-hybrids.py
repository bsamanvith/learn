# The recall problem, from scratch: how many key-value pairs can a fixed-size state hold, compared with
# attention, which keeps every pair? And what does a hybrid stack save in memory?
import numpy as np

# ---- Part 1: associative recall. n pairs (k_i, v_i), keys and values random unit vectors in R^d. Each
# model reads all pairs, then is queried with every key and must return its value; the answer counts as
# right when the output is closer (by dot product) to v_i than to any other stored value.
#   softmax attention: keeps all n pairs, output sum_i softmax(q.k_i / tau) v_i with tau = 0.05
#   linear attention:  a d x d state S = sum_i v_i k_i^T, output S q (no feature map, no normalisation)
#   delta rule:        S <- S + (v_i - S k_i) k_i^T, written pair by pair (DeltaNet with beta = 1)
rng = np.random.default_rng(0)
def unit(m, d): x = rng.normal(size=(m, d)); return x / np.linalg.norm(x, axis=1, keepdims=True)
def recall(n, d, model, trials=5):
    acc = []
    for _ in range(trials):
        K, V = unit(n, d), unit(n, d)
        if model == "softmax":
            W = np.exp((K @ K.T) / 0.05); W /= W.sum(1, keepdims=True); out = W @ V
        elif model == "linear":
            out = K @ (V.T @ K).T                               # row i is S k_i with S = V^T K
        else:
            S = np.zeros((d, d))
            for k, v in zip(K, V): S += np.outer(v - S @ k, k)
            out = K @ S.T
        acc.append(np.mean(np.argmax(out @ V.T, axis=1) == np.arange(n)))
    return np.mean(acc)
ns = [8, 16, 32, 64, 128, 256, 512]
print("recall accuracy (fraction of keys whose value is retrieved), mean of 5 trials")
print("   d  model    " + "".join(f"{n:>7d}" for n in ns))
for d in [16, 64, 256]:
    for model in ["softmax", "linear", "delta"]:
        print(f"{d:4d}  {model:8s} " + "".join(f"{recall(n, d, model):7.2f}" for n in ns))

# Where the errors fall: accuracy on the oldest and the newest quarter of the pairs (d = 64, 20 trials).
# The additive state is equally noisy everywhere; the delta rule overwrites, so it forgets the oldest.
for n in [64, 128, 256]:
    hits = {"linear": np.zeros(n), "delta": np.zeros(n)}
    for _ in range(20):
        K, V = unit(n, 64), unit(n, 64)
        hits["linear"] += np.argmax((K @ (V.T @ K).T) @ V.T, axis=1) == np.arange(n)
        S = np.zeros((64, 64))
        for k, v in zip(K, V): S += np.outer(v - S @ k, k)
        hits["delta"] += np.argmax((K @ S.T) @ V.T, axis=1) == np.arange(n)
    q = n // 4
    print(f"  n = {n:3d}: " + "; ".join(f"{m} oldest {h[:q].mean() / 20:.2f}, newest {h[-q:].mean() / 20:.2f}" for m, h in hits.items()))

# ---- Part 2: why the linear state fails gradually. With S = sum_i v_i k_i^T, the readout for key k_j is
# v_j + sum_{i != j} (k_i . k_j) v_i: the wanted value plus n - 1 crosstalk terms, each of size about
# 1/sqrt(d). Their total has norm about sqrt((n - 1)/d), so the signal-to-noise ratio is about sqrt(d/n).
for d in [64, 256]:
    for n in [16, 64, 256]:
        K, V = unit(n, d), unit(n, d)
        noise = (K @ (V.T @ K).T) - V
        print(f"d = {d:3d}, n = {n:3d}: crosstalk norm {np.linalg.norm(noise, axis=1).mean():.3f}, sqrt((n - 1)/d) = {np.sqrt((n - 1) / d):.3f}")

# ---- Part 3: memory for one sequence at inference. A 32-layer model with model width 4,096, 8 key-value
# heads of size 128 in attention layers (grouped-query attention), 16-bit numbers. An attention layer
# caches 2 x 8 x 128 numbers per token; an SSM layer keeps a fixed state, here 16 x 2 x 4,096 numbers
# (state size 16 per channel, expanded width 8,192, as in Mamba), whatever the length.
L, kv, ssm_state, bytes_ = 32, 2 * 8 * 128, 16 * 2 * 4096, 2
print("memory per sequence (GB) for the attention cache plus SSM states")
for T in [4096, 32768, 262144, 1048576]:
    row = []
    for name, n_attn in [("all attention", 32), ("1 in 8 attention", 4), ("all SSM", 0)]:
        gb = (n_attn * kv * T + (L - n_attn) * ssm_state) * bytes_ / 1e9
        row.append(f"{name} {gb:7.3f}")
    print(f"  T = {T:8d}: " + "; ".join(row))

# recall accuracy (fraction of keys whose value is retrieved), mean of 5 trials
#    d  model          8     16     32     64    128    256    512
#   16  softmax     1.00   1.00   1.00   1.00   1.00   1.00   1.00
#   16  linear      1.00   0.90   0.65   0.32   0.11   0.02   0.01
#   16  delta       0.90   0.65   0.39   0.20   0.10   0.04   0.02
#   64  softmax     1.00   1.00   1.00   1.00   1.00   1.00   1.00
#   64  linear      1.00   1.00   1.00   1.00   0.97   0.76   0.32
#   64  delta       1.00   1.00   0.98   0.88   0.56   0.26   0.13
#  256  softmax     1.00   1.00   1.00   1.00   1.00   1.00   1.00
#  256  linear      1.00   1.00   1.00   1.00   1.00   1.00   1.00
#  256  delta       1.00   1.00   1.00   1.00   1.00   1.00   0.77
#   n =  64: linear oldest 1.00, newest 1.00; delta oldest 0.68, newest 1.00
#   n = 128: linear oldest 0.99, newest 0.97; delta oldest 0.07, newest 1.00
#   n = 256: linear oldest 0.77, newest 0.76; delta oldest 0.00, newest 0.88
# d =  64, n =  16: crosstalk norm 0.481, sqrt((n - 1)/d) = 0.484
# d =  64, n =  64: crosstalk norm 1.018, sqrt((n - 1)/d) = 0.992
# d =  64, n = 256: crosstalk norm 1.972, sqrt((n - 1)/d) = 1.996
# d = 256, n =  16: crosstalk norm 0.236, sqrt((n - 1)/d) = 0.242
# d = 256, n =  64: crosstalk norm 0.491, sqrt((n - 1)/d) = 0.496
# d = 256, n = 256: crosstalk norm 0.996, sqrt((n - 1)/d) = 0.998
# memory per sequence (GB) for the attention cache plus SSM states
#   T =     4096: all attention   0.537; 1 in 8 attention   0.074; all SSM   0.008
#   T =    32768: all attention   4.295; 1 in 8 attention   0.544; all SSM   0.008
#   T =   262144: all attention  34.360; 1 in 8 attention   4.302; all SSM   0.008
#   T =  1048576: all attention 137.439; 1 in 8 attention  17.187; all SSM   0.008

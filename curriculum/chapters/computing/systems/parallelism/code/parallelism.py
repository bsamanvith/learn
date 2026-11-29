import numpy as np
rng = np.random.default_rng(0)

# 1. Ring all-reduce: reduce-scatter then all-gather, each worker talking only to its right neighbour
def ring_allreduce(xs):
    p = len(xs); chunks = [np.array_split(x.copy(), p) for x in xs]; sent = 0
    for step in range(p - 1):                     # reduce-scatter: after it, worker r owns the sum of chunk r+1
        msgs = [(r, (r - step) % p, chunks[r][(r - step) % p].copy()) for r in range(p)]
        for r, c, data in msgs:
            chunks[(r + 1) % p][c] += data; sent += data.size
    for step in range(p - 1):                     # all-gather: pass the finished chunks around the ring
        msgs = [(r, (r + 1 - step) % p, chunks[r][(r + 1 - step) % p].copy()) for r in range(p)]
        for r, c, data in msgs:
            chunks[(r + 1) % p][c] = data; sent += data.size
    return [np.concatenate(c) for c in chunks], sent / p
N = 1_000_000
for p in [2, 4, 8, 64]:
    xs = [rng.standard_normal(N) for _ in range(p)]
    out, per_worker = ring_allreduce(xs)
    ok = all(np.allclose(o, sum(xs)) for o in out)
    print(f"p = {p:2d}: correct {ok}, each worker sends {per_worker/N:.3f} N (2(p-1)/p = {2*(p-1)/p:.3f}); a central server would receive {p-1} N")

# 2. Tensor parallelism (Megatron MLP): split A by columns and B by rows; one all-reduce at the end
X, A, B = rng.standard_normal((8, 64)), rng.standard_normal((64, 256)), rng.standard_normal((256, 64))
gelu = lambda z: 0.5 * z * (1 + np.tanh(0.7978845608 * (z + 0.044715 * z**3)))
for t in [2, 4]:
    parts = [gelu(X @ Ai) @ Bi for Ai, Bi in zip(np.split(A, t, axis=1), np.split(B, t, axis=0))]
    print(f"tensor-parallel MLP over {t} devices equals the full MLP: {np.allclose(sum(parts), gelu(X @ A) @ B)}")

# 3. Pipeline parallelism: simulate GPipe and 1F1B schedules; forward takes 1, backward 2
def simulate(p, m, schedule):
    orders = []
    for s in range(p):
        if schedule == "gpipe":
            orders.append([('F', i) for i in range(m)] + [('B', i) for i in range(m)])
        else:                                       # 1F1B: warm up, then alternate one forward, one backward
            w = min(p - s - 1, m); o = [('F', i) for i in range(w)]; f, b = w, 0
            while b < m:
                if f < m: o.append(('F', f)); f += 1
                o.append(('B', b)); b += 1
            orders.append(o)
    done, free, peak = {}, [0] * p, [0] * p
    pos = [0] * p; live = [0] * p
    while any(pos[s] < len(orders[s]) for s in range(p)):
        for s in range(p):
            if pos[s] == len(orders[s]): continue
            kind, i = orders[s][pos[s]]
            dep = [('F', s - 1, i)] if kind == 'F' and s > 0 else []
            if kind == 'B': dep = [('F', s, i)] + ([('B', s + 1, i)] if s < p - 1 else [])
            if all(d in done for d in dep):
                start = max([free[s]] + [done[d] for d in dep])
                free[s] = done[(kind, s, i)] = start + (1 if kind == 'F' else 2)
                live[s] += 1 if kind == 'F' else -1; peak[s] = max(peak[s], live[s]); pos[s] += 1
    T = max(free); ideal = 3 * m
    return T, 1 - ideal / T, max(peak)
p = 4
for m in [1, 4, 16, 64]:
    for sch in ["gpipe", "1f1b"]:
        T, bubble, act = simulate(p, m, sch)
        print(f"p = {p}, m = {m:2d}, {sch:5s}: time {T:4d}, bubble {bubble:.1%} ((p-1)/(m+p-1) = {(p-1)/(m+p-1):.1%}), peak activations {act:2d} micro-batches")

# 4. Memory for a 70B model trained with Adam in mixed precision: 2 (bf16 params) + 2 (grads) + 12 (fp32 master, m, v) bytes/param
P, d = 70e9, 64
full = 16 * P
for name, b in [("data parallel", 16), ("ZeRO-1 (shard optimiser states)", 2 + 2 + 12 / d),
                ("ZeRO-2 (+ gradients)", 2 + (2 + 12) / d), ("ZeRO-3 / FSDP (+ parameters)", 16 / d)]:
    print(f"{name:32s} {P*b/1e9:7.1f} GB per GPU on {d} GPUs")

# p =  2: correct True, each worker sends 1.000 N (2(p-1)/p = 1.000); a central server would receive 1 N
# p =  4: correct True, each worker sends 1.500 N (2(p-1)/p = 1.500); a central server would receive 3 N
# p =  8: correct True, each worker sends 1.750 N (2(p-1)/p = 1.750); a central server would receive 7 N
# p = 64: correct True, each worker sends 1.969 N (2(p-1)/p = 1.969); a central server would receive 63 N
# tensor-parallel MLP over 2 devices equals the full MLP: True
# tensor-parallel MLP over 4 devices equals the full MLP: True
# p = 4, m =  1, gpipe: time   12, bubble 75.0% ((p-1)/(m+p-1) = 75.0%), peak activations  1 micro-batches
# p = 4, m =  1, 1f1b : time   12, bubble 75.0% ((p-1)/(m+p-1) = 75.0%), peak activations  1 micro-batches
# p = 4, m =  4, gpipe: time   21, bubble 42.9% ((p-1)/(m+p-1) = 42.9%), peak activations  4 micro-batches
# p = 4, m =  4, 1f1b : time   21, bubble 42.9% ((p-1)/(m+p-1) = 42.9%), peak activations  4 micro-batches
# p = 4, m = 16, gpipe: time   57, bubble 15.8% ((p-1)/(m+p-1) = 15.8%), peak activations 16 micro-batches
# p = 4, m = 16, 1f1b : time   57, bubble 15.8% ((p-1)/(m+p-1) = 15.8%), peak activations  4 micro-batches
# p = 4, m = 64, gpipe: time  201, bubble 4.5% ((p-1)/(m+p-1) = 4.5%), peak activations 64 micro-batches
# p = 4, m = 64, 1f1b : time  201, bubble 4.5% ((p-1)/(m+p-1) = 4.5%), peak activations  4 micro-batches
# data parallel                     1120.0 GB per GPU on 64 GPUs
# ZeRO-1 (shard optimiser states)    293.1 GB per GPU on 64 GPUs
# ZeRO-2 (+ gradients)               155.3 GB per GPU on 64 GPUs
# ZeRO-3 / FSDP (+ parameters)        17.5 GB per GPU on 64 GPUs

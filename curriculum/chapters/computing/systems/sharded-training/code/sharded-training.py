import numpy as np

# 1. Per-GPU memory of training a 70B model with Adam in mixed precision (16 bytes per parameter)
Psi = 70e9
def per_gpu(stage, Nd):
    w, g, o = 2 * Psi, 2 * Psi, 12 * Psi              # bf16 weights, bf16 grads, fp32 master + Adam m, v
    if stage >= 1: o /= Nd
    if stage >= 2: g /= Nd
    if stage >= 3: w /= Nd
    return (w + g + o) / 1e9
for Nd in [8, 64, 512]:
    print(f"70B, {Nd:3d} GPUs: " + ", ".join(f"stage {s} {per_gpu(s, Nd):7.1f} GB" for s in range(4)))

# 2. Activation memory per transformer layer (Korthikanti et al.): s b h (34 + 5 a s / h) bytes in bf16
def act_layer(s, b, h, a, flash=False): return s * b * h * (34 + (0 if flash else 5 * a * s / h))
s, b, h, a, L = 4096, 1, 8192, 64, 80                   # a 70B-shaped model, one 4096-token sequence
for flash in [False, True]:
    print(f"activations, {'FlashAttention' if flash else 'naive attention'}: {act_layer(s, b, h, a, flash) / 1e9:.2f} GB per layer, {L * act_layer(s, b, h, a, flash) / 1e9:.0f} GB for {L} layers")
print(f"full checkpointing keeps only each layer's input: {L * 2 * s * b * h / 1e9:.1f} GB, plus one layer's working set {act_layer(s, b, h, a, True) / 1e9:.2f} GB")

# 3. Collectives on a ring of p devices: simulate reduce-scatter then all-gather and check it is an all-reduce
def ring_reduce_scatter(x):
    p = len(x); chunks = [np.array_split(v.copy(), p) for v in x]; sent = 0
    for step in range(p - 1):
        msgs = [(i, (i - step) % p, chunks[i][(i - step) % p].copy()) for i in range(p)]
        for i, c, m in msgs: chunks[(i + 1) % p][c] += m; sent += m.size
    return [chunks[i][(i + 1) % p] for i in range(p)], sent
def ring_all_gather(parts):
    p = len(parts); have = [{(i + 1) % p: parts[i]} for i in range(p)]; sent = 0
    for step in range(p - 1):
        msgs = [(i, (i + 1 - step) % p, have[i][(i + 1 - step) % p]) for i in range(p)]
        for i, c, m in msgs: have[(i + 1) % p][c] = m; sent += m.size
    return [np.concatenate([have[i][c] for c in range(p)]) for i in range(p)], sent
rng = np.random.default_rng(0)
p, N = 8, 1000
x = [rng.standard_normal(N) for _ in range(p)]
parts, s1 = ring_reduce_scatter(x)
full, s2 = ring_all_gather(parts)
print(f"ring of {p}: reduce-scatter sends {s1 // p} numbers per device, all-gather {s2 // p}, together {(s1 + s2) // p} = 2(p-1)N/p = {2 * (p - 1) * N // p}; result equals the sum: {all(np.allclose(f, sum(x)) for f in full)}")

# 4. Time of collectives in the alpha-beta model: t = (p - 1) alpha + (p - 1)/p * bytes / bandwidth
def t_ag(bytes_, p, bw, alpha=10e-6): return (p - 1) * alpha + (p - 1) / p * bytes_ / bw
for name, bw in [("NVLink, 450 GB/s per direction", 450e9), ("InfiniBand, 50 GB/s per GPU", 50e9)]:
    for p in [8, 64]:
        print(f"  {name}, p = {p:2d}: all-gather of 7B bf16 weights {t_ag(14e9, p, bw) * 1e3:6.1f} ms, all-reduce of gradients {2 * t_ag(14e9, p, bw) * 1e3:6.1f} ms")

# 5. Communication volume per step, in multiples of the parameter count, per device
for name, v in [("data parallel (all-reduce grads)", 2), ("ZeRO-1 / ZeRO-2 (reduce-scatter grads, all-gather weights)", 2), ("ZeRO-3 / FSDP (all-gather fwd, all-gather bwd, reduce-scatter)", 3)]:
    print(f"  {name}: {v} x params")

# 6. An FSDP step: one compute stream and one communication stream (first in, first out).
#    Without prefetch, unit u's all-gather is issued only when unit u-1 finishes computing.
#    With prefetch, it is issued when unit u-1 starts, so at most two units are ever gathered at once.
def fsdp_step(U, cf, ag, rs, prefetch):
    comm, comp = 0.0, 0.0
    def run_comm(issue, dur):
        nonlocal comm
        comm = max(comm, issue) + dur
        return comm
    for phase, work in [("forward", cf), ("backward", 2 * cf)]:
        ready = run_comm(comp, ag)                       # gather the first unit of the pass
        for u in range(U):
            start = max(comp, ready)
            if prefetch and u + 1 < U: ready = run_comm(start, ag)     # gather the next unit while this one computes
            comp = start + work
            if phase == "backward": run_comm(comp, rs)  # reduce-scatter this unit's gradients
            if not prefetch and u + 1 < U: ready = run_comm(comp, ag)
    return max(comm, comp)
U, cf = 80, 2.0e-3                                      # 80 units (layers), 2 ms of forward compute each
for ag in [0.5e-3, 1.5e-3, 3.0e-3]:
    base = 3 * U * cf
    for pf in [False, True]:
        t = fsdp_step(U, cf, ag, ag, pf)
        print(f"  all-gather {ag*1e3:.1f} ms per unit, {'prefetch' if pf else 'no overlap'}: step {t*1e3:6.1f} ms, compute {base*1e3:.0f} ms, {100 * (t - base) / t:4.1f}% exposed communication")

# 7. Checkpointing every k-th of n layers: memory n/k + k layer-inputs, one extra forward pass
n = 80
mem = {k: n / k + k for k in range(1, n + 1)}
kbest = min(mem, key=mem.get)
print(f"checkpointing {n} layers: no checkpoints {n} units; every k: n/k + k, best k = {kbest} with {mem[kbest]:.1f} units (2 sqrt(n) = {2 * np.sqrt(n):.1f}); cost: one extra forward, about {100/3:.0f}% more compute")

# 70B,   8 GPUs: stage 0  1120.0 GB, stage 1   385.0 GB, stage 2   262.5 GB, stage 3   140.0 GB
# 70B,  64 GPUs: stage 0  1120.0 GB, stage 1   293.1 GB, stage 2   155.3 GB, stage 3    17.5 GB
# 70B, 512 GPUs: stage 0  1120.0 GB, stage 1   281.6 GB, stage 2   141.9 GB, stage 3     2.2 GB
# activations, naive attention: 6.51 GB per layer, 521 GB for 80 layers
# activations, FlashAttention: 1.14 GB per layer, 91 GB for 80 layers
# full checkpointing keeps only each layer's input: 5.4 GB, plus one layer's working set 1.14 GB
# ring of 8: reduce-scatter sends 875 numbers per device, all-gather 875, together 1750 = 2(p-1)N/p = 1750; result equals the sum: True
#   NVLink, 450 GB/s per direction, p =  8: all-gather of 7B bf16 weights   27.3 ms, all-reduce of gradients   54.6 ms
#   NVLink, 450 GB/s per direction, p = 64: all-gather of 7B bf16 weights   31.3 ms, all-reduce of gradients   62.5 ms
#   InfiniBand, 50 GB/s per GPU, p =  8: all-gather of 7B bf16 weights  245.1 ms, all-reduce of gradients  490.1 ms
#   InfiniBand, 50 GB/s per GPU, p = 64: all-gather of 7B bf16 weights  276.3 ms, all-reduce of gradients  552.5 ms
#   data parallel (all-reduce grads): 2 x params
#   ZeRO-1 / ZeRO-2 (reduce-scatter grads, all-gather weights): 2 x params
#   ZeRO-3 / FSDP (all-gather fwd, all-gather bwd, reduce-scatter): 3 x params
#   all-gather 0.5 ms per unit, no overlap: step  600.0 ms, compute 480 ms, 20.0% exposed communication
#   all-gather 0.5 ms per unit, prefetch: step  481.5 ms, compute 480 ms,  0.3% exposed communication
#   all-gather 1.5 ms per unit, no overlap: step  840.0 ms, compute 480 ms, 42.9% exposed communication
#   all-gather 1.5 ms per unit, prefetch: step  484.5 ms, compute 480 ms,  0.9% exposed communication
#   all-gather 3.0 ms per unit, no overlap: step 1200.0 ms, compute 480 ms, 60.0% exposed communication
#   all-gather 3.0 ms per unit, prefetch: step  724.0 ms, compute 480 ms, 33.7% exposed communication
# checkpointing 80 layers: no checkpoints 80 units; every k: n/k + k, best k = 9 with 17.9 units (2 sqrt(n) = 17.9); cost: one extra forward, about 33% more compute

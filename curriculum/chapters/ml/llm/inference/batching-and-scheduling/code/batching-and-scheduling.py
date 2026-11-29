"""Batching and scheduling: every number in the chapter, recomputed.

Cost model as in the inference-pipeline chapter (8B model, H100): a step takes
max(FLOPs / peak, bytes / bandwidth). We check:
1. static batching's utilisation 1/H_B for exponential output lengths (theory and simulation);
2. the token budget that keeps a mixed prefill+decode iteration balanced (chunked prefill);
3. the batch limits from a TPOT target and from memory;
4. Little's law and the M/M/1 waiting time, by simulation;
5. a discrete-event simulation of a continuous-batching server under Poisson load.
Run: python code/batching-and-scheduling.py
"""
import numpy as np
rng = np.random.default_rng(1)
PEAK, BW, NM, KV = 989e12, 3.35e12, 7.505e9, 131072
W = 2 * NM                                   # 16-bit matmul weights, bytes

print("1. static batching")
for B in (8, 32, 128):
    H = sum(1 / k for k in range(1, B + 1))
    L = rng.exponential(200, (20000, B))
    sim = L.mean() / L.max(1).mean()
    print(f"  B={B}: theory 1/H_B = {1/H:.3f}, simulated utilisation {sim:.3f}")
L = rng.integers(1, 1001, (20000, 32)); print(f"  uniform lengths 1..1000, B=32: utilisation {L.mean()/L.max(1).mean():.3f} (theory (n+1)/2 / (nB/(B+1)) ~ {(B:=32) and 0.5*33/32:.3f})")

print("2. chunked prefill token budget")
for bits in (16, 8, 4):
    Wb = NM * bits / 8
    budget = PEAK * Wb / (2 * NM * BW)
    print(f"  {bits}-bit weights: tokens per iteration at the ridge = {budget:.0f}")
# a 2,000-token prefill in one step stalls 64 decodes:
pre = max(2 * NM * (2000 + 64) / PEAK, (W + 64 * 2048 * KV) / BW)
dec = max(2 * NM * 64 / PEAK, (W + 64 * 2048 * KV) / BW)
print(f"  iteration with a 2,000-token prefill + 64 decodes: {pre*1e3:.1f} ms, vs a pure decode step {dec*1e3:.1f} ms")
ch = max(2 * NM * (256 + 64) / PEAK, (W + 64 * 2048 * KV) / BW)
print(f"  with a 256-token chunk instead: {ch*1e3:.1f} ms per iteration, prefill done in {int(np.ceil(2000/256))} iterations")

print("3. batch limits")
t = 2048; a = W / BW; b = t * KV / BW
for slo in (0.02, 0.05):
    print(f"  TPOT target {slo*1e3:.0f} ms at context {t}: B <= {(slo - a) / b:.0f}")
free = 80e9 - 16.06e9 - 5e9
print(f"  memory limit at context {t}: B <= {free // (t * KV):.0f}; step time there {(a + (free // (t*KV)) * b)*1e3:.1f} ms")

print("4. Little's law and M/M/1")
lam, mu, n = 0.8, 1.0, 400000
arr = np.cumsum(rng.exponential(1 / lam, n)); svc = rng.exponential(1 / mu, n)
start = np.empty(n); done = np.empty(n); free_at = 0.0
for i in range(n):
    start[i] = max(arr[i], free_at); done[i] = start[i] + svc[i]; free_at = done[i]
Wt = (done - arr).mean(); T = done[-1]
# time-average number in system by sweeping events
ev = np.concatenate([np.stack([arr, np.ones(n)], 1), np.stack([done, -np.ones(n)], 1)]); ev = ev[ev[:, 0].argsort()]
Lavg = (np.cumsum(ev[:-1, 1]) * np.diff(ev[:, 0])).sum() / (ev[-1, 0] - ev[0, 0])
print(f"  rho=0.8: mean time in system {Wt:.3f} (theory 1/(mu-lam) = {1/(mu-lam):.3f}); L = {Lavg:.3f}, lam*W = {lam*Wt:.3f}")
for rho in (0.5, 0.8, 0.9, 0.95, 0.99): print(f"    rho={rho}: W/service = {1/(1-rho):.0f}")

print("5. continuous-batching server simulation")
def serve(rate, cap=64, P=1000, mean_out=200, T=300.0, seed=0):
    r = np.random.default_rng(seed); t, q, run, ttft, lat, toks = 0.0, [], [], [], [], 0
    nxt = r.exponential(1 / rate)
    while t < T:
        while nxt <= t: q.append([nxt, P, int(r.geometric(1 / mean_out)), None]); nxt += r.exponential(1 / rate)
        adm = []
        while q and len(run) + len(adm) < cap and sum(x[1] + x[2] for x in run + adm) * KV + KV * (q[0][1] + q[0][2]) < free: adm.append(q.pop(0))
        if not run and not adm: t = nxt; continue
        Fl = 2 * NM * (sum(x[1] for x in adm) + len(run)); By = W + sum(x[1] for x in run + adm) * KV
        t += max(Fl / PEAK, By / BW)
        for x in adm: x[3] = t; ttft.append(t - x[0]); x[1] += 1; x[2] -= 1
        for x in run: x[1] += 1; x[2] -= 1; toks += 1
        toks += len(adm); run += adm
        fin = [x for x in run if x[2] <= 0]; lat += [t - x[0] for x in fin]; run = [x for x in run if x[2] > 0]
    return np.mean(ttft), np.percentile(ttft, 90), toks / t
for rate in (2, 8, 16, 24, 28, 30, 32):
    m, p90, thr = serve(rate)
    print(f"  {rate:>2} req/s: mean TTFT {m*1e3:7.1f} ms, p90 {p90*1e3:8.1f} ms, throughput {thr:6.0f} tok/s")

print("6. disaggregation: shipping the KV cache")
for P in (1000, 8000):
    pre_t = 2 * NM * P / PEAK; kv = P * KV
    for name, bw in (("NVLink 450 GB/s", 450e9), ("400 Gb/s network", 50e9)):
        print(f"  P={P}: prefill {pre_t*1e3:.1f} ms, cache {kv/1e6:.0f} MB, transfer over {name} {kv/bw*1e3:.2f} ms ({kv/bw/pre_t:.0%} of prefill)")
print(f"  transfer/prefill ratio is P-independent: kappa*pi/(2*N*beta_net) = {KV*PEAK/(2*NM*50e9):.3f} at 50 GB/s")

import heapq, math
import numpy as np
rng = np.random.default_rng(0)

# 1. Dynamic batching. A batch of B requests takes a + b B seconds. Requests arrive at random (Poisson, rate lam).
#    Policy: when the server is free, take everything waiting, up to Bmax.
def simulate_batching(lam, a, b, Bmax, n=40000):
    t_arr = np.cumsum(rng.exponential(1 / lam, n))
    lat, sizes, free, i = np.empty(n), [], 0.0, 0
    while i < n:
        start = max(free, t_arr[i])
        j = min(np.searchsorted(t_arr, start, side="right"), i + Bmax)
        free = start + a + b * (j - i)
        lat[i:j] = free - t_arr[i:j]; sizes.append(j - i); i = j
    return lat[n // 10:], np.mean(sizes)
a, b = 5e-3, 0.5e-3                                        # 5 ms fixed cost per batch, 0.5 ms per request
print(f"capacity: {1/(a+b):.0f} req/s one at a time, {32/(a+32*b):.0f} req/s in batches of 32, at most {1/b:.0f} req/s with unbounded batches")
for lam in [100, 170, 500, 1000, 1400]:
    for Bmax in [1, 32]:
        if lam >= Bmax / (a + Bmax * b): print(f"  {lam:5d} req/s, max batch {Bmax:2d}: unstable, the queue grows without bound"); continue
        lat, mb = simulate_batching(lam, a, b, Bmax)
        pred = f", busy-server fixed point lam a / (1 - lam b) = {lam * a / (1 - lam * b):5.2f}" if Bmax > 1 and lam * a > 1 else ""
        print(f"  {lam:5d} req/s, max batch {Bmax:2d}: mean batch {mb:5.2f}{pred}, mean latency {lat.mean()*1e3:6.1f} ms, p99 {np.percentile(lat, 99)*1e3:6.1f} ms")

# 2. Capacity planning with the M/M/c queue (Erlang C): replicas needed to keep waiting short
def erlang_c(c, rho_total):                               # probability an arrival waits, offered load rho_total = lam / mu
    s = sum(rho_total ** k / math.factorial(k) for k in range(c))
    top = rho_total ** c / math.factorial(c) * c / (c - rho_total)
    return top / (s + top)
lam, mu = 200.0, 10.0                                     # 200 req/s, each replica serves 10 req/s
for c in [21, 22, 24, 26, 30]:
    C = erlang_c(c, lam / mu)
    p99w = max(0.0, math.log(C / 0.01) / (c * mu - lam))  # P(wait > t) = C exp(-(c mu - lam) t)
    print(f"  {c} replicas (utilisation {lam/(c*mu)*100:4.1f}%): P(wait) = {C:.3f}, mean wait {C/(c*mu-lam)*1e3:6.1f} ms, p99 wait {p99w*1e3:6.1f} ms")

# 3. Load balancing n servers: random, power of two choices, join the shortest queue. Exponential service, rate 1.
def balance(n, lam, policy, T=2000.0):
    q = np.zeros(n, int); t, events, area, maxq = 0.0, [], 0.0, 0
    heapq.heappush(events, (rng.exponential(1 / (lam * n)), -1))
    while events:
        t_new, srv = heapq.heappop(events)
        if t_new > T: break
        area += q.sum() * (t_new - t) if t > T / 4 else 0; t = t_new
        if srv < 0:                                       # an arrival
            if policy == "random": k = rng.integers(n)
            elif policy == "two choices": i, j = rng.integers(n, size=2); k = i if q[i] <= q[j] else j
            else: k = int(np.argmin(q))
            q[k] += 1
            if q[k] == 1: heapq.heappush(events, (t + rng.exponential(1), k))
            heapq.heappush(events, (t + rng.exponential(1 / (lam * n)), -1))
            if t > T / 4: maxq = max(maxq, q[k])
        else:
            q[srv] -= 1
            if q[srv] > 0: heapq.heappush(events, (t + rng.exponential(1), srv))
    return area / (T * 3 / 4) / n, maxq
n, lam = 100, 0.9
for pol in ["random", "two choices", "shortest queue"]:
    mq, mx = balance(n, lam, pol)
    print(f"  {pol:15s}: {mq:5.2f} jobs per server on average, mean time in system {mq/lam:5.2f} service times, longest queue seen {mx}")
print(f"  theory for large n: random 1/(1 - lam) = {1/(1-lam):.2f}, two choices sum of lam^(2^i - 2) = {sum(lam**(2**i - 2) for i in range(1, 12)):.2f}")
print("  fraction of servers with at least i jobs, random lam^i vs two choices lam^(2^i - 1):")
for i in range(1, 6): print(f"    i = {i}: {lam**i:.4f} vs {lam**(2**i - 1):.2e}")

# 4. Tail latency at scale: a request that fans out to many servers waits for the slowest
for k in [1, 10, 100]: print(f"  fan-out {k:3d}: P(some server exceeds its p99) = {1 - 0.99**k:.2f}")
x = rng.lognormal(np.log(10e-3), 0.3, (200000, 2)) * np.where(rng.random((200000, 2)) < 0.02, 10, 1)   # 10 ms median, 2% hit a 10x stall
p95 = np.percentile(x[:, 0], 95)
hedged = np.minimum(x[:, 0], p95 + x[:, 1])               # send a second copy if the first has not answered by p95
print(f"  hedged requests: p99 {np.percentile(x[:,0],99)*1e3:.1f} ms -> {np.percentile(hedged,99)*1e3:.1f} ms for {100*np.mean(x[:,0] > p95):.0f}% extra requests")

# 5. LLM requests: time to first token and time per output token for an 8B model on an H100
P, PEAK, BW = 8.03e9, 989e12, 3.35e12
for prompt in [500, 2000, 8000]:
    ttft = 2 * P * prompt / (0.5 * PEAK)                  # prefill is compute-bound; assume 50% of peak
    print(f"  prompt {prompt:5d} tokens: prefill {ttft*1e3:5.0f} ms of compute")
for B in [1, 32, 64]:
    tpot = (2 * P + B * 2048 * 131072) / BW               # read weights plus each sequence's 2k-token KV cache
    print(f"  decode batch {B:2d}, 2k context: {tpot*1e3:5.1f} ms per output token, {B/tpot:6.0f} tokens/s per GPU")

# capacity: 182 req/s one at a time, 1524 req/s in batches of 32, at most 2000 req/s with unbounded batches
#     100 req/s, max batch  1: mean batch  1.00, mean latency    8.9 ms, p99   27.3 ms
#     100 req/s, max batch 32: mean batch  1.13, mean latency    7.0 ms, p99   11.5 ms
#     170 req/s, max batch  1: mean batch  1.00, mean latency   50.6 ms, p99  210.3 ms
#     170 req/s, max batch 32: mean batch  1.35, mean latency    7.9 ms, p99   12.3 ms
#     500 req/s, max batch  1: unstable, the queue grows without bound
#     500 req/s, max batch 32: mean batch  3.38, busy-server fixed point lam a / (1 - lam b) =  3.33, mean latency   10.6 ms, p99   16.3 ms
#    1000 req/s, max batch  1: unstable, the queue grows without bound
#    1000 req/s, max batch 32: mean batch  9.65, busy-server fixed point lam a / (1 - lam b) = 10.00, mean latency   15.5 ms, p99   25.5 ms
#    1400 req/s, max batch  1: unstable, the queue grows without bound
#    1400 req/s, max batch 32: mean batch 23.98, busy-server fixed point lam a / (1 - lam b) = 23.33, mean latency   27.3 ms, p99   46.5 ms
#   21 replicas (utilisation 95.2%): P(wait) = 0.761, mean wait   76.1 ms, p99 wait  433.2 ms
#   22 replicas (utilisation 90.9%): P(wait) = 0.568, mean wait   28.4 ms, p99 wait  202.0 ms
#   24 replicas (utilisation 83.3%): P(wait) = 0.298, mean wait    7.5 ms, p99 wait   84.9 ms
#   26 replicas (utilisation 76.9%): P(wait) = 0.143, mean wait    2.4 ms, p99 wait   44.4 ms
#   30 replicas (utilisation 66.7%): P(wait) = 0.025, mean wait    0.2 ms, p99 wait    9.1 ms
#   random         :  9.31 jobs per server on average, mean time in system 10.34 service times, longest queue seen 62
#   two choices    :  2.33 jobs per server on average, mean time in system  2.59 service times, longest queue seen 7
#   shortest queue :  0.96 jobs per server on average, mean time in system  1.07 service times, longest queue seen 2
#   theory for large n: random 1/(1 - lam) = 10.00, two choices sum of lam^(2^i - 2) = 2.61
#   fraction of servers with at least i jobs, random lam^i vs two choices lam^(2^i - 1):
#     i = 1: 0.9000 vs 9.00e-01
#     i = 2: 0.8100 vs 7.29e-01
#     i = 3: 0.7290 vs 4.78e-01
#     i = 4: 0.6561 vs 2.06e-01
#     i = 5: 0.5905 vs 3.82e-02
#   fan-out   1: P(some server exceeds its p99) = 0.01
#   fan-out  10: P(some server exceeds its p99) = 0.10
#   fan-out 100: P(some server exceeds its p99) = 0.63
#   hedged requests: p99 99.4 ms -> 27.7 ms for 5% extra requests
#   prompt   500 tokens: prefill    16 ms of compute
#   prompt  2000 tokens: prefill    65 ms of compute
#   prompt  8000 tokens: prefill   260 ms of compute
#   decode batch  1, 2k context:   4.9 ms per output token,    205 tokens/s per GPU
#   decode batch 32, 2k context:   7.4 ms per output token,   4349 tokens/s per GPU
#   decode batch 64, 2k context:   9.9 ms per output token,   6450 tokens/s per GPU

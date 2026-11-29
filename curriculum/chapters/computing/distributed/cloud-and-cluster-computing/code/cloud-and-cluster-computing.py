import random, math

rng = random.Random(5)
# 1. The tail at scale: a request fans out to n servers and waits for all. Each is slow (1 s) with probability 1%.
for n in [1, 10, 100, 1000]:
    print(f"fan-out {n:>4}: P(request waits for a slow server) = {100 * (1 - 0.99 ** n):.3f}%")
# Hedged requests: if a reply hasn't come by the 95th percentile, send a second copy elsewhere and take the first.
lat = lambda: 1000.0 if rng.random() < 0.01 else rng.expovariate(1 / 10)          # ms
plain = sorted(max(lat() for _ in range(100)) for _ in range(4000))
def hedged():
    a = lat()
    return a if a <= 30 else min(a, 30 + lat())                                     # 30 ms ~ the 95th percentile
hedge = sorted(max(hedged() for _ in range(100)) for _ in range(4000))
pct = lambda xs, q: xs[int(q * len(xs))]
print(f"fan-out 100, median / p99 latency: plain {pct(plain, .5):.0f} / {pct(plain, .99):.0f} ms, hedged {pct(hedge, .5):.0f} / {pct(hedge, .99):.0f} ms")

# 2. Checkpointing a long job: checkpoint cost d = 5 min, mean time between failures M = 24 h.
#    Young's approximation for the best interval: tau = sqrt(2 d M).
d, M, work = 5.0, 24 * 60.0, 30 * 24 * 60.0                                         # minutes; 30 days of work
def run_time(tau, seed):
    r = random.Random(seed); t = done = 0.0; next_fail = r.expovariate(1 / M)
    while done < work:
        seg = min(tau, work - done)
        if t + seg + d <= next_fail: t += seg + d; done += seg                     # segment and checkpoint survive
        else: t = next_fail + 2.0; next_fail = t + r.expovariate(1 / M)          # lose the segment, 2 min to restart
    return t
young = math.sqrt(2 * d * M)
for tau in [20, 60, young, 300, 900]:
    mean = sum(run_time(tau, s) for s in range(40)) / 40
    print(f"checkpoint every {tau:>5.0f} min: finishes in {mean / work:.3f} x the failure-free work time")

# 3. Packing containers onto machines (bin packing): first-fit decreasing against the lower bound.
jobs = [round(rng.uniform(0.05, 0.6), 2) for _ in range(200)]                       # CPU fractions of a machine
def first_fit(items):
    bins = []
    for x in items:
        for i, b in enumerate(bins):
            if b + x <= 1: bins[i] += x; break
        else: bins.append(x)
    return len(bins)
print(f"200 jobs, total {sum(jobs):.1f} machines of CPU: first fit {first_fit(jobs)}, first-fit decreasing "
      f"{first_fit(sorted(jobs, reverse=True))}, lower bound {math.ceil(sum(jobs))}")

# 4. Autoscaling: how many servers keep the mean queueing wait under 10 ms? M/M/c with the Erlang C formula.
def erlang_c(c, a):                     # probability an arriving request waits; a = offered load in servers
    s = sum(a ** k / math.factorial(k) for k in range(c)); t = a ** c / math.factorial(c) * c / (c - a)
    return t / (s + t)
mu = 1 / 0.050                          # each server handles a request in 50 ms on average
for lam in [100, 400, 1600]:
    a = lam / mu; c = math.floor(a) + 1
    while erlang_c(c, a) / (c * mu - lam) > 0.010: c += 1
    print(f"{lam:>5} requests/s (load {a:.0f} servers): {c} servers keep the mean wait under 10 ms, utilisation {a / c:.0%}")

# 5. Durability: 3 full copies against a (6, 3) erasure code, each disk failing independently with probability p
#    before it is repaired. Data is lost if more pieces fail than the scheme tolerates.
p = 0.01
rep3 = p ** 3
rs = sum(math.comb(9, k) * p ** k * (1 - p) ** (9 - k) for k in range(4, 10))
print(f"loss probability per repair window: 3 replicas {rep3:.1e} at 3.0x storage; RS(6,3) {rs:.1e} at 1.5x storage")

# fan-out    1: P(request waits for a slow server) = 1.000%
# fan-out   10: P(request waits for a slow server) = 9.562%
# fan-out  100: P(request waits for a slow server) = 63.397%
# fan-out 1000: P(request waits for a slow server) = 99.996%
# fan-out 100, median / p99 latency: plain 1000 / 1000 ms, hedged 43 / 102 ms
# checkpoint every    20 min: finishes in 1.263 x the failure-free work time
# checkpoint every    60 min: finishes in 1.109 x the failure-free work time
# checkpoint every   120 min: finishes in 1.088 x the failure-free work time
# checkpoint every   300 min: finishes in 1.132 x the failure-free work time
# checkpoint every   900 min: finishes in 1.400 x the failure-free work time
# 200 jobs, total 61.7 machines of CPU: first fit 64, first-fit decreasing 63, lower bound 62
#   100 requests/s (load 5 servers): 7 servers keep the mean wait under 10 ms, utilisation 71%
#   400 requests/s (load 20 servers): 23 servers keep the mean wait under 10 ms, utilisation 87%
#  1600 requests/s (load 80 servers): 84 servers keep the mean wait under 10 ms, utilisation 95%
# loss probability per repair window: 3 replicas 1.0e-06 at 3.0x storage; RS(6,3) 1.2e-06 at 1.5x storage

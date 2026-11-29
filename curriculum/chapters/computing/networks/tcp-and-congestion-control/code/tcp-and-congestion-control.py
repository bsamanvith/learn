import math, random

# 1. Stop-and-wait vs a sliding window: throughput = window / RTT, capped by the link.
link, rtt, mss = 100e6, 0.08, 1460 * 8                     # 100 Mb/s, 80 ms, bits per segment
for w in [1, 10, 100, 685, 1000]:
    print(f"window {w:>4} segments: {min(w * mss / rtt, link) / 1e6:6.2f} Mb/s")

# 2. Go-back-N over a lossy channel, counted in segments sent.
def go_back_n(n, window, loss, seed=1):
    rng, base, sent = random.Random(seed), 0, 0
    while base < n:
        burst = range(base, min(base + window, n))
        sent += len(burst)
        lost = next((i for i in burst if rng.random() < loss), None)   # receiver discards everything after a loss
        base = lost if lost is not None else burst.stop
    return sent
for loss in [0.0, 0.01, 0.05]:
    s = go_back_n(10_000, 16, loss)
    print(f"go-back-N, window 16, loss {loss:.0%}: {s:,} segments sent for 10,000 delivered ({s / 10_000:.2f}x)")

# 3. AIMD: two flows share a link of capacity 100; each adds 1 per RTT and halves on loss.
x = [80.0, 10.0]
for t in range(400):
    if sum(x) > 100: x = [xi / 2 for xi in x]                  # both see the loss and halve
    else: x = [xi + 1 for xi in x]
print(f"AIMD from (80, 10) after 400 RTTs: ({x[0]:.1f}, {x[1]:.1f}), gap {abs(x[0] - x[1]):.3f}")

# 4. Slow start: cwnd doubles every RTT until the threshold, then grows by one.
cwnd, ssthresh, trace = 1, 64, []
for r in range(12):
    trace.append(cwnd); cwnd = cwnd * 2 if cwnd < ssthresh else cwnd + 1
print("cwnd per RTT:", trace)

# 5. The Mathis formula: steady-state Reno throughput with loss rate p.
for p in [1e-2, 1e-4, 1e-6]:
    print(f"loss {p:g}: throughput <= MSS/RTT * sqrt(3/2)/sqrt(p) = {1460 * 8 / rtt * math.sqrt(1.5 / p) / 1e6:8.2f} Mb/s")

# 6. Jain's fairness index rises under additive increase and is unchanged by multiplicative decrease.
J = lambda x: sum(x) ** 2 / (len(x) * sum(v * v for v in x))
x = [80.0, 10.0]
print(f"J(80, 10) = {J(x):.3f}; after +1 each: {J([v + 1 for v in x]):.3f}; after halving: {J([v / 2 for v in x]):.3f}")

# 7. Check the square-root law: a Reno-like window, one random loss process, measured in segments per RTT.
rng = random.Random(7)
for p in [1e-2, 1e-3, 1e-4]:
    w, sent, rtts = 10.0, 0, 0
    while sent < 2_000_000:
        n = int(w); sent += n; rtts += 1
        w = w / 2 if any(rng.random() < p for _ in range(n)) else w + 1
    print(f"p = {p:g}: simulated {sent / rtts:6.1f} segments/RTT, sqrt(3/(2p)) = {math.sqrt(1.5 / p):6.1f}")

# window    1 segments:   0.15 Mb/s
# window   10 segments:   1.46 Mb/s
# window  100 segments:  14.60 Mb/s
# window  685 segments: 100.00 Mb/s
# window 1000 segments: 100.00 Mb/s
# go-back-N, window 16, loss 0%: 10,000 segments sent for 10,000 delivered (1.00x)
# go-back-N, window 16, loss 1%: 10,914 segments sent for 10,000 delivered (1.09x)
# go-back-N, window 16, loss 5%: 15,609 segments sent for 10,000 delivered (1.56x)
# AIMD from (80, 10) after 400 RTTs: (28.0, 28.0), gap 0.001
# cwnd per RTT: [1, 2, 4, 8, 16, 32, 64, 65, 66, 67, 68, 69]
# loss 0.01: throughput <= MSS/RTT * sqrt(3/2)/sqrt(p) =     1.79 Mb/s
# loss 0.0001: throughput <= MSS/RTT * sqrt(3/2)/sqrt(p) =    17.88 Mb/s
# loss 1e-06: throughput <= MSS/RTT * sqrt(3/2)/sqrt(p) =   178.81 Mb/s
# J(80, 10) = 0.623; after +1 each: 0.633; after halving: 0.623
# p = 0.01: simulated   12.4 segments/RTT, sqrt(3/(2p)) =   12.2
# p = 0.001: simulated   40.0 segments/RTT, sqrt(3/(2p)) =   38.7
# p = 0.0001: simulated  125.7 segments/RTT, sqrt(3/(2p)) =  122.5

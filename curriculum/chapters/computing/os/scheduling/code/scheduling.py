import heapq, math, random

JOBS = [("A", 0, 8), ("B", 1, 4), ("C", 2, 9), ("D", 3, 5)]     # name, arrival, run time

def schedule(jobs, policy, q=2):
    """Simulate one CPU in unit time steps. Returns the timeline and per-job (first run, finish)."""
    left = [b for _, _, b in jobs]; first = [None] * len(jobs); done = [None] * len(jobs)
    t, queue, cur, used, arrived, line = 0, [], None, 0, set(), []
    def admit():
        for i, (_, a, _) in enumerate(jobs):
            if a <= t and i not in arrived: arrived.add(i); queue.append(i)
    admit()
    while None in done:
        if cur is None or policy == "stcf" or (policy == "rr" and used >= q):
            if cur is not None: queue.append(cur)              # preempted, back in line
            if not queue: t += 1; admit(); continue
            if policy in ("fifo", "rr"): cur = queue.pop(0)
            else: queue.sort(key=lambda i: (left[i], jobs[i][1])); cur = queue.pop(0)
            used = 0
        if first[cur] is None: first[cur] = t
        line.append(jobs[cur][0]); left[cur] -= 1; t += 1; used += 1; admit()
        if left[cur] == 0: done[cur] = t; cur = None
    turn = sum(d - a for d, (_, a, _) in zip(done, jobs)) / len(jobs)
    resp = sum(f - a for f, (_, a, _) in zip(first, jobs)) / len(jobs)
    return "".join(line), turn, resp

for p in ["fifo", "sjf", "stcf", "rr"]:
    line, turn, resp = schedule(JOBS, p)
    print(f"{p:4}  {line}  turnaround {turn:5.2f}  response {resp:4.2f}")

# Stride scheduling: deterministic proportional share. Tickets 3:2:1 -> CPU share 3:2:1.
def stride(tickets, slices):
    big = 10_000; heap = [(0, i) for i in range(len(tickets))]; got = [0] * len(tickets)
    for _ in range(slices):
        passv, i = heapq.heappop(heap); got[i] += 1
        heapq.heappush(heap, (passv + big // tickets[i], i))
    return got
print("stride, tickets 3:2:1, 60 slices ->", stride([3, 2, 1], 60))

# Lottery scheduling: the same shares, but only on average.
rng = random.Random(1); wins = [0, 0, 0]
for _ in range(60): wins[rng.choices(range(3), weights=[3, 2, 1])[0]] += 1
print("lottery, tickets 3:2:1, 60 slices ->", wins)

# M/M/1 queue: Poisson arrivals at rate lam, exponential service at rate 1.
def mm1(lam, n=200_000, seed=2):
    rng = random.Random(seed); t = free = total = 0.0
    for _ in range(n):
        t += rng.expovariate(lam)                  # arrival time
        start = max(t, free); free = start + rng.expovariate(1.0)
        total += free - t                          # time in system
    return total / n
for rho in [0.5, 0.8, 0.9, 0.95]:
    print(f"rho {rho}: simulated T = {mm1(rho):6.2f}, theory 1/(1-rho) = {1 / (1 - rho):6.2f}, "
          f"jobs in system L = lam*T = {rho * mm1(rho):5.2f} (theory {rho / (1 - rho):5.2f})")

# fifo  AAAAAAAABBBBCCCCCCCCCDDDDD  turnaround 15.25  response 8.75
# sjf   AAAAAAAABBBBDDDDDCCCCCCCCC  turnaround 14.25  response 7.75
# stcf  ABBBBDDDDDAAAAAAACCCCCCCCC  turnaround 13.00  response 4.25
# rr    AABBCCAADDBBCCAADDCCAADCCC  turnaround 19.25  response 2.00
# stride, tickets 3:2:1, 60 slices -> [30, 20, 10]
# lottery, tickets 3:2:1, 60 slices -> [33, 16, 11]
# rho 0.5: simulated T =   2.00, theory 1/(1-rho) =   2.00, jobs in system L = lam*T =  1.00 (theory  1.00)
# rho 0.8: simulated T =   4.94, theory 1/(1-rho) =   5.00, jobs in system L = lam*T =  3.95 (theory  4.00)
# rho 0.9: simulated T =   9.74, theory 1/(1-rho) =  10.00, jobs in system L = lam*T =  8.77 (theory  9.00)
# rho 0.95: simulated T =  18.87, theory 1/(1-rho) =  20.00, jobs in system L = lam*T = 17.92 (theory 19.00)

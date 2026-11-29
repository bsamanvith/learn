"""Amortised analysis: the counter, the multipop stack and the dynamic table, checked by brute force.

Run: python3 curriculum/chapters/computing/data-structures/amortised-analysis/sims/amortised.py
"""
import random

random.seed(7)

# 1. Binary counter: total flips for n increments equals 2n - popcount(n).
for n in (64, 1000, 12345):
    bits, flips = [0] * 20, 0
    for _ in range(n):
        i = 0
        while bits[i]:
            bits[i] = 0; i += 1; flips += 1
        bits[i] = 1; flips += 1
    print(f"counter, n = {n}: {flips} flips, 2n - s(n) = {2*n - bin(n).count('1')}")

# 2. Multipop stack: total cost <= 2 * pushes.
worst = 0
for _ in range(2000):
    s, cost, pushes = 0, 0, 0
    for _ in range(200):
        if random.random() < 0.7:
            s += 1; cost += 1; pushes += 1
        else:
            k = min(random.randint(1, 10), s); s -= k; cost += k
    worst = max(worst, cost / max(1, pushes))
print(f"multipop: worst total cost / pushes = {worst:.3f} (bound 2)")


# 3. The grow-at-full, shrink-at-quarter table, with Theorem 2's potential.
def phi(n, C):
    return 2 * n - C if 2 * n >= C else C / 2 - n


def run(ops, shrink_at=0.25):
    n, C, total, mx = 0, 1, 0, {"push": -1e9, "pop": -1e9}
    for op in ops:
        p0 = phi(n, C)
        if op == "push":
            c = 1
            if n == C:
                c += n; C *= 2
            n += 1
        else:
            if n == 0:
                continue
            n -= 1; c = 1
            if C > 1 and n < C * shrink_at and n > 0:
                C //= 2; c += n
        total += c
        mx[op] = max(mx[op], c + phi(n, C) - p0)
    return total, mx


worst = {"push": -1e9, "pop": -1e9}
for _ in range(3000):
    p = random.choice([0.3, 0.5, 0.55, 0.7])
    ops = ["push" if random.random() < p else "pop" for _ in range(400)]
    _, mx = run(ops)
    for k in worst: worst[k] = max(worst[k], mx[k])
print("quarter rule, largest amortised cost:", worst, "(Theorem 2: push 3, pop 2)")

# Adversary at the boundary: fill to 1024, then repeat push, pop, pop, push.
ops = ["push"] * 1024 + ["push", "pop", "pop", "push"] * 250
t_quarter, _ = run(ops, 0.25)
t_half, _ = run(ops, 0.5)
print(f"fill 1024 then 1000 boundary ops: quarter rule total {t_quarter}, half rule total {t_half}")
print(f"  per boundary op: quarter {(t_quarter - run(['push'] * 1024)[0]) / 1000:.1f}, half {(t_half - run(['push'] * 1024, 0.5)[0]) / 1000:.1f}")

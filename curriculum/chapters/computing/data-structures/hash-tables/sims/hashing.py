"""Hash tables: universal hashing, chaining and probing costs, checked by experiment.

Run: python3 curriculum/chapters/computing/data-structures/hash-tables/sims/hashing.py
"""
import math
import random

random.seed(5)

# 1. Carter-Wegman with p = 17, m = 6: every pair collides with probability <= 1/m.
p, m = 17, 6
fam = [(a, b) for a in range(1, p) for b in range(p)]
h = lambda a, b, k: ((a * k + b) % p) % m
worst = max(sum(h(a, b, x) == h(a, b, y) for a, b in fam) / len(fam) for x in range(p) for y in range(x + 1, p))
print(f"p = 17, m = 6: worst pair collision probability {worst:.4f} <= 1/m = {1/m:.4f}")
print("keys 5 and 11 collide for", sum(h(a, b, 5) == h(a, b, 11) for a, b in fam), "of", len(fam), "choices of (a, b); h_{3,4}:", h(3, 4, 5), h(3, 4, 11))

# 2. The table in section 4(b), measured with random hashing in M = 2^16 slots (linear probing averaged over 8 tables).
M = 1 << 16


def chaining(alpha):
    n = int(alpha * M); slots = [0] * M; succ = 0
    for _ in range(n):
        j = random.randrange(M); slots[j] += 1; succ += slots[j]   # appended at the end: position = new length
    return succ / n, sum(slots) / M


def probing(alpha, linear):
    n = int(alpha * M); T = [False] * M; succ = 0
    for _ in range(n):
        if linear:
            j, c = random.randrange(M), 1
            while T[j]: j = (j + 1) % M; c += 1
        else:                                   # uniform probing: random slots until an empty one
            c = 1; j = random.randrange(M)
            while T[j]: j = random.randrange(M); c += 1
        T[j] = True; succ += c
    if linear:
        uns, run = 0, 0                         # unsuccessful cost from each start = length of run ahead + 1
        k = T.index(False)
        for i in range(M):
            j = (k - i) % M
            run = run + 1 if T[j] else 0
            uns += run + 1
        uns /= M
    else:
        uns = 1 / (1 - alpha)                   # not measured: sampling with replacement differs slightly
    return succ / n, uns


print(f"{'alpha':>6} {'chain succ':>11} {'theory':>7} {'chain uns':>10} {'unif succ':>10} {'theory':>7} {'lin succ':>9} {'theory':>7} {'lin uns':>8} {'theory':>7}")
for a in (0.5, 0.75, 0.9):
    cs, cu = chaining(a)
    us, _ = probing(a, False)
    runs = [probing(a, True) for _ in range(8)]
    ls, lu = sum(r[0] for r in runs) / 8, sum(r[1] for r in runs) / 8
    print(f"{a:>6} {cs:>11.3f} {1 + a/2:>7.3f} {cu:>10.3f} {us:>10.3f} {math.log(1/(1-a))/a:>7.3f} {ls:>9.3f} {0.5*(1 + 1/(1-a)):>7.3f} {lu:>8.2f} {0.5*(1 + 1/(1-a)**2):>7.2f}")

# 3. Section 4(c): linear probing with h(k) = k mod 10.
T = [None] * 10
for k in (23, 43, 13, 27):
    j = k % 10
    while T[j] is not None: j = (j + 1) % 10
    T[j] = k
j, probes = 33 % 10, 1
while T[j] is not None: j = (j + 1) % 10; probes += 1
print("table:", T, "| unsuccessful search for 33 takes", probes, "probes")

# 4. A bad hash: k mod 1024 on 8-aligned keys.
keys = random.sample(range(0, 10**9, 8), 5000)
used = len({k % 1024 for k in keys})
print(f"k mod 1024 on 5000 multiples of 8 uses {used} of 1024 slots")

# 5. Maximum load with one and with two random choices, n = m.
for n in (10**4, 10**5):
    one = [0] * n; two = [0] * n
    for _ in range(n):
        one[random.randrange(n)] += 1
        a, b = random.randrange(n), random.randrange(n)
        two[a if two[a] <= two[b] else b] += 1
    print(f"n = m = {n}: max load one choice {max(one)} (ln n / ln ln n = {math.log(n)/math.log(math.log(n)):.1f}), two choices {max(two)} (ln ln n / ln 2 = {math.log(math.log(n))/math.log(2):.1f})")

# 6. Birthday: keys until a collision is more likely than not, m = 1000.
q, k = 1.0, 0
while q > 0.5:
    q *= (1000 - k) / 1000; k += 1
print("m = 1000: collision more likely than not after", k, "keys")

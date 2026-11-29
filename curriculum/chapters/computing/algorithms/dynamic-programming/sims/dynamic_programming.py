"""Dynamic programming: Fibonacci, edit distance, LCS, knapsack, coin change, LIS and Viterbi, with the numbers used in the text.

Run: python3 dynamic_programming.py
"""
import random, math, time
from functools import lru_cache

# ---------- 1. Fibonacci: exponential recursion against memoisation ----------
calls = 0
def fib_naive(n):
    global calls; calls += 1
    return n if n < 2 else fib_naive(n - 1) + fib_naive(n - 2)
t = time.perf_counter(); v = fib_naive(30); t1 = time.perf_counter() - t
@lru_cache(None)
def fib_memo(n): return n if n < 2 else fib_memo(n - 1) + fib_memo(n - 2)
assert fib_memo(30) == v
print(f"F(30) = {v}: naive recursion makes {calls:,} calls ({t1:.2f} s); memoised: {fib_memo.cache_info().currsize} distinct subproblems")

# ---------- 2. Edit distance (Levenshtein), with one optimal script ----------
def edit(a, b):
    m, n = len(a), len(b); D = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1): D[i][0] = i
    for j in range(n + 1): D[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            D[i][j] = min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] != b[j - 1]))
    ops, i, j = [], m, n
    while i or j:
        if i and j and D[i][j] == D[i - 1][j - 1] + (a[i - 1] != b[j - 1]):
            if a[i - 1] != b[j - 1]: ops.append(f"{a[i - 1]}->{b[j - 1]}")
            i -= 1; j -= 1
        elif i and D[i][j] == D[i - 1][j] + 1: ops.append(f"delete {a[i - 1]}"); i -= 1
        else: ops.append(f"insert {b[j - 1]}"); j -= 1
    return D, ops[::-1]
D, ops = edit("kitten", "sitting")
print("edit(kitten, sitting) =", D[-1][-1], ops)
for row in D: print("   ", " ".join(f"{x:2d}" for x in row))
for a, b in (("sunday", "saturday"), ("intention", "execution")): print(f"edit({a}, {b}) = {edit(a, b)[0][-1][-1]}")

# ---------- 3. LCS, and the Chvatal-Sankoff constant ----------
def lcs(a, b):
    prev = [0] * (len(b) + 1)
    for x in a:
        cur = [0]
        for j, y in enumerate(b): cur.append(prev[j] + 1 if x == y else max(prev[j + 1], cur[j]))
        prev = cur
    return prev[-1]
print("LCS(kitten, sitting) =", lcs("kitten", "sitting"), "; LCS(ABCBDAB, BDCABA) =", lcs("ABCBDAB", "BDCABA"))
r = random.Random(7); n = 2000
vals = [lcs([r.randrange(2) for _ in range(n)], [r.randrange(2) for _ in range(n)]) / n for _ in range(3)]
print(f"random binary strings, n = {n}: LCS/n = {', '.join(f'{x:.3f}' for x in vals)} (Chvatal-Sankoff constant ~ 0.8122)")

# ---------- 4. 0/1 knapsack ----------
items = [(1, 1), (3, 4), (4, 5), (5, 7)]; Wcap = 7
K = [[0] * (Wcap + 1) for _ in range(len(items) + 1)]
for i, (w, v) in enumerate(items, 1):
    for c in range(Wcap + 1):
        K[i][c] = max(K[i - 1][c], K[i - 1][c - w] + v if c >= w else -1)
take, c = [], Wcap
for i in range(len(items), 0, -1):
    if K[i][c] != K[i - 1][c]: take.append(i); c -= items[i - 1][0]
print("knapsack W=7:", K[-1][-1], "taking items", sorted(take))
for row in K: print("   ", " ".join(f"{x:2d}" for x in row))
# greedy by value density for comparison
dens = sorted(range(len(items)), key=lambda i: -items[i][1] / items[i][0]); cap, val = Wcap, 0
for i in dens:
    if items[i][0] <= cap: cap -= items[i][0]; val += items[i][1]
print("greedy by value/weight gets", val)

# ---------- 5. Coin change: DP against greedy ----------
def coins_dp(coins, amt):
    best = [0] + [math.inf] * amt
    for x in range(1, amt + 1): best[x] = min((best[x - c] + 1 for c in coins if c <= x), default=math.inf)
    return best
def coins_greedy(coins, amt):
    k = 0
    for c in sorted(coins, reverse=True): k += amt // c; amt %= c
    return k
b = coins_dp([1, 3, 4], 30)
bad = [x for x in range(31) if coins_greedy([1, 3, 4], x) > b[x]]
print("coins {1,3,4}: amount 6 needs", b[6], "coins, greedy uses", coins_greedy([1, 3, 4], 6), "; greedy fails for amounts", bad)
b = coins_dp([1, 5, 10, 25], 500)
print("coins {1,5,10,25}: greedy optimal for every amount up to 500:", all(coins_greedy([1, 5, 10, 25], x) == b[x] for x in range(501)))

# ---------- 6. Longest increasing subsequence: O(n^2) DP and O(n log n) patience ----------
import bisect
seq = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9]
L = [1] * len(seq)
for i in range(len(seq)):
    for j in range(i):
        if seq[j] < seq[i]: L[i] = max(L[i], L[j] + 1)
tails = []
for x in seq:
    k = bisect.bisect_left(tails, x)
    if k == len(tails): tails.append(x)
    else: tails[k] = x
print("LIS of", seq, ": DP", max(L), "patience", len(tails), "L =", L)

# ---------- 7. Viterbi on a two-state HMM ----------
states = ("Healthy", "Fever"); start = {"Healthy": 0.6, "Fever": 0.4}
trans = {"Healthy": {"Healthy": 0.7, "Fever": 0.3}, "Fever": {"Healthy": 0.4, "Fever": 0.6}}
emit = {"Healthy": {"normal": 0.5, "cold": 0.4, "dizzy": 0.1}, "Fever": {"normal": 0.1, "cold": 0.3, "dizzy": 0.6}}
obs = ("normal", "cold", "dizzy")
V = [{s: start[s] * emit[s][obs[0]] for s in states}]; back = [{}]
for o in obs[1:]:
    V.append({}); back.append({})
    for s in states:
        p, q = max((V[-2][q] * trans[q][s] * emit[s][o], q) for q in states)
        V[-1][s] = p; back[-1][s] = q
last = max(states, key=lambda s: V[-1][s]); path = [last]
for t in range(len(obs) - 1, 0, -1): path.append(back[t][path[-1]])
print("Viterbi table:", [{k: round(v, 5) for k, v in col.items()} for col in V])
print("most likely states:", path[::-1], "probability", round(V[-1][last], 5))
# brute force check
import itertools
bestp = max((start[p[0]] * emit[p[0]][obs[0]] * math.prod(trans[p[t - 1]][p[t]] * emit[p[t]][obs[t]] for t in range(1, 3)), p) for p in itertools.product(states, repeat=3))
print("brute force over 8 state sequences:", bestp)

# ---------- 8. Bellman's principle: shortest paths by value iteration on a small grid ----------
Wd, H = 5, 4; walls = {(1, 1), (2, 1), (3, 2)}; goal = (4, 0)
Vv = {(x, y): (0 if (x, y) == goal else math.inf) for x in range(Wd) for y in range(H) if (x, y) not in walls}
sweeps = 0
while True:
    sweeps += 1; changed = False
    for s in Vv:
        if s == goal: continue
        x, y = s; best = min((1 + Vv[n] for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if n in Vv), default=math.inf)
        if best < Vv[s]: Vv[s] = best; changed = True
    if not changed: break
print(f"value iteration on a 5x4 grid: converged after {sweeps} sweeps; V(0,3) = {Vv[(0, 3)]}")
for y in range(H): print("   ", " ".join(" #" if (x, y) in walls else f"{Vv[(x, y)]:2d}" for x in range(Wd)))

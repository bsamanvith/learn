"""Arrays, linked lists, stacks and queues: the text's claims, checked.

Run: python3 curriculum/chapters/computing/data-structures/arrays-and-lists/sims/arrays_and_lists.py
"""
import random
import sys
import time
import timeit
from collections import deque

import numpy as np


def grow_cost(n, rule):
    size, cap, copies = 0, 1, 0
    for _ in range(n):
        if size == cap:
            copies += size
            cap = cap * 2 if rule == "x2" else -(-cap * 3 // 2) if rule == "x1.5" else cap + 4
        size += 1
    return copies, n + copies, cap


print("9 appends, doubling: copies, total, final capacity =", grow_cost(9, "x2"), "(text: 15, 24, 16)")
for rule, r in (("x2", 2), ("x1.5", 1.5)):
    worst = max(grow_cost(n, rule)[1] / n for n in range(1, 5001))
    print(f"{rule}: worst total/n over n <= 5000 = {worst:.3f} (bound 1 + r/(r-1) = {1 + r/(r-1):.1f})")
print("+4 at n = 400: copies =", grow_cost(400, "+4")[0], "(about n^2/8 = 20000); doubling:", grow_cost(400, "x2")[0])

# CPython's actual list capacities.
lst, last, caps = [], sys.getsizeof([]), []
for i in range(80):
    lst.append(i)
    s = sys.getsizeof(lst)
    if s != last:
        caps.append((s - sys.getsizeof([])) // 8); last = s
print("CPython list capacities:", caps)

# The hook: append versus insert at the front, on a million items.
setup = "l = list(range(10**6)); from collections import deque; d = deque(l)"
a = timeit.timeit("l.append(1)", setup, number=20000) / 20000
f = timeit.timeit("l.insert(0, 1)", setup, number=200) / 200
dq = timeit.timeit("d.appendleft(1)", setup, number=20000) / 20000
print(f"append {a*1e9:.0f} ns, insert(0, x) {f*1e6:.0f} µs ({f/a:,.0f} times slower), deque.appendleft {dq*1e9:.0f} ns")

# Locality: sum a contiguous array versus walk a linked list laid out in a random order.
n = 2_000_000
vals = np.random.default_rng(0).random(n)
order = np.random.default_rng(1).permutation(n)
nxt = np.empty(n, dtype=np.int64); nxt[order[:-1]] = order[1:]; nxt[order[-1]] = -1
t = time.perf_counter(); s1 = float(vals.sum()); ta = time.perf_counter() - t
seq = np.arange(1, n + 1); seq[-1] = -1
def walk(nx, start):
    tot, i, nx, v = 0.0, start, nx.tolist(), vals.tolist()
    while i != -1:
        tot += v[i]; i = nx[i]
    return tot
t = time.perf_counter(); walk(seq, 0); ts = time.perf_counter() - t
t = time.perf_counter(); s2 = walk(nxt, int(order[0])); tr = time.perf_counter() - t
print(f"NumPy sum {ta*1e3:.1f} ms; pointer walk in memory order {ts*1e3:.0f} ms; pointer walk in shuffled order {tr*1e3:.0f} ms (same sum: {abs(s1 - s2) < 1e-6})")


def balanced(s):
    pairs, st = {")": "(", "]": "[", "}": "{"}, []
    for ch in s:
        if ch in "([{": st.append(ch)
        elif ch in pairs:
            if not st or st.pop() != pairs[ch]: return False
    return not st


for s in ("([]{()})", "([)]", "{([])[]}", "((", ""):
    print(f"balanced({s!r}) = {balanced(s)}")


def floyd(f, x0):
    t, h = f(x0), f(f(x0))
    while t != h:
        t, h = f(t), f(f(h))
    mu, t = 0, x0
    while t != h:
        t, h = f(t), f(h); mu += 1
    lam, h = 1, f(t)
    while t != h:
        h = f(h); lam += 1
    return mu, lam


def brute(f, x0):
    seen, x, i = {}, x0, 0
    while x not in seen:
        seen[x] = i; x = f(x); i += 1
    return seen[x], i - seen[x]


rng = random.Random(3); ok = True
for _ in range(500):
    m = rng.randint(1, 300); tab = [rng.randrange(m) for _ in range(m)]; x0 = rng.randrange(m)
    ok &= floyd(tab.__getitem__, x0) == brute(tab.__getitem__, x0)
print("Floyd's (mu, lambda) equals brute force on 500 random functions:", ok)

# Ring buffer example from section 4(d).
buf, head, size, C = [None] * 4, 0, 0, 4
def push(x):
    global size
    buf[(head + size) % C] = x; size += 1
def pop():
    global head, size
    x = buf[head]; buf[head] = None; head = (head + 1) % C; size -= 1; return x
for x in (1, 2, 3): push(x)
pop(); pop(); push(4); push(5)
print("ring buffer:", buf, "head", head, "size", size, "(text: [5, None, 3, 4], head 2, size 3)")

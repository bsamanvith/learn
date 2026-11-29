"""Greedy algorithms: interval scheduling, lateness, Huffman codes and matroids, checked against brute force.

Run: python3 greedy.py
"""
import heapq, itertools, math, random

# ---------- 1. Interval scheduling: four rules against the optimum ----------
def greedy(iv, rule):
    alive = list(range(len(iv))); chosen = []
    while alive:
        if rule == "finish": p = min(alive, key=lambda i: iv[i][1])
        elif rule == "start": p = min(alive, key=lambda i: iv[i][0])
        elif rule == "short": p = min(alive, key=lambda i: iv[i][1] - iv[i][0])
        else: p = min(alive, key=lambda i: sum(1 for j in alive if j != i and iv[j][0] < iv[i][1] and iv[i][0] < iv[j][1]))
        chosen.append(p); alive = [j for j in alive if j != p and not (iv[j][0] < iv[p][1] and iv[p][0] < iv[j][1])]
    return chosen
def opt(iv):
    best = 0
    for r in range(len(iv), 0, -1):
        for S in itertools.combinations(range(len(iv)), r):
            s = sorted(S, key=lambda i: iv[i][0])
            if all(iv[s[k]][1] <= iv[s[k + 1]][0] for k in range(len(s) - 1)): return r
    return 0
rng = random.Random(1); wins = {r: 0 for r in ("finish", "start", "short", "conflict")}; trials = 300
for _ in range(trials):
    iv = []
    for _ in range(10): s = rng.uniform(0, 20); iv.append((s, s + rng.uniform(0.5, 6)))
    o = opt(iv)
    for r in wins: wins[r] += len(greedy(iv, r)) == o
print("random sets of 10 intervals: how often each rule is optimal, out of", trials, wins)
traps = {"start": [(0, 10), (1, 3), (4, 6), (7, 9), (11, 13)], "short": [(0, 5), (6, 11), (4, 7), (12, 14)],
         "conflict": [(0, 2), (3, 5), (6, 8), (9, 11), (4.5, 6.5)] + [(1.5, 3.5)] * 3 + [(7.5, 9.5)] * 3}
for r, iv in traps.items():
    print(f"counterexample for '{r}': rule picks {len(greedy(iv, r))}, earliest finish picks {len(greedy(iv, 'finish'))}, optimum {opt(iv)}")

# ---------- 2. Minimising maximum lateness: earliest deadline first ----------
jobs = [(3, 6), (2, 8), (1, 9), (4, 9), (3, 14), (2, 15)]   # (length, deadline)
def lateness(order):
    t = L = 0
    for i in order: t += jobs[i][0]; L = max(L, t - jobs[i][1])
    return L
edf = sorted(range(len(jobs)), key=lambda i: jobs[i][1])
best = min(itertools.permutations(range(len(jobs))), key=lateness)
print("earliest deadline first:", [jobs[i] for i in edf], "max lateness", lateness(edf), "; best of all 720 orders:", lateness(best))
spt = sorted(range(len(jobs)), key=lambda i: jobs[i][0])
print("shortest job first instead: max lateness", lateness(spt))

# ---------- 3. Huffman coding ----------
def huffman(freq):
    h = [(f, i, (s,)) for i, (s, f) in enumerate(freq.items())]; heapq.heapify(h); code = {s: "" for s in freq}; cnt = len(h); merges = []
    while len(h) > 1:
        f1, _, a = heapq.heappop(h); f2, _, b = heapq.heappop(h)
        for s in a: code[s] = "0" + code[s]
        for s in b: code[s] = "1" + code[s]
        merges.append((f1, f2)); heapq.heappush(h, (f1 + f2, cnt, a + b)); cnt += 1
    return code, merges
freq = {"a": 45, "b": 13, "c": 12, "d": 16, "e": 9, "f": 5}
code, merges = huffman(freq)
cost = sum(freq[s] * len(code[s]) for s in freq); total = sum(freq.values())
H = -sum(f / total * math.log2(f / total) for f in freq.values())
print("Huffman merges:", merges)
print("Huffman code:", code, f"; {cost / total:.2f} bits per symbol, fixed-length 3, entropy {H:.3f}")
# brute-force check: optimal prefix code lengths via Kraft over all length vectors up to 5
best = min((sum(freq[s] * L for s, L in zip(freq, Ls)), Ls) for Ls in itertools.product(range(1, 6), repeat=6) if sum(2.0 ** -L for L in Ls) <= 1)
print("best prefix code by brute force over Kraft-feasible lengths:", best[0] / total, "bits per symbol")
# English letter frequencies (approximate, per cent)
eng = dict(zip("etaoinshrdlcumwfgypbvkjxqz", [12.7, 9.1, 8.2, 7.5, 7.0, 6.7, 6.3, 6.1, 6.0, 4.3, 4.0, 2.8, 2.8, 2.4, 2.4, 2.2, 2.0, 2.0, 1.9, 1.5, 1.0, 0.8, 0.15, 0.15, 0.10, 0.07]))
c2, _ = huffman(eng); tot = sum(eng.values())
print(f"English letters: Huffman {sum(eng[s] * len(c2[s]) for s in eng) / tot:.3f} bits/letter, entropy {-sum(f / tot * math.log2(f / tot) for f in eng.values()):.3f}, fixed length 5")

# ---------- 4. Matroids: greedy works on forests, fails on matchings ----------
def greedy_max(elements, weight, independent):
    S = []
    for e in sorted(elements, key=weight, reverse=True):
        if independent(S + [e]): S.append(e)
    return S
def is_forest(edges):
    p = {}
    def f(x):
        while p.get(x, x) != x: x = p[x]
        return x
    for a, b, _ in edges:
        ra, rb = f(a), f(b)
        if ra == rb: return False
        p[ra] = rb
    return True
def is_matching(edges): vs = [v for a, b, _ in edges for v in (a, b)]; return len(vs) == len(set(vs))
g_ok = 0; m_ok = 0; trials = 300
for t in range(trials):
    r = random.Random(t); n = 6
    E = [(a, b, r.randint(1, 20)) for a in range(n) for b in range(a + 1, n) if r.random() < 0.6]
    w = lambda e: e[2]
    def brute(ind):
        bestw = 0
        for k in range(len(E) + 1):
            for S in itertools.combinations(E, k):
                if ind(list(S)): bestw = max(bestw, sum(e[2] for e in S))
        return bestw
    if len(E) > 11: E = E[:11]
    g_ok += sum(e[2] for e in greedy_max(E, w, is_forest)) == brute(is_forest)
    m_ok += sum(e[2] for e in greedy_max(E, w, is_matching)) == brute(is_matching)
print(f"random graphs, {trials} trials: greedy max-weight forest optimal {g_ok}/{trials}; greedy max-weight matching optimal {m_ok}/{trials}")
E = [("a", "b", 3), ("b", "c", 4), ("c", "d", 3)]
print("path a-b-c-d with weights 3, 4, 3: greedy matching", sum(e[2] for e in greedy_max(E, lambda e: e[2], is_matching)), "optimum 6")

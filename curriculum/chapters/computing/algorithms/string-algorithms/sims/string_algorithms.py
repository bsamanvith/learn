"""String algorithms: naive search against KMP, Rabin-Karp's rolling hash, alignment, and regex matching
by backtracking against Thompson's NFA simulation.

Run: python3 string_algorithms.py
"""
import random

# ---------- 1. Exact matching: naive against Knuth-Morris-Pratt ----------
def failure(P):
    F = [0] * len(P); k = 0
    for q in range(1, len(P)):
        while k > 0 and P[k] != P[q]: k = F[k - 1]
        if P[k] == P[q]: k += 1
        F[q] = k
    return F
def naive(T, P):
    comps, hits = 0, []
    for s in range(len(T) - len(P) + 1):
        for j in range(len(P)):
            comps += 1
            if T[s + j] != P[j]: break
        else: hits.append(s)
    return comps, hits
def kmp(T, P):
    F = failure(P); q = comps = 0; hits = []
    for i, c in enumerate(T):
        while True:
            comps += 1
            if c == P[q] or q == 0: break
            q = F[q - 1]
        if c == P[q]: q += 1
        if q == len(P): hits.append(i - len(P) + 1); q = F[q - 1]
    return comps, hits
sets = {"example": ("ABABDABACDABABCABAB", "ABABCABAB"), "worst": ("A" * 21 + "B", "AAAAAB"), "dna": ("GATTACAGATTAGATTACATAGATTACA", "GATTACA")}
for name, (T, P) in sets.items():
    (cn, hn), (ck, hk) = naive(T, P), kmp(T, P); assert hn == hk
    print(f"{name}: n={len(T)}, m={len(P)}, matches at {hk}; naive {cn} comparisons, KMP {ck} (2n = {2 * len(T)}); failure function {failure(P)}")
r = random.Random(1); worst_ratio = 0
for _ in range(300):
    a = r.choice(["AB", "ABC"])
    T = "".join(r.choice(a) for _ in range(500)); P = "".join(r.choice(a) for _ in range(r.randint(2, 12)))
    worst_ratio = max(worst_ratio, kmp(T, P)[0] / len(T))
print(f"300 random texts of length 500 over small alphabets: KMP never exceeded {worst_ratio:.2f} n comparisons (bound 2n)")
n, m = 10000, 100; T = "A" * n; P = "A" * (m - 1) + "B"
print(f"A^{n} against A^{m - 1}B: naive {naive(T, P)[0]} = (n-m+1)m comparisons, KMP {kmp(T, P)[0]}")

# ---------- 2. Rabin-Karp: rolling hashes and false positives ----------
def rabin_karp(T, P, p, base):
    m = len(P); hp = ht = 0; top = pow(base, m - 1, p)
    for c in P: hp = (hp * base + ord(c)) % p
    for c in T[:m]: ht = (ht * base + ord(c)) % p
    hits, spurious = [], 0
    for s in range(len(T) - m + 1):
        if ht == hp:
            if T[s:s + m] == P: hits.append(s)
            else: spurious += 1
        if s + m < len(T): ht = ((ht - ord(T[s]) * top) * base + ord(T[s + m])) % p
    return hits, spurious
r = random.Random(7); T = "".join(r.choice("ACGT") for _ in range(100000)); P = T[54321:54321 + 20]
for p in (101, 10007, 1000003, 2 ** 61 - 1):
    hits, sp = rabin_karp(T, P, p, r.randrange(2, p - 1))
    print(f"Rabin-Karp, 100000 random DNA letters, m=20, p={p}: matches {hits}, spurious hash hits {sp} (expected about (n-m+1)/p = {(len(T) - 19) / p:.3g} for a well-mixed hash)")

# ---------- 3. Alignment ----------
def edit_distance(a, b):
    D = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1): D[i][0] = i
    for j in range(len(b) + 1): D[0][j] = j
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            D[i][j] = min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] != b[j - 1]))
    return D
D = edit_distance("INTENTION", "EXECUTION"); print("edit distance INTENTION -> EXECUTION:", D[-1][-1])
def nw(a, b, match=1, mis=-1, gap=-2, local=False):
    S = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    if not local:
        for i in range(len(a) + 1): S[i][0] = i * gap
        for j in range(len(b) + 1): S[0][j] = j * gap
    best = (0, 0, 0)
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            v = max(S[i - 1][j - 1] + (match if a[i - 1] == b[j - 1] else mis), S[i - 1][j] + gap, S[i][j - 1] + gap)
            S[i][j] = max(v, 0) if local else v
            if S[i][j] > best[0]: best = (S[i][j], i, j)
    if not local: best = (S[-1][-1], len(a), len(b))
    # traceback
    i, j = best[1], best[2]; ta = tb = ""
    while i > 0 or j > 0:
        if local and S[i][j] == 0: break
        if i > 0 and j > 0 and S[i][j] == S[i - 1][j - 1] + (match if a[i - 1] == b[j - 1] else mis): ta, tb, i, j = a[i - 1] + ta, b[j - 1] + tb, i - 1, j - 1
        elif i > 0 and S[i][j] == S[i - 1][j] + gap: ta, tb, i = a[i - 1] + ta, "-" + tb, i - 1
        else: ta, tb, j = "-" + ta, b[j - 1] + tb, j - 1
    return best[0], ta, tb
def nw_last_row(a, b, match=1, mis=-1, gap=-2):
    prev = [j * gap for j in range(len(b) + 1)]
    for i in range(1, len(a) + 1):
        cur = [i * gap] + [0] * len(b)
        for j in range(1, len(b) + 1):
            cur[j] = max(prev[j - 1] + (match if a[i - 1] == b[j - 1] else mis), prev[j] + gap, cur[j - 1] + gap)
        prev = cur
    return prev
x, y = "GATTACAGATTACA", "GACTATAGTTACA"
sc, ta, tb = nw(x, y); print(f"global alignment (match +1, mismatch -1, gap -2): score {sc}\n  {ta}\n  {tb}")
print("  linear-space last row gives the same score:", nw_last_row(x, y)[-1])
sc, ta, tb = nw("TTTTTGATTACATTTTT", "CCCCGATTACACCCC", local=True); print(f"local alignment (Smith-Waterman): score {sc}: {ta} / {tb}")
sc, *_ = nw("TTTTTGATTACATTTTT", "CCCCGATTACACCCC"); print(f"  the same pair aligned globally scores {sc}")

# ---------- 4. Regular expressions: backtracking against Thompson's NFA simulation ----------
# Pattern (a?)^k a^k on the text a^k: the classic pathological case.
def pattern(k): return [("a", True)] * k + [("a", False)] * k
def backtrack(items, text):
    calls = 0
    def go(i, t):
        nonlocal calls; calls += 1
        if i == len(items): return t == len(text)
        c, opt = items[i]
        if t < len(text) and text[t] == c and go(i + 1, t + 1): return True
        return opt and go(i + 1, t)
    return go(0, 0), calls
def thompson(items, text):
    def close(S):
        S = set(S); stack = list(S)
        while stack:
            i = stack.pop()
            if i < len(items) and items[i][1] and i + 1 not in S: S.add(i + 1); stack.append(i + 1)
        return S
    S = close({0}); work = len(S)
    for ch in text:
        S = close({i + 1 for i in S if i < len(items) and items[i][0] == ch}); work += len(S)
    return len(items) in S, work
for k in (5, 10, 15, 20):
    ok1, c1 = backtrack(pattern(k), "a" * k); ok2, c2 = thompson(pattern(k), "a" * k)
    print(f"(a?)^{k} a^{k} on a^{k}: backtracking {c1} calls, NFA simulation {c2} state visits; both say {ok1 and ok2}")

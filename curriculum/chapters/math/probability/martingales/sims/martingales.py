"""Martingales: numbers quoted in the chapter.

1. Gambler's ruin by optional stopping: P(hit b before -a) = a/(a+b), E tau = ab (fair walk).
2. Unfair walk: (q/p)^S is a martingale; ruin probability.
3. Doubling strategy: bounded version has mean 0; unbounded wins 1 surely but needs unbounded credit.
4. Polya urn: fraction of red converges a.s., limit uniform when starting with 1 red 1 blue.
5. ABRACADABRA: expected waiting time 26^11 + 26^4 + 26; check the martingale formula on short words.
6. Azuma-Hoeffding / McDiarmid: empty bins when throwing n balls into n bins.
7. Doob's maximal inequality, and Ville's inequality for a likelihood-ratio martingale.
"""
import numpy as np
from math import comb, exp, log, sqrt

rng = np.random.default_rng(1)

# 1. Fair gambler's ruin, a = 3, b = 7
def ruin(a, b, p=0.5, reps=20000):
    hits, taus = 0, []
    for _ in range(reps):
        s, t = 0, 0
        while -a < s < b:
            s += 1 if rng.random() < p else -1; t += 1
        hits += s == b; taus.append(t)
    return hits / reps, np.mean(taus)
pb, et = ruin(3, 7)
print(f"[ruin] a=3,b=7 fair: P(hit b) sim {pb:.4f} vs a/(a+b) = {3/10:.4f}; E tau sim {et:.2f} vs ab = 21")
p = 18 / 38; q = 1 - p; r = q / p
a, b = 10, 10
# M = r^S is a martingale: 1 = P r^b + (1 - P) r^-a
P = (1 - r ** -a) / (r ** b - r ** -a)
pb2, _ = ruin(a, b, p, reps=20000)
print(f"[roulette] p=18/38, a=b=10: P(win 10 before losing 10) theory {P:.4f}, sim {pb2:.4f}")

# 3. Doubling with K rounds max
for K in [5, 10]:
    w = 1 - 2 ** -K
    print(f"[doubling] K={K}: P(+1) = {w:.5f}, loss when all fail = {2**K - 1}, mean = {w * 1 - (1 - w) * (2**K - 1):.3g}")
# Unbounded: expected capital needed before the win
print("[doubling] unbounded: the largest bet before winning has E = sum 2^(k-1) 2^-k = infinity")

# 4. Polya urn
U, n = 20000, 1000
red = np.ones(U); tot = 2.0
for t in range(n):
    draw = rng.random(U) < red / tot
    red += draw; tot += 1
frac = red / tot
print(f"[polya] after {n} draws: deciles of fraction red", np.round(np.quantile(frac, [0.1, 0.3, 0.5, 0.7, 0.9]), 3), "(uniform: 0.1 .. 0.9)")
# a.s. convergence: change between draw 1000 and 10000 on a few urns
r5 = np.ones(5); t5 = 2.0; snap = {}
for t in range(1, 100001):
    d = rng.random(5) < r5 / t5; r5 += d; t5 += 1
    if t in (10, 100, 1000, 10000, 100000): snap[t] = np.round(r5 / t5, 3)
for k, v in snap.items(): print(f"[polya] 5 urns at n={k:6d}:", v)

# 5. ABRACADABRA via the gambler martingale: E T = sum over k with prefix_k == suffix_k of A^k
def waiting(word, A):
    return sum(A ** k for k in range(1, len(word) + 1) if word[:k] == word[-k:])
print(f"[abracadabra] E T = {waiting('ABRACADABRA', 26):,} = 26^11 + 26^4 + 26")
for w in ["HH", "HT", "HTH", "HHH"]:
    sims = []
    for _ in range(20000):
        s = ""
        while not s.endswith(w): s += "H" if rng.random() < 0.5 else "T"
        sims.append(len(s))
    print(f"[waiting] {w}: formula {waiting(w, 2)}, sim {np.mean(sims):.2f}")

# 6. Empty bins: n balls into n bins, Z = # empty. McDiarmid with c_i = 1: P(|Z - EZ| >= t) <= 2 exp(-2 t^2 / n)
n = 1000; reps = 20000
Z = np.array([n - len(np.unique(rng.integers(0, n, n))) for _ in range(reps)])
EZ = n * (1 - 1 / n) ** n
t = 50
print(f"[mcdiarmid] n={n}: E Z = {EZ:.2f} (sim {Z.mean():.2f}), sd sim {Z.std():.2f}; P(|Z-EZ|>={t}) sim {np.mean(abs(Z-EZ)>=t):.4f}, bound {2*exp(-2*t*t/n):.4f}")
t2 = sqrt(n * log(2 / 0.05) / 2)
print(f"[mcdiarmid] 95% bound width t = sqrt(n log(40)/2) = {t2:.1f}; actual 95% half-width sim {np.quantile(abs(Z-EZ), 0.95):.1f}")

# 7. Ville: likelihood ratio of H1: p=0.6 vs H0: p=0.5 under H0; P(sup L_n >= 20) <= 1/20
reps, N = 20000, 2000
x = rng.random((reps, N)) < 0.5
step = np.where(x, log(0.6 / 0.5), log(0.4 / 0.5))
logL = np.cumsum(step, axis=1)
print(f"[ville] under H0, P(sup_n<= {N} L_n >= 20) sim {np.mean(logL.max(axis=1) >= log(20)):.4f} <= 1/20 = 0.05")
# Doob L2: E max |S_k|^2 <= 4 E S_n^2
S = np.cumsum(rng.choice([-1, 1], (reps, 400)), axis=1)
print(f"[doob] n=400: E max_k S_k^2 sim {np.mean(np.max(S**2, axis=1)):.1f} <= 4 E S_n^2 = {4*400}; E S_n^2 = 400")

# Naive peeking: two-sided z-test at 0.05 after every flip from the 10th to the 2000th, under H0
Sz = np.cumsum(np.where(x, 1, -1), axis=1)
z = np.abs(Sz) / np.sqrt(np.arange(1, N + 1))
print(f"[peeking] z-test checked after every flip, n=10..{N}: false-alarm rate {np.mean((z[:, 9:] > 1.96).any(axis=1)):.3f}")

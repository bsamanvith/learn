"""Poisson processes: numbers quoted in the chapter.

1. Exponential gaps give Poisson counts; counts in disjoint windows are independent.
2. Given N(t) = n, the arrival times are i.i.d. uniform order statistics.
3. Thinning and superposition.
4. Inspection paradox: mean wait for a Poisson bus with mean gap 10 is 10, not 5.
5. Inhomogeneous process by thinning (Lewis-Shedler), and compound Poisson moments.
6. Law of rare events: Binomial(n, lam/n) -> Poisson(lam) in total variation (Le Cam).
"""
import numpy as np
from math import exp, factorial, comb

rng = np.random.default_rng(2)
lam, T, reps = 3.0, 1.0, 100_000

def arrivals(rate, T):
    t, out = 0.0, []
    while True:
        t += rng.exponential(1 / rate)
        if t > T: return out
        out.append(t)

# 1. Counts from exponential gaps
paths = [arrivals(lam, 2.0) for _ in range(40_000)]
N1 = np.array([sum(a <= 1 for a in p) for p in paths]); N2 = np.array([sum(1 < a <= 2 for a in p) for p in paths])
pmf = [exp(-lam) * lam**k / factorial(k) for k in range(8)]
print("[counts] P(N(0,1]=k) sim:", np.round(np.bincount(N1, minlength=8)[:8] / len(N1), 4))
print("[counts] Poisson(3) pmf:  ", np.round(pmf, 4))
print(f"[counts] mean {N1.mean():.4f}, var {N1.var():.4f}; corr(N(0,1], N(1,2]) = {np.corrcoef(N1, N2)[0, 1]:+.4f}")

# 2. Conditional uniformity: given N(1) = 3, the first arrival time has mean 1/4
first = [p[0] for p in paths if sum(a <= 1 for a in p) == 3]
print(f"[uniform] given N(1)=3: E[first arrival] sim {np.mean(first):.4f} vs 1/(n+1) = 0.25 ({len(first)} paths)")

# 3. Thinning: keep each with prob 0.3
K = []; D = []
for p in paths[:20000]:
    u = rng.random(len(p)) < 0.3
    K.append(u.sum()); D.append((~u).sum())
K, D = np.array(K), np.array(D)
print(f"[thinning] rate 3 over (0, 2], p = 0.3: kept mean {K.mean():.3f} (1.8), var {K.var():.3f}; dropped mean {D.mean():.3f} (4.2); corr {np.corrcoef(K, D)[0,1]:+.4f}")
# Superposition: rates 1 and 2 -> rate 3; P(next event from stream 1) = 1/3
first_src = []
for _ in range(50000):
    a, b = rng.exponential(1), rng.exponential(1 / 2)
    first_src.append(a < b)
print(f"[superposition] P(first event from rate-1 stream) sim {np.mean(first_src):.4f} vs 1/3")

# 4. Inspection paradox with Gamma(k) gaps of mean 10
for k in [0.5, 1, 4, 100]:
    g = rng.gamma(k, 10 / k, 2_000_000); arr = np.cumsum(g)
    tt = rng.uniform(arr[100], arr[-100], 200_000)
    idx = np.searchsorted(arr, tt)
    wait = arr[idx] - tt; gap = g[idx]
    print(f"[inspection] gamma shape {k:>5}: mean wait {wait.mean():6.2f} (theory {5 * (1 + 1 / k):6.2f}), mean gap you land in {gap.mean():6.2f} (theory {10 * (1 + 1 / k):6.2f})")

# 5. Inhomogeneous: lam(t) = 2 + 2 sin(2 pi t) on [0, 1], Lambda = 2; thinning from rate 4
def inhom():
    out = []
    for a in arrivals(4.0, 1.0):
        if rng.random() < (2 + 2 * np.sin(2 * np.pi * a)) / 4: out.append(a)
    return out
NI = np.array([len(inhom()) for _ in range(40_000)])
print(f"[inhomogeneous] N(0,1] mean {NI.mean():.4f}, var {NI.var():.4f} (both Lambda = 2)")
# Compound Poisson: claims rate 5 per year, sizes exponential mean 2: mean 10, var lam E[Y^2] = 5*8 = 40
S = np.array([rng.exponential(2, rng.poisson(5)).sum() for _ in range(100_000)])
print(f"[compound] total claims mean {S.mean():.3f} (10), var {S.var():.3f} (40), P(S > 20) {np.mean(S > 20):.4f}")

# 6. Le Cam: d_TV(Bin(n, 3/n), Poisson(3)) <= n p^2 = 9/n
for n in [10, 100, 1000]:
    p = 3 / n
    tv = 0.5 * sum(abs((comb(n, k) * p**k * (1 - p)**(n - k) if k <= n else 0) - exp(-3) * 3**k / factorial(k)) for k in range(60))
    print(f"[lecam] n={n:5d}: d_TV = {tv:.5f} <= n p^2 = {n * p * p:.4f}")

# Bus: P(wait > 10) for Poisson buses mean gap 10 = e^-1
print(f"[memoryless] P(wait > 10 | already waited 10) = P(wait > 10) = e^-1 = {exp(-1):.4f}")

# Dispersion index over [0, 100] in windows of length 1/4
def counts(proc_arrivals, T=100, w=0.25):
    return np.bincount((np.array(proc_arrivals) / w).astype(int), minlength=int(T / w))[: int(T / w)]
hom = arrivals(2.0, 100.0)
per = [a for a in arrivals(4.0, 100.0) if rng.random() < (2 + 2 * np.sin(2 * np.pi * a)) / 4]
for name, arr in [("homogeneous", hom), ("periodic", per)]:
    c = counts(arr)
    print(f"[dispersion] {name}: window mean {c.mean():.3f}, variance {c.var(ddof=1):.3f}, index {c.var(ddof=1) / c.mean():.2f}")
# theory for periodic: window means 0.5 + (1/pi) * (+1, +1, -1, -1)/... compute exactly
m = [0.5 + 2 * (np.cos(2*np.pi*j/4) - np.cos(2*np.pi*(j+1)/4)) / (2*np.pi) for j in range(4)]
print("[dispersion] periodic window means by quarter:", np.round(m, 3), "-> index 1 + var(means)/0.5 =", round(1 + np.var(m) / 0.5, 2))

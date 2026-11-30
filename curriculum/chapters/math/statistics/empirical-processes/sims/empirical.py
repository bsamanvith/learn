"""Empirical processes: the numbers quoted in the chapter. Data are uniform on [0, 1] unless stated."""
import numpy as np
from scipy import stats

rng = np.random.default_rng(31)

def ks(u):
    u = np.sort(u); n = len(u); i = np.arange(1, n + 1)
    return max(np.max(i / n - u), np.max(u - (i - 1) / n))

def interval_sup(u):
    """sup over intervals [a, b] of |P_n([a,b]) - (b - a)| via running extremes of g = F_n - id."""
    u = np.sort(u); n = len(u); i = np.arange(1, n + 1)
    hi = i / n - u            # g just after each point
    lo = (i - 1) / n - u      # g just before each point
    # values of g at all candidate endpoints, in order; include 0 at both ends
    g_lo = np.r_[0.0, lo]; g_hi = np.r_[hi, 0.0]
    best = 0.0; mn = 0.0; mx = 0.0
    for a, b in zip(g_lo, g_hi):
        mn = min(mn, a); mx = max(mx, a)
        best = max(best, b - mn, mx - a)
    return best

# 1. Hook: the whole CDF to within 0.05.
print("== hook: n for sup|F_n - F| <= 0.05 with 95% confidence")
eps, a = 0.05, 0.05
n_dkw = int(np.ceil(np.log(2 / a) / (2 * eps * eps)))
print(f"DKW (Massart): n >= log(2/alpha)/(2 eps^2) = {n_dkw}")
print(f"single point, CLT: n >= 1.96^2 * 0.25 / eps^2 = {1.96**2*0.25/eps**2:.0f}")
D = np.array([ks(rng.uniform(size=n_dkw)) for _ in range(20000)])
print(f"simulated P(sup > 0.05) at n = {n_dkw}: {np.mean(D > eps):.4f}; Kolmogorov limit P(K > {eps*np.sqrt(n_dkw):.3f}) = {stats.kstwobign.sf(eps*np.sqrt(n_dkw)):.4f}")
print(f"DKW bound 2 exp(-2 n eps^2) = {2*np.exp(-2*n_dkw*eps*eps):.4f}")
# for the single point at 1/2
pt = np.array([abs(np.mean(rng.uniform(size=n_dkw) <= 0.5) - 0.5) for _ in range(20000)])
print(f"P(|F_n(1/2) - 1/2| > 0.05) = {np.mean(pt > eps):.4f}")

# 2. Donsker: sqrt(n) D_n against the Kolmogorov distribution.
print("== sqrt(n) D_n quantiles vs Kolmogorov")
for n in [10, 100, 1000]:
    s = np.array([np.sqrt(n) * ks(rng.uniform(size=n)) for _ in range(20000)])
    print(f"n={n}: 50% {np.quantile(s,.5):.3f}, 95% {np.quantile(s,.95):.3f}, 99% {np.quantile(s,.99):.3f}")
print(f"limit: 50% {stats.kstwobign.ppf(.5):.3f}, 95% {stats.kstwobign.ppf(.95):.3f}, 99% {stats.kstwobign.ppf(.99):.3f}")
print(f"E sup|B| = sqrt(pi/2) log 2 = {np.sqrt(np.pi/2)*np.log(2):.4f}")

# 3. Classes: thresholds, intervals, all finite sets.
print("== E sup over class of |P_n f - P f|, uniform data, 400 reps")
for n in [100, 1000, 10000]:
    th = np.mean([ks(rng.uniform(size=n)) for _ in range(400)])
    iv = np.mean([interval_sup(rng.uniform(size=n)) for _ in range(100 if n == 10000 else 400)])
    print(f"n={n}: thresholds {th:.4f} (x sqrt n = {th*np.sqrt(n):.3f}); intervals {iv:.4f} (x sqrt n = {iv*np.sqrt(n):.3f}); finite sets 1 (P_n puts mass 1 on the sample, P puts 0)")

# 4. Symmetrisation: Rademacher complexity of thresholds and intervals.
print("== Rademacher complexity R_n = E sup |(1/n) sum sigma_i f(x_i)| and the bound E sup <= 2 R_n")
for n in [100, 1000, 10000]:
    rt, ri = [], []
    for _ in range(400):
        s = rng.choice([-1, 1], size=n); c = np.r_[0, np.cumsum(s)]
        rt.append(np.max(np.abs(c)) / n)                       # thresholds: prefix sums
        ri.append((np.max(c) - np.min(c)) / n)                  # intervals: max subarray |sum| = range of prefix sums
    print(f"n={n}: R_n thresholds {np.mean(rt):.4f} (x sqrt n {np.mean(rt)*np.sqrt(n):.3f}); intervals {np.mean(ri):.4f} (x sqrt n {np.mean(ri)*np.sqrt(n):.3f})")
print(f"limits: E sup|W| on [0,1] = sqrt(pi/2) = {np.sqrt(np.pi/2):.3f}; E range of W = 2 sqrt(2/pi) = {2*np.sqrt(2/np.pi):.3f}")
# VC bound for thresholds (VC dim 1): Massart finite class lemma on n+1 patterns: sqrt(2 log(2(n+1)) / n)
for n in [100, 1000, 10000]:
    print(f"n={n}: Massart bound for thresholds sqrt(2 log(2(n+1))/n) = {np.sqrt(2*np.log(2*(n+1))/n):.4f}")

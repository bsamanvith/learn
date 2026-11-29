"""Optimal stopping: numbers quoted in the chapter.

1. The secretary problem: exact success probability of every cutoff rule, the optimal cutoff, simulation.
2. The dice game: roll up to N times, keep the last roll. Backward induction (the Snell envelope).
3. Selling a house with a waiting cost: the threshold for U(0, 1) offers.
4. Prophet inequalities: the median-threshold rule against the prophet and the optimal online rule.
5. Wald's SPRT for a coin, p = 0.5 against p = 0.6: error rates and expected sample size, against a fixed-n test.
6. The full-information secretary problem (Gilbert-Mosteller), by backward induction.
"""
import numpy as np
from math import log, exp, e, sqrt, comb
from scipy import stats

rng = np.random.default_rng(3)

# 1. Secretary: skip r - 1, then take the first best-so-far. P(r) = (r-1)/n * sum_{i=r}^{n} 1/(i-1).
def p_secretary(n, r):
    if r == 1:
        return 1 / n
    return (r - 1) / n * sum(1 / (i - 1) for i in range(r, n + 1))
for n in (5, 10, 100, 1000):
    ps = [p_secretary(n, r) for r in range(1, n + 1)]
    r = int(np.argmax(ps)) + 1
    print(f"[secretary] n = {n:4d}: best r = {r} (skip {r-1}), P = {ps[r-1]:.4f}")
print(f"[secretary] 1/e = {1/e:.4f}")
n, r = 100, 38
ranks = np.argsort(rng.random((200000, n)), axis=1)  # ranks[i, j] = rank of candidate j (0 = best)
# simulate: skip 37
best_seen = ranks[:, :r-1].min(axis=1)
later = ranks[:, r-1:]
better = later < best_seen[:, None]
has = better.any(axis=1)
first = np.where(has, better.argmax(axis=1), -1)
chosen = np.where(has, later[np.arange(len(later)), first], ranks[:, -1])
print(f"[secretary] simulated n = 100, skip 37: P(best) = {np.mean(chosen == 0):.4f}; exact {p_secretary(100, 38):.4f}")
# expected rank of chosen under the rule (1 = best)
print(f"[secretary] P(no one chosen before the end, forced last) = {np.mean(~has):.4f} (exact (r-1)/n = {37/100:.2f})")

# 2. Dice game.
v = [0.0]
for N in range(1, 11):
    prev = v[-1]
    v.append(sum(max(k, prev) for k in range(1, 7)) / 6)
for N in range(1, 7):
    print(f"[dice] up to {N} rolls: value {v[N]:.4f} = {v[N]*6**N:.0f}/6^{N}; with k rolls left (after this) keep if roll > {v[N-1]:.3f}")
print(f"[dice] values: {[round(x, 4) for x in v[1:11]]}")

# 3. House selling: offers U(0,1) i.i.d., cost c per offer. Threshold v solves E(X - v)^+ = c, (1 - v)^2/2 = c.
for c in (0.01, 0.02, 0.05):
    vth = 1 - sqrt(2 * c)
    print(f"[house] c = {c}: threshold {vth:.4f}; expected offers seen {1/(1-vth):.2f}; net value {vth:.4f}")

# 4. Prophet inequality: n i.i.d. U(0,1), and a non-i.i.d. example.
n = 5
emax = n / (n + 1)
# optimal online value by backward induction: V_k = E max(X, V_{k-1}), V_0 = 0; E max(U, a) = (1 + a^2)/2
V = 0.0
for _ in range(n):
    V = (1 + V * V) / 2
T = 0.5 ** (1 / n)  # median of max
# threshold rule: take first X_i >= T; value = E[X | X >= T] * P(some X >= T)
thr = (1 + T) / 2 * (1 - T ** n)
print(f"[prophet] n = 5 U(0,1): prophet E max = {emax:.4f}, optimal online = {V:.4f}, median threshold T = {T:.4f} gets {thr:.4f}; ratios {V/emax:.3f}, {thr/emax:.3f}")
# tight example: X1 = 1, X2 = 1/eps w.p. eps
eps = 0.01
print(f"[prophet] X1 = 1, X2 = 1/eps w.p. eps (eps = {eps}): E max = {1*(1-eps) + 1:.3f}, best online = 1")
# simulate threshold rule non-iid: X_i ~ Exp with means 1..5
means = np.arange(1, 6)
X = rng.exponential(means, size=(400000, 5))
M = X.max(axis=1)
T = np.median(M)
hit = X >= T
idx = np.where(hit.any(axis=1), hit.argmax(axis=1), -1)
gain = np.where(idx >= 0, X[np.arange(len(X)), idx], 0)
print(f"[prophet] Exp means 1..5: E max = {M.mean():.3f}, median rule (T = {T:.3f}) = {gain.mean():.3f}, ratio {gain.mean()/M.mean():.3f}")

# 5. SPRT: H0 p = 0.5 vs H1 p = 0.6, alpha = beta = 0.05.
p0, p1, a, b = 0.5, 0.6, 0.05, 0.05
A, B = log((1 - b) / a), log(b / (1 - a))
up, dn = log(p1 / p0), log((1 - p1) / (1 - p0))
print(f"[sprt] boundaries log-LR: A = {A:.4f}, B = {B:.4f}; step +{up:.4f} for heads, {dn:.4f} for tails")
def sprt(p, reps=40000):
    Ns, rej = [], 0
    for _ in range(reps):
        s, k = 0.0, 0
        while B < s < A:
            s += up if rng.random() < p else dn
            k += 1
        Ns.append(k); rej += s >= A
    return np.mean(Ns), rej / reps
for p in (p0, p1):
    EN, rr = sprt(p)
    print(f"[sprt] true p = {p}: E N = {EN:.1f}, P(accept H1) = {rr:.4f}")
# Wald's approximations: E0 N = ((1-a) B + a A)/E0[step], E1 N = ((1-b) A + b B)/E1[step]
E0 = p0 * up + (1 - p0) * dn; E1 = p1 * up + (1 - p1) * dn
print(f"[sprt] Wald approx: E0 N = {((1-a)*B + a*A)/E0:.1f}, E1 N = {((1-b)*A + b*B)/E1:.1f}")
# fixed-n test with both errors <= 0.05
for n in range(100, 400):
    c = stats.binom.ppf(0.95, n, p0)  # reject if X > c
    a_ = stats.binom.sf(c, n, p0); b_ = stats.binom.cdf(c, n, p1)
    if a_ <= 0.05 and b_ <= 0.05:
        print(f"[sprt] fixed-sample test: n = {n}, reject if heads > {int(c)}: alpha {a_:.4f}, beta {b_:.4f}")
        break

# 6. Full-information secretary (Gilbert-Mosteller): U(0,1) values, maximise P(choose the max).
# Threshold d_k for k remaining after the current: sum_{j=1}^{k} (d^{-j} - 1)/j = 1.
from scipy.optimize import brentq
def full_info(n, sims=200000):
    d = [0.0] * (n + 1)
    for k in range(1, n + 1):
        d[k] = brentq(lambda x: sum((x ** -j - 1) / j for j in range(1, k + 1)) - 1, 0.3, 1 - 1e-12)
    X = rng.random((sims, n)); M = X.max(axis=1); runmax = np.maximum.accumulate(X, axis=1)
    win = np.zeros(sims, bool); done = np.zeros(sims, bool)
    for i in range(n):
        k = n - 1 - i
        take = (~done) & (X[:, i] >= runmax[:, i]) & (X[:, i] >= (d[k] if k > 0 else 0))
        win |= take & (X[:, i] == M); done |= take
    return win.mean(), d[1:4]
pw, ds = full_info(100)
print(f"[full-info] n = 100: P(best) = {pw:.4f} (limit 0.5802); thresholds d_1..d_3 = {[round(x,4) for x in ds]}")

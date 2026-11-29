import numpy as np
from math import comb, log, sqrt
rng = np.random.default_rng(0)

# 1. A finite class in the realisable case: thresholds h_t(x) = 1[x >= t] on a grid of 1000 values of t
T = np.linspace(0, 1, 1000); t_star = T[613]; delta = 0.05
print("n     95th pct error of ERM   bound (log|H| + log(1/δ))/n")
for n in [10, 30, 100, 300, 1000]:
    errs = []
    for _ in range(2000):
        x = rng.random(n); y = x >= t_star
        lo = x[~y].max() if (~y).any() else 0.0              # every threshold in (lo, min positive] is consistent
        t_hat = T[np.searchsorted(T, lo, side="right")]        # ERM: the smallest consistent threshold
        errs.append(abs(t_hat - t_star))                       # x is uniform, so the error is the gap
    print(f"{n:5d}  {np.quantile(errs, 0.95):.4f}                  {(log(1000) + log(1 / delta)) / n:.4f}")

# 2. Shattering: which labellings of n points in the plane can a line (with bias) realise?
def separable(X, y, epochs=3000):
    Xb = np.c_[X, np.ones(len(X))]; w = np.zeros(3); s = 2 * y - 1
    for _ in range(epochs):
        mistakes = 0
        for xi, si in zip(Xb, s):
            if si * (xi @ w) <= 0: w += si * xi; mistakes += 1
        if not mistakes: return True
    return False                                               # the perceptron never settled
for n in [3, 4, 5]:
    counts = []
    for _ in range(5):
        X = rng.normal(size=(n, 2))
        labs = [np.array([(m >> i) & 1 for i in range(n)]) for m in range(2 ** n)]
        counts.append(sum(separable(X, y) for y in labs))
    cover = 2 * sum(comb(n - 1, i) for i in range(3))
    print(f"n = {n}: separable labellings {counts} of {2 ** n}; Cover's count 2·Σ_(i<=2) C(n-1, i) = {cover}")

# 3. The growth function of intervals on a line (VC dimension 2) against 2^n and Sauer's bound
print("n   intervals   Sauer (d=2)   2^n")
for n in [2, 3, 5, 10, 20]:
    # an interval picks out a contiguous run of the sorted points, or nothing
    print(f"{n:2d}  {n * (n + 1) // 2 + 1:9d}   {sum(comb(n, i) for i in range(3)):11d}   {2 ** n}")

# 4. Uniform convergence for thresholds (VC dimension 1), with 20% label noise
def sup_gap(n):
    x = np.sort(rng.random(n)); y = (x >= 0.5) ^ (rng.random(n) < 0.2)
    t = np.r_[0, x, 1.0]                                      # empirical risk only changes at data points
    emp = np.array([np.mean((x >= ti) != y) for ti in t])
    true = 0.2 + 0.6 * np.abs(t - 0.5)                        # exact risk of h_t under this distribution
    return np.max(np.abs(emp - true))
print("n      E sup_h |R(h) - R_hat(h)|   × √n")
for n in [100, 1000, 10000]:
    g = np.mean([sup_gap(n) for _ in range(200)])
    print(f"{n:5d}  {g:.4f}                     {g * sqrt(n):.3f}")

# 5. No free lunch: a domain of 2m points, a learner that sees m labelled draws
m = 4; X = np.arange(2 * m); tot = 0
for lab in range(2 ** (2 * m)):
    f = np.array([(lab >> i) & 1 for i in range(2 * m)])
    for _ in range(50):
        S = rng.integers(0, 2 * m, m); seen = np.zeros(2 * m, bool); seen[S] = True
        h = np.where(seen, f, 0)                               # memorise what was seen, guess 0 elsewhere
        tot += np.mean(h != f)
print(f"no free lunch: average error over all {2 ** (2 * m)} target functions = {tot / (2 ** (2 * m) * 50):.4f} (each unseen point is a coin flip)")

# n     95th pct error of ERM   bound (log|H| + log(1/δ))/n
#    10  0.2583                  0.9903
#    30  0.0941                  0.3301
#   100  0.0300                  0.0990
#   300  0.0100                  0.0330
#  1000  0.0030                  0.0099
# n = 3: separable labellings [8, 8, 8, 8, 8] of 8; Cover's count 2·Σ_(i<=2) C(n-1, i) = 8
# n = 4: separable labellings [14, 14, 14, 14, 14] of 16; Cover's count 2·Σ_(i<=2) C(n-1, i) = 14
# n = 5: separable labellings [22, 22, 22, 22, 22] of 32; Cover's count 2·Σ_(i<=2) C(n-1, i) = 22
# n   intervals   Sauer (d=2)   2^n
#  2          4             4   4
#  3          7             7   8
#  5         16            16   32
# 10         56            56   1024
# 20        211           211   1048576
# n      E sup_h |R(h) - R_hat(h)|   × √n
#   100  0.0909                     0.909
#  1000  0.0297                     0.939
# 10000  0.0096                     0.956
# no free lunch: average error over all 256 target functions = 0.2939 (each unseen point is a coin flip)

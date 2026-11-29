"""Random variables, expectation and variance: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/probability/random-variables/sims/random_variables.py
"""

import math
from fractions import Fraction as Fr
import numpy as np

rng = np.random.default_rng(0)

print("1. Hook: coupon collector with 6 toys")
n = 6
ps = [Fr(n - k, n) for k in range(n)]          # chance a box gives a new toy when k are collected
mean = sum(1 / p for p in ps)
var = sum((1 - p) / p ** 2 for p in ps)
print(f"  E = {mean} = {float(mean):.3f}, Var = {var} = {float(var):.3f}, sd = {math.sqrt(var):.3f}")
sims = []
for _ in range(200_000):
    seen, c = set(), 0
    while len(seen) < n:
        seen.add(int(rng.integers(n))); c += 1
    sims.append(c)
sims = np.array(sims)
print(f"  simulated mean {sims.mean():.3f}, sd {sims.std():.3f}, P(more than 20 boxes) {np.mean(sims > 20):.3f}, median {np.median(sims):.0f}")
for N in [50, 100, 1000]:
    H = sum(1 / k for k in range(1, N + 1))
    print(f"  N = {N}: N*H_N = {N * H:.1f}, N ln N + 0.5772 N = {N * math.log(N) + 0.5772 * N:.1f}")

print("\n2. Fair die")
f = [Fr(1, 6)] * 6; xs = range(1, 7)
E = sum(x * p for x, p in zip(xs, f)); E2 = sum(x * x * p for x, p in zip(xs, f))
print(f"  E = {E}, E[X^2] = {E2}, Var = {E2 - E * E} = {float(E2 - E * E):.4f}")

print("\n3. Birthday collisions among 23 people (indicators over pairs)")
print(f"  E[# pairs sharing] = C(23,2)/365 = {math.comb(23, 2) / 365:.4f}")
print(f"  P(at least one shared) = {1 - math.prod((365 - k) / 365 for k in range(23)):.4f}")

print("\n4. Hat check: number of fixed points of a random permutation")
for n_ in [2, 5, 10, 100]:
    perms = np.array([rng.permutation(n_) for _ in range(100_000)])
    N = (perms == np.arange(n_)).sum(1)
    print(f"  n={n_}: mean {N.mean():.3f}, var {N.var():.3f}, P(N=0) {np.mean(N == 0):.4f} (1/e = {1 / math.e:.4f})")

print("\n5. Tail-sum formula: geometric number of trials to first success, p = 1/6")
p = 1 / 6
print(f"  sum_k P(X >= k) = sum (5/6)^(k-1) = {sum((1 - p) ** (k - 1) for k in range(1, 2000)):.4f} = 1/p")

print("\n6. St Petersburg: payout 2^k with prob 2^-k")
for N in [10 ** 3, 10 ** 5, 10 ** 7]:
    k = rng.geometric(0.5, N)
    print(f"  mean of {N} plays: {np.mean(2.0 ** k):.1f}  (log2 N = {math.log2(N):.1f})")

print("\n7. Jensen: E[1/X] vs 1/E[X] for X uniform on {1,...,6}")
print(f"  E[1/X] = {float(sum(Fr(1, x) * Fr(1, 6) for x in xs)):.4f}, 1/E[X] = {1 / 3.5:.4f}")

print("\n8. Zero covariance without independence: X uniform on {-1,0,1}, Y = X^2")
X = np.array([-1, 0, 1]); print(f"  Cov = E[X^3] - E[X]E[X^2] = {np.mean(X ** 3) - np.mean(X) * np.mean(X ** 2)}")

print("\n9. Initialisation: Var of sum_j w_j x_j with d = 512, Var w = 1/d, Var x = 1")
d = 512; W = rng.normal(0, 1 / math.sqrt(d), (2000, d)); x = rng.normal(0, 1, (2000, d))
print(f"  simulated variance {np.var((W * x).sum(1)):.3f} (theory 1); with Var w = 1: {np.var((W * math.sqrt(d) * x).sum(1)):.1f} (theory {d})")
h = rng.normal(0, 1, (2000, d))
for layers in [10]:
    for scale, name in [(1.0, "1/d"), (2.0, "2/d")]:
        a = h.copy()
        for _ in range(layers):
            Wl = rng.normal(0, math.sqrt(scale / d), (d, d)); a = np.maximum(0, a @ Wl)
        print(f"  ReLU net, {layers} layers, Var w = {name}: mean square activation {np.mean(a ** 2):.4f}")

print("\n10. Exercises")
# RV.2 binomial(10, 0.3)
print(f"  RV.2 Binomial(10,0.3): mean 3, var {10 * 0.3 * 0.7:.2f}")
# RV.5 Expected number of runs in n=10 fair flips: 1 + (n-1)/2
print(f"  RV.5 runs in 10 flips: {1 + 9 / 2}")
f10 = np.array([1 + np.sum(s[1:] != s[:-1]) for s in rng.integers(0, 2, (200_000, 10))]); print(f"    simulated {f10.mean():.3f}")
# RV.6 E[max of two dice]
E_max = sum(max(a, b) for a in xs for b in xs) / 36; print(f"  RV.6 E[max of 2 dice] = {E_max:.4f} = {Fr(sum(max(a, b) for a in xs for b in xs), 36)}")
# RV.7 exponential tail sum
# RV.9 Var(N) hats = 1
# RV.12 records: expected number of records among n iid continuous: H_n
print(f"  RV.12 records in 100: H_100 = {sum(1 / k for k in range(1, 101)):.3f}")
recs = np.array([np.sum(np.maximum.accumulate(r) == r) for r in rng.random((50_000, 100))]); print(f"    simulated {recs.mean():.3f}")
# RV.13 expected number of distinct values in 10 rolls of a die
print(f"  RV.13 distinct faces in 10 rolls: 6(1 - (5/6)^10) = {6 * (1 - (5 / 6) ** 10):.4f}")
# RV.15 minibatch gradient variance
print(f"  RV.15: sd ratio for B = 32 vs 128: {math.sqrt(128 / 32):.1f}")
a, b = (5 / 6) ** 10, (4 / 6) ** 10
EJ, EJJ = 1 - a, 1 - 2 * a + b
print(f"  RV.13 variance {6 * EJ * (1 - EJ) + 30 * (EJJ - EJ ** 2):.4f}")

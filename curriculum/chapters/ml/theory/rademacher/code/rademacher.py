import numpy as np
from math import log, sqrt
rng = np.random.default_rng(0)

# 1. Linear functions with |w| <= B: sup_w (1/n) Σ σ_i w·x_i = (B/n) |Σ σ_i x_i|, so R_S can be computed exactly
def rad_linear(X, B=1.0, trials=2000):
    s = rng.choice([-1, 1], size=(trials, len(X)))
    return B * np.linalg.norm(s @ X, axis=1).mean() / len(X)
n = 200
print("d       R_S (Monte Carlo)   bound B·max|x|/√n")
for d in [2, 20, 200, 2000]:
    X = rng.normal(size=(n, d)); X /= np.linalg.norm(X, axis=1, keepdims=True)   # every |x| = 1
    print(f"{d:5d}   {rad_linear(X):.4f}              {1 / sqrt(n):.4f}")

# 2. A finite class: Massart's lemma R_S <= sqrt(2 log|H| / n) for ±1-valued functions
n = 100; print("|H|      R_S        Massart sqrt(2 log|H|/n)")
for H in [10, 100, 1000, 10000]:
    F = rng.choice([-1, 1], size=(H, n))                       # H random sign patterns on the sample
    s = rng.choice([-1, 1], size=(500, n))
    print(f"{H:5d}   {np.mean((s @ F.T).max(1)) / n:.4f}     {sqrt(2 * log(H) / n):.4f}")

# 3. Fitting noise: how well can a class correlate with random signs?
n = 200; x = np.sort(rng.random(n))
s = rng.choice([-1, 1], size=(300, n))
def best_k_intervals(si, k):
    # best correlation of a ±1 function with at most k sign changes, by dynamic programming over the sorted points
    best = np.zeros((k + 1, 2)); 
    for v in si:
        new = best.copy()
        for c in range(k + 1):
            for sg in (0, 1):
                stay = best[c, sg]; switch = best[c - 1, 1 - sg] if c else -1e9
                new[c, sg] = max(stay, switch) + (v if sg else -v)
        best = new
    return best.max()
for k in [1, 5, 20, 80, 199]:
    v = np.mean([best_k_intervals(si, k) for si in s[:40]]) / n
    print(f"functions with <= {k:3d} sign changes: {v:.3f}")

# 4. The margin bound is free of the dimension: data with margin 0.3 around a unit direction, |x| = 1, 3% label noise
def data(m, d, w0):
    y = rng.choice([-1, 1], m); U = rng.normal(size=(m, d)); U -= np.outer(U @ w0, w0); U /= np.linalg.norm(U, axis=1, keepdims=True)
    X = 0.3 * y[:, None] * w0 + sqrt(1 - 0.09) * U; return X, y * np.where(rng.random(m) < 0.03, -1, 1)
n = 2000; print("d      test error   margin errors at γ = 0.2   bound 2/(γ√n)   total bound (δ = 0.05)")
for d in [10, 100, 1000, 5000]:
    w0 = rng.normal(size=d); w0 /= np.linalg.norm(w0)
    X, y = data(n, d, w0); Xt, yt = data(5000, d, w0)
    w = (y[:, None] * X).mean(0); w /= np.linalg.norm(w)            # a unit-norm classifier: B = 1, R = 1
    emp = np.mean(y * (X @ w) < 0.2); comp = 2 / (0.2 * sqrt(n)); conf = 3 * sqrt(log(2 / 0.05) / (2 * n))
    print(f"{d:5d}  {np.mean(yt * (Xt @ w) <= 0):.4f}       {emp:.4f}                     {comp:.4f}          {emp + comp + conf:.4f}")

# d       R_S (Monte Carlo)   bound B·max|x|/√n
#     2   0.0622              0.0707
#    20   0.0697              0.0707
#   200   0.0707              0.0707
#  2000   0.0707              0.0707
# |H|      R_S        Massart sqrt(2 log|H|/n)
#    10   0.1516     0.2146
#   100   0.2517     0.3035
#  1000   0.3204     0.3717
# 10000   0.3808     0.4292
# functions with <=   1 sign changes: 0.143
# functions with <=   5 sign changes: 0.294
# functions with <=  20 sign changes: 0.534
# functions with <=  80 sign changes: 0.902
# functions with <= 199 sign changes: 1.000
# d      test error   margin errors at γ = 0.2   bound 2/(γ√n)   total bound (δ = 0.05)
#    10  0.0272       0.0315                     0.2236          0.3462
#   100  0.0284       0.0280                     0.2236          0.3427
#  1000  0.0256       0.0290                     0.2236          0.3437
#  5000  0.0320       0.0310                     0.2236          0.3457

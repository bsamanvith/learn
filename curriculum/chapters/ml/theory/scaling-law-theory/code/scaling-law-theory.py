"""Where power laws come from, with NumPy.

1. Spectral model: features with covariance eigenvalues k^-(1+a). Keeping the top N features leaves loss ~ N^-a;
   fitting all features from D samples (minimum-norm least squares) leaves loss ~ D^-a.
2. Quantisation model: "quanta" used with Zipf frequencies k^-(a+1). Learning the top n leaves loss ~ n^-a;
   learning every quantum seen at least 5 times in D samples leaves loss ~ D^-(a/(a+1)).
3. Chinchilla's fitted law L = E + A/N^alpha + B/D^beta: the compute-optimal split of C = 6ND.
4. Repeated data: Muennighoff et al.'s effective number of unique tokens.
Run: python3 scaling-law-theory.py   (about twenty seconds)
"""
import numpy as np
rng = np.random.default_rng(0)
slope = lambda xs, ys: np.polyfit(np.log(xs), np.log(ys), 1)[0]

# 1. Spectral model
a, d = 0.5, 4000
lam = np.arange(1, d + 1) ** -(1 + a)
Ns = np.array([10, 30, 100, 300])
lam_inf = np.arange(1, 10 ** 7 + 1) ** -(1 + a)                # a long spectrum for the exact tail sums
LN = np.array([lam_inf[N:].sum() for N in Ns])                # expected loss with E[w_k^2] = 1
print(f"1. spectrum k^-(1+a), a = {a}, {d} features")
print("   model-limited (top N features, infinite data): " + ", ".join(f"N={N}: {l:.4f}" for N, l in zip(Ns, LN)) + f"; fitted exponent {slope(Ns, LN):.3f} (theory {-a})")
def data_limited(D, reps=4):
    out = []
    for _ in range(reps):
        w = rng.normal(size=d); X = rng.normal(size=(D, d)) * np.sqrt(lam); y = X @ w
        wh = X.T @ np.linalg.solve(X @ X.T + 1e-9 * np.eye(D), y)    # minimum-norm interpolant
        out.append(((wh - w) ** 2 * lam).sum() + lam_inf[d:].sum())  # plus the spectrum beyond the d simulated features
    return np.mean(out)
Ds = np.array([30, 100, 300, 1000]); LD = np.array([data_limited(D) for D in Ds])
print("   data-limited (all features, D samples):        " + ", ".join(f"D={D}: {l:.4f}" for D, l in zip(Ds, LD)) + f"; fitted exponent {slope(Ds, LD):.3f} (theory {-a})")

# 2. Quantisation model
aq, K = 0.5, 200000
p = np.arange(1, K + 1) ** -(aq + 1.0); p /= p.sum()
ns = np.array([10, 100, 1000, 10000]); Ln = np.array([p[n:].sum() for n in ns])
print(f"\n2. quanta with frequencies k^-(a+1), a = {aq}")
print("   learn the top n quanta:      " + ", ".join(f"n={n}: {l:.4f}" for n, l in zip(ns, Ln)) + f"; exponent {slope(ns, Ln):.3f} (theory {-aq})")
Dq = np.array([1e4, 1e5, 1e6, 1e7]); LDq = []
for D in Dq:
    seen = rng.poisson(D * p)                                     # occurrences of each quantum in D samples
    LDq.append(p[seen < 5].sum())                                 # quanta seen fewer than 5 times are not learned
LDq = np.array(LDq)
print("   learn quanta seen >= 5 times: " + ", ".join(f"D={D:.0e}: {l:.4f}" for D, l in zip(Dq, LDq)) + f"; exponent {slope(Dq, LDq):.3f} (theory {-aq / (aq + 1):.3f})")

# 3. Chinchilla's parametric fit (Hoffmann et al. 2022, approach 3)
E, A, B, al, be = 1.69, 406.4, 410.7, 0.34, 0.28
print("\n3. compute-optimal model size for L = E + A/N^0.34 + B/D^0.28 with C = 6 N D")
for C in [1e21, 1e23, 1e25]:
    Ngrid = np.logspace(7, 13, 20001); Dgrid = C / (6 * Ngrid); L = E + A / Ngrid ** al + B / Dgrid ** be
    i = np.argmin(L)
    print(f"   C = {C:.0e} FLOPs: N* = {Ngrid[i]:.2e} parameters, D* = {Dgrid[i]:.2e} tokens, D*/N* = {Dgrid[i] / Ngrid[i]:.1f}, loss {L[i]:.3f}")
print(f"   closed form: N* grows like C^(beta/(alpha+beta)) = C^{be / (al + be):.3f}, D* like C^{al / (al + be):.3f}")

# 4. Repeating data (Muennighoff et al. 2023): effective unique tokens D' = U (1 + R* (1 - exp(-R/R*))), R = epochs - 1
Rstar = 15.4
print("\n4. effective data from repeating U unique tokens (R* = 15.4)")
for epochs in [1, 2, 4, 8, 16, 40, 100]:
    R = epochs - 1; eff = 1 + Rstar * (1 - np.exp(-R / Rstar))
    print(f"   {epochs:3d} epochs: worth {eff:5.2f} x U fresh tokens ({eff / epochs:.0%} of the tokens seen)")

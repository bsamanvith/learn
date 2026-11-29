"""Multivariate analysis: Wishart sample covariances, Hotelling's T^2, Mahalanobis distance, MANOVA, canonical correlation.

Run: python3 curriculum/chapters/math/statistics/multivariate-analysis/sims/multivariate_analysis.py
"""

import numpy as np
from scipy import stats

Sig = np.array([[1, 0.9], [0.9, 1]]); delta = np.array([0.3, -0.3]); n = 30


def hotelling2(X, Y):
    n1, n2, p = len(X), len(Y), X.shape[1]
    d = X.mean(0) - Y.mean(0); Sp = ((n1 - 1) * np.cov(X.T) + (n2 - 1) * np.cov(Y.T)) / (n1 + n2 - 2)
    T2 = n1 * n2 / (n1 + n2) * d @ np.linalg.solve(Sp, d); F = T2 * (n1 + n2 - p - 1) / (p * (n1 + n2 - 2))
    return T2, F, stats.f.sf(F, p, n1 + n2 - p - 1)


# 1. Hook
print("1. Two groups of 30, Sigma = [[1, .9], [.9, 1]], mean difference (0.3, -0.3)")
D2 = delta @ np.linalg.solve(Sig, delta); print(f"  population Mahalanobis distance^2 {D2:.3f} (D = {np.sqrt(D2):.3f}); per-variable effect size 0.3")
for seed in range(200):
    r = np.random.default_rng(seed); X = r.multivariate_normal(delta, Sig, n); Y = r.multivariate_normal([0, 0], Sig, n)
    p1 = stats.ttest_ind(X[:, 0], Y[:, 0]).pvalue; p2 = stats.ttest_ind(X[:, 1], Y[:, 1]).pvalue; T2, F, pH = hotelling2(X, Y)
    if p1 > 0.15 and p2 > 0.15 and pH < 1e-4: break
print(f"  seed {seed}: t-test p-values {p1:.3f}, {p2:.3f}; Hotelling T^2 = {T2:.1f}, F = {F:.2f}, p = {pH:.2g}")
print(f"  group means: {np.round(X.mean(0), 3)}, {np.round(Y.mean(0), 3)}")
# power over 5000 replications
rej = np.zeros(3)
for rep in range(5000):
    X = r.multivariate_normal(delta, Sig, n); Y = r.multivariate_normal([0, 0], Sig, n)
    p1 = stats.ttest_ind(X[:, 0], Y[:, 0]).pvalue; p2 = stats.ttest_ind(X[:, 1], Y[:, 1]).pvalue
    rej += [p1 < 0.05, min(p1, p2) < 0.025, hotelling2(X, Y)[2] < 0.05]
print(f"  power at 5%: t-test on variable 1 {rej[0] / 5000:.3f}, Bonferroni on both {rej[1] / 5000:.3f}, Hotelling {rej[2] / 5000:.3f}")
lam = n / 2 * D2;  # noncentrality n1 n2/(n1 + n2) D^2
 print(f"  theory: Hotelling power = P(F'(2, {2 * n - 3}; ncp {lam:.1f}) > crit) = {stats.ncf.sf(stats.f.isf(0.05, 2, 2 * n - 3), 2, 2 * n - 3, lam):.3f}")

# 2. Null distribution and size
print("\n2. Size under H0 (equal means), p = 2, 5, 20, n1 = n2 = 30, 5000 reps")
for p in (2, 5, 20):
    rej = 0
    for rep in range(5000):
        X = r.normal(size=(30, p)); Y = r.normal(size=(30, p)); rej += hotelling2(X, Y)[2] < 0.05
    print(f"  p = {p:2d}: rejection rate {rej / 5000:.3f}")

# 3. Mahalanobis distance
print("\n3. Mahalanobis vs Euclidean distance from 0 under Sigma")
for pt in ([2, 2], [2, -2], [1, -1]):
    v = np.array(pt, float); m = np.sqrt(v @ np.linalg.solve(Sig, v)); print(f"  point {pt}: Euclidean {np.linalg.norm(v):.2f}, Mahalanobis {m:.2f}, chi2_2 tail {stats.chi2.sf(m * m, 2):.2g}")

# 4. Wishart: sample covariance eigenvalues when Sigma = I
print("\n4. Sample covariance of n points with Sigma = I_p: eigenvalue range (Marchenko-Pastur edges (1 -+ sqrt(p/n))^2)")
for p, nn in ((5, 1000), (50, 100), (90, 100)):
    S = np.cov(r.normal(size=(nn, p)).T); ev = np.linalg.eigvalsh(S); g = p / nn
    print(f"  p = {p}, n = {nn}: eigenvalues {ev.min():.3f} to {ev.max():.3f}; MP edges {(1 - np.sqrt(g)) ** 2:.3f} to {(1 + np.sqrt(g)) ** 2:.3f}")

# 5. MANOVA: three groups, p = 3, Wilks' lambda with Bartlett's chi-square
print("\n5. One-way MANOVA, 3 groups of 20, p = 3")
def manova(groups):
    allx = np.vstack(groups); m = allx.mean(0); N = len(allx); g = len(groups); p = allx.shape[1]
    W = sum((G - G.mean(0)).T @ (G - G.mean(0)) for G in groups); B = sum(len(G) * np.outer(G.mean(0) - m, G.mean(0) - m) for G in groups)
    lam = np.linalg.det(W) / np.linalg.det(W + B); chi = -(N - 1 - (p + g) / 2) * np.log(lam)
    return lam, chi, stats.chi2.sf(chi, p * (g - 1)), np.linalg.eigvals(np.linalg.solve(W, B)).real
r = np.random.default_rng(5); gs = [r.normal(size=(20, 3)) + mu for mu in ([0, 0, 0], [0.5, 0, 0], [0, 0.5, 0])]
lam, chi, pv, ev = manova(gs); print(f"  Wilks Lambda {lam:.3f}, Bartlett chi2 {chi:.2f} on 6 df, p = {pv:.3g}; eigenvalues of W^-1 B: {np.round(np.sort(ev)[::-1], 3)}")
rej = 0
for rep in range(3000):
    rej += manova([r.normal(size=(20, 3)) for _ in range(3)])[2] < 0.05
print(f"  size under H0: {rej / 3000:.3f}")

# 6. CCA: X in R^3, Y in R^2 sharing one latent z; population and sample canonical correlations
print("\n6. Canonical correlation: X = (z + e, e, e), Y = (z + e, e); z, e ~ N(0,1) independent")
def cca(X, Y):
    X = X - X.mean(0); Y = Y - Y.mean(0); n = len(X)
    Sxx, Syy, Sxy = X.T @ X / n, Y.T @ Y / n, X.T @ Y / n
    Lx = np.linalg.cholesky(Sxx); Ly = np.linalg.cholesky(Syy)
    M = np.linalg.solve(Lx, Sxy) @ np.linalg.inv(Ly).T
    return np.linalg.svd(M, compute_uv=False)
print("  population: first canonical correlation = corr(z+e1, z+e2) = 0.5, second 0")
for nn in (20, 50, 200, 2000):
    cc = np.array([cca(np.column_stack([z + r.normal(size=nn), r.normal(size=nn), r.normal(size=nn)]), np.column_stack([z + r.normal(size=nn), r.normal(size=nn)])) for z in [r.normal(size=nn) for _ in range(500)]])
    print(f"  n = {nn:4d}: mean sample canonical correlations {np.round(cc.mean(0), 3)}")
# pure noise with p = q = 10, n = 30
cc = np.array([cca(r.normal(size=(30, 10)), r.normal(size=(30, 10))) for _ in range(300)])
print(f"  pure noise, p = q = 10, n = 30: mean first canonical correlation {cc[:, 0].mean():.3f}")

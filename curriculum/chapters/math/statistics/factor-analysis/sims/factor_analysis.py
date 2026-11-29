"""Factor analysis: the one-factor model, EM, PCA versus factor analysis, probabilistic PCA, rotation, choosing k.

Run: python3 curriculum/chapters/math/statistics/factor-analysis/sims/factor_analysis.py
"""

import numpy as np
from scipy import stats


def fa_em(S, k, iters=2000, tol=1e-10, seed=0):
    """Maximum-likelihood factor analysis by EM on a covariance matrix S. Returns (Lambda, psi, iterations)."""
    p = S.shape[0]; r = np.random.default_rng(seed)
    w, V = np.linalg.eigh(S); L = V[:, -k:] * np.sqrt(w[-k:]); psi = np.diag(S).copy() * 0.5
    ll_old = -np.inf
    for it in range(iters):
        Sig = L @ L.T + np.diag(psi); Si = np.linalg.inv(Sig)
        B = L.T @ Si                                   # k x p, E[z | x] = B x
        Ezz = np.eye(k) - B @ L + B @ S @ B.T          # average E[z z^T | x]
        SB = S @ B.T                                   # p x k, average x E[z | x]^T
        L = SB @ np.linalg.inv(Ezz)
        psi = np.maximum(np.diag(S - L @ SB.T), 1e-6)
        Sig = L @ L.T + np.diag(psi)
        ll = -0.5 * (np.linalg.slogdet(Sig)[1] + np.trace(np.linalg.solve(Sig, S)))
        if ll - ll_old < tol: break
        ll_old = ll
    return L, psi, it + 1


def sample(L, psi, n, r):
    z = r.standard_normal((n, L.shape[1])); return z @ L.T + r.standard_normal((n, len(psi))) * np.sqrt(psi)


def sgn(L):
    return L * np.sign(L.sum(0))


# 1. Hook: six tests, one ability.
lam = np.array([0.9, 0.8, 0.7, 0.6, 0.5, 0.4]); psi = 1 - lam ** 2; n = 500
print("1. One factor, loadings", lam, " unique variances", np.round(psi, 2))
R = lam[:, None] * lam[None, :]; np.fill_diagonal(R, 1)
print("  population correlations: r_12 =", R[0, 1], " r_56 =", R[4, 5], " tetrad r12 r34 - r13 r24 =", round(R[0, 1] * R[2, 3] - R[0, 2] * R[1, 3], 12))
r = np.random.default_rng(1); X = sample(lam[:, None], psi, n, r); C = np.corrcoef(X.T)
w, V = np.linalg.eigh(C); pc = V[:, -1] * np.sqrt(w[-1]); pc *= np.sign(pc.sum())
L, ps, its = fa_em(C, 1)
print(f"  first PC explains {w[-1] / 6:.3f} of total variance; common variance is {np.sum(lam ** 2) / 6:.3f}")
print("  PCA loadings  ", np.round(pc, 3))
print("  FA  loadings  ", np.round(sgn(L)[:, 0], 3), f" (EM iterations {its})")
print("  FA  uniqueness", np.round(ps, 3))
# population versions
w0, V0 = np.linalg.eigh(R); pc0 = V0[:, -1] * np.sqrt(w0[-1]); pc0 *= np.sign(pc0.sum())
print("  population PCA loadings", np.round(pc0, 3), " eigenvalue", round(w0[-1], 3))

# 2. PCA vs FA when one variable is very noisy (covariance, not correlation).
print("\n2. Covariance analysis, variable 6 gets unique variance psi6")
for psi6 in [0.84, 4, 9]:
    ps0 = psi.copy(); ps0[5] = psi6; Sig = np.outer(lam, lam) + np.diag(ps0)
    w, V = np.linalg.eigh(Sig); pc = V[:, -1] * np.sqrt(w[-1]); pc *= np.sign(pc[0] + 1e-12) if abs(pc[0]) > 1e-9 else 1
    L, ps, its = fa_em(Sig, 1)
    cosang = abs(pc @ lam) / np.linalg.norm(pc) / np.linalg.norm(lam)
    print(f"  psi6 = {psi6}: PC1 loadings {np.round(pc, 2)}, angle to truth {np.degrees(np.arccos(min(1, cosang))):.1f} deg;  FA {np.round(np.abs(L[:, 0]), 3)} ({its} its)")

# 3. Probabilistic PCA: isotropic noise, closed form.
print("\n3. Probabilistic PCA closed form vs EM with equal psi")
W = np.array([[1, 0], [0.8, 0.3], [0.6, 0.6], [0.2, 0.9], [0, 1], [0.5, -0.5]]); s2 = 0.3
Sig = W @ W.T + s2 * np.eye(6); w, V = np.linalg.eigh(Sig); w, V = w[::-1], V[:, ::-1]
print("  eigenvalues", np.round(w, 3), "; sigma^2_ML = mean of last 4 =", round(w[2:].mean(), 4))
Wml = V[:, :2] * np.sqrt(w[:2] - w[2:].mean()); print("  W_ML W_ML^T equals W W^T:", np.allclose(Wml @ Wml.T, W @ W.T))

# 4. Rotation: two factors, verbal and quantitative.
print("\n4. Rotation and varimax")
L2 = np.array([[0.8, 0.1], [0.75, 0.15], [0.7, 0.0], [0.1, 0.8], [0.2, 0.7], [0.05, 0.75]])
def varimax_crit(L):
    h = (L ** 2); return np.sum(h.var(0) * len(L))  # sum over factors of sum_i l^4 - (sum_i l^2)^2/p
def rot(t): return np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]])
th = np.radians(35); Lr = L2 @ rot(th)
print("  rotated by 35 deg:", np.round(Lr, 3).tolist())
print("  L L^T unchanged:", np.allclose(Lr @ Lr.T, L2 @ L2.T))
ts = np.radians(np.arange(0, 90, 0.5)); cr = [varimax_crit(Lr @ rot(-t)) for t in ts]
print(f"  varimax criterion maximised at {np.degrees(ts[int(np.argmax(cr))]):.1f} deg back-rotation (truth 35)")
print(f"  criterion: unrotated truth {varimax_crit(L2):.4f}, rotated {varimax_crit(Lr):.4f}")

# 5. Choosing k: degrees of freedom and the likelihood-ratio test.
print("\n5. Degrees of freedom ((p - k)^2 - (p + k))/2")
for p_, k_ in [(6, 1), (6, 2), (6, 3), (10, 3), (10, 4)]:
    print(f"  p = {p_}, k = {k_}: {((p_ - k_) ** 2 - (p_ + k_)) / 2:.0f}")
r = np.random.default_rng(3); n = 300; X = sample(L2, 1 - (L2 ** 2).sum(1), n, r); S = np.cov(X.T)
for k in [1, 2]:
    L, ps, its = fa_em(S, k); Sig = L @ L.T + np.diag(ps)
    stat = (n - 1 - (2 * 6 + 4 * k + 5) / 6) * (np.linalg.slogdet(Sig)[1] - np.linalg.slogdet(S)[1])
    df = ((6 - k) ** 2 - (6 + k)) / 2
    print(f"  k = {k}: Bartlett LR statistic {stat:.2f}, df {df:.0f}, p = {stats.chi2.sf(stat, df):.3g} ({its} EM its)")

# 6. Size of the k = 1 test under the null, and EM speed vs uniqueness.
rej = 0; N = 2000; r = np.random.default_rng(4)
for _ in range(N):
    X = sample(lam[:, None], psi, 200, r); S = np.cov(X.T); L, ps, _ = fa_em(S, 1, iters=500, tol=1e-9)
    Sig = L @ L.T + np.diag(ps); stat = (199 - (12 + 4 + 5) / 6) * (np.linalg.slogdet(Sig)[1] - np.linalg.slogdet(S)[1])
    rej += stats.chi2.sf(stat, 9) < 0.05
print(f"\n6. Size of the k = 1 LR test (n = 200, {N} reps): {rej / N:.3f}")

# 7. Heywood case: a loading near 1.
lamH = np.array([0.99, 0.7, 0.6, 0.5]); r = np.random.default_rng(7); X = sample(lamH[:, None], 1 - lamH ** 2, 60, r)
L, ps, its = fa_em(np.corrcoef(X.T), 1)
print(f"7. Heywood: loadings {np.round(np.abs(L[:, 0]), 3)}, uniquenesses {np.round(ps, 4)}")

# 8. Factor scores: regression (Thomson) score reliability.
Sig = np.outer(lam, lam) + np.diag(psi); b = np.linalg.solve(Sig, lam)
print(f"8. Regression factor score: weights {np.round(b, 3)}, corr with z = {np.sqrt(lam @ b):.3f}; equal-weight sum corr = {lam.sum() / np.sqrt(np.ones(6) @ Sig @ np.ones(6)):.3f}")

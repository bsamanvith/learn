"""Random matrix theory: numbers quoted in the chapter.

1. Wigner semicircle: GOE eigenvalues, fraction in [-1, 1], moments against Catalan numbers.
2. Spacings: GOE against the Wigner surmise and against Poisson (independent points).
3. Largest eigenvalue: 2 + n^{-2/3} TW_1 (TW_1 mean -1.2065, sd 1.2680).
4. Marchenko-Pastur: sample covariance eigenvalues with gamma = d/n = 0.5; edges (1 +- sqrt(gamma))^2.
5. Spiked covariance (BBP): outlier location and eigenvector overlap above sqrt(gamma); nothing below.
6. Ridgeless least squares: test risk against gamma, the double-descent peak at gamma = 1.
7. Free probability: A + O B O^T with A, B = diag(+-1) gives the arcsine law; sum of two Wigners is a Wigner.
"""
import numpy as np
from math import sqrt, pi, asin

rng = np.random.default_rng(17)

def goe(n):
    A = rng.normal(size=(n, n)); return (A + A.T) / np.sqrt(2 * n)   # off-diagonal variance 1/n

# 1. Semicircle
n = 2000
ev = np.linalg.eigvalsh(goe(n))
semi_frac = (sqrt(3) + 2 * pi / 3) / (2 * pi)   # integral of sqrt(4 - x^2)/(2 pi) over [-1, 1]
print(f"[semicircle] n={n}: fraction of eigenvalues in [-1, 1] = {np.mean(np.abs(ev) <= 1):.4f} vs {semi_frac:.4f}; extreme {ev.min():.3f}, {ev.max():.3f}")
for kk, cat in ((2, 1), (4, 2), (6, 5), (8, 14)):
    print(f"[moments] (1/n) tr W^{kk} = {np.mean(ev ** kk):.4f} vs Catalan {cat}")

# 2. Spacings in the bulk, unfolded with the semicircle density.
def unfold(ev):
    F = lambda x: 0.5 + (x * np.sqrt(4 - x * x) / 2 + 2 * np.arcsin(x / 2)) / (2 * pi)
    return len(ev) * F(np.clip(ev, -2, 2))
sp = []
for _ in range(20):
    e = np.sort(np.linalg.eigvalsh(goe(400))); u = unfold(e)
    mid = (np.abs(e) < 1.0); s = np.diff(u)[mid[:-1]]; sp.extend(s / s.mean())
sp = np.array(sp)
surmise_small = 1 - np.exp(-pi * 0.1 ** 2 / 4)
print(f"[spacing] GOE: P(s < 0.1) = {np.mean(sp < 0.1):.4f} (surmise {surmise_small:.4f}); Poisson would give {1 - np.exp(-0.1):.4f}; var of s {sp.var():.3f} (surmise {4/pi - 1:.3f}, Poisson 1)")

# 3. Largest eigenvalue fluctuations
for n in (50, 200, 800):
    lm = np.array([np.linalg.eigvalsh(goe(n))[-1] for _ in range(300 if n < 800 else 100)])
    tw = (lm - 2) * n ** (2 / 3)
    print(f"[edge] n={n}: n^(2/3)(lambda_max - 2): mean {tw.mean():.3f}, sd {tw.std():.3f} (TW1: -1.2065, 1.2680)")

# 4. Marchenko-Pastur
n, d = 4000, 2000; g = d / n
X = rng.normal(size=(n, d)); S = X.T @ X / n
ev = np.linalg.eigvalsh(S)
lo, hi = (1 - sqrt(g)) ** 2, (1 + sqrt(g)) ** 2
print(f"[MP] gamma=0.5: eigenvalues in [{ev.min():.4f}, {ev.max():.4f}] vs [{lo:.4f}, {hi:.4f}]; mean {ev.mean():.4f} (1); var {ev.var():.4f} (gamma = {g})")
print(f"[MP] condition number {ev.max()/ev.min():.1f} vs {hi/lo:.1f}, although the true covariance is the identity")

# 5. Spiked model: Sigma = I + theta v v^T.
n, d = 2000, 1000; g = d / n
for theta in (0.3, 0.5, 1.0, 2.0, 4.0):
    v = np.zeros(d); v[0] = 1
    X = rng.normal(size=(n, d)); X[:, 0] *= sqrt(1 + theta)
    S = X.T @ X / n; w, U = np.linalg.eigh(S)
    top, u = w[-1], U[:, -1]
    if theta > sqrt(g):
        loc = (1 + theta) * (1 + g / theta); ov = (1 - g / theta ** 2) / (1 + g / theta)
    else:
        loc = (1 + sqrt(g)) ** 2; ov = 0.0
    print(f"[BBP] gamma=0.5, theta={theta}: top eigenvalue {top:.3f} vs {loc:.3f}; overlap^2 {u[0]**2:.3f} vs {ov:.3f}")

# 6. Ridgeless regression: y = X beta + noise, beta with |beta|^2 = 1, sigma^2 = 0.25; min-norm least squares.
n_tr, sig2, R = 200, 0.25, 30
for gam in (0.2, 0.5, 0.8, 0.95, 1.05, 1.5, 3.0):
    d = int(round(gam * n_tr)); risk = []
    for _ in range(R):
        beta = rng.normal(size=d); beta /= np.linalg.norm(beta)
        X = rng.normal(size=(n_tr, d)); y = X @ beta + sqrt(sig2) * rng.normal(size=n_tr)
        bh = np.linalg.pinv(X) @ y
        risk.append(np.sum((bh - beta) ** 2))     # excess test risk for isotropic x
    if gam < 1: th = sig2 * gam / (1 - gam)
    else: th = (1 - 1 / gam) + sig2 / (gam - 1)
    print(f"[ridgeless] gamma={gam}: excess risk {np.median(risk):.3f} (median of {R}) vs theory {th:.3f}")

# 7. Free probability.
n = 2000
A = np.diag(np.r_[np.ones(n // 2), -np.ones(n // 2)])
Qm, _ = np.linalg.qr(rng.normal(size=(n, n)))
ev = np.linalg.eigvalsh(A + Qm @ A @ Qm.T)
arc = lambda x: 0.5 + np.arcsin(x / 2) / pi
print(f"[free] A + O A O^T: P(|x| <= 1) = {np.mean(np.abs(ev) <= 1):.4f} vs arcsine {arc(1) - arc(-1):.4f}; commuting sum would be {{-2, 0, 2}} w.p. 1/4, 1/2, 1/4")
ev = np.linalg.eigvalsh(goe(n) + goe(n))
print(f"[free] W1 + W2: largest eigenvalue {ev.max():.3f} vs 2 sqrt(2) = {2*sqrt(2):.3f}")

# 8. RM.15: optimally tuned ridge removes the peak. Objective |y - Xb|^2/n + lam |b|^2 with lam = sigma^2 d / n.
n_tr, sig2, R = 200, 0.25, 30
for gam in (0.5, 0.95, 1.0, 1.05, 2.0):
    d = int(round(gam * n_tr)); risk = []
    for _ in range(R):
        beta = rng.normal(size=d); beta /= np.linalg.norm(beta)
        X = rng.normal(size=(n_tr, d)); y = X @ beta + sqrt(sig2) * rng.normal(size=n_tr)
        lam = sig2 * d / n_tr
        bh = np.linalg.solve(X.T @ X / n_tr + lam * np.eye(d), X.T @ y / n_tr)
        risk.append(np.sum((bh - beta) ** 2))
    print(f"[RM.15] ridge lam = sigma^2 gamma, gamma={gam}: excess risk {np.median(risk):.3f}")

# 9. RM.7: 2x2 GOE gap; RM.8 optimum
a = rng.normal(size=10**6); c = rng.normal(size=10**6); b = rng.normal(scale=sqrt(0.5), size=10**6)
gap = np.sqrt((a - c) ** 2 + 4 * b ** 2); s = gap / gap.mean()
print(f"[RM.7] 2x2 GOE: normalised gap P(s < 0.1) = {np.mean(s < 0.1):.5f} vs surmise {1 - np.exp(-pi * 0.01 / 4):.5f}")
print(f"[RM.8] sigma=0.5: best gamma > 1 is 1/(1 - sigma) = 2, risk {(1 - 1/2) + 0.25/(2 - 1):.3f}")

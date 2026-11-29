"""Lagrange multipliers and the KKT conditions: every worked example in the text, checked numerically.

Run: python3 curriculum/chapters/math/optimisation/lagrange-and-kkt/sims/lagrange_kkt.py
"""

import numpy as np

np.set_printoptions(precision=4, suppress=True)
rng = np.random.default_rng(0)

# (a) min (x - 2)^2 + 2 (y - 1.5)^2 on the unit circle x^2 + y^2 = 1.
f = lambda p: (p[0] - 2) ** 2 + 2 * (p[1] - 1.5) ** 2
t = np.linspace(0, 2 * np.pi, 2_000_001)
vals = (np.cos(t) - 2) ** 2 + 2 * (np.sin(t) - 1.5) ** 2
p = np.array([np.cos(t[vals.argmin()]), np.sin(t[vals.argmin()])])
gf = np.array([2 * (p[0] - 2), 4 * (p[1] - 1.5)]); gg = 2 * p
lam = -gf @ gg / (gg @ gg)
print("(a) circle: x* =", p, " f* =", round(f(p), 4), " lambda =", round(lam, 4),
      " residual |grad f + lam grad g| =", f"{np.linalg.norm(gf + lam * gg):.1e}")
# Sensitivity: relax to x^2 + y^2 = 1 + c; the best value changes at rate -lambda.
def best(r2):
    r = np.sqrt(r2); v = (r * np.cos(t) - 2) ** 2 + 2 * (r * np.sin(t) - 1.5) ** 2; return v.min()
c = 1e-3
print("    d f*/dc by finite differences =", round((best(1 + c) - best(1 - c)) / (2 * c), 4), " (-lambda =", round(-lam, 4), ")")

# (faded) min x^2 + y^2 subject to x + 2y >= 2.
lam2 = 0.8; xy = np.array([lam2 / 2, lam2])
print("(faded) x* =", xy, " f* =", xy @ xy, " lambda =", lam2, " check: on the line?", xy[0] + 2 * xy[1])
grid = rng.uniform(-3, 3, (200000, 2)); feas = grid[grid[:, 0] + 2 * grid[:, 1] >= 2]
print("        best of 200k random feasible points:", round((feas ** 2).sum(1).min(), 4), ">= 0.8")

# (b) The maximum-entropy die with mean 4.5.
faces = np.arange(1, 7)
gibbs = lambda b: np.exp(b * faces) / np.exp(b * faces).sum()
lo, hi = -5.0, 5.0
for _ in range(200):
    mid = (lo + hi) / 2; lo, hi = (mid, hi) if gibbs(mid) @ faces < 4.5 else (lo, mid)
pd = gibbs(lo)
print("(b) max-entropy die: beta =", round(lo, 4), " p =", pd, " entropy =", round(-(pd * np.log(pd)).sum(), 4))

# (c) Hard-margin SVM on six points. Solve the KKT system exactly: guess the support set S, solve
#     y_i (w.x_i + b) = 1 on S with w = sum_S alpha_i y_i x_i and sum_S alpha_i y_i = 0, and keep the guess
#     whose alphas are >= 0 and whose other margins are >= 1. Convexity makes that point the optimum.
from itertools import combinations
X = np.array([[2.0, 2.0], [3.0, 0.5], [4.0, 3.0], [0.0, 0.0], [1.0, -1.0], [-1.0, 0.5]]); y = np.array([1, 1, 1, -1, -1, -1.0])
n = len(y); found = None
for r in range(2, n + 1):
    for S in combinations(range(n), r):
        S = list(S); Z = X[S] * y[S][:, None]
        M = np.zeros((r + 1, r + 1)); M[:r, :r] = Z @ Z.T; M[:r, r] = y[S]; M[r, :r] = y[S]
        try: sol = np.linalg.solve(M, np.r_[np.ones(r), 0.0])
        except np.linalg.LinAlgError: continue
        al, b = sol[:r], sol[r]; w = al @ Z
        if (al >= -1e-12).all() and (y * (X @ w + b) >= 1 - 1e-9).all(): found = (S, al, w, b); break
    if found: break
S, al, w, b = found
alpha = np.zeros(n); alpha[S] = al
print("(c) SVM: alpha =", alpha, " w =", w, " b =", round(b, 4))
print("    margins y(w.x + b) =", y * (X @ w + b), " support vectors:", S, " width 2/|w| =", round(2 / np.linalg.norm(w), 4))
print("    dual value sum(alpha) - |w|^2/2 =", round(alpha.sum() - w @ w / 2, 6), " primal |w|^2/2 =", round(w @ w / 2, 6))

# (d) Water-filling: maximise sum log(alpha_i + x_i) subject to sum x_i = 1, x >= 0.
alpha = np.array([0.8, 1.0, 1.5, 2.5])
lo, hi = 0.0, 10.0
for _ in range(200):
    nu = (lo + hi) / 2; xw = np.maximum(nu - alpha, 0); lo, hi = (nu, hi) if xw.sum() < 1 else (lo, nu)
xw = np.maximum(lo - alpha, 0)
print("(d) water level 1/lambda =", round(lo, 4), " x =", xw, " sum =", round(xw.sum(), 6),
      " multipliers on x >= 0:", np.round(1 / lo - 1 / (alpha + xw), 4))

# (e) Trust region: maximise g.d subject to d^T F d / 2 <= delta.
F = np.array([[4.0, 1.0], [1.0, 2.0]]); g = np.array([1.0, 1.0]); delta = 0.01
Fi_g = np.linalg.solve(F, g); d = np.sqrt(2 * delta / (g @ Fi_g)) * Fi_g
th = np.linspace(0, 2 * np.pi, 400001); U = np.stack([np.cos(th), np.sin(th)], 1)
scale = np.sqrt(2 * delta / np.einsum('ij,jk,ik->i', U, F, U)); best_dir = (U * scale[:, None])[(U * scale[:, None]) @ g == ((U * scale[:, None]) @ g).max()][0]
print("(e) trust region: d* = sqrt(2 delta / g'F^-1 g) F^-1 g =", d, " brute force on the boundary:", best_dir,
      " gain", round(g @ d, 5), "vs", round(g @ best_dir, 5))

# Constraint qualification failure: min x subject to x^2 <= 0.
print("(CQ) min x s.t. x^2 <= 0: x* = 0, grad f = 1, grad h = 2x* = 0, so 1 + lambda * 0 = 0 has no solution.")

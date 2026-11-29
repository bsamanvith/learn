"""Joint, marginal and conditional distributions: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/probability/joint-and-conditional/sims/joint_and_conditional.py
"""

import numpy as np
from scipy import stats

rng = np.random.default_rng(0)

print("1. The joint table (rows X = 0, 1, 2; columns Y = 0, 1)")
p = np.array([[0.10, 0.20], [0.25, 0.15], [0.05, 0.25]])
x, y = np.array([0, 1, 2]), np.array([0, 1])
pX, pY = p.sum(1), p.sum(0)
print(f"   marginals p_X = {pX}, p_Y = {pY}, total {p.sum():.2f}")
q = p[:, 1] / pX
print(f"   P(Y = 1 | X = x) = {np.round(q, 4)}")
EX, EY = pX @ x, pY @ y
EXY = sum(p[i, j] * x[i] * y[j] for i in range(3) for j in range(2))
VX, VY = pX @ x**2 - EX**2, pY @ y**2 - EY**2
cov = EXY - EX * EY
print(f"   E X = {EX:.3f}, E Y = {EY:.3f}, E XY = {EXY:.3f}, Cov = {cov:.3f}, Var X = {VX:.3f}, Var Y = {VY:.3f}, corr = {cov/np.sqrt(VX*VY):.4f}")
EVar = pX @ (q * (1 - q)); VarE = pX @ (q - EY) ** 2
print(f"   Adam: E[E[Y|X]] = {pX @ q:.3f} = E Y.  Eve: E[Var(Y|X)] = {EVar:.4f}, Var(E[Y|X]) = {VarE:.4f}, sum {EVar + VarE:.4f} = Var Y {VY:.4f}")
print(f"   independent? p(0,0) = 0.10 vs p_X(0) p_Y(0) = {pX[0]*pY[0]:.2f}")

print("\n2. Heights: (X, Y) bivariate normal, means 170, sd 7, corr 0.5")
mu, s, r = 170, 7, 0.5
cm, csd = mu + r * (184 - mu), s * np.sqrt(1 - r**2)
print(f"   E[Y | X = 184] = {cm:.1f}, sd(Y | X) = {csd:.2f}")
Z = rng.multivariate_normal([mu, mu], [[s*s, r*s*s], [r*s*s, s*s]], size=2_000_000)
sel = np.abs(Z[:, 0] - 184) < 0.5
print(f"   simulated: among {sel.sum():,} with X within 0.5 of 184, mean Y {Z[sel,1].mean():.2f}, sd {Z[sel,1].std():.2f}")
print(f"   P(Y > 184 | X = 184) = {stats.norm.sf(184, cm, csd):.4f}; simulated {np.mean(Z[sel,1] > 184):.4f}")

print("\n3. Zero correlation, total dependence: X ~ N(0,1), Y = X^2")
X = rng.standard_normal(2_000_000)
print(f"   sample corr(X, X^2) = {np.corrcoef(X, X**2)[0,1]:.4f}  (exactly 0: E X^3 = 0)")

print("\n4. Log-normal: Y = e^X, X ~ N(0,1); density at y = 2 by the formula vs a histogram")
f = stats.norm.pdf(np.log(2)) / 2
Y = np.exp(X)
h = np.mean(np.abs(Y - 2) < 0.01) / 0.02
print(f"   formula phi(log 2)/2 = {f:.4f}, histogram {h:.4f}, scipy lognorm {stats.lognorm.pdf(2, 1):.4f}")
print(f"   E Y = e^(1/2) = {np.exp(0.5):.4f}, simulated {Y.mean():.4f}")

print("\n5. Box–Muller: R = sqrt(-2 log U1), Theta = 2 pi U2 gives independent N(0,1)")
U1, U2 = rng.random(1_000_000), rng.random(1_000_000)
R, T = np.sqrt(-2 * np.log(U1)), 2 * np.pi * U2
A, B = R * np.cos(T), R * np.sin(T)
print(f"   means {A.mean():.4f} {B.mean():.4f}, variances {A.var():.4f} {B.var():.4f}, corr {np.corrcoef(A, B)[0,1]:.4f}")
print(f"   KS p-value against N(0,1): {stats.kstest(A, 'norm').pvalue:.3f}")

print("\n6. Faded example: Var(X + Y) and Var(X - Y) for the table")
print(f"   Var(X+Y) = {VX + VY + 2*cov:.3f}, Var(X-Y) = {VX + VY - 2*cov:.3f}")
s_ = (x[:, None] + y[None, :]); d_ = (x[:, None] - y[None, :])
print(f"   direct: {(p*s_**2).sum() - (p*s_).sum()**2:.3f}, {(p*d_**2).sum() - (p*d_).sum()**2:.3f}")

print("\n7. Three-variable Gaussian conditioning (Schur complement)")
Sig = np.array([[2.0, 0.8, 0.5], [0.8, 1.0, 0.3], [0.5, 0.3, 1.5]])
m = np.array([1.0, 0.0, -1.0])
a, b = [0], [1, 2]
xb = np.array([1.0, 0.0])
K = Sig[np.ix_(a, b)] @ np.linalg.inv(Sig[np.ix_(b, b)])
cmean = m[a] + K @ (xb - m[b]); cvar = Sig[np.ix_(a, a)] - K @ Sig[np.ix_(b, a)]
print(f"   E[X1 | X2 = 1, X3 = 0] = {cmean[0]:.4f}, Var = {cvar[0,0]:.4f}")
W = rng.multivariate_normal(m, Sig, size=4_000_000)
# Regress X1 on (1, X2, X3) over the whole sample: the fitted line is E[X1 | X2, X3], the residual variance is Var(X1 | X2, X3).
D = np.column_stack([np.ones(len(W)), W[:, 1], W[:, 2]])
coef, *_ = np.linalg.lstsq(D, W[:, 0], rcond=None)
res = W[:, 0] - D @ coef
print(f"   least squares on 4M draws: E[X1 | 1, 0] = {coef[0] + coef[1]:.4f}, residual variance {res.var():.4f}")

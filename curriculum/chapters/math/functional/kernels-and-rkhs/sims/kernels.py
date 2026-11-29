"""Kernels and RKHS: numbers quoted in the tour and text. Run: python3 kernels.py"""
import numpy as np
rng = np.random.default_rng(0)

# 1. Which functions of x - y are kernels? Smallest Gram eigenvalue on 40 points in [0, 4],
#    and the minimum of the Fourier transform (Bochner: a kernel iff the transform is >= 0).
x = np.linspace(0, 4, 40); d = x[:, None] - x[None, :]
cands = {"exp(-d^2)": np.exp(-d ** 2), "exp(-|d|)": np.exp(-np.abs(d)), "exp(-d^4)": np.exp(-d ** 4),
         "1/(1+d^2)": 1 / (1 + d ** 2), "max(0, 1-|d|)": np.maximum(0, 1 - np.abs(d)), "cos(d)": np.cos(d),
         "1{|d|<1}": (np.abs(d) < 1).astype(float)}
t = np.linspace(-30, 30, 60001); dt = t[1] - t[0]
fns = {"exp(-d^2)": lambda s: np.exp(-s ** 2), "exp(-|d|)": lambda s: np.exp(-np.abs(s)), "exp(-d^4)": lambda s: np.exp(-s ** 4),
       "max(0, 1-|d|)": lambda s: np.maximum(0, 1 - np.abs(s)),
       "1{|d|<1}": lambda s: (np.abs(s) < 1).astype(float)}
w = np.linspace(0, 12, 1201)
for name, K in cands.items():
    lam = np.linalg.eigvalsh(K).min()
    ft = ""
    if name in fns:
        F = np.array([np.sum(fns[name](t) * np.cos(om * t)) * dt for om in w])
        ft = f"; min of Fourier transform {F.min():+.4f} (at omega = {w[F.argmin()]:.2f})"
    if name == "1/(1+d^2)": ft = "; Fourier transform pi e^(-|omega|) > 0 (exact)"
    if name == "cos(d)": ft = "; a kernel with a 2-dimensional feature map (cos x, sin x)"
    print(f"1. {name:14s}: smallest Gram eigenvalue {lam:+.2e}{ft}")

# 2. The polynomial kernel (x.y + 1)^2 on R^2 is a dot product of 6 explicit features.
def phi(v):
    a, b = v; r2 = np.sqrt(2)
    return np.array([a * a, b * b, r2 * a * b, r2 * a, r2 * b, 1.0])
u, v = rng.standard_normal(2), rng.standard_normal(2)
print(f"2. (u.v + 1)^2 = {(u @ v + 1) ** 2:.10f}, phi(u).phi(v) = {phi(u) @ phi(v):.10f}")
print(f"2. degree-p polynomial kernel on R^d has C(d + p, p) features: d = 100, p = 3 gives {int(np.prod(range(101, 104)) / 6)}")

# 3. Random Fourier features for the Gaussian kernel exp(-|x-y|^2 / (2 l^2)) on R^5, l = 1.
X = rng.standard_normal((200, 5)); D2 = ((X[:, None] - X[None]) ** 2).sum(-1); K = np.exp(-D2 / 2)
for D in (10, 100, 1000, 10000):
    W = rng.standard_normal((5, D)); b = rng.uniform(0, 2 * np.pi, D)
    Z = np.sqrt(2 / D) * np.cos(X @ W + b)
    print(f"3. random Fourier features, D = {D:5d}: max |K - Z Z^T| = {np.abs(K - Z @ Z.T).max():.3f}, "
          f"mean {np.abs(K - Z @ Z.T).mean():.4f}")

# 4. Kernel ridge regression on 25 noisy samples of f*(x) = sin(2 pi x) + 0.5 x on [0, 1], noise 0.2.
n = 25
xs = np.sort(rng.uniform(0, 1, n)); fstar = lambda z: np.sin(2 * np.pi * z) + 0.5 * z
ys = fstar(xs) + 0.2 * rng.standard_normal(n)
xt = np.linspace(0, 1, 1001)
def rbf(a, b, l): return np.exp(-(a[:, None] - b[None, :]) ** 2 / (2 * l * l))
print(f"4. data: n = {n}, noise sd 0.2; xs[:3] = {np.round(xs[:3], 3)}")
for l in (0.02, 0.1, 0.5):
    for lam in (1e-6, 1e-2, 1):
        Kx = rbf(xs, xs, l); a = np.linalg.solve(Kx + lam * np.eye(n), ys)
        fit = rbf(xt, xs, l) @ a
        tr = np.mean((Kx @ a - ys) ** 2); te = np.sqrt(np.mean((fit - fstar(xt)) ** 2))
        print(f"4. RBF l = {l:4}, lambda = {lam:g}: train MSE {tr:.4f}, RMS error vs f* {te:.3f}, ||f||_H^2 = {a @ Kx @ a:.1f}")

# 5. Representer theorem: adding 200 extra centres does not lower the regularised objective.
l, lam = 0.1, 1e-2
Kx = rbf(xs, xs, l); a = np.linalg.solve(Kx + lam * np.eye(n), ys)
obj = lambda pred, norm2: np.sum((pred - ys) ** 2) + lam * norm2
J_rep = obj(Kx @ a, a @ Kx @ a)
Z = np.r_[xs, np.linspace(0, 1, 200)]
Kzz = rbf(Z, Z, l) + 1e-10 * np.eye(len(Z)); Kxz = rbf(xs, Z, l)
# minimise |Kxz c - y|^2 + lam c^T Kzz c  ->  (Kxz^T Kxz + lam Kzz) c = Kxz^T y
c = np.linalg.lstsq(Kxz.T @ Kxz + lam * Kzz, Kxz.T @ ys, rcond=None)[0]
J_big = obj(Kxz @ c, c @ Kzz @ c)
print(f"5. objective with the n data centres {J_rep:.6f}; with 225 centres {J_big:.6f}")

# 6. GP posterior mean = kernel ridge regression with lambda = noise variance.
s2 = 0.04
gp = rbf(xt, xs, l) @ np.linalg.solve(rbf(xs, xs, l) + s2 * np.eye(n), ys)
krr = rbf(xt, xs, l) @ np.linalg.solve(Kx + s2 * np.eye(n), ys)
print(f"6. GP posterior mean vs KRR (lambda = 0.04): max difference {np.abs(gp - krr).max():.1e}")

# 7. The Brownian-motion kernel min(x, y) on [0, 1]: its RKHS is {f : f(0) = 0, f' in L2}, norm^2 = int f'^2.
#    Interpolation with it is piecewise linear, and alpha^T K alpha = int f'^2.
xk = np.array([0.2, 0.5, 0.7, 1.0]); yk = np.array([0.4, -0.2, 0.3, 0.1])
Kb = np.minimum(xk[:, None], xk[None, :]); ab = np.linalg.solve(Kb, yk)
fb = np.minimum(xt[:, None], xk[None, :]) @ ab
lin = np.interp(xt, np.r_[0, xk], np.r_[0, yk])
slopes = np.diff(np.r_[0, yk]) / np.diff(np.r_[0, xk]); energy = np.sum(slopes ** 2 * np.diff(np.r_[0, xk]))
print(f"7. min-kernel interpolant vs piecewise linear: max diff {np.abs(fb - lin).max():.1e}; "
      f"alpha^T K alpha = {ab @ Kb @ ab:.4f}, int f'^2 = {energy:.4f}")

# 8. Mercer spectra: eigenvalues of K/n for 1000 uniform points on [0, 1].
xm = np.sort(rng.uniform(0, 1, 1000))
for name, K in (("RBF l = 0.1", rbf(xm, xm, 0.1)), ("Laplace l = 0.1", np.exp(-np.abs(xm[:, None] - xm[None]) / 0.1)),
                ("min(x, y)", np.minimum(xm[:, None], xm[None]))):
    ev = np.sort(np.linalg.eigvalsh(K / len(xm)))[::-1]
    print(f"8. {name:16s}: eigenvalues 1, 5, 10, 20: {ev[0]:.2e}, {ev[4]:.2e}, {ev[9]:.2e}, {ev[19]:.2e}")
print(f"8. min(x, y) theory: lambda_k = 1 / ((k - 1/2) pi)^2 = {1/(0.5*np.pi)**2:.2e}, {1/(4.5*np.pi)**2:.2e}, {1/(9.5*np.pi)**2:.2e}, {1/(19.5*np.pi)**2:.2e}")

# 9. Evaluation is bounded in an RKHS: |f(x)| <= sqrt(k(x, x)) ||f||_H. Check on the KRR fit above.
fit = rbf(xt, xs, l) @ a
print(f"9. RBF fit: max |f(x)| = {np.abs(fit).max():.3f} <= sqrt(k(x,x)) ||f||_H = {np.sqrt(a @ Kx @ a):.3f}")

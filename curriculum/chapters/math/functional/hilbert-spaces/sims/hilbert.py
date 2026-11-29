"""Hilbert spaces: numbers quoted in the tour and text. Run: python3 hilbert.py"""
import numpy as np
from numpy.polynomial import legendre as Lg

# Gauss-Legendre quadrature on [a, b], accurate for smooth integrands.
def gl(a, b, n=200):
    x, w = Lg.leggauss(n)
    return 0.5 * (b - a) * x + 0.5 * (b + a), 0.5 * (b - a) * w

# 1. Best L2 polynomial approximation of e^x on [0, 1]: normal equations with the Hilbert matrix
#    versus projection onto orthonormal shifted Legendre polynomials.
x, w = gl(0, 1)
f = np.exp(x)
def l2(g): return np.sqrt(np.sum(w * g ** 2))
for n in (3, 6, 9, 12, 15):
    H = np.array([[1 / (i + j + 1) for j in range(n + 1)] for i in range(n + 1)])
    rhs = np.array([np.sum(w * x ** i * f) for i in range(n + 1)])
    c = np.linalg.solve(H, rhs)
    p_ne = sum(c[i] * x ** i for i in range(n + 1))
    # orthonormal shifted Legendre: phi_k(x) = sqrt(2k+1) P_k(2x - 1)
    p_or = np.zeros_like(x)
    for k in range(n + 1):
        phi = np.sqrt(2 * k + 1) * Lg.legval(2 * x - 1, [0] * k + [1])
        p_or += np.sum(w * f * phi) * phi
    print(f"1. e^x on [0,1], degree {n:2d}: cond(Hilbert) = {np.linalg.cond(H):.1e}; "
          f"L2 error normal equations {l2(f - p_ne):.1e}, orthonormal basis {l2(f - p_or):.1e}")

# 2. Parallelogram law: holds for the Euclidean norm, fails for l1 and max norms.
e1, e2 = np.array([1.0, 0]), np.array([0, 1.0])
for name, nrm in (("l2", lambda v: np.linalg.norm(v)), ("l1", lambda v: np.abs(v).sum()), ("max", lambda v: np.abs(v).max())):
    lhs = nrm(e1 + e2) ** 2 + nrm(e1 - e2) ** 2; rhs = 2 * nrm(e1) ** 2 + 2 * nrm(e2) ** 2
    print(f"2. parallelogram with e1, e2 in {name}: |u+v|^2 + |u-v|^2 = {lhs:g}, 2|u|^2 + 2|v|^2 = {rhs:g}")

# 3. Continuous functions are not complete in the L2 norm: tanh(n x) is Cauchy, its limit is sign(x).
# composite Gauss-Legendre: 4000 panels of 20 nodes, so tanh(2000 x) is resolved near 0.
_t, _w = Lg.leggauss(20); _e = np.linspace(-1, 1, 4001)
x = (0.5 * (_e[1:] - _e[:-1])[:, None] * _t + 0.5 * (_e[1:] + _e[:-1])[:, None]).ravel()
w = (0.5 * (_e[1:] - _e[:-1])[:, None] * _w).ravel()
def nrm(g): return np.sqrt(np.sum(w * g ** 2))
for n in (1, 10, 100, 1000):
    print(f"3. ||tanh({n} x) - sign(x)||_2 = {nrm(np.tanh(n * x) - np.sign(x)):.4f}; "
          f"||tanh({n} x) - tanh({2*n} x)||_2 = {nrm(np.tanh(n * x) - np.tanh(2 * n * x)):.4f}; "
          f"n ||tanh(n x) - sign||^2 = {n * nrm(np.tanh(n * x) - np.sign(x))**2:.4f} (limit 4 ln 2 - 2 = {4*np.log(2)-2:.4f})")

# 4. Projection: best quadratic approximation of |x| on [-1, 1] in L2, against interpolation at -1, 0, 1.
x, w = gl(-1, 1, 2000)
f = np.abs(x)
def leg(k): return np.sqrt((2 * k + 1) / 2) * Lg.legval(x, [0] * k + [1])
c = [np.sum(w * f * leg(k)) for k in range(3)]
p = sum(c[k] * leg(k) for k in range(3))
print(f"4. |x|: Legendre coefficients {c[0]:.4f}, {c[1]:.4f}, {c[2]:.4f}; projection = 3/16 + 15/16 x^2 "
      f"(check at 0: {p[np.argmin(np.abs(x))]:.4f})")
print(f"4. L2 error: projection {nrm(f - p):.4f}, interpolant x^2 {nrm(f - x**2):.4f}; "
      f"max error: projection {np.max(np.abs(f - p)):.4f}, interpolant {np.max(np.abs(f - x**2)):.4f}")
print(f"4. residual orthogonal to 1, x, x^2: {[round(float(np.sum(w * (f - p) * x ** i)), 12) for i in range(3)]}")
print(f"4. Pythagoras: ||f||^2 = {nrm(f)**2:.4f} = ||Pf||^2 + ||f - Pf||^2 = {nrm(p)**2:.4f} + {nrm(f-p)**2:.4f}")

# 5. Conditional expectation is a projection in L2(P).
rng = np.random.default_rng(0)
N = 1_000_000
X = rng.uniform(-1, 1, N); Y = X ** 2 + 0.1 * rng.standard_normal(N)
A = np.c_[np.ones(N), X]; beta = np.linalg.lstsq(A, Y, rcond=None)[0]
lin = A @ beta
bins = np.floor((X + 1) * 50).astype(int); means = np.bincount(bins, Y) / np.bincount(bins); cond = means[bins]
print(f"5. Y = X^2 + noise: MSE of best line {np.mean((Y - lin)**2):.4f}, of binned E[Y|X] {np.mean((Y - cond)**2):.4f} "
      f"(noise variance 0.0100)")
print(f"5. residual of E[Y|X] against g(X) = X^2, sin 3X, sign X: "
      f"{np.mean((Y - cond) * X**2):.1e}, {np.mean((Y - cond) * np.sin(3*X)):.1e}, {np.mean((Y - cond) * np.sign(X)):.1e}")

# 6. Bessel and Parseval for the square wave sign(x) on [-1, 1]: Fourier sine basis vs Haar.
#    Orthonormal sines sin(k pi x) on [-1, 1]; coefficients 4/(k pi) for odd k, 0 for even k; ||f||^2 = 2.
for Nn in (1, 10, 100, 1000):
    k = np.arange(1, Nn + 1); ck = np.where(k % 2 == 1, 4 / (k * np.pi), 0.0)
    print(f"6. sign(x), {Nn:4d} sine modes: sum c_k^2 = {np.sum(ck**2):.5f} of ||f||^2 = 2, so ||f - P f||^2 = {2 - np.sum(ck**2):.5f}")
print("6. Haar on [-1, 1]: sign(x) = -sqrt(2) psi_00 exactly, with psi_00 = (+1 on [-1, 0), -1 on [0, 1)) / sqrt(2), so the error is 0 after 2 basis functions")
f = np.abs(x)
for Nn in (2, 8, 32):
    ck = [np.sum(w * f * leg(k)) for k in range(Nn + 1)]
    fourier = [np.sum(w * f / np.sqrt(2))] + [np.sum(w * f * np.cos(k * np.pi * x)) for k in range(1, Nn + 1)]
    print(f"6. |x|, {Nn + 1:2d} functions: L2 error Legendre {np.sqrt(max(nrm(f)**2 - np.sum(np.square(ck)), 0)):.2e}, "
          f"cosines {np.sqrt(max(nrm(f)**2 - np.sum(np.square(fourier)), 0)):.2e}")

# 7. Riesz and evaluation: on polynomials of degree <= n with L2[0, 1], evaluation at 0 is x -> <K_n(., 0), x>
#    with K_n(y, 0) = sum phi_k(y) phi_k(0), and ||eval_0|| = sqrt(K_n(0, 0)) = n + 1, which is unbounded.
x, w = gl(0, 1)
for n in (2, 5, 20):
    phis = [np.sqrt(2 * k + 1) * Lg.legval(2 * x - 1, [0] * k + [1]) for k in range(n + 1)]
    phi0 = [np.sqrt(2 * k + 1) * Lg.legval(-1.0, [0] * k + [1]) for k in range(n + 1)]
    K0 = sum(a * b for a, b in zip(phis, phi0))
    g = 1 + 3 * x - x ** 2      # a test polynomial with g(0) = 1
    print(f"7. degree {n:2d}: K_n(0, 0) = {sum(v*v for v in phi0):.1f}, <K_n(., 0), g> = {np.sum(w * K0 * g):.6f} = g(0)")
K2 = np.polynomial.polynomial.polyfit(x, sum(a * b for a, b in zip(
    [np.sqrt(2 * k + 1) * Lg.legval(2 * x - 1, [0] * k + [1]) for k in range(3)],
    [np.sqrt(2 * k + 1) * Lg.legval(-1.0, [0] * k + [1]) for k in range(3)])), 2)
print(f"7. K_2(y, 0) = {K2[0]:.3f} + {K2[1]:.3f} y + {K2[2]:.3f} y^2")
for m in (1, 100, 10000):
    print(f"7. f_m = sqrt(m) on [0, 1/m]: ||f_m||_2 = 1, f_m(0) = {np.sqrt(m):g}")

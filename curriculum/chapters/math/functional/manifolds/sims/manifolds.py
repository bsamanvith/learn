"""Manifolds and tangent spaces: numbers quoted in the tour and text. Run: python3 manifolds.py"""
import numpy as np
rng = np.random.default_rng(0)
deg = np.pi / 180

# 1. Averaging angles: the naive mean, the extrinsic mean (average in R^2, then normalise),
#    and the intrinsic (Frechet) mean, which minimises the sum of squared arc lengths.
def arc(a, b): return np.abs((a - b + np.pi) % (2 * np.pi) - np.pi)
def frechet(th):
    grid = np.linspace(-np.pi, np.pi, 360001)
    cost = np.array([np.sum(arc(g, th) ** 2) for g in grid[::100]]); g0 = grid[::100][cost.argmin()]
    fine = np.linspace(g0 - 0.01, g0 + 0.01, 20001); c = np.array([np.sum(arc(g, th) ** 2) for g in fine])
    return fine[c.argmin()], c.min()
for angles in ([350, 10], [350, 10, 40], [0, 120, 240]):
    th = np.array(angles) * deg
    naive = np.mean(angles) % 360
    v = np.array([np.cos(th).mean(), np.sin(th).mean()])
    ext = round(np.degrees(np.arctan2(v[1], v[0])), 6) % 360
    fm, cmin = frechet(th)
    print(f"1. angles {angles}: naive mean {naive:.2f} deg; extrinsic {ext:.2f} deg (|mean vector| = {np.linalg.norm(v):.3f}); "
          f"Frechet {np.degrees(fm) % 360:.2f} deg (cost {cmin:.4f}; cost at 0, 120, 240: "
          f"{', '.join(f'{np.sum(arc(c * deg, th) ** 2):.4f}' for c in (0, 120, 240))})")

# 2. Regular value theorem: O(n) = F^{-1}(I) with F(Q) = Q^T Q, F : R^{n x n} -> Sym(n).
#    The rank of dF at Q is n(n+1)/2, so dim O(n) = n^2 - n(n+1)/2 = n(n-1)/2.
for n in (2, 3, 5):
    Q, _ = np.linalg.qr(rng.standard_normal((n, n)))
    J = []
    for i in range(n):
        for j in range(n):
            E = np.zeros((n, n)); E[i, j] = 1
            dF = E.T @ Q + Q.T @ E          # derivative of Q^T Q in direction E
            J.append(dF[np.triu_indices(n)])
    r = np.linalg.matrix_rank(np.array(J).T)
    print(f"2. O({n}): rank of dF = {r} = n(n+1)/2 = {n*(n+1)//2}; dim O({n}) = {n*n - r}")

# 3. The two stereographic charts of S^2 and their transition map (u, v) -> (u, v) / (u^2 + v^2).
def from_north(u, v):  # inverse of projection from N = (0, 0, 1)
    r2 = u * u + v * v; return np.array([2 * u, 2 * v, r2 - 1]) / (1 + r2)
def to_south(p):       # projection from S = (0, 0, -1)
    return p[:2] / (1 + p[2])
u, v = 0.7, -1.3
w = to_south(from_north(u, v)); print(f"3. transition: chart_S(chart_N^-1(0.7, -1.3)) = ({w[0]:.6f}, {w[1]:.6f}); "
                                        f"(u, v)/(u^2+v^2) = ({u/(u*u+v*v):.6f}, {v/(u*u+v*v):.6f})")

# 4. Tangent spaces. Sphere: T_p S^2 = {v : v.p = 0}. O(n): T_Q O(n) = {Q W : W skew}.
p = np.array([1.0, 2.0, 2.0]) / 3; vt = np.array([2.0, -1.0, 0.0])
curve = lambda t: (p + t * vt) / np.linalg.norm(p + t * vt)
h = 1e-6; vel = (curve(h) - curve(-h)) / (2 * h)
print(f"4. sphere: velocity of normalise(p + t v) at 0 = {np.round(vel, 6)}; v.p = {vt @ p:.1e}")
Q, _ = np.linalg.qr(rng.standard_normal((3, 3))); W = rng.standard_normal((3, 3)); W = W - W.T
def expm(M, terms=40):
    E = np.eye(len(M)); T = np.eye(len(M))
    for k in range(1, terms): T = T @ M / k; E = E + T
    return E
cQ = lambda t: Q @ expm(t * W)
dQ = (cQ(h) - cQ(-h)) / (2 * h)
print(f"4. O(3): curve Q exp(tW) stays orthogonal (|Q(1)^T Q(1) - I| = {np.abs(cQ(1).T @ cQ(1) - np.eye(3)).max():.1e}); "
      f"Q^T Q'(0) is skew: |Q^T Q' + (Q^T Q')^T| = {np.abs(Q.T @ dQ + (Q.T @ dQ).T).max():.1e}")

# 5. The Riemannian gradient in a chart is G^{-1} (partial derivatives). Latitude-longitude chart,
#    f(p) = p^T A p with A = diag(1, 3, 2); compare with the projected Euclidean gradient.
A = np.diag([1.0, 3.0, 2.0])
def P(lam, phi): return np.array([np.cos(phi) * np.cos(lam), np.cos(phi) * np.sin(lam), np.sin(phi)])
def fchart(lam, phi): q = P(lam, phi); return q @ A @ q
lam, phi = 0.8, 1.2
g = np.array([(fchart(lam + h, phi) - fchart(lam - h, phi)) / (2 * h), (fchart(lam, phi + h) - fchart(lam, phi - h)) / (2 * h)])
G = np.diag([np.cos(phi) ** 2, 1.0])
coords = np.linalg.solve(G, g)
Plam = (P(lam + h, phi) - P(lam - h, phi)) / (2 * h); Pphi = (P(lam, phi + h) - P(lam, phi - h)) / (2 * h)
riem_from_chart = coords[0] * Plam + coords[1] * Pphi
q = P(lam, phi); eg = 2 * A @ q; proj = eg - (eg @ q) * q
print(f"5. chart gradient G^-1 df pushed to R^3: {np.round(riem_from_chart, 6)}; projected Euclidean gradient: {np.round(proj, 6)}")
naive = g[0] * Plam + g[1] * Pphi
print(f"5. the naive chart gradient (no G^-1) pushed to R^3: {np.round(naive, 6)} (wrong direction near the pole)")

# 6. Minimising f(p) = p^T A p on the sphere from latitude 80 deg, longitude 30 deg:
#    Riemannian GD (project, step, normalise) against naive GD in the latitude-longitude chart.
def riem_gd(p0, eta, tol=1e-8, maxit=100000):
    q = p0.copy()
    for k in range(maxit):
        if q @ A @ q - 1 < tol: return k
        e = 2 * A @ q; r = e - (e @ q) * q; q = q - eta * r; q /= np.linalg.norm(q)
    return maxit
def chart_gd(lam, phi, eta, tol=1e-8, maxit=100000):
    for k in range(maxit):
        if fchart(lam, phi) - 1 < tol: return k
        gl = (fchart(lam + h, phi) - fchart(lam - h, phi)) / (2 * h); gp = (fchart(lam, phi + h) - fchart(lam, phi - h)) / (2 * h)
        lam, phi = lam - eta * gl, phi - eta * gp
    return maxit
def fst(u, v): q = from_north(u, v); return q @ A @ q
def stereo_gd(u, v, eta, tol=1e-8, maxit=200000):
    for k in range(maxit):
        if fst(u, v) - 1 < tol: return k
        gu = (fst(u + h, v) - fst(u - h, v)) / (2 * h); gv = (fst(u, v + h) - fst(u, v - h)) / (2 * h)
        u, v = u - eta * gu, v - eta * gv
    return maxit
def to_north(p): return p[:2] / (1 - p[2])
lam0, phi0 = 30 * deg, 80 * deg
for eta in (0.05, 0.1, 0.2):
    print(f"6. start (lon 30, lat 80), step {eta}: Riemannian GD {riem_gd(P(lam0, phi0), eta)} steps, "
          f"naive lat-long GD {chart_gd(lam0, phi0, eta)} steps (to f - f* < 1e-8)")
for lat in (0, 45, 80, 89):
    u0, v0 = to_north(P(lam0, lat * deg))
    print(f"6. start latitude {lat:2d}, step 0.1: Riemannian {riem_gd(P(lam0, lat * deg), 0.1)}, naive lat-long {chart_gd(lam0, lat * deg, 0.1)}, "
          f"naive stereographic {stereo_gd(u0, v0, 0.1)} (chart radius {np.hypot(u0, v0):.2f}, metric factor 4/(1+r^2)^2 = {4/(1+u0*u0+v0*v0)**2:.2e})")

# 7. The smallest eigenvector of a 200 x 200 symmetric matrix by Riemannian GD on S^199.
n = 200; M = rng.standard_normal((n, n)); S = (M + M.T) / np.sqrt(2 * n)
ev, V = np.linalg.eigh(S)
q = rng.standard_normal(n); q /= np.linalg.norm(q); eta = 1 / (ev[-1] - ev[0])
for k in range(1, 20001):
    e = 2 * S @ q; r = e - (e @ q) * q; q -= eta / 2 * r; q /= np.linalg.norm(q)
    if k in (100, 1000, 20000):
        print(f"7. S^199, {k:5d} steps: Rayleigh quotient {q @ S @ q:.6f} (lambda_min {ev[0]:.6f}), |<q, v_min>| = {abs(q @ V[:, 0]):.4f}")
print(f"7. eigen-gap lambda_2 - lambda_1 = {ev[1] - ev[0]:.4f}, spread lambda_max - lambda_min = {ev[-1] - ev[0]:.3f}")

# 8. Geodesics on the sphere: from (lat 45, lon -90) to (lat 45, lon 90).
a, b = P(-90 * deg, 45 * deg), P(90 * deg, 45 * deg)
print(f"8. great-circle distance {np.arccos(a @ b):.4f} (through the pole); along the 45-degree parallel {np.pi * np.cos(45 * deg):.4f}; chord {np.linalg.norm(a - b):.4f}")

# 9. The manifold hypothesis: 32x32 images of a blob at a random position form a 2-dimensional
#    manifold in R^1024. PCA needs many components; a nearest-neighbour estimate finds 2.
m, N = 32, 3000
cx, cy = rng.uniform(8, 24, N), rng.uniform(8, 24, N)
yy, xx = np.mgrid[0:m, 0:m]
X = np.exp(-((xx[None] - cx[:, None, None]) ** 2 + (yy[None] - cy[:, None, None]) ** 2) / (2 * 2.0 ** 2)).reshape(N, -1)
Xc = X - X.mean(0); s = np.linalg.svd(Xc, compute_uv=False); var = np.cumsum(s ** 2) / np.sum(s ** 2)
print(f"9. blob images in R^{m*m}: PCA components for 90%, 99% of variance: {np.searchsorted(var, 0.9) + 1}, {np.searchsorted(var, 0.99) + 1}")
D2 = (X ** 2).sum(1)[:, None] + (X ** 2).sum(1)[None] - 2 * X @ X.T; np.fill_diagonal(D2, np.inf)
Dk = np.sqrt(np.maximum(np.sort(D2, axis=1)[:, :10], 0))
mle = 1 / np.mean(np.log(Dk[:, -1:] / Dk[:, :-1]).mean(1))   # Levina-Bickel with k = 10 (MacKay-Ghahramani average)
print(f"9. Levina-Bickel nearest-neighbour estimate of intrinsic dimension (k = 10): {mle:.2f}")

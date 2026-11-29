"""Spectral graph theory: numbers quoted in the tour and text. Run: python3 spectral.py"""
import numpy as np
from itertools import combinations
rng = np.random.default_rng(0)

def lap(A): return np.diag(A.sum(1)) - A
def nlap(A):
    d = A.sum(1); Dm = np.diag(1 / np.sqrt(d)); return np.eye(len(A)) - Dm @ A @ Dm
def cycle(n):
    A = np.zeros((n, n))
    for i in range(n): A[i, (i + 1) % n] = A[(i + 1) % n, i] = 1
    return A
def path(n):
    A = np.zeros((n, n))
    for i in range(n - 1): A[i, i + 1] = A[i + 1, i] = 1
    return A
def complete(n): return np.ones((n, n)) - np.eye(n)
def petersen():
    A = np.zeros((10, 10))
    for i in range(5):
        for a, b in ((i, (i + 1) % 5), (i, i + 5), (5 + i, 5 + (i + 2) % 5)): A[a, b] = A[b, a] = 1
    return A
def hypercube(d):
    n = 2 ** d; A = np.zeros((n, n))
    for v in range(n):
        for j in range(d): A[v, v ^ (1 << j)] = 1
    return A
def grid(r, c):
    n = r * c; A = np.zeros((n, n))
    for i in range(r):
        for j in range(c):
            v = i * c + j
            if j + 1 < c: A[v, v + 1] = A[v + 1, v] = 1
            if i + 1 < r: A[v, v + c] = A[v + c, v] = 1
    return A

# 1. Walk counting and triangles.
for name, A in (("K4", complete(4)), ("Petersen", petersen()), ("C5", cycle(5)), ("cube Q3", hypercube(3))):
    A3 = np.linalg.matrix_power(A, 3); ev = np.linalg.eigvalsh(A)
    print(f"1. {name}: triangles tr(A^3)/6 = {np.trace(A3) / 6:.0f}; closed walks of length 4 = {np.trace(np.linalg.matrix_power(A, 4)):.0f}; "
          f"adjacency spectrum {np.round(ev, 3)}")

# 2. Laplacian quadratic form and components.
A = np.zeros((7, 7))
for a, b in ((0, 1), (1, 2), (2, 0), (3, 4), (4, 5), (5, 6)): A[a, b] = A[b, a] = 1
L = lap(A); ev = np.linalg.eigvalsh(L)
x = rng.normal(size=7)
print(f"2. triangle + path P4: Laplacian eigenvalues {np.round(ev, 4)}; zero eigenvalues: {np.sum(ev < 1e-9)}; "
      f"x^T L x = {x @ L @ x:.6f} vs sum over edges {sum((x[a] - x[b]) ** 2 for a, b in ((0, 1), (1, 2), (2, 0), (3, 4), (4, 5), (5, 6))):.6f}")

# 3. Spectra of standard graphs.
n = 12
print("3. cycle C12 Laplacian:", np.round(np.linalg.eigvalsh(lap(cycle(n))), 4), "; formula 2 - 2cos(2 pi k/n):",
      np.round(np.sort(2 - 2 * np.cos(2 * np.pi * np.arange(n) / n)), 4))
print("   path P12 lambda_2:", round(np.linalg.eigvalsh(lap(path(n)))[1], 6), "formula 2 - 2cos(pi/n):", round(2 - 2 * np.cos(np.pi / n), 6))
print("   complete K12:", np.round(np.linalg.eigvalsh(lap(complete(n))), 4)[:3], "...; hypercube Q4:",
      np.round(np.unique(np.round(np.linalg.eigvalsh(lap(hypercube(4))), 6)), 4), "; Petersen:", np.round(np.unique(np.round(np.linalg.eigvalsh(lap(petersen())), 6)), 4))
for nn in (10, 100, 1000):
    print(f"   lambda_2 of the cycle C{nn}: {2 - 2 * np.cos(2 * np.pi / nn):.6g}  (~ 4 pi^2/n^2 = {4 * np.pi ** 2 / nn ** 2:.6g})")

# 4. Matrix-tree theorem.
def trees(A): L = lap(A); return round(np.linalg.det(L[1:, 1:]))
print("4. spanning trees: K5", trees(complete(5)), "(5^3 = 125); K8", trees(complete(8)), "(8^6 =", 8 ** 6, "); Petersen", trees(petersen()),
      "; cycle C10", trees(cycle(10)), "; cube Q3", trees(hypercube(3)), "; 4x4 grid", trees(grid(4, 4)))

# 5. Cheeger: a barbell (two K10 joined by one edge), and conductance by brute force on a small graph.
def conductance(A, S):
    S = np.asarray(S, bool); d = A.sum(1)
    cut = A[S][:, ~S].sum(); return cut / min(d[S].sum(), d[~S].sum())
def sweep(A, v):
    d = A.sum(1); order = np.argsort(v); best = (np.inf, None)
    for k in range(1, len(v)):
        S = np.zeros(len(v), bool); S[order[:k]] = True
        c = conductance(A, S)
        if c < best[0]: best = (c, S.copy())
    return best
def fiedler(A):
    M = nlap(A); w, U = np.linalg.eigh(M); d = A.sum(1)
    return w, U[:, 1] / np.sqrt(d)
B = np.zeros((20, 20)); B[:10, :10] = complete(10); B[10:, 10:] = complete(10); B[9, 10] = B[10, 9] = 1
w, v = fiedler(B); phi, S = sweep(B, v)
print(f"5. barbell 2xK10 + 1 edge: normalised lambda_2 = {w[1]:.5f}; sweep conductance {phi:.5f}; Cheeger: {w[1] / 2:.5f} <= phi <= {np.sqrt(2 * w[1]):.5f}; "
      f"sweep cut = the two cliques: {S[:10].all() != S[10:].any() and (S[:10].all() or S[10:].all())}")
for name, A in (("cycle C12", cycle(12)), ("Petersen", petersen()), ("grid 3x4", grid(3, 4)), ("cube Q3", hypercube(3))):
    nn = len(A); best = np.inf
    for k in range(1, nn // 2 + 1):
        for S in combinations(range(nn), k):
            m = np.zeros(nn, bool); m[list(S)] = True; best = min(best, conductance(A, m))
    w, v = fiedler(A); ps, _ = sweep(A, v)
    print(f"   {name}: lambda_2/2 = {w[1] / 2:.4f} <= phi(G) = {best:.4f} <= sweep {ps:.4f} <= sqrt(2 lambda_2) = {np.sqrt(2 * w[1]):.4f}")

# 6. Spectral clustering on a stochastic block model: two blocks of 100, p_in = 0.1, p_out varies.
def sbm(sizes, pin, pout, r):
    lab = np.repeat(np.arange(len(sizes)), sizes); n = len(lab)
    P = np.where(lab[:, None] == lab[None, :], pin, pout)
    U = r.random((n, n)); A = np.triu((U < P).astype(float), 1); A = A + A.T
    return A, lab
for pout in (0.01, 0.03, 0.05, 0.06, 0.07, 0.09):
    accs = []
    for t in range(20):
        A, lab = sbm([100, 100], 0.1, pout, np.random.default_rng(100 + t))
        A = A[A.sum(1) > 0][:, A.sum(1) > 0]; lab2 = lab[:len(A)] if len(A) == 200 else None
        if lab2 is None: continue
        w, v = fiedler(A); guess = v > np.median(v)
        accs.append(max(np.mean(guess == lab2), np.mean(guess != lab2)))
    a, b = 200 * 0.1, 200 * pout; thr = (a - b) ** 2 - 2 * (a + b)
    print(f"6. SBM 2x100, p_in 0.1, p_out {pout}: mean accuracy of the Fiedler sign {np.mean(accs):.3f}; "
          f"(a - b)^2 - 2(a + b) with a = n p_in, b = n p_out, n = 200: {thr:.1f} (positive = detectable)")

# 7. Random walks: lazy walk mixing time to TV < 1/4, against the spectral gap.
def mix(A, eps=0.25, tmax=200000):
    d = A.sum(1); P = 0.5 * (np.eye(len(A)) + A / d[:, None]); pi = d / d.sum()
    w = np.linalg.eigvalsh(nlap(A)); gap = w[1] / 2
    mu = np.zeros(len(A)); mu[0] = 1; t = 0
    while 0.5 * np.abs(mu - pi).sum() > eps and t < tmax: mu = mu @ P; t += 1
    return t, gap
for name, A in (("cycle C20", cycle(20)), ("cycle C40", cycle(40)), ("cycle C80", cycle(80)), ("grid 10x10", grid(10, 10)),
                ("hypercube Q7 (128)", hypercube(7)), ("complete K128", complete(128)), ("barbell 2xK10", B)):
    t, gap = mix(A)
    print(f"7. {name}: lazy-walk gap {gap:.5f}, relaxation time 1/gap {1 / gap:.1f}; steps to TV < 1/4 from a vertex: {t}")

# 8. Graph signal processing: denoise a smooth signal on a 30x30 grid with the heat filter e^{-tL} and with
#    Tikhonov (I + tL)^{-1}; and a polynomial (GCN-style) filter.
r, c = 30, 30; A = grid(r, c); L = lap(A); w, U = np.linalg.eigh(L)
ii, jj = np.meshgrid(np.arange(r), np.arange(c), indexing="ij")
f = (np.sin(ii / 5.0) + np.cos(jj / 7.0)).ravel()
noisy = f + rng.normal(0, 0.5, f.size)
rmse = lambda g: np.sqrt(np.mean((g - f) ** 2))
print(f"8. 30x30 grid, signal + N(0, 0.5^2): noisy RMSE {rmse(noisy):.4f}; fraction of signal energy in the 50 lowest "
      f"Laplacian modes {np.sum((U[:, :50].T @ f) ** 2) / np.sum(f ** 2):.4f}")
for t in (0.5, 1, 2, 4, 8):
    heat = U @ (np.exp(-t * w) * (U.T @ noisy)); tik = np.linalg.solve(np.eye(f.size) + t * L, noisy)
    print(f"   t = {t}: heat filter RMSE {rmse(heat):.4f}; Tikhonov (I + tL)^-1 RMSE {rmse(tik):.4f}")
d = A.sum(1); At = A + np.eye(len(A)); dt = At.sum(1); Ahat = At / np.sqrt(dt[:, None] * dt[None, :])
g = noisy.copy()
for k in range(1, 21):
    g = Ahat @ g
    if k in (1, 2, 5, 10, 20): print(f"   GCN propagation Ahat^{k} x: RMSE {rmse(g):.4f}")
lam = np.linalg.eigvalsh(np.eye(len(A)) - Ahat)
print(f"   eigenvalues of I - Ahat in [{lam.min():.4f}, {lam.max():.4f}], so Ahat = I - L~ has eigenvalues 1 - lambda in [{1 - lam.max():.4f}, {1 - lam.min():.4f}]")

# 9. Effective resistance via the pseudoinverse.
def reff(A, i, j):
    Lp = np.linalg.pinv(lap(A)); e = np.zeros(len(A)); e[i], e[j] = 1, -1; return e @ Lp @ e
print(f"9. effective resistance: path P10 end to end {reff(path(10), 0, 9):.4f} (9 resistors in series); cycle C10 opposite "
      f"{reff(cycle(10), 0, 5):.4f} (5 || 5 = 2.5); K10 any pair {reff(complete(10), 0, 1):.4f} (2/n = 0.2); Petersen adjacent {reff(petersen(), 0, 1):.4f}")
A = petersen(); Lp = np.linalg.pinv(lap(A)); edges = [(a, b) for a in range(10) for b in range(a + 1, 10) if A[a, b]]
print(f"   Foster: sum of R_eff over the edges of Petersen = {sum(reff(A, a, b) for a, b in edges):.4f} = n - 1 = 9")

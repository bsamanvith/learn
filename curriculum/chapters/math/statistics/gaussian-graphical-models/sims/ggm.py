"""Gaussian graphical models: precision zeros, the graphical lasso and neighbourhood selection.

Run: python3 ggm.py   (numpy only; the graphical lasso and the lasso are implemented here)
"""
import numpy as np

np.set_printoptions(precision=3, suppress=True)


def lasso_cd(V, s, lam, beta=None, iters=500, tol=1e-8):
    """min_b 1/2 b'Vb - s'b + lam*|b|_1 by coordinate descent."""
    p = len(s)
    b = np.zeros(p) if beta is None else beta.copy()
    for _ in range(iters):
        old = b.copy()
        for j in range(p):
            r = s[j] - V[j] @ b + V[j, j] * b[j]
            b[j] = np.sign(r) * max(abs(r) - lam, 0) / V[j, j]
        if np.max(abs(b - old)) < tol:
            break
    return b


def glasso(S, lam, iters=100, tol=1e-6):
    """Friedman, Hastie and Tibshirani (2008): block coordinate descent on W = Sigma-hat."""
    p = S.shape[0]
    W = S + lam * np.eye(p)
    B = np.zeros((p, p - 1))
    for _ in range(iters):
        Wold = W.copy()
        for j in range(p):
            idx = np.arange(p) != j
            b = lasso_cd(W[np.ix_(idx, idx)], S[idx, j], lam, B[j])
            B[j] = b
            W[idx, j] = W[j, idx] = W[np.ix_(idx, idx)] @ b
        if np.max(abs(W - Wold)) < tol:
            break
    Th = np.zeros((p, p))
    for j in range(p):
        idx = np.arange(p) != j
        Th[j, j] = 1 / (W[j, j] - W[idx, j] @ B[j])
        Th[idx, j] = -B[j] * Th[j, j]
    return (Th + Th.T) / 2, W


def partial_corr(Th):
    d = np.sqrt(np.diag(Th))
    P = -Th / np.outer(d, d)
    np.fill_diagonal(P, 1)
    return P


print("1. A chain X1 - X2 - X3 - X4 (AR(1), phi = 0.6)")
phi = 0.6
Sig = np.array([[phi ** abs(i - j) for j in range(4)] for i in range(4)]) / (1 - phi ** 2)
Th = np.linalg.inv(Sig)
print("covariance:\n", Sig)
print("correlation:\n", Sig * (1 - phi ** 2))
print("precision:\n", Th)
print("partial correlations:\n", partial_corr(Th))

print("\n2. Recovery on a random sparse graph, p = 30")


def random_graph(p, m, rng):
    Th = np.eye(p)
    edges = set()
    while len(edges) < m:
        i, j = sorted(rng.choice(p, 2, replace=False))
        edges.add((i, j))
    for i, j in edges:
        v = rng.choice([-1, 1]) * rng.uniform(0.2, 0.4)
        Th[i, j] = Th[j, i] = v
    # make positive definite with unit-ish diagonal
    ev = np.linalg.eigvalsh(Th).min()
    if ev < 0.2:
        Th += (0.2 - ev) * np.eye(p)
    return Th, edges


def edge_set(Th, tol=1e-6):
    p = Th.shape[0]
    return {(i, j) for i in range(p) for j in range(i + 1, p) if abs(Th[i, j]) > tol}


def score(est, true):
    tp = len(est & true)
    fp = len(est - true)
    fn = len(true - est)
    f1 = 2 * tp / (2 * tp + fp + fn) if tp else 0.0
    return tp, fp, fn, f1


def neighbourhood(X, lam, rule="and"):
    n, p = X.shape
    Xs = (X - X.mean(0)) / X.std(0)
    V = Xs.T @ Xs / n
    nb = np.zeros((p, p), bool)
    for j in range(p):
        idx = np.arange(p) != j
        b = lasso_cd(V[np.ix_(idx, idx)], V[idx, j], lam)
        nb[j, idx] = abs(b) > 1e-8
    G = nb & nb.T if rule == "and" else nb | nb.T
    return {(i, j) for i in range(p) for j in range(i + 1, p) if G[i, j]}


rng = np.random.default_rng(7)
p, m = 30, 30
ThT, E = random_graph(p, m, rng)
SigT = np.linalg.inv(ThT)
for n in [50, 200, 1000]:
    X = rng.multivariate_normal(np.zeros(p), SigT, size=n)
    Xs = (X - X.mean(0)) / X.std(0)
    S = Xs.T @ Xs / n
    print(f" n = {n}")
    # inverse of the sample covariance (only when n > p)
    if n > p:
        Ti = np.linalg.inv(S)
        P = partial_corr(Ti)
        iu = np.triu_indices(p, 1)
        non = [abs(P[i, j]) for i, j in zip(*iu) if (i, j) not in E]
        print(f"   inv(S): no exact zeros; {sum(v > 0.1 for v in non)} of {len(non)} non-edges have |partial corr| > 0.1 (largest {max(non):.2f})")
    best = None
    for lam in [0.02, 0.05, 0.08, 0.1, 0.15, 0.2, 0.3]:
        Tg, _ = glasso(S, lam)
        sc = score(edge_set(Tg, 1e-4), E)
        nb = score(neighbourhood(X, lam), E)
        print(f"   lam {lam:4.2f}: glasso edges {sc[0]+sc[1]:3d} tp {sc[0]:2d} fp {sc[1]:3d} F1 {sc[3]:.2f} | nbhd(and) edges {nb[0]+nb[1]:3d} tp {nb[0]:2d} fp {nb[1]:3d} F1 {nb[3]:.2f}")

print("\n3. p > n: p = 30, n = 20")
X = rng.multivariate_normal(np.zeros(p), SigT, size=20)
Xs = (X - X.mean(0)) / X.std(0)
S = Xs.T @ Xs / 20
print(f"   rank of S: {np.linalg.matrix_rank(S)} of {p}")
Tg, W = glasso(S, 0.3)
print(f"   glasso lam 0.3: min eigenvalue of Theta-hat {np.linalg.eigvalsh(Tg).min():.3f}, edges {len(edge_set(Tg,1e-4))}, score {score(edge_set(Tg,1e-4), E)}")

print("\n4. Edges per lambda, n = 200 (the path)")
X = np.random.default_rng(11).multivariate_normal(np.zeros(p), SigT, size=200)
Xs = (X - X.mean(0)) / X.std(0)
S = Xs.T @ Xs / 200
for lam in [0.4, 0.3, 0.2, 0.15, 0.1, 0.07, 0.05]:
    Tg, _ = glasso(S, lam)
    sc = score(edge_set(Tg, 1e-4), E)
    print(f"   lam {lam:4.2f}: {sc[0]+sc[1]:3d} edges, {sc[0]:2d} true")
# KKT check: |W - S| <= lam off the diagonal
Tg, W = glasso(S, 0.15)
off = np.abs(W - S)[~np.eye(p, dtype=bool)].max()
print(f"   KKT at lam 0.15: max |W - S| off-diagonal = {off:.4f}; diag W - S = {np.mean(np.diag(W - S)):.4f}; W Theta = I error {np.abs(W @ Tg - np.eye(p)).max():.2e}")

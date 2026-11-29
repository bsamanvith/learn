"""Federated learning from scratch with NumPy.

1. Client drift on quadratics: the fixed point of FedAvg with K local steps, in closed form, and SCAFFOLD's exact fix.
2. FedAvg, FedProx and SCAFFOLD on logistic regression split across 20 clients, IID versus label-skewed.
3. Compression: QSGD is unbiased; top-k sparsification stalls without error feedback and converges with it.
4. Privacy: one example's gradient reveals the example; pairwise masks cancel in secure aggregation.
Run: python3 federated-learning.py
"""
import numpy as np
rng = np.random.default_rng(0)

# 1. Client drift on scalar quadratics f_k(w) = a_k (w - c_k)^2 / 2, equal weights
a = np.array([1.0, 4.0, 0.5]); c = np.array([-1.0, 2.0, 3.0]); eta = 0.2
w_star = (a * c).sum() / a.sum()
print(f"1. global minimiser sum(a c)/sum(a) = {w_star:.4f}")
for K in [1, 2, 5, 20, 100]:
    r = (1 - eta * a) ** K                      # local GD contracts towards c_k by this factor
    fixed = ((1 - r) * c).sum() / (1 - r).sum()  # FedAvg fixed point
    w = 0.0
    for _ in range(2000):
        w = np.mean(c + r * (w - c))             # one round: K local steps on each client, then average
    print(f"   K = {K:3d}: FedAvg fixed point {fixed:.4f} (simulated {w:.4f}), error {abs(fixed - w_star):.4f}")
# SCAFFOLD: each local step uses grad f_k(w) - grad f_k(x) + grad f(x), with x the round's starting point
for K in [5, 20]:
    x = 0.0
    for _ in range(300):
        gk = a * (x - c); g = gk.mean(); wl = np.full(3, x)
        for _ in range(K):
            wl = wl - eta * (a * (wl - c) - gk + g)
        x = wl.mean()
    print(f"   SCAFFOLD, K = {K:3d}: converges to {x:.4f}")

# 2. Logistic regression across 20 clients, each with 100 records
d, M, nk, lam = 20, 20, 100, 1e-2
wt = rng.normal(size=d)
sig = lambda z: 1 / (1 + np.exp(-z))
def make(h):
    """h = 0: IID clients. h = 1: each client has its own feature mean and its own labelling rule."""
    out = []
    for _ in range(M):
        X = rng.normal(size=(nk, d)) + h * rng.normal(size=d); wk = wt + 2 * h * rng.normal(size=d)
        out.append((X, (rng.random(nk) < sig(X @ wk)).astype(float)))
    return out
def grad(w, X, y): return X.T @ (sig(X @ w) - y) / len(y) + lam * w
def loss(w, X, y): z = X @ w; return np.mean(np.logaddexp(0, z) - y * z) + lam / 2 * w @ w
def run(clients, method, K, rounds=50, eta=0.1, mu=0.1):
    w = np.zeros(d); ci = [np.zeros(d) for _ in clients]; cg = np.zeros(d)
    for _ in range(rounds):
        news, dcs = [], []
        for i, (X, y) in enumerate(clients):
            v = w.copy()
            for _ in range(K):
                g = grad(v, X, y)
                if method == "fedprox": g = g + mu * (v - w)          # proximal pull towards the global model
                if method == "scaffold": g = g - ci[i] + cg           # control variates correct the drift
                v -= eta * g
            if method == "scaffold":
                cnew = ci[i] - cg + (w - v) / (K * eta); dcs.append(cnew - ci[i]); ci[i] = cnew
            news.append(v)
        w = np.mean(news, axis=0)
        if method == "scaffold": cg = cg + np.mean(dcs, axis=0)
    return w
print("\n2. excess global training loss after 50 rounds (optimum from 5000 steps of full-batch GD)")
for h in [0, 1]:
    clients = make(h); X = np.vstack([c[0] for c in clients]); y = np.concatenate([c[1] for c in clients])
    w = np.zeros(d)
    for _ in range(5000): w -= 0.5 * grad(w, X, y)
    best = loss(w, X, y)
    print(f"   {'heterogeneous' if h else 'IID'} clients (optimal loss {best:.4f}):")
    for K in [1, 10, 100]:
        res = {m: loss(run(clients, m, K), X, y) - best for m in ["fedavg", "fedprox", "scaffold"]}
        print(f"     K = {K:3d} local steps: FedAvg {res['fedavg']:.4f}, FedProx {res['fedprox']:.4f}, SCAFFOLD {res['scaffold']:.4f}")

# 3. Compression
d3 = 200
v = rng.normal(size=d3)
def qsgd(v, s=1):
    nv = np.linalg.norm(v); l = np.abs(v) / nv * s; lo = np.floor(l)
    return nv * np.sign(v) * (lo + (rng.random(v.size) < l - lo)) / s
Q = np.array([qsgd(v) for _ in range(20000)])
print(f"\n3. QSGD with s = 1 level: max |mean(Q(v)) - v| = {np.abs(Q.mean(0) - v).max():.3f} (unbiased); "
      f"E||Q(v)-v||^2 / ||v||^2 = {np.mean(np.sum((Q - v) ** 2, 1)) / (v @ v):.2f} (bound min(d/s^2, sqrt(d)/s) = {min(d3, np.sqrt(d3)):.2f})")
print(f"   bits per upload: float32 {32 * d3}, QSGD about {2 * d3 + 32} (sign and one bit per coordinate, plus the norm)")
# distributed least squares: 10 workers each send the top-k coordinates of their own gradient
d4, W4, nl = 100, 10, 40
As = [rng.normal(size=(nl, d4)) / np.sqrt(nl * W4) + 3 * rng.normal(size=d4)[None, :] / np.sqrt(W4 * d4) for _ in range(W4)]
bs = [rng.normal(size=nl) for _ in range(W4)]
A = np.vstack(As); b = np.concatenate(bs); xs = np.linalg.lstsq(A, b, rcond=None)[0]
f = lambda x: 0.5 * np.sum((A @ x - b) ** 2) - 0.5 * np.sum((A @ xs - b) ** 2)
L = np.linalg.eigvalsh(A.T @ A).max(); step = 0.2 / L
def topk(v, k): o = np.zeros_like(v); idx = np.argsort(-np.abs(v))[:k]; o[idx] = v[idx]; return o
print(f"   10 workers, d = {d4}, each sends its top 20 coordinates; excess loss starts at {f(np.zeros(d4)):.2f}")
for ef in [False, True]:
    x = np.zeros(d4); e = [np.zeros(d4) for _ in range(W4)]; trace = []
    for t in range(5000):
        tot = np.zeros(d4)
        for m in range(W4):
            g = step * As[m].T @ (As[m] @ x - bs[m])
            p = topk(e[m] + g, 20) if ef else topk(g, 20)
            if ef: e[m] = e[m] + g - p                      # remember what was not sent
            tot += p
        x -= tot
        if t + 1 in (100, 1000, 5000): trace.append(f(x))
    print(f"   {'with error feedback   ' if ef else 'without error feedback'}: excess loss after 100 / 1000 / 5000 rounds "
          + " / ".join(f"{t:.2e}" for t in trace))

# 4. Gradient leakage and secure aggregation
W = rng.normal(size=(5, 8)); bb = rng.normal(size=5); xsec = rng.normal(size=8); ysec = 2
z = W @ xsec + bb; p = np.exp(z - z.max()); p /= p.sum(); delta = p - np.eye(5)[ysec]
gW, gb = np.outer(delta, xsec), delta                      # the gradient a client would upload
rec = gW[0] / gb[0]
print(f"\n4. one-example gradient of a linear softmax layer: x recovered from gW[0]/gb[0], max error {np.abs(rec - xsec).max():.1e}; "
      f"label = argmin(gb) = {np.argmin(gb)} (true {ysec})")
updates = rng.normal(size=(4, 6))
masks = {(i, j): rng.normal(size=6) * 100 for i in range(4) for j in range(i + 1, 4)}
masked = [updates[i] + sum(masks[(i, j)] for j in range(i + 1, 4)) - sum(masks[(j, i)] for j in range(i)) for i in range(4)]
print(f"   secure aggregation: a masked upload looks like noise (norm {np.linalg.norm(masked[0]):.0f} vs {np.linalg.norm(updates[0]):.1f}), "
      f"but the masks cancel in the sum: max error {np.abs(sum(masked) - updates.sum(0)).max():.1e}")

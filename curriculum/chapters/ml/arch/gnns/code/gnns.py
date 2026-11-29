import numpy as np
rng = np.random.default_rng(0)

def gcn_norm(A):
    """Â = D̃^(-1/2) (A + I) D̃^(-1/2), the GCN propagation matrix."""
    At = A + np.eye(len(A)); d = At.sum(1)
    return At / np.sqrt(np.outer(d, d))

# 1. A GCN layer is permutation equivariant: relabel the nodes and the output is relabelled the same way
n = 6
A = np.triu((rng.random((n, n)) < 0.5).astype(float), 1); A = A + A.T
X = rng.normal(size=(n, 3)); W = rng.normal(size=(3, 2))
layer = lambda A, X: np.maximum(gcn_norm(A) @ X @ W, 0)
P = np.eye(n)[rng.permutation(n)]
print("equivariance error:", np.abs(layer(P @ A @ P.T, P @ X) - P @ layer(A, X)).max())

# 2. The Weisfeiler-Lehman test cannot tell two triangles from a hexagon
def wl_colours(A, rounds=3):
    c = [0] * len(A)
    for _ in range(rounds):
        sig = [(c[v], tuple(sorted(c[u] for u in np.flatnonzero(A[v])))) for v in range(len(A))]
        table = {s: i for i, s in enumerate(sorted(set(sig)))}
        c = [table[s] for s in sig]
    return sorted(c)
def cycle(k):
    C = np.zeros((k, k))
    for i in range(k): C[i, (i + 1) % k] = C[(i + 1) % k, i] = 1
    return C
two_triangles = np.block([[cycle(3), np.zeros((3, 3))], [np.zeros((3, 3)), cycle(3)]])
hexagon = cycle(6)
print("WL colours, two triangles:", wl_colours(two_triangles), " hexagon:", wl_colours(hexagon))
print("triangles (trace A^3 / 6):", int(np.trace(np.linalg.matrix_power(two_triangles, 3)) / 6), "vs", int(np.trace(np.linalg.matrix_power(hexagon, 3)) / 6))

# 3. Semi-supervised node classification on a stochastic block model
k, m = 3, 60                                     # 3 communities of 60 nodes
y = np.repeat(np.arange(k), m); N = k * m
p_in, p_out = 0.10, 0.01
prob = np.where(y[:, None] == y[None, :], p_in, p_out)
A = np.triu((rng.random((N, N)) < prob).astype(float), 1); A = A + A.T
means = rng.normal(size=(k, 16))
X = means[y] + 2.5 * rng.normal(size=(N, 16))   # features: weak class signal, lots of noise
train = np.concatenate([rng.choice(np.flatnonzero(y == c), 5, replace=False) for c in range(k)])
test = np.setdiff1d(np.arange(N), train)

def softmax_regression(F, steps=500, lr=0.5, lam=1e-2):
    F = (F - F[train].mean(0)) / (F[train].std(0) + 1e-9)
    Wt = np.zeros((F.shape[1], k))
    for _ in range(steps):
        Z = F[train] @ Wt; Z -= Z.max(1, keepdims=True); Pr = np.exp(Z); Pr /= Pr.sum(1, keepdims=True)
        Pr[np.arange(len(train)), y[train]] -= 1
        Wt -= lr * (F[train].T @ Pr / len(train) + lam * Wt)
    return ((F @ Wt).argmax(1)[test] == y[test]).mean()

Ah = gcn_norm(A); F = X.copy()
print(f"15 labelled nodes out of {N}; test accuracy of softmax regression on propagated features Â^k X:")
for hops in range(0, 65):
    if hops in (0, 1, 2, 4, 8, 16, 64):
        spread = np.linalg.norm(F - F.mean(0), axis=1).mean()
        print(f"  k = {hops:2d}: accuracy {softmax_regression(F):.3f}   mean distance from the average node {spread:.4f}")
    F = Ah @ F

# equivariance error: 0.0
# WL colours, two triangles: [0, 0, 0, 0, 0, 0]  hexagon: [0, 0, 0, 0, 0, 0]
# triangles (trace A^3 / 6): 2 vs 0
# 15 labelled nodes out of 180; test accuracy of softmax regression on propagated features Â^k X:
#   k =  0: accuracy 0.673   mean distance from the average node 10.5106
#   k =  1: accuracy 0.939   mean distance from the average node 4.4031
#   k =  2: accuracy 0.945   mean distance from the average node 2.9188
#   k =  4: accuracy 0.939   mean distance from the average node 1.8392
#   k =  8: accuracy 0.915   mean distance from the average node 1.0029
#   k = 16: accuracy 0.915   mean distance from the average node 0.4671
#   k = 64: accuracy 0.388   mean distance from the average node 0.3402

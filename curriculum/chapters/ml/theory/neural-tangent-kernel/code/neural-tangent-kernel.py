import numpy as np
rng = np.random.default_rng(0)

# A two-layer ReLU network in NTK scaling: f(x) = (1/√m) Σ_j a_j relu(w_j · x), all weights N(0, 1)
def angle(X):
    nX = np.linalg.norm(X, axis=1); c = np.clip(X @ X.T / np.outer(nX, nX), -1, 1); return np.arccos(c), np.outer(nX, nX)
def nngp(X):                       # E[relu(w·x) relu(w·x')], the arc-cosine kernel of order 1
    th, nn = angle(X); return nn / (2 * np.pi) * (np.sin(th) + (np.pi - th) * np.cos(th))
def ntk(X):                        # gradient wrt a gives the NNGP term; gradient wrt w adds (x·x') E[relu'(w·x) relu'(w·x')]
    th, _ = angle(X); return nngp(X) + (X @ X.T) * (np.pi - th) / (2 * np.pi)
def init(m, d): return rng.normal(size=(m, d)), rng.normal(size=m)
def forward(W, a, X): return np.maximum(X @ W.T, 0) @ a / np.sqrt(len(a))
def emp_ntk(W, a, X):
    m = len(a); H = X @ W.T; A = np.maximum(H, 0); D = (H > 0) * a          # D_ij = a_j relu'(w_j · x_i)
    return (A @ A.T + (D @ D.T) * (X @ X.T)) / m

t = np.linspace(-np.pi, np.pi, 9)[:-1]; X = np.c_[np.cos(t), np.sin(t), np.ones_like(t)] / np.sqrt(2)   # 8 inputs, |x| = 1
K = ntk(X)

# 1. At initialisation the empirical NTK concentrates on the analytic one, with error ~ 1/√m
print("width m   |Θ_m - Θ| / |Θ|  (relative Frobenius)   × √m")
for m in [10, 100, 1000, 10000, 100000]:
    e = np.mean([np.linalg.norm(emp_ntk(*init(m, 3), X) - K) / np.linalg.norm(K) for _ in range(5)])
    print(f"{m:7d}   {e:.4f}                              {e * np.sqrt(m):.2f}")

# 2. The NNGP: across random initialisations the outputs are Gaussian with covariance = the arc-cosine kernel
outs = np.array([forward(*init(2000, 3), X[:2]) for _ in range(4000)])
print(f"NNGP: empirical cov of (f(x1), f(x2)) = {np.round(np.cov(outs.T).ravel(), 3)}, kernel = {np.round(nngp(X[:2]).ravel(), 3)}")

# 3. Train on 8 points by full-batch gradient descent; the kernel moves less as the network widens
y = np.sin(2 * t) + 0.5 * np.cos(t)
def train(m, steps=4000, lr=0.5):
    W, a = init(m, 3); W0, a0 = W.copy(), a.copy(); K0 = emp_ntk(W, a, X); f0 = forward(W, a, X)
    for _ in range(steps):
        H = X @ W.T; A = np.maximum(H, 0); r = (A @ a / np.sqrt(m) - y) / len(y)
        ga = A.T @ r / np.sqrt(m); gW = (((H > 0) * a).T * r) @ X / np.sqrt(m)
        a -= lr * ga; W -= lr * gW
    dK = np.linalg.norm(emp_ntk(W, a, X) - K0) / np.linalg.norm(K0)
    dW = np.linalg.norm(W - W0) / np.linalg.norm(W0)
    loss = np.mean((forward(W, a, X) - y) ** 2) / 2
    return W, a, W0, a0, K0, f0, dK, dW, loss
Xt = np.c_[np.cos(tt := np.linspace(-np.pi, np.pi, 200)), np.sin(tt), np.ones_like(tt)] / np.sqrt(2)
def kernel_pred(W0, a0, K0, f0):
    # gradient flow on the linearised model ends at  f0(x) + Θ(x, X) Θ(X, X)^-1 (y - f0(X))
    m = len(a0); Ht = Xt @ W0.T; Ax = np.maximum(X @ W0.T, 0); At = np.maximum(Ht, 0)
    Kt = (At @ Ax.T + (((Ht > 0) * a0) @ ((X @ W0.T > 0) * a0).T) * (Xt @ X.T)) / m
    return forward(W0, a0, Xt) + Kt @ np.linalg.solve(K0, y - f0)
print("width m   train loss   kernel change |ΔΘ|/|Θ|   weight change |ΔW|/|W|   max |f_net - f_kernel| on 200 test inputs")
for m in [50, 500, 5000, 50000]:
    W, a, W0, a0, K0, f0, dK, dW, loss = train(m)
    gap = np.max(np.abs(forward(W, a, Xt) - kernel_pred(W0, a0, K0, f0)))
    print(f"{m:7d}   {'< 1e-12' if loss < 1e-12 else f'{loss:.1e}'}      {dK:.4f}                   {dW:.5f}                  {gap:.4f}")

# 4. Mean-field scaling f = (1/m) Σ a_j relu(w_j·x), learning rate × m: the weights move by O(1) at every width
print("width m   mean-field |ΔW|/|W|   train loss")
for m in [50, 500, 5000]:
    W, a = init(m, 3); W0 = W.copy()
    for _ in range(4000):
        H = X @ W.T; A = np.maximum(H, 0); r = (A @ a / m - y) / len(y)
        a -= 0.5 * A.T @ r; W -= 0.5 * (((H > 0) * a).T * r) @ X
    print(f"{m:7d}   {np.linalg.norm(W - W0) / np.linalg.norm(W0):.4f}               {'< 1e-12' if np.mean((np.maximum(X @ W.T, 0) @ a / m - y) ** 2) < 1e-12 else 'not fitted'}")

# width m   |Θ_m - Θ| / |Θ|  (relative Frobenius)   × √m
#      10   0.4884                              1.54
#     100   0.1787                              1.79
#    1000   0.0737                              2.33
#   10000   0.0144                              1.44
#  100000   0.0043                              1.35
# NNGP: empirical cov of (f(x1), f(x2)) = [0.495 0.428 0.428 0.492], kernel = [0.5   0.435 0.435 0.5  ]
# width m   train loss   kernel change |ΔΘ|/|Θ|   weight change |ΔW|/|W|   max |f_net - f_kernel| on 200 test inputs
#      50   < 1e-12      0.2649                   0.25460                  0.3663
#     500   < 1e-12      0.0302                   0.08230                  0.1210
#    5000   < 1e-12      0.0060                   0.02576                  0.0204
#   50000   < 1e-12      0.0015                   0.00845                  0.0097
# width m   mean-field |ΔW|/|W|   train loss
#      50   1.0159               < 1e-12
#     500   0.9920               < 1e-12
#    5000   1.0426               < 1e-12

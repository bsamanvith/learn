import numpy as np
rng = np.random.default_rng(0)

def smo(K, y, C, tol=1e-6, max_iter=100000):
    """Solve the SVM dual  max sum(a) - 1/2 sum a_i a_j y_i y_j K_ij,  0 <= a_i <= C,  sum a_i y_i = 0,
    by SMO: repeatedly pick the most violating pair (i, j) and solve exactly along the line that keeps sum a_i y_i fixed."""
    n = len(y); a = np.zeros(n); G = -np.ones(n)                 # G = gradient of the dual objective (minimised form)
    for it in range(max_iter):
        v = -y * G
        up = ((y > 0) & (a < C)) | ((y < 0) & (a > 0)); low = ((y > 0) & (a > 0)) | ((y < 0) & (a < C))
        i = np.flatnonzero(up)[v[up].argmax()]; j = np.flatnonzero(low)[v[low].argmin()]
        if v[i] - v[j] < tol: break                              # KKT conditions hold to tolerance
        curv = max(K[i, i] + K[j, j] - 2 * K[i, j], 1e-12)
        lam = (v[i] - v[j]) / curv
        lam = min(lam, C - a[i] if y[i] > 0 else a[i], a[j] if y[j] > 0 else C - a[j])
        a[i] += y[i] * lam; a[j] -= y[j] * lam
        G += lam * y * (K[:, i] - K[:, j])
    free = (a > 1e-8) & (a < C - 1e-8)
    b = np.mean(-y[free] * G[free]) if free.any() else (v[i] + v[j]) / 2
    return a, b, it

linear = lambda A, B: A @ B.T
rbf = lambda g: (lambda A, B: np.exp(-g * ((A ** 2).sum(1)[:, None] - 2 * A @ B.T + (B ** 2).sum(1)[None, :])))

# 1. A separable problem: the widest margin, decided by a handful of support vectors
X = np.r_[rng.normal([-1.5, -1], 0.6, (40, 2)), rng.normal([1.5, 1], 0.6, (40, 2))]; y = np.r_[-np.ones(40), np.ones(40)]
a, b, it = smo(linear(X, X), y, C=1e6)
w = (a * y) @ X; m = y * (X @ w + b)
print(f"hard margin: {it} SMO steps, margin width 2/|w| = {2 / np.linalg.norm(w):.3f}, support vectors {np.sum(a > 1e-8)} of {len(y)}")
print(f"  min y f(x) = {m.min():.6f}, y f(x) at the support vectors: {np.round(m[a > 1e-8], 4)}")

# 2. Soft margins: C trades margin width against violations
X = np.r_[rng.normal([-1, -1], 1.0, (100, 2)), rng.normal([1, 1], 1.0, (100, 2))]; y = np.r_[-np.ones(100), np.ones(100)]
Xt = np.r_[rng.normal([-1, -1], 1.0, (5000, 2)), rng.normal([1, 1], 1.0, (5000, 2))]; yt = np.r_[-np.ones(5000), np.ones(5000)]
for C in (0.001, 0.01, 0.1, 1, 100):
    a, b, _ = smo(linear(X, X), y, C); w = (a * y) @ X
    xi = np.maximum(0, 1 - y * (X @ w + b))
    print(f"C = {C:6.3f}: margin {2 / np.linalg.norm(w):6.3f}  support vectors {np.sum(a > 1e-8):3d}  sum of slacks {xi.sum():7.2f}  test error {np.mean(np.sign(Xt @ w + b) != yt):.3f}")

# 3. The kernel trick: concentric circles, where no line works
def circles(n):
    r = np.where(np.arange(n) % 2, 1.0, 2.2) + 0.2 * rng.normal(size=n); t = rng.uniform(0, 2 * np.pi, n)
    return np.c_[r * np.cos(t), r * np.sin(t)], np.where(np.arange(n) % 2, 1.0, -1.0)
X, y = circles(200); Xt, yt = circles(4000)
for name, k in (("linear", linear), ("RBF, gamma = 1", rbf(1.0))):
    a, b, _ = smo(k(X, X), y, C=1.0)
    pred = np.sign(k(Xt, X) @ (a * y) + b)
    print(f"{name:15s}: test accuracy {np.mean(pred == yt):.3f}, support vectors {np.sum(a > 1e-8)}")

# hard margin: 23 SMO steps, margin width 2/|w| = 1.047, support vectors 3 of 80
#   min y f(x) = 0.999999, y f(x) at the support vectors: [1. 1. 1.]
# C =  0.001: margin  7.126  support vectors 198  sum of slacks  117.51  test error 0.079
# C =  0.010: margin  2.969  support vectors 101  sum of slacks   53.29  test error 0.076
# C =  0.100: margin  1.801  support vectors  54  sum of slacks   40.07  test error 0.076
# C =  1.000: margin  1.420  support vectors  42  sum of slacks   38.29  test error 0.075
# C = 100.000: margin  1.397  support vectors  40  sum of slacks   38.27  test error 0.075
# linear         : test accuracy 0.564, support vectors 199
# RBF, gamma = 1 : test accuracy 0.998, support vectors 38

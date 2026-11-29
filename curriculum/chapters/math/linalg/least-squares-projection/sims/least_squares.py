"""Least squares is a projection: every claim in the text, checked numerically.

Run: python3 curriculum/chapters/math/linalg/least-squares-projection/sims/least_squares.py
"""

import numpy as np

np.set_printoptions(precision=4, suppress=True)

# The hook's data: three points, no line through them.
x = np.array([1.0, 2.0, 3.0])
y = np.array([2.0, 4.0, 5.0])
X = np.column_stack([np.ones_like(x), x])          # columns: 1 and x
n, d = X.shape

# Three ways to the same weights.
w_normal = np.linalg.solve(X.T @ X, X.T @ y)        # normal equations (fine here, bad in general)
Q, R = np.linalg.qr(X)                              # X = QR, Q has orthonormal columns
w_qr = np.linalg.solve(R, Q.T @ y)                  # R w = Q^T y
w_lstsq = np.linalg.lstsq(X, y, rcond=None)[0]      # what you should call in practice
print("weights (b, w):  normal", w_normal, " QR", w_qr, " lstsq", w_lstsq)

y_hat = X @ w_lstsq
r = y - y_hat
print("fitted", y_hat, " residual", r)
print("right angle, X^T r =", X.T @ r, "(zero up to rounding)")

# The hat matrix.
P = X @ np.linalg.inv(X.T @ X) @ X.T
print("\nP symmetric:", np.allclose(P, P.T), " P^2 = P:", np.allclose(P @ P, P), " P = QQ^T:", np.allclose(P, Q @ Q.T))
print("trace P =", np.trace(P), "= d =", d)
h = np.diag(P)
print("leverages", h, " formula 1/n + (x-xbar)^2/Sxx:", 1 / n + (x - x.mean()) ** 2 / ((x - x.mean()) ** 2).sum())

# The variance split and R^2.
sst = ((y - y.mean()) ** 2).sum()
ssr = ((y_hat - y.mean()) ** 2).sum()
sse = (r**2).sum()
print(f"\nSST {sst:.4f} = SSR {ssr:.4f} + SSE {sse:.4f}  (sum {ssr + sse:.4f})")
print(f"R^2 = 1 - SSE/SST = {1 - sse / sst:.4f};  corr(y, y_hat)^2 = {np.corrcoef(y, y_hat)[0, 1] ** 2:.4f};  27/28 = {27 / 28:.4f}")

# Nested models: adding a column never raises SSE.
rng = np.random.default_rng(0)
Xn = np.column_stack([np.ones(30), rng.normal(size=30)])
yn = 2 + Xn[:, 1] + rng.normal(size=30)
for k in range(5):
    sse_k = np.linalg.lstsq(Xn, yn, rcond=None)[1][0]
    print(f"{Xn.shape[1]} columns: SSE {sse_k:.3f}")
    Xn = np.column_stack([Xn, rng.normal(size=30)])   # a column of pure noise

# Collinear columns: the weights are not unique, the fit is.
Xc = np.column_stack([np.ones(3), x, x])           # x twice
w_plus = np.linalg.pinv(Xc) @ y                    # minimum-norm solution
w_other = w_plus + 5 * np.array([0, 1, -1])        # add an element of N(X)
print("\ncollinear: two weight vectors", w_plus, w_other, " same fit:", np.allclose(Xc @ w_plus, Xc @ w_other))

# Conditioning: the normal equations square it.
t = np.linspace(0, 1, 50)
V = np.vander(t, 12, increasing=True)              # polynomial features, badly conditioned
w_true = rng.normal(size=12)
yv = V @ w_true                                    # exact data, so the true weights are recoverable
print(f"\nkappa(X) = {np.linalg.cond(V):.1e},  kappa(X^T X) = {np.linalg.cond(V.T @ V):.1e}")
err_normal = np.linalg.norm(np.linalg.solve(V.T @ V, V.T @ yv) - w_true) / np.linalg.norm(w_true)
Qv, Rv = np.linalg.qr(V)
err_qr = np.linalg.norm(np.linalg.solve(Rv, Qv.T @ yv) - w_true) / np.linalg.norm(w_true)
print(f"relative weight error: normal equations {err_normal:.1e},  QR {err_qr:.1e}")

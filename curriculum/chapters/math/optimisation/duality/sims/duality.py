"""Duality: every number in the text, checked.

Run: python3 curriculum/chapters/math/optimisation/duality/sims/duality.py
"""

import itertools
from collections import deque

import numpy as np

rng = np.random.default_rng(0)

# 1. A small QP: min x1^2 + 2 x2^2 s.t. x1 + x2 >= 1. Dual function g(l) = l - 3 l^2 / 8.
g = lambda l: l - 3 * l ** 2 / 8
ls = np.linspace(0, 3, 300001)
lstar = ls[np.argmax(g(ls))]
x = np.array([lstar / 2, lstar / 4])
print(f"1. QP: dual maximiser lambda = {lstar:.4f}, d* = {g(lstar):.6f}; primal x(lambda*) = {np.round(x, 4)}, p* = {x[0] ** 2 + 2 * x[1] ** 2:.6f}")
print(f"   weak duality: g(0.5) = {g(0.5):.4f}, g(2) = {g(2):.4f}, both <= p*")

# 2. A convex problem without Slater, with a duality gap (Boyd and Vandenberghe, ex. 5.21):
#    min e^{-x} s.t. x^2 / y <= 0 on y > 0. The only feasible points have x = 0, so p* = 1; but g(lambda) = 0 for every lambda >= 0.
for lam in (0.1, 1.0, 10.0):
    vals = [np.exp(-t) + lam * t ** 2 / t ** 3 for t in (10, 100, 1000)]
    print(f"2. lambda = {lam:>4}: L(x = t, y = t^3) for t = 10, 100, 1000: {np.round(vals, 5)}  -> inf is 0, so d* = 0 < p* = 1")

# 3. A non-convex problem: min x^T W x over x in {-1, 1}^n. Lagrangian dual of x_i^2 = 1 gives the eigenvalue bound n * lambda_min(W),
#    and optimising over diagonal shifts (the SDP bound) is tighter; here we just compare the eigenvalue bound with brute force.
n = 12
Wm = rng.standard_normal((n, n)); Wm = (Wm + Wm.T) / 2
best = min(np.array(s) @ Wm @ np.array(s) for s in itertools.product((-1, 1), repeat=n))
bound = n * np.linalg.eigvalsh(Wm)[0]
print(f"3. binary quadratic, n = {n}: brute-force minimum {best:.4f}; dual (eigenvalue) bound n * lambda_min = {bound:.4f}; gap {best - bound:.4f}")
# Improve the bound by optimising the shifts nu (dual: max sum nu s.t. W - diag(nu) PSD), by projected supergradient ascent.
nu = np.full(n, np.linalg.eigvalsh(Wm)[0])
for it in range(20000):
    lam_, V = np.linalg.eigh(Wm - np.diag(nu))
    v = V[:, 0]
    # feasible direction: increase all nu by 1, decrease along v^2 to keep the minimum eigenvalue at 0
    step = 0.01 / np.sqrt(it + 1)
    nu = nu + step * (1 - n * v ** 2)
    nu = nu + np.linalg.eigvalsh(Wm - np.diag(nu))[0]  # shift back so W - diag(nu) has min eigenvalue 0
print(f"   diagonal shifts improved by supergradient ascent: dual bound sum(nu) = {nu.sum():.4f} (still valid: min eigenvalue of W - diag(nu) = {np.linalg.eigvalsh(Wm - np.diag(nu))[0]:.1e})")

# 4. Convex conjugates, by brute-force sup over a grid.
xs = np.linspace(-20, 20, 400001)
def conj(f, y):
    return np.max(y * xs - f(xs))
for name, f, fstar, ys in (("x^2/2", lambda z: z ** 2 / 2, lambda y: y ** 2 / 2, (-1.5, 0.5, 2.0)),
                           ("e^x", np.exp, lambda y: y * np.log(y) - y, (0.5, 1.0, 3.0)),
                           ("log(1 + e^x)", lambda z: np.logaddexp(0, z), lambda y: y * np.log(y) + (1 - y) * np.log(1 - y), (0.1, 0.5, 0.9))):
    print(f"4. f = {name}: f*(y) at y = {ys}: grid {np.round([conj(f, y) for y in ys], 5)}, formula {np.round([fstar(y) for y in ys], 5)}")

# 5. The biconjugate of a non-convex function is its convex envelope: f = (x^2 - 1)^2.
xg = np.linspace(-2, 2, 4001); fg = (xg ** 2 - 1) ** 2
yg = np.linspace(-30, 30, 6001)
fstar = np.max(yg[:, None] * xg[None, :] - fg[None, :], axis=1)
fss = np.max(xg[:, None] * yg[None, :] - fstar[None, :], axis=1)
for x0 in (0.0, 0.5, 1.0, 1.5):
    i = np.argmin(np.abs(xg - x0))
    print(f"5. f = (x^2 - 1)^2 at x = {x0}: f = {fg[i]:.4f}, f** = {fss[i]:.4f}")

# 6. LP duality: max-flow equals min-cut on a small network.
cap = {("s", "a"): 16, ("s", "b"): 13, ("a", "c"): 12, ("b", "a"): 4, ("b", "d"): 14, ("c", "b"): 9, ("c", "t"): 20, ("d", "c"): 7, ("d", "t"): 4}
nodes = ["s", "a", "b", "c", "d", "t"]
def maxflow():
    res = {}
    for (u, v), c in cap.items():
        res[(u, v)] = res.get((u, v), 0) + c; res.setdefault((v, u), 0)
    flow = 0
    while True:
        parent = {"s": None}; q = deque(["s"])
        while q and "t" not in parent:
            u = q.popleft()
            for (a, b), r in res.items():
                if a == u and r > 0 and b not in parent:
                    parent[b] = u; q.append(b)
        if "t" not in parent: return flow
        path, v = [], "t"
        while parent[v] is not None: path.append((parent[v], v)); v = parent[v]
        push = min(res[e] for e in path)
        for (a, b) in path: res[(a, b)] -= push; res[(b, a)] += push
        flow += push
best_cut, best_set = None, None
for k in range(0, 5):
    for S in itertools.combinations(["a", "b", "c", "d"], k):
        side = {"s", *S}
        c = sum(v for (a, b), v in cap.items() if a in side and b not in side)
        if best_cut is None or c < best_cut: best_cut, best_set = c, side
print(f"6. max flow = {maxflow()}, min cut = {best_cut} with source side {sorted(best_set)}")

# 7. Variational (conjugate) bound on KL used by f-GANs: KL(P||Q) = sup_T E_P[T] - E_Q[e^{T - 1}].
#    P = N(1, 1), Q = N(0, 1): KL = 1/2, optimal critic T*(x) = 1 + log(p/q) = 1 + x - 1/2.
N = 1_000_000
XP, XQ = rng.normal(1, 1, N), rng.normal(0, 1, N)
for name, T in (("optimal T = 1/2 + x", lambda z: 0.5 + z), ("T = x", lambda z: z), ("T = 1 + 0.5 x", lambda z: 1 + 0.5 * z)):
    print(f"7. f-GAN KL bound with {name}: {np.mean(T(XP)) - np.mean(np.exp(T(XQ) - 1)):.4f} (true KL 0.5)")

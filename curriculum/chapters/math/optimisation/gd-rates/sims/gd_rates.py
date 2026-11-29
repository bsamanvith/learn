"""How fast gradient descent converges: every claim in the text, checked numerically.

Run: python3 curriculum/chapters/math/optimisation/gd-rates/sims/gd_rates.py
"""

import numpy as np

np.set_printoptions(precision=4, suppress=True)

# 1. The worked quadratic: f(x) = (mu x1^2 + L x2^2) / 2 with mu = 1, L = 10, from x0 = (1, 1).
mu, L = 1.0, 10.0
H = np.diag([mu, L])
f = lambda x: 0.5 * x @ H @ x
x0 = np.array([1.0, 1.0])
print("1. quadratic, mu = 1, L = 10, f(x0) =", f(x0))
for eta, name in [(1 / L, "1/L"), (2 / (mu + L), "2/(mu+L)"), (0.199, "0.199"), (0.201, "0.201")]:
    x = x0.copy()
    for k in range(50):
        x = x - eta * H @ x
    print(f"   step {name:9s}: per-axis factors {np.abs(1 - eta * np.diag(H))}, f(x_50) = {f(x):.3e}")
x = x0.copy(); gaps = []
for k in range(1, 31):
    x = x - (1 / L) * H @ x; gaps.append(f(x))
print("   step 1/L: f(x_k) for k = 1, 10, 30:", [f"{gaps[i]:.4e}" for i in (0, 9, 29)],
      " bound (1 - mu/L)^k f(x0):", [f"{(1 - mu / L) ** k * f(x0):.4e}" for k in (1, 10, 30)])
print("   steps to f <= 1e-6 f(x0) at step 1/L, predicted kappa ln(1e6) =", round(L / mu * np.log(1e6), 1),
      " actual:", next(k for k in range(1, 10000) if 0.5 * mu * (1 - mu / L) ** (2 * k) <= 1e-6 * f(x0)))

# 1b. The tour's puzzle: f = (0.01 x^2 + y^2)/2 with step 1 from (1, 1).
mu2 = 0.01; f2 = lambda x: 0.5 * (mu2 * x[0] ** 2 + x[1] ** 2); x = np.array([1.0, 1.0]); fa = f2(x); k = 0
while f2(x) > 1e-6 * fa:
    x = x - np.array([mu2 * x[0], x[1]]); k += 1
print("1b. puzzle: steps to a millionth of the starting gap with kappa = 100:", k, " bound kappa ln 1e6 =", round(100 * np.log(1e6)))

# 2. Descent lemma: f(x - grad/L) <= f(x) - |grad|^2 / 2L, on a random smooth non-quadratic function.
rng = np.random.default_rng(1)
A = rng.standard_normal((40, 5)); y = rng.integers(0, 2, 40) * 2 - 1
g = lambda w: np.mean(np.log1p(np.exp(-y * (A @ w))))                      # logistic loss, convex
gr = lambda w: -(A * (y / (1 + np.exp(y * (A @ w))))[:, None]).mean(0)
Ls = np.linalg.eigvalsh(A.T @ A / 40)[-1] / 4                                # sigma'' <= 1/4
worst = min(g(w) - np.dot(gr(w), gr(w)) / (2 * Ls) - g(w - gr(w) / Ls) for w in rng.standard_normal((2000, 5)) * 3)
print("2. logistic loss, L =", round(Ls, 4), " min over 2000 points of [bound - f(after step)] =", f"{worst:.2e}", "(>= 0)")

# 3. The convex O(1/k) bound f(x_k) - f* <= L |x0 - x*|^2 / (2k) on the Huber function: convex, L = 1, mu = 0.
def huber(x, d=1.0):
    a = np.abs(x); return np.where(a <= d, 0.5 * x ** 2, d * (a - 0.5 * d)).sum()
def huber_g(x, d=1.0):
    return np.clip(x, -d, d)
x = np.array([30.0, -12.0]); r0 = np.dot(x, x); ok = True
for k in range(1, 201):
    x = x - huber_g(x)        # L = 1, step 1/L = 1
    if huber(x) > r0 / (2 * k) + 1e-12: ok = False
    if k in (5, 20, 200): print(f"3. Huber (mu = 0, L = 1): k = {k:3d}, f - f* = {huber(x):.4e}, bound L|x0-x*|^2/2k = {r0 / (2 * k):.4e}")
print("   bound held at every k:", ok)

# 4. Nesterov's worst function. For k steps use the chain of length n = 2k + 1:
#    f(x) = L/4 (x1^2/2 + sum (x_i - x_{i+1})^2 / 2 + x_n^2/2 - x1). Any method whose iterates lie in
#    x0 + span(previous gradients) has f(x_k) - f* >= 3L |x0 - x*|^2 / (32 (k + 1)^2).
Lc = 1.0
print("4. Nesterov's chain: after k steps from 0 only coordinates 1..k can be nonzero")
for k in (10, 50):
    n = 2 * k + 1
    M = 2 * np.eye(n) - np.eye(n, k=1) - np.eye(n, k=-1)
    e1 = np.eye(n)[0]
    fq = lambda x: Lc / 4 * (0.5 * x @ M @ x - x[0])
    xs = np.linalg.solve(M, e1); fstar = fq(xs)
    x = np.zeros(n)
    for _ in range(k):
        x = x - (1 / Lc) * (Lc / 4) * (M @ x - e1)
    print(f"   k = {k}, n = {n}: nonzero coordinates = {np.count_nonzero(np.abs(x) > 0)}, GD f - f* = {fq(x) - fstar:.4e}"
          f" >= lower bound {3 * Lc * xs @ xs / (32 * (k + 1) ** 2):.4e};  upper bound L|x0-x*|^2/2k = {Lc * xs @ xs / (2 * k):.4e}")

# 5. Non-convex: min_k |grad f(x_k)|^2 <= 2L (f(x0) - f_inf) / k on f(x, y) = x^2/2 + cos(3y) (L = 9).
fn = lambda p: 0.5 * p[0] ** 2 + np.cos(3 * p[1])
gn = lambda p: np.array([p[0], -3 * np.sin(3 * p[1])])
p = np.array([2.0, 0.05]); f0 = fn(p); Ln = 9.0; best = np.inf
for k in range(1, 101):
    p = p - gn(p) / Ln; best = min(best, gn(p) @ gn(p))
    if k in (10, 100):
        print(f"5. non-convex, k = {k:3d}: min |grad|^2 = {best:.3e} <= bound 2L(f0 - f_inf)/k = {2 * Ln * (f0 - (-1)) / k:.3e}")
print("   final point", p, "(y near pi/3: a minimum of cos(3y))")

# 6. Strict saddle: f(x, y) = (x^2 - y^2)/2 from random starts near the saddle.
rng = np.random.default_rng(2); escaped = 0
for _ in range(1000):
    q = rng.standard_normal(2) * 1e-6
    for _ in range(60): q = q - 0.5 * np.array([q[0], -q[1]])
    escaped += abs(q[1]) > 1e-3
print("6. saddle (x^2 - y^2)/2, 1000 random starts within 1e-6: escaped after 60 steps:", escaped)

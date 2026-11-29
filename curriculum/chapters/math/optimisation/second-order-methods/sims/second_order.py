"""Newton's method and second-order optimisation: every number in the text, checked.

Run: python3 curriculum/chapters/math/optimisation/second-order-methods/sims/second_order.py
"""

import numpy as np

rng = np.random.default_rng(0)


def backtrack(f, x, d, g, a=1.0, c=1e-4, rho=0.5):
    """Armijo backtracking: shrink a until f(x + a d) <= f(x) + c a g.d."""
    fx, slope = f(x), g @ d
    while f(x + a * d) > fx + c * a * slope:
        a *= rho
        if a < 1e-20:
            break
    return a


# 1. Quadratic convergence in one dimension: f(x) = e^x - 2x, minimiser ln 2.
x, xs = 1.5, np.log(2)
errs = []
for _ in range(6):
    errs.append(abs(x - xs))
    x = x - (np.exp(x) - 2) / np.exp(x)
print("1. Newton on e^x - 2x from 1.5, errors:", " ".join(f"{e:.2e}" for e in errs))
print("   ratio e_{k+1} / e_k^2:", " ".join(f"{errs[i + 1] / errs[i] ** 2:.3f}" for i in range(4)), "(theory: f'''/(2f'') = 0.5)")

# 2. Pure Newton diverges on f(x) = sqrt(1 + x^2): x -> -x^3. Damping fixes it.
f1 = lambda x: np.sqrt(1 + x @ x)
g1 = lambda x: x / np.sqrt(1 + x @ x)
for x0 in (0.9, 1.1):
    x = x0; seq = [x]
    for _ in range(4):
        x = -x ** 3; seq.append(x)
    print(f"2. pure Newton on sqrt(1 + x^2) from {x0}: " + " ".join(f"{v:.3g}" for v in seq))
x = np.array([3.0]); n = 0
while abs(g1(x)[0]) > 1e-10 and n < 100:
    d = -(1 + x[0] ** 2) ** 1.5 * g1(x); a = backtrack(f1, x, d, g1(x)); x = x + a * d; n += 1
print(f"   damped Newton from 3.0: converged in {n} steps to {x[0]:.1e}")

# 3. Affine invariance: GD versus Newton on an ill-conditioned quadratic.
H = np.diag([1.0, 1e-4]); fq = lambda x: 0.5 * x @ H @ x
x = np.array([1.0, 1.0]); n = 0
while fq(x) > 1e-12 and n < 10 ** 6:
    x = x - (2 / (1 + 1e-4)) * (H @ x); n += 1
print(f"3. kappa = 1e4 quadratic: GD at 2/(L + mu) needs {n} steps to f < 1e-12; Newton needs 1 step (x1 = {(np.array([1.0, 1.0]) - np.linalg.solve(H, H @ np.array([1.0, 1.0])))})")

# 4. Rosenbrock from (-1.2, 1): GD, damped Newton and BFGS, all with Armijo backtracking.
fr = lambda x: (1 - x[0]) ** 2 + 100 * (x[1] - x[0] ** 2) ** 2
gr = lambda x: np.array([-2 * (1 - x[0]) - 400 * x[0] * (x[1] - x[0] ** 2), 200 * (x[1] - x[0] ** 2)])
Hr = lambda x: np.array([[2 - 400 * (x[1] - 3 * x[0] ** 2), -400 * x[0]], [-400 * x[0], 200]])
xstar = np.array([1.0, 1.0])


def run(method, x0, tol=1e-8, kmax=200000):
    x = np.array(x0, float); B = np.eye(2); errs = [np.linalg.norm(x - xstar)]; k = 0
    while np.linalg.norm(gr(x)) > tol and k < kmax:
        g = gr(x)
        if method == "gd":
            d = -g
        elif method == "newton":
            Hx = Hr(x)
            # Fall back to a regularised Hessian if it is not positive definite.
            lam = 0.0
            while True:
                try:
                    np.linalg.cholesky(Hx + lam * np.eye(2)); break
                except np.linalg.LinAlgError:
                    lam = max(2 * lam, 1e-3)
            d = -np.linalg.solve(Hx + lam * np.eye(2), g)
        else:
            d = -np.linalg.solve(B, g)
        a = backtrack(fr, x, d, g)
        xn = x + a * d
        if method == "bfgs":
            s, y = xn - x, gr(xn) - g
            if s @ y > 1e-12:
                Bs = B @ s
                B = B - np.outer(Bs, Bs) / (s @ Bs) + np.outer(y, y) / (y @ s)
        x = xn; k += 1; errs.append(np.linalg.norm(x - xstar))
    return k, errs


for m in ("gd", "newton", "bfgs"):
    k, e = run(m, [-1.2, 1.0])
    tail = " ".join(f"{v:.1e}" for v in e[-5:])
    print(f"4. Rosenbrock, {m:6s}: {k} iterations to |grad| < 1e-8; last errors {tail}")

# 5. Logistic regression, n = 2000, d = 200: GD, L-BFGS (m = 10), Newton and Newton-CG.
n, d = 2000, 200
# Features with scales spread over two decades make the problem ill-conditioned, as real features often are.
X = rng.normal(size=(n, d)) * np.logspace(0, -2, d) / np.sqrt(d) * 10
wtrue = rng.normal(size=d)
yv = (rng.random(n) < 1 / (1 + np.exp(-X @ wtrue))).astype(float)
lam = 1e-4
sig = lambda z: 1 / (1 + np.exp(-z))


def fl(w):
    z = X @ w
    return np.mean(np.logaddexp(0, z) - yv * z) + lam / 2 * w @ w


def gl(w):
    return X.T @ (sig(X @ w) - yv) / n + lam * w


def Hl(w):
    p = sig(X @ w)
    return (X * (p * (1 - p))[:, None]).T @ X / n + lam * np.eye(d)


def lbfgs(w, m=10, tol=1e-8, kmax=5000):
    S, Y = [], []; k = 0; fe = 0
    g = gl(w)
    while np.linalg.norm(g) > tol and k < kmax:
        q = g.copy(); al = []
        for s, y in reversed(list(zip(S, Y))):
            a = (s @ q) / (y @ s); al.append(a); q -= a * y
        if S:
            q *= (S[-1] @ Y[-1]) / (Y[-1] @ Y[-1])
        for (s, y), a in zip(zip(S, Y), reversed(al)):
            b = (y @ q) / (y @ s); q += (a - b) * s
        dvec = -q
        a = 1.0; f0 = fl(w); sl = g @ dvec; fe += 1
        while fl(w + a * dvec) > f0 + 1e-4 * a * sl:
            a *= 0.5; fe += 1
        wn = w + a * dvec; gn = gl(wn)
        S.append(wn - w); Y.append(gn - g)
        if len(S) > m:
            S.pop(0); Y.pop(0)
        w, g = wn, gn; k += 1
    return k, w


w0 = np.zeros(d)
# GD with step 1/L, L bounded by lambda_max(X^T X)/(4n) + lam.
Lc = np.linalg.eigvalsh(X.T @ X / n).max() / 4 + lam
w = w0.copy(); k = 0
while np.linalg.norm(gl(w)) > 1e-8 and k < 200000:
    w = w - gl(w) / Lc; k += 1
k_gd = k
k_lb, w_lb = lbfgs(w0.copy())
w = w0.copy(); k = 0
while np.linalg.norm(gl(w)) > 1e-8:
    w = w - np.linalg.solve(Hl(w), gl(w)); k += 1
k_nt = k; wst = w


def newton_cg(w, tol=1e-8):
    k = 0; hv = 0
    while np.linalg.norm(gl(w)) > tol:
        g = gl(w); p = sig(X @ w); Dg = p * (1 - p)
        Hv = lambda v: X.T @ (Dg * (X @ v)) / n + lam * v
        # Conjugate gradient on H d = -g, stopped at relative residual min(0.5, sqrt|g|).
        dvec = np.zeros(d); r = -g.copy(); pv = r.copy(); eta = min(0.5, np.sqrt(np.linalg.norm(g)))
        while np.linalg.norm(r) > eta * np.linalg.norm(g):
            Hp = Hv(pv); hv += 1
            a = (r @ r) / (pv @ Hp); dvec += a * pv; rn = r - a * Hp
            pv = rn + (rn @ rn) / (r @ r) * pv; r = rn
        w = w + dvec; k += 1
    return k, hv


k_ncg, hv = newton_cg(w0.copy())
Hs = Hl(wst); ev = np.linalg.eigvalsh(Hs)
print(f"5. logistic regression n = {n}, d = {d}: Hessian at optimum has kappa = {ev.max() / ev.min():.0f}")
print(f"   iterations to |grad| < 1e-8: GD (1/L) {k_gd}, L-BFGS (m = 10) {k_lb}, Newton {k_nt}, Newton-CG {k_ncg} ({hv} Hessian-vector products)")

# 6. For logistic regression the Fisher information equals the Hessian (canonical link), but the "empirical Fisher" does not.
p = sig(X @ wst)
Fs = np.zeros((d, d)); draws = 400
for _ in range(draws):                       # Fisher by Monte Carlo: labels sampled from the model
    ys_ = (rng.random(n) < p).astype(float); Sc = X * (p - ys_)[:, None]
    Fs += Sc.T @ Sc / n / draws
Sc = X * (p - yv)[:, None]; Femp = Sc.T @ Sc / n  # empirical Fisher: observed labels
Hnll = Hs - lam * np.eye(d)
rel = lambda A: np.linalg.norm(A - Hnll) / np.linalg.norm(Hnll)
print(f"6. logistic at the optimum: |Fisher (MC, {draws} draws) - Hessian| / |Hessian| = {rel(Fs):.3f}; empirical Fisher: {rel(Femp):.3f}")
wq = wst * 0.3; pq = sig(X @ wq); Hq = (X * (pq * (1 - pq))[:, None]).T @ X / n; Sq = X * (pq - yv)[:, None]
print(f"   away from the optimum (w = 0.3 w*): empirical Fisher relative error {np.linalg.norm(Sq.T @ Sq / n - Hq) / np.linalg.norm(Hq):.3f}")

# 7. Gauss-Newton and Levenberg-Marquardt on y = a exp(-b t).
t = np.linspace(0, 4, 40)
ytrue = 2.0 * np.exp(-1.3 * t)
yobs = ytrue + 0.02 * rng.normal(size=t.size)
r = lambda th: th[0] * np.exp(-th[1] * t) - yobs
J = lambda th: np.stack([np.exp(-th[1] * t), -th[0] * t * np.exp(-th[1] * t)], 1)


def gn(th, lm=False, kmax=200):
    th = np.array(th, float); mu = 1e-2; k = 0
    while k < kmax:
        Jt, rt = J(th), r(th)
        g = Jt.T @ rt
        if np.linalg.norm(g) < 1e-10:
            break
        A = Jt.T @ Jt
        if lm:
            while True:
                step = -np.linalg.solve(A + mu * np.diag(np.diag(A)), g)
                if np.sum(r(th + step) ** 2) < np.sum(rt ** 2):
                    th = th + step; mu = max(mu / 3, 1e-12); break
                mu *= 2
                if mu > 1e12:
                    return k, th, False
        else:
            th = th - np.linalg.solve(A, g)
            if not np.all(np.isfinite(th)) or abs(th[1]) > 1e3:
                return k, th, False
        k += 1
    return k, th, True


for st in ([1.0, 1.0], [1.0, 5.0], [5.0, -1.0]):
    a1 = gn(st); a2 = gn(st, lm=True)
    def desc(res):
        return f"{res[0]} its -> ({res[1][0]:.4f}, {res[1][1]:.4f})" if res[2] else f"fails after {res[0]} its"
    print(f"7. fit a e^(-bt) from {st}: Gauss-Newton {desc(a1)}; Levenberg-Marquardt {desc(a2)}")

# 8. Newton is attracted to saddles: f = x^2/2 + y^4/4 - y^2/2 has minima (0, +-1) and a saddle at 0.
gs = lambda v: np.array([v[0], v[1] ** 3 - v[1]])
Hsd = lambda v: np.diag([1.0, 3 * v[1] ** 2 - 1])
v = np.array([1.0, 0.3]); u = v.copy()
for _ in range(8):
    v = v - np.linalg.solve(Hsd(v), gs(v))
    w_, Q = np.linalg.eigh(Hsd(u)); u = u - Q @ ((Q.T @ gs(u)) / np.abs(w_))
print(f"8. from (1, 0.3): pure Newton -> ({v[0]:.2e}, {v[1]:.2e}) (the saddle); |H| Newton (saddle-free) -> ({u[0]:.2e}, {u[1]:.4f})")

# 9. Cost per step: the secant condition and BFGS's inverse update reproduce H^-1 on a quadratic in d steps.
dd = 6; M = rng.normal(size=(dd, dd)); Aq = M @ M.T + dd * np.eye(dd); bq = rng.normal(size=dd)
x = np.zeros(dd); Hinv = np.eye(dd); its = 0
while np.linalg.norm(Aq @ x - bq) > 1e-10 and its < 50:
    g = Aq @ x - bq; dvec = -Hinv @ g
    a = -(g @ dvec) / (dvec @ Aq @ dvec)            # exact line search on a quadratic
    s = a * dvec; y = Aq @ s; rho = 1 / (y @ s)
    I = np.eye(dd)
    Hinv = (I - rho * np.outer(s, y)) @ Hinv @ (I - rho * np.outer(y, s)) + rho * np.outer(s, s)
    x = x + s; its += 1
print(f"9. BFGS with exact line search on a {dd}-dim quadratic: converged in {its} steps; |H_k - A^-1| = {np.abs(Hinv - np.linalg.inv(Aq)).max():.1e}")

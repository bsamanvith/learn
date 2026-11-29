"""Bayes, priors and MAP: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/statistics/bayes-and-map/sims/bayes_and_map.py
"""

import math
import numpy as np
from scipy import stats, special, optimize

rng = np.random.default_rng(0)

print("1. Hook: two restaurants, prior Beta(8, 2) (platform: 80% positive, worth 10 reviews)")
a, b = 8, 2
for name, pos, n in [("A", 1, 1), ("B", 180, 200)]:
    post = stats.beta(a + pos, b + n - pos)
    print(f"  {name}: MLE {pos / n:.3f}, posterior mean {post.mean():.3f}, MAP {(a + pos - 1) / (a + b + n - 2):.3f}, 90% interval ({post.ppf(0.05):.3f}, {post.ppf(0.95):.3f})")
pa, pb = stats.beta(a + 1, b), stats.beta(a + 180, b + 20)
xa, xb = pa.rvs(1_000_000, random_state=1), pb.rvs(1_000_000, random_state=2)
print(f"  P(theta_B > theta_A | data) = {np.mean(xb > xa):.3f}")

print("\n2. Medical test: prevalence 1%, sensitivity 0.9, specificity 0.95")
post = 0.9 * 0.01 / (0.9 * 0.01 + 0.05 * 0.99); print(f"  P(sick | +) = {post:.4f}; after a second positive: {0.9 * post / (0.9 * post + 0.05 * (1 - post)):.4f}")
lr = 0.9 / 0.05; print(f"  likelihood ratio {lr}; prior odds {0.01 / 0.99:.5f}; posterior odds {lr * 0.01 / 0.99:.4f}")

print("\n3. Bayes estimators for posterior Beta(3, 9): mean, median, mode")
P = stats.beta(3, 9)
print(f"  mean {P.mean():.4f}, median {P.median():.4f}, mode {(3 - 1) / (3 + 9 - 2):.4f}")
g = np.linspace(0, 1, 100_001); w = P.pdf(g); w /= w.sum()
for name, loss in [("squared", lambda c: np.sum(w * (g - c) ** 2)), ("absolute", lambda c: np.sum(w * np.abs(g - c)))]:
    c = optimize.minimize_scalar(loss, bounds=(0, 1), method="bounded").x
    print(f"  minimiser of expected {name} loss: {c:.4f}")

print("\n4. MAP is not invariant: posterior Beta(3, 2)")
print(f"  MAP in theta: {(3 - 1) / (3 + 2 - 2):.4f}; MAP in log-odds mapped back: {3 / 5:.4f}; posterior mean {3 / 5:.4f}; median {stats.beta(3, 2).median():.4f}")

print("\n5. Normal-normal: prior N(0, tau^2 = 1), data n = 4 points mean 2.0, sigma^2 = 4")
tau2, s2, n, ybar = 1.0, 4.0, 4, 2.0
prec = 1 / tau2 + n / s2; m = (n * ybar / s2) / prec
print(f"  posterior precision {prec}, variance {1 / prec:.3f}, mean {m:.3f} (shrinkage factor {(n / s2) / prec:.3f})")

print("\n6. Gamma-Poisson: prior Gamma(2, rate 1); counts 3, 5, 2, 4, 6")
x = np.array([3, 5, 2, 4, 6]); al, be = 2 + x.sum(), 1 + len(x)
print(f"  posterior Gamma({al}, {be}): mean {al / be:.3f}, MAP {(al - 1) / be:.3f}, MLE {x.mean():.3f}")
# posterior predictive is negative binomial
pred = stats.nbinom(al, be / (be + 1))
print(f"  predictive P(next count = 0) = {pred.pmf(0):.4f}, mean {pred.mean():.3f}, var {pred.var():.3f} (Poisson at the mean: var {al / be:.3f})")

print("\n7. Evidence and Occam: fair coin vs uniform prior on p")
for h, n in [(7, 10), (70, 100), (60, 100), (55, 100)]:
    fair = math.comb(n, h) / 2 ** n
    unif = 1 / (n + 1)
    pv = stats.binomtest(h, n, 0.5).pvalue
    print(f"  {h}/{n}: p(D|fair) {fair:.4g}, p(D|uniform) {unif:.4g}, Bayes factor fair:uniform {fair / unif:.3f}; two-sided p-value {pv:.4f}")

print("\n8. Bernstein-von Mises: posterior sd vs MLE se for a coin with Beta(2, 2) prior")
for n in [10, 100, 1000]:
    h = int(0.3 * n); post = stats.beta(2 + h, 2 + n - h)
    print(f"  n={n}: posterior mean {post.mean():.4f}, sd {post.std():.4f}; MLE {h / n:.4f}, se {math.sqrt(0.3 * 0.7 / n):.4f}")

print("\n9. Laplace approximation to the evidence of the coin model, 7 of 10, uniform prior")
h, n = 7, 10
th = h / n; ll = h * math.log(th) + (n - h) * math.log(1 - th)
curv = h / th ** 2 + (n - h) / (1 - th) ** 2
lap = math.exp(ll) * math.sqrt(2 * math.pi / curv)
exact = special.beta(h + 1, n - h + 1)
print(f"  exact integral of theta^7(1-theta)^3 = {exact:.4e}; Laplace {lap:.4e}; ratio {lap / exact:.3f}")

print("\n10. Ridge = MAP: sigma^2 = 4, tau^2 = 0.5 -> lambda = 8; lasso gives exact zeros")
X = rng.normal(size=(50, 5)); wt = np.array([2, 0, 0, -1, 0.0]); y = X @ wt + rng.normal(0, 1, 50)
lam = 8.0
w_ridge = np.linalg.solve(X.T @ X + lam * np.eye(5), X.T @ y)
# lasso by coordinate descent on (1/2)||y - Xw||^2 + lam_l1 ||w||_1
def lasso(X, y, l1, it=500):
    w = np.zeros(X.shape[1])
    for _ in range(it):
        for j in range(X.shape[1]):
            r = y - X @ w + X[:, j] * w[j]; z = X[:, j] @ r
            w[j] = np.sign(z) * max(abs(z) - l1, 0) / (X[:, j] @ X[:, j])
    return w
print(f"  ridge {w_ridge.round(3)}\n  lasso {lasso(X, y, 15.0).round(3)}\n  truth {wt}")

print("\n11. Empirical Bayes shrinkage (James-Stein): 50 means theta_i ~ N(0, 1), y_i ~ N(theta_i, 1)")
R = 2000; mse_mle, mse_js = [], []
for _ in range(R):
    th = rng.normal(0, 1, 50); y = th + rng.normal(0, 1, 50)
    js = (1 - (50 - 2) / np.sum(y ** 2)) * y
    mse_mle.append(np.mean((y - th) ** 2)); mse_js.append(np.mean((js - th) ** 2))
print(f"  MSE of y_i: {np.mean(mse_mle):.3f}; James-Stein: {np.mean(mse_js):.3f} (Bayes optimum with known prior: 0.5)")

print("\n12. Exercises")
print(f"  B.3 rule of succession after 10/10: {11 / 12:.4f}")
pp = 0.001 * 0.99 / (0.001 * 0.99 + 0.01 * 0.999); print(f"  B.1 fraud: P(fraud | flag) = {pp:.4f}")
print(f"  B.6 Dirichlet(1,...,1) on 6 faces, counts 3,0,1,2,0,4: posterior means {((np.array([3, 0, 1, 2, 0, 4]) + 1) / 16).round(4)}")
# B.2: a positive then a negative test, in odds form.
lr_pos, lr_neg = 0.9 / 0.05, 0.1 / 0.95
o = 0.01 / 0.99 * lr_pos * lr_neg
print(f"  B.2 LR(+) {lr_pos:.1f}, LR(-) {lr_neg:.4f}; after + then -: P(sick) = {o / (1 + o):.4f}")
print(f"  B.5 predictive P(0) = (6/7)^22 = {(6 / 7) ** 22:.4f}")
# B.12: Lindley's paradox. Hold z = 2 fixed and let n grow.
for n in [100, 10_000, 1_000_000]:
    h = int(round(n / 2 + 1.0 * math.sqrt(n)))  # z = 2
    log_fair = special.gammaln(n + 1) - special.gammaln(h + 1) - special.gammaln(n - h + 1) + n * math.log(0.5)
    log_unif = -math.log(n + 1)
    pv = 2 * stats.binom.sf(h - 1, n, 0.5)
    print(f"  B.12 n={n}: heads {h}, two-sided p {pv:.4f}, Bayes factor fair:uniform {math.exp(log_fair - log_unif):.2f}")
# B.15: Thompson sampling against greedy MLE, two arms 0.5 and 0.6, 1000 pulls, 2000 runs.
def bandit(policy, T=1000, runs=2000, p=(0.5, 0.6)):
    reg = 0.0
    for _ in range(runs):
        s = np.zeros(2); f = np.zeros(2)
        for t in range(T):
            if policy == "ts":
                a = int(np.argmax(rng.beta(s + 1, f + 1)))
            else:
                n = s + f
                a = t % 2 if t < 2 else int(np.argmax(s / np.maximum(n, 1)))
            r = rng.random() < p[a]; s[a] += r; f[a] += 1 - r
            reg += max(p) - p[a]
    return reg / runs
print(f"  B.15 regret over 1000 pulls: Thompson {bandit('ts'):.1f}, greedy MLE {bandit('greedy'):.1f} (a coin-flip policy: 50)")

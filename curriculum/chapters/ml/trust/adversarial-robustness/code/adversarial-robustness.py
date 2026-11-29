"""Adversarial examples and robustness, from scratch with NumPy.

1. The linear explanation: an L-inf step of size eps moves a linear logit by eps * ||w||_1, which grows with d.
2. FGSM and PGD against a small MLP on two moons, and the robust accuracy curve.
1b. Robust and non-robust features: adversarial training swaps accuracy for robustness.
3. (FGSM is nearly as strong as PGD on a smooth low-dimensional model.)
4. Randomised smoothing: Monte Carlo certificates R = sigma * Phi^-1(p_A_lower).
Run: python3 adversarial-robustness.py
"""
import numpy as np
from statistics import NormalDist
rng = np.random.default_rng(0)
Phi_inv = NormalDist().inv_cdf

# 1. Linear models in high dimension
print("1. eps = 0.01 (L-inf) against w with entries ±1/sqrt(d), so ||w||_2 = 1")
for d in [10, 100, 1000, 10000, 100000]:
    w = rng.choice([-1, 1], d) / np.sqrt(d)
    print(f"   d = {d:6d}: logit change eps*||w||_1 = eps*sqrt(d) = {0.01 * np.abs(w).sum():7.3f}")

# 1b. Robust and non-robust features (the Tsipras et al. 2019 model)
# x_1 = y with probability 0.9 (else -y); x_2..x_{d+1} ~ N(eta*y, 1) with eta = 2/sqrt(d), y in {-1, +1}.
d = 1000; eta = 2 / np.sqrt(d)
def tsipras(n):
    y = rng.choice([-1, 1], n); x1 = np.where(rng.random(n) < 0.9, y, -y)
    return np.c_[x1, eta * y[:, None] + rng.normal(size=(n, d))], y
Xa, ya = tsipras(4000); Xb, yb = tsipras(4000)
def fit_linear(X, y, eps=0.0, steps=3000, lr=0.5, lam=1e-3):
    # minimise mean log(1 + exp(-(y w.x - eps ||w||_1))) + lam ||w||^2: the exact robust logistic loss for L-inf attacks
    w = np.zeros(X.shape[1])
    for _ in range(steps):
        m = y * (X @ w) - eps * np.abs(w).sum(); s = -1 / (1 + np.exp(m))
        g = (X * (s * y)[:, None]).mean(0) - eps * s.mean() * np.sign(w) + 2 * lam * w
        w -= lr * g
    return w
def lin_acc(w, X, y, eps=0.0): return np.mean(y * (X @ w) - eps * np.abs(w).sum() > 0)   # worst case in the eps-box
print(f"\n1b. robust feature x_1 (90% right) + {d} weak features N(±{eta:.4f}, 1); attack eps = 2*eta = {2*eta:.4f}")
for name, eps_tr in [("standard", 0.0), ("adversarial (eps = 2 eta)", 2 * eta)]:
    w = fit_linear(Xa, ya, eps_tr)
    print(f"   {name:26s}: clean acc {lin_acc(w, Xb, yb):.3f}, robust acc at eps = 2 eta {lin_acc(w, Xb, yb, 2 * eta):.3f}, weight on x_1 {w[0]:.3f} vs mean |weight| on the rest {np.abs(w[1:]).mean():.4f}")

# 3. A small MLP on two moons
def moons(n, noise=0.12):
    t = rng.random(n) * np.pi; y = rng.integers(0, 2, n)
    X = np.where(y[:, None] == 0, np.c_[np.cos(t), np.sin(t)], np.c_[1 - np.cos(t), 0.5 - np.sin(t)])
    return X + noise * rng.normal(size=(n, 2)), y
Xtr, ytr = moons(800); Xte, yte = moons(2000)

def init(h=64):
    return [rng.normal(0, 1, (2, h)), np.zeros(h), rng.normal(0, 1 / np.sqrt(h), (h, 1)), np.zeros(1)]
def forward(P, X):
    W1, b1, W2, b2 = P; H = np.tanh(X @ W1 + b1); return H, (H @ W2 + b2)[:, 0]
def grads(P, X, y):
    W1, b1, W2, b2 = P; H, z = forward(P, X); p = 1 / (1 + np.exp(-z)); g = (p - y) / len(y)
    gW2 = H.T @ g[:, None]; gb2 = g.sum(keepdims=True); gH = g[:, None] @ W2.T * (1 - H ** 2)
    return [X.T @ gH, gH.sum(0), gW2, gb2]
def input_grad(P, X, y):                       # d loss / d x for each example (not averaged)
    W1, b1, W2, b2 = P; H, z = forward(P, X); p = 1 / (1 + np.exp(-z))
    return ((p - y)[:, None] * ((1 - H ** 2) * W2[:, 0])) @ W1.T
def fgsm(P, X, y, eps): return X + eps * np.sign(input_grad(P, X, y))
def pgd(P, X, y, eps, steps=20, alpha=None):
    alpha = alpha or 2.5 * eps / steps; Xa = X + rng.uniform(-eps, eps, X.shape)
    for _ in range(steps):
        Xa = Xa + alpha * np.sign(input_grad(P, Xa, y)); Xa = X + np.clip(Xa - X, -eps, eps)
    return Xa
def acc(P, X, y): return np.mean((forward(P, X)[1] > 0) == y)
def train(adv_eps=0.0, epochs=1500, lr=0.5):
    P = init()
    for ep in range(epochs):
        X = Xtr if adv_eps == 0 else pgd(P, Xtr, ytr, adv_eps * min(1, ep / 300), steps=7)
        for p, g in zip(P, grads(P, X, ytr)): p -= lr * g
    return P

P = train()
print("\n3. standard training: clean test accuracy", f"{acc(P, Xte, yte):.3f}")
print("   eps (L-inf)   FGSM acc   PGD-20 acc")
for eps in [0.05, 0.1, 0.15, 0.2, 0.3]:
    print(f"   {eps:5.2f}         {acc(P, fgsm(P, Xte, yte, eps), yte):.3f}      {acc(P, pgd(P, Xte, yte, eps), yte):.3f}")

# 4. Randomised smoothing on the standard model
def smooth_certify(P, x, sigma, n0=100, n=10000, alpha=0.001):
    c = int(np.mean(forward(P, x + sigma * rng.normal(size=(n0, 2)))[1] > 0) > 0.5)
    k = np.sum((forward(P, x + sigma * rng.normal(size=(n, 2)))[1] > 0) == c)
    # one-sided Clopper-Pearson lower bound, approximated by Hoeffding for transparency
    pA = k / n - np.sqrt(np.log(1 / alpha) / (2 * n))
    return (c, sigma * Phi_inv(pA)) if pA > 0.5 else (None, 0.0)
print("\n4. randomised smoothing (n = 10,000 noise draws, Hoeffding lower bound, alpha = 0.001)")
for sigma in [0.1, 0.25, 0.5]:
    rs, correct = [], 0
    for x, y in zip(Xte[:300], yte[:300]):
        c, R = smooth_certify(P, x, sigma); rs.append(R if c == y else 0.0)
    rs = np.array(rs)
    print(f"   sigma = {sigma:.2f}: certified accuracy at r = 0: {np.mean(rs > 0):.3f}, r = 0.1: {np.mean(rs >= 0.1):.3f}, r = 0.25: {np.mean(rs >= 0.25):.3f}, median certified radius {np.median(rs):.3f}")
print("   check the formula: p_A = 0.99 gives R = sigma * Phi^-1(0.99) =", f"{Phi_inv(0.99):.3f} sigma")

"""Knowledge distillation: every number in the chapter, recomputed.

1. Soft targets with temperature: a teacher's distribution at T = 1, 2, 4, and the high-temperature
   limit of the distillation gradient (logit matching).
2. Soft labels as a variance reduction: the gradient from sampled hard labels and from the teacher's
   full distribution have the same mean; their variances differ.
3. A student learns from few examples: 10-class Gaussian data, a linear-softmax student trained on
   hard labels or on the Bayes-optimal teacher's probabilities.
4. Forward against reverse KL: fitting one Gaussian to a two-mode teacher.
5. Exposure bias: off-policy (teacher prefixes) against on-policy (student prefixes) imitation,
   mistakes against sequence length.
6. Storage: the cost of saving a teacher's logits, full or top-k.
Run: python code/distillation.py
"""
import numpy as np
rng = np.random.default_rng(0)

def softmax(z, T=1.0):
    z = np.asarray(z, float) / T; z = z - z.max(-1, keepdims=True); e = np.exp(z)
    return e / e.sum(-1, keepdims=True)
def H(p): p = p[p > 0]; return -(p * np.log2(p)).sum()

print("1. soft targets: a teacher's logits for an image of a 7")
v = np.array([1.0, 2.5, 3.0, 0.5, 2.0, 0.0, -1.0, 9.0, 1.5, 4.0])    # classes 0..9; 7 is right, 9 and 2 look alike
for T in (1, 2, 4, 8):
    p = softmax(v, T)
    print(f"  T = {T}: p(7) = {p[7]:.3f}, p(9) = {p[9]:.4f}, p(2) = {p[2]:.4f}, p(6) = {p[6]:.5f}; entropy {H(p):.2f} bits")
z = rng.normal(size=10); z -= z.mean(); vv = v - v.mean()
for T in (5, 20, 100):
    g = T * (softmax(z, T) - softmax(vv, T))            # gradient of T^2 KL(p_T || q_T) with respect to z
    print(f"  T = {T:3d}: T^2-scaled gradient against the logit-matching gradient (z - v)/10: relative error"
          f" {np.abs(g - (z - vv) / 10).max() / np.abs((z - vv) / 10).max():.3f}")

print("2. soft labels against sampled hard labels: gradient with respect to the student's logits")
q = softmax(rng.normal(size=10)); p = softmax(v, 2)
G_soft = q - p                                           # gradient of CE(p, q) with respect to logits
samples = rng.choice(10, size=200000, p=p)
G_hard = q[None, :] - np.eye(10)[samples]               # one sampled label per example
print(f"  mean of hard-label gradients equals the soft gradient: max difference {np.abs(G_hard.mean(0) - G_soft).max():.4f}")
print(f"  total variance per example: soft 0, hard {G_hard.var(0).sum():.3f} (= 1 - sum p^2 = {1 - (p**2).sum():.3f})")

print("3. few-shot students: 10 classes, Gaussian clusters in 20 dimensions, linear-softmax student")
K, d = 10, 20
mu = rng.normal(size=(K, d)) * 0.55
def sample(n):
    y = rng.integers(K, size=n); x = mu[y] + rng.normal(size=(n, d)); return x, y
def bayes(x):                                            # the true posterior: the perfect teacher
    return softmax(x @ mu.T - 0.5 * (mu ** 2).sum(1))
def train(x, target, T=1.0, steps=1500, lr=0.5, wd=1e-3):
    W = np.zeros((d, K)); b = np.zeros(K); n = len(x)
    for _ in range(steps):
        qq = softmax(x @ W + b, T)
        g = (qq - target) / n * T                        # T^2-scaled gradient of KL at temperature T
        W -= lr * (x.T @ g + wd * W); b -= lr * g.sum(0)
    return W, b
xt, yt = sample(20000)
print(f"  Bayes-optimal accuracy {np.mean(bayes(xt).argmax(1) == yt):.1%}")
for n in (30, 100, 300, 3000):
    accs = {"hard": [], "soft T=1": [], "soft T=4": []}
    for rep in range(10):
        x, y = sample(n)
        W, b = train(x, np.eye(K)[y]); accs["hard"].append(np.mean((xt @ W + b).argmax(1) == yt))
        W, b = train(x, bayes(x)); accs["soft T=1"].append(np.mean((xt @ W + b).argmax(1) == yt))
        pT = softmax(np.log(bayes(x) + 1e-300), 4)
        W, b = train(x, pT, T=4); accs["soft T=4"].append(np.mean((xt @ W + b).argmax(1) == yt))
    print(f"  n = {n:4d}: " + ", ".join(f"{k} {np.mean(a):.1%}" for k, a in accs.items()))

print("4. forward and reverse KL: one Gaussian fitted to a teacher with two modes at -2 and +2 (sd 0.5)")
xs = np.linspace(-6, 6, 2401); dx = xs[1] - xs[0]
def gauss(x, m, s): return np.exp(-0.5 * ((x - m) / s) ** 2) / (s * np.sqrt(2 * np.pi))
for w in (0.5, 0.7):
    P = w * gauss(xs, -2, 0.5) + (1 - w) * gauss(xs, 2, 0.5)
    best_f, best_r = (np.inf, None), (np.inf, None)
    for m in np.linspace(-3, 3, 241):
        for s in np.linspace(0.2, 3, 113):
            Q = gauss(xs, m, s) + 1e-300
            fk = np.sum(P * (np.log(P + 1e-300) - np.log(Q))) * dx
            rk = np.sum(Q * (np.log(Q) - np.log(P + 1e-300))) * dx
            if fk < best_f[0]: best_f = (fk, (m, s))
            if rk < best_r[0]: best_r = (rk, (m, s))
    mean = np.sum(xs * P) * dx; sd = np.sqrt(np.sum((xs - mean) ** 2 * P) * dx)
    print(f"  weight {w} on the left mode: forward KL fit mean {best_f[1][0]:+.2f}, sd {best_f[1][1]:.2f}"
          f" (teacher mean {mean:+.2f}, sd {sd:.2f}); reverse KL fit mean {best_r[1][0]:+.2f}, sd {best_r[1][1]:.2f}")

print("5. exposure bias: per-step error eps = 0.02 where the student was trained; cost = steps spent off the teacher's path")
def run(T, eps, on_policy, trials=4000):
    cost = 0
    for _ in range(trials):
        off = 0
        for t in range(T):
            if off == 0:
                if rng.random() < eps: off = 1
            else:
                if on_policy:                                   # trained on its own states: steps back with prob 1 - eps
                    if rng.random() >= eps: off = 0
                # off-policy: never saw off-path states, so it stays lost
            cost += off != 0
    return cost / trials
for T in (10, 50, 200):
    a, b = run(T, 0.02, False), run(T, 0.02, True)
    print(f"  T = {T:3d}: off-policy {a:6.2f} steps off the path (bound eps T(T+1)/2 = {0.02*T*(T+1)/2:6.1f}), on-policy {b:5.2f} (eps T = {0.02*T:.1f})")

print("6. storing a teacher's predictions")
V, tokens = 128256, 1e12
print(f"  full logits in 16 bits: {V*2/1e6:.2f} MB per token, {V*2*tokens/1e15:.0f} PB for 1T tokens")
for k in (8, 64):
    print(f"  top-{k} (16-bit value + 32-bit index): {k*6} bytes per token, {k*6*tokens/1e12:.0f} TB for 1T tokens")

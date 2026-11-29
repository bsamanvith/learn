"""Grokking, emergence and learning coefficients with NumPy.

1. Grokking: a two-layer network with quadratic activations learns (a + b) mod 47 from 35% of the table.
   It fits the training set within ~2000 steps and generalises thousands of steps later, if there is weight decay.
2. Mechanism: after grokking, each hidden unit's input weights are close to a single Fourier mode.
3. Emergence as a metric effect: smooth per-token accuracy looks like a sudden jump under exact match.
4. Singular learning theory: Z(n) = integral of exp(-n K(w)) scales like n^(-lambda) (log n)^(m-1).
Run: python3 grokking-and-emergence.py   (about two minutes; add --dump to write the curves the tour figure plots)
"""
import numpy as np, json, os, sys

# 1. Grokking on modular addition
p, frac, H, steps = 47, 0.35, 128, 16000
pairs = np.array([(a, b) for a in range(p) for b in range(p)]); y = (pairs[:, 0] + pairs[:, 1]) % p
eye = np.eye(p); X = np.hstack([eye[pairs[:, 0]], eye[pairs[:, 1]]]); Y = eye[y]
split = np.random.default_rng(1).permutation(len(pairs)); ntr = int(frac * len(pairs)); tr, te = split[:ntr], split[ntr:]

def train(wd, scale=5.0, seed=0, record=250):
    rng = np.random.default_rng(seed)
    W1 = scale * rng.normal(size=(2 * p, H)) / np.sqrt(2 * p); W2 = scale * rng.normal(size=(H, p)) / np.sqrt(H)
    P = [W1, W2]; m = [np.zeros_like(q) for q in P]; v = [np.zeros_like(q) for q in P]; lr, b1, b2 = 1e-3, 0.9, 0.98
    acc = lambda idx: float(np.mean(np.argmax((X[idx] @ W1) ** 2 @ W2, 1) == y[idx]))
    log = []
    for t in range(1, steps + 1):
        h = X[tr] @ W1; a = h ** 2; err = (a @ W2 - Y[tr]) / ntr            # mean squared error on one-hot targets
        grads = [X[tr].T @ ((err @ W2.T) * 2 * h), a.T @ err]
        for i, (q, g) in enumerate(zip(P, grads)):                       # AdamW
            m[i] = b1 * m[i] + (1 - b1) * g; v[i] = b2 * v[i] + (1 - b2) * g * g
            q -= lr * (m[i] / (1 - b1 ** t) / (np.sqrt(v[i] / (1 - b2 ** t)) + 1e-8) + wd * q)
        if t % record == 0:
            F = np.abs(np.fft.rfft(W1[:p], axis=0))[1:] ** 2                # power of frequencies 1..23 in each unit's a-weights
            sharp = float(np.median(F.max(0) / F.sum(0)))                   # median share of a unit's power in its top frequency
            log.append({"t": t, "train": acc(tr), "test": acc(te), "norm": round(float(np.sqrt((W1 ** 2).sum() + (W2 ** 2).sum())), 2), "sharp": round(sharp, 3)})
    return log, W1

print(f"1. (a + b) mod {p}: {ntr} training pairs ({frac:.0%}), {len(te)} held out; quadratic-activation MLP, AdamW, 16000 steps")
runs = {}
for wd in [0.0, 0.03, 0.1, 0.3]:
    log, W1 = train(wd); runs[str(wd)] = log
    fit = next((r["t"] for r in log if r["train"] >= 0.99), None); gen = next((r["t"] for r in log if r["test"] >= 0.9), None)
    print(f"   weight decay {wd:4}: train >= 99% at step {fit}, test >= 90% at step {gen}; final test {log[-1]['test']:.3f}, weight norm {log[-1]['norm']:.1f}")
    print(f"   weight decay {wd:4}: median top-frequency share per hidden unit {log[3]['sharp']:.2f} at step 1000, {log[-1]['sharp']:.2f} at the end")
    if wd == 0.1:
        F = np.abs(np.fft.rfft(W1[:p], axis=0))[1:] ** 2; top = F.argmax(0) + 1
        vals, cnt = np.unique(top, return_counts=True); used = {int(k): int(c) for k, c in sorted(zip(vals, cnt), key=lambda kv: -kv[1])[:6]}
        print(f"2. at the end each hidden unit uses one frequency; the most common (frequency: units) are {used}")
if "--dump" in sys.argv:
    with open("grokking-runs.json", "w") as f: json.dump({"p": p, "frac": frac, "runs": runs}, f, separators=(",", ":"))

# 3. Emergence as a measurement effect
print("\n3. per-token accuracy q(N) = 1 - 0.6 (N / 1e6)^(-0.3), chosen to improve smoothly with scale N")
for N in [1e6, 1e7, 1e8, 1e9, 1e10, 1e11]:
    q = 1 - 0.6 * (N / 1e6) ** -0.3
    print(f"   N = {N:7.0e}: per-token {q:.3f}   exact match on 10 tokens {q ** 10:.3f}   on 30 tokens {q ** 30:.4f}")

# 4. Learning coefficients: Z(n) = integral over [-1,1]^d of exp(-n K(w)) dw
print("\n4. slope of log Z(n) against log n between n = 1e4 and 1e6 (Monte Carlo would be noisy; use a fine grid)")
g = np.linspace(-1, 1, 4001); dw = g[1] - g[0]
W1g, W2g = np.meshgrid(np.linspace(-1, 1, 2001), np.linspace(-1, 1, 2001)); d2 = (2 / 2000) ** 2
cases = {"K = w^2 (regular, d = 1)": lambda n: np.exp(-n * g ** 2).sum() * dw,
         "K = w^4": lambda n: np.exp(-n * g ** 4).sum() * dw,
         "K = w1^2 + w2^2 (regular, d = 2)": lambda n: (np.exp(-n * g ** 2).sum() * dw) ** 2,
         "K = (w1 w2)^2": lambda n: np.exp(-n * (W1g * W2g) ** 2).sum() * d2}
theory = {"K = w^2 (regular, d = 1)": "1/2", "K = w^4": "1/4", "K = w1^2 + w2^2 (regular, d = 2)": "1", "K = (w1 w2)^2": "1/2, with a log n factor (m = 2)"}
for name, Z in cases.items():
    ns = [1e4, 1e6]; s = (np.log(Z(ns[1])) - np.log(Z(ns[0]))) / (np.log(ns[1]) - np.log(ns[0]))
    print(f"   {name:34s}: slope {s:.3f}  (theory: lambda = {theory[name]})")
n1, n2 = 1e4, 1e6
Z = cases["K = (w1 w2)^2"]
corr = (np.log(Z(n2) / np.log(n2)) - np.log(Z(n1) / np.log(n1))) / (np.log(n2) - np.log(n1))
print(f"   (w1 w2)^2 after dividing Z by log n: slope {corr:.3f}")

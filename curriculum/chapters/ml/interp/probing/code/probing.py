import numpy as np

rng = np.random.default_rng(0)

def softmax(z):
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)

def adam_fit(params, grad_fn, steps, lr=0.01):
    m = [np.zeros_like(p) for p in params]; v = [np.zeros_like(p) for p in params]
    for t in range(1, steps + 1):
        gs = grad_fn(params)
        for p, g, mi, vi in zip(params, gs, m, v):
            mi *= 0.9; mi += 0.1 * g
            vi *= 0.999; vi += 0.001 * g * g
            p -= lr * (mi / (1 - 0.9 ** t)) / (np.sqrt(vi / (1 - 0.999 ** t)) + 1e-8)
    return params

def linear_probe(X, y, k, l2=1e-3, steps=600):
    W = np.zeros((X.shape[1], k)); b = np.zeros(k); Y = np.eye(k)[y]
    def grad(ps):
        W, b = ps; G = (softmax(X @ W + b) - Y) / len(X)
        return [X.T @ G + l2 * W, G.sum(0)]
    W, b = adam_fit([W, b], grad, steps, lr=0.05)
    return lambda Z: (Z @ W + b).argmax(1), W

def mlp_probe(X, y, k, hidden=256, steps=1500):
    W1 = rng.normal(0, 1 / np.sqrt(X.shape[1]), (X.shape[1], hidden)); b1 = np.zeros(hidden)
    W2 = rng.normal(0, 1 / np.sqrt(hidden), (hidden, k)); b2 = np.zeros(k); Y = np.eye(k)[y]
    def grad(ps):
        W1, b1, W2, b2 = ps
        H = np.maximum(X @ W1 + b1, 0); G = (softmax(H @ W2 + b2) - Y) / len(X)
        GH = (G @ W2.T) * (H > 0)
        return [X.T @ GH, GH.sum(0), H.T @ G, G.sum(0)]
    W1, b1, W2, b2 = adam_fit([W1, b1, W2, b2], grad, steps, lr=0.01)
    return lambda Z: (np.maximum(Z @ W1 + b1, 0) @ W2 + b2).argmax(1)

# ---- 1. Control tasks (Hewitt and Liang, 2019) ----
# 300 word types, each with a 48-dimensional representation: a direction for its part of speech
# (5 classes) plus a type-specific random part, plus noise on every occurrence (its context).
V, d, K = 300, 48, 5
pos = rng.integers(0, K, V)
control = rng.integers(0, K, V)              # a random but consistent label per word type
class_dir = rng.normal(0, 1, (K, d))
type_vec = class_dir[pos] * 0.6 + rng.normal(0, 1, (V, d))
words = rng.integers(0, V, 6000)
X = type_vec[words] + rng.normal(0, 0.7, (len(words), d))
tr, te = slice(0, 4000), slice(4000, None)

print("probe     task        train   test")
res = {}
for name, fit in [("linear", linear_probe), ("MLP", mlp_probe)]:
    for task, lab in [("part of speech", pos[words]), ("control", control[words])]:
        f = fit(X[tr], lab[tr], K)
        f = f[0] if isinstance(f, tuple) else f
        a_tr, a_te = (f(X[tr]) == lab[tr]).mean(), (f(X[te]) == lab[te]).mean()
        res[name, task] = a_te
        print(f"{name:7s}  {task:15s} {a_tr:.3f}  {a_te:.3f}")
for name in ["linear", "MLP"]:
    print(f"selectivity of the {name} probe: {res[name, 'part of speech'] - res[name, 'control']:.3f}")

# ---- 2. Present is not the same as used ----
# Inputs carry two binary variables a and b (plus noise). A small MLP model is trained to output a.
# Its hidden layer is then probed for both, and compared with an untrained copy.
n, din, dh = 4000, 20, 32
a = rng.choice([-1, 1], n); b = rng.choice([-1, 1], n)
ua, ub = rng.normal(0, 1, din), rng.normal(0, 1, din)
Xin = np.outer(a, ua) * 0.5 + np.outer(b, ub) * 0.5 + rng.normal(0, 1, (n, din))
ya = (a > 0).astype(int); yb = (b > 0).astype(int)

W1 = rng.normal(0, 1 / np.sqrt(din), (din, dh)); b1 = np.zeros(dh)
w2 = rng.normal(0, 1 / np.sqrt(dh), dh); b2 = np.zeros(1)
untrained = (W1.copy(), b1.copy())
def model_grad(ps):
    W1, b1, w2, b2 = ps
    H = np.maximum(Xin[:3000] @ W1 + b1, 0); p = 1 / (1 + np.exp(-(H @ w2 + b2)))
    g = (p - ya[:3000]) / 3000; GH = np.outer(g, w2) * (H > 0)
    return [Xin[:3000].T @ GH, GH.sum(0), H.T @ g, np.array([g.sum()])]
W1, b1, w2, b2 = adam_fit([W1, b1, w2, b2], model_grad, 800, lr=0.01)
hidden = lambda X, W=W1, c=b1: np.maximum(X @ W + c, 0)
readout = lambda H: (H @ w2 + b2 > 0).astype(int)
H = hidden(Xin); Ht = H[3000:]
print(f"\nmodel accuracy on a: {(readout(Ht) == ya[3000:]).mean():.3f}")

for label, Hx in [("trained model", H), ("untrained model", hidden(Xin, *untrained))]:
    accs = []
    for y in (ya, yb):
        f, _ = linear_probe(Hx[:3000], y[:3000], 2)
        accs.append((f(Hx[3000:]) == y[3000:]).mean())
    print(f"linear probes on the {label}'s hidden layer: a {accs[0]:.3f}, b {accs[1]:.3f}")

# Interventions on the hidden layer, along the difference-of-means direction of each variable.
def direction(y):
    return H[:3000][y[:3000] == 1].mean(0) - H[:3000][y[:3000] == 0].mean(0)

for name, y in [("a", ya), ("b", yb)]:
    u = direction(y); uh = u / np.linalg.norm(u)
    proj = Ht @ uh
    ablated = Ht - np.outer(proj - proj.mean(), uh)          # mean-ablate the direction
    print(f"ablate the {name} direction: model accuracy on a {(readout(ablated) == ya[3000:]).mean():.3f}")

u = direction(ya)
neg = Ht[ya[3000:] == 0]
for alpha in [0.0, 0.5, 1.0, 1.5]:
    flipped = readout(neg + alpha * u).mean()
    print(f"steer: add {alpha:.1f} x (mean(a=+1) - mean(a=-1)) to a = -1 inputs: outputs flipped to +1 {flipped:.3f}")

# Activation patching: from a source input with the opposite a, copy only the a-direction coordinate.
uh = u / np.linalg.norm(u)
src = Ht[::-1]; diff = ya[3000:] != ya[3000:][::-1]
patched = Ht + np.outer((src - Ht) @ uh, uh)
print(f"patch the a-coordinate from an input with the opposite a: output follows the source on "
      f"{(readout(patched)[diff] == ya[3000:][::-1][diff]).mean():.3f} of pairs")

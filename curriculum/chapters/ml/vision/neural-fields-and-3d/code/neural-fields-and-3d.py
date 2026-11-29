import numpy as np

rng = np.random.default_rng(0)

# 1. Volume rendering. Along a ray, density sigma(t) >= 0 and colour c(t) give the pixel colour
#    C = integral of T(t) sigma(t) c(t) dt, with transmittance T(t) = exp(-integral_0^t sigma).
#    NeRF's quadrature: alpha_i = 1 - exp(-sigma_i delta_i), T_i = prod_{j<i} (1 - alpha_j), w_i = T_i alpha_i.
def render(sigma, c, delta):
    alpha = 1 - np.exp(-sigma * delta)
    T = np.concatenate([[1.0], np.cumprod(1 - alpha)[:-1]])
    w = T * alpha
    return w @ c, w, T[-1] * (1 - alpha[-1])                                 # colour, weights, light left over
# a ray crossing two constant slabs: density 2 (colour 0.9) on [1, 1.5], density 5 (colour 0.2) on [2, 2.5]
exact = (1 - np.exp(-2 * 0.5)) * 0.9 + np.exp(-2 * 0.5) * (1 - np.exp(-5 * 0.5)) * 0.2
for n in (6, 7, 60, 64, 1000):
    t = np.linspace(0, 3, n + 1); mid = (t[:-1] + t[1:]) / 2; d = np.diff(t)
    sig = np.where((mid > 1) & (mid < 1.5), 2.0, 0) + np.where((mid > 2) & (mid < 2.5), 5.0, 0)
    col = np.where(mid < 1.75, 0.9, 0.2)
    C, w, left = render(sig, col, d)
    print(f"{n:5d} samples: rendered {C:.6f}, exact {exact:.6f}, weights + leftover light = {w.sum() + left:.12f}")

# 2. Spectral bias. Fit a signal with fine detail (6 cycles per unit) from 64 samples (32 per unit), with a small MLP on the raw coordinate x
#    and on the positional encoding gamma(x) = (sin(2^k pi x), cos(2^k pi x)), k < L.
f = lambda x: np.sin(2 * np.pi * x) + 0.5 * np.sin(12 * np.pi * x + 1)
xtr = np.linspace(-1, 1, 64, endpoint=False) + 1 / 64; xte = np.linspace(-1, 1, 1000)
def encode(x, L):
    return x[:, None] if L == 0 else np.concatenate([np.sin(2.0 ** np.arange(L) * np.pi * x[:, None]), np.cos(2.0 ** np.arange(L) * np.pi * x[:, None])], 1)
def fit_mlp(L, steps=3000, width=64, lr=3e-3):
    r = np.random.default_rng(1); X = encode(xtr, L); y = f(xtr)
    Ws = [r.standard_normal((X.shape[1], width)) * np.sqrt(2 / X.shape[1]), r.standard_normal((width, width)) * np.sqrt(2 / width), r.standard_normal((width, 1)) * np.sqrt(1 / width)]
    bs = [np.zeros(width), np.zeros(width), np.zeros(1)]; ps = Ws + bs; m = [0 * p for p in ps]; v = [0 * p for p in ps]
    def fwd(X):
        h1 = np.maximum(X @ Ws[0] + bs[0], 0); h2 = np.maximum(h1 @ Ws[1] + bs[1], 0); return h1, h2, (h2 @ Ws[2] + bs[2])[:, 0]
    for s in range(1, steps + 1):
        h1, h2, out = fwd(X); g = 2 * (out - y)[:, None] / len(y)
        d2 = (g @ Ws[2].T) * (h2 > 0); d1 = (d2 @ Ws[1].T) * (h1 > 0)
        grads = [X.T @ d1, h1.T @ d2, h2.T @ g, d1.sum(0), d2.sum(0), g.sum(0)]
        for i, (p, gr) in enumerate(zip(ps, grads)):
            m[i] = 0.9 * m[i] + 0.1 * gr; v[i] = 0.999 * v[i] + 0.001 * gr ** 2
            p -= lr * m[i] / (1 - 0.9 ** s) / (np.sqrt(v[i] / (1 - 0.999 ** s)) + 1e-8)
    return np.mean((fwd(X)[2] - y) ** 2), np.mean((fwd(encode(xte, L))[2] - f(xte)) ** 2)
for L in (0, 2, 4, 6, 10):
    tr, te = fit_mlp(L)
    print(f"MLP on {'raw x' if L == 0 else f'gamma(x), L = {L:2d}'}:{'        ' if L == 0 else ''} train MSE {tr:.4f}   MSE between the samples {te:.4f}")

# 3. A radiance field in flatland. The scene lives in the square [-1, 1]^2; a camera sees it as a 1-D image of 48
#    pixels. Learn a 32 x 32 grid of density and colour from 24 views by gradient descent through the renderer,
#    then render 8 new viewpoints between the training ones.
G, NS, NP = 32, 96, 48
def true_scene(p):                                                            # two discs and a bar, grey levels
    x, y = p[..., 0], p[..., 1]
    d1 = (x + 0.35) ** 2 + (y - 0.3) ** 2 < 0.25 ** 2; d2 = (x - 0.4) ** 2 + (y + 0.2) ** 2 < 0.3 ** 2
    bar = (np.abs(x - 0.1) < 0.5) & (np.abs(y - 0.55) < 0.08)
    sig = 8.0 * (d1 | d2 | bar); col = np.where(d1, 0.9, np.where(d2, 0.35, 0.65))
    return sig, col
def rays(angle):                                                              # camera at radius 2.5 looking at the origin
    o = 2.5 * np.array([np.cos(angle), np.sin(angle)]); fwd = -o / 2.5; side = np.array([-fwd[1], fwd[0]])
    s = np.linspace(-0.45, 0.45, NP); d = fwd[None] + s[:, None] * side[None]; d /= np.linalg.norm(d, axis=1, keepdims=True)
    t = np.linspace(1.0, 4.0, NS + 1); mid = (t[:-1] + t[1:]) / 2
    return o[None, None] + mid[None, :, None] * d[:, None], np.diff(t)       # (NP, NS, 2) sample points, spacings
def image(sig, col, delta):
    alpha = 1 - np.exp(-sig * delta); T = np.cumprod(np.concatenate([np.ones((len(sig), 1)), 1 - alpha[:, :-1]], 1), 1)
    return (T * alpha * col).sum(1), T, alpha
def bilinear(p):                                                              # grid indices and weights of each point
    u = np.clip((p + 1) / 2 * (G - 1), 0, G - 1 - 1e-9); i0 = np.floor(u).astype(int); f = u - i0
    idx = [(i0[..., 0] + a) * G + i0[..., 1] + b for a in (0, 1) for b in (0, 1)]
    wts = [(f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) for a in (0, 1) for b in (0, 1)]
    return idx, wts
train_angles = np.linspace(0, 2 * np.pi, 24, endpoint=False); test_angles = train_angles[::3] + np.pi / 24
def views(angles):
    out = []
    for a in angles:
        p, delta = rays(a); s, c = true_scene(p); out.append((bilinear(p), delta, image(s, c, delta)[0]))
    return out
train, test = views(train_angles), views(test_angles)
A, B = np.full(G * G, -2.0), np.zeros(G * G)                                  # density = softplus(A), colour = sigmoid(B)
mA, vA, mB, vB = 0 * A, 0 * A, 0 * B, 0 * B
softplus = lambda z: np.log1p(np.exp(z)); sigmoid = lambda z: 1 / (1 + np.exp(-z))
def predict(view):
    (idx, wts), delta, _ = view
    a = sum(w * A[i] for i, w in zip(idx, wts)); b = sum(w * B[i] for i, w in zip(idx, wts))
    sig, col = softplus(a), sigmoid(b)
    C, T, alpha = image(sig, col, delta); return C, T, alpha, sig, col, a, b
psnr = lambda mse: 10 * np.log10(1 / mse)
for step in range(1, 1001):
    gA, gB = np.zeros_like(A), np.zeros_like(B)
    for view in train:
        (idx, wts), delta, target = view
        C, T, alpha, sig, col, a, b = predict(view)
        dC = 2 * (C - target) / (len(train) * NP)
        w = T * alpha; after = np.cumsum((w * col)[:, ::-1], 1)[:, ::-1] - w * col     # colour from samples behind i
        dsig = dC[:, None] * delta * (T * (1 - alpha) * col - after)                  # dC/dsigma_i = delta (T_{i+1} c_i - C_{>i})
        dcol = dC[:, None] * w
        da, db = dsig * sigmoid(a), dcol * col * (1 - col)
        for i, wt in zip(idx, wts):
            np.add.at(gA, i, wt * da); np.add.at(gB, i, wt * db)
    for P, g, m, v in ((A, gA, mA, vA), (B, gB, mB, vB)):
        m *= 0.9; m += 0.1 * g; v *= 0.999; v += 0.001 * g * g
        P -= 0.05 * m / (1 - 0.9 ** step) / (np.sqrt(v / (1 - 0.999 ** step)) + 1e-8)
    if step in (1, 100, 1000):
        tr = np.mean([np.mean((predict(v)[0] - v[2]) ** 2) for v in train]); te = np.mean([np.mean((predict(v)[0] - v[2]) ** 2) for v in test])
        print(f"step {step:4d}: PSNR on the 24 training views {psnr(tr):5.1f} dB, on 8 new viewpoints {psnr(te):5.1f} dB")

#     6 samples: rendered 0.636445, exact 0.636445, weights + leftover light = 1.000000000000
#     7 samples: rendered 0.592982, exact 0.636445, weights + leftover light = 1.000000000000
#    60 samples: rendered 0.636445, exact 0.636445, weights + leftover light = 1.000000000000
#    64 samples: rendered 0.643564, exact 0.636445, weights + leftover light = 1.000000000000
#  1000 samples: rendered 0.636911, exact 0.636445, weights + leftover light = 1.000000000000
# MLP on raw x:         train MSE 0.0722   MSE between the samples 0.0733
# MLP on gamma(x), L =  2: train MSE 0.0000   MSE between the samples 0.0004
# MLP on gamma(x), L =  4: train MSE 0.0000   MSE between the samples 0.0008
# MLP on gamma(x), L =  6: train MSE 0.0000   MSE between the samples 0.0615
# MLP on gamma(x), L = 10: train MSE 0.0000   MSE between the samples 0.4078
# step    1: PSNR on the 24 training views   9.1 dB, on 8 new viewpoints   9.0 dB
# step  100: PSNR on the 24 training views  20.9 dB, on 8 new viewpoints  21.0 dB
# step 1000: PSNR on the 24 training views  35.3 dB, on 8 new viewpoints  27.9 dB

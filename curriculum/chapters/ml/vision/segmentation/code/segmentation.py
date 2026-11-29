import numpy as np

rng = np.random.default_rng(0)

def im2col(X, k):
    """X: (N, C, H, W) -> (N, H-k+1, W-k+1, C*k*k): every k-by-k patch as a row."""
    N, C, H, W = X.shape
    s = X.strides
    P = np.lib.stride_tricks.as_strided(X, (N, H - k + 1, W - k + 1, C, k, k), (s[0], s[2], s[3], s[1], s[2], s[3]))
    return P.reshape(N, H - k + 1, W - k + 1, C * k * k)

def conv(X, K, b):
    """'Same' convolution: pad by k//2, so the output has one value per input pixel."""
    F, C, k, _ = K.shape
    Xp = np.pad(X, ((0, 0), (0, 0), (k // 2, k // 2), (k // 2, k // 2)))
    cols = im2col(Xp, k)
    return (cols @ K.reshape(F, -1).T + b).transpose(0, 3, 1, 2), (Xp, cols)

def conv_back(dY, K, cache):
    F, C, k, _ = K.shape
    Xp, cols = cache
    dYr = dY.transpose(0, 2, 3, 1)
    dK = (dYr.reshape(-1, F).T @ cols.reshape(-1, C * k * k)).reshape(K.shape)
    dcols = (dYr @ K.reshape(F, -1)).reshape(*dYr.shape[:3], C, k, k)
    dXp = np.zeros_like(Xp)
    for i in range(k):
        for j in range(k):
            dXp[:, :, i:i + dcols.shape[1], j:j + dcols.shape[2]] += dcols[:, :, :, :, i, j].transpose(0, 3, 1, 2)
    p = k // 2
    return dK, dYr.sum((0, 1, 2)), dXp[:, :, p:Xp.shape[2] - p, p:Xp.shape[3] - p]

# Data: 24x24 noisy images with two rectangles, one of horizontal stripes (class 1) and one of
# vertical stripes (class 2), on a background of plain noise (class 0). Every stripe pixel has the same
# brightness, so a single pixel can't tell the classes apart: only its neighbourhood can.
S = 24
def make(n):
    X, Y = 0.5 * rng.standard_normal((n, 1, S, S)), np.zeros((n, S, S), int)
    yy, xx = np.mgrid[:S, :S]
    for i in range(n):
        for c in (1, 2):
            h, w = rng.integers(6, 12, 2); y0, x0 = rng.integers(0, S - h), rng.integers(0, S - w)
            m = (yy >= y0) & (yy < y0 + h) & (xx >= x0) & (xx < x0 + w)
            stripes = (yy % 2 == 0) if c == 1 else (xx % 2 == 0)
            X[i, 0][m] += np.where(stripes[m], 1.5, -1.5); Y[i][m] = c
    return X, Y

def softmax_xent(Z, Y):
    """Per-pixel softmax cross-entropy, averaged over every pixel. Z: (N, 3, H, W)."""
    Z = Z - Z.max(1, keepdims=True); P = np.exp(Z); P /= P.sum(1, keepdims=True)
    onehot = np.moveaxis(np.eye(3)[Y], -1, 1)
    return -np.mean(np.log((P * onehot).sum(1) + 1e-12)), (P - onehot) / (Y.size), P

def iou_dice(pred, Y, c):
    a, b = pred == c, Y == c
    inter, union = (a & b).sum(), (a | b).sum()
    return inter / union, 2 * inter / (a.sum() + b.sum())

def train(layers, Xtr, Ytr, steps=400, lr=0.02):
    """layers: list of kernel sizes and widths; ReLU between, the last layer has 3 channels."""
    P, C = [], 1
    for k, F in layers:
        P.append([rng.standard_normal((F, C, k, k)) * np.sqrt(2 / (C * k * k)), np.zeros(F)]); C = F
    m = [[np.zeros_like(a) for a in p] for p in P]; v = [[np.zeros_like(a) for a in p] for p in P]
    def forward(X, keep=False):
        caches, H = [], X
        for l, (K, b) in enumerate(P):
            Z, c = conv(H, K, b); caches.append((c, Z))
            H = np.maximum(Z, 0) if l < len(P) - 1 else Z
        return H, caches
    for t in range(1, steps + 1):
        idx = rng.integers(0, len(Xtr), 32)
        Z, caches = forward(Xtr[idx])
        loss, dH, _ = softmax_xent(Z, Ytr[idx])
        for l in reversed(range(len(P))):
            c, Zl = caches[l]
            if l < len(P) - 1: dH = dH * (Zl > 0)
            dK, db, dH = conv_back(dH, P[l][0], c)
            for j, g in enumerate((dK, db)):
                m[l][j] = 0.9 * m[l][j] + 0.1 * g; v[l][j] = 0.999 * v[l][j] + 0.001 * g * g
                P[l][j] -= lr * (m[l][j] / (1 - 0.9 ** t)) / (np.sqrt(v[l][j] / (1 - 0.999 ** t)) + 1e-8)
    return lambda X: forward(X)[0]

Xtr, Ytr = make(400); Xte, Yte = make(200)

# 1. A per-pixel model (1x1 convolutions only) against a small fully convolutional network
for name, layers in [("per-pixel (1x1 convs)   ", [(1, 8), (1, 8), (1, 3)]),
                     ("FCN, 3x3 convs, RF 5x5  ", [(3, 8), (3, 8), (1, 3)])]:
    net = train(layers, Xtr, Ytr)
    pred = net(Xte).argmax(1)
    ious = [iou_dice(pred, Yte, c)[0] for c in range(3)]
    print(f"{name} pixel accuracy {np.mean(pred == Yte):.3f}   IoU per class " + " ".join(f"{u:.3f}" for u in ious) + f"   mIoU {np.mean(ious):.3f}")

# 2. Dice and IoU are monotone in each other: Dice = 2 IoU / (1 + IoU) on every image
pred = net(Xte).argmax(1)
per = np.array([iou_dice(pred[i], Yte[i], 1) for i in range(len(Yte))])
print(f"max |Dice - 2 IoU/(1+IoU)| over 200 images: {np.max(np.abs(per[:, 1] - 2 * per[:, 0] / (1 + per[:, 0]))):.1e}")
print(f"mean IoU {per[:, 0].mean():.3f}, mean Dice {per[:, 1].mean():.3f}, 2m/(1+m) of the mean IoU {2 * per[:, 0].mean() / (1 + per[:, 0].mean()):.3f}")

# 3. The best threshold. With calibrated probabilities p_i, include pixels in decreasing p; in expected
#    counts, both Dice and IoU are best at threshold Dice*/2 = IoU*/(1 + IoU*), not at 0.5.
p = rng.beta(0.3, 1.2, 200000); y = rng.random(p.size) < p        # calibrated: P(y = 1 | p) = p
order = np.argsort(-p); ps = p[order]
TP = np.cumsum(ps); FP = np.cumsum(1 - ps); Pos = p.sum()                 # expected counts
dice, iou = 2 * TP / (TP + FP + Pos), TP / (FP + Pos)
i, j = dice.argmax(), iou.argmax()
print(f"best Dice {dice[i]:.4f} at threshold {ps[i]:.4f};  Dice*/2 = {dice[i] / 2:.4f}")
print(f"best IoU  {iou[j]:.4f} at threshold {ps[j]:.4f};  IoU*/(1 + IoU*) = {iou[j] / (1 + iou[j]):.4f}")
print(f"threshold 0.5 gives Dice {dice[ps >= 0.5][-1]:.4f}, IoU {iou[ps >= 0.5][-1]:.4f}")

# per-pixel (1x1 convs)    pixel accuracy 0.846   IoU per class 0.904 0.324 0.201   mIoU 0.476
# FCN, 3x3 convs, RF 5x5   pixel accuracy 0.996   IoU per class 0.996 0.974 0.983   mIoU 0.984
# max |Dice - 2 IoU/(1+IoU)| over 200 images: 1.1e-16
# mean IoU 0.963, mean Dice 0.978, 2m/(1+m) of the mean IoU 0.981
# best Dice 0.6520 at threshold 0.3260;  Dice*/2 = 0.3260
# best IoU  0.4836 at threshold 0.3260;  IoU*/(1 + IoU*) = 0.3260
# threshold 0.5 gives Dice 0.6071, IoU 0.4359

import numpy as np

rng = np.random.default_rng(0)

# 1. Cost of one layer on a 56x56 feature map with 128 channels in and out, 3x3 kernels.
#    Multiply-adds (MACs), parameters, and arithmetic intensity: FLOPs per byte of compulsory memory traffic
#    (read the input and the weights once, write the output once, 4-byte floats).
def layer(name, macs, params, act_in, act_out):
    intensity = 2 * macs / (4 * (act_in + act_out + params))
    print(f"{name:34s} {macs / 1e6:8.1f}M MACs {params / 1e3:8.1f}k params   {intensity:6.1f} FLOPs/byte")
    return macs
H = W = 56; C = 128; k = 3; HW = H * W
std = layer("standard 3x3 conv", k * k * C * C * HW, k * k * C * C, C * HW, C * HW)
dw = layer("depthwise 3x3", k * k * C * HW, k * k * C, C * HW, C * HW)
pw = layer("pointwise 1x1", C * C * HW, C * C, C * HW, C * HW)
print(f"depthwise-separable / standard = {(dw + pw) / std:.3f};  1/C_out + 1/k^2 = {1 / C + 1 / k ** 2:.3f}")
t, Cb = 6, 24                                       # MobileNetV2's block at 56x56: 24 -> 144 -> 24 channels
mb = (Cb * t * Cb + k * k * t * Cb + t * Cb * Cb) * HW
print(f"inverted residual block, {Cb} -> {t * Cb} -> {Cb} channels: {mb / 1e6:.1f}M MACs, of which depthwise {k * k * t * Cb * HW / mb:.1%}")

# 2. A depthwise conv with channel multiplier t, then a 1x1 conv, is a full conv whose kernel K[o, i, :, :]
#    has, for every input channel i, a (C_out x k^2) slice of rank <= t. The best such kernel is the
#    truncated SVD of each slice.
def conv_full(X, K):                                   # 'valid' cross-correlation, X: (C_in, H, W)
    Co, Ci, k, _ = K.shape; Ho, Wo = X.shape[1] - k + 1, X.shape[2] - k + 1
    Y = np.zeros((Co, Ho, Wo))
    for a in range(k):
        for b in range(k):
            Y += np.einsum("oi,ihw->ohw", K[:, :, a, b], X[:, a:a + Ho, b:b + Wo])
    return Y
def separable(K, t):
    """Depthwise filters D (C_in, t, k, k) and pointwise weights P (C_out, C_in, t) from per-slice SVDs."""
    Co, Ci, k, _ = K.shape
    D, P, err = np.zeros((Ci, t, k, k)), np.zeros((Co, Ci, t)), 0.0
    for i in range(Ci):
        U, s, Vt = np.linalg.svd(K[:, i].reshape(Co, k * k), full_matrices=False)
        D[i] = (Vt[:t] * s[:t, None]).reshape(t, k, k); P[:, i] = U[:, :t]
        err += (s[t:] ** 2).sum()
    return D, P, err
def conv_separable(X, D, P):
    Ci, t, k, _ = D.shape; Ho, Wo = X.shape[1] - k + 1, X.shape[2] - k + 1
    Z = np.zeros((Ci, t, Ho, Wo))                     # depthwise: each input channel gets t filters of its own
    for a in range(k):
        for b in range(k):
            Z += D[:, :, a, b][:, :, None, None] * X[:, None, a:a + Ho, b:b + Wo]
    return np.einsum("ois,ishw->ohw", P, Z)           # pointwise: mix all C_in * t maps
K = rng.standard_normal((8, 4, 3, 3)); X = rng.standard_normal((4, 20, 20)); Y = conv_full(X, K)
for t in (1, 2, 4, 8):
    D, P, err = separable(K, t)
    Kt = np.einsum("ois,isab->oiab", P, D)            # the full kernel the separable pair implements
    Ys = conv_separable(X, D, P)
    print(f"t = {t}: ||K - K_t||^2 / ||K||^2 = {np.sum((K - Kt) ** 2) / np.sum(K ** 2):.3f} (SVD tail {err / np.sum(K ** 2):.3f})"
          f"   max |separable(X) - conv(X, K_t)| = {np.abs(Ys - conv_full(X, Kt)).max():.1e}")

# 3. Compound scaling: depth x 1.2, width x 1.1, resolution x 1.15 per step multiplies FLOPs by 1.2 * 1.1^2 * 1.15^2
a, b, g = 1.2, 1.1, 1.15
print(f"FLOPs factor per step: {a * b * b * g * g:.3f}")
published = [0.39, 0.70, 1.0, 1.8, 4.2, 9.9, 19, 37]       # EfficientNet-B0..B7, billions of FLOPs (Tan & Le, 2019)
for phi, f in enumerate(published):
    print(f"B{phi}: predicted {0.39 * (a * b * b * g * g) ** phi:5.1f}B FLOPs   published {f:5.2f}B")

# standard 3x3 conv                     462.4M MACs    147.5k params    243.3 FLOPs/byte
# depthwise 3x3                           3.6M MACs      1.2k params      2.2 FLOPs/byte
# pointwise 1x1                          51.4M MACs     16.4k params     31.4 FLOPs/byte
# depthwise-separable / standard = 0.119;  1/C_out + 1/k^2 = 0.119
# inverted residual block, 24 -> 144 -> 24 channels: 25.7M MACs, of which depthwise 15.8%
# t = 1: ||K - K_t||^2 / ||K||^2 = 0.634 (SVD tail 0.634)   max |separable(X) - conv(X, K_t)| = 5.3e-15
# t = 2: ||K - K_t||^2 / ||K||^2 = 0.373 (SVD tail 0.373)   max |separable(X) - conv(X, K_t)| = 7.1e-15
# t = 4: ||K - K_t||^2 / ||K||^2 = 0.113 (SVD tail 0.113)   max |separable(X) - conv(X, K_t)| = 7.1e-15
# t = 8: ||K - K_t||^2 / ||K||^2 = 0.000 (SVD tail 0.000)   max |separable(X) - conv(X, K_t)| = 8.9e-15
# FLOPs factor per step: 1.920
# B0: predicted   0.4B FLOPs   published  0.39B
# B1: predicted   0.7B FLOPs   published  0.70B
# B2: predicted   1.4B FLOPs   published  1.00B
# B3: predicted   2.8B FLOPs   published  1.80B
# B4: predicted   5.3B FLOPs   published  4.20B
# B5: predicted  10.2B FLOPs   published  9.90B
# B6: predicted  19.6B FLOPs   published 19.00B
# B7: predicted  37.5B FLOPs   published 37.00B

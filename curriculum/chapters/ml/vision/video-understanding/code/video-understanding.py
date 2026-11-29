import numpy as np
from itertools import permutations

rng = np.random.default_rng(0)

# 1. Lucas-Kanade on two synthetic frames. Frame 2 is frame 1 shifted by the true flow (u, v) = (0.6, -0.4).
#    Each pixel's brightness-constancy equation  Ix u + Iy v + It = 0  is one equation in two unknowns; a window
#    of pixels gives a least-squares problem whose normal matrix is the structure tensor.
H = W = 64; yy, xx = np.mgrid[:H, :W].astype(float)
def scene(dx, dy):
    x, y = xx - dx, yy - dy
    blob = np.exp(-((x - 20) ** 2 + (y - 20) ** 2) / 30)                     # a textured blob: gradients in all directions
    edge = 1 / (1 + np.exp(-(x + 0.5 * y - 70) / 1.5))                        # a straight edge: gradients in one direction
    return blob + edge
u_true, v_true = 0.6, -0.4
I1, I2 = scene(0, 0), scene(u_true, v_true)
Iy, Ix = np.gradient((I1 + I2) / 2); It = I2 - I1
def lucas_kanade(cx, cy, r=4):
    sl = (slice(cy - r, cy + r + 1), slice(cx - r, cx + r + 1))
    gx, gy, gt = Ix[sl].ravel(), Iy[sl].ravel(), It[sl].ravel()
    T = np.array([[gx @ gx, gx @ gy], [gx @ gy, gy @ gy]])                  # the structure tensor
    b = -np.array([gx @ gt, gy @ gt])
    lam, V = np.linalg.eigh(T)
    keep = lam > 1e-3                                                         # invert only well-determined directions
    flow = V[:, keep] @ ((V[:, keep].T @ b) / lam[keep])                      # minimum-norm least-squares solution
    return lam, flow, T, b
for name, (cx, cy) in [("blob (texture)", (20, 20)), ("straight edge", (50, 40)), ("flat region", (5, 58))]:
    lam, flow, T, b = lucas_kanade(cx, cy)
    lam = np.where(lam < 1e-12, 0, lam)                                       # round-off below 1e-12 shown as 0
    print(f"{name:15s} eigenvalues of the structure tensor {lam[0]:9.2e} {lam[1]:9.2e}   LK flow ({flow[0]:+.3f}, {flow[1]:+.3f})")
# At the edge only the component along the gradient (the normal flow) is determined:
lam, flow, T, b = lucas_kanade(50, 40)
n = np.array([1, 0.5]) / np.hypot(1, 0.5)                                    # the edge's normal direction
print(f"edge: true flow along the normal {np.dot([u_true, v_true], n):+.3f}, recovered {np.dot(flow, n):+.3f};"
      f" along the edge true {np.dot([u_true, v_true], [-n[1], n[0]]):+.3f}, recovered {np.dot(flow, [-n[1], n[0]]):+.3f}")

# 2. I3D's inflation: repeat a 2-D filter T times along time and divide by T. On a "boring" video (one frame
#    repeated), the 3-D convolution gives exactly the 2-D convolution's output at every time step.
def conv2(X, w):
    k = w.shape[0]; out = np.zeros((X.shape[0] - k + 1, X.shape[1] - k + 1))
    for a in range(k):
        for b in range(k):
            out += w[a, b] * X[a:a + out.shape[0], b:b + out.shape[1]]
    return out
w = rng.standard_normal((3, 3)); frame = rng.standard_normal((10, 10)); Tk = 3
w3 = np.repeat(w[None] / Tk, Tk, axis=0)                                      # inflated filter, shape (3, 3, 3)
video = np.repeat(frame[None], 8, axis=0)                                     # 8 identical frames
out3 = np.array([sum(conv2(video[t + s], w3[s]) for s in range(Tk)) for t in range(8 - Tk + 1)])
print(f"inflated 3-D conv on a boring video vs 2-D conv on one frame: max difference {np.abs(out3 - conv2(frame, w)).max():.1e}")

# 3. Tracking two objects that cross. Detections are noisy points, unlabelled, sometimes missing.
#    Tracker A matches each track to the nearest detection to its last position. Tracker B predicts each track
#    forward with a constant-velocity Kalman filter and matches to the prediction (best assignment by brute force).
def simulate(seed, steps=40, noise=0.15, miss=0.15):
    r = np.random.default_rng(seed)
    pos = np.array([[0.0, 0.0], [10.0, 0.4]]); vel = np.array([[0.25, 0.0], [-0.25, 0.0]])
    truth, dets = [], []
    for _ in range(steps):
        pos = pos + vel; truth.append(pos.copy())
        d = [p + noise * r.standard_normal(2) for p in pos if r.random() > miss]
        r.shuffle(d); dets.append(d)
    return truth, dets
def track(dets, use_kalman):
    F = np.array([[1, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 0], [0, 0, 0, 1.]]); Hm = np.eye(2, 4)
    Q, Rn = 0.001 * np.eye(4), 0.06 * np.eye(2)
    xs = [np.array([0, 0, 0.25, 0.]), np.array([10, 0.4, -0.25, 0.])]; Ps = [np.eye(4) * 0.1 for _ in xs]
    out = []
    for d in dets:
        if use_kalman:
            xs = [F @ x for x in xs]; Ps = [F @ P @ F.T + Q for P in Ps]
        pred = [x[:2] for x in xs]
        best, assign = np.inf, {}
        for perm in permutations(range(len(d)), min(len(d), 2)):              # tracks -> detections
            cost = sum(np.linalg.norm(pred[i] - d[j]) for i, j in enumerate(perm))
            if len(d) == 1:                                                     # one detection: give it to the closer track
                i = int(np.argmin([np.linalg.norm(p - d[0]) for p in pred])); assign = {i: 0}; break
            if cost < best: best, assign = cost, dict(enumerate(perm))
        for i, j in assign.items():
            z = d[j]
            if use_kalman:
                S = Hm @ Ps[i] @ Hm.T + Rn; Kg = Ps[i] @ Hm.T @ np.linalg.inv(S)
                xs[i] = xs[i] + Kg @ (z - Hm @ xs[i]); Ps[i] = (np.eye(4) - Kg @ Hm) @ Ps[i]
            else:
                xs[i] = np.r_[z, 0, 0]
        out.append([x[:2].copy() for x in xs])
    return out
def id_switches(truth, est):
    owner = [int(np.argmin([np.linalg.norm(e - t) for t in truth[k]])) for k, e in enumerate(x[0] for x in est)]
    return sum(owner[k] != owner[k - 1] for k in range(1, len(owner)))
sw = {False: 0, True: 0}
for seed in range(50):
    truth, dets = simulate(seed)
    for kal in (False, True):
        sw[kal] += id_switches(truth, track(dets, kal))
print(f"identity switches of track 1 over 50 crossings: nearest detection {sw[False]}, Kalman prediction {sw[True]}")

# blob (texture)  eigenvalues of the structure tensor  7.39e-01  7.46e-01   LK flow (+0.620, -0.413)
# straight edge   eigenvalues of the structure tensor  4.45e-05  1.17e+00   LK flow (+0.324, +0.164)
# flat region     eigenvalues of the structure tensor  0.00e+00  0.00e+00   LK flow (+0.000, +0.000)
# edge: true flow along the normal +0.358, recovered +0.363; along the edge true -0.626, recovered +0.002
# inflated 3-D conv on a boring video vs 2-D conv on one frame: max difference 8.9e-16
# identity switches of track 1 over 50 crossings: nearest detection 25, Kalman prediction 6

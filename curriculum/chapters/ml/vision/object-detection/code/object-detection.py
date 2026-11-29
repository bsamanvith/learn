import numpy as np
from itertools import permutations

rng = np.random.default_rng(0)

def iou(a, b):
    """IoU between every box in a (n, 4) and every box in b (m, 4); boxes are (x0, y0, x1, y1)."""
    a, b = np.asarray(a, float)[:, None], np.asarray(b, float)[None]
    iw = np.clip(np.minimum(a[..., 2], b[..., 2]) - np.maximum(a[..., 0], b[..., 0]), 0, None)
    ih = np.clip(np.minimum(a[..., 3], b[..., 3]) - np.maximum(a[..., 1], b[..., 1]), 0, None)
    inter = iw * ih
    area = lambda z: (z[..., 2] - z[..., 0]) * (z[..., 3] - z[..., 1])
    return inter / (area(a) + area(b) - inter)

def giou(a, b):
    """Generalised IoU: IoU minus the fraction of the smallest enclosing box C not covered by the union."""
    a, b = np.asarray(a, float)[:, None], np.asarray(b, float)[None]
    area = lambda z: (z[..., 2] - z[..., 0]) * (z[..., 3] - z[..., 1])
    c = (np.maximum(a[..., 2], b[..., 2]) - np.minimum(a[..., 0], b[..., 0])) * (np.maximum(a[..., 3], b[..., 3]) - np.minimum(a[..., 1], b[..., 1]))
    i = iou(a[:, 0], b[0]); union = (area(a) + area(b)) / (1 + i)    # from i = I/U and I + U = |A| + |B|
    return i - (c - union) / c

def rand_boxes(n, r=rng):
    xy = r.random((n, 2)) * 0.8; wh = 0.05 + r.random((n, 2)) * 0.4
    return np.hstack([xy, xy + wh])

# 1. 1 - IoU is a metric: test the triangle inequality on random triples
A, B, C = rand_boxes(5000), rand_boxes(5000), rand_boxes(5000)
pair = lambda P, Q: np.array([iou(p[None], q[None])[0, 0] for p, q in zip(P, Q)])
dAB, dBC, dAC = 1 - pair(A, B), 1 - pair(B, C), 1 - pair(A, C)
print(f"triangle inequality for 1 - IoU: violations in {len(A)} random triples {np.sum(dAC > dAB + dBC + 1e-12)}, smallest slack {np.min(dAB + dBC - dAC):.4f}")
box = np.array([[0.0, 0.0, 0.2, 0.2]])
print("(IoU, GIoU) of a box and a copy moved right by 0.1, 0.3, 0.6:",
      " ".join(f"({iou(box, box + [s, 0, s, 0])[0, 0]:.2f}, {giou(box, box + [s, 0, s, 0])[0, 0]:+.2f})" for s in (0.1, 0.3, 0.6)))

# 2. Greedy non-maximum suppression on jittered duplicates of three objects
def nms(boxes, scores, thr):
    order, keep = np.argsort(-scores), []
    while len(order):
        i = order[0]; keep.append(i)
        order = order[1:][iou(boxes[i:i + 1], boxes[order[1:]])[0] <= thr]
    return np.array(keep)
gt = np.array([[0.08, 0.18, 0.36, 0.78], [0.22, 0.26, 0.50, 0.84], [0.66, 0.12, 0.92, 0.60]])   # objects 1 and 2 overlap, IoU 0.28
cand, owner = [], []
for k, g in enumerate(gt):
    w, h = g[2] - g[0], g[3] - g[1]
    for _ in range(20):
        c = (g[:2] + g[2:]) / 2 + 0.08 * rng.standard_normal(2) * [w, h]; s = 1 + 0.1 * rng.standard_normal(2)
        cand.append(np.r_[c - [w * s[0] / 2, h * s[1] / 2], c + [w * s[0] / 2, h * s[1] / 2]]); owner.append(k)
cand = np.array(cand); scores = 0.4 + 0.5 * iou(cand, gt).max(1) + 0.05 * rng.standard_normal(len(cand))
for thr in (0.1, 0.3, 0.5, 0.7, 0.9):
    keep = nms(cand, scores, thr); hit = len(set(np.array(owner)[keep]))
    print(f"NMS at IoU threshold {thr}: {len(keep):2d} boxes kept for 3 objects, objects found {hit}")

# 3. Average precision on a synthetic test set
def average_precision(dets, gts, thr):
    """dets: list of (image, score, box); gts: list of (image, box). All-point interpolated AP."""
    used, tp = set(), []
    for im, s, b in sorted(dets, key=lambda d: -d[1]):
        cands = [(iou([b], [g])[0, 0], j) for j, (gim, g) in enumerate(gts) if gim == im and j not in used]
        best = max(cands, default=(0, -1))
        if best[0] >= thr: used.add(best[1]); tp.append(1)
        else: tp.append(0)
    tp = np.array(tp); ctp = np.cumsum(tp); rec = ctp / len(gts); prec = ctp / np.arange(1, len(tp) + 1)
    prec = np.maximum.accumulate(prec[::-1])[::-1]          # precision envelope
    return np.sum(np.diff(np.r_[0, rec]) * prec)
gts, dets = [], []
for im in range(200):
    for g in rand_boxes(rng.integers(1, 4)):
        gts.append((im, g))
        if rng.random() < 0.9:                               # 10% of objects are missed entirely
            w, h = g[2] - g[0], g[3] - g[1]; e = 0.12 * rng.random()
            b = g + e * rng.standard_normal(4) * [w, h, w, h]
            dets.append((im, 0.3 + 0.6 * iou([b], [g])[0, 0] + 0.1 * rng.standard_normal(), b))
for _ in range(150):                                         # false positives with lower scores
    dets.append((rng.integers(200), 0.2 + 0.4 * rng.random(), rand_boxes(1)[0]))
aps = {t: average_precision(dets, gts, t) for t in np.round(np.arange(0.5, 0.96, 0.05), 2)}
print(f"{len(gts)} objects, {len(dets)} detections: AP50 {aps[0.5]:.3f}  AP75 {aps[0.75]:.3f}  AP@[.5:.95] {np.mean(list(aps.values())):.3f}")

# 4. Why anchors: how many ground-truth boxes have an anchor with IoU >= 0.5?
def anchors(stride, shapes):
    cs = np.arange(stride / 2, 1, stride); cx, cy = np.meshgrid(cs, cs)
    return np.vstack([np.c_[cx.ravel() - w / 2, cy.ravel() - h / 2, cx.ravel() + w / 2, cy.ravel() + h / 2] for w, h in shapes])
G = []
while len(G) < 2000:
    s, ar = np.exp(rng.uniform(np.log(0.04), np.log(0.6))), np.exp(rng.uniform(-1, 1))
    w, h = s * np.sqrt(ar), s / np.sqrt(ar); x, y = rng.random() * (1 - w), rng.random() * (1 - h)
    if w < 1 and h < 1: G.append([x, y, x + w, y + h])
G = np.array(G)
one = anchors(1 / 16, [(0.15, 0.15)])
nine = anchors(1 / 16, [(s * np.sqrt(a), s / np.sqrt(a)) for s in (0.07, 0.15, 0.32) for a in (0.5, 1, 2)])
for name, An in (("1 anchor per cell ", one), ("9 anchors per cell", nine)):
    best = iou(G, An).max(1)
    print(f"{name} ({len(An):4d} anchors): ground truths with a matching anchor (IoU >= 0.5) {np.mean(best >= 0.5):.3f}, median best IoU {np.median(best):.2f}")

# 5. DETR's set loss: Hungarian matching makes the loss independent of the order of predictions
def match(cost):
    n = cost.shape[0]
    return min(permutations(range(cost.shape[1]), n), key=lambda p: sum(cost[i, p[i]] for i in range(n)))
gt5 = rand_boxes(4); pred = np.vstack([gt5 + 0.02 * rng.standard_normal(gt5.shape), rand_boxes(3)])   # 7 slots, 4 objects
cost = (np.abs(gt5[:, None] - pred[None]).sum(-1) - iou(gt5, pred))                                    # L1 + (-IoU)
p = match(cost); loss = sum(cost[i, p[i]] for i in range(4))
perm = rng.permutation(7); p2 = match(cost[:, perm]); loss2 = sum(cost[:, perm][i, p2[i]] for i in range(4))
print(f"set loss with optimal matching {loss:.4f}; after shuffling the 7 prediction slots {loss2:.4f}")
hard = np.array([[1.0, 2.0], [1.1, 10.0]])                    # greedy takes the cheapest pair first and pays for it later
print(f"2 objects, 2 slots: greedy matching costs {1.0 + 10.0:.1f}, Hungarian matching {sum(hard[i, j] for i, j in enumerate(match(hard))):.1f}")

# triangle inequality for 1 - IoU: violations in 5000 random triples 0, smallest slack 0.1914
# (IoU, GIoU) of a box and a copy moved right by 0.1, 0.3, 0.6: (0.33, +0.33) (0.00, -0.20) (0.00, -0.50)
# NMS at IoU threshold 0.1:  2 boxes kept for 3 objects, objects found 2
# NMS at IoU threshold 0.3:  3 boxes kept for 3 objects, objects found 3
# NMS at IoU threshold 0.5:  4 boxes kept for 3 objects, objects found 3
# NMS at IoU threshold 0.7: 15 boxes kept for 3 objects, objects found 3
# NMS at IoU threshold 0.9: 57 boxes kept for 3 objects, objects found 3
# 406 objects, 510 detections: AP50 0.890  AP75 0.652  AP@[.5:.95] 0.600
# 1 anchor per cell  ( 256 anchors): ground truths with a matching anchor (IoU >= 0.5) 0.161, median best IoU 0.25
# 9 anchors per cell (2304 anchors): ground truths with a matching anchor (IoU >= 0.5) 0.559, median best IoU 0.52
# set loss with optimal matching -2.6151; after shuffling the 7 prediction slots -2.6151
# 2 objects, 2 slots: greedy matching costs 11.0, Hungarian matching 3.1

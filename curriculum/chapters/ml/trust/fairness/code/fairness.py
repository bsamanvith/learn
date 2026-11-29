"""Fairness in machine learning from scratch with NumPy.

1. Group metrics of a calibrated score with one threshold, in two groups with different base rates.
2. The impossibility: Chouldechova's identity links FPR, FNR, PPV and the base rate.
3. Post-processing: group-specific thresholds for demographic parity or equal opportunity, and their accuracy cost.
4. Label bias: training on under-recorded positives lowers the true-positive rate for that group.
Run: python3 fairness.py
"""
import numpy as np
rng = np.random.default_rng(0)

def group(n, base, sep=1.2):
    y = (rng.random(n) < base).astype(int); x = rng.normal(np.where(y == 1, sep, -sep) / 2 * 2, 1.0)
    # exact Bayes posterior P(y = 1 | x, group): a calibrated score within the group
    lr = np.exp(-0.5 * (x - sep) ** 2 + 0.5 * (x + sep) ** 2)
    s = base * lr / (base * lr + (1 - base))
    return x, y, s
n = 200000
G = {"A": group(n, 0.3), "B": group(n, 0.5)}

def metrics(y, yhat, s=None):
    tp = np.sum((yhat == 1) & (y == 1)); fp = np.sum((yhat == 1) & (y == 0))
    fn = np.sum((yhat == 0) & (y == 1)); tn = np.sum((yhat == 0) & (y == 0))
    return dict(sel=(tp + fp) / len(y), tpr=tp / (tp + fn), fpr=fp / (fp + tn), ppv=tp / max(tp + fp, 1), acc=(tp + tn) / len(y))
def show(name, th):
    print(f"   {name}")
    for g, (x, y, s) in G.items():
        m = metrics(y, (s >= th[g]).astype(int))
        print(f"     group {g} (base rate {y.mean():.3f}, threshold {th[g]:.3f}): selection {m['sel']:.3f}  TPR {m['tpr']:.3f}  FPR {m['fpr']:.3f}  PPV {m['ppv']:.3f}  accuracy {m['acc']:.3f}")
    tot = np.mean(np.r_[[(s >= th[g]) == y for g, (x, y, s) in G.items()]])
    print(f"     overall accuracy {tot:.4f}")

print("1. calibrated scores (exact posteriors), one threshold 0.5 for both groups")
for g, (x, y, s) in G.items():
    bins = np.linspace(0, 1, 11); idx = np.digitize(s, bins) - 1
    cal = max(abs(y[idx == b].mean() - s[idx == b].mean()) for b in range(10) if np.sum(idx == b) > 1000)
    print(f"   group {g}: largest calibration gap over 10 bins {cal:.4f}")
show("single threshold", {"A": 0.5, "B": 0.5})

print("\n2. Chouldechova's identity FPR = p/(1-p) * (1-PPV)/PPV * (1-FNR), checked in each group at threshold 0.5")
for g, (x, y, s) in G.items():
    m = metrics(y, (s >= 0.5).astype(int)); p = y.mean()
    print(f"   group {g}: FPR {m['fpr']:.4f}   right-hand side {p / (1 - p) * (1 - m['ppv']) / m['ppv'] * m['tpr']:.4f}")

def thr_for(g, target, key):
    x, y, s = G[g]; lo, hi = 0.0, 1.0
    for _ in range(60):
        mid = (lo + hi) / 2; v = metrics(y, (s >= mid).astype(int))[key]
        if v > target: lo = mid
        else: hi = mid
    return (lo + hi) / 2
print("\n3. post-processing with group-specific thresholds")
sel = metrics(np.r_[G["A"][1], G["B"][1]], np.r_[(G["A"][2] >= 0.5), (G["B"][2] >= 0.5)].astype(int))["sel"]
show(f"demographic parity (both groups select {sel:.3f}, the single-threshold overall rate)", {"A": thr_for("A", sel, "sel"), "B": thr_for("B", sel, "sel")})
tpr = 0.8
show(f"equal opportunity (both groups TPR = {tpr})", {"A": thr_for("A", tpr, "tpr"), "B": thr_for("B", tpr, "tpr")})

print("\n4. label bias: in group B, 30% of true positives are recorded as negatives in the training labels")
def logreg(X, y, steps=2000, lr=0.5):
    w = np.zeros(X.shape[1])
    for _ in range(steps): w -= lr * X.T @ (1 / (1 + np.exp(-X @ w)) - y) / len(y)
    return w
m_ = 40000
xa, ya, _ = group(m_, 0.3); xb, yb, _ = group(m_, 0.5)
yb_rec = np.where((yb == 1) & (rng.random(m_) < 0.3), 0, yb)
X = np.c_[np.r_[xa, xb], np.r_[np.zeros(m_), np.ones(m_)], np.ones(2 * m_)]
for name, labels in [("true labels", np.r_[ya, yb]), ("recorded (biased) labels", np.r_[ya, yb_rec])]:
    w = logreg(X, labels); pr = (X @ w > 0).astype(int)
    ta = metrics(ya, pr[:m_]); tb = metrics(yb, pr[m_:])
    print(f"   trained on {name:25s}: true TPR A {ta['tpr']:.3f}, B {tb['tpr']:.3f}   selection A {ta['sel']:.3f}, B {tb['sel']:.3f}")

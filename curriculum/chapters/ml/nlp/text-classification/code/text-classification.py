import numpy as np
from collections import Counter

# Synthetic reviews. Each sentiment slot expresses the review's label with probability
# 0.8 (reviews are mixed), and a third of the slots are negated opposites: a positive
# slot may read "not bad". Everything else is topic words with Zipf-like frequencies.
rng = np.random.default_rng(0)
POS = "good great excellent wonderful love best fun perfect enjoyed brilliant".split()
NEG = "bad awful boring terrible worst hate poor dull waste disappointing".split()
TOPIC = ("the a and of to is it this film movie was in that with for as but on plot story "
         "actor acting scene scenes music director character characters time ending script "
         "camera cast one all just very really even about more some what there than his her "
         "they out who so most only also much first two then still too way").split()
zipf = 1 / np.arange(1, len(TOPIC) + 1); zipf /= zipf.sum()

def review(y):
    out = []
    for _ in range(rng.integers(12, 40)):
        if rng.random() < 0.2:
            pol = y if rng.random() < 0.8 else 1 - y
            if rng.random() < 0.3: out += ["not", rng.choice(NEG if pol else POS)]
            else: out.append(rng.choice(POS if pol else NEG))
        else: out.append(TOPIC[rng.choice(len(TOPIC), p=zipf)])
    return out

def data(n, prior=0.5):
    y = (rng.random(n) < prior).astype(int); return [review(t) for t in y], y

def featurise(docs, vocab, bigrams):
    X = np.zeros((len(docs), len(vocab)))
    for i, d in enumerate(docs):
        toks = d + ([a + "_" + b for a, b in zip(d, d[1:])] if bigrams else [])
        for t in toks:
            j = vocab.get(t)
            if j is not None: X[i, j] += 1
    return X

def vocab_of(docs, bigrams):
    c = Counter(t for d in docs for t in d + ([a + "_" + b for a, b in zip(d, d[1:])] if bigrams else []))
    return {t: j for j, t in enumerate(sorted(t for t, k in c.items() if k >= 3))}

def naive_bayes(X, y, alpha=1.0):
    # Multinomial NB is a linear classifier: log-odds = b + x . w
    th = [(X[y == k].sum(0) + alpha) / (X[y == k].sum() + alpha * X.shape[1]) for k in (0, 1)]
    w = np.log(th[1]) - np.log(th[0]); b = np.log(np.mean(y) / (1 - np.mean(y)))
    return w, b

def logistic(X, y, lam=1e-2, steps=400):
    w, b = np.zeros(X.shape[1]), 0.0; m = np.zeros(X.shape[1] + 1); v = np.zeros_like(m)
    for t in range(1, steps + 1):          # Adam on the L2-regularised mean log-loss
        p = 1 / (1 + np.exp(-(X @ w + b)))
        g = np.concatenate([X.T @ (p - y) / len(y) + lam * w, [np.mean(p - y)]])
        m = 0.9 * m + 0.1 * g; v = 0.999 * v + 0.001 * g * g
        step = 0.1 * (m / (1 - 0.9 ** t)) / (np.sqrt(v / (1 - 0.999 ** t)) + 1e-8)
        w -= step[:-1]; b -= step[-1]
    return w, b

acc = lambda w, b, X, y: np.mean(((X @ w + b) > 0) == y)
test_docs, yte = data(4000)
print("train n   NB-uni  LR-uni  NB-bi   LR-bi   (test accuracy, mean of 5 draws)")
for n in (10, 30, 100, 300, 1000, 3000):
    r = np.zeros(4)
    for _ in range(5):
        docs, y = data(n)
        for k, bi in enumerate((False, True)):
            voc = vocab_of(docs, bi); X, Xt = featurise(docs, voc, bi), featurise(test_docs, voc, bi)
            r[2 * k] += acc(*naive_bayes(X, y), Xt, yte) / 5; r[2 * k + 1] += acc(*logistic(X, y), Xt, yte) / 5
    print(f"{n:>7}   " + "  ".join(f"{a:.3f} " for a in r))

# What naive Bayes learned: the largest and smallest log-odds weights, with bigrams
docs, y = data(3000); voc = vocab_of(docs, True); w, b = naive_bayes(featurise(docs, voc, True), y)
uni = sorted((w[j], t) for t, j in voc.items() if "_" not in t)
print("most positive words:", ", ".join(f"{t} {v:+.2f}" for v, t in uni[::-1][:5]))
print("most negative words:", ", ".join(f"{t} {v:+.2f}" for v, t in uni[:5]))
print("bad, not_bad, good, not_good, not:", ", ".join(f"{w[voc[t]]:+.2f}" for t in ("bad", "not_bad", "good", "not_good", "not")))

# Class imbalance: 5% positives. Accuracy flatters; precision, recall and F1 don't.
docs, y = data(3000, prior=0.05); dt, yt = data(10000, prior=0.05)
voc = vocab_of(docs, True); X, Xt = featurise(docs, voc, True), featurise(dt, voc, True)
w, b = logistic(X, y); s = Xt @ w + b
def prf(pred):
    tp = np.sum(pred & (yt == 1)); p = tp / max(pred.sum(), 1); r = tp / yt.sum()
    return np.mean(pred == yt), p, r, 2 * p * r / max(p + r, 1e-12)
print("always negative : accuracy %.3f  precision %.3f  recall %.3f  F1 %.3f" % prf(np.zeros_like(yt, dtype=bool)))
print("LR, threshold 0 : accuracy %.3f  precision %.3f  recall %.3f  F1 %.3f" % prf(s > 0))
best = max(np.quantile(s, np.linspace(0.5, 0.999, 300)), key=lambda t: prf(s > t)[3])
print("LR, best F1     : accuracy %.3f  precision %.3f  recall %.3f  F1 %.3f" % prf(s > best))

# train n   NB-uni  LR-uni  NB-bi   LR-bi   (test accuracy, mean of 5 draws)
#      10   0.527   0.511   0.525   0.513 
#      30   0.567   0.545   0.589   0.564 
#     100   0.630   0.624   0.716   0.701 
#     300   0.655   0.650   0.771   0.792 
#    1000   0.691   0.686   0.823   0.869 
#    3000   0.701   0.701   0.852   0.893 
# most positive words: brilliant +0.60, fun +0.59, good +0.53, enjoyed +0.50, wonderful +0.50
# most negative words: awful -0.55, disappointing -0.52, worst -0.49, terrible -0.47, waste -0.45
# bad, not_bad, good, not_good, not: -0.40, +1.57, +0.53, -1.22, +0.03
# always negative : accuracy 0.948  precision 0.000  recall 0.000  F1 0.000
# LR, threshold 0 : accuracy 0.948  precision 1.000  recall 0.004  F1 0.008
# LR, best F1     : accuracy 0.951  precision 0.526  recall 0.552  F1 0.539

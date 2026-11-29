import numpy as np
from collections import Counter, defaultdict

# A toy English: subjects agree with their verbs, and a prepositional phrase can
# sit between them ("the dog near the cats chases ..."), so agreement spans 4 words.
rng = np.random.default_rng(0)
NOUNS = {"cat": "cats", "dog": "dogs", "bird": "birds", "child": "children", "teacher": "teachers",
         "farmer": "farmers", "fox": "foxes", "horse": "horses", "river": "rivers", "house": "houses",
         "garden": "gardens", "letter": "letters", "tree": "trees", "box": "boxes"}
ANIMATE = list(NOUNS)[:8]
DET = {0: ["the", "a", "this", "every"], 1: ["the", "these", "some", "two"]}
ADJ = ["big", "small", "old", "red", "quiet", "happy"]
VT = {"sees": "see", "likes": "like", "finds": "find", "chases": "chase", "watches": "watch", "follows": "follow"}
VI = {"sleeps": "sleep", "runs": "run", "sings": "sing", "waits": "wait"}
PREP, ADV = ["near", "behind", "with", "under"], ["quietly", "today", "again"]
pick = lambda xs: xs[rng.integers(len(xs))]

def np_(nouns, pl, adj=0.3):
    n = pick(nouns)
    return [pick(DET[pl])] + ([pick(ADJ)] if rng.random() < adj else []) + [NOUNS[n] if pl else n]

def sentence():
    pl = int(rng.random() < 0.5); s = np_(ANIMATE, pl); info = None
    if rng.random() < 0.4:
        pl2 = int(rng.random() < 0.5); s += [pick(PREP)] + np_(list(NOUNS), pl2, adj=0)
        info = (len(s), pl, pl2)                       # position of the verb, numbers
    if rng.random() < 0.6:
        v = pick(list(VT)); s += [VT[v] if pl else v] + np_(list(NOUNS), int(rng.random() < 0.5))
    else:
        v = pick(list(VI)); s += [VI[v] if pl else v] + ([pick(ADV)] if rng.random() < 0.3 else [])
    return s + ["."], info

train = [sentence()[0] for _ in range(20000)]
test = [sentence() for _ in range(2000)]
print("vocabulary", len({w for s in train for w in s}), "train tokens", sum(map(len, train)))

class NGram:
    """Counts for every order up to n, with interpolated Kneser-Ney and add-k estimates."""
    def __init__(self, sents, n):
        self.n, self.c, self.ctx, self.follow, self.left, self.mid = n, Counter(), Counter(), defaultdict(set), defaultdict(set), Counter()
        self.V = sorted({w for s in sents for w in s} | {"</s>"})
        for s in sents:
            t = ["<s>"] * (n - 1) + s + ["</s>"]
            for i in range(n - 1, len(t)):
                for k in range(1, n + 1):
                    g = tuple(t[i - k + 1:i + 1]); self.c[g] += 1; self.ctx[g[:-1]] += 1; self.follow[g[:-1]].add(g[-1])
                    if k >= 2: self.left[g[1:]].add(g[0])         # distinct left extensions of g[1:]
        for g, s in self.left.items(): self.mid[g[:-1]] += len(s)  # sum of continuation counts by context

    def addk(self, w, h, k):
        return (self.c[h + (w,)] + k) / (self.ctx[h] + k * len(self.V))

    def kn(self, w, h, D=0.75, top=True):
        if len(h) == 0 and top: return self.c[(w,)] / self.ctx[()]       # a plain unigram model
        if len(h) == 0:   # continuation probability: how many contexts w completes
            return len(self.left[(w,)]) / self.mid[()] if self.left[(w,)] else 1 / len(self.V)
        lower = self.kn(w, h[1:], D, top=False)
        cnt, tot = (self.c[h + (w,)], self.ctx[h]) if top else (len(self.left[h + (w,)]), self.mid[h])
        if tot == 0: return lower
        return max(cnt - D, 0) / tot + D * len(self.follow[h]) / tot * lower

    def prob(self, w, h, method):
        if method == "mle": return self.c[h + (w,)] / self.ctx[h] if self.ctx[h] else 0.0
        if method == "add-1": return self.addk(w, h, 1)
        if method == "add-0.01": return self.addk(w, h, 0.01)
        return self.kn(w, h)

def perplexity(m, sents, method):
    ll, N = 0.0, 0
    for s in sents:
        t = ["<s>"] * (m.n - 1) + s + ["</s>"]
        for i in range(m.n - 1, len(t)):
            p = m.prob(t[i], tuple(t[i - m.n + 1:i]), method)
            if p == 0: return float("inf")
            ll += np.log2(p); N += 1
    return 2 ** (-ll / N)

def agreement(m, items):
    """Share of verbs whose correct form gets more probability than the wrong one,
    on sentences whose prepositional phrase has the other number from the subject."""
    ok = tot = 0
    for s, info in items:
        if info is None or info[1] == info[2]: continue
        i, pl, _ = info; v = s[i]
        sg = v if v in VT or v in VI else next(a for a, b in {**VT, **VI}.items() if b == v)
        wrong = (VT | VI)[sg] if v == sg else sg
        t = ["<s>"] * (m.n - 1) + s; h = tuple(t[i:i + m.n - 1])      # the n-1 words before the verb
        ok += m.prob(v, h, "kn") > m.prob(wrong, h, "kn"); tot += 1
    return ok / tot

models = {n: NGram(train, n) for n in (1, 2, 3, 4, 5)}
tests = [s for s, _ in test]
print("test perplexity      MLE   add-1  add-0.01  Kneser-Ney")
for n, m in models.items():
    print(f"  n = {n}   " + "  ".join(f"{perplexity(m, tests, meth):8.2f}" for meth in ("mle", "add-1", "add-0.01", "kn")))
print("agreement across a PP:", "  ".join(f"n={n}: {agreement(m, test):.3f}" for n, m in models.items() if n > 1))
more = train + [sentence()[0] for _ in range(280000)]
for N in (100_000, 300_000):
    print(f"5-gram trained on {N:,} sentences: agreement {agreement(NGram(more[:N], 5), test):.3f}")

# Good-Turing: the probability mass of unseen types is estimated by N1/n, the share of
# singletons. Exact expectations for a Zipf law over 50,000 types, then one sample.
p = np.arange(1, 50001, dtype=float) ** -1.1; p /= p.sum()
for n in (1_000, 10_000, 100_000):
    EN1 = np.sum(p * (1 - p) ** (n - 1)); EM0 = np.sum(p * (1 - p) ** n)
    c = np.bincount(rng.choice(len(p), size=n, p=p), minlength=len(p))
    print(f"n = {n:>7,}  E[N1]/n = {EN1:.4f}  E[unseen mass] = {EM0:.4f}  gap {EN1 - EM0:.2e} <= 1/n = {1 / n:.0e}"
          f"   one sample: N1/n = {np.sum(c == 1) / n:.4f}, unseen mass {p[c == 0].sum():.4f}")

# vocabulary 69 train tokens 139833
# test perplexity      MLE   add-1  add-0.01  Kneser-Ney
#   n = 1      40.62     40.62     40.62     40.62
#   n = 2       8.38      8.57      8.38      8.41
#   n = 3        inf     10.00      8.08      7.95
#   n = 4        inf     16.04     11.60      7.46
#   n = 5        inf     24.24     16.14      7.64
# agreement across a PP: n=2: 0.156  n=3: 0.161  n=4: 0.358  n=5: 0.401
# 5-gram trained on 100,000 sentences: agreement 0.583
# 5-gram trained on 300,000 sentences: agreement 0.852
# n =   1,000  E[N1]/n = 0.3766  E[unseen mass] = 0.3765  gap 7.70e-05 <= 1/n = 1e-03   one sample: N1/n = 0.3690, unseen mass 0.3690
# n =  10,000  E[N1]/n = 0.2168  E[unseen mass] = 0.2168  gap 6.21e-06 <= 1/n = 1e-04   one sample: N1/n = 0.2190, unseen mass 0.2155
# n = 100,000  E[N1]/n = 0.0902  E[unseen mass] = 0.0902  gap 4.72e-07 <= 1/n = 1e-05   one sample: N1/n = 0.0907, unseen mass 0.0905

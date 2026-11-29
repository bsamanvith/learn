import re, unicodedata
import numpy as np

# 1. Bytes, code points and normalisation
s1 = "café"                      # é as one code point
s2 = "café"                     # e + combining acute accent
print(s1 == s2, len(s1), len(s2))
print(unicodedata.normalize("NFC", s2) == s1)
print([len(ch.encode("utf-8")) for ch in "aé€😀"])
print("Straße".lower(), "Straße".casefold(), "STRASSE".casefold() == "Straße".casefold())
print(unicodedata.normalize("NFKC", "ﬁ ①"))

# 2. A regular-expression tokeniser, tried in order at each position
TOKEN = re.compile(r"""
    https?://\S+                 # URLs
  | [\w.+-]+@\w+(?:\.\w+)+       # e-mail addresses
  | \$?\d+(?:[.,]\d+)*%?         # numbers, prices, percentages
  | (?:[A-Z]\.){2,}              # abbreviations like U.S.
  | \w+(?:'\w+)?                 # words, with one internal apostrophe
  | [^\w\s]                      # any other single symbol
""", re.VERBOSE)
text = "Dr. O'Neil paid $3.50 (a 12.5% tip) in the U.S. -- see https://x.org/a?b=1 or mail o.neil@x.org!"
toks = TOKEN.findall(text)
print(len(text.split()), len(toks))
print(toks)

# 3. Zipf and Heaps: a Simon process. With probability a a brand-new word is
# coined; otherwise a uniformly random earlier token is repeated, so a word is
# reused in proportion to how often it has been used (rich get richer).
rng = np.random.default_rng(0)
n, a = 200_000, 0.1
seq = np.empty(n, dtype=np.int64); seq[0] = 0; V = 1; heaps = []
for t in range(1, n):
    if rng.random() < a: seq[t] = V; V += 1
    else: seq[t] = seq[rng.integers(t)]
    if (t + 1) in (1_000, 10_000, 100_000, 200_000): heaps.append((t + 1, V))
counts = np.sort(np.bincount(seq))[::-1]
r = np.arange(1, len(counts) + 1)
sel = (r >= 10) & (r <= 1000)
slope = np.polyfit(np.log(r[sel]), np.log(counts[sel]), 1)[0]
print(f"vocabulary {V}, top count {counts[0]}, hapaxes {np.mean(counts == 1):.3f}")
print(f"Zipf slope {slope:.2f} (Simon predicts {-(1 - a):.2f})")
print("Heaps:", heaps)

# 4. Heaps from Zipf: for p_r = r^-s / zeta(s), E[V(n)] = sum_r 1 - (1 - p_r)^n,
# and the rigour section proves E[V(n)] = Gamma(1 - 1/s) (n / zeta(s))^(1/s) + O(1).
from math import gamma
s, R = 1.5, 10**7
w = np.arange(1, R + 1, dtype=float) ** -s
tail = (R + 0.5) ** (1 - s) / (s - 1)        # sum over r > R, by an integral
Z = w.sum() + tail; p = w / Z
for m in (10**4, 10**5, 10**6):
    EV = np.sum(-np.expm1(m * np.log1p(-p))) + m * tail / Z   # the far tail is all singletons
    asym = gamma(1 - 1 / s) * (m / Z) ** (1 / s)
    print(f"n = {m:>9,}  E[V] = {EV:8.1f}  asymptotic = {asym:8.1f}  difference {EV - asym:+.2f}")

# False 4 5
# True
# [1, 2, 3, 4]
# straße strasse True
# fi 1
# 16 21
# ['Dr', '.', "O'Neil", 'paid', '$3.50', '(', 'a', '12.5%', 'tip', ')', 'in', 'the', 'U.S.', '-', '-', 'see', 'https://x.org/a?b=1', 'or', 'mail', 'o.neil@x.org', '!']
# vocabulary 20046, top count 50498, hapaxes 0.523
# Zipf slope -0.91 (Simon predicts -0.90)
# Heaps: [(1000, 103), (10000, 1049), (100000, 10157), (200000, 20046)]
# n =    10,000  E[V] =    655.1  asymptotic =    655.5  difference -0.49
# n =   100,000  E[V] =   3042.3  asymptotic =   3042.8  difference -0.50
# n = 1,000,000  E[V] =  14122.9  asymptotic =  14123.4  difference -0.50

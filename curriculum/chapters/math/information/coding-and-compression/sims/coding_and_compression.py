"""Every number in the coding-and-compression chapter and its exercises.

Run: python3 sims/coding_and_compression.py
"""
import bz2
import codecs
import gzip
import heapq
import itertools
import lzma
import math
from collections import Counter, defaultdict
from fractions import Fraction as F

import numpy as np

H = lambda p: -sum(x * math.log2(x) for x in p if x > 0)


def huffman(p):
    """Return code lengths of a Huffman code for probabilities p (ties broken by insertion order)."""
    heap = [(q, i, [i]) for i, q in enumerate(p)]
    heapq.heapify(heap)
    L = [0] * len(p); c = len(p)
    while len(heap) > 1:
        a = heapq.heappop(heap); b = heapq.heappop(heap)
        for s in a[2] + b[2]: L[s] += 1
        heapq.heappush(heap, (a[0] + b[0], c, a[2] + b[2])); c += 1
    return L


def codes_from_lengths(L):
    """Canonical prefix code with the given lengths (Kraft construction)."""
    order = sorted(range(len(L)), key=lambda i: (L[i], i)); code = 0; prev = 0; out = {}
    for i in order:
        code <<= (L[i] - prev); prev = L[i]
        out[i] = format(code, f"0{L[i]}b"); code += 1
    return [out[i] for i in range(len(L))]


print("1. A five-symbol source p = (0.4, 0.2, 0.2, 0.1, 0.1)")
p = [0.4, 0.2, 0.2, 0.1, 0.1]
Lh = huffman(p)
print(f"  H = {H(p):.4f} bits; Huffman lengths {Lh}, L = {sum(a*b for a, b in zip(p, Lh)):.2f}; codewords {codes_from_lengths(Lh)}")
for alt in [[1, 2, 3, 4, 4], [2, 2, 2, 3, 3]]:
    m = sum(a * b for a, b in zip(p, alt)); v = sum(a * (b - m) ** 2 for a, b in zip(p, alt))
    print(f"    lengths {alt}: L = {m:.2f}, Kraft sum {sum(2.0**-l for l in alt)}, variance of length {v:.2f}")
Ls = [math.ceil(-math.log2(x)) for x in p]
print(f"  Shannon lengths ceil(log 1/p) = {Ls}, L = {sum(a*b for a, b in zip(p, Ls)):.2f}, Kraft sum {sum(2.0**-l for l in Ls):.4f}")
print(f"  coding with the uniform model q: {math.log2(5):.4f} bits = H + KL = {H(p):.4f} + {math.log2(5) - H(p):.4f}")

print("\n2. Dyadic source (1/2, 1/4, 1/8, 1/8)")
p2 = [0.5, 0.25, 0.125, 0.125]
print(f"  H = {H(p2)}, Huffman {huffman(p2)} -> L = {sum(a*b for a, b in zip(p2, huffman(p2)))}")

print("\n3. Block coding a skewed bit, P(1) = 0.1")
for q in [0.1]:
    h = H([q, 1 - q]); print(f"  H = {h:.4f} bits per symbol")
    for n in range(1, 9):
        blocks = [q ** sum(b) * (1 - q) ** (n - sum(b)) for b in itertools.product([0, 1], repeat=n)]
        L = huffman(blocks)
        print(f"    blocks of {n}: Huffman {sum(a*b for a, b in zip(blocks, L))/n:.4f} bits/symbol (bound H + 1/n = {h + 1/n:.4f})")

print("\n4. Kraft and a non-prefix but uniquely decodable code")
print(f"  lengths (1, 2, 2) Kraft {1/2 + 1/4 + 1/4}; (1, 1, 2) Kraft {1/2+1/2+1/4} -> impossible")
print("  code {0, 01, 11} is uniquely decodable (read backwards) but not prefix-free; lengths (1,2,2) also admit {0,10,11}")

print("\n5. Arithmetic coding of a short sequence under p(a)=0.6, p(b)=0.3, p(c)=0.1")
pm = {"a": F(3, 5), "b": F(3, 10), "c": F(1, 10)}; cum = {"a": F(0), "b": F(3, 5), "c": F(9, 10)}
seq = "aabac"; lo, w = F(0), F(1)
for s in seq:
    lo, w = lo + w * cum[s], w * pm[s]
print(f"  '{seq}': interval [{float(lo):.6f}, {float(lo + w):.6f}), width {float(w):.6f} = P(seq); -log2 P = {-math.log2(w):.3f} bits; "
      f"a codeword of ceil(-log2 P) + 1 = {math.ceil(-math.log2(w)) + 1} bits suffices")
k = math.ceil(-math.log2(w)) + 1
c = math.ceil(lo * 2 ** k) / F(2 ** k)
print(f"  codeword: the dyadic number {float(c)} = 0.{format(int(c * 2**k), f'0{k}b')} (binary), inside the interval: {lo <= c and c + F(1, 2**k) <= lo + w}")

print("\n6. Compressing English: the docstrings of 30 standard-library modules")
import importlib
import inspect
import sys
MODS = ["collections", "itertools", "functools", "os", "re", "json", "math", "statistics", "random", "string",
        "textwrap", "argparse", "logging", "unittest", "typing", "pathlib", "datetime", "decimal", "fractions",
        "heapq", "bisect", "csv", "subprocess", "threading", "asyncio", "inspect", "pickle", "shutil", "tempfile", "zipfile"]
docs = []
for m in MODS:
    mod = importlib.import_module(m)
    if mod.__doc__: docs.append(mod.__doc__)
    for name in sorted(dir(mod)):
        if name.startswith("_"): continue
        o = getattr(mod, name, None)
        d = inspect.getdoc(o) if (inspect.isfunction(o) or inspect.isclass(o) or inspect.isbuiltin(o)) else None
        if d and len(d) > 40: docs.append(d)
text = "".join(c for c in "\n\n".join(dict.fromkeys(docs)) if ord(c) < 128)
n = len(text); cnt = Counter(text); A = sorted(cnt)
pu = [v / n for v in cnt.values()]
print(f"  Python {sys.version.split()[0]}: {n:,} characters, {len(A)} distinct; raw 8 bits/char")
print(f"  order-0 empirical entropy {H(pu):.3f} bits/char; Huffman on the empirical frequencies {sum(v * l for v, l in zip(cnt.values(), huffman(list(cnt.values()))))/n:.3f}")
for name, f in [("gzip -9", lambda b: gzip.compress(b, 9)), ("bz2", bz2.compress), ("xz", lzma.compress)]:
    print(f"  {name}: {len(f(text.encode())) * 8 / n:.3f} bits/char")


def context_model(K, beta=2.0):
    """Adaptive model mixing orders 0..K (each order's counts smoothed towards the order below), coded
    with an ideal arithmetic coder: returns the total code length -sum log2 p in bits per character."""
    k = len(A); tabs = [defaultdict(Counter) for _ in range(K + 1)]; tots = [defaultdict(int) for _ in range(K + 1)]
    bits = 0.0
    for i, ch in enumerate(text):
        p = 1.0 / k
        for o in range(min(K, i) + 1):
            c = text[i - o:i]; p = (tabs[o][c][ch] + beta * p) / (tots[o][c] + beta)
        bits -= math.log2(p)
        for o in range(min(K, i) + 1):
            c = text[i - o:i]; tabs[o][c][ch] += 1; tots[o][c] += 1
    return bits / n


for K in [0, 1, 2, 4]:
    print(f"  adaptive context model of order {K} + arithmetic coding: {context_model(K):.3f} bits/char")

print("\n7. Perplexity and bits")
for ppl in [2, 10, 20]:
    print(f"  perplexity {ppl}: {math.log2(ppl):.3f} bits per token")
print(f"  0.7 nats/token loss = {0.7/math.log(2):.3f} bits/token; at ~4 bytes per token = {0.7/math.log(2)/4:.3f} bits per byte")

print("\n8. Exercises")
# CC.1 prefix check
print("  CC.1 {0, 10, 110, 111}: Kraft 1; {0, 01, 011}: Kraft", 1/2 + 1/4 + 1/8, "(uniquely decodable, not prefix)")
# Faded example and CC.2
for p3 in [[0.3, 0.25, 0.2, 0.15, 0.1], [0.35, 0.25, 0.2, 0.1, 0.1]]:
    L3 = huffman(p3)
    print(f"  p = {p3}: Huffman lengths {L3}, L = {sum(a*b for a, b in zip(p3, L3)):.2f}, H = {H(p3):.4f}")
# CC.3 Huffman for (0.9, 0.05, 0.05)
p4 = [0.9, 0.05, 0.05]; L4 = huffman(p4)
print(f"  CC.3 p = {p4}: lengths {L4}, L = {sum(a*b for a, b in zip(p4, L4)):.2f}, H = {H(p4):.4f}")
b2 = [a * b for a in p4 for b in p4]; Lb = huffman(b2)
print(f"       pairs: {sum(a*b for a, b in zip(b2, Lb))/2:.4f} bits/symbol")
# CC.5 canonical code for lengths (1, 3, 3, 3, 4, 4)
print(f"  CC.5 lengths (1,3,3,3,4,4): Kraft {sum(2.0**-l for l in [1,3,3,3,4,4])}, canonical code {codes_from_lengths([1,3,3,3,4,4])}")
# CC.7 arithmetic coding of 'ba'
lo, w = F(0), F(1)
for s_ in "ba": lo, w = lo + w * cum[s_], w * pm[s_]
k7 = math.ceil(-math.log2(w)) + 1; c7 = math.ceil(lo * 2 ** k7) / F(2 ** k7)
print(f"  CC.7 'ba': [{float(lo)}, {float(lo+w)}), -log2 P = {-math.log2(w):.3f}, {k7} bits: {format(int(c7 * 2**k7), f'0{k7}b')} = {float(c7)}")
# CC.6 cost of the wrong model: p=(0.5,0.25,0.25), code for q=(0.25,0.25,0.5)
pp = [0.5, 0.25, 0.25]; qq = [0.25, 0.25, 0.5]
ce = -sum(a * math.log2(b) for a, b in zip(pp, qq))
print(f"  CC.6 cross-entropy {ce} = H {H(pp)} + KL {ce - H(pp)}")
# CC.13 bits per byte
for name, nats, bpt in [("A", 2.1, 4.2), ("B", 1.65, 3.1)]:
    print(f"  CC.13 model {name}: {nats} nats/token = {nats/math.log(2):.3f} bits/token = {nats/math.log(2)/bpt:.3f} bits/byte")
# CC.8 dice: entropy of a fair die, Huffman, blocks of 3 dice with 8-bit fixed codes
print(f"  CC.8 die: H = {math.log2(6):.4f}; Huffman {sum(huffman([1/6]*6))/6:.4f}; 3 dice in 8 bits (216 <= 256): {8/3:.4f} bits/die; 5 dice in 13 bits (7776 <= 8192): {13/5:.4f}")
# CC.12 English: 26 letters uniform vs Shannon's estimate
print(f"  CC.12 log2 27 = {math.log2(27):.3f} bits; Shannon's 1951 estimate of 0.6-1.3 bits/letter is a {(1-1.3/math.log2(27))*100:.0f}-{(1-0.6/math.log2(27))*100:.0f}% saving")
# CC.15 learning cost: adaptive order-0 (KT) code length minus the empirical entropy, on prefixes
for m in [1000, 10000, 100000]:
    sub = text[:m]; c = Counter(); bits = 0.0
    for ch in sub:
        bits -= math.log2((c[ch] + 0.5) / (sum(c.values()) + 0.5 * len(A))); c[ch] += 1
    he = -sum(v / m * math.log2(v / m) for v in c.values())
    print(f"  CC.15 first {m:,} chars: adaptive order-0 {bits/m:.4f} bits/char, empirical entropy {he:.4f}, overhead {bits/m - he:.4f}; (k-1)/2 log2(m)/m = {(len(A)-1)/2*math.log2(m)/m:.4f}")

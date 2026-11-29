"""Entropy, cross-entropy and KL: the numbers in the tour and the Going deeper section, recomputed.
(The code block in the text has its own outputs; this script checks the rest.)

Run: python3 curriculum/chapters/math/information/entropy-and-kl/sims/entropy_and_kl.py
"""

import heapq
import math
import numpy as np

rng = np.random.default_rng(0)
H = lambda p: -sum(x * math.log2(x) for x in p if x > 0)
KL = lambda p, q: sum(a * math.log2(a / b) for a, b in zip(p, q) if a > 0)

def huffman(p):
    heap = [(pi, i, [i]) for i, pi in enumerate(p)]; heapq.heapify(heap); L = [0] * len(p); c = len(p)
    while len(heap) > 1:
        a, _, s1 = heapq.heappop(heap); b, _, s2 = heapq.heappop(heap)
        for i in s1 + s2: L[i] += 1
        heapq.heappush(heap, (a + b, c, s1 + s2)); c += 1
    return L

print("1. Tour hook: twenty questions about a weighted six-sided object")
p = [0.5, 0.2, 0.1, 0.1, 0.05, 0.05]
L = huffman(p)
print(f"   p = {p}, entropy {H(p):.4f} bits, Huffman lengths {L}, average {sum(a*b for a,b in zip(p,L)):.4f}")
print(f"   uniform over 6: {math.log2(6):.4f} bits; Huffman on uniform averages {sum(huffman([1/6]*6))/6:.4f}")
q = [1/6] * 6
print(f"   code built for uniform used on p: cross-entropy H(p,u) = {-sum(a*math.log2(b) for a,b in zip(p,q)):.4f} = H(p) + KL = {H(p):.4f} + {KL(p,q):.4f}")

print("\n2. Surprise of single outcomes")
for pr in [0.5, 0.25, 1/6, 0.01, 1e-6]:
    print(f"   p = {pr:.6g}: {-math.log2(pr):.3f} bits")

print("\n3. Perplexity: cross-entropy 3.0 vs 2.9 nats")
print(f"   e^3.0 = {math.exp(3.0):.1f}, e^2.9 = {math.exp(2.9):.1f}")
print(f"   1.0 bits per character is perplexity {2**1.0:.2f}; 0.8 bits/char is {2**0.8:.3f}")

print("\n4. Pinsker: P = (0.5, 0.5), Q = (0.9, 0.1)")
P, Q = [0.5, 0.5], [0.9, 0.1]
kl_nats = sum(a * math.log(a / b) for a, b in zip(P, Q))
tv = 0.5 * sum(abs(a - b) for a, b in zip(P, Q))
print(f"   TV = {tv:.4f}, KL = {kl_nats:.4f} nats = {kl_nats/math.log(2):.4f} bits, sqrt(KL/2) = {math.sqrt(kl_nats/2):.4f} >= TV")

print("\n5. Maximum entropy at variance 1 (differential entropy, nats)")
print(f"   Gaussian 0.5 log(2 pi e) = {0.5*math.log(2*math.pi*math.e):.4f}")
print(f"   Laplace (b = 1/sqrt 2): 1 + log(2b) = {1 + math.log(2/math.sqrt(2)):.4f}")
print(f"   Uniform (width sqrt 12): log sqrt(12) = {math.log(math.sqrt(12)):.4f}")

print("\n6. Asymptotic equipartition: coin with P(heads) = 0.9, n = 1000")
n, ph = 1000, 0.9
X = rng.random((20000, n)) < ph
k = X.sum(1)
rate = -(k * math.log2(ph) + (n - k) * math.log2(1 - ph)) / n
v = ph * (1 - ph) * (math.log2(ph / (1 - ph))) ** 2
print(f"   H = {H([ph, 1-ph]):.4f}; -(1/n) log2 p(X^n): mean {rate.mean():.4f}, sd {rate.std():.4f} (theory {math.sqrt(v/n):.4f})")
print(f"   typical sequences ~ 2^(nH) = 2^{n*H([ph,1-ph]):.0f} out of 2^{n}; the single most likely sequence (all heads) has probability 2^{n*math.log2(ph):.0f}")

print("\n7. Kraft–McMillan: a uniquely decodable but not prefix code still satisfies Kraft")
lengths = [1, 2, 2]  # e.g. {0, 01, 11} is uniquely decodable (suffix-free) but 0 is a prefix of 01
print(f"   lengths {lengths}: Kraft sum {sum(2.0**-l for l in lengths):.3f} <= 1")

print("\n8. Data processing for KL: pass P and Q through a noisy channel (flip with prob 0.2)")
def through(p, e=0.2): return [p[0]*(1-e) + p[1]*e, p[0]*e + p[1]*(1-e)]
print(f"   KL before {KL(P, Q):.4f} bits, after {KL(through(P), through(Q)):.4f} bits")

print("\n9. KL of Gaussians (nats): KL(N(0,1) || N(1, 2^2))")
m1, s1, m2, s2 = 0, 1, 1, 2
print(f"   formula {math.log(s2/s1) + (s1**2 + (m1-m2)**2)/(2*s2**2) - 0.5:.4f}")
x = rng.standard_normal(2_000_000)
logp = -0.5*x**2 - 0.5*math.log(2*math.pi); logq = -0.5*((x-1)/2)**2 - math.log(2) - 0.5*math.log(2*math.pi)
print(f"   Monte Carlo {np.mean(logp - logq):.4f}")

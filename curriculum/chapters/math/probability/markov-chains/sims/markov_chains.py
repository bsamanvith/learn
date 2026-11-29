"""Markov chains: the numbers in the tour and the exercises, recomputed.
(The step-by-step code for the text is in ../code/markov-chains.py.)

Run: python3 curriculum/chapters/math/probability/markov-chains/sims/markov_chains.py
"""

import math
from fractions import Fraction as Fr
import numpy as np

rng = np.random.default_rng(0)
tv = lambda p, q: 0.5 * np.abs(np.asarray(p) - np.asarray(q)).sum()

print("1. Hook: riffle shuffles of 52 cards (Gilbert-Shannon-Reeds model), exact TV to uniform")
n = 52
# Eulerian numbers: A[r] = permutations of n with exactly r rising sequences (r = 1..n).
E = [1]
for m in range(2, n + 1):
    new = [0] * m
    for k in range(m):           # k descents
        a = E[k] if k < len(E) else 0
        b = E[k - 1] if k >= 1 else 0
        new[k] = (k + 1) * a + (m - k) * b
    E = new
nfact = math.factorial(n)
for k in range(1, 13):
    a = 2 ** k
    total = Fr(0)
    for r in range(1, n + 1):
        p = Fr(math.comb(a + n - r, n), a ** n) if a + n - r >= n else Fr(0)
        total += E[r - 1] * abs(p - Fr(1, nfact))
    print(f"  {k:2d} shuffles: TV = {float(total / 2):.3f}")

print("\n2. Weather chain")
P = np.array([[0.7, 0.2, 0.1], [0.3, 0.4, 0.3], [0.2, 0.3, 0.5]])
w, U = np.linalg.eig(P.T); pi = np.real(U[:, np.argmin(np.abs(w - 1))]); pi /= pi.sum()
ev = np.sort(np.abs(np.linalg.eigvals(P)))[::-1]
print(f"  pi = {pi.round(4)}, |eigenvalues| = {ev.round(4)}")
for t in [1, 2, 5, 10]:
    print(f"  from rainy after {t}: {(np.array([0, 0, 1.0]) @ np.linalg.matrix_power(P, t)).round(4)}, TV {tv(np.array([0, 0, 1.0]) @ np.linalg.matrix_power(P, t), pi):.2e}")
print(f"  Kac: mean return time to sunny = 1/pi = {1 / pi[0]:.4f}")
ret = []
for _ in range(20000):
    x, t = 0, 0
    while True:
        x = rng.choice(3, p=P[x]); t += 1
        if x == 0: break
    ret.append(t)
print(f"  simulated mean return time {np.mean(ret):.4f}")
H = -sum(pi[i] * sum(P[i, j] * math.log2(P[i, j]) for j in range(3)) for i in range(3))
print(f"  entropy rate {H:.4f} bits/day; entropy of pi {-(pi * np.log2(pi)).sum():.4f} bits")

print("\n3. Two rooms of 4 states, door probability eps")
for eps in [0.02, 0.1]:
    K = (np.ones((4, 4)) - np.eye(4)) / 3
    T = (1 - eps) * np.kron(np.eye(2), K) + eps * np.kron(np.array([[0, 1], [1, 0]]), np.eye(4))
    lam = np.sort(np.linalg.eigvalsh(T))[::-1]
    print(f"  eps {eps}: eigenvalues {lam.round(4)}; gap {1 - lam[1]:.4f} = 2 eps")
    mu = np.zeros(8); mu[0] = 1
    for t in [10, 50, 100]:
        print(f"    TV after {t}: {tv(mu @ np.linalg.matrix_power(T, t), np.full(8, 1 / 8)):.4f}")

print("\n4. Cycle of 8: plain vs lazy")
m = 8
W = np.zeros((m, m))
for i in range(m): W[i, (i + 1) % m] = W[i, (i - 1) % m] = 0.5
for s in [0, 0.5]:
    Q = s * np.eye(m) + (1 - s) * W
    mu = np.zeros(m); mu[0] = 1
    print(f"  stay {s}: TV after 10, 11, 50: {[round(tv(mu @ np.linalg.matrix_power(Q, t), np.full(m, 1 / m)), 4) for t in [10, 11, 50]]}, lambda* {max(abs(s + (1 - s) * math.cos(2 * math.pi * k / m)) for k in range(1, m)):.4f}")

print("\n5. Gambler's ruin, p = 0.45, N = 10, start 5")
p, N, k = 0.45, 10, 5; r = (1 - p) / p
h = (1 - r ** k) / (1 - r ** N)
D = k / (1 - 2 * p) - N / (1 - 2 * p) * h
print(f"  P(reach 10) = {h:.4f}, expected duration = {D:.2f}; fair coin: {k / N}, {k * (N - k)}")

print("\n6. Waiting for HH vs HT (first-step equations)")
for pat in ["HH", "HT"]:
    ts = []
    for _ in range(100_000):
        s, t = "", 0
        while not s.endswith(pat):
            s = (s + ("H" if rng.random() < 0.5 else "T"))[-2:]; t += 1
        ts.append(t)
    print(f"  {pat}: simulated {np.mean(ts):.3f}")

print("\n7. PageRank on a 4-page web: 1->2,3; 2->3; 3->1; 4->3")
G = np.array([[0, .5, .5, 0], [0, 0, 1, 0], [1, 0, 0, 0], [0, 0, 1, 0]])
d = 0.85; M = d * G + (1 - d) / 4
mu = np.full(4, 0.25)
for it in range(200):
    new = mu @ M
    if tv(new, mu) < 1e-12: break
    mu = new
print(f"  PageRank {mu.round(4)} after {it} iterations; second |eigenvalue| {np.sort(np.abs(np.linalg.eigvals(M)))[-2]:.4f} (<= d = 0.85)")

print("\n8. Ehrenfest urn with 10 balls: stationary is Binomial(10, 1/2)")
Nb = 10
Pe = np.zeros((Nb + 1, Nb + 1))
for i in range(Nb + 1):
    if i > 0: Pe[i, i - 1] = i / Nb
    if i < Nb: Pe[i, i + 1] = (Nb - i) / Nb
w, U = np.linalg.eig(Pe.T); pe = np.real(U[:, np.argmin(np.abs(w - 1))]); pe /= pe.sum()
print(f"  stationary {pe.round(4)}; binomial {np.array([math.comb(Nb, i) / 2 ** Nb for i in range(Nb + 1)]).round(4)}")
print(f"  Kac: mean return time to 'all in one urn' = 2^10 = {1 / pe[0]:.0f}")

print("\n9. Policy evaluation as a Neumann series: V = (I - gamma P)^-1 r on the weather chain, r = (1, 0, -1), gamma = 0.9")
V = np.linalg.solve(np.eye(3) - 0.9 * P, np.array([1, 0, -1.0]))
print(f"  V = {V.round(4)}; (1 - gamma) V -> pi . r = {pi @ np.array([1, 0, -1.0]):.4f}: {(0.1 * V).round(4)}")

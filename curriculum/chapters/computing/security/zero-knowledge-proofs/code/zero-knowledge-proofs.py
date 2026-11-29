import hashlib, math, random

rng = random.Random(3)
def is_prime(n):
    if n < 2 or any(n % p == 0 for p in [2, 3, 5, 7, 11, 13]): return n in (2, 3, 5, 7, 11, 13)
    d, s = n - 1, 0
    while d % 2 == 0: d //= 2; s += 1
    for a in [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]:
        x = pow(a, d, n)
        if x in (1, n - 1): continue
        for _ in range(s - 1):
            x = x * x % n
            if x == n - 1: break
        else: return False
    return True
def prime(bits):
    while True:
        c = rng.getrandbits(bits) | (3 << bits - 2) | 1
        if is_prime(c): return c
while True:                                                     # a group of prime order q: squares mod a safe prime
    q = prime(255)
    if is_prime(2 * q + 1): p = 2 * q + 1; break
g = 4

# 1. Schnorr's protocol: prove you know x with y = g^x, revealing nothing about x.
x = rng.randrange(1, q); y = pow(g, x, p)
def transcript(c=None):
    r = rng.randrange(q); t = pow(g, r, p)                       # commit
    c = rng.randrange(q) if c is None else c                     # challenge
    return t, c, (r + c * x) % q                                 # response
ok = lambda t, c, s: pow(g, s, p) == t * pow(y, c, p) % p
print("completeness: 100 honest runs accepted:", all(ok(*transcript()) for _ in range(100)))
# Special soundness: two accepting answers to different challenges for the same commitment reveal x.
r = rng.randrange(q); t = pow(g, r, p); c1, c2 = 5, 9
s1, s2 = (r + c1 * x) % q, (r + c2 * x) % q
print("two transcripts with one commitment give x:", (s1 - s2) * pow(c1 - c2, -1, q) % q == x)
# Zero knowledge: a simulator that never sees x makes accepting transcripts by choosing s and c first.
def simulate():
    s, c = rng.randrange(q), rng.randrange(q)
    return pow(g, s, p) * pow(y, -c, p) % p, c, s
print("simulated transcripts (made without x) are accepted too:", all(ok(*simulate()) for _ in range(100)))
# Fiat-Shamir: replace the verifier's challenge with a hash, and the proof becomes a signature.
def fs_sign(msg):
    r = rng.randrange(q); t = pow(g, r, p); c = int.from_bytes(hashlib.sha256(str(t).encode() + msg).digest(), "big") % q
    return t, (r + c * x) % q
def fs_verify(msg, sig):
    t, s = sig; return ok(t, int.from_bytes(hashlib.sha256(str(t).encode() + msg).digest(), "big") % q, s)
sig = fs_sign(b"hello")
print("Schnorr signature via Fiat-Shamir verifies:", fs_verify(b"hello", sig), "; on another message:", fs_verify(b"hullo", sig))

# 2. Soundness amplification: a cheating prover for graph isomorphism must guess each 1-bit challenge.
for rounds in [1, 5, 10]:
    wins = sum(all(rng.randrange(2) == rng.randrange(2) for _ in range(rounds)) for _ in range(200_000))
    print(f"{rounds:>2} rounds: cheater accepted in {wins / 200_000:.1e} of 200,000 tries (2^-{rounds} = {2 ** -rounds:.1e})")

# 3. Shamir secret sharing over a prime field: any 3 of 5 shares rebuild the secret; 2 shares say nothing.
F = 2 ** 127 - 1
def share(secret, t, n):
    coef = [secret] + [rng.randrange(F) for _ in range(t - 1)]
    return [(i, sum(a * pow(i, k, F) for k, a in enumerate(coef)) % F) for i in range(1, n + 1)]
def rebuild(sh):
    total = 0
    for i, yi in sh:
        num = den = 1
        for j, _ in sh:
            if j != i: num = num * -j % F; den = den * (i - j) % F
        total = (total + yi * num * pow(den, -1, F)) % F
    return total
shares = share(123456789, 3, 5)
print("any 3 of 5 shares rebuild the secret:", all(rebuild([shares[a], shares[b], shares[c]]) == 123456789 for a in range(5) for b in range(a + 1, 5) for c in range(b + 1, 5)))
# Two shares reveal nothing: over the field of 11 elements, list all 11^3 sharing polynomials. For every pair of
# share values seen by two parties, each of the 11 possible secrets arises from exactly one polynomial.
from collections import Counter
seen = Counter()
for s0 in range(11):
    for a1 in range(11):
        for a2 in range(11):
            y1, y2 = (s0 + a1 + a2) % 11, (s0 + 2 * a1 + 4 * a2) % 11
            seen[(y1, y2, s0)] += 1
print("two shares: every (share pair, secret) combination occurs equally often:", set(seen.values()) == {1} and len(seen) == 11 ** 3)

# 4. Secure sum by additive sharing: three people learn their total salary, and nothing else.
salaries = [61_000, 87_000, 54_000]; M = 2 ** 64
parts = []
for s_ in salaries:
    r1, r2 = rng.randrange(M), rng.randrange(M); parts.append([r1, r2, (s_ - r1 - r2) % M])   # one piece to each person
received = [sum(parts[i][j] for i in range(3)) % M for j in range(3)]                       # each sums what they got
print("secure sum:", sum(received) % M, "= true total", sum(salaries), "; any one person's pieces look uniformly random")

# 5. Paillier encryption is additively homomorphic: multiplying ciphertexts adds the plaintexts.
P1, Q1 = prime(512), prime(512); N = P1 * Q1; N2 = N * N; lam = math.lcm(P1 - 1, Q1 - 1)
mu = pow((pow(N + 1, lam, N2) - 1) // N, -1, N)
encp = lambda m: pow(N + 1, m, N2) * pow(rng.randrange(1, N), N, N2) % N2
decp = lambda c: (pow(c, lam, N2) - 1) // N * mu % N
votes = [1, 0, 1, 1, 0, 1, 1]
tally = 1
for v in votes: tally = tally * encp(v) % N2
print("Paillier: product of 7 encrypted votes decrypts to", decp(tally), "= number of yes votes", sum(votes))

# 6. The heart of SNARKs: checking a polynomial identity at one random point (Schwartz-Zippel).
#    Two different polynomials of degree d agree at a random point of a field of size |F| with probability <= d/|F|.
Fs = 101; d = 3
A = [3, 0, 2, 1]; D = [-6, 11, -6, 1]                            # D = (z - 1)(z - 2)(z - 3), the worst case
B = [(a + b) % Fs for a, b in zip(A, D)]
ev = lambda c, z: sum(a * pow(z, k, Fs) for k, a in enumerate(c)) % Fs
fool = sum(ev(A, z) == ev(B, z) for z in range(Fs))
print(f"degree-{d} polynomials that differ agree at {fool} of {Fs} points (bound d/|F| = {d}/{Fs})")

# completeness: 100 honest runs accepted: True
# two transcripts with one commitment give x: True
# simulated transcripts (made without x) are accepted too: True
# Schnorr signature via Fiat-Shamir verifies: True ; on another message: False
#  1 rounds: cheater accepted in 5.0e-01 of 200,000 tries (2^-1 = 5.0e-01)
#  5 rounds: cheater accepted in 3.2e-02 of 200,000 tries (2^-5 = 3.1e-02)
# 10 rounds: cheater accepted in 9.2e-04 of 200,000 tries (2^-10 = 9.8e-04)
# any 3 of 5 shares rebuild the secret: True
# two shares: every (share pair, secret) combination occurs equally often: True
# secure sum: 202000 = true total 202000 ; any one person's pieces look uniformly random
# Paillier: product of 7 encrypted votes decrypts to 5 = number of yes votes 5
# degree-3 polynomials that differ agree at 3 of 101 points (bound d/|F| = 3/101)

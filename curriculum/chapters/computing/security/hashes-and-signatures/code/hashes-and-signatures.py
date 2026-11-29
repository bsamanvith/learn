import hashlib, math, random

H = lambda b: hashlib.sha256(b).digest()
rng = random.Random(0)
# 1. Avalanche: flipping one input bit flips about half of SHA-256's 256 output bits.
diffs = []
for _ in range(1000):
    m = bytearray(rng.randbytes(32)); h0 = int.from_bytes(H(bytes(m)), "big")
    m[rng.randrange(32)] ^= 1 << rng.randrange(8)
    diffs.append(bin(h0 ^ int.from_bytes(H(bytes(m)), "big")).count("1"))
print(f"one-bit input change: {sum(diffs) / len(diffs):.1f} of 256 output bits flip on average (min {min(diffs)}, max {max(diffs)})")

# 2. The birthday bound: collisions in a hash truncated to b bits appear after about sqrt(pi/2 * 2^b) tries,
#    while finding a preimage of a given output takes about 2^b.
def first_collision(bits, seed):
    seen, i = {}, 0
    while True:
        h = int.from_bytes(H(seed + i.to_bytes(8, "big")), "big") >> (256 - bits)
        if h in seen: return i + 1
        seen[h] = i; i += 1
for bits in [16, 24, 32]:
    runs = [first_collision(bits, bytes([s])) for s in range(20 if bits < 32 else 5)]
    print(f"{bits}-bit hash: first collision after {sum(runs) / len(runs):,.0f} tries on average; sqrt(pi/2 * 2^{bits}) = {math.sqrt(math.pi / 2 * 2 ** bits):,.0f}")
target = int.from_bytes(H(b"target"), "big") >> 236          # a 20-bit output
i = 0
while int.from_bytes(H(i.to_bytes(8, "big")), "big") >> 236 != target: i += 1
print(f"20-bit preimage found after {i + 1:,} tries (expected 2^20 = {2 ** 20:,})")

# 3. A Merkle tree: commit to 16 records with one 32-byte root; prove one record is included with 4 hashes.
leaves = [H(b"leaf" + f"record {i}".encode()) for i in range(16)]
levels = [leaves]
while len(levels[-1]) > 1:
    lv = levels[-1]; levels.append([H(b"node" + lv[j] + lv[j + 1]) for j in range(0, len(lv), 2)])
root = levels[-1][0]
def prove(i):
    path = []
    for lv in levels[:-1]: path.append((lv[i ^ 1], i & 1)); i //= 2
    return path
def verify(record, path, root):
    h = H(b"leaf" + record)
    for sib, right in path: h = H(b"node" + (sib + h if right else h + sib))
    return h == root
pf = prove(5)
print(f"Merkle proof for record 5: {len(pf)} hashes; verifies: {verify(b'record 5', pf, root)}; tampered record verifies: {verify(b'record 6', pf, root)}")

# 4. RSA signatures (hash, then sign with the private exponent), with primes from Miller-Rabin.
def is_prime(n, r=random.Random(1)):
    if n < 2: return False
    for p in [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]:
        if n % p == 0: return n == p
    d, s = n - 1, 0
    while d % 2 == 0: d //= 2; s += 1
    for _ in range(40):
        x = pow(r.randrange(2, n - 1), d, n)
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
p, q, e = prime(1024), prime(1024), 65537
N, d = p * q, pow(e, -1, (p - 1) * (q - 1))
msg = b"release v2.4.1, sha256 of the tarball attached"
h = int.from_bytes(H(msg), "big")       # real schemes pad the hash (PSS); this is the bare idea
sig = pow(h, d, N)
print(f"RSA-{N.bit_length()} signature verifies: {pow(sig, e, N) == h}; on an altered message: {pow(sig, e, N) == int.from_bytes(H(msg + b'!'), 'big')}")

# 5. ECDSA on secp256k1 (Bitcoin's curve), and why its per-signature nonce must never repeat.
P = 2 ** 256 - 2 ** 32 - 977
n = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141
G = (0x79BE667EF9DCBBAC55A06295CE870B07029BFCDB2DCE28D959F2815B16F81798,
     0x483ADA7726A3C4655DA4FBFC0E1108A8FD17B448A68554199C47D08FFB10D4B8)
def add(A, B):
    if A is None: return B
    if B is None: return A
    if A[0] == B[0] and (A[1] + B[1]) % P == 0: return None
    lam = (3 * A[0] * A[0] * pow(2 * A[1], -1, P) if A == B else (B[1] - A[1]) * pow(B[0] - A[0], -1, P)) % P
    x = (lam * lam - A[0] - B[0]) % P
    return (x, (lam * (A[0] - x) - A[1]) % P)
def mul(k, A):
    R = None
    while k:
        if k & 1: R = add(R, A)
        A = add(A, A); k >>= 1
    return R
print("G on y^2 = x^3 + 7:", (G[1] ** 2 - G[0] ** 3 - 7) % P == 0, "; n*G is the point at infinity:", mul(n, G) is None)
x = rng.randrange(1, n); Q = mul(x, G)                      # private key x, public key Q = xG
def sign(m, k):
    r = mul(k, G)[0] % n; z = int.from_bytes(H(m), "big")
    return r, pow(k, -1, n) * (z + r * x) % n
def verify_ecdsa(m, sig):
    r, s = sig; z = int.from_bytes(H(m), "big"); w = pow(s, -1, n)
    R = add(mul(z * w % n, G), mul(r * w % n, Q))
    return R is not None and R[0] % n == r
k = rng.randrange(1, n)
s1, s2 = sign(b"pay bob 5", k), sign(b"pay carol 7", k)      # the same nonce k used twice
print("ECDSA signatures verify:", verify_ecdsa(b"pay bob 5", s1), verify_ecdsa(b"pay carol 7", s2))
z1, z2 = int.from_bytes(H(b"pay bob 5"), "big"), int.from_bytes(H(b"pay carol 7"), "big")
k_rec = (z1 - z2) * pow(s1[1] - s2[1], -1, n) % n            # s1 - s2 = (z1 - z2)/k
x_rec = (s1[1] * k_rec - z1) * pow(s1[0], -1, n) % n
print("reused nonce: private key recovered from two signatures:", x_rec == x)

# one-bit input change: 128.3 of 256 output bits flip on average (min 105, max 153)
# 16-bit hash: first collision after 350 tries on average; sqrt(pi/2 * 2^16) = 321
# 24-bit hash: first collision after 4,872 tries on average; sqrt(pi/2 * 2^24) = 5,134
# 32-bit hash: first collision after 66,045 tries on average; sqrt(pi/2 * 2^32) = 82,137
# 20-bit preimage found after 1,235,352 tries (expected 2^20 = 1,048,576)
# Merkle proof for record 5: 4 hashes; verifies: True; tampered record verifies: False
# RSA-2048 signature verifies: True; on an altered message: False
# G on y^2 = x^3 + 7: True ; n*G is the point at infinity: True
# ECDSA signatures verify: True True
# reused nonce: private key recovered from two signatures: True

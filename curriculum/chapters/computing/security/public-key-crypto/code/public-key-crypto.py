import math, random

rng = random.Random(7)
def is_prime(n):
    if n < 2: return False
    for p in [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]:
        if n % p == 0: return n == p
    d, s = n - 1, 0
    while d % 2 == 0: d //= 2; s += 1
    for a in [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53]:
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

# 1. Diffie-Hellman in a prime-order subgroup: p = 2q + 1 with q prime (a "safe prime"), generator g = 4.
def safe_prime(bits):
    while True:
        q = prime(bits - 1)
        if is_prime(2 * q + 1): return 2 * q + 1, q
p, q = safe_prime(256); g = 4                                 # 4 = 2^2 is a square, so it has order q
a, b = rng.randrange(2, q), rng.randrange(2, q)
A, B = pow(g, a, p), pow(g, b, p)                             # sent in the clear
print(f"{p.bit_length()}-bit safe prime; g has order q: {pow(g, q, p) == 1}; shared secrets agree: {pow(B, a, p) == pow(A, b, p)}")

# 2. Why the group must be large: baby-step giant-step solves discrete logs in about sqrt(q) steps.
def bsgs(g, h, p, order):
    m = math.isqrt(order) + 1; table = {}; e = 1
    for j in range(m): table.setdefault(e, j); e = e * g % p
    factor, y = pow(g, -m, p), h
    for i in range(m):
        if y in table: return i * m + table[y], i + m
        y = y * factor % p
for bits in [24, 32, 40]:
    sp, sq = safe_prime(bits); x = rng.randrange(2, sq)
    found, steps = bsgs(4, pow(4, x, sp), sp, sq)
    print(f"{bits}-bit group: discrete log found: {found == x} after {steps:,} group multiplications (sqrt q = {math.isqrt(sq):,})")

# 3. RSA: key generation, encryption, decryption with the Chinese remainder theorem.
P_, Q_, e = prime(1024), prime(1024), 65537
N, phi = P_ * Q_, (P_ - 1) * (Q_ - 1); d = pow(e, -1, phi)
m = int.from_bytes(b"a 16-byte AES key", "big")
c = pow(m, e, N)
dp, dq, qinv = d % (P_ - 1), d % (Q_ - 1), pow(Q_, -1, P_)
m1, m2 = pow(c, dp, P_), pow(c, dq, Q_)
print(f"RSA-{N.bit_length()}: decrypts: {pow(c, d, N) == m}; CRT gives the same answer: {(m2 + Q_ * (qinv * (m1 - m2) % P_)) == m}")
# Textbook RSA is malleable: multiplying ciphertexts multiplies plaintexts. Real RSA encryption pads (OAEP).
print("textbook RSA: Enc(2) * Enc(m) decrypts to 2m:", pow(pow(2, e, N) * c % N, d, N) == 2 * m)

# 4. Factoring is easy for small moduli: Pollard's rho needs about N^(1/4) steps.
def rho(n):
    for cst in range(1, 50):
        x = y = 2; dd = 1; steps = 0
        while dd == 1:
            x = (x * x + cst) % n; y = (y * y + cst) % n; y = (y * y + cst) % n
            dd = math.gcd(abs(x - y), n); steps += 1
        if dd != n: return dd, steps
for bits in [40, 56, 72]:
    nn = prime(bits // 2) * prime(bits // 2); f, steps = rho(nn)
    print(f"{bits}-bit modulus factored by Pollard rho in {steps:,} steps (N^(1/4) = {nn ** 0.25:,.0f})")

# 5. Comparable security levels (NIST SP 800-57): symmetric bits, RSA/DH modulus bits, elliptic-curve bits.
for sym, rsa, ec in [(80, 1024, 160), (112, 2048, 224), (128, 3072, 256), (192, 7680, 384), (256, 15360, 512)]:
    print(f"{sym}-bit security: RSA or DH modulus {rsa:>5} bits, elliptic curve {ec} bits")

# 6. Post-quantum: Regev's learning-with-errors encryption of one bit. Public key (A, b = As + e) with small errors e.
n_, q_, m_ = 64, 3329, 256                                    # q is Kyber's modulus
s = [rng.randrange(q_) for _ in range(n_)]
Amat = [[rng.randrange(q_) for _ in range(n_)] for _ in range(m_)]
small = lambda: rng.choice([-2, -1, 0, 0, 1, 2])
bvec = [(sum(a * si for a, si in zip(row, s)) + small()) % q_ for row in Amat]
def encrypt(bit):
    r = [rng.randrange(2) for _ in range(m_)]                    # sum a random subset of the rows
    u = [sum(Amat[i][j] for i in range(m_) if r[i]) % q_ for j in range(n_)]
    v = (sum(bvec[i] for i in range(m_) if r[i]) + bit * (q_ // 2)) % q_
    return u, v
def decrypt(u, v):
    w = (v - sum(ui * si for ui, si in zip(u, s))) % q_           # = bit * q/2 + (sum of small errors)
    return int(q_ // 4 < w < 3 * q_ // 4)
bits = [rng.randrange(2) for _ in range(200)]
print("LWE encryption: 200 random bits decrypt correctly:", all(decrypt(*encrypt(bit)) == bit for bit in bits))
# Without the errors, b = As is a linear system: Gaussian elimination mod q recovers the secret from n equations.
def solve_mod(Mx, y, q):
    M = [row[:] + [yi] for row, yi in zip(Mx, y)]; n = len(Mx[0]); r = 0
    for col in range(n):
        piv = next(i for i in range(r, len(M)) if M[i][col] % q)
        M[r], M[piv] = M[piv], M[r]; inv = pow(M[r][col], -1, q); M[r] = [v * inv % q for v in M[r]]
        for i in range(len(M)):
            if i != r and M[i][col]: f = M[i][col]; M[i] = [(vi - f * vr) % q for vi, vr in zip(M[i], M[r])]
        r += 1
    return [M[i][n] for i in range(n)]
noiseless = [sum(a * si for a, si in zip(row, s)) % q_ for row in Amat]
print("without errors, Gaussian elimination recovers s:", solve_mod(Amat[:80], noiseless[:80], q_) == s,
      "; with errors, it recovers s:", solve_mod(Amat[:80], bvec[:80], q_) == s)

# 256-bit safe prime; g has order q: True; shared secrets agree: True
# 24-bit group: discrete log found: True after 3,957 group multiplications (sqrt q = 2,829)
# 32-bit group: discrete log found: True after 63,682 group multiplications (sqrt q = 44,227)
# 40-bit group: discrete log found: True after 1,309,533 group multiplications (sqrt q = 731,713)
# RSA-2048: decrypts: True; CRT gives the same answer: True
# textbook RSA: Enc(2) * Enc(m) decrypts to 2m: True
# 40-bit modulus factored by Pollard rho in 671 steps (N^(1/4) = 935)
# 56-bit modulus factored by Pollard rho in 12,086 steps (N^(1/4) = 15,322)
# 72-bit modulus factored by Pollard rho in 283,102 steps (N^(1/4) = 239,699)
# 80-bit security: RSA or DH modulus  1024 bits, elliptic curve 160 bits
# 112-bit security: RSA or DH modulus  2048 bits, elliptic curve 224 bits
# 128-bit security: RSA or DH modulus  3072 bits, elliptic curve 256 bits
# 192-bit security: RSA or DH modulus  7680 bits, elliptic curve 384 bits
# 256-bit security: RSA or DH modulus 15360 bits, elliptic curve 512 bits
# LWE encryption: 200 random bits decrypt correctly: True
# without errors, Gaussian elimination recovers s: True ; with errors, it recovers s: False

import hashlib, hmac, math, random
from collections import Counter

# 1. Perfect secrecy: with a uniform key as long as the message, the one-time pad's ciphertext is independent
#    of the message. Check exactly for all 3-bit messages: every ciphertext is equally likely given any message.
n = 3
dist = {m: Counter(m ^ k for k in range(2 ** n)) for m in range(2 ** n)}
print("one-time pad, 3-bit messages: P(c | m) identical for every m:", len({tuple(sorted(d.items())) for d in dist.values()}) == 1)
# Reusing the pad (the "two-time pad") leaks the XOR of the plaintexts, and a guessed word reveals the other message.
key = random.Random(1).randbytes(32)
p1, p2 = b"attack the east gate at dawn....", b"the password is swordfish today."
c1, c2 = bytes(a ^ b for a, b in zip(p1, key)), bytes(a ^ b for a, b in zip(p2, key))
x = bytes(a ^ b for a, b in zip(c1, c2))                         # = p1 xor p2: the key has cancelled
crib = b"password"
hits = []
for i in range(len(x) - len(crib) + 1):                          # drag a guessed word along p2
    guess = bytes(a ^ b for a, b in zip(x[i:i + len(crib)], crib))
    if all(ch == 32 or 97 <= ch <= 122 for ch in guess): hits.append((i, guess))
print("two-time pad: offsets where 'password' gives lowercase text in the other message:", hits)

# 2. A block cipher from a PRF: a 4-round Feistel network (Luby-Rackoff) on 16-byte blocks, round function HMAC-SHA-256.
def F(k, r, x): return hmac.new(k, bytes([r]) + x, hashlib.sha256).digest()[:8]
def xor(a, b): return bytes(i ^ j for i, j in zip(a, b))
def enc_block(k, b):
    L, R = b[:8], b[8:]
    for r in range(4): L, R = R, xor(L, F(k, r, R))
    return L + R
def dec_block(k, b):
    L, R = b[:8], b[8:]
    for r in reversed(range(4)): L, R = xor(R, F(k, r, L)), L
    return L + R
K = bytes(16)
blk = b"sixteen byte msg"
print("Feistel decrypt(encrypt(x)) == x:", dec_block(K, enc_block(K, blk)) == blk)

# 3. Modes. ECB encrypts equal blocks to equal blocks; CTR with a fresh nonce hides repetition.
msg = b"YELLOW SUBMARINE" * 6 + b"different block!" + b"YELLOW SUBMARINE" * 3
blocks = [msg[i:i + 16] for i in range(0, len(msg), 16)]
ecb = [enc_block(K, b) for b in blocks]
def ctr(k, nonce, data):
    stream = b"".join(enc_block(k, nonce + i.to_bytes(8, "big")) for i in range((len(data) + 15) // 16))
    return xor(data, stream)
rng = random.Random(2)
ct = ctr(K, rng.randbytes(8), msg)
print(f"{len(blocks)} plaintext blocks, {len(set(blocks))} distinct; ECB ciphertext blocks distinct: {len(set(ecb))}; "
      f"CTR ciphertext blocks distinct: {len({ct[i:i + 16] for i in range(0, len(ct), 16)})}")

# 4. The IND-CPA game: the adversary picks m0, m1, gets an encryption of one, and guesses which.
#    Against deterministic encryption it asks for an encryption of m0 first and compares: advantage 1.
def game(encrypt, trials=2000, seed=3):
    r = random.Random(seed); wins = 0
    m0, m1 = b"A" * 16, b"B" * 16
    for _ in range(trials):
        b = r.randrange(2); ref = encrypt(m0)                  # chosen-plaintext query
        wins += (0 if encrypt([m0, m1][b]) == ref else 1) == b
    return 2 * wins / trials - 1
print(f"IND-CPA advantage: ECB {game(lambda m: enc_block(K, m)):.2f}, CTR with random nonces {game(lambda m: (lambda n: n + ctr(K, n, m))(rng.randbytes(8))):.2f}")

# 5. Malleability: CTR alone lets an attacker flip plaintext bits without the key. Encrypt-then-MAC detects it.
nonce = bytes(8); order = b"pay alice 100 GBP"
c = ctr(K, nonce, order)
forged = xor(c, xor(b"pay alice 100 GBP", b"pay alice 900 GBP"))   # attacker knows the format, not the key
print("CTR forgery decrypts to:", ctr(K, nonce, forged))
mk = b"mac key, separate from the cipher key"
tag = hmac.new(mk, nonce + c, hashlib.sha256).digest()
print("encrypt-then-MAC accepts the forgery:", hmac.compare_digest(tag, hmac.new(mk, nonce + forged, hashlib.sha256).digest()))

# 6. Nonce budgets: AES-GCM's 96-bit random nonces collide with probability about q^2 / 2^97 after q messages.
for q in [2 ** 32, 2 ** 40, 2 ** 48]:
    print(f"{q:.2e} messages with random 96-bit nonces: P(some nonce repeats) ~ {-math.expm1(-q * q / 2 ** 97):.1e}")

# one-time pad, 3-bit messages: P(c | m) identical for every m: True
# two-time pad: offsets where 'password' gives lowercase text in the other message: [(4, b'ck the e'), (13, b'jfsgate ')]
# Feistel decrypt(encrypt(x)) == x: True
# 10 plaintext blocks, 2 distinct; ECB ciphertext blocks distinct: 2; CTR ciphertext blocks distinct: 10
# IND-CPA advantage: ECB 1.00, CTR with random nonces 0.03
# CTR forgery decrypts to: b'pay alice 900 GBP'
# encrypt-then-MAC accepts the forgery: False
# 4.29e+09 messages with random 96-bit nonces: P(some nonce repeats) ~ 1.2e-10
# 1.10e+12 messages with random 96-bit nonces: P(some nonce repeats) ~ 7.6e-06
# 2.81e+14 messages with random 96-bit nonces: P(some nonce repeats) ~ 3.9e-01

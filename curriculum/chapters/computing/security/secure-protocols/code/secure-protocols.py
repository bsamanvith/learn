import hashlib, hmac, random

rng = random.Random(11)
H = lambda *parts: hashlib.sha256(b"|".join(parts)).digest()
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
def rsa_keys(bits=1024):
    p, q = prime(bits // 2), prime(bits // 2); n = p * q
    return (n, 65537), pow(65537, -1, (p - 1) * (q - 1))
def sign(priv, pub, msg): return pow(int.from_bytes(H(msg), "big"), priv, pub[0])
def verify(pub, msg, sig): return pow(sig, pub[1], pub[0]) == int.from_bytes(H(msg), "big")
enc = lambda x: str(x).encode()

# Diffie-Hellman group (a 256-bit safe prime, generator 4) and HKDF (RFC 5869) from HMAC-SHA-256.
while True:
    q = prime(255)
    if is_prime(2 * q + 1): P = 2 * q + 1; break
def hkdf(secret, salt, info, n=32):
    prk = hmac.new(salt, secret, hashlib.sha256).digest()
    return hmac.new(prk, info + b"\x01", hashlib.sha256).digest()[:n]

# A certificate authority the client trusts, and a certificate it issues to example.com.
ca_pub, ca_priv = rsa_keys()
srv_pub, srv_priv = rsa_keys()
def issue(name, pub, expires): body = b"|".join([name, enc(pub[0]), enc(expires)]); return body, sign(ca_priv, ca_pub, body)
cert = issue(b"example.com", srv_pub, 2027)
def check_cert(cert, name, year, trusted=ca_pub):
    body, sig = cert; cname, n, exp = body.split(b"|")
    if not verify(trusted, body, sig): return None, "bad CA signature"
    if cname != name: return None, "wrong name"
    if int(exp) < year: return None, "expired"
    return (int(n), 65537), "ok"

# A TLS 1.3-shaped handshake: hellos with nonces and DH shares, the server signs the transcript, both sides send Finished MACs.
def server(hello, cert=cert, priv=srv_priv, pub=srv_pub):
    b = rng.randrange(2, q); sh = b"|".join([b"server hello", enc(rng.getrandbits(128)), enc(pow(4, b, P)), b"TLS1.3" if b"TLS1.3" in hello else b"TLS1.2"])
    shared = enc(pow(int(hello.split(b"|")[2]), b, P)); transcript = hello + sh + cert[0]
    return sh, cert, sign(priv, pub, transcript), hkdf(shared, b"", H(transcript))
def client(name=b"example.com", year=2026, mitm=None, check=True, srv=server):
    a = rng.randrange(2, q); hello = b"|".join([b"client hello", enc(rng.getrandbits(128)), enc(pow(4, a, P)), b"TLS1.3,TLS1.2"])
    sent = mitm(hello) if mitm else hello
    sh, crt, sig, srv_key = srv(sent)
    key = hkdf(enc(pow(int(sh.split(b"|")[2]), a, P)), b"", H(hello + sh + crt[0]))
    if check:
        pub, why = check_cert(crt, name, year)
        if pub is None: return f"rejected: {why}"
        if not verify(pub, hello + sh + crt[0], sig): return "rejected: transcript signature fails (hello was altered)"
    fin_c, fin_s = hmac.new(key, b"client finished", hashlib.sha256).digest(), hmac.new(srv_key, b"client finished", hashlib.sha256).digest()
    return f"connected, {sh.split(b'|')[3].decode()}, the party that answered holds the client's key: {hmac.compare_digest(fin_c, fin_s)}"
print("honest handshake:", client())
print("wrong host name:", client(name=b"bank.example"))
print("certificate checked in 2028:", client(year=2028))
# An active attacker answers in the server's place with its own key and a self-signed certificate for example.com.
self_pub, self_priv = rsa_keys(); body = b"|".join([b"example.com", enc(self_pub[0]), b"2030"])
fake = (body, sign(self_priv, self_pub, body))
attacker = lambda hello: server(hello, cert=fake, priv=self_priv, pub=self_pub)
print("man in the middle, client checks the certificate:", client(srv=attacker))
print("man in the middle, client skips the checks:", client(srv=attacker, check=False))
# Downgrade: an attacker strips TLS1.3 from the client's offer. The server signs what it saw; the client checks what it sent.
print("downgrade attempt:", client(mitm=lambda h: h.replace(b"TLS1.3,", b"")))

# Records: each carries a sequence number inside its MAC, so replayed or reordered records are rejected.
key = hkdf(b"traffic secret", b"", b"records")
def seal(seq, data): return data, hmac.new(key, seq.to_bytes(8, "big") + data, hashlib.sha256).digest()
def receive(stream):
    out = []
    for seq, (data, tag) in enumerate(stream):
        if not hmac.compare_digest(tag, hmac.new(key, seq.to_bytes(8, "big") + data, hashlib.sha256).digest()): return out + ["REJECTED"]
        out.append(data.decode())
    return out
recs = [seal(0, b"transfer 100 to bob"), seal(1, b"log out")]
print("records in order:", receive(recs))
print("attacker replays record 0:", receive([recs[0], recs[0]]))

# honest handshake: connected, TLS1.3, the party that answered holds the client's key: True
# wrong host name: rejected: wrong name
# certificate checked in 2028: rejected: expired
# man in the middle, client checks the certificate: rejected: bad CA signature
# man in the middle, client skips the checks: connected, TLS1.3, the party that answered holds the client's key: True
# downgrade attempt: rejected: transcript signature fails (hello was altered)
# records in order: ['transfer 100 to bob', 'log out']
# attacker replays record 0: ['transfer 100 to bob', 'REJECTED']

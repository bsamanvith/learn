import hashlib, hmac, math, struct

# 1. Guessing: entropy against the expected number of guesses, for uniform and for skewed (Zipf-like) passwords.
def guesswork(p):                       # expected guesses when trying candidates in order of decreasing probability
    return sum((i + 1) * q for i, q in enumerate(sorted(p, reverse=True)))
N = 10**6
uniform = [1 / N] * N
z = [1 / (i + 1) for i in range(N)]; Z = sum(z); zipf = [q / Z for q in z]
for name, p in [("uniform over 1e6", uniform), ("Zipf over 1e6", zipf)]:
    H = -sum(q * math.log2(q) for q in p)
    top = sum(sorted(p, reverse=True)[:1000])
    print(f"{name:>16}: entropy {H:.1f} bits, expected guesses {guesswork(p):,.0f}, success within 1,000 guesses {top:.1%}")

# 2. Storing passwords: salted, deliberately slow hashes. A salt makes equal passwords hash differently;
#    PBKDF2 with c iterations makes each guess cost about 2c SHA-256 computations instead of 1.
salt1, salt2, pw = b"\x01" * 16, b"\x02" * 16, b"correct horse battery staple"
print("same password, two salts:", hashlib.sha256(salt1 + pw).hexdigest()[:16], hashlib.sha256(salt2 + pw).hexdigest()[:16])
print("PBKDF2-SHA256, 200,000 iterations:", hashlib.pbkdf2_hmac("sha256", pw, salt1, 200_000).hex()[:32])
rate = 1e10                                           # SHA-256 per second on one attacker GPU (order of magnitude)
for bits in [30, 40, 50, 60]:
    t_fast = 2 ** (bits - 1) / rate; t_slow = t_fast * 2 * 200_000
    print(f"{bits}-bit password, expected time to guess: plain SHA-256 {t_fast:.3g} s, PBKDF2 {t_slow / 86400 / 365:.3g} years")

# 3. Two-factor codes: TOTP (RFC 6238) is HMAC of the current 30-second time step, truncated to digits.
def totp(key, t, digits=8, step=30, alg=hashlib.sha1):
    mac = hmac.new(key, struct.pack(">Q", int(t // step)), alg).digest()
    off = mac[-1] & 0x0F
    code = (struct.unpack(">I", mac[off:off + 4])[0] & 0x7FFFFFFF) % 10 ** digits
    return f"{code:0{digits}d}"
key = b"12345678901234567890"                                  # the RFC's test key
for t, want in [(59, "94287082"), (1111111109, "07081804"), (2000000000, "69279037")]:
    print(f"TOTP at t = {t}: {totp(key, t)} (RFC 6238 test vector {want})")

# 4. Access control: role-based permissions, checked with a deny-by-default rule.
roles = {"alice": {"admin"}, "bob": {"analyst"}, "eve": set()}
perms = {"admin": {("read", "reports"), ("write", "reports"), ("read", "salaries")}, "analyst": {("read", "reports")}}
allowed = lambda user, act, obj: any((act, obj) in perms.get(r, ()) for r in roles.get(user, ()))
for req in [("bob", "read", "reports"), ("bob", "read", "salaries"), ("eve", "read", "reports"), ("mallory", "write", "reports")]:
    print(f"{req}: {'allow' if allowed(*req) else 'deny'}")

# 5. An attack tree: the attacker's cheapest path. OR nodes take the cheapest child, AND nodes sum their children.
tree = ("OR", [("AND", [("leaf", "phish a password", 2), ("leaf", "bypass 2FA", 30)]),
               ("leaf", "steal a session cookie via XSS", 15),
               ("AND", [("leaf", "bribe an insider", 50), ("leaf", "evade audit logs", 10)])])
def cost(node):
    kind = node[0]
    if kind == "leaf": return node[2], [node[1]]
    sub = [cost(c) for c in node[1]]
    if kind == "OR": return min(sub)
    return sum(c for c, _ in sub), [s for _, p in sub for s in p]
print("cheapest attack:", cost(tree))

# uniform over 1e6: entropy 19.9 bits, expected guesses 500,000, success within 1,000 guesses 0.1%
#    Zipf over 1e6: entropy 13.4 bits, expected guesses 69,480, success within 1,000 guesses 52.0%
# same password, two salts: 779a0b18eeee96ea 27bbd631de8444e6
# PBKDF2-SHA256, 200,000 iterations: d4a7f3a2581b12111a0d5170bf4e8096
# 30-bit password, expected time to guess: plain SHA-256 0.0537 s, PBKDF2 0.000681 years
# 40-bit password, expected time to guess: plain SHA-256 55 s, PBKDF2 0.697 years
# 50-bit password, expected time to guess: plain SHA-256 5.63e+04 s, PBKDF2 714 years
# 60-bit password, expected time to guess: plain SHA-256 5.76e+07 s, PBKDF2 7.31e+05 years
# TOTP at t = 59: 94287082 (RFC 6238 test vector 94287082)
# TOTP at t = 1111111109: 07081804 (RFC 6238 test vector 07081804)
# TOTP at t = 2000000000: 69279037 (RFC 6238 test vector 69279037)
# ('bob', 'read', 'reports'): allow
# ('bob', 'read', 'salaries'): deny
# ('eve', 'read', 'reports'): deny
# ('mallory', 'write', 'reports'): deny
# cheapest attack: (15, ['steal a session cookie via XSS'])

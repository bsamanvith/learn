import itertools, struct

def NAND(a, b): return 1 - (a & b)
def NOT(a):     return NAND(a, a)
def AND(a, b):  return NOT(NAND(a, b))
def OR(a, b):   return NAND(NOT(a), NOT(b))
def XOR(a, b):  t = NAND(a, b); return NAND(NAND(a, t), NAND(b, t))

# 1. NAND is universal: check the derived gates on every input
for name, g, ref in [("NOT", lambda a, b: NOT(a), lambda a, b: 1 - a), ("AND", AND, lambda a, b: a & b),
                     ("OR", OR, lambda a, b: a | b), ("XOR", XOR, lambda a, b: a ^ b)]:
    ok = all(g(a, b) == ref(a, b) for a, b in itertools.product((0, 1), repeat=2))
    print(f"{name} from NAND: {'ok' if ok else 'WRONG'}")

# 2. A full adder and an n-bit ripple-carry adder, with a delay model: every gate costs 1
def full_adder(a, b, c):
    s1 = XOR(a, b)
    return XOR(s1, c), OR(AND(a, b), AND(s1, c))

def ripple(x, y, n=8, c=0):
    s = 0
    for i in range(n):
        bit, c = full_adder((x >> i) & 1, (y >> i) & 1, c)
        s |= bit << i
    return s, c

ok = all(ripple(x, y) == ((x + y) & 255, (x + y) >> 8) for x in range(256) for y in range(256))
print(f"8-bit ripple adder correct on all 65536 pairs: {ok}")

# Critical path in gate delays: carry ripples through 2 gates per bit (AND then OR) after the first XOR
def ripple_depth(n): return 1 + 2 * n          # generate/propagate layer, then n carry stages of AND-OR
def prefix_depth(n):
    d, span = 0, 1
    while span < n: d += 1; span *= 2           # Kogge-Stone: log2(n) combine levels
    return 1 + 2 * d                            # g/p layer, each level an AND-OR
for n in (8, 16, 32, 64):
    print(f"n = {n:2d}: ripple carry depth {ripple_depth(n):3d} gates, prefix (Kogge-Stone) depth {prefix_depth(n):2d} gates")

# 3. Carries as a prefix scan: (g, p) pairs combine associatively
def combine(hi, lo):  # hi = (g, p) of the upper block, lo of the lower block
    return hi[0] | (hi[1] & lo[0]), hi[1] & lo[1]
def prefix_adder(x, y, n=8):
    gp = [(((x >> i) & (y >> i)) & 1, (((x >> i) ^ (y >> i)) & 1)) for i in range(n)]
    pre = gp[:]
    d = 1
    while d < n:                                 # Kogge-Stone: each level combines with the block d below
        pre = [combine(pre[i], pre[i - d]) if i >= d else pre[i] for i in range(n)]
        d *= 2
    carries = [0] + [g for g, _ in pre]          # carry into bit i is the group generate of bits < i
    s = sum(((gp[i][1] ^ carries[i]) << i) for i in range(n))
    return s, carries[n]
ok = all(prefix_adder(x, y) == ((x + y) & 255, (x + y) >> 8) for x in range(256) for y in range(256))
print(f"8-bit prefix adder correct on all pairs: {ok}")

# 4. Two's complement: n-bit arithmetic is arithmetic mod 2^n
def signed(v, n=8): return v - (1 << n) if v >> (n - 1) else v
for a, b in [(100, 27), (100, 28), (-5, 3), (-128, -1)]:
    s, _ = ripple(a & 255, b & 255)
    ov = (signed(a & 255) >= 0) == (signed(b & 255) >= 0) and (signed(s) >= 0) != (signed(a & 255) >= 0)
    print(f"{a:5d} + {b:3d}: bits {s:08b} = {signed(s):5d} signed, {s:3d} unsigned, overflow {ov}")
neg = (~37 + 1) & 255
print(f"-37 = ~37 + 1 = {neg:08b}, and 37 + that = {(37 + neg) & 255} mod 256")

# 5. IEEE 754 single precision: 0.1 is not exactly representable
bits = struct.unpack(">I", struct.pack(">f", 0.1))[0]
sgn, exp, frac = bits >> 31, (bits >> 23) & 255, bits & ((1 << 23) - 1)
val = (1 + frac / 2**23) * 2.0 ** (exp - 127)
print(f"0.1 as float32: sign {sgn} exponent {exp:08b} ({exp - 127}) fraction {frac:023b}")
print(f"stored value = {val:.20f}")
print(f"float64: 0.1 + 0.2 == 0.3 is {0.1 + 0.2 == 0.3}  (0.1 + 0.2 = {0.1 + 0.2!r})")

# NOT from NAND: ok
# AND from NAND: ok
# OR from NAND: ok
# XOR from NAND: ok
# 8-bit ripple adder correct on all 65536 pairs: True
# n =  8: ripple carry depth  17 gates, prefix (Kogge-Stone) depth  7 gates
# n = 16: ripple carry depth  33 gates, prefix (Kogge-Stone) depth  9 gates
# n = 32: ripple carry depth  65 gates, prefix (Kogge-Stone) depth 11 gates
# n = 64: ripple carry depth 129 gates, prefix (Kogge-Stone) depth 13 gates
# 8-bit prefix adder correct on all pairs: True
#   100 +  27: bits 01111111 =   127 signed, 127 unsigned, overflow False
#   100 +  28: bits 10000000 =  -128 signed, 128 unsigned, overflow True
#    -5 +   3: bits 11111110 =    -2 signed, 254 unsigned, overflow False
#  -128 +  -1: bits 01111111 =   127 signed, 127 unsigned, overflow True
# -37 = ~37 + 1 = 11011011, and 37 + that = 0 mod 256
# 0.1 as float32: sign 0 exponent 01111011 (-4) fraction 10011001100110011001101
# stored value = 0.10000000149011611938
# float64: 0.1 + 0.2 == 0.3 is False  (0.1 + 0.2 = 0.30000000000000004)

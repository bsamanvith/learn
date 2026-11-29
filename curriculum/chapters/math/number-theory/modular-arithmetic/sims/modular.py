"""Modular arithmetic: every number in the text, recomputed.

Run: python3 curriculum/chapters/math/number-theory/modular-arithmetic/sims/modular.py
"""

from math import gcd, prod
from functools import reduce


def ext_gcd(a, b):
    x0, x1, y0, y1 = 1, 0, 0, 1
    while b:
        q, a, b = a // b, b, a % b
        x0, x1 = x1, x0 - q * x1
        y0, y1 = y1, y0 - q * y1
    return a, x0, y0


def inv(a, n):
    g, x, _ = ext_gcd(a % n, n)
    if g != 1:
        raise ValueError(f"{a} has no inverse mod {n}")
    return x % n


def phi(n):
    return sum(1 for a in range(1, n + 1) if gcd(a, n) == 1)


def order(a, n):
    k, x = 1, a % n
    while x != 1:
        x, k = x * a % n, k + 1
    return k


def power_steps(a, k, n):
    """Square-and-multiply, counting multiplications."""
    result, base, mults = 1, a % n, 0
    while k:
        if k & 1:
            result, mults = result * base % n, mults + 1
        base, mults, k = base * base % n, mults + 1, k >> 1
    return result, mults


print("1. Congruences")
print("   17 ≡ 5 (mod 12):", (17 - 5) % 12 == 0, "; 10^k mod 9 =", [10**k % 9 for k in range(5)], "(so a number ≡ its digit sum mod 9)")
print("   last digit of 7^2026:", pow(7, 2026, 10), "(cycle", [pow(7, k, 10) for k in range(1, 5)], ")")
print("   2^10 = 1024 ≡", 1024 % 11, "(mod 11)")
print("   casting out nines: 4567·891 =", 4567 * 891, "; digit sums 4+5+6+7=22≡4, 8+9+1=18≡0, product ≡ 0; check", 4567 * 891 % 9)

print("\n2. Inverses and linear congruences")
print("   7⁻¹ mod 26 =", inv(7, 26), "; check 7·15 =", 7 * 15, "≡", 7 * 15 % 26)
print("   units mod 12:", [a for a in range(12) if gcd(a, 12) == 1], " each its own inverse:", all(a * a % 12 == 1 for a in (1, 5, 7, 11)))
sols = [x for x in range(18) if 12 * x % 18 == 6]
print("   12x ≡ 6 (mod 18) solutions mod 18:", sols, "(gcd 6 divides 6: six solutions, one class mod 3)")
print("   12x ≡ 5 (mod 18) solutions:", [x for x in range(18) if 12 * x % 18 == 5])
print("   zero divisors mod 12: 3·4 =", 3 * 4 % 12)

print("\n3. Fermat, Euler and fast powers")
print("   φ(n) for n = 1..12:", [phi(n) for n in range(1, 13)])
print("   φ(36) =", phi(36), " = 36·(1−1/2)(1−1/3) =", 36 * 1 // 2 * 2 // 3)
print("   2^12 mod 13 =", pow(2, 12, 13), "; 3^100 mod 7 =", pow(3, 100, 7), "(100 = 16·6 + 4, 3^4 = 81 ≡", 81 % 7, ")")
print("   5^φ(12) mod 12 =", pow(5, phi(12), 12), "; 7^φ(20) mod 20 =", pow(7, phi(20), 20))
r, m = power_steps(3, 10**6, 10**9 + 7)
print(f"   3^(10^6) mod (10^9+7) = {r} with {m} multiplications (vs 10^6 − 1 naive); Python pow agrees: {r == pow(3, 10**6, 10**9 + 7)}")
print("   561 = 3·11·17 is a Carmichael number: a^560 ≡ 1 for all a coprime to 561:", all(pow(a, 560, 561) == 1 for a in range(1, 561) if gcd(a, 561) == 1))
print("   Fermat test base 2 on 341 = 11·31:", pow(2, 340, 341), "(a liar);  base 3:", pow(3, 340, 341))
print("   Wilson: (p−1)! mod p for p = 5, 7, 11, 13:", [prod(range(1, p)) % p for p in (5, 7, 11, 13)], "; 10! mod 11 = −1 ≡", prod(range(1, 11)) % 11)

print("\n4. The Chinese remainder theorem")


def crt(rs, ms):
    M = prod(ms)
    x = sum(r * (M // m) * inv(M // m, m) for r, m in zip(rs, ms)) % M
    return x, M


x, M = crt([2, 3, 2], [3, 5, 7])
print(f"   x ≡ 2 (3), 3 (5), 2 (7): x ≡ {x} (mod {M})   [Sunzi Suanjing, c. 4th century]")
print("   building blocks for mod 3,5,7: e1, e2, e3 =", [(M // m) * inv(M // m, m) % M for m in (3, 5, 7)])
x, M = crt([1, 2], [4, 9])
print(f"   x ≡ 1 (4), 2 (9): x ≡ {x} (mod {M})")
print("   x ≡ 1 (4), 2 (6) solvable?", any(x % 4 == 1 and x % 6 == 2 for x in range(12)), "(1 ≢ 2 mod gcd 2)")
pairs = {(x % 3, x % 5) for x in range(15)}
print("   x -> (x mod 3, x mod 5) is a bijection Z15 -> Z3 × Z5:", len(pairs) == 15)
print("   φ multiplicative: φ(15) = φ(3)φ(5):", phi(15) == phi(3) * phi(5), "; φ(12) vs φ(2)φ(6):", phi(12), phi(2) * phi(6))

print("\n5. Primitive roots and discrete logs")
for p in (7, 11, 13, 23):
    g = [a for a in range(1, p) if order(a, p) == p - 1]
    print(f"   p = {p}: primitive roots {g}; count {len(g)} = φ(p − 1) = {phi(p - 1)}")
print("   powers of 2 mod 13:", [pow(2, k, 13) for k in range(12)])
print("   order of 3 mod 13:", order(3, 13), "(divides 12)")
print("   discrete log: 2^k ≡ 11 (mod 13) at k =", [k for k in range(12) if pow(2, k, 13) == 11])
print("   mod 8 no primitive root: orders", {a: order(a, 8) for a in (1, 3, 5, 7)})
# Diffie-Hellman toy
p, g = 23, 5
a, b = 6, 15
A, B = pow(g, a, p), pow(g, b, p)
print(f"   Diffie–Hellman p = 23, g = 5: Alice sends {A}, Bob sends {B}, shared {pow(B, a, p)} = {pow(A, b, p)}")

print("\n6. RSA, the textbook example")
p, q, e = 61, 53, 17
n, ph = p * q, (p - 1) * (q - 1)
d = inv(e, ph)
msg = 65
c = pow(msg, e, n)
print(f"   n = {n}, φ(n) = {ph}, e = {e}, d = e⁻¹ mod φ(n) = {d} (e·d = {e * d} = {e * d // ph}·{ph} + 1)")
print(f"   encrypt 65: c = 65^17 mod 3233 = {c}; decrypt c^d mod n = {pow(c, d, n)}")
print("   decryption works for every m < n:", all(pow(pow(m, e, n), d, n) == m for m in range(n)))

"""Programming fundamentals: every number quoted in the chapter, computed.

Run: python3 fundamentals.py
"""
import sys
from functools import lru_cache

# 1. Names are bound to objects: aliasing versus copying.
a = [1, 2, 3]
b = a            # a second name for the same list
c = list(a)      # a new list with the same items
b.append(4)
print("aliasing:", a, c, "| a is b:", a is b, "| a is c:", a is c, "| a == c[:3]+[4]:", a == c + [4])

# Immutable values: rebinding a name never changes other names.
x = 10
y = x
y += 1
print("ints are immutable:", x, y)

# 2. Floats are binary fractions.
print("0.1 + 0.2 == 0.3:", 0.1 + 0.2 == 0.3, "| 0.1 + 0.2 =", repr(0.1 + 0.2))
print("ints are unbounded: 2**100 =", 2 ** 100)

# 3. Closures capture variables, not values (late binding).
fs = [lambda: i for i in range(3)]
gs = [lambda i=i: i for i in range(3)]
print("late binding:", [f() for f in fs], "| default-argument fix:", [g() for g in gs])

# Mutable default argument: evaluated once, at definition time.
def append_to(x, acc=[]):
    acc.append(x)
    return acc
print("mutable default:", append_to(1), append_to(2))

# 4. Recursion: call counts and stack depth.
calls = 0
def fib(n):
    global calls
    calls += 1
    return n if n <= 1 else fib(n - 1) + fib(n - 2)

def fib_iter(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

for n in (5, 10, 20, 25):
    calls = 0
    v = fib(n)
    print(f"fib({n}) = {v}: {calls} calls; 2*fib(n+1) - 1 = {2 * fib_iter(n + 1) - 1}")

@lru_cache(maxsize=None)
def fib_memo(n):
    return n if n <= 1 else fib_memo(n - 1) + fib_memo(n - 2)
fib_memo(30)
print("memoised fib(30): cache misses =", fib_memo.cache_info().misses, "(n + 1 distinct calls)")

print("default recursion limit:", sys.getrecursionlimit())
def depth(n):
    return 0 if n == 0 else 1 + depth(n - 1)
try:
    depth(10 ** 5)
except RecursionError as e:
    print("depth(100000):", type(e).__name__)

# 5. Fast exponentiation: multiplications used.
def power(x, n, cnt):
    if n == 0:
        return 1
    h = power(x, n // 2, cnt)
    cnt[0] += 1                      # h * h
    if n % 2:
        cnt[0] += 1                  # * x
        return x * h * h
    return h * h

for n in (10, 20, 1000, 2 ** 20 - 1):
    cnt = [0]
    assert power(3, n, cnt) == 3 ** n
    print(f"power(3, {n}): {cnt[0]} multiplications (bound 2(floor(log2 n) + 1) = {2 * n.bit_length()})")

# 6. Euclid's algorithm with its loop invariant gcd(a, b) = gcd(a0, b0).
def gcd_trace(a, b):
    steps = []
    while b:
        steps.append((a, b))
        a, b = b, a % b
    return a, steps
g, steps = gcd_trace(1071, 462)
print("gcd(1071, 462) =", g, "after", len(steps), "steps:", steps)

# Worst case for Euclid: consecutive Fibonacci numbers.
g, steps = gcd_trace(fib_iter(21), fib_iter(20))
print(f"gcd(F21, F20) = gcd({fib_iter(21)}, {fib_iter(20)}) takes {len(steps)} steps")

# 7. Short-circuit evaluation and truthiness.
print("truthiness:", [bool(v) for v in (0, 0.0, "", [], {}, None, "0", [0])])

# 8. Hanoi move count, for the exercises.
def hanoi(n, a="A", b="B", c="C", moves=None):
    if moves is None:
        moves = []
    if n:
        hanoi(n - 1, a, c, b, moves)
        moves.append((a, c))
        hanoi(n - 1, b, a, c, moves)
    return moves
print("hanoi moves:", [len(hanoi(n)) for n in range(1, 8)])

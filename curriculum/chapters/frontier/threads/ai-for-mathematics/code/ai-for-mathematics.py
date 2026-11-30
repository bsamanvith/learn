from math import isqrt

def divisor(value):
    return next((d for d in range(2, isqrt(value)+1) if value % d == 0), None)

for limit in (10, 39, 40, 80):
    witness = None
    for n in range(limit+1):
        value = n*n + n + 41
        d = divisor(value)
        if d is not None:
            assert 1 < d < value and value % d == 0
            witness = (n, value, d)
            break
    print(f"tested through {limit:2d}: first witness {witness}")

# tested through 10: first witness None
# tested through 39: first witness None
# tested through 40: first witness (40, 1681, 41)
# tested through 80: first witness (40, 1681, 41)

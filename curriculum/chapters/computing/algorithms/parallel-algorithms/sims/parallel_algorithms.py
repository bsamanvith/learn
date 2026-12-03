"""Check scan outputs and count additions. Run: python3 parallel_algorithms.py"""
from itertools import accumulate

def inclusive(values):
    result = values[:]
    distance = 1
    additions = 0
    while distance < len(result):
        old = result[:]
        for i in range(distance, len(result)):
            result[i] = old[i - distance] + old[i]
            additions += 1
        distance *= 2
    return result, additions

def exclusive(values):
    result = values[:]
    stride = 1
    additions = 0
    while stride < len(result):
        for i in range(2 * stride - 1, len(result), 2 * stride):
            result[i] += result[i - stride]
            additions += 1
        stride *= 2
    result[-1] = 0
    while stride > 1:
        stride //= 2
        for i in range(2 * stride - 1, len(result), 2 * stride):
            prefix, left_total = result[i], result[i - stride]
            result[i - stride], result[i] = prefix, prefix + left_total
            additions += 1
    return result, additions

for n in (1, 2, 4, 8, 16):
    values = [i % 5 - 2 for i in range(n)]
    inc, work_i = inclusive(values)
    exc, work_e = exclusive(values)
    assert inc == list(accumulate(values))
    assert exc == [0] + inc[:-1]
    assert work_e == 2 * (n - 1)
    print(n, "items:", work_i, "and", work_e, "additions")
print(inclusive([3, 1, 7, 0]), exclusive([3, 1, 7, 0]))

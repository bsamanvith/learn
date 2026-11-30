"""Check a suffix array against direct search. Run: python3 strings_and_tries.py"""
from bisect import bisect_left, bisect_right
from os.path import commonprefix

text = "banana$"
array = sorted(range(len(text)), key=lambda i: text[i:])
prefix_lengths = [0] + [len(commonprefix([text[a:], text[b:]]))
                        for a, b in zip(array, array[1:])]
print("SA", array, "LCP", prefix_lengths)
patterns = {text[i:j] for i in range(len(text)) for j in range(i+1, len(text)+1)}
for pattern in sorted(patterns | {"nab"}):
    def prefix(i):
        return text[i:i + len(pattern)]
    lo = bisect_left(array, pattern, key=prefix)
    hi = bisect_right(array, pattern, key=prefix)
    expected = [i for i in range(len(text)) if text.startswith(pattern, i)]
    assert sorted(array[lo:hi]) == expected
    if pattern in {"ana", "nab"}:
        print(pattern, (lo, hi), expected)

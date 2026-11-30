"""Exhaustively check two-counter summaries. Run: python3 streaming_algorithms.py"""
from collections import Counter
from itertools import product
from math import ceil, log

def summary(stream, capacity):
    table = {}
    cancelled = 0
    for key in stream:
        if key in table or len(table) < capacity:
            table[key] = table.get(key, 0) + 1
        else:
            cancelled += 1
            for old in list(table):
                table[old] -= 1
                if not table[old]:
                    del table[old]
    return table, cancelled

for stream in product("ABC", repeat=6):
    exact = Counter(stream)
    table, cancelled = summary(stream, 2)
    for key in "ABC":
        error = exact[key] - table.get(key, 0)
        assert 0 <= error <= cancelled <= len(stream) // 3
print("Checked", 3**6, "streams. Example:", summary("ABCAAB", 2))
print("Array probes:", ceil(log(0.05) / log(0.9)))

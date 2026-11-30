"""Exhaust the small Ramsey colourings and progression-free subsets."""
from collections import Counter
from itertools import combinations
from math import comb


def triangle_histogram(n):
    edges = list(combinations(range(n), 2))
    edge_bits = {edge: 1 << i for i, edge in enumerate(edges)}
    triples = [sum(edge_bits[edge] for edge in combinations(vertices, 2))
               for vertices in combinations(range(n), 3)]
    histogram = Counter()
    for colouring in range(1 << len(edges)):
        count = sum((colouring & mask) in (0, mask) for mask in triples)
        histogram[count] += 1
    return histogram


def largest_progression_free(n):
    triples = [sum(1 << (a + j*d) for j in range(3))
               for a in range(n) for d in range(1, (n - 1 - a)//2 + 1)]
    best = max((bits for bits in range(1 << n)
                if all(bits & mask != mask for mask in triples)), key=int.bit_count)
    return [i+1 for i in range(n) if best >> i & 1]


for n in (4, 5, 6):
    counts = triangle_histogram(n)
    print(f"K{n}: {sum(counts.values())} colourings, {counts[0]} avoid triangles,"
          f" minimum {min(counts)}, mean {sum(k*v for k,v in counts.items())/sum(counts.values())}")

for n, parts in [(8, 2), (8, 3), (10, 3)]:
    q, r = divmod(n, parts)
    sizes = [q + (i < r) for i in range(parts)]
    print(f"T({n},{parts}): parts {sizes}, edges {comb(n,2) - sum(comb(s,2) for s in sizes)}")

for n in (8, 12, 16):
    best = largest_progression_free(n)
    print(f"[{n}]: maximum {len(best)}, witness {best}")

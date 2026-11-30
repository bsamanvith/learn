"""Exhaust the connected spanning subgraphs of K4, grouped by edge count."""
from collections import Counter
from itertools import combinations, product

edges = list(combinations(range(4), 2))
counts = Counter()
for bits in product((False, True), repeat=len(edges)):
    selected = [edge for edge, include in zip(edges, bits) if include]
    reached = {0}
    for _ in range(3):
        for u, v in selected:
            if u in reached or v in reached:
                reached.update((u, v))
    if len(reached) == 4:
        counts[len(selected)] += 1
for m in sorted(counts):
    print(f"{m} edges: {counts[m]} connected graphs, cycle rank {m - 4 + 1}")

for k in (2, 3, 4):
    proper = sum(all(colours[u] != colours[v] for u,v in edges)
                 for colours in product(range(k), repeat=4))
    print(f"K4 with {k} labelled colours: {proper} proper colourings")

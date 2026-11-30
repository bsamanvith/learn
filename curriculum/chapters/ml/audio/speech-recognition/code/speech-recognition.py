from itertools import product
from collections import defaultdict
from itertools import groupby

for blank in (0.4, 0.6, 0.8):
    totals = defaultdict(float)
    for path in product("_a", repeat=2):
        p = 1
        for token in path:
            p *= blank if token == "_" else 1 - blank
        text = "".join(t for t, _ in groupby(path) if t != "_")
        totals[text] += p
    print(f"blank {blank:.1f}: empty {totals['']:.2f}, a {totals['a']:.2f}")

# blank 0.4: empty 0.16, a 0.84
# blank 0.6: empty 0.36, a 0.64
# blank 0.8: empty 0.64, a 0.36

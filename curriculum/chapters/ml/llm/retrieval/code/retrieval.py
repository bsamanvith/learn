cards = [("A", .99, "triangle", 3), ("B", .95, "circle", 0),
         ("C", .91, "square", 4), ("D", .80, "pentagon", 5)]
ranked = sorted(cards, key=lambda c: -c[1])
for k in range(1, 5):
    shortlist = ranked[:k]
    best = max(shortlist, key=lambda c: (c[2] == "square", c[1]))
    recall = any(c[0] == "C" for c in shortlist)
    print(f"k={k} evidence={recall} selected={best[0]} reported sides={best[3]}")

# k=1 evidence=False selected=A reported sides=3
# k=2 evidence=False selected=A reported sides=3
# k=3 evidence=True selected=C reported sides=4
# k=4 evidence=True selected=C reported sides=4

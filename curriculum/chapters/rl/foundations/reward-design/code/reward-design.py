gamma = 0.9
potential = {"start": -2, "tile": -1, "library": 0}
paths = {"direct": ["start", "tile", "library"],
         "detour": ["start", "tile", "start", "tile", "library"]}
for name, path in paths.items():
    base = shaped = naive = 0.0
    for t, (s, nxt) in enumerate(zip(path, path[1:])):
        r = float(nxt == "library")
        weight = gamma**t
        base += weight * r
        naive += weight * (r + 0.5 * (nxt == "tile"))
        shaped += weight * (r + gamma * potential[nxt] - potential[s])
    assert abs(shaped - base + potential[path[0]]) < 1e-9
    print(f"{name:6} base={base:.3f} shaped={shaped:.3f} visit-bonus={naive:.3f}")

# direct base=0.900 shaped=2.900 visit-bonus=1.400
# detour base=0.729 shaped=2.729 visit-bonus=1.634

"""Enumerate Hall witnesses, maximum assignments and minimum vertex covers."""
from itertools import combinations, product

left, right = "ABC", "xyz"
for extra in (False,True):
    edges = {"Ax","Bx","Cy","Cz"}
    if extra:
        edges.add("By")
    deficits = []
    for size in range(1,4):
        for S in combinations(left,size):
            N = {v for u,v in edges if u in S}
            deficits.append((len(S)-len(N),S,N))
    def valid(choices):
        pairs = [u+v for u,v in zip(left,choices) if v!='-']
        return all(e in edges for e in pairs) and len(set(e[1] for e in pairs))==len(pairs)
    best = max((a for a in product('-'+right,repeat=3) if valid(a)),
               key=lambda a:sum(v!='-' for v in a))
    cover = next(S for size in range(7) for S in combinations(left+right,size)
                 if all(u in S or v in S for u,v in edges))
    print("extra By",extra,"maximum assignment",best,"minimum cover",cover,
          "max Hall deficit",max(row[0] for row in deficits))

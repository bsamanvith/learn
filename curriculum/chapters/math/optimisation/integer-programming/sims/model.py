"""Vertex covers of odd cycles and their half-integral relaxation."""
from itertools import product
for n in (3,5,7,9):
    def feasible(x):
        return all(x[i]+x[(i+1)%n]>=1 for i in range(n))
    covers=[x for x in product((0,1),repeat=n) if feasible(x)]
    integer=min(map(sum,covers))
    relaxed=n/2 # x=1/2 attains the sum of edge inequalities divided by two
    print(f"n={n}: {len(covers)} covers, IP {integer}, LP {relaxed}, ratio {integer/relaxed:.5f}")

"""Exact uniform-cube spectra on three input bits, followed by noise interpolation."""
from itertools import combinations, product
from math import prod

cube = list(product((-1,1),repeat=3))
functions = {"majority": lambda x: 1 if sum(x)>0 else -1,
             "parity": prod, "dictator": lambda x: x[0]}
for name, f in functions.items():
    mass = [0.0]*4
    for k in range(4):
        for S in combinations(range(3),k):
            coefficient = sum(f(x)*prod(x[i] for i in S) for x in cube)/len(cube)
            mass[k] += coefficient**2
    influence = sum(k*w for k,w in enumerate(mass))
    print(name, "weight by degree", mass, "total influence", influence)
    for rho in (0,0.5,0.9,1):
        stability = sum(w*rho**k for k,w in enumerate(mass))
        print(f"  correlation {rho}: disagreement {(1-stability)/2:.6f}")

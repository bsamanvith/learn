"""Spectral truncation for the inverse Dirichlet Laplacian on the unit interval."""
from math import pi, sin, sqrt

def eigenvalue(k):
    return 1/(k*pi)**2

for rank in (1,2,4,8,16):
    # Diagonal of the Green kernel at its midpoint.
    approx = sum(eigenvalue(k)*2*sin(k*pi/2)**2 for k in range(1,rank+1))
    print(f"rank {rank:2d}: norm error {eigenvalue(rank+1):.6f}, "
          f"midpoint diagonal {approx:.6f} (exact 0.250000)")

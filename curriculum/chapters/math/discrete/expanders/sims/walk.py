"""Compare lazy walks on two cubic graphs of order ten."""
from itertools import combinations
import numpy as np

for family in ("prism", "Petersen"):
    step = 1 if family == "prism" else 2
    edges = [(i, (i+1)%5) for i in range(5)]
    edges += [(i, i+5) for i in range(5)]
    edges += [(5+i, 5+(i+step)%5) for i in range(5)]
    A = np.zeros((10,10))
    for i,j in edges:
        A[i,j] = A[j,i] = 1
    phi = min(sum(A[i,j] for i in S for j in range(10) if j not in S)/(3*len(S))
              for size in range(1,6) for S in combinations(range(10),size))
    P = (np.eye(10) + A/3)/2
    eig = np.linalg.eigvalsh(A)
    print(f"{family}: conductance {phi:.4f}, adjacency gap {3-eig[-2]:.4f}")
    mu = np.eye(10)[0]
    for t in range(13):
        if t in (0, 3, 6, 12):
            print(f"  step {t}: TV {sum(abs(mu-0.1))/2:.6f}")
        mu = mu @ P

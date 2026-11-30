"""Compare count fluctuations in finite isolated, closed and open lattice models."""
from math import comb
import numpy as np


def normalise(weights):
    p = np.asarray(weights, dtype=float)
    return p / p.sum()


def summaries(n, p):
    mean = n @ p
    return mean, np.sqrt(((n - mean)**2) @ p)


for size in (8, 32, 128):
    n = np.arange(size + 1)
    # Isolated pair of equal blocks with exactly size excitations in total.
    isolated = normalise([comb(size, int(i))**2 for i in n])
    # Unlimited bath at beta * gap = 0 gives equal weights for each binary site.
    reservoir = normalise([comb(size, int(i)) for i in n])
    for name, p in [('finite bath', isolated), ('unlimited bath', reservoir)]:
        mean, sd = summaries(n, p)
        print(f"{size} sites, {name}: mean {mean:.3f}, sd {sd:.4f}, sd/mean {sd/mean:.4f}")
# Grand canonical: one site may be empty or occupied by one particle.
for mu_over_kT in (-1., 0., 1.):
    prob = 1 / (1 + np.exp(-mu_over_kT))  # occupied energy chosen as zero
    print(f"mu/kT {mu_over_kT:g}: occupied fraction {prob:.5f}, "
          f"response per site {prob*(1-prob):.5f}")

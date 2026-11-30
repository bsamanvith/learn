"""Flip a uniformly selected site with probability 1/2; otherwise leave it alone."""
from math import comb, log
import numpy as np


def distributions(n, steps):
    p = np.zeros(n + 1)
    p[0] = 1
    count = np.arange(n + 1)
    omega = np.array([comb(n, i) for i in count], dtype=float)
    stationary = omega / 2**n
    for t in range(steps + 1):
        if t in (0, n, 4*n):
            nonzero = p > 0
            mean = count @ p
            per_state = p[nonzero] / omega[nonzero]
            gibbs = -(p[nonzero] @ np.log(per_state))
            print(f"t={t}: mean {mean:.4f}, analytic {n/2*(1-(1-1/n)**t):.4f}, "
                  f"average Boltzmann entropy {p @ np.log(omega):.5f}, Gibbs {gibbs:.5f}, "
                  f"distance to equilibrium {abs(p-stationary).sum()/2:.5f}")
        nxt = p/2
        nxt[1:] += p[:-1]*(n-count[:-1])/(2*n)
        nxt[:-1] += p[1:]*count[1:]/(2*n)
        p = nxt


n = 32
distributions(n, 4*n)
print(f"Equilibrium all on one specified side: {2**(-n):.3e}")
print(f"Central count probability: {comb(n,n//2)/2**n:.5f}, full Gibbs entropy {n*log(2):.5f} in kB units")


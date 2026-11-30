"""Exact enumeration on a 4 by 4 periodic lattice and analytic 1D correlations."""
import numpy as np

L = 4
N = L*L
labels = np.arange(2**N)[:, None]
spins = (2*((labels >> np.arange(N)) & 1)-1).astype(np.int8).reshape(-1,L,L)
energy = -(spins*(np.roll(spins,1,axis=1)+np.roll(spins,1,axis=2))).sum(axis=(1,2))
mag = spins.mean(axis=(1,2))
for T in (1.5, 2/np.log1p(np.sqrt(2)), 3.5):
    w = np.exp(-(energy-energy.min())/T)
    p = w/w.sum()
    u = (p @ energy)/N
    cv = (p @ (energy-N*u)**2)/(N*T**2)
    print(f"T={T:.5f}: E/N {u:.5f}, |m| {p @ abs(mag):.5f}, m {p @ mag:.5f}, "
          f"heat capacity per spin {cv:.5f}")
for T in (1., 2., 3.):
    print(f"1D T={T:g}: correlation length {-1/np.log(np.tanh(1/T)):.5f} sites")


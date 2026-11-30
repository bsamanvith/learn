"""Enumerate a disordered triangle and check asynchronous retrieval."""
from itertools import product
import numpy as np


def spectrum(bonds, spins):
    return -np.sum(bonds * spins * np.roll(spins, -1, axis=1), axis=1)


if __name__ == "__main__":
    configs = np.array(list(product((-1, 1), repeat=3)))
    partitions = []
    for bonds in configs:
        energy = spectrum(bonds, configs)
        z = np.exp(-energy).sum()
        partitions.append(z)
        if bonds[0] == bonds[1] == 1:
            levels, counts = np.unique(energy, return_counts=True)
            print(f"flux={bonds.prod():+d}, E={levels.tolist()}, degeneracies={counts.tolist()}, Z={z:.6f}")
    quenched = -np.mean(np.log(partitions))
    annealed = -np.log(np.mean(partitions))
    print(f"beta=1: quenched F={quenched:.6f}, annealed F={annealed:.6f}")
    assert annealed <= quenched
    memory = np.array([1, -1, 1, -1, 1, -1])
    weights = np.outer(memory, memory) / len(memory)
    np.fill_diagonal(weights, 0)
    cue = memory.copy()
    cue[0] *= -1
    energy = lambda s: -s @ weights @ s / 2
    trace = [energy(cue)]
    for i in range(len(cue)):
        field = weights[i] @ cue
        if field != 0:
            cue[i] = np.sign(field)
        trace.append(energy(cue))
    assert np.all(np.diff(trace) <= 1e-12)
    np.testing.assert_array_equal(cue, memory)
    print("one-bit cue, asynchronous energy:", np.round(trace, 4))

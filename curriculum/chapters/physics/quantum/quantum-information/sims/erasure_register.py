"""Purify an erasure channel and compare output entropies to the flag formula."""
import numpy as np

def entropy(matrix):
    vals = np.linalg.eigvalsh(matrix)
    vals = vals[vals>1e-12]
    return -np.sum(vals*np.log2(vals))

for erasure in (0.,0.25,0.5,0.75,1.):
    for weight in (0.,0.25,0.5,1.):
        state = np.zeros((2,3,3))
        for j,amp in enumerate(np.sqrt([weight,1-weight])):
            state[j,j,2] = amp*np.sqrt(1-erasure)
            state[j,2,j] = amp*np.sqrt(erasure)
        bob = np.einsum('rbe,rce->bc',state,state)
        env = np.einsum('rbe,rbf->ef',state,state)
        source = np.diag([weight,1-weight])
        ci = entropy(bob)-entropy(env)
        assert np.isclose(ci,(1-2*erasure)*entropy(source))
        assert np.isclose(np.trace(bob),1)
        print(f"erasure={erasure:.2f} input p={weight:.2f} coherent information={ci:.5f}")

"""Compare unitary premeasurement with loss of relative phase in a two-qubit record."""
import numpy as np


if __name__ == "__main__":
    ident=np.eye(2)
    x=np.array([[0,1],[1,0]])
    zero=np.diag([1,0])
    even_x=(np.eye(4)+np.kron(x,x))/2
    for p,phi in [(0.5,0),(0.5,180),(0.8,0),(0.8,90)]:
        psi=np.array([np.sqrt(p),0,0,np.sqrt(1-p)*np.exp(1j*np.deg2rad(phi))])
        pure=np.outer(psi,psi.conj())
        mixture=np.diag(np.diag(pure))
        for state in (pure,mixture):
            assert np.isclose(np.trace(state@np.kron(ident,zero)),p)
        coherent=np.trace(pure@even_x).real
        dephased=np.trace(mixture@even_x).real
        assert np.isclose(coherent,0.5+np.sqrt(p*(1-p))*np.cos(np.deg2rad(phi)))
        print(f"p={p}, phase={phi}°: P(pointer 0)={p}, P(even X) coherent={coherent:.4f} dephased={dephased:.4f}")


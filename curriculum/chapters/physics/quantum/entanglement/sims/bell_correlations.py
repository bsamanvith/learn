"""Evaluate a CHSH combination from two-qubit density operators and tensor products."""
import numpy as np


if __name__ == "__main__":
    x=np.array([[0,1],[1,0]])
    z=np.diag([1,-1])
    bell=np.array([1,0,0,1])/np.sqrt(2)
    projector=np.outer(bell,bell)
    for visibility in (0.5,0.75,1):
        rho=visibility*projector+(1-visibility)*np.eye(4)/4
        b0=(z+x)/np.sqrt(2)
        b1=(z-x)/np.sqrt(2)
        op=np.kron(z,b0+b1)+np.kron(x,b0-b1)
        S=np.trace(rho@op)
        partial_transpose=rho.reshape(2,2,2,2).transpose(0,3,2,1).reshape(4,4)
        lowest=np.linalg.eigvalsh(partial_transpose)[0]
        print(f"visibility={visibility}: CHSH={S:.6f}, minimum partial-transpose eigenvalue={lowest:.6f}")
        assert np.isclose(S, 2*np.sqrt(2)*visibility)
        assert np.isclose(lowest,(1-3*visibility)/4)
    y=np.array([[0,-1j],[1j,0]])
    assert np.isclose(bell.conj() @ np.kron(y,y) @ bell,-1)
    for a0 in (-1,1):
        for a1 in (-1,1):
            for b0 in (-1,1):
                for b1 in (-1,1):
                    assert abs(a0*(b0+b1)+a1*(b0-b1))==2


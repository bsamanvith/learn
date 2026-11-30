"""Compute total angular-momentum probabilities for two spin halves with NumPy."""
import numpy as np


if __name__ == "__main__":
    ident=np.eye(2)
    sx=np.array([[0,1],[1,0]])/2
    sy=np.array([[0,-1j],[1j,0]])/2
    sz=np.diag([1,-1])/2
    j=[np.kron(s,ident)+np.kron(ident,s) for s in (sx,sy,sz)]
    assert np.allclose(j[0]@j[1]-j[1]@j[0],1j*j[2])
    eig,vec=np.linalg.eigh(sum(op@op for op in j))
    print("J²/ℏ² eigenvalues:",np.round(eig,8))
    for theta,phi in [(0,0),(45,0),(45,90),(45,180),(30,60)]:
        a,p=np.deg2rad([theta,phi])
        psi=np.array([0,np.cos(a),np.exp(1j*p)*np.sin(a),0])
        probs=abs(vec.conj().T @ psi)**2
        singlet=probs[np.isclose(eig,0)].sum()
        expected=(1-np.sin(2*a)*np.cos(p))/2
        assert np.isclose(singlet,expected)
        print(f"theta={theta}, phi={phi}: P(j=0)={singlet:.6f}, P(j=1)={1-singlet:.6f}")


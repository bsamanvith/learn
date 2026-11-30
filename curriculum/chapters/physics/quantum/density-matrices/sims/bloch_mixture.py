"""A proper ensemble and a purification with the same one-qubit density matrix."""
import numpy as np


def entropy(eig):
    nz=eig[eig>1e-14]
    return -np.sum(nz*np.log2(nz))


if __name__ == "__main__":
    zero=np.array([1.,0.])
    for weight,angle in [(0.5,180),(0.5,90),(0.25,120),(1,70)]:
        a=np.deg2rad(angle)/2
        other=np.array([np.cos(a),np.sin(a)])
        rho=weight*np.outer(zero,zero)+(1-weight)*np.outer(other,other)
        # Columns have orthogonal environment labels, rows identify the local qubit.
        coeff=np.column_stack((np.sqrt(weight)*zero,np.sqrt(1-weight)*other))
        assert np.allclose(rho,coeff@coeff.conj().T)
        eig=np.linalg.eigvalsh(rho)
        determinant=weight*(1-weight)*np.sin(a)**2
        assert np.allclose(eig,(1+np.array([-1,1])*np.sqrt(max(0,1-4*determinant)))/2)
        print(f"p={weight:g}, separation={angle}°: eig={np.round(eig,6)}, purity={np.trace(rho@rho):.6f}, S={entropy(eig):.6f} bits")


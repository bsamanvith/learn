"""A dephasing semigroup and finite-environment records on a qubit."""
import numpy as np


def kraus_dephase(rho, overlap):
    z=np.diag([1,-1])
    return (1+overlap)*rho/2+(1-overlap)*(z@rho@z)/2


if __name__ == "__main__":
    initial=np.ones((2,2))/2
    for t in (0,1,2):
        visibility=np.exp(-t)
        reduced=kraus_dephase(initial,visibility)
        environment0=np.array([1,0])
        environment1=np.array([visibility,np.sqrt(1-visibility**2)])
        joint=np.stack([environment0,environment1])/np.sqrt(2)
        assert np.allclose(reduced,joint@joint.conj().T)
        purity=np.trace(reduced@reduced)
        assert np.isclose(purity,(1+visibility**2)/2)
        print(f"t={t}: visibility={visibility:.6f} purity={purity:.6f} P(+)={(1+visibility)/2:.6f}")
    assert np.allclose(kraus_dephase(kraus_dephase(initial,np.exp(-0.3)),np.exp(-0.7)), kraus_dephase(initial,np.exp(-1)))


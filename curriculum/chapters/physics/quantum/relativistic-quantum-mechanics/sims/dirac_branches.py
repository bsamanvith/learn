"""Diagonalise a collinear free Dirac block in units m=c=hbar=1."""
import numpy as np

X = np.array([[0,1],[1,0]])
Z = np.diag([1.,-1.])
for p in (-3.,-1.,0.,0.2,1.,3.):
    H = p*X+Z
    energy,vec = np.linalg.eigh(H)
    assert np.allclose(H@H,(1+p*p)*np.eye(2))
    assert np.allclose(energy,[-np.hypot(1,p),np.hypot(1,p)])
    v = np.vdot(vec[:,1],X@vec[:,1]).real
    assert np.isclose(v,p/np.hypot(1,p))
    print(f"p/mc={p:g} E/mc^2={energy[1]:.5f} v/c={v:.5f} lower-component probability={abs(vec[1,1])**2:.5f}")

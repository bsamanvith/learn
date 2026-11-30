"""Exchange correlations for two orthogonal orbitals in a unit one-dimensional box."""
import numpy as np


if __name__ == "__main__":
    x=(np.arange(600)+0.5)/600
    a=np.sqrt(2)*np.sin(np.pi*x)
    for mode in (2,3):
        b=np.sqrt(2)*np.sin(mode*np.pi*x)
        ab=np.outer(a,b)
        ba=ab.T
        densities=[(ab+ba)**2/2,(ab-ba)**2/2,(ab**2+ba**2)/2]
        prob=[]
        for density in densities:
            assert np.isclose(density.mean(),1)
            assert np.allclose(density.mean(axis=1),(a*a+b*b)/2)
            prob.append(density[np.abs(x[:,None]-x[None,:])<0.1].sum()/x.size**2)
        assert np.max(np.diag(densities[1]))==0
        assert np.allclose((densities[0]+densities[1])/2,densities[2])
        print(f"modes 1,{mode}: near-coincidence probabilities (symmetric, antisymmetric, incoherent) = {np.round(prob,5)}")


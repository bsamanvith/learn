"""Hydrogenic orbitals and a radial finite-difference Hamiltonian in reduced atomic units."""
import numpy as np


def radial(x, orbital):
    if orbital=="1s":
        return 2*np.exp(-x)
    if orbital=="2s":
        return (2-x)*np.exp(-x/2)/(2*np.sqrt(2))
    return x*np.exp(-x/2)/(2*np.sqrt(6))


if __name__ == "__main__":
    x=np.linspace(0,50,10001)
    for name in ("1s","2s","2p"):
        density=(x*radial(x,name))**2
        norm=np.sum((density[1:]+density[:-1])*np.diff(x)/2)
        assert np.isclose(norm,1,atol=1e-7)
        print(f"{name}: normalization={norm:.8f}, largest radial peak x={x[np.argmax(density)]:.3f}")
    cells=500
    gap=35/(cells+1)
    grid=gap*np.arange(1,cells+1)
    kinetic=np.diag(np.ones(cells)/gap**2)+np.diag(-np.ones(cells-1)/(2*gap**2),1)+np.diag(-np.ones(cells-1)/(2*gap**2),-1)
    for ell in (0,1):
        levels=np.linalg.eigvalsh(kinetic+np.diag(-1/grid+ell*(ell+1)/(2*grid**2)))[:2]
        exact=-0.5/np.arange(ell+1,ell+3,dtype=float)**2
        print(f"ell={ell}: numerical E={levels}, analytic E={exact}")
        assert np.max(abs(levels-exact))<0.001
    rydberg=10973731.57/(1+1/1836.15267)
    wavelength=1/(rydberg*(1/2**2-1/3**2))
    print(f"Vacuum 3→2 wavelength (gross structure) = {wavelength*1e9:.4f} nm")


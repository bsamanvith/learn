"""Check stationary-box amplitudes, density, mean position and probability current."""
import numpy as np

x = np.linspace(0,1,3001)
levels = np.array([1,2])[:,None]
basis = np.sqrt(2)*np.sin(np.pi*levels*x)
slope = np.sqrt(2)*np.pi*levels*np.cos(np.pi*levels*x)
for p in (0.,0.25,0.5,1.):
    for phase in (0.,np.pi/2,np.pi):
        coeff = np.array([np.sqrt(p),np.sqrt(1-p)*np.exp(-1j*phase)])
        psi = coeff@basis
        rho = abs(psi)**2
        current = (psi.conj()*(coeff@slope)).imag
        mean = np.trapezoid(x*rho,x) if hasattr(np,"trapezoid") else np.trapz(x*rho,x)
        assert np.isclose(mean,0.5-32*np.sqrt(p*(1-p))*np.cos(phase)/(9*np.pi**2))
        assert np.isclose(np.sum(rho)*(x[1]-x[0]),1)
        assert np.max(abs(current[[0,-1]]))<1e-12
        print(f"p1={p:g} phase={phase:.4f} mean x/L={mean:.5f}")

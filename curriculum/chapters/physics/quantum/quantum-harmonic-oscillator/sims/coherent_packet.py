"""Verify coherent-state moments in a truncated number basis against the Gaussian solution."""
import numpy as np

n = np.arange(64)
a = np.diag(np.sqrt(n[1:]),1)
q = (a+a.T)/np.sqrt(2)
p = (a-a.T)/(1j*np.sqrt(2))
for radius in (0., 0.7, 1., 2.):
    coeff = np.zeros(len(n),complex)
    coeff[0] = np.exp(-radius**2/2)
    for j in n[1:]:
        coeff[j] = coeff[j-1]*radius/np.sqrt(j)
    for phase in (0., np.pi/2, np.pi):
        state = coeff*np.exp(-1j*phase*(n+0.5))
        z = radius*np.exp(-1j*phase)
        assert np.isclose(np.vdot(state,state),1)
        assert np.linalg.norm(a@state-z*state)<1e-10
        means = [np.vdot(state,o@state).real for o in (q,p)]
        variances = [np.vdot(o@state,o@state).real-m**2 for o,m in zip((q,p),means)]
        assert np.allclose(means,[np.sqrt(2)*z.real,np.sqrt(2)*z.imag])
        assert np.allclose(variances,[0.5,0.5])
        print(f"radius={radius:g} phase={phase:.3f} q={means[0]:.5f} p={means[1]:.5f} energy={np.sum((n+0.5)*abs(state)**2):.5f}")

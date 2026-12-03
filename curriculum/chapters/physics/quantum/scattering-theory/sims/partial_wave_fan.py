"""Check an elastic two-partial-wave cross section by angular quadrature."""
import numpy as np
from numpy.polynomial.legendre import leggauss

mu, weights = leggauss(16)
for ds, dp in ((0.,0.),(45.,0.),(0.,45.),(45.,25.),(90.,90.)):
    shifts = np.deg2rad([ds,dp])
    s,p = np.exp(1j*shifts)*np.sin(shifts)
    amplitude = s + 3*p*mu
    total = 2*np.pi*np.dot(weights,abs(amplitude)**2)
    optical = 4*np.pi*(s+3*p).imag
    assert np.isclose(total,4*np.pi*(abs(s)**2+3*abs(p)**2))
    assert np.isclose(total,optical)
    print(f"s={ds:g} p={dp:g} k² sigma={total:.5f} k² forward={abs(s+3*p)**2:.5f} backward={abs(s-3*p)**2:.5f}")

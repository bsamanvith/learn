"""Integrate Planck's spectrum in dimensionless frequency and locate both peaks."""
import numpy as np

h = 6.62607015e-34
c = 299792458.0
k = 1.380649e-23


def peak(n):
    # The positive stationary point satisfies x = n(1-exp(-x)).
    lo, hi = 1.0, float(n)
    for _ in range(60):
        x = (lo + hi) / 2
        if n * (-np.expm1(-x)) > x:
            lo = x
        else:
            hi = x
    return (lo + hi) / 2


xf, xl = peak(3), peak(5)
grid = np.linspace(1e-6, 60., 30001)
integral = np.trapezoid(grid**3 / np.expm1(grid), grid)
sigma = 2 * np.pi * k**4 / (h**3 * c**2) * integral
print(f"Frequency peak x={xf:.6f}; wavelength peak x={xl:.6f}")
print(f"Integral {integral:.8f}, exact {np.pi**4 / 15:.8f}")
for temp in (300., 3000., 6000.):
    wavelength = h*c/(k*temp*xl)
    frequency = k*temp*xf/h
    print(f"{temp:g} K: wavelength peak {wavelength*1e6:.4f} µm, "
          f"frequency peak {frequency/1e12:.3f} THz, exitance {sigma*temp**4:.4g} W/m²")


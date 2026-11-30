"""Dipole radiation and unpolarized Rayleigh scattering in dimensionless angular units."""
import numpy as np


if __name__ == "__main__":
    mu, weights = np.polynomial.legendre.leggauss(64)
    dipole = 1-mu**2
    unpolarized = (1+mu**2)/2
    for name, shape in [("oriented dipole",dipole),("unpolarized incidence",unpolarized)]:
        integral = 2*np.pi*np.dot(weights,shape)
        print(f"{name}: angular integral={integral:.8f}")
        assert np.isclose(integral,8*np.pi/3)
    print(f"450 nm / 650 nm intensity at equal incident irradiance = {(650/450)**4:.6f}")
    # For scattering at right angles, oscillators driven along two perpendicular
    # incident polarization axes have intensities proportional to 0 and 1.
    direction = np.array([1.0,0,0])
    drives = np.eye(3)[:2]
    right_angle = np.mean(1-(drives @ direction)**2)
    print(f"Unpolarized incident beam, right-angle angular factor = {right_angle:.6f}")
    assert np.isclose(right_angle, 0.5)
